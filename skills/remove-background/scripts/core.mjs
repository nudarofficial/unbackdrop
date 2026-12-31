// Shared image maths for the website and the agent skill. No dependencies.

export const SIZE = 1024;
const HF = 'https://huggingface.co/onnx-community';
const ORMBG = `${HF}/ormbg-ONNX/resolve/034e2d884afbab897e10e78fc5bb566b29533fd6/onnx`;

// Pinned revisions and checksums: a changed file is rejected.
export const MODELS = {
  fast: {
    file: 'ormbg-int8.onnx', url: `${ORMBG}/model_quantized.onnx`, bytes: 44315205,
    sha256: 'ffbcae62a7b675d616e64cb392ee028786c4cf74f83596590fba13733ef00171', sigmoid: false,
  },
  gpu: {
    file: 'ormbg-fp16.onnx', url: `${ORMBG}/model_fp16.onnx`, bytes: 88117930,
    sha256: '06e4236d2c2fae771f56b6e4723b6ed870a554b661ea4da4a74f650bbd53cf57', sigmoid: false,
  },
  hd: {
    file: 'birefnet-lite.onnx', bytes: 224005088,
    url: `${HF}/BiRefNet_lite-ONNX/resolve/de15b22ba131738a16dff04aab8bdf8dc32e3ac1/onnx/model.onnx`,
    sha256: '5600024376f572a557870a5eb0afb1e5961636bef4e1e22132025467d0f03333', sigmoid: true,
    mean: [0.485, 0.456, 0.406], std: [0.229, 0.224, 0.225],
  },
};

/** SIZE x SIZE interleaved pixels (3 or 4 channels) to a planar float tensor. */
export function toTensor(pixels, channels, model) {
  const n = SIZE * SIZE;
  const out = new Float32Array(3 * n);
  const mean = model.mean || [0, 0, 0];
  const std = model.std || [1, 1, 1];
  for (let c = 0; c < 3; c++) {
    for (let i = 0; i < n; i++) out[c * n + i] = (pixels[i * channels + c] / 255 - mean[c]) / std[c];
  }
  return out;
}

/** Model output to 0..255 mask bytes. */
export function toMask(values, model) {
  const mask = new Uint8ClampedArray(values.length);
  for (let i = 0; i < values.length; i++) {
    const v = model.sigmoid ? 1 / (1 + Math.exp(-values[i])) : values[i];
    mask[i] = v * 255;
  }
  return mask;
}

/** Multiply a full-size mask into the alpha channel, keeping existing transparency. */
export function applyMask(rgba, mask) {
  for (let i = 0; i < mask.length; i++) rgba[i * 4 + 3] = Math.round((rgba[i * 4 + 3] * mask[i]) / 255);
  return rgba;
}

/**
 * Ink mode for signatures, stamps and line art on paper. Edits rgba in place.
 * The paper colour is estimated tile by tile, so shadows and uneven light are tolerated.
 * sensitivity: 0 (only strong ink) to 1 (keeps faint pencil).
 */
