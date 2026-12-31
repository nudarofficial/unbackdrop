// Static site generator: node web/build.mjs  (SITE_URL sets the public address)
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { LANGS, PAGES, PRESETS, t } from './content.mjs';

const root = path.resolve(import.meta.dirname, '..');
const out = path.resolve(root, process.env.OUT_DIR || 'dist');
const SITE = (process.env.SITE_URL || 'http://localhost:4173/').replace(/\/?$/, '/');
const BASE = new URL(SITE).pathname;
const REPO = process.env.REPO_URL || '';
const GSC = process.env.GOOGLE_SITE_VERIFICATION || '';
const INDEXNOW = process.env.INDEXNOW_KEY || '';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const dirOf = (lang, page) => [lang === 'en' ? '' : lang.toLowerCase(), t[lang][page].slug].filter(Boolean).map((s) => `${s}/`).join('');
const url = (lang, page) => SITE + dirOf(lang, page);
const link = (lang, page) => BASE + dirOf(lang, page);
const ld = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

const section = (s) => `<section class="block"><h2>${esc(s.h)}</h2><div class="block__body">${[
  ...(s.p || []).map((p) => `<p>${p}</p>`),
  s.list ? `<ul>${s.list.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : '',
  s.table ? `<table><thead><tr>${s.table[0].map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${s.table.slice(1).map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '',
].join('')}</div></section>`;

function html(lang, page) {
  const L = t[lang], P = L[page], U = L.ui, preset = PRESETS[page] || {};
  const alternates = [...LANGS.map((l) => [l, url(l, page)]), ['x-default', url('en', page)]]
    .map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="${u}">`).join('\n');
  const app = {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Unbackdrop', url: url(lang, page),
    description: P.desc, inLanguage: lang, applicationCategory: 'MultimediaApplication', operatingSystem: 'Any with a modern browser',
    isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    license: 'https://opensource.org/license/mit', ...(REPO && { sameAs: [REPO] }),
  };
  const crumbs = page !== 'home' && {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [['Unbackdrop', url(lang, 'home')], [P.h1, url(lang, page)]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
  };
  const radio = (name, value, label, checked) => `<label class="choice"><input type="radio" name="${name}" value="${value}"${checked ? ' checked' : ''}><span>${esc(label)}</span></label>`;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(P.title)}</title>
<meta name="description" content="${esc(P.desc)}">
<link rel="canonical" href="${url(lang, page)}">
${alternates}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Unbackdrop">
<meta property="og:title" content="${esc(P.title)}">
<meta property="og:description" content="${esc(P.desc)}">
<meta property="og:url" content="${url(lang, page)}">
<meta property="og:locale" content="${L.locale}">
<meta property="og:image" content="${SITE}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${GSC ? `<meta name="google-site-verification" content="${esc(GSC)}">` : ''}
<link rel="icon" href="${BASE}favicon.svg" type="image/svg+xml">
<script>try{var m=localStorage.getItem('theme');if(m)document.documentElement.dataset.theme=m}catch(e){}</script>
<link rel="stylesheet" href="${BASE}style.css">
<script type="module" src="${BASE}app.js"></script>
${ld(app)}
${crumbs ? ld(crumbs) : ''}
</head>
<body data-mode="${preset.mode || 'photo'}" data-bg="${preset.bg || ''}" data-i18n="${esc(JSON.stringify(U))}">
<header class="bar container">
  <a class="brand" href="${link(lang, 'home')}">Unbackdrop</a>
  <nav>${PAGES.map((p) => `<a href="${link(lang, p)}"${p === page ? ' aria-current="page"' : ''}>${esc(L.nav[p])}</a>`).join('')}</nav>
  <div class="bar__tools">
    <label><span class="visually-hidden">${esc(U.language)}</span><select id="lang">${LANGS.map((l) => `<option value="${link(l, page)}" lang="${l}"${l === lang ? ' selected' : ''}>${t[l].name}</option>`).join('')}</select></label>
    <label><span class="visually-hidden">${esc(U.theme)}</span><select id="theme"><option value="">${esc(U.auto)}</option><option value="light">${esc(U.light)}</option><option value="dark">${esc(U.dark)}</option></select></label>
  </div>
</header>
<main class="container">
  <div class="hero">
    <div class="hero__text"><h1>${esc(P.h1)}</h1><p class="lead">${esc(P.lead)}</p></div>
    <div class="tool">
      <div id="drop" class="drop ticks">
        <p class="drop__title">${esc(U.drop)}</p>
        <label class="btn btn--primary">${esc(U.pick)}<input id="file" class="visually-hidden" type="file" multiple accept="image/*,.heic,.heif"></label>
        <p class="hint">${esc(U.paste)}</p>
        <noscript><p class="hint">${esc(U.noscript)}</p></noscript>
      </div>
      <div class="options">
        <fieldset><legend>${esc(U.mode)}</legend>${radio('mode', 'photo', U.photo, preset.mode !== 'ink')}${radio('mode', 'ink', U.ink, preset.mode === 'ink')}</fieldset>
        <fieldset><legend>${esc(U.bg)}</legend>${radio('bg', '', U.transparent, !preset.bg)}${radio('bg', '#ffffff', U.white, preset.bg === '#ffffff')}${radio('bg', 'custom', U.custom)}<input type="color" id="colour" value="#f4b183" aria-label="${esc(U.custom)}"></fieldset>
        <label class="strength">${esc(U.strength)}<input type="range" id="strength" min="0" max="1" step="0.05" value="0.5"></label>
      </div>
      <p class="hint">${esc(U.note)}</p>
    </div>
  </div>
  <p id="status" class="visually-hidden" role="status"></p>
  <ul id="results" class="results"></ul>
  <button id="all" class="btn" type="button" hidden>${esc(U.all)}</button>
  ${page === 'home' ? `<div class="demo">
    <figure><img src="${BASE}demo-before.webp" width="720" height="480" alt="${esc(U.demoAlt)}"><figcaption>${esc(U.before)}</figcaption></figure>
    <figure class="checker"><img src="${BASE}demo-after.webp" width="720" height="480" alt="${esc(U.demoAlt)}"><figcaption>${esc(U.after)}</figcaption></figure>
  </div><p class="hint">${esc(U.credit)}</p>` : ''}
  ${P.sections.map(section).join('\n')}
  <section class="block"><h2>${esc(U.questions)}</h2><div class="block__body">${P.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</div></section>
  <section class="block"><h2>${esc(U.skill)}</h2><div class="block__body"><p>${esc(L.skillText)}</p>${REPO ? `<pre><code>npx skills add ${esc(new URL(REPO).pathname.slice(1))}</code></pre><p><a href="${esc(REPO)}">${esc(U.source)}</a></p>` : ''}</div></section>
</main>
<footer class="container foot"><p>${esc(U.footer)}</p>${REPO ? `<p><a href="${esc(REPO)}">${esc(U.source)}</a></p>` : ''}</footer>
</body>
</html>
`;
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const urls = [];
for (const lang of LANGS) for (const page of PAGES) {
  const dir = path.join(out, dirOf(lang, page));
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, 'index.html'), html(lang, page));
  urls.push({ lang, page });
}

writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map(({ lang, page }) => `<url><loc>${url(lang, page)}</loc>${LANGS.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${url(l, page)}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${url('en', page)}"/></url>`).join('\n')}
</urlset>
`);
writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
writeFileSync(path.join(out, 'llms.txt'), `# Unbackdrop

> Free, open-source background remover. Images are processed on the user's device and are not uploaded. Model: ormbg (Apache-2.0). Code: MIT.

## Pages
${PAGES.map((p) => `- [${t.en[p].title}](${url('en', p)}): ${t.en[p].desc}`).join('\n')}
${REPO ? `\n## Source\n- [Repository and agent skill](${REPO})\n` : ''}`);
writeFileSync(path.join(out, '404.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found</title><link rel="stylesheet" href="${BASE}style.css"></head><body><main class="container"><h1>Page not found</h1><p><a href="${BASE}">Go to the background remover</a></p></main></body></html>`);
writeFileSync(path.join(out, '.nojekyll'), '');
if (INDEXNOW) writeFileSync(path.join(out, `${INDEXNOW}.txt`), INDEXNOW);

const css = ['tokens.css', 'base.css', 'site.css'].map((f) => readFileSync(path.join(root, 'web/css', f), 'utf8'));
// One request instead of three; the Hallmark stamp stays on the first line.
const stamp = css[2].match(/^(\/\*[\s\S]*?\*\/\s*)+/)?.[0] || '';
writeFileSync(path.join(out, 'style.css'), stamp + css[0] + css[1] + css[2].slice(stamp.length));
for (const f of readdirSync(path.join(root, 'web/static'))) copyFileSync(path.join(root, 'web/static', f), path.join(out, f));
for (const f of ['app.js', 'worker.js']) copyFileSync(path.join(root, 'web/src', f), path.join(out, f));
copyFileSync(path.join(root, 'skills/remove-background/scripts/core.mjs'), path.join(out, 'core.js'));
console.log(`Built ${urls.length} pages for ${SITE}`);
