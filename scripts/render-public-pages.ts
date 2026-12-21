import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { metadata } from '../src/lib/travelPageCopy';
import { renderSeoPage } from '../src/lib/serverSeoHtmlRenderer';

const template = readFileSync('dist/index.html', 'utf8');
for (const path of Object.keys(metadata)) {
  const { html, statusCode } = renderSeoPage(path, template);
  if (statusCode !== 200) throw new Error('Cannot render ' + path);
  const output = path === '/' ? 'dist/index.html' : 'dist/seo-pages' + path + '.html';
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, html);
}
