import { expect, it } from 'vitest';
import { renderSeoPage } from '../lib/serverSeoHtmlRenderer';

it.each(['/feed', '/buddies', '/community', '/travel-buddies'])('supports a direct visit to %s', path => {
  const result = renderSeoPage(path, '<html><head><title>Azraq Trips</title></head><body><div id="root"></div></body></html>');
  expect(result.statusCode).toBe(200);
  expect(result.html).toContain('Travel Buddies');
  expect(result.html).toContain('azraqtrips.com/feed');
});
