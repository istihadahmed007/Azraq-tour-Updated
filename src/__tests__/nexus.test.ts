import { afterEach, describe, expect, it, vi } from 'vitest';

const site = 'https://www.azraqtrips.com';
const contact = { name: 'Test', phone: '+880 1700-000000', email: 'test@example.invalid' };
const receipt = { success: true, requestId: 'AZQ-20260601-00001' };

async function setup(origin = site, key = 'test-only') {
  vi.resetModules();
  vi.stubEnv('VITE_NEXUS_API_KEY', key);
  vi.stubEnv('VITE_NEXUS_RESOURCE_ID', 'test-resource');
  const api = { submitEnquiry: vi.fn(), submitVisaRequest: vi.fn() };
  const appendChild = vi.fn();
  const script = { dataset: {} } as HTMLScriptElement;
  const listeners = new Map<string, Function>();
  vi.stubGlobal('window', { location: { origin }, NexusConnect: api, setTimeout, clearTimeout });
  vi.stubGlobal('document', {
    createElement: () => script, head: { appendChild },
    addEventListener: (name: string, fn: Function) => listeners.set(name, fn),
  });
  const { initNexus, reportEnquiry } = await import('../services/nexus');
  initNexus();
  initNexus();
  return { api, appendChild, reportEnquiry, script, listeners };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('Nexus travel enquiries', () => {
  it('loads the supplied SDK once and ignores raw HTML forms', async () => {
    const { script, appendChild, listeners } = await setup();
    expect(appendChild).toHaveBeenCalledTimes(1);
    expect(script.src).toBe('https://digi.vartualtutor.com/api/integrations/sdk/nexus.js');
    expect(script.async).toBe(true);
    expect(script.dataset).toMatchObject({ apiKey: 'test-only', resourceId: 'test-resource', autoCapture: 'true' });
    class Form { dataset: Record<string, string> = {}; }
    vi.stubGlobal('HTMLFormElement', Form);
    const target = new Form();
    listeners.get('submit')!({ target });
    expect(target.dataset.nexusIgnore).toBe('true');
    script.onload!(new Event('load'));
  });

  it('queues accepted references during loading and sends each just once', async () => {
    const { script, api, reportEnquiry } = await setup();
    const sensitive = { ...contact, passport: 'private', notes: 'private', token: 'private' };
    reportEnquiry('contact', receipt, sensitive);
    reportEnquiry('contact', receipt, sensitive);
    reportEnquiry('contact', { success: true }, contact);
    reportEnquiry('flight', { success: false, id: 'failed' }, contact);
    expect(api.submitEnquiry).not.toHaveBeenCalled();
    script.onload!(new Event('load'));
    await vi.waitFor(() => expect(api.submitEnquiry).toHaveBeenCalledTimes(1));
    expect(JSON.parse(JSON.stringify(api.submitEnquiry.mock.calls[0][0]))).toEqual({
      event_id: receipt.requestId, name: contact.name, email: contact.email, phone: '+8801700000000',
      service_type: 'contact', form_name: 'contact', page_url: site + '/',
    });
  });

  it('uses visa.request only for visa flows and isolates SDK rejections', async () => {
    const { script, api, reportEnquiry } = await setup();
    script.onload!(new Event('load'));
    api.submitEnquiry.mockRejectedValue(new Error('unavailable'));
    for (const service of ['flight', 'package', 'hotel', 'custom', 'visa', 'student_visa'] as const) {
      reportEnquiry(service, { success: true, quote: { id: service } }, contact);
    }
    await vi.waitFor(() => expect(api.submitVisaRequest).toHaveBeenCalledTimes(2));
    expect(api.submitEnquiry).toHaveBeenCalledTimes(4);
    expect(api.submitVisaRequest.mock.calls.map(([p]) => p.form_name)).toEqual(['visa', 'student_visa']);
  });

  it('never loads on the shop, flight engine or previews', async () => {
    for (const origin of ['https://azraq.azraqtrips.com', 'https://flights.azraqtrips.com', 'http://localhost']) {
      expect((await setup(origin)).appendChild).not.toHaveBeenCalled();
    }
  });

  it('does not forward leads without a key or when the SDK fails to load', async () => {
    for (const key of ['', 'test-only']) {
      const { script, api, reportEnquiry } = await setup(site, key);
      if (key) script.onerror!(new Event('error'));
      else script.onload!(new Event('load'));
      reportEnquiry('contact', receipt, contact);
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(api.submitEnquiry).not.toHaveBeenCalled();
    }
  });
});
