import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { renderSeoPage } from './serverSeoHtmlRenderer';
import { metadata } from './travelPageCopy';

const template = readFileSync('index.html', 'utf8');

describe('Audited public pages', () => {
  it.each(Object.keys(metadata))('renders unique metadata on %s', path => {
    const [title, description] = metadata[path];
    const { statusCode, html } = renderSeoPage(path, template);
    expect(statusCode).toBe(200);
    if (path === '/') expect(html.match(/<h1\b/gi)).toHaveLength(1);
    expect(title.length).toBeGreaterThanOrEqual(50);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(description.length).toBeGreaterThanOrEqual(150);
    expect(description.length).toBeLessThanOrEqual(160);
    expect(html.match(/<meta\s+name="description"/gi)).toHaveLength(1);
    expect(html).toContain('name="description" content="' + description + '"');
    expect(html.match(/<link\s+rel="canonical"/gi)).toHaveLength(1);
    expect(html).toContain('<title>' + title.replaceAll('&', '&amp;') + '</title>');
  });
});
