import { expect, it, vi } from 'vitest';
import { cardPlaceholder, showCardPlaceholder } from './cardImage';

it('clears responsive image candidates and never retries a broken local placeholder', () => {
  const image = {
    src: 'https://example.test/photo.jpg',
    srcset: 'https://example.test/photo.jpg 800w',
    getAttribute: () => image.src,
    removeAttribute: vi.fn(() => { image.srcset = ''; }),
  };
  const event = { currentTarget: image } as unknown as Parameters<typeof showCardPlaceholder>[0];
  showCardPlaceholder(event);
  expect(image.removeAttribute).toHaveBeenCalledWith('srcset');
  expect(image.src).toBe(cardPlaceholder);
  expect(image.src).toMatch(/^\/images\//);
  showCardPlaceholder(event);
  expect(image.removeAttribute).toHaveBeenCalledTimes(1);
});
