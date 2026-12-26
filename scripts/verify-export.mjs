import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { tools } from '../lib/tools.ts';
import { canonicalToolUrl, siteUrl } from '../lib/project.ts';
const sitemap = await readFile('out/sitemap.xml', 'utf8');
assert.equal((sitemap.match(/<loc>/g) || []).length, tools.length + 1);
assert.ok(sitemap.includes('<loc>' + siteUrl + '/</loc>'));
for (const {id} of tools) {
  const html = await readFile('out/tools/' + id + '/index.html', 'utf8');
  const url = canonicalToolUrl(id);
  assert.ok(sitemap.includes('<loc>' + url + '</loc>'), 'Missing sitemap entry: ' + id);
  assert.ok(html.includes('rel="canonical" href="' + url + '"'), 'Missing canonical link: ' + id);
  assert.ok(html.includes('<h1>'), 'Missing prerendered tool heading: ' + id);
  assert.ok(html.includes('class="process-button') || html.includes('class="primary process-button'), 'Missing tool form: ' + id);
}
assert.ok((await readFile('out/robots.txt', 'utf8')).includes(siteUrl + '/sitemap.xml'));
assert.ok((await readFile('out/sw.js', 'utf8')).includes('const SHELL = ['));
console.log('Verified', tools.length, 'prerendered tool routes, canonical links, forms, sitemap and offline asset manifest.');
