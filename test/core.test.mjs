import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { SIZE, MODELS, toTensor, toMask, applyMask, cleanEdges, inkCutout } from '../skills/remove-background/scripts/core.mjs';

const scripts = path.resolve(import.meta.dirname, '../skills/remove-background/scripts');
const sharp = createRequire(path.join(scripts, 'x.js'))('sharp');
const cli = (...a) => spawnSync(process.execPath, [path.join(scripts, 'remove-bg.mjs'), ...a], { encoding: 'utf8' });

// Unevenly lit paper with two known strokes.
function page(ink = [30, 30, 35]) {
  const w = 600, h = 300, data = new Uint8ClampedArray(w * h * 4), truth = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, light = 250 - (x / w) * 90;
    const stroke = Math.abs(y - (150 + 60 * Math.sin(x / 40))) < 3 || (Math.abs(x - 300) < 3 && y > 40 && y < 260);
    truth[i] = stroke ? 1 : 0;
    data.set(stroke ? [...ink, 255] : [light, light - 3, light - 10, 255], i * 4);
  }
  return { w, h, data, truth };
}
const iou = (data, truth) => {
  let both = 0, either = 0;
  truth.forEach((t, i) => { const a = data[i * 4 + 3] > 127; if (a && t) both++; if (a || t) either++; });
  return both / either;
};

for (const [name, colour] of [['black', [30, 30, 35]], ['blue', [40, 60, 180]], ['red', [200, 30, 40]]]) {
  test(`ink mode separates ${name} strokes from shaded paper`, () => {
    const p = page(colour);
    inkCutout(p.data, p.w, p.h);
    assert.ok(iou(p.data, p.truth) > 0.95, `IoU ${iou(p.data, p.truth)}`);
  });
}

test('ink mode keeps existing transparency', () => {
  const p = page();
  for (let i = 0; i < p.w * p.h; i++) p.data[i * 4 + 3] = 0;
  inkCutout(p.data, p.w, p.h);
  assert.ok(p.data.every((v, i) => i % 4 !== 3 || v === 0));
});

test('mask multiplies into alpha', () => {
  const rgba = new Uint8ClampedArray([1, 2, 3, 255, 1, 2, 3, 128]);
  applyMask(rgba, new Uint8Array([0, 255]));
  assert.deepEqual([rgba[3], rgba[7]], [0, 128]);
});

test('tensor is planar and normalised', () => {
  const px = new Uint8Array(SIZE * SIZE * 3); px.set([255, 0, 0]);
  const t = toTensor(px, 3, MODELS.fast);
  assert.equal(t[0], 1); assert.equal(t[SIZE * SIZE], 0);
  assert.ok(toTensor(px, 3, MODELS.hd)[0] > 2);
});

test('mask conversion applies sigmoid only when asked', () => {
  assert.deepEqual([...toMask([0, 1, -1], MODELS.fast)], [0, 255, 0]);
  assert.equal(toMask([0], MODELS.hd)[0], 128);
});

test('cli: ink mode writes a transparent png and never overwrites by accident', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'ub space '));
  const p = page(), input = path.join(dir, 'my sig.png');
  await sharp(Buffer.from(p.data.buffer), { raw: { width: p.w, height: p.h, channels: 4 } }).png().toFile(input);
  assert.equal(cli(input, '--mode', 'ink').status, 0);
  const { data } = await sharp(path.join(dir, 'my sig-nobg.png')).raw().toBuffer({ resolveWithObject: true });
  assert.ok(iou(data, p.truth) > 0.95);
  assert.equal(cli(input, '--mode', 'ink').status, 1);
  assert.equal(cli(input, '--mode', 'ink', '--force', '--bg', 'white', '--format', 'webp').status, 0);
  assert.equal(cli(input, '--mode', 'ink', '--out', input, '--force').status, 1);
});

test('cli: bad input fails loudly', () => {
  assert.equal(cli('nope.png', '--mode', 'ink').status, 1);
  assert.equal(cli('a.png', '--mode', 'magic').status, 2);
  assert.equal(cli().status, 2);
});

test('edge cleanup removes the old background colour from soft edges', () => {
  // Red subject on green, with a half-transparent mixed column between them.
  const w = 64, h = 64, data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = x < 30 ? 255 : x > 33 ? 0 : 128;
    data.set([a === 255 ? 200 : a === 0 ? 0 : 100, a === 255 ? 0 : a === 0 ? 200 : 100, 0, a], (y * w + x) * 4);
  }
  const solid = data.slice((32 * w + 10) * 4, (32 * w + 10) * 4 + 4);
  cleanEdges(data, w, h);
  const [r, g, , a] = data.slice((32 * w + 31) * 4, (32 * w + 31) * 4 + 4);
  assert.ok(r > 180 && g < 30, `edge is ${r},${g}`);
  assert.equal(a, 128);
  assert.deepEqual(data.slice((32 * w + 10) * 4, (32 * w + 10) * 4 + 4), solid);
});
