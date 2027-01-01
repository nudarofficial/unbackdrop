# Unbackdrop: free, open-source background remover

Remove image backgrounds **on your own device**, in the browser or from your coding agent.
No uploads, no account, no API key, no watermark.

**Website:** https://nudarofficial.github.io/unbackdrop/ · English, Español, Français, 简体中文

![Before and after](web/static/og.png)

## Agent skill: `/remove-background`

Needs Node.js 20.11 or newer.

```sh
npx skills add nudarofficial/unbackdrop
```

Or copy `skills/remove-background` into your agent's skills folder.

| Agent | Folder | How to call it | Status |
|---|---|---|---|
| Claude Code | `~/.claude/skills/` | `/remove-background photo.jpg` | Tested on Windows |
| OpenAI Codex | `~/.agents/skills/` | `$remove-background` | Untested, follows its docs |
| Cursor | `~/.cursor/skills/` | `/remove-background` | Untested, follows third-party guides |
| Antigravity CLI | `.agents/skills/` | `/remove-background` | Untested |
| Gemini CLI | `~/.gemini/skills/` plus [this command](integrations/gemini/remove-background.toml) in `~/.gemini/commands/` | `/remove-background` | Untested; Google is replacing it with Antigravity |

Attach an image **as a file path** (drag it into the terminal). A pasted image that has no path on disk cannot be processed by a script.

Without an agent:

```sh
cd skills/remove-background/scripts
npm ci --ignore-scripts
cd ../../..
node skills/remove-background/scripts/remove-bg.mjs photo.jpg
node skills/remove-background/scripts/remove-bg.mjs signature.jpg --mode ink
```

Run with `--help` for all options.

## Formats

| | Input | Output |
|---|---|---|
| Website | JPG, PNG, WebP, AVIF, GIF (first frame), BMP, HEIC | PNG |
| Skill | JPG, PNG, WebP, AVIF, GIF (first frame), TIFF, HEIC | PNG, WebP |

## Models

`ormbg` (Apache-2.0, 44 MB) by default; `BiRefNet-lite` (MIT, 224 MB) with `--hd` in the skill.
Downloads are pinned to a revision and verified by SHA-256.

## Browsers

Tested on Windows 11, on a 2016 laptop (i7-6600U). Times are for one 720×480 photo once the model is loaded.

| Browser | Result | Time per photo |
|---|---|---|
| Google Chrome | Full test suite passes | about 11 to 22 s (8 to 15 s with cross-origin isolation) |
| Microsoft Edge 159 | Photo and signature pass | about 11 s |
| WebKit (Playwright build 26.0) | Photo and signature pass | about 26 to 34 s |
| Firefox (Playwright build 142) | Photo and signature pass | about 230 s (165 s isolated). Real Firefox not yet measured |
| Safari, iPhone, Android | Not tested | |

## Limits

- Image quality was judged by eye on 10 openly licensed images. Mostly good on portraits, pets and products; weak on grainy old photos. On the demo portrait the default model cuts off hair behind the raised arm (`--hd` keeps it) and leaves a faint smudge by one shoulder.
- Images above 24 megapixels (16 on iPhone and iPad) are scaled down.
- `--hd` gives better edges but took 5.5 minutes for one photo on the test laptop.
- WebGPU is off by default (`?backend=webgpu`). Its fallback to WebAssembly is tested; GPU inference itself has never run, because the test machine's GPU lacks a required feature.
- Large images can freeze the page for about a second while they are copied.
- Translations have not been reviewed by native speakers.

## Security

- Images are never uploaded. The website downloads code from jsDelivr and models from Hugging Face.
- Model files are pinned to a revision and checked by SHA-256. The runtime scripts from jsDelivr are pinned by version but not hash-checked.

## Develop

```sh
npm ci
cd skills/remove-background/scripts
npm ci --ignore-scripts
cd ../../..
npm run build && npm test
npm run test:e2e   # needs Google Chrome; downloads the model
node --test test/backends.mjs   # WebGPU fallback, caching, checksums
node test/browsers.mjs          # Firefox and WebKit
npm run serve      # http://localhost:4173
```

Firefox and WebKit test builds hang while unpacking under Node 26. Install them with Node 22:
`npx -y node@22 node_modules/playwright-core/cli.js install firefox webkit`

[Research and strategy](docs/STRATEGY.md) · [Search setup and monitoring](docs/MONITORING.md) · [Third-party licences](THIRD-PARTY.md)

MIT licence.
