// Static SEO checks on a fresh build.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const SITE = process.env.TEST_SITE_URL || 'https://example.test/sub/';
const BASE = new URL(SITE).pathname;
execFileSync(process.execPath, [path.join(root, 'web/build.mjs')], { env: { ...process.env, SITE_URL: SITE, GOOGLE_SITE_VERIFICATION: 'tok', REPO_URL: 'https://github.com/example/unbackdrop', INDEXNOW_KEY: 'abc123', OUT_DIR: 'dist-test' } });
const read = (f) => readFileSync(path.join(root, 'dist-test', f), 'utf8');
const sitemap = read('sitemap.xml');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const file = (u) => `${u.slice(SITE.length)}index.html`;
const one = (html, re) => { const all = [...html.matchAll(re)]; assert.equal(all.length, 1, String(re)); return all[0][1]; };
const alternates = (html) => Object.fromEntries([...html.matchAll(/rel="alternate" hreflang="(.*?)" href="(.*?)"/g)].map((m) => [m[1], m[2]]));

test('sitemap lists 20 unique pages that exist', () => {
  assert.equal(urls.length, 20);
  assert.equal(new Set(urls).size, 20);
  for (const u of urls) assert.ok(existsSync(path.join(root, 'dist-test', file(u))), u);
});

test('titles, descriptions, canonicals, headings and structured data', () => {
  const titles = new Set(), descriptions = new Set();
  for (const u of urls) {
    const html = read(file(u));
    const title = one(html, /<title>(.*?)<\/title>/g);
    const description = one(html, /name="description" content="(.*?)"/g);
    assert.equal(one(html, /rel="canonical" href="(.*?)"/g), u);
    one(html, /<h1>(.*?)<\/h1>/g);
    assert.ok(title.length <= 65, `long title ${title}`);
    assert.ok(description.length <= 165, `long description ${description}`);
    titles.add(title); descriptions.add(description);
    for (const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) JSON.parse(m[1]);
    assert.ok(html.includes('google-site-verification" content="tok"'));
    for (const m of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      const target = m[1].slice(BASE.length);
      assert.ok(m[1].startsWith(BASE) && existsSync(path.join(root, 'dist-test', target.endsWith('/') || !target ? `${target}index.html` : target)), `broken ${m[1]} on ${u}`);
    }
  }
  assert.equal(titles.size, 20); assert.equal(descriptions.size, 20);
});

test('hreflang is self-referencing and reciprocal', () => {
  for (const u of urls) {
    const map = alternates(read(file(u)));
    assert.deepEqual(Object.keys(map).sort(), ['en', 'es', 'fr', 'x-default', 'zh-Hans']);
    assert.ok(Object.values(map).includes(u));
    for (const other of Object.values(map)) assert.deepEqual(alternates(read(file(other))), map);
  }
});

test('language, social tags and structured data agree with the page', () => {
  for (const u of urls) {
    const html = read(file(u));
    const lang = one(html, /<html lang="(.*?)">/g);
    assert.equal(alternates(html)[lang], u);
    assert.equal(one(html, /property="og:url" content="(.*?)"/g), u);
    assert.equal(one(html, /property="og:image" content="(.*?)"/g), `${SITE}og.png`);
    const data = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const app = data.find((d) => d['@type'] === 'WebApplication');
    assert.equal(app.url, u);
    assert.equal(app.inLanguage, lang);
    assert.equal(app.description.replace(/&/g, '&amp;'), one(html, /name="description" content="(.*?)"/g));
    const crumbs = data.find((d) => d['@type'] === 'BreadcrumbList');
    if (crumbs) assert.equal(crumbs.itemListElement.at(-1).item, u);
  }
  assert.ok(existsSync(path.join(root, 'dist-test', 'og.png')));
  assert.ok(read('404.html').includes('noindex'));
});

test('sitemap alternates match the pages', () => {
  for (const block of sitemap.match(/<url>.*?<\/url>/g)) {
    const u = block.match(/<loc>(.*?)<\/loc>/)[1];
    const listed = Object.fromEntries([...block.matchAll(/hreflang="(.*?)" href="(.*?)"/g)].map((m) => [m[1], m[2]]));
    assert.deepEqual(listed, alternates(read(file(u))));
  }
});

test('crawler files', () => {
  assert.ok(read('robots.txt').includes(`${SITE}sitemap.xml`));
  assert.equal(read('abc123.txt'), 'abc123');
  assert.ok(read('llms.txt').startsWith('# Unbackdrop'));
});
