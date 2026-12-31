// Regenerates the demo pair and social image from a CC0 photo: node web/make-assets.mjs <photo>
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const scripts = path.join(root, 'skills/remove-background/scripts');
const sharp = createRequire(path.join(scripts, 'x.js'))('sharp');
const photo = process.argv[2];
const cut = path.join(mkdtempSync(path.join(tmpdir(), 'ub-')), 'cut.png');
execFileSync(process.execPath, [path.join(scripts, 'remove-bg.mjs'), photo, '--out', cut], { stdio: 'inherit' });
const to = (f) => path.join(root, 'web/static', f);
await sharp(photo).rotate().resize(720, 480).webp({ quality: 78 }).toFile(to('demo-before.webp'));
await sharp(cut).resize(720, 480).webp({ quality: 80 }).toFile(to('demo-after.webp'));
const text = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><g font-family="Segoe UI, sans-serif" fill="#f4f1ea"><text x="64" y="250" font-size="72">Remove</text><text x="64" y="335" font-size="72">backgrounds</text><text x="64" y="420" font-size="72">on your device</text><text x="64" y="520" font-size="30" fill="#f5813f">Free. No upload. Open source.</text></g></svg>`);
const subject = await sharp(cut).trim().resize({ height: 630, width: 640, fit: 'inside' }).png().toBuffer({ resolveWithObject: true });
await sharp({ create: { width: 1200, height: 630, channels: 4, background: '#14110d' } })
  .composite([{ input: subject.data, left: 1200 - subject.info.width, top: 630 - subject.info.height }, { input: text, left: 0, top: 0 }])
  .png({ palette: true }).toFile(to('og.png'));
