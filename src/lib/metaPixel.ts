export const META_PIXEL_ID = '1133278196204816';

type FbqFn = (
  command: 'init' | 'track' | 'trackCustom',
  eventName: string,
  params?: Record<string, unknown>,
  options?: Record<string, unknown>
) => void;

const trackedLeadIds = new Set<string>();

function getFbq(): FbqFn | null {
  if (typeof window === 'undefined') return null;
  const fn = (window as unknown as { fbq?: FbqFn }).fbq;
  return typeof fn === 'function' ? fn : null;
}

export function trackMetaPageView(): void {
  const fbq = getFbq();
  if (!fbq) return;
  try {
    fbq('track', 'PageView');
  } catch {
    // Never break navigation if Meta Pixel is blocked or unavailable
  }
}

export function trackMetaEvent(
  eventName: string,
  params?: Record<string, unknown>,
  options?: Record<string, unknown>
): void {
  const fbq = getFbq();
  if (!fbq) return;
  try {
    if (options) {
      fbq('track', eventName, params || {}, options);
    } else if (params) {
      fbq('track', eventName, params);
    } else {
      fbq('track', eventName);
    }
  } catch {
    // Safe fallback
  }
}

export function trackLeadConversion(service: string, eventId?: string): void {
  if (eventId) {
    if (trackedLeadIds.has(eventId)) return;
    trackedLeadIds.add(eventId);
  }

  trackMetaEvent(
    'Lead',
    {
      content_category: service,
      content_name: `azraq_${service}`,
      currency: 'BDT',
    },
    eventId ? { eventID: eventId } : undefined
  );

  if (typeof window !== 'undefined') {
    const gtagFn = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
    if (typeof gtagFn === 'function') {
      try {
        gtagFn('event', 'generate_lead', {
          event_category: service,
          currency: 'BDT',
          ...(eventId ? { transaction_id: eventId } : {}),
        });
      } catch {
        // Safe fallback
      }
    }
  }
}
