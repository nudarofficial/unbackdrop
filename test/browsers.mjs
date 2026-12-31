// Firefox and WebKit smoke test: npm run build && node test/browsers.mjs [firefox|webkit] [url]
// Needs: npx playwright-core install firefox webkit. Playwright's WebKit is not Safari.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import * as playwright from 'playwright-core';

const root = path.resolve(import.meta.dirname, '..');
const sharp = createRequire(path.join(root, 'skills/remove-background/scripts/x.js'))('sharp');
const names = process.argv[2] ? [process.argv[2]] : ['firefox', 'webkit'];
const BASE = process.argv[3] || 'http://127.0.0.1:4176/';
const server = process.argv[3] ? null : spawn(process.execPath, [path.join(root, 'web/serve.mjs'), '4176']);
await new Promise((r) => setTimeout(r, 800));
const signature = await sharp(Buffer.from('<svg width="600" height="240" xmlns="http://www.w3.org/2000/svg"><rect width="600" height="240" fill="#e8e4da"/><path d="M40 160 C120 20 180 220 260 110 S420 60 560 140" fill="none" stroke="#1c2a7a" stroke-width="5"/></svg>')).png().toBuffer();
const flows = [
  ['photo', '', path.join(root, 'web/static/demo-before.webp'), 0.25],
  ['signature', 'remove-signature-background/', { name: 'sig.png', mimeType: 'image/png', buffer: signature }, 0.9],
];
let failed = 0;
for (const name of names) {
  let browser;
  try { browser = await playwright[name].launch(); }
  catch (error) { console.log(name, 'could not start:', error.message.split('\n')[0]); failed++; continue; }
  console.log(name, browser.version());
  for (const [label, dir, file, minimumClear] of flows) {
    const context = await browser.newContext({ acceptDownloads: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    const started = Date.now();
    let outcome;
    try {
      await page.goto(`${BASE}${dir}`);
      await page.setInputFiles('#file', file);
      await page.waitForSelector('.result[data-state="done"], .result[data-state="failed"]', { timeout: 500000 });
      const [download] = await Promise.all([page.waitForEvent('download'), page.click('.result a.btn--primary', { timeout: 10000 })]);
      const { data, info } = await sharp(await download.path()).raw().toBuffer({ resolveWithObject: true });
      let clear = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] < 10) clear++;
      const share = clear / (info.width * info.height);
      if (info.channels !== 4 || share < minimumClear) throw new Error(`bad output: ${info.channels} channels, ${share} transparent`);
      outcome = `PASS ${info.width}x${info.height} ${(share * 100).toFixed(0)}% transparent backend=${await page.getAttribute('body', 'data-backend')}`;
    } catch (error) { outcome = `FAIL ${error.message.split('\n')[0]} | ${errors.join(' | ')}`; failed++; }
    console.log(name, label, outcome, `${(Date.now() - started) / 1000}s`);
    await context.close();
  }
  await browser.close();
}
server?.kill();
process.exitCode = failed ? 1 : 0;
