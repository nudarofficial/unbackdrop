// Backend choice, fallback and model integrity in Google Chrome: npm run build && node --test test/backends.mjs
// Models already in the skill's cache are served from disk, so only the runtime comes from the network.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { copyFileSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';

const root = path.resolve(import.meta.dirname, '..');
const sharp = createRequire(path.join(root, 'skills/remove-background/scripts/x.js'))('sharp');
const BASE = 'http://127.0.0.1:4175/';
const PHOTO = path.join(root, 'test/fixtures/portrait.webp');
const CACHE = path.join(homedir(), '.cache/unbackdrop/models');
const LOCAL = { 'model_quantized.onnx': 'ormbg-int8.onnx' };
// The 88 MB fp16 model is too large for Playwright to fulfil, so it is copied into dist/ for the duration.
const FP16 = path.join(CACHE, 'ormbg-fp16.onnx');
const COPY = path.join(root, 'dist/__fp16.onnx');
const REDIRECT = existsSync(FP16) ? "const realFetch = fetch; self.fetch = (u, ...rest) => realFetch(String(u).endsWith('model_fp16.onnx') ? '/__fp16.onnx' : u, ...rest);" : '';
const ABORT = "const realFetch = fetch; self.fetch = (u, ...rest) => String(u).endsWith('model_fp16.onnx') ? Promise.reject(new TypeError('blocked fp16')) : realFetch(u, ...rest);";
let server, browser;

before(async () => {
  server = spawn(process.execPath, [path.join(root, 'web/serve.mjs'), '4175']);
  await new Promise((r) => setTimeout(r, 800));
  if (existsSync(FP16)) copyFileSync(FP16, COPY);
  browser = await chromium.launch({ channel: 'chrome' });
});
after(async () => { await browser?.close(); server?.kill(); rmSync(COPY, { force: true }); });

const modelFile = (url) => path.join(CACHE, LOCAL[url.split('/').at(-1)] || '-');

async function session({ query = '', workerPrefix, fakeGpuRuntime, breakModel, browser: chosen = browser } = {}) {
  const context = await chosen.newContext({ acceptDownloads: true });
  const page = await context.newPage();
  const seen = { urls: [], stubbed: [], warnings: [] };
  context.on('request', (r) => seen.urls.push(r.url()));
  context.on('requestfailed', (r) => console.log('request failed:', r.url().slice(0, 90), r.failure()?.errorText));
  context.on('response', (r) => r.url().endsWith('__fp16.onnx') && r.ok() && seen.stubbed.push('fp16-served'));
  page.on('console', (m) => ['warning', 'error'].includes(m.type()) && seen.warnings.push(m.text()));
  await context.route(/huggingface\.co\//, async (route) => {
    const url = route.request().url();
    if (!existsSync(modelFile(url))) return route.continue();
    const body = readFileSync(modelFile(url));
    if (breakModel?.on) { body[1000] ^= 0xff; seen.stubbed.push('broken-model'); }
    await route.fulfill({ body, headers: { 'access-control-allow-origin': '*', 'content-type': 'application/octet-stream' } });
  });
  if (workerPrefix) await context.route('**/worker.js', async (route) => {
    seen.stubbed.push('worker');
    const response = await route.fetch();
    await route.fulfill({ response, body: `${workerPrefix}\n${await response.text()}` });
  });
  if (fakeGpuRuntime) await context.route(/ort\.webgpu\.min\.mjs/, (route) => {
    seen.stubbed.push('gpu-runtime');
    return route.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fakeGpuRuntime });
  });
  await page.goto(`${BASE}${query}`);
  return { context, page, seen };
}

async function cut(page, count = 1) {
  await page.setInputFiles('#file', PHOTO);
  await page.waitForFunction((n) => document.querySelectorAll('.result[data-state="done"], .result[data-state="failed"]').length === n, count, { timeout: 500000 });
  return { state: await page.locator('.result').last().getAttribute('data-state'), backend: await page.getAttribute('body', 'data-backend') };
}

async function alpha(page) {
  const [file] = await Promise.all([page.waitForEvent('download'), page.click('.result a.btn--primary')]);
  return sharp(await file.path()).extractChannel(3).raw().toBuffer();
}

const GOOD_ADAPTER = `Object.defineProperty(navigator, 'gpu', { value: { requestAdapter: async () => ({ features: new Set(['shader-f16']) }) }, configurable: true });`;
const runtime = (create) => `export const env = { wasm: {} }; export class Tensor {} export const InferenceSession = { create: async () => { ${create} } };`;

