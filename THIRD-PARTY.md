# Third-party components

None of these are copied into this repository; they are installed or downloaded at run time.

| Component | Licence | Used by |
|---|---|---|
| [ormbg](https://huggingface.co/schirrmacher/ormbg) (ONNX build by onnx-community) | Apache-2.0 | website, skill |
| [BiRefNet-lite](https://huggingface.co/ZhengPeng7/BiRefNet_lite) | MIT | skill `--hd` |
| ONNX Runtime (web and node) | MIT | website, skill |
| sharp | Apache-2.0 (bundles libvips, LGPL-3.0-or-later) | skill |
| heic-decode | ISC (uses libheif-js, LGPL-3.0) | skill, HEIC input |
| heic-to (libheif) | LGPL-3.0 | website, HEIC input |

Smaller packages installed with the skill are MIT, ISC, BSD-3-Clause or Apache-2.0 (see
`skills/remove-background/scripts/package-lock.json`). On Windows the ONNX Runtime package also carries Microsoft's
DirectML and DXC libraries under their own terms.

The demo photo in `web/static/` is "Summer Girl", CC0:
<https://www.flickr.com/photos/140330936@N02/40807877071> (found through Openverse).
