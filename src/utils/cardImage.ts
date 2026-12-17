import type { SyntheticEvent } from 'react';

export const cardPlaceholder = '/images/hero/coast.webp';

// Keep remote photo failures local and use matching destination imagery where available.
const destinations = ['bangkok', 'dubai', 'kyoto', 'bali'];

export function showCardPlaceholder({ currentTarget: image }: SyntheticEvent<HTMLImageElement>) {
  const city = destinations.find(name => image.alt?.toLowerCase().includes(name));
  const fallback = city ? `/images/planner/${city}.webp` : cardPlaceholder;
  if (image.getAttribute('src') === fallback && !image.srcset) return;
  image.removeAttribute('srcset');
  image.src = fallback;
}
