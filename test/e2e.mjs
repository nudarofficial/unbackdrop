// Real browser test (needs Google Chrome): npm run build && npm run test:e2e
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { chromium } from 'playwright-core';
import AxeBuilder from '@axe-core/playwright';
import { LANGS, PAGES, t } from '../web/content.mjs';

const root = path.resolve(import.meta.dirname, '..');
const sharp = createRequire(path.join(root, 'skills/remove-background/scripts/x.js'))('sharp');
const BASE = process.env.E2E_URL || 'http://127.0.0.1:4173/';
const SHOTS = process.env.E2E_SHOTS || path.join(root, 'test/shots');
const PHOTO = path.join(root, 'test/fixtures/portrait.webp');
const dirOf = (l, p) => [l === 'en' ? '' : l.toLowerCase(), t[l][p].slug].filter(Boolean).map((s) => `${s}/`).join('');
let server, browser;

before(async () => {
  mkdirSync(SHOTS, { recursive: true });
  if (!process.env.E2E_URL) {
    server = spawn(process.execPath, [path.join(root, 'web/serve.mjs'), '4173']);
    await new Promise((r) => setTimeout(r, 800));
  }
  browser = await chromium.launch({ channel: 'chrome' });
});
after(async () => { await browser?.close(); server?.kill(); });

async function open(url, options = {}) {
  const context = await browser.newContext({ acceptDownloads: true, ...options });
  const page = await context.newPage();
  const errors = [], requests = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  context.on('request', (r) => requests.push({ method: r.method(), url: r.url(), body: r.postDataBuffer()?.length || 0 }));
  await page.goto(url, { waitUntil: 'load' });
  return { context, page, errors, requests };
}

async function download(page) {
  const [file] = await Promise.all([page.waitForEvent('download'), page.click('.result a.btn--primary')]);
  return sharp(await file.path()).raw().toBuffer({ resolveWithObject: true });
}
const share = ({ data, info }, test) => { let n = 0; for (let i = 3; i < data.length; i += 4) if (test(data[i])) n++; return n / (info.width * info.height); };

test('photo: upload, cut out, download, nothing uploaded (WebAssembly)', { timeout: 600000 }, async () => {
  const { context, page, errors, requests } = await open(`${BASE}?backend=wasm`);
  assert.equal(requests.some((r) => /huggingface|jsdelivr/.test(r.url)), false, 'model must not load before a file is chosen');
  const started = Date.now();
  await page.setInputFiles('#file', PHOTO);
  await page.waitForSelector('.result[data-state="done"], .result[data-state="failed"]', { timeout: 500000 });
  console.log(`wasm first run ${(Date.now() - started) / 1000}s backend=${await page.getAttribute('body', 'data-backend')}`);
  assert.equal(await page.getAttribute('.result', 'data-state'), 'done', errors.join('\n'));
  const png = await download(page);
  assert.deepEqual([png.info.width, png.info.height, png.info.channels], [720, 480, 4]);
  assert.ok(share(png, (a) => a < 10) > 0.25, 'background removed');
  assert.ok(share(png, (a) => a > 245) > 0.15, 'subject kept');
  // White background re-export without running the model again.
  await page.check('input[name="bg"][value="#ffffff"]');
  await page.waitForTimeout(800);
  assert.equal(share(await download(page), (a) => a === 255), 1);
  await page.screenshot({ path: path.join(SHOTS, 'result.png'), fullPage: false });
  // Second image reuses the loaded model.
  const again = Date.now();
  await page.setInputFiles('#file', PHOTO);
  await page.waitForFunction(() => document.querySelectorAll('.result[data-state="done"]').length === 2, null, { timeout: 300000 });
  console.log(`wasm warm run ${(Date.now() - again) / 1000}s`);
  assert.equal(await page.isVisible('#all'), true);
  const hosts = new Set(requests.filter((r) => r.url.startsWith('http')).map((r) => new URL(r.url).hostname));
  console.log('hosts contacted:', [...hosts].join(', '));
  assert.deepEqual(requests.filter((r) => r.method !== 'GET' || r.body), [], 'only plain downloads, no uploads');
  await context.close();
});

test('photo: the opt-in WebGPU request still produces a result', { timeout: 600000 }, async () => {
  const { context, page, errors } = await open(`${BASE}?backend=webgpu`);
  const started = Date.now();
  await page.setInputFiles('#file', PHOTO);
  await page.waitForSelector('.result[data-state="done"], .result[data-state="failed"]', { timeout: 500000 });
  console.log(`default run ${(Date.now() - started) / 1000}s backend=${await page.getAttribute('body', 'data-backend')}`);
  assert.equal(await page.getAttribute('.result', 'data-state'), 'done', errors.join('\n'));
  await context.close();
});

test('signature page: ink mode, no model request', async () => {
  const { context, page, requests } = await open(`${BASE}${dirOf('en', 'signature')}`);
  const svg = '<svg width="600" height="240" xmlns="http://www.w3.org/2000/svg"><rect width="600" height="240" fill="#e8e4da"/><path d="M40 160 C120 20 180 220 260 110 S420 60 560 140" fill="none" stroke="#1c2a7a" stroke-width="5"/></svg>';
  await page.setInputFiles('#file', { name: 'sig.png', mimeType: 'image/png', buffer: await sharp(Buffer.from(svg)).png().toBuffer() });
  await page.waitForSelector('.result[data-state="done"]');
  const png = await download(page);
  assert.ok(share(png, (a) => a < 10) > 0.9);
  assert.ok(share(png, (a) => a > 245) > 0.005);
  assert.equal(requests.some((r) => /huggingface|jsdelivr/.test(r.url)), false);
  await context.close();
});

