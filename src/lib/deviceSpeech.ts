// Load the optional recognizer only after a user selects on-device recording.
export async function deviceSpeech(base64: string, language: string, signal: AbortSignal): Promise<string> {
  const bytes = Uint8Array.from(atob(base64.slice(base64.indexOf(',') + 1)), c => c.charCodeAt(0));
  const context = new OfflineAudioContext(1, 1, 16000);
  const decoded = await context.decodeAudioData(bytes.buffer);
  const samples = decoded.getChannelData(0).slice(0, 16000 * 30);
  if (!samples.some(s => Math.abs(s) > 0.003)) return '';
  if (signal.aborted) return '';
  const worker = new Worker('/voice/recognizer.js', {type: 'module'});
  try {
    return await new Promise<string>((resolve, reject) => {
      const timer = setTimeout(() => finish(), 120000);
      function finish(text?: string) {
        clearTimeout(timer);
        signal.removeEventListener('abort', cancel);
        if (text === undefined) reject(new Error('Device transcription failed'));
        else resolve(text);
      }
      const cancel = () => finish('');
      signal.addEventListener('abort', cancel);
      worker.onerror = () => finish();
      worker.onmessage = ({data}) => finish(data.text);
      worker.postMessage({samples, language:language.startsWith('bn') ? 'bn' : 'en'}, [samples.buffer]);
    });
  } finally {
    worker.terminate();
  }
}
