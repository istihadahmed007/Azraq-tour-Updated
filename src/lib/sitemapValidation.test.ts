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

  it('renders readable SSR HTML without noscript barrier and serves rich AI-crawler assets', () => {
    for (const path of ['/', '/packages', '/visa', '/visa/student', '/travel-guides/maldives-travel-guide']) {
      const { statusCode, html } = renderSeoPage(path, template);
      expect(statusCode).toBe(200);
      expect(html).toContain('class="azraq-ssr-shell"');
      expect(html).not.toContain('<div id="root"><noscript>');
    }
    const packagesHtml = renderSeoPage('/packages', template).html;
    expect(packagesHtml).toContain('"@type": "ItemList"');
    expect(packagesHtml).toContain('16,500');

    const llmsTxt = readFileSync('public/llms.txt', 'utf8');
    expect(llmsTxt).toContain('Azraq Trips');
    expect(llmsTxt).toContain('https://www.azraqtrips.com/visa/student');

    const robotsTxt = readFileSync('public/robots.txt', 'utf8');
    expect(robotsTxt).toContain('OAI-SearchBot');
    expect(robotsTxt).toContain('PerplexityBot');
    expect(robotsTxt).toContain('ClaudeBot');
  });

  it('includes Travelpayouts Drive 565709, placeholders, GA4, and Meta Pixel in white-label.html', () => {
    const wl = readFileSync('public/white-label.html', 'utf8');
    expect(wl).toContain('https://tpembars.com/NTY1NzA5.js?t=565709');
    expect(wl).toContain('[:embed_script:]');
    expect(wl).toContain('[:cookie_policy_script:]');
    expect(wl).toContain('marker=765415');
    expect(wl).toContain('G-2VCV15W8Q4');
    expect(wl).toContain("fbq('init', '1133278196204816')");
  });
});
