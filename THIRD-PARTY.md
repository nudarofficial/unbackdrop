# Third-party components

The components in the table are installed or downloaded at run time, not copied into this repository.
The stylesheets include MIT-licensed code from Hallmark (notice below).

| Component | Licence | Used by |
|---|---|---|
| [ormbg](https://huggingface.co/schirrmacher/ormbg) (ONNX build by onnx-community) | Apache-2.0 | website, skill |
| [BiRefNet-lite](https://huggingface.co/ZhengPeng7/BiRefNet_lite) | MIT | skill `--hd` |
| ONNX Runtime (web and node) | MIT | website, skill |
| sharp | Apache-2.0 (bundles libvips, LGPL-3.0-or-later) | skill |
| heic-decode | ISC (uses libheif-js, LGPL-3.0) | skill, HEIC input |
| heic-to (libheif) | LGPL-3.0 | website, HEIC input |

## Training data of the models

The model authors publish the weights under the licences above. Some of the data they were trained on has
narrower terms. Whether that affects your use is a legal question this project cannot answer.

- ormbg lists P3M-10k, AIM-500, PPM-100 and synthetic images. The
  [PPM-100 alpha mattes](https://github.com/ZHKKKe/PPM#license) are CC BY-NC-SA 4.0 (non-commercial).
- BiRefNet-lite (`--hd`) was trained on DIS5K, whose
  [dataset terms](https://github.com/xuebinqin/DIS#7-term-of-use) allow non-commercial research and education only.

Smaller packages installed with the skill are MIT, ISC, BSD-3-Clause or Apache-2.0 (see
`skills/remove-background/scripts/package-lock.json`). On Windows the ONNX Runtime package also carries Microsoft's
DirectML and DXC libraries under their own terms.

The demo photo in `web/static/` is "Grosuplje-208686" by Miró Gomsi, CC0:
<https://commons.wikimedia.org/wiki/File:Grosuplje-208686.jpg>.

The test photo `test/fixtures/portrait.webp` is "Summer Girl", CC0:
<https://www.flickr.com/photos/140330936@N02/40807877071> (found through Openverse).

## Hallmark

`web/css/base.css`, `web/css/tokens.css` and parts of `web/css/site.css` come from the scaffold and theme of the
[Hallmark](https://github.com/nutlope/hallmark) design skill:

```
MIT License

Copyright (c) 2026 Hallmark contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
