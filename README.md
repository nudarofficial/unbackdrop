# Unbackdrop: free, open-source background remover

Remove image backgrounds **on your own device**, in the browser or from your coding agent.
No uploads, no account, no API key, no watermark.

> **Commercial use is not cleared.** The code is MIT licensed, but both models list training data with
> non-commercial terms. Do not treat this project as cleared for commercial work. See [THIRD-PARTY.md](THIRD-PARTY.md).

**Website:** not deployed yet. Run it locally (see [Develop](#develop)). English, Español, Français, 简体中文.

![Before and after](web/static/og.png)

## Agent skill: `/remove-background`

Needs Node.js 20.11 or newer.

```sh
npx skills add nudarofficial/unbackdrop
```

Or copy `skills/remove-background` into your agent's skills folder.

| Agent | Folder | How to call it | Status |
|---|---|---|---|
| Claude Code | `~/.claude/skills/` | `/remove-background photo.jpg` | **Run end to end** (Claude Code 2.1.358, Windows 11, January 2027) |
| OpenAI Codex | `~/.agents/skills/` | `$remove-background` | **Never run.** A project install from a local clone put the files in `.agents/skills/` |
| Cursor | `~/.cursor/skills/` | `/remove-background` | **Never run.** A project install from a local clone put the files in `.agents/skills/` |
| Antigravity CLI | `.agents/skills/` | `/remove-background` | **Documented only, untested** |
| Gemini CLI | `~/.gemini/skills/` plus [this command](integrations/gemini/remove-background.toml) in `~/.gemini/commands/` | `/remove-background` | **Documented only, untested**; Google is replacing it with Antigravity |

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

| Browser | Status | Seconds per photo* |
|---|---|---|
| Chrome 159 | Full test suite | 11 to 39 |
| Firefox 162 | Timing run with the release build | 36 to 63 (25 to 33 with cross-origin isolation) |
| Edge 159 | Photo and signature flows | 11 |
| WebKit (Playwright build 26.0, not Safari) | Photo and signature flows | 26 to 34 |
| Safari, iPhone, Android | Not tested | |

\* A 720×480 photo, model already loaded, on a 2016 laptop. The spread reflects machine load.
Details and method: [docs/TESTING.md](docs/TESTING.md).

## Limits

- The default model can lose parts of a subject. On the demo portrait it cuts off hair behind the raised arm (`--hd` keeps it).
- Quality was judged by eye on 10 openly licensed images; weak on grainy old photos.
- Images above 24 megapixels (16 on iPhone and iPad) are scaled down.
- `--hd` took 5.5 minutes for one photo on the test laptop.
- WebGPU is off by default; GPU inference has never been run.
- Translations have not been reviewed by native speakers.
- Commercial use is unresolved (see the note at the top).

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

[Testing](docs/TESTING.md) · [Third-party licences](THIRD-PARTY.md)

MIT licence.
