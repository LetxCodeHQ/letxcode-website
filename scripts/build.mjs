// The old LextCode addresses (lextcode.netlify.app, lextcode.pages.dev) forward every page to the same page on the LetxCode site.
// Run: node scripts/build.mjs   (both hosts build this branch for the old address only)
import { mkdirSync, writeFileSync } from 'node:fs';
const NEW = process.env.CF_PAGES ? 'https://letxcode.pages.dev' : 'https://letxcode.netlify.app';
mkdirSync('dist', { recursive: true });
writeFileSync('dist/_redirects', `/*  ${NEW}/:splat  301\n`);
writeFileSync('dist/index.html', `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><link rel="canonical" href="${NEW}/"><meta http-equiv="refresh" content="0;url=${NEW}/"><title>LetxCode has moved</title><p style="font:18px system-ui;margin:40px">LetxCode has moved to <a href="${NEW}/">${NEW.replace('https://', '')}</a>.</p></html>\n`);
console.log('old address forwards to', NEW);