test('unreadable file is reported, not faked', async () => {
  const { context, page } = await open(BASE);
  await page.setInputFiles('#file', { name: 'broken.png', mimeType: 'image/png', buffer: Buffer.from('not an image') });
  await page.waitForSelector('.result[data-state="failed"]');
  assert.equal(await page.isVisible('.result a.btn--primary'), false);
  await context.close();
});

test('every page: both themes, mobile width, accessibility, no errors', { timeout: 600000 }, async () => {
  const problems = [];
  for (const scheme of ['light', 'dark']) for (const [width, height] of [[1280, 800], [360, 740]]) {
    const { context, page, errors } = await open(BASE, { colorScheme: scheme, viewport: { width, height } });
    for (const lang of LANGS) for (const name of PAGES) {
      const where = `${scheme} ${width} ${lang} ${name}`;
      await page.goto(`${BASE}${dirOf(lang, name)}`, { waitUntil: 'load' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      const wide = await page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('pre')).length);
      if (overflow > 0 || wide) problems.push(`${where}: ${wide} elements wider than the screen`);
      const found = (await new AxeBuilder({ page }).analyze()).violations;
      for (const v of found) problems.push(`${where}: ${v.id} ${v.nodes[0].target}`);
      if (name === 'home' && (lang === 'en' || lang === 'zh-Hans')) await page.screenshot({ path: path.join(SHOTS, `${lang}-${scheme}-${width}.png`), fullPage: true });
      if (width === 1280) assert.ok((await page.locator('#drop').boundingBox()).y < height, `${where}: drop zone below the fold`);
    }
    problems.push(...errors);
    await context.close();
  }
  assert.deepEqual(problems, []);
});

test('theme switch persists and language switch navigates', async () => {
  const { context, page } = await open(BASE, { colorScheme: 'light' });
  const paper = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const light = await paper();
  await page.selectOption('#theme', 'dark');
  assert.notEqual(await paper(), light);
  await page.reload();
  assert.notEqual(await paper(), light);
  await Promise.all([page.waitForURL(/\/es\/$/), page.selectOption('#lang', { label: 'Español' })]);
  assert.equal(await page.getAttribute('html', 'lang'), 'es');
  await context.close();
});

test('bulk: a batch of twelve-megapixel images, then download all', { timeout: 600000 }, async () => {
  const { context, page, errors } = await open(`${BASE}${dirOf('en', 'signature')}`);
  const paper = await sharp({ create: { width: 4000, height: 3000, channels: 3, background: '#e8e4da' } })
    .composite([{ input: { create: { width: 2000, height: 40, channels: 3, background: '#1c2a7a' } }, left: 1000, top: 1500 }]).jpeg().toBuffer();
  const names = [];
  page.on('download', (d) => names.push(d.suggestedFilename()));
  await page.setInputFiles('#file', Array.from({ length: 10 }, (_, i) => ({ name: `p${i}.jpg`, mimeType: 'image/jpeg', buffer: paper })));
  await page.waitForFunction(() => document.querySelectorAll('.result[data-state="done"]').length === 10, null, { timeout: 500000 });
  await page.click('#all');
  await page.waitForTimeout(8000);
  assert.deepEqual(names.sort(), Array.from({ length: 10 }, (_, i) => `p${i}-nobg.png`));
  assert.deepEqual(errors, []);
  await context.close();
});

test('keyboard only: tab to the upload button and open the file chooser', async () => {
  const { context, page } = await open(`${BASE}${dirOf('en', 'signature')}`);
  let found = false;
  for (let i = 0; i < 30 && !found; i++) {
    await page.keyboard.press('Tab');
    found = await page.evaluate(() => document.activeElement?.id === 'file');
  }
  assert.ok(found, 'file input is reachable with Tab');
  const outline = await page.evaluate(() => getComputedStyle(document.querySelector('#file').parentElement).outlineStyle);
  assert.equal(outline, 'solid', 'focus is visible on the button');
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.keyboard.press('Enter')]);
  assert.ok(chooser.isMultiple());
  await context.close();
});

test('a file without a MIME type is processed, and a non-image is reported', async () => {
  const { context, page } = await open(`${BASE}${dirOf('en', 'signature')}`);
  await page.setInputFiles('#file', [
    { name: 'scan.webp', mimeType: '', buffer: await sharp({ create: { width: 200, height: 100, channels: 3, background: '#e8e4da' } }).webp().toBuffer() },
    { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('not an image') },
  ]);
  await page.waitForFunction(() => document.querySelectorAll('.result[data-state="done"], .result[data-state="failed"]').length === 2);
  assert.deepEqual(await page.locator('.result').evaluateAll((rows) => rows.map((r) => r.dataset.state)), ['done', 'failed']);
  await context.close();
});
