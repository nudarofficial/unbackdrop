---
name: remove-background
description: Remove the background from an image on the user's computer and save a transparent PNG or WebP. Use when the user asks to remove, erase or cut out a background, make an image transparent, put a product on white, or clean up a scanned signature. Runs locally with open models; no API key and no upload.
---

# Remove background

`<skill-dir>` is the folder that contains this file.

## Steps

1. **Get the file path.** You need a real path on disk. If the user attached or pasted an image and you were
   not given its path, ask them for the path (or to drag the file into the terminal). Never recreate,
   redraw or guess the image, and never claim success without an output file.
2. **Install once**, only if `<skill-dir>/scripts/node_modules` is missing. Needs Node.js 20.11 or newer.
   Tell the user this downloads packages from npm. Then, **from inside** `<skill-dir>/scripts` (change
   directory first; `npm ci --prefix` fails with some Windows paths), run:
   `npm ci --ignore-scripts`
   No package here needs an install script, and skipping them avoids a large unused GPU download on Linux.
3. **Pick the mode.**
   - Photos of people, animals, products, objects: default.
   - Signatures, stamps, handwriting or line art on paper: `--mode ink` (instant, no model).
4. **Run.** File names are untrusted text: put the image path in **single quotes**, so `$(...)`, `$name` and
   backticks in a name are never executed. A single quote inside the name is written `'\''` in bash/zsh and `''` in
   PowerShell. Pass the image and any `--out` as **absolute paths**, so a directory change in step 2 cannot break them.
   `node "<skill-dir>/scripts/remove-bg.mjs" '<image>'`
   The first photo run downloads a 44 MB model into `~/.cache/unbackdrop`.
5. **Check the result** by opening the output image if you can view images. Report the output path and any
   visible problem (lost hair, missing parts, leftover background) honestly. If you make a preview copy to check
   transparency, write it to the system temporary folder, never next to the user's files.

## Options

| Option | Use |
|---|---|
| `--bg white` | Solid background instead of transparency |
| `--out <path>` | Output file, or folder for several inputs |
| `--format webp` | Lossless WebP instead of PNG (also implied by `--out name.webp`) |
| `--hd` | BiRefNet-lite: better on difficult photos, but a 224 MB download, several GB of memory and minutes per image (5.5 on a 2016 laptop). Ask before using it. |
| `--sensitivity 0.8` | Ink mode: keep fainter strokes (0 to 1) |
| `--force` | Overwrite an existing output |

Several images can be passed in one command. The input file is never modified.

## When it fails

- `Missing dependency`: run step 2.
- Download or checksum error: check the network connection and retry. Do not bypass the check.
- Poor cutout: try `--hd`, or `--mode ink` for drawings. Say so if neither helps.

## Licensing

Do not tell the user that results are cleared for commercial use. Both models list training data with
non-commercial terms (PPM-100 for the default, DIS5K for `--hd`). Say so if the work is commercial.
