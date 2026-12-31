import { SIZE } from './core.js';

const $ = (selector) => document.querySelector(selector);
const text = JSON.parse(document.body.dataset.i18n);
const results = $('#results');
// iOS Safari refuses canvases above about 16.7 million pixels.
const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const MAX_PIXELS = ios ? 16e6 : 24e6;
const forced = new URLSearchParams(location.search).get('backend');

$('#lang').addEventListener('change', (e) => location.assign(e.target.value));
const theme = $('#theme');
theme.value = document.documentElement.dataset.theme || '';
theme.addEventListener('change', () => {
  if (theme.value) document.documentElement.dataset.theme = theme.value;
  else delete document.documentElement.dataset.theme;
  try { localStorage.setItem('theme', theme.value); } catch { /* private mode */ }
});

let worker;
let nextId = 0;
const waiting = new Map();

function ask(message, transfer, onStatus) {
  if (!worker) {
    worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => waiting.get(data.id)?.(data);
    // Usually the worker or runtime could not be loaded; start fresh next time.
    worker.onerror = () => {
      for (const [id, handle] of waiting) handle({ id, error: 'worker failed to load' });
      worker.terminate();
      worker = undefined;
    };
  }
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    waiting.set(id, (reply) => {
      if (reply.error) { waiting.delete(id); reject(new Error(reply.error)); }
      else if (reply.mask || reply.result) {
        waiting.delete(id);
        if (reply.backend) document.body.dataset.backend = reply.backend;
        resolve(reply.mask || reply.result);
      } else onStatus(reply);
    });
    worker.postMessage({ id, ...message }, transfer);
  });
}

const canvas = (width, height) => Object.assign(document.createElement('canvas'), { width, height });

async function bitmapFrom(file) {
  const options = { imageOrientation: 'from-image' };
  try { return await createImageBitmap(file, options); } catch (error) {
    if (!/heic|heif/i.test(`${file.type} ${file.name}`)) throw Object.assign(error, { unsupported: true });
    // Loaded only for HEIC files (libheif, LGPL-3.0).
    const { heicTo } = await import('https://cdn.jsdelivr.net/npm/heic-to@1.6.7/dist/heic-to.min.js');
    return createImageBitmap(await heicTo({ blob: file, type: 'image/png' }), options);
  }
}

function modelMask(source, width, height, onStatus) {
  const small = canvas(SIZE, SIZE).getContext('2d', { willReadFrequently: true });
  small.imageSmoothingQuality = 'high';
  small.drawImage(source, 0, 0, SIZE, SIZE);
  const input = small.getImageData(0, 0, SIZE, SIZE).data;
  return ask({ pixels: input, backend: forced }, [input.buffer], onStatus).then((mask) => {
    const pixels = new ImageData(SIZE, SIZE);
    for (let i = 0; i < mask.length; i++) pixels.data[i * 4 + 3] = mask[i];
    const tiny = canvas(SIZE, SIZE);
    tiny.getContext('2d').putImageData(pixels, 0, 0);
    const full = canvas(width, height).getContext('2d', { willReadFrequently: true });
    full.imageSmoothingQuality = 'high';
    full.drawImage(tiny, 0, 0, width, height);
    const scaled = full.getImageData(0, 0, width, height).data;
    const out = new Uint8Array(width * height);
    for (let i = 0; i < out.length; i++) out[i] = scaled[i * 4 + 3];
    return out;
  });
}

const selected = (name) => document.querySelector(`input[name="${name}"]:checked`).value;
const background = () => (selected('bg') === 'custom' ? $('#colour').value : selected('bg'));

function toBlob(source, colour) {
  const target = canvas(source.width, source.height);
  const context = target.getContext('2d');
  if (colour) { context.fillStyle = colour; context.fillRect(0, 0, source.width, source.height); }
  context.drawImage(source, 0, 0);
  return new Promise((resolve, reject) => target.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('export failed'))), 'image/png'));
}

const items = new Set();

// Background choice only changes the export, so finished items are redrawn without running the model again.
async function render(item) {
  const colour = background();
  let blob = item.cutout;
  if (colour) {
    const bitmap = await createImageBitmap(item.cutout);
    blob = await toBlob(bitmap, colour);
    bitmap.close();
  }
  URL.revokeObjectURL(item.url);
  item.url = URL.createObjectURL(blob);
  item.image.src = item.showOriginal ? item.originalUrl : item.url;
  item.link.href = item.url;
}