export function inkCutout(rgba, width, height, sensitivity = 0.5) {
  const tile = Math.max(16, Math.round(Math.max(width, height) / 24));
  const cols = Math.ceil(width / tile);
  const rows = Math.ceil(height / tile);
  const paper = new Float32Array(cols * rows * 3);
  const hist = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)];

  for (let ty = 0; ty < rows; ty++) {
    for (let tx = 0; tx < cols; tx++) {
      hist.forEach((h) => h.fill(0));
      let count = 0;
      for (let y = ty * tile; y < Math.min(height, (ty + 1) * tile); y++) {
        for (let x = tx * tile; x < Math.min(width, (tx + 1) * tile); x++) {
          const p = (y * width + x) * 4;
          if (rgba[p + 3] === 0) continue;
          hist[0][rgba[p]]++; hist[1][rgba[p + 1]]++; hist[2][rgba[p + 2]]++;
          count++;
        }
      }
      for (let c = 0; c < 3; c++) {
        // 85th percentile: bright enough to be paper, low enough to ignore glare.
        let seen = 0, v = 255;
        for (let k = 0; k < 256; k++) { seen += hist[c][k]; if (seen >= count * 0.85) { v = k; break; } }
        paper[(ty * cols + tx) * 3 + c] = count ? v : 255;
      }
    }
  }

  // A tile filled with ink looks like dark paper; lift it to the typical paper level.
  for (let c = 0; c < 3; c++) {
    const all = [];
    for (let i = 0; i < cols * rows; i++) all.push(paper[i * 3 + c]);
    all.sort((a, b) => a - b);
    const floor = all[all.length >> 1] * 0.6;
    for (let i = 0; i < cols * rows; i++) paper[i * 3 + c] = Math.max(paper[i * 3 + c], floor, 1);
  }

  const lo = 0.30 - 0.24 * sensitivity;
  const hi = lo + 0.25;
  const at = (tx, ty, c) => paper[(ty * cols + tx) * 3 + c];
  const bg = [0, 0, 0];

  for (let y = 0; y < height; y++) {
    const fy = Math.min(rows - 1, Math.max(0, y / tile - 0.5));
    const y0 = Math.floor(fy), y1 = Math.min(rows - 1, y0 + 1), wy = fy - y0;
    for (let x = 0; x < width; x++) {
      const fx = Math.min(cols - 1, Math.max(0, x / tile - 0.5));
      const x0 = Math.floor(fx), x1 = Math.min(cols - 1, x0 + 1), wx = fx - x0;
      const p = (y * width + x) * 4;
      let dark = 0;
      for (let c = 0; c < 3; c++) {
        bg[c] = (at(x0, y0, c) * (1 - wx) + at(x1, y0, c) * wx) * (1 - wy)
          + (at(x0, y1, c) * (1 - wx) + at(x1, y1, c) * wx) * wy;
        dark = Math.max(dark, (bg[c] - rgba[p + c]) / bg[c]);
      }
      let a = Math.min(1, Math.max(0, (dark - lo) / (hi - lo)));
      a = a * a * (3 - 2 * a);
      // Remove the paper colour mixed into edge pixels, which would show as a halo.
      if (a > 0 && a < 1) {
        for (let c = 0; c < 3; c++) rgba[p + c] = Math.round((rgba[p + c] - bg[c] * (1 - a)) / a);
      }
      rgba[p + 3] = Math.round(rgba[p + 3] * a);
    }
  }
  return rgba;
}

function boxBlur(src, width, height, radius) {
  const tmp = new Float32Array(src.length), out = new Float32Array(src.length);
  const pass = (from, to, length, lines, step, stride) => {
    for (let l = 0; l < lines; l++) {
      const start = l * stride;
      let sum = 0, count = 0;
      for (let i = 0; i < Math.min(radius, length); i++) { sum += from[start + i * step]; count++; }
      for (let i = 0; i < length; i++) {
        if (i + radius < length) { sum += from[start + (i + radius) * step]; count++; }
        if (i - radius - 1 >= 0) { sum -= from[start + (i - radius - 1) * step]; count--; }
        to[start + i * step] = sum / count;
      }
    }
  };
  pass(src, tmp, width, height, 1, width);
  pass(tmp, out, height, width, width, 1);
  return out;
}

/**
 * Remove old background colour from semi-transparent edge pixels (fringes around hair).
 * Foreground and background colours are estimated on a small copy to keep memory low.
 */
export function cleanEdges(rgba, width, height) {
  const scale = Math.min(1, 512 / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale)), h = Math.max(1, Math.round(height * scale));
  const n = w * h;
  const alpha = new Float32Array(n), inverse = new Float32Array(n);
  const front = [0, 1, 2].map(() => new Float32Array(n));
  const back = [0, 1, 2].map(() => new Float32Array(n));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const p = (Math.floor(((y + 0.5) * height) / h) * width + Math.floor(((x + 0.5) * width) / w)) * 4;
      const a = rgba[p + 3] / 255;
      // Only confident pixels vote, so mixed edge colours do not pollute the estimates.
      const f = a * a * a, b = (1 - a) * (1 - a) * (1 - a);
      alpha[i] = f; inverse[i] = b;
      for (let c = 0; c < 3; c++) { front[c][i] = rgba[p + c] * f; back[c][i] = rgba[p + c] * b; }
    }
  }
  const radius = 12;
  const wa = boxBlur(alpha, w, h, radius), wb = boxBlur(inverse, w, h, radius);
  const fg = front.map((v) => boxBlur(v, w, h, radius)), bg = back.map((v) => boxBlur(v, w, h, radius));
  for (let y = 0; y < height; y++) {
    const row = Math.min(h - 1, Math.floor((y * h) / height)) * w;
    for (let x = 0; x < width; x++) {
      const p = (y * width + x) * 4;
      const a = rgba[p + 3] / 255;
      if (a <= 0.02 || a >= 0.98) continue;
      const i = row + Math.min(w - 1, Math.floor((x * w) / width));
      if (wa[i] < 1e-4 || wb[i] < 1e-4) continue;
      for (let c = 0; c < 3; c++) {
        const f = fg[c][i] / wa[i], b = bg[c][i] / wb[i];
        rgba[p + c] = Math.round(Math.min(255, Math.max(0, f + a * (rgba[p + c] - a * f - (1 - a) * b))));
      }
    }
  }
  return rgba;
}
