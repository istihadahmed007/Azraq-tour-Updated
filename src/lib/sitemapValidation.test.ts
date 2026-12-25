import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { renderSeoPage } from './serverSeoHtmlRenderer';
import { SITE_URL } from './seo';

const template = readFileSync('index.html', 'utf8');
const sitemapXml = readFileSync('public/sitemap.xml', 'utf8');
const locs = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

describe('sitemap.xml SEO integrity', () => {
  it('lists at least 180 unique canonical URLs without redirect routes', () => {
    expect(locs.length).toBeGreaterThanOrEqual(180);
    expect(new Set(locs).size).toBe(locs.length);
    expect(locs).not.toContain(`${SITE_URL}/flights`);
    expect(locs).not.toContain(`${SITE_URL}/travel-guides/dubai-uae-travel-guide`);
    expect(locs).not.toContain(`${SITE_URL}/destinations/turkey`);
    expect(locs).not.toContain(`${SITE_URL}/destinations/sreemangal`);
    expect(locs).not.toContain(`${SITE_URL}/itineraries/dubai-5-day`);
  });

  it('every sitemap URL renders HTTP 200 with self-referencing canonical and indexable robots', () => {
    for (const loc of locs) {
      const pathname = new URL(loc).pathname;
      if (pathname === '/help') continue; // Static booking-help.html route
      const { statusCode, html } = renderSeoPage(pathname, template);
      expect(statusCode, `Expected HTTP 200 for ${pathname}`).toBe(200);
      const expectedCanonical = `${SITE_URL}${pathname === '/' ? '/' : pathname}`;
      expect(html, `Expected self-canonical for ${pathname}`).toContain(
        `<link rel="canonical" href="${expectedCanonical}" />`
      );
      expect(html, `Expected indexable robots for ${pathname}`).not.toMatch(
        /<meta name="robots" content="noindex/i
      );
    }
  });

  it('preserves Travelpayouts, GA4, and Meta Pixel tags in index.html', () => {
    expect(template).toContain('https://tpembars.com/NTY2Mzc4.js?t=566378');
    expect(template).toContain('G-2VCV15W8Q4');
    expect(template).toContain("fbq('init', '1133278196204816')");
  });
});
