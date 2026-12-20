// A streamed response contains a small text preview followed by the complete
// voice turn. Older deployments and muted turns may return plain JSON.
export async function readVoiceResponse(res: Response, preview: (text:string)=>void) {
  if (!res.body || !res.headers.get('content-type')?.includes('application/x-ndjson')) {
    return res.json();
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let pending = '';
  let early;
  const parts: string[] = [];
  try {
    while (true) {
      const {value,done} = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value,{stream:true});
      if (early) { parts.push(chunk); continue; }
      pending += chunk;
      const end = pending.indexOf('\n');
      if (end < 0) continue;
      early = JSON.parse(pending.slice(0,end));
      preview(early.replyText);
      parts.push(pending.slice(end+1));
      pending = '';
    }
    parts.push(decoder.decode());
    return JSON.parse(parts.join(''));
  } catch (error) {
    // Preserve the answer and let the device read it if the audio stream drops.
    if (early) return early;
    throw error;
  } finally {
    reader.releaseLock();
  }
}
