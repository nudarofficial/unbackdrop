// Segmentation and full-size pixel work run here so the page stays responsive. Image data never leaves the browser.
import { MODELS, SIZE, applyMask, cleanEdges, inkCutout, toMask, toTensor } from './core.js';

const ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/';
let ready;

async function download(model, progress) {
  const cache = await caches.open('unbackdrop-models').catch(() => null);
  const hit = await cache?.match(model.url);
  if (hit) return hit.arrayBuffer();
  const response = await fetch(model.url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const bytes = new Uint8Array(model.bytes);
  const reader = response.body.getReader();
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (received + value.length > bytes.length) throw new Error('unexpected model size');
    bytes.set(value, received);
    received += value.length;
    progress(received / model.bytes);
  }
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (hex !== model.sha256) throw new Error('model checksum mismatch');
  await cache?.put(model.url, new Response(bytes)).catch(() => {});
  return bytes.buffer;
}

async function createSession(backend, progress) {
  const gpu = backend === 'webgpu';
  const ort = await import(`${ORT}${gpu ? 'ort.webgpu.min.mjs' : 'ort.wasm.min.mjs'}`);
  ort.env.wasm.wasmPaths = ORT;
  const model = gpu ? MODELS.gpu : MODELS.fast;
  const buffer = await download(model, progress);
  const session = await ort.InferenceSession.create(buffer, { executionProviders: [gpu ? 'webgpu' : 'wasm'] });
  return { ort, session, model, backend };
}

async function start(forced, progress) {
  // WebGPU has not been verified on real hardware yet, so it is opt-in: ?backend=webgpu
  const adapter = forced === 'webgpu' ? await navigator.gpu?.requestAdapter().catch(() => null) : null;
  if (adapter?.features.has('shader-f16')) {
    try { return await createSession('webgpu', progress); } catch (error) { console.warn('WebGPU unavailable', error); }
  }
  return createSession('wasm', progress);
}

async function run(state, pixels) {
  const tensor = new state.ort.Tensor('float32', toTensor(pixels, 4, state.model), [1, 3, SIZE, SIZE]);
  const output = await state.session.run({ [state.session.inputNames[0]]: tensor });
  return toMask(output[state.session.outputNames.at(-1)].data, state.model);
}

onmessage = async ({ data: { id, pixels, backend, finish } }) => {
  if (finish) {
    const { width, height, mask, sensitivity } = finish;
    try {
      if (mask) cleanEdges(applyMask(pixels, mask), width, height);
      else inkCutout(pixels, width, height, sensitivity);
      postMessage({ id, result: pixels }, [pixels.buffer]);
    } catch (error) {
      postMessage({ id, error: String(error?.message || error) });
    }
    return;
  }
  const progress = (value) => postMessage({ id, progress: value });
  try {
    ready ??= start(backend, progress);
    let state = await ready;
    postMessage({ id, working: true });
    let mask;
    try {
      mask = await run(state, pixels);
    } catch (error) {
      if (state.backend !== 'webgpu') throw error;
      ready = createSession('wasm', progress);
      state = await ready;
      mask = await run(state, pixels);
    }
    postMessage({ id, mask, backend: state.backend }, [mask.buffer]);
  } catch (error) {
    ready = undefined;
    postMessage({ id, error: String(error?.message || error) });
  }
};
