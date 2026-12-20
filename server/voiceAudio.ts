// Gemini generateContent returns signed mono PCM rather than a WAV container.
export function voiceWav(pcm: Buffer, rate: number) {
  const h = Buffer.alloc(44);
  h.write('RIFF'); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28);
  h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]).toString('base64');
}

export function voiceFailure(error: any) {
  const message = String(error?.message || '');
  if (message.includes('environment variable is missing')) return 'unconfigured';
  if (error?.status === 429 || /RESOURCE_EXHAUSTED/.test(message)) return 'rate_limit';
  if ([401,403].includes(error?.status) || /API_KEY_INVALID|API key not valid/i.test(message)) return 'authorization';
  if (error?.status === 404) return 'model_unavailable';
  if (error?.status === 400) return 'invalid_request';
  if (/timeout|aborted/i.test(message)) return 'timeout';
  return 'unavailable';
}

async function loadEngine() {
  const {default: init} = await import('@echogarden/espeak-ng-emscripten');
  const module = await init();
  return new module.eSpeakNGWorker();
}
let engine: ReturnType<typeof loadEngine> | undefined;

// Lazy server-only fallback. No client download or additional third-party request.
export async function localVoice(text: string) {
  const worker = await (engine ??= loadEngine());
  const lang = /[\u0980-\u09ff]/.test(text) ? 'bn' : 'en-us';
  worker.set_voice(lang, lang);
  worker.set_rate(153);
  const chunks: Buffer[] = [];
  worker.synthesize(text.slice(0, 480).replace(/[<>\[\]\x00-\x1f]/g, ' '), (samples: Int16Array) => {
    if (samples.length) chunks.push(Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength));
    return 0;
  });
  return chunks.length ? voiceWav(Buffer.concat(chunks), worker.samplerate) : null;
}
