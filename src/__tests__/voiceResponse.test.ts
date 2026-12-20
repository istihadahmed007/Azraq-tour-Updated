import {it,expect,vi} from 'vitest';
import {readVoiceResponse} from '../lib/voiceResponse';

function streamed(payload:string) {
  const bytes=new TextEncoder().encode(payload);
  return new Response(new ReadableStream({
    start(c) {
      for(const b of bytes)c.enqueue(Uint8Array.of(b));
      c.close();
    }
  }), {headers:{'Content-Type':'application/x-ndjson; charset=utf-8'}});
}
const early = {replyText:'ঢাকা থেকে দুবাই'};
it('shows Bengali text once across split UTF-8 chunks then delivers the WAV',async()=>{
  const preview = vi.fn();
  const final = {...early,audioBase64:'UklGRg=='};
  expect(await readVoiceResponse(streamed(JSON.stringify(early)+'\n'+JSON.stringify(final)+'\n'),preview)).toEqual(final);
  expect(preview).toHaveBeenCalledExactlyOnceWith(early.replyText);
});
it('keeps the text if the connection ends mid-audio',async()=>{
  expect(await readVoiceResponse(streamed(JSON.stringify(early)+'\n{"audio'),vi.fn())).toEqual(early);
});
it('supports muted and older JSON responses',async()=>{
  const preview=vi.fn();
  expect(await readVoiceResponse(Response.json(early),preview)).toEqual(early);
  expect(preview).not.toHaveBeenCalled();
});
