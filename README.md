# Unbackdrop: free, open-source background remover

Remove image backgrounds **on your own device**, in the browser or from your coding agent.
No uploads, no account, no API key, no watermark.

**Website:** https://nudarofficial.github.io/unbackdrop/ · English, Español, Français, 简体中文

![Before and after](web/static/og.png)

## Agent skill: `/remove-background`

Needs Node.js 20 or newer.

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
npm ci --prefix skills/remove-background/scripts --onnxruntime-node-install=skip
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

## Limits

- Tested on only 10 openly licensed images. Good on portraits, pets and products; weak on grainy old photos.
- Single-threaded in the browser on hosts without cross-origin isolation headers. On a 2016 laptop (i7-6600U) a photo takes about 20 s.
- `--hd` gives better edges but is slow without a strong machine: 5.5 minutes for one photo on the same laptop.
- WebGPU is experimental and off by default (`?backend=webgpu`); it has not been verified on real hardware.
- Translations have not been reviewed by native speakers.

## Develop

```sh
npm ci
npm ci --prefix skills/remove-background/scripts --onnxruntime-node-install=skip
npm run build && npm test
npm run test:e2e   # needs Google Chrome; downloads the model
npm run serve      # http://localhost:4173
```

[Research and strategy](docs/STRATEGY.md) · [Search setup and monitoring](docs/MONITORING.md) · [Third-party licences](THIRD-PARTY.md)

MIT licence.
