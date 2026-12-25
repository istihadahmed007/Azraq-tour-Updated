/// <reference types="vite/client" />
import { trackLeadConversion } from '../lib/metaPixel';

const sdkUrl = 'https://digi.vartualtutor.com/api/integrations/sdk/nexus.js';
const site = 'https://www.azraqtrips.com';
const sent = new Set<string>();

type Service = 'contact' | 'flight' | 'hotel' | 'package' | 'custom' | 'visa' | 'student_visa';
type Contact = { name: string; phone?: string; email?: string };
type Receipt = {
  success?: boolean;
  requestId?: string;
  request?: { request_id?: string };
  quote?: { id?: string };
  id?: string;
};
type Nexus = {
  submitEnquiry: (data: Record<string, unknown>) => Promise<unknown>;
  submitVisaRequest: (data: Record<string, unknown>) => Promise<unknown>;
};

let ready: Promise<Nexus | undefined> | undefined;

// SDK v1 reads every named field before React can validate or save a request.
// All existing forms are private or handled after confirmation below.
function excludeRawForm(event: Event) {
  if (event.target instanceof HTMLFormElement) event.target.dataset.nexusIgnore = 'true';
}

export function initNexus() {
  if (typeof window === 'undefined' || window.location.origin !== site || ready) return;
  ready = new Promise<Nexus | undefined>((resolve) => {
    const script = document.createElement('script');
    script.async = true;
    script.src = sdkUrl;
    script.referrerPolicy = 'no-referrer';
    script.dataset.autoCapture = 'true';
    const key = import.meta.env.VITE_NEXUS_API_KEY?.trim();
    const resource = import.meta.env.VITE_NEXUS_RESOURCE_ID?.trim();
    if (key) script.dataset.apiKey = key;
    if (resource) script.dataset.resourceId = resource;
    document.addEventListener('submit', excludeRawForm, true);
    const timer = window.setTimeout(() => resolve(undefined), 15000);
    script.onload = () => {
      window.clearTimeout(timer);
      resolve(key ? (window as Window & { NexusConnect?: Nexus }).NexusConnect : undefined);
    };
    script.onerror = () => {
      window.clearTimeout(timer);
      resolve(undefined);
    };
    document.head.appendChild(script);
  }).catch(() => undefined);
}

// Only the server's accepted reference identifies an enquiry. Never pass a
// request body, customer message, passport, student records or auth data.
export function reportEnquiry(service: Service, receipt: Receipt, contact: Contact) {
  const id = receipt?.requestId || receipt?.request?.request_id || receipt?.quote?.id || receipt?.id;
  if (receipt?.success && id) {
    trackLeadConversion(service, id);
  }
  if (!ready || !receipt?.success || !id || sent.has(id)) return;
  const email = contact.email?.trim();
  const phone = contact.phone?.replace(/[\s()-]/g, '');
  const validEmail = email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validPhone = phone && /^\+?\d{6,15}$/.test(phone);
  if (!validPhone && !validEmail) return;

  sent.add(id);
  const visa = service === 'visa' || service === 'student_visa';
  const payload = {
    event_id: id,
    form_name: service,
    service_type: visa ? 'visa' : service,
    name: contact.name.trim(),
    ...(validEmail && { email }),
    ...(validPhone && { phone }),
    // Override SDK defaults that could include query tokens or private URLs.
    page_url: site + '/',
    referrer: undefined,
    utm_source: undefined,
    utm_medium: undefined,
    utm_campaign: undefined,
    utm_term: undefined,
    utm_content: undefined,
  };
  void ready.then(sdk => {
    if (!sdk) return;
    return visa ? sdk.submitVisaRequest(payload) : sdk.submitEnquiry(payload);
  }).catch(() => {
    // The original Azraq request is already saved. Never resubmit it on SDK failure.
  });
}