async function cut(item) {
  item.status.textContent = text.working;
  item.row.dataset.state = 'working';
  item.link.hidden = item.toggle.hidden = true;
  try {
    let source = await bitmapFrom(item.file);
    const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (source.width * source.height)));
    const width = Math.round(source.width * scale);
    const height = Math.round(source.height * scale);
    const work = canvas(width, height);
    const context = work.getContext('2d', { willReadFrequently: true });
    context.drawImage(source, 0, 0, width, height);
    source.close?.();
    item.originalUrl ??= URL.createObjectURL(await toBlob(work, ''));
    item.image.src = item.originalUrl;
    const finish = { width, height, sensitivity: Number($('#strength').value) };
    if (selected('mode') !== 'ink') {
      finish.mask = await modelMask(work, width, height, (message) => {
        item.status.textContent = message.working ? text.working : `${text.downloading} ${Math.round(message.progress * 100)}%`;
      });
    }
    const pixels = context.getImageData(0, 0, width, height).data;
    const transfer = [pixels.buffer, ...(finish.mask ? [finish.mask.buffer] : [])];
    const result = await ask({ pixels, finish }, transfer);
    context.putImageData(new ImageData(result, width, height), 0, 0);
    // Keep compressed files, not canvases, so a large batch does not exhaust memory.
    item.cutout = await toBlob(work, '');
    work.width = work.height = 0;
    item.showOriginal = false;
    item.toggle.textContent = text.original;
    await render(item);
    item.link.hidden = item.toggle.hidden = false;
    item.status.textContent = scale < 1 ? `${text.done}. ${text.tooBig}` : text.done;
    item.row.dataset.state = 'done';
  } catch (error) {
    console.error(error);
    item.status.textContent = error.unsupported ? text.unsupported : text.failed;
    item.row.dataset.state = 'failed';
  }
  $('#status').textContent = `${item.file.name}: ${item.status.textContent}`;
  $('#all').hidden = [...items].filter((i) => i.cutout).length < 2;
}

// One at a time keeps memory use predictable.
let queue = Promise.resolve();
const enqueue = (item) => { queue = queue.then(() => items.has(item) && cut(item)); };

function add(file) {
  const row = document.createElement('li');
  row.className = 'result';
  row.innerHTML = '<div class="result__view checker"><img alt=""></div><p class="result__name"></p><p class="result__status"></p><div class="result__actions"><a class="btn btn--primary" hidden></a><button type="button" class="btn" data-act="toggle" hidden></button><button type="button" class="btn" data-act="remove"></button></div>';
  const item = {
    file, row, image: row.querySelector('img'), status: row.querySelector('.result__status'),
    link: row.querySelector('a'), toggle: row.querySelector('[data-act="toggle"]'),
  };
  row.querySelector('.result__name').textContent = file.name;
  item.image.alt = file.name;
  item.link.textContent = text.download;
  item.link.download = `${file.name.replace(/\.[^.]+$/, '') || 'image'}-nobg.png`;
  const remove = row.querySelector('[data-act="remove"]');
  remove.textContent = text.remove;
  remove.addEventListener('click', () => {
    items.delete(item);
    URL.revokeObjectURL(item.url);
    URL.revokeObjectURL(item.originalUrl);
    row.remove();
    $('#all').hidden = [...items].filter((i) => i.cutout).length < 2;
  });
  item.toggle.addEventListener('click', () => {
    item.showOriginal = !item.showOriginal;
    item.toggle.textContent = item.showOriginal ? text.cutout : text.original;
    item.image.src = item.showOriginal ? item.originalUrl : item.url;
  });
  items.add(item);
  results.append(row);
  enqueue(item);
}

// No filtering by MIME type: some systems report none for WebP or AVIF. A file that cannot be decoded says so.
const addAll = (files) => [...files].forEach(add);

$('#file').addEventListener('change', (e) => { addAll(e.target.files); e.target.value = ''; });
addEventListener('paste', (e) => addAll(e.clipboardData.files));
const drop = $('#drop');
for (const type of ['dragenter', 'dragover']) addEventListener(type, (e) => { e.preventDefault(); drop.classList.add('is-over'); });
addEventListener('dragleave', (e) => { if (!e.relatedTarget) drop.classList.remove('is-over'); });
addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('is-over'); addAll(e.dataTransfer.files); });

for (const input of document.querySelectorAll('input[name="bg"], #colour')) {
  input.addEventListener('change', () => {
    if (input.id === 'colour') document.querySelector('input[name="bg"][value="custom"]').checked = true;
    items.forEach((item) => item.cutout && render(item));
  });
}
for (const input of document.querySelectorAll('input[name="mode"], #strength')) {
  input.addEventListener('change', () => items.forEach(enqueue));
}
$('#all').addEventListener('click', async () => {
  for (const item of items) {
    if (!item.cutout) continue;
    item.link.click();
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
});
