// Skill command line behaviour that needs no model. Needs the skill dependencies (npm ci --ignore-scripts in skills/remove-background/scripts).
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const cli = path.join(root, 'skills/remove-background/scripts/remove-bg.mjs');
const dir = mkdtempSync(path.join(tmpdir(), 'unbackdrop-'));
// Spaces, quote and shell characters in the name must be treated as plain text.
const input = path.join(dir, "my 'odd' $(name).webp");
copyFileSync(path.join(root, 'web/static/demo-before.webp'), input);
const run = (...args) => spawnSync(process.execPath, [cli, input, '--mode', 'ink', ...args], { encoding: 'utf8' });
const magic = (file) => readFileSync(file).subarray(0, 12).toString('latin1');
test.after(() => rmSync(dir, { recursive: true, force: true }));

test('default output is a PNG next to the input', () => {
  assert.equal(run().status, 0);
  assert.ok(magic(path.join(dir, "my 'odd' $(name)-nobg.png")).includes('PNG'));
});
test('--out extension decides the format', () => {
  const out = path.join(dir, 'result.webp');
  assert.equal(run('--out', out).status, 0);
  assert.ok(magic(out).includes('WEBP'));
});
test('a wrong extension or a conflicting --format is refused', () => {
  assert.equal(run('--out', path.join(dir, 'a.jpg')).status, 2);
  assert.equal(run('--out', path.join(dir, 'a.png'), '--format', 'webp').status, 2);
  assert.equal(existsSync(path.join(dir, 'a.jpg')), false);
});
test('an existing output is not overwritten', () => {
  assert.equal(run().status, 1);
});

test('a model download that fails the checksum is rejected and nothing is kept', () => {
  const cache = path.join(dir, 'cache');
  const fake = 'data:text/javascript,globalThis.fetch=async()=>new Response("not the model")';
  const result = spawnSync(process.execPath, ['--import', fake, cli, input, '--out', path.join(dir, 'p.png')], { encoding: 'utf8', env: { ...process.env, UNBACKDROP_CACHE: cache } });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /checksum/);
  assert.equal(existsSync(path.join(cache, 'ormbg-int8.onnx')), false);
  assert.equal(existsSync(path.join(dir, 'p.png')), false);
});
