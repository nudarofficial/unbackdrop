#!/usr/bin/env node
// Remove image backgrounds locally. Images are never uploaded.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { MODELS, SIZE, applyMask, cleanEdges, inkCutout, toMask, toTensor } from './core.mjs';

const HELP = `Usage: node remove-bg.mjs <image...> [options]
  --mode photo|ink   photo (default) uses an AI model; ink is for signatures and line art
  --hd               slower, larger model (BiRefNet-lite, 224 MB, needs several GB of free memory)
  --bg <color>       fill the background, e.g. white or "#f4f4f4" (default: transparent)
  --out <path>       output file (one input) or folder (several)
  --format png|webp  default: the extension of --out, else png
  --sensitivity 0-1  ink mode only, default 0.5
  --force            overwrite existing output files`;

const fail = (message, code = 1) => { console.error(message); process.exit(code); };

let args;
try {
  args = parseArgs({
    allowPositionals: true,
    options: {
      mode: { type: 'string', default: 'photo' }, hd: { type: 'boolean' }, bg: { type: 'string' },
      out: { type: 'string' }, format: { type: 'string' },
      sensitivity: { type: 'string', default: '0.5' }, force: { type: 'boolean' }, help: { type: 'boolean' },
    },
  });
} catch (error) { fail(`${error.message}\n${HELP}`, 2); }
const { values: opt, positionals: inputs } = args;
if (opt.help) { console.log(HELP); process.exit(0); }
if (!inputs.length) fail(HELP, 2);
if (!['photo', 'ink'].includes(opt.mode)) fail(`Unknown --mode "${opt.mode}"`, 2);
if (opt.format && !['png', 'webp'].includes(opt.format)) fail(`Unknown --format "${opt.format}"`, 2);
// An --out that names a file must match the bytes written to it.
const extension = path.extname(opt.out || '').slice(1).toLowerCase();
if (inputs.length === 1 && extension) {
  if (!['png', 'webp'].includes(extension)) fail(`--out must end in .png or .webp, not .${extension}`, 2);
  if (opt.format && opt.format !== extension) fail(`--format ${opt.format} does not match --out .${extension}`, 2);
  opt.format = extension;
}
opt.format ??= 'png';
const sensitivity = Number(opt.sensitivity);
if (!(sensitivity >= 0 && sensitivity <= 1)) fail('--sensitivity must be between 0 and 1', 2);

async function load(name) {
  try { return (await import(name)).default; }
  catch (error) {
    if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
    fail(`Missing dependency "${name}". Run once:\n  npm ci --prefix "${import.meta.dirname}" --onnxruntime-node-install=skip`, 3);
  }
}

async function fetchModel(model) {
  const dir = process.env.UNBACKDROP_CACHE || path.join(homedir(), '.cache', 'unbackdrop', 'models');
  const file = path.join(dir, model.file);
  const good = (buffer) => createHash('sha256').update(buffer).digest('hex') === model.sha256;
  if (existsSync(file) && good(readFileSync(file))) return file;
  console.error(`Downloading ${model.file} (${Math.round(model.bytes / 1e6)} MB, once)...`);
  const response = await fetch(model.url);
  if (!response.ok) throw new Error(`Model download failed: HTTP ${response.status}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  if (!good(buffer)) throw new Error('Model download failed the checksum test; nothing was saved.');
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${file}.part`, buffer);
  renameSync(`${file}.part`, file);
  return file;
}

const sharp = await load('sharp');

async function decode(file) {
  const bytes = readFileSync(file);
  // sharp's prebuilt binaries cannot decode HEIC (HEVC), so use libheif for it.
  if (bytes.subarray(4, 8).toString() === 'ftyp' && /^(hei[cxm]|hev[cx]|mif1|msf1)$/.test(bytes.subarray(8, 12).toString())) {
    const heic = await load('heic-decode');
    const { width, height, data } = await heic({ buffer: bytes });
    return { width, height, data: Buffer.from(data) };
  }
  const { data, info } = await sharp(bytes).rotate().toColourspace('srgb').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { width: info.width, height: info.height, data };
}

let session;
async function segment({ data, width, height }) {
  const ort = await load('onnxruntime-node');
  const model = opt.hd ? MODELS.hd : MODELS.fast;
  session ??= await ort.InferenceSession.create(await fetchModel(model));
  const small = await sharp(data, { raw: { width, height, channels: 4 } })
    .removeAlpha().resize(SIZE, SIZE, { fit: 'fill' }).raw().toBuffer();
  const tensor = new ort.Tensor('float32', toTensor(small, 3, model), [1, 3, SIZE, SIZE]);
  const output = await session.run({ [session.inputNames[0]]: tensor });
  const mask = toMask(output[session.outputNames.at(-1)].data, model);
  return sharp(Buffer.from(mask.buffer), { raw: { width: SIZE, height: SIZE, channels: 1 } })
    .resize(width, height, { fit: 'fill' }).extractChannel(0).raw().toBuffer();
}

function outputPath(input) {
  const name = `${path.parse(input).name}-nobg.${opt.format}`;
  if (!opt.out) return path.join(path.dirname(input), name);
  if (inputs.length === 1 && path.extname(opt.out)) return opt.out;
  return path.join(opt.out, name);
}

let failures = 0;
const written = new Set();
for (const input of inputs) {
  try {
    if (!existsSync(input)) throw new Error('file not found');
    const target = path.resolve(outputPath(input));
    if (target === path.resolve(input)) throw new Error('output would overwrite the input');
    if (written.has(target)) throw new Error(`another input already wrote ${target}`);
    if (existsSync(target) && !opt.force) throw new Error(`${target} exists (use --force to overwrite)`);
    const started = Date.now();
    const image = await decode(input);
    if (opt.mode === 'ink') inkCutout(image.data, image.width, image.height, sensitivity);
    else cleanEdges(applyMask(image.data, await segment(image)), image.width, image.height);
    let out = sharp(image.data, { raw: { width: image.width, height: image.height, channels: 4 } });
    if (opt.bg) out = out.flatten({ background: opt.bg });
    mkdirSync(path.dirname(target), { recursive: true });
    await out.toFormat(opt.format, opt.format === 'webp' ? { lossless: true } : {}).toFile(target);
    written.add(target);
    console.log(`${target}  (${image.width}x${image.height}, ${((Date.now() - started) / 1000).toFixed(1)} s)`);
  } catch (error) {
    failures++;
    console.error(`${input}: ${error.message}`);
  }
}
process.exitCode = failures ? 1 : 0;
