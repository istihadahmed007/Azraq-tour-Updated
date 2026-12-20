import {expect, it} from 'vitest';
import {localVoice, voiceFailure, voiceWav} from '../../server/voiceAudio';

it('wraps mono Gemini PCM in a playable WAV', () => {
  const wav = Buffer.from(voiceWav(Buffer.from([0, 1, 2, 3]),24000),'base64');
  expect(wav.toString('ascii',0,4)).toBe('RIFF');
  expect(wav.readUInt32LE(24)).toBe(24000);
  expect(wav.readUInt32LE(40)).toBe(4);
  expect(wav.length).toBe(48);
});

it('generates non-silent Bengali and English without API credentials', async () => {
  for (const message of ['ঢাকা থেকে সিলেট', 'Flights to Dhaka']) {
    const wav = Buffer.from((await localVoice(message))!, 'base64');
    expect(wav.toString('ascii',8,12)).toBe('WAVE');
    expect(wav.length).toBeGreaterThan(5000);
    expect(wav.subarray(44).some(n=>n>0)).toBe(true);
  }
},30000);

it('reports safe failure categories without returning provider details', () => {
  expect(voiceFailure({status:429})).toBe('rate_limit');
  expect(voiceFailure({status:403})).toBe('authorization');
  expect(voiceFailure({message:'API key not valid'})).toBe('authorization');
  expect(voiceFailure({status:404})).toBe('model_unavailable');
});
