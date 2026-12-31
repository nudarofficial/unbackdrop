// Notify IndexNow (Bing and others) after a deploy: SITE_URL=... INDEXNOW_KEY=... node scripts/indexnow.mjs
const site = process.env.SITE_URL?.replace(/\/?$/, '/');
const key = process.env.INDEXNOW_KEY;
if (!site || !key) { console.error('Set SITE_URL and INDEXNOW_KEY'); process.exit(2); }
const sitemap = await (await fetch(`${site}sitemap.xml`)).text();
const urlList = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
if (!urlList.length) { console.error('No URLs in the live sitemap'); process.exit(1); }
const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}${key}.txt`, urlList }),
});
console.log(`IndexNow: HTTP ${response.status} for ${urlList.length} URLs`);
process.exitCode = response.ok ? 0 : 1;
