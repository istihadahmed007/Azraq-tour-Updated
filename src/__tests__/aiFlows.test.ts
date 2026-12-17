import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import app from '../../server';

const server = createServer(app);
const request = globalThis.fetch;
beforeAll(() => new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve)));
afterAll(() => new Promise<void>(resolve => server.close(() => resolve())));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
function post(path: string, body: object) {
  const { port } = server.address() as AddressInfo;
  return request(`http://127.0.0.1:${port}/api/ai/${path}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
}
it('labels offline answers and includes both dates in sample trips', async () => {
  vi.stubEnv('GEMINI_API_KEY', '').stubEnv('GOOGLE_API_KEY', '');
  expect(await (await post('chat', {message: 'Visa?'})).json()).toMatchObject({fallback: true});
  const trip = await (await post('itinerary', {
    destination: 'Bangkok', startDate: '2027-02-28', endDate: '2027-03-01',
  })).json();
  expect(trip.fallback).toBe(true);
  expect(trip.days).toHaveLength(2);
});
it('rejects reversed dates and blank chat', async () => {
  expect((await post('itinerary', {
    destination: 'Bangkok', startDate: '2027-03-01', endDate: '2027-02-28',
  })).status).toBe(400);
  expect((await post('chat', {message: '   '})).status).toBe(400);
});
it('sends prior turns in one Gemini request and returns the generated reply', async () => {
  vi.stubEnv('GEMINI_API_KEY', 'test-only').stubEnv('GEMINI_MODEL', 'gemini-flash-latest');
  const upstream = vi.fn(async (_url: unknown, _options: any) => Response.json({
    candidates: [{content: {role: 'model', parts: [{text: 'Visa guidance'}]}}],
  }));
  vi.stubGlobal('fetch', upstream);
  const reply = await (await post('chat', {message: 'Visa?', history: [
    {role:'user', message:'Nepal'}, {role:'model', message:'What do you need?'},
  ]})).json();
  expect(reply.response).toBe('Visa guidance');
  expect(upstream).toHaveBeenCalledTimes(1);
  expect(JSON.parse(upstream.mock.calls[0][1].body).contents.map((c: any) => c.role))
    .toEqual(['user', 'model', 'user']);
});
it('validates group size and budget before making a model request', async () => {
  for (const invalid of [{travelerCount: 0}, {travelerCount: 2.5}, {targetBudget: -100}]) {
    expect((await post('itinerary', {destination: 'Dubai', ...invalid})).status).toBe(400);
  }
});
it('preserves a group limit and gives each estimate an independent tracker ID', async () => {
  vi.stubEnv('GEMINI_API_KEY', '').stubEnv('GOOGLE_API_KEY', '');
  const result = await (await post('itinerary', {
    destination: 'Bali', startDate: '2027-01-11', endDate: '2027-01-15',
    travelerCount: 3, targetBudget: 180000,
  })).json();
  expect(result.days).toHaveLength(5);
  expect(result.budget.totalBudget).toBe(180000);
  expect(new Set(result.budget.items.map((item: any) => item.id)).size).toBe(result.budget.items.length);
});
