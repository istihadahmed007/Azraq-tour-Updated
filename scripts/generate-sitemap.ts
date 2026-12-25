import { readFileSync, writeFileSync } from 'node:fs';
import { ALL_DESTINATIONS } from '../src/data/destinationsData';
import { TRAVEL_GUIDES } from '../src/data/travelGuidesData';
import { CURATED_ITINERARIES } from '../src/data/itinerariesData';
import { OFFICIAL_VISA_REQUIREMENTS } from '../src/data/visaRequirementsData';
import { STUDENT_COUNTRIES, STUDENT_INSTITUTIONS } from '../src/data/student-visa';
import { renderSeoPage } from '../src/lib/serverSeoHtmlRenderer';
import { SITE_URL } from '../src/lib/seo';

interface SitemapEntry {
  path: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
  lastmod?: string;
  image?: { loc: string; title: string };
  staticFile?: boolean;
}

const TODAY = new Date().toISOString().slice(0, 10);

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function normalizeImageUrl(url?: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (trimmed.startsWith('https://')) return trimmed;
  if (trimmed.startsWith('/')) return `${SITE_URL}${trimmed}`;
  return undefined;
}

const entries: SitemapEntry[] = [
  // Core Landing Pages (excludes /flights which 301-redirects to flights.azraqtrips.com)
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/ai-travel-planner', changefreq: 'weekly', priority: '0.95' },
  { path: '/destinations', changefreq: 'weekly', priority: '0.9' },
  { path: '/travel-guides', changefreq: 'weekly', priority: '0.9' },
  { path: '/itineraries', changefreq: 'weekly', priority: '0.9' },
  { path: '/visa', changefreq: 'weekly', priority: '0.95' },
  { path: '/packages', changefreq: 'weekly', priority: '0.9' },
  { path: '/activities', changefreq: 'weekly', priority: '0.8' },
  { path: '/feed', changefreq: 'daily', priority: '0.8' },
  { path: '/map', changefreq: 'weekly', priority: '0.75' },
  { path: '/help', changefreq: 'monthly', priority: '0.7', staticFile: true },
  { path: '/about', changefreq: 'monthly', priority: '0.6' },
  { path: '/contact', changefreq: 'monthly', priority: '0.6' },

  // Student Visa Hub & Subpages
  { path: '/visa/student', changefreq: 'weekly', priority: '0.95' },
  { path: '/visa/student/destinations', changefreq: 'weekly', priority: '0.9' },
  { path: '/visa/student/institutions', changefreq: 'weekly', priority: '0.9' },
  { path: '/visa/student/programs', changefreq: 'weekly', priority: '0.85' },
  { path: '/visa/student/checklists', changefreq: 'weekly', priority: '0.85' },
  { path: '/visa/student/assessment', changefreq: 'weekly', priority: '0.85' },
];

// Travel Guides
for (const g of TRAVEL_GUIDES) {
  const img = normalizeImageUrl(g.featuredImage);
  entries.push({
    path: `/travel-guides/${g.slug}`,
    changefreq: 'weekly',
    priority: '0.85',
    lastmod: g.modifiedDate || TODAY,
    image: img ? { loc: img, title: g.title } : undefined,
  });
}

// Curated Itineraries
for (const it of CURATED_ITINERARIES) {
  const img = normalizeImageUrl(it.heroImage);
  entries.push({
    path: `/itineraries/${it.slug}`,
    changefreq: 'weekly',
    priority: '0.85',
    image: img ? { loc: img, title: it.title } : undefined,
  });
}

// Official Tourist Visa Requirements (All 14 countries)
for (const v of OFFICIAL_VISA_REQUIREMENTS) {
  entries.push({
    path: `/visa/${v.id}`,
    changefreq: 'weekly',
    priority: '0.9',
  });
}

// Student Visa Countries & Institutions
for (const c of STUDENT_COUNTRIES) {
  const img = normalizeImageUrl(c.heroImage);
  entries.push({
    path: `/visa/student/destinations/${c.slug}`,
    changefreq: 'weekly',
    priority: '0.9',
    image: img ? { loc: img, title: `Study in ${c.name} from Bangladesh` } : undefined,
  });
}

for (const inst of STUDENT_INSTITUTIONS) {
  entries.push({
    path: `/visa/student/institutions/${inst.slug}`,
    changefreq: 'monthly',
    priority: '0.8',
  });
}

// All Destinations (108 canonical destination pages)
const seenDestIds = new Set<string>();
for (const d of ALL_DESTINATIONS) {
  if (!d.id || seenDestIds.has(d.id)) continue;
  seenDestIds.add(d.id);
  const img = normalizeImageUrl(d.imageUrl);
  entries.push({
    path: `/destinations/${d.id}`,
    changefreq: 'weekly',
    priority: d.isPopular ? '0.85' : '0.75',
    image: img ? { loc: img, title: `${d.name}, ${d.country} Travel Guide` } : undefined,
  });
}

// Deduplicate & verify every URL against renderSeoPage()
const template = readFileSync('index.html', 'utf8');
const seenPaths = new Set<string>();
const verifiedEntries: SitemapEntry[] = [];

for (const entry of entries) {
  if (seenPaths.has(entry.path)) continue;
  seenPaths.add(entry.path);

  if (!entry.staticFile) {
    const rendered = renderSeoPage(entry.path, template);
    if (rendered.statusCode !== 200) {
      throw new Error(`Sitemap validation failed: ${entry.path} returned HTTP ${rendered.statusCode}`);
    }
    const canonMatch = rendered.html.match(/<link rel="canonical" href="([^"]+)"/i);
    const expectedCanonical = `${SITE_URL}${entry.path === '/' ? '/' : entry.path}`;
    if (!canonMatch || canonMatch[1] !== expectedCanonical) {
      throw new Error(
        `Sitemap canonical mismatch on ${entry.path}: expected ${expectedCanonical}, got ${canonMatch?.[1]}`
      );
    }
    if (/<meta name="robots" content="noindex/i.test(rendered.html)) {
      throw new Error(`Sitemap validation failed: ${entry.path} is marked noindex`);
    }
  }

  verifiedEntries.push(entry);
}

const xmlLines: string[] = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
  '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
];

for (const item of verifiedEntries) {
  const loc = `${SITE_URL}${item.path === '/' ? '/' : item.path}`;
  xmlLines.push('  <url>');
  xmlLines.push(`    <loc>${escapeXml(loc)}</loc>`);
  xmlLines.push(`    <lastmod>${escapeXml(item.lastmod || TODAY)}</lastmod>`);
  xmlLines.push(`    <changefreq>${item.changefreq}</changefreq>`);
  xmlLines.push(`    <priority>${item.priority}</priority>`);
  if (item.image) {
    xmlLines.push('    <image:image>');
    xmlLines.push(`      <image:loc>${escapeXml(item.image.loc)}</image:loc>`);
    xmlLines.push(`      <image:title>${escapeXml(item.image.title)}</image:title>`);
    xmlLines.push('    </image:image>');
  }
  xmlLines.push('  </url>');
}

xmlLines.push('</urlset>');
xmlLines.push('');

writeFileSync('public/sitemap.xml', xmlLines.join('\n'), 'utf8');
console.log(`Generated public/sitemap.xml with ${verifiedEntries.length} verified canonical 200 URLs.`);
