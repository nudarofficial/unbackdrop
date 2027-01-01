# What was tested, and what was not

Tests ran on 31 December 2026 and 1 January 2027. Browser, speed and quality results come from one Windows 11
laptop (Intel i7-6600U, 8 GB, 2016). Timings are lab measurements on that machine, not promises.

## Automated tests

| Suite | Covers |
|---|---|
| `npm test` | Image maths, command line behaviour, checksum rejection, SEO checks on a fresh build |
| GitHub Actions | The `npm test` suite (21 tests) and one photo cutout on Ubuntu, macOS and Windows with Node 24, and on Ubuntu with Node 20.11. The photo step shows the command ran and wrote a file; it does not check transparency or quality |
| `test/e2e.mjs` (Chrome) | Upload to download, transparency, no uploads, bulk (10 x 12 MP, signature mode), keyboard use, 20 pages in both themes at 1280 and 360 px with axe |
| `test/backends.mjs` (Chrome) | WebAssembly by default, five WebGPU failure cases falling back, caching, corrupted model rejected |
| `test/browsers.mjs` | Photo and signature flows in Playwright's Firefox and WebKit builds |

## Speed

One 720 x 480 photo, model already loaded, WebAssembly, no cross-origin isolation unless stated.

| Browser | Seconds per photo | How measured |
|---|---|---|
| Chrome 159 | 11-23 | Automated runs |
| WebKit, Playwright build 26.0 (not Safari) | 26-34 | Automated runs |
| Chrome 159 | 26-39 | Two later rounds on battery with other programs busy |
| Firefox 162 (release build, no automation) | 36-63 | Same two later rounds; compare with the row above |
| Firefox 162, cross-origin isolated | 25-33 | One round |
| Edge 159 | 11 | One run |

The first photo also downloads about 48 MB, so it depends on the connection.
Playwright's Firefox build took 165-230 s for the same photo. That is far from the release build,
so it is not used as a measure of Firefox.

Lighthouse 12.8.2, mobile profile, local uncompressed server, median of 5: home page performance 98
(90-100), accessibility, best practices and SEO 100, LCP 1.7 s, CLS 0, total blocking time 150 ms.
Field Core Web Vitals do not exist until a site has visitors.

## Image quality

Judged by eye on 10 openly licensed images; there is no ground-truth score.

- Mostly good on portraits, pets and products. Weak on grainy old photographs.
- On a test portrait (`test/fixtures/portrait.webp`, the demo photo until January 2027) the default model cuts off hair behind the raised arm and leaves a faint smudge
  by one shoulder. `--hd` keeps that hair but took 5.5 minutes per photo.
- Alternatives screened on that photo: MODNet and U2-Net (human) kept more hair but left background in
  the cutout; IS-Net (general) lost the same hair. None replaced the default.

## Not tested

- GPU inference through WebGPU (the test GPU lacks a required feature; only the fallback is tested).
- Safari, iPhone, iPad and Android.
- Translations by native speakers.
- Any agent other than Claude Code (see the README).
- The website on a real host.
