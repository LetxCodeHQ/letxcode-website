// Checks the built site: titles, descriptions, canonicals, local files, nothing loaded from other sites, no emoji, the form.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
const dist = new URL('../dist/', import.meta.url).pathname;
const pages = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && pages.push(p); } })(dist);
const fail = [];
for (const p of pages) {
  const s = readFileSync(p, 'utf8'), n = p.slice(dist.length);
  if (!/<title>[^<]{10,}<\/title>/.test(s)) fail.push(`${n}: no title`);
  if (!/name="description" content="[^"]{60,}"/.test(s)) fail.push(`${n}: description too short`);
  if (!/rel="canonical"/.test(s)) fail.push(`${n}: no canonical`);
  for (const [, ref] of s.matchAll(/(?:src|href)="(\/[^"#?]*)/g)) {
    const f = join(dist, ref.endsWith('/') ? ref + 'index.html' : ref);
    if (!existsSync(f)) fail.push(`${n}: missing ${ref}`);
  }
  if (/<script[^>]+src="https?:|<link[^>]+rel="(stylesheet|preload|icon)"[^>]+href="https?:/.test(s)) fail.push(`${n}: loads from another site`);
  if (/\p{Extended_Pictographic}/u.test(s)) fail.push(`${n}: emoji`);
}
const idx = readFileSync(join(dist, 'index.html'), 'utf8');
if (!/data-netlify="true"/.test(idx) || !/name="form-name" value="project"/.test(idx)) fail.push('project form is not set up for Netlify Forms');
for (const f of ['og.png', 'assets/img/logo-192.png', 'assets/img/logo-512.png', 'assets/img/apple-touch-icon.png', 'robots.txt', 'sitemap.xml', '_headers']) if (!existsSync(join(dist, f))) fail.push(`missing ${f}`);
if (fail.length) { console.error(fail.join('\n')); process.exit(1); }
console.log(`checked ${pages.length} pages: all good`);
