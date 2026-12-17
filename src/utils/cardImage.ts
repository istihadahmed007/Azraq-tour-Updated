import type { SyntheticEvent } from 'react';

export const cardPlaceholder = '/images/hero/coast.webp';

export function showCardPlaceholder({ currentTarget: image }: SyntheticEvent<HTMLImageElement>) {
  if (image.getAttribute('src') === cardPlaceholder && !image.srcset) return;
  image.removeAttribute('srcset');
  image.src = cardPlaceholder;
}
