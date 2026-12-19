import { describe, it, expect } from 'vitest';
import {readFileSync} from 'node:fs';
import {buildWhiteLabelSearchUrl} from '../data/flightsData';
import {getAffiliateLink} from '../data/agencyConfig';
import {renderSeoPage} from '../lib/serverSeoHtmlRenderer';

const read = (file:string) => readFileSync(file,'utf8');
describe('Public booking handoffs', () => {
  it.each(['/map', '/search?q=Dhaka'])('serves %s on direct navigation', path => {
    const page = renderSeoPage(path, read('index.html'));
    expect(page.statusCode).toBe(200);
    expect(page.html).not.toContain('Page Not Found (404)');
  });
  it('keeps the route, project and partner marker on a return search', () => {
    const url = new URL(buildWhiteLabelSearchUrl({origin:'DAC',destination:'BKK',departDate:'2027-01-02',returnDate:'2027-01-09',tripType:'round', adults:1}));
    expect(url.origin).toBe('https://flights.azraqtrips.com');
    expect(Object.fromEntries(url.searchParams)).toMatchObject({flightSearch:'DAC0201BKK09011',marker:'765415',trs:'565363',currency:'bdt'});
    expect(getAffiliateLink('klook','Footer Offers')).toBe('https://klook.tp.st/aXDQ3uLD?sub_id=footer_offers');
  });
  it('keeps the provider widget and tracked backup together', () => {
    const template = read('public/white-label.html');
    expect(template.match(/\[:embed_script:\]/g)).toHaveLength(1);
    expect(template).toContain('marker=765415&trs=565363&currency=bdt');
    expect(template).toContain('https://hotel.azraqtrips.com/');
    expect(template).toContain('/help#flight');
  });
  it('publishes one heading and a crawlable booking help page', () => {
    const {html} = renderSeoPage('/', read('index.html'));
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toContain('href="/help"');
    expect(read('public/sitemap.xml')).toContain('<loc>https://www.azraqtrips.com/help</loc>');
    expect(read('public/booking-help.html')).toContain('id="flight"');
  });
});
