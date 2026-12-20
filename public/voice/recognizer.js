import { env, pipeline } from './v1/transformers.min.js';

env.allowLocalModels = true;
env.allowRemoteModels = false;
env.localModelPath = '/voice/v1/';
env.backends.onnx.wasm.wasmPaths = self.location.origin + '/voice/v1/';
env.backends.onnx.wasm.numThreads = 1;
let recognizer;
self.onmessage = async ({data}) => {
  try {
    recognizer ??= await pipeline('automatic-speech-recognition', 'Xenova/whisper-tiny',
      { device: 'wasm', dtype: 'q8' });
    const result = await recognizer(data.samples, {
      language: data.language, task: 'transcribe', max_new_tokens: 96,
    });
    self.postMessage({text: result.text.trim()});
  } catch {
    self.postMessage({error: true});
  }
};
