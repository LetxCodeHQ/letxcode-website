// Checks the built site: titles, descriptions, canonicals, local files, nothing loaded from other sites, no emoji, the form.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
const dist = new URL('../dist/', import.meta.url).pathname;
const pages = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && pages.push(p); } })(dist);
const fail = [];
for (const p of pages) {
  const s = readFileSync(p, 'utf8'), n = p.slice(dist.length);
  if (/^google[0-9a-f]+\.html$/.test(n)) { if (s !== `google-site-verification: ${n}`) fail.push(`${n}: not what Google asked for`); continue; }
  if (!/<title>[^<]{10,}<\/title>/.test(s)) fail.push(`${n}: no title`);
  if (!/name="description" content="[^"]{60,}"/.test(s)) fail.push(`${n}: description too short`);
  if (!/rel="canonical"/.test(s)) fail.push(`${n}: no canonical`);
  for (const [, ref] of s.matchAll(/(?:src|href)="(\/[^"#?]*)/g)) {
    const f = join(dist, ref.endsWith('/') ? ref + 'index.html' : ref);
    if (!existsSync(f)) fail.push(`${n}: missing ${ref}`);
  }
  if (/<script[^>]+src="https?:|<link[^>]+rel="(stylesheet|preload|icon)"[^>]+href="https?:/.test(s)) fail.push(`${n}: loads from another site`);
  if (/<[^>]+\sstyle=|<style/.test(s)) fail.push(`${n}: a style in the page, which the security policy blocks`);
  if (/\p{Extended_Pictographic}/u.test(s)) fail.push(`${n}: emoji`);
}
const idx = readFileSync(join(dist, 'index.html'), 'utf8');
if (!/<form class="form" name="project"[^>]+data-url="https:\/\/[a-z0-9]+\.supabase\.co" data-key="sb_publishable_/.test(idx)) fail.push('project form does not save to Supabase');
if (!/data-url="https:\/\/vzxizzehiqqtnurjqzoj\.supabase\.co"/.test(idx)) fail.push('project form does not save to the LetxCode database, where the desk reads it');
if (!/<a class="btn ghost" href="https:\/\/join-letxcode\./.test(idx)) fail.push('Join LetxCode does not open the join page');
for (const c of JSON.parse(readFileSync(new URL('../content/site.json', import.meta.url), 'utf8')).concepts || []) {
  const f = join(dist, 'work', c.slug, 'index.html'), s = existsSync(f) ? readFileSync(f, 'utf8') : '';
  if (!s) fail.push(`no page for the ${c.name} concept`);
  if (!/not client work/.test(s) || !/invented/.test(s)) fail.push(`${c.name}: the page must say it is invented and not client work`);
  if (!idx.includes(`href="/work/${c.slug}/"`)) fail.push(`${c.name}: no link from the home page`);
  if (!existsSync(join(dist, `assets/img/${c.shot}-share.png`))) fail.push(`${c.name}: no share picture`);
}
const all = JSON.parse(readFileSync(new URL('../content/site.json', import.meta.url), 'utf8')), map = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
for (const a of all.solutions || []) {
  const f = join(dist, a.slug, 'index.html'), s = existsSync(f) ? readFileSync(f, 'utf8') : '';
  if (!s) { fail.push(`no page for ${a.app}`); continue; }
  if (/content="noindex"/.test(s)) fail.push(`${a.slug}: hidden from search`);
  if (!map.includes(`/${a.slug}/</loc>`)) fail.push(`${a.slug}: not in the sitemap`);
  if (!idx.includes(`href="/${a.slug}/"`)) fail.push(`${a.slug}: no link from the home page`);
  if (a.desc.length > 170) fail.push(`${a.slug}: the description is cut short in search results`);
  for (const [, j] of s.matchAll(/ld\+json">(.*?)<\/script>/g)) try { JSON.parse(j); } catch { fail.push(`${a.slug}: the facts for search engines can't be read`); }
}
if (!/help of AI tools/.test(idx)) fail.push('the site no longer says that we use AI');
if (all.search_key && readFileSync(join(dist, all.search_key + '.txt'), 'utf8') !== all.search_key) fail.push('the search key file is wrong');
if (/data-netlify/.test(idx)) fail.push('project form still uses Netlify Forms (its monthly limit can pause every site)');
if (/sb_secret_|service_role/.test(idx)) fail.push('a secret key is in the page');
for (const f of ['og.png', 'assets/img/logo-192.png', 'assets/img/logo-512.png', 'assets/img/apple-touch-icon.png', 'robots.txt', 'sitemap.xml', '_headers', 'version.json']) if (!existsSync(join(dist, f))) fail.push(`missing ${f}`);
if (!/Strict-Transport-Security: max-age=31536000/.test(readFileSync(join(dist, '_headers'), 'utf8'))) fail.push('phones are not told to keep to https');
if (fail.length) { console.error(fail.join('\n')); process.exit(1); }
console.log(`checked ${pages.length} pages: all good`);