test('default: WebAssembly, and nothing WebGPU is requested; second visit uses the cache', { timeout: 600000 }, async () => {
  const { context, page, seen } = await session();
  assert.deepEqual(await cut(page), { state: 'done', backend: 'wasm' });
  assert.equal(seen.urls.some((u) => /ort\.webgpu|model_fp16/.test(u)), false);
  assert.equal(seen.urls.filter((u) => u.includes('huggingface')).length, 1);
  seen.urls.length = 0;
  await page.reload();
  assert.deepEqual(await cut(page), { state: 'done', backend: 'wasm' });
  assert.equal(seen.urls.some((u) => u.includes('huggingface')), false, 'model must come from the cache');
  await context.close();
});

const fallbacks = {
  'no navigator.gpu': { workerPrefix: `Object.defineProperty(navigator, 'gpu', { value: undefined, configurable: true });` },
  'adapter without shader-f16': { workerPrefix: `Object.defineProperty(navigator, 'gpu', { value: { requestAdapter: async () => ({ features: new Set() }) }, configurable: true });` },
  'WebGPU session creation fails': { workerPrefix: GOOD_ADAPTER + REDIRECT, fakeGpuRuntime: runtime(`throw new Error('no device');`) },
  'WebGPU inference fails': { workerPrefix: GOOD_ADAPTER + REDIRECT, fakeGpuRuntime: runtime(`return { inputNames: ['x'], outputNames: ['y'], run: async () => { throw new Error('device lost'); } };`) },
  'WebGPU model download fails': { workerPrefix: GOOD_ADAPTER + ABORT },
};
for (const [name, options] of Object.entries(fallbacks)) {
  test(`fallback to WebAssembly: ${name}`, { timeout: 600000 }, async () => {
    const { context, page, seen } = await session({ query: '?backend=webgpu', ...options });
    assert.deepEqual(await cut(page), { state: 'done', backend: 'wasm' });
    assert.ok(seen.stubbed.includes('worker'), 'worker stub was applied');
    if (options.fakeGpuRuntime) assert.ok(seen.stubbed.includes('gpu-runtime'), 'fake runtime was used');
    // Each case must fail for the intended reason, not because a stub broke something else.
    const reason = seen.warnings.filter((w) => w.includes('WebGPU unavailable')).join(' ');
    if (name.includes('session creation')) assert.match(reason, /no device/);
    else if (name.includes('download')) assert.match(reason, /blocked fp16/);
    else assert.equal(reason, '');
    if (name.includes('inference')) assert.ok(seen.stubbed.includes('fp16-served'));
    await context.close();
  });
}

test('a corrupted model is rejected, not cached, and a retry recovers', { timeout: 600000 }, async () => {
  const breakModel = { on: true };
  const { context, page, seen } = await session({ breakModel });
  assert.equal((await cut(page)).state, 'failed');
  assert.ok(seen.stubbed.includes('broken-model'));
  assert.ok(seen.warnings.some((w) => w.includes('checksum')), seen.warnings.join('\n'));
  assert.equal(await page.evaluate(async () => (await (await caches.open('unbackdrop-models')).keys()).length), 0);
  breakModel.on = false;
  assert.equal((await cut(page, 2)).state, 'done');
  await context.close();
});

test('real GPU in a visible window: report the backend and compare the mask with WebAssembly', { timeout: 600000 }, async () => {
  const headed = await chromium.launch({ channel: 'chrome', headless: false });
  try {
    const cpu = await session({ browser: headed });
    await cut(cpu.page);
    const gpu = await session({ browser: headed, query: '?backend=webgpu' });
    const started = Date.now();
    const result = await cut(gpu.page);
    const a = await alpha(cpu.page), b = await alpha(gpu.page);
    let difference = 0;
    for (let i = 0; i < a.length; i++) difference += Math.abs(a[i] - b[i]);
    console.log(`real GPU request: state=${result.state} backend=${result.backend} seconds=${(Date.now() - started) / 1000} mean alpha difference=${(difference / a.length).toFixed(2)}/255`);
    console.log(gpu.seen.warnings.join('\n'));
    assert.equal(result.state, 'done');
    assert.ok(difference / a.length < 8, 'WebGPU and WebAssembly masks disagree');
  } finally { await headed.close(); }
});
