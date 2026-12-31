// Builds the LetxCode website from content/site.json into dist/. Run: node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { svg, ART } from './sketch.mjs';
const root = new URL('../', import.meta.url);
const S = JSON.parse(readFileSync(new URL('content/site.json', root), 'utf8'));
const VERSION = JSON.parse(readFileSync(new URL('package.json', root), 'utf8')).version;
const OUT = new URL('dist/', root);
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
cpSync(new URL('src/', root), OUT, { recursive: true });

const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const B = S.brand, C = S.contact;
const today = new Date().toISOString().slice(0, 10);
const wa = C.whatsapp ? `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(C.whatsapp_text || '')}` : '';

// a hand-drawn picture that seems to be drawn again while you look, then rests (sketch.mjs)
const sk = (n, cls = '') => { if (!ART[n]) throw new Error(`no drawing called ${n}`); return `<span class="sk sk-${n}${cls && ' ' + cls}" aria-hidden="true">${svg(n, { shake: ART[n][1] > 100 ? 2 : 2.4 })}</span>`; };
const letters = s => { const w = String(s || '?').trim().split(/\s+/); return ((w[0]?.[0] || '?') + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };
const line = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  app: line('<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M7 13h5M7 16h8"/>'),
  school: line('<path d="M3 9.5 12 5l9 4.5-9 4.5z"/><path d="M7 11.5V16c3 2 7 2 10 0v-4.5M21 9.5V15"/>'),
  tools: line('<path d="M4 20h16M6 16V9m4 7V5m4 11v-6m4 6V7"/>'),
  globe: line('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.6 5.2 3.6 8.5s-1 6.1-3.6 8.5c-2.6-2.4-3.6-5.2-3.6-8.5s1-6.1 3.6-8.5z"/>'),
  shield: line('<path d="M12 3.5 19 6v5.5c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>'),
  teach: line('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 9l2.5 2L7 13M12 13h4"/>'),
  wa: line('<path d="M4 20l1.3-4.2A8 8 0 1 1 8.4 19z"/><path d="M9 9.5c.3 2.2 2.3 4.3 4.6 4.8l1.2-1.2 1.9.8"/>'),
  mail: line('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>'),
  phone: line('<path d="M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z"/>'),
  arrow: line('<path d="M5 12h14m-5-5 5 5-5 5"/>'),
  check: line('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  gh: '<svg viewBox="0 0 24 24" aria-hidden="true" class="solid"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.6 1 1.6 1 .9 1.6 2.4 1.1 2.9.8.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>',
  li: '<svg viewBox="0 0 24 24" aria-hidden="true" class="solid"><path d="M4.5 3A1.5 1.5 0 1 1 4.5 6a1.5 1.5 0 0 1 0-3zM3.2 8h2.6v13H3.2zM9 8h2.5v1.8h.1c.4-.7 1.4-2 3.3-2 3.5 0 4.1 2.3 4.1 5.3V21h-2.6v-6.9c0-1.6 0-3.7-2.3-3.7s-2.6 1.8-2.6 3.6v7H9z"/></svg>',
};
const SOCIAL = [['github', 'GitHub', I.gh], ['linkedin', 'LinkedIn', I.li], ['instagram', 'Instagram', I.globe], ['facebook', 'Facebook', I.globe], ['tiktok', 'TikTok', I.globe], ['x', 'X', I.globe], ['youtube', 'YouTube', I.globe]]
  .filter(([k]) => C[k]);
const logo = `<svg viewBox="0 0 64 64" aria-hidden="true" class="mark"><rect width="64" height="64" rx="16" fill="#0e3b35"/><g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="7"><path d="M14 20 30 32 14 44" stroke="#d8f3e6"/><path d="M50 20 34 32 50 44" stroke="#ff6a3d"/></g></svg>`;

const ld = {
  '@context': 'https://schema.org', '@type': 'ProfessionalService', name: B.name, url: B.url + '/', description: B.intro, slogan: B.tagline,
  email: C.email, telephone: C.phone, foundingDate: B.founded, logo: B.url + '/assets/img/logo-512.png', image: B.url + '/og.png',
  address: { '@type': 'PostalAddress', addressLocality: 'Accra', addressCountry: 'GH' }, areaServed: ['GH', 'Worldwide'],
  founder: { '@type': 'Person', name: S.team[0].name, url: S.team[0].url },
  sameAs: SOCIAL.map(([k]) => C[k]),
  knowsAbout: S.services.map(s => s.name),
};

const head = (title, desc, path, extra = '', og = '/og.png') => `<!doctype html>
<html lang="en-GH">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${h(title)}</title>
<meta name="description" content="${h(desc)}">
<link rel="canonical" href="${B.url}${path}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${h(B.name)}"><meta property="og:url" content="${B.url}${path}">
<meta property="og:title" content="${h(title)}"><meta property="og:description" content="${h(desc)}"><meta property="og:image" content="${B.url}${og}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0e3b35">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/bricolage-grotesque-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=${VERSION}">${extra}
</head>`;
const top = `<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap top-in">
  <a class="brand" href="/">${logo}<span>${h(B.name)}</span></a>
  <nav aria-label="Main"><a href="/#work">Work</a><a href="/#services">Services</a><a href="/#how">How we work</a><a href="/#team">Team</a><a href="/links/">Links</a><a class="nav-cta" href="/#start">Start a project</a></nav>
</div></header>`;
const foot = `<footer class="foot"><div class="wrap foot-in">
  <div><a class="brand light" href="/">${logo}<span>${h(B.name)}</span></a><p>${h(B.tagline)}</p><p class="small">${h(B.place)}. Since ${h(B.founded)}.</p><p class="small">We build with the help of AI tools, and people check the work.</p></div>
  <div><h2 class="fh">Talk to us</h2><ul class="plain">
    ${wa ? `<li><a href="${h(wa)}" rel="noopener">${I.wa}<span>WhatsApp ${h(C.whatsapp_label)}</span></a></li>` : ''}
    ${C.phone ? `<li><a href="tel:${h(C.phone)}">${I.phone}<span>Call ${h(C.phone_label)}</span></a></li>` : ''}
    ${C.email ? `<li><a href="mailto:${h(C.email)}">${I.mail}<span>${h(C.email)}</span></a></li>` : ''}
  </ul></div>
  <div><h2 class="fh">Our apps</h2><ul class="plain"><li><a href="${h(S.help_url)}" rel="noopener">${I.arrow}<span>Get help with an app</span></a></li><li><a href="/links/">${I.arrow}<span>Every app and download</span></a></li>${(S.solutions || []).map(a => `<li><a href="/${h(a.slug)}/">${I.arrow}<span>${h(a.app)}</span></a></li>`).join('')}</ul></div>
  ${SOCIAL.length ? `<div><h2 class="fh">Follow</h2><ul class="plain">${SOCIAL.map(([k, n, ic]) => `<li><a href="${h(C[k])}" rel="noopener me">${ic}<span>${n}</span></a></li>`).join('')}</ul></div>` : ''}
</div><div class="wrap foot-base small"><span>&copy; ${new Date().getFullYear()} ${h(B.name)}</span><span>Website version ${VERSION}, built ${today}. Copy: <a href="${h(B.mirror)}">${h(B.mirror.replace('https://', ''))}</a></span></div></footer>`;

// design concepts: a page each in /work/<slug>/, made of pictures only. The width and height are read from the picture
const MODES = [['light', 'Light'], ['dark', 'Dark'], ['large', 'Large text']];
const pic = (c, s, [m, label], cls = '') => {
  const f = `/assets/img/${c.shot}-${s.file}-${m}.webp`, b = readFileSync(new URL('src' + f, root));
  if (b.toString('latin1', 12, 16) !== 'VP8 ') throw new Error(`${f} must be a plain (lossy) WebP picture`);
  return `<img class="phone${cls}" src="${f}" width="${b.readUInt16LE(26) & 0x3fff}" height="${b.readUInt16LE(28) & 0x3fff}" alt="${h(`${s.name} of the ${c.name} concept, ${label.toLowerCase()}`)}" loading="lazy" decoding="async">`;
};
const CONCEPTS = S.concepts || [];
const concept = c => {
  const row = s => `<div class="modes" tabindex="0" role="group" aria-label="${h(s.name)}, drawn three ways">${MODES.map(m => `<figure><figcaption>${m[1]}</figcaption>${pic(c, s, m)}</figure>`).join('')}</div>`;
  const path = `/work/${c.slug}/`;
  mkdirSync(new URL('.' + path, OUT), { recursive: true });
  writeFileSync(new URL('.' + path + 'index.html', OUT), `${head(`${c.name}: a design concept | ${B.name}`, `${c.title}. ${c.intro}`, path, '', `/assets/img/${c.shot}-share.png`)}
<body>
${top}
<main id="main" class="case">
<section class="case-top"><div class="wrap"><h1>${h(c.title)}</h1><p class="lead">${h(c.intro)}</p><p class="case-note">${h(c.note)}</p>${row(c.screens[0])}</div></section>
<section class="case-part"><div class="wrap"><h2>Four rules behind every screen</h2><div class="rules">${c.rules.map((r, i) => `<div><h3>${h(r.name)}</h3><p>${h(r.text)}</p>${i ? '' : `<dl class="bars">${c.bars.map(([n, v]) => `<div><dt>${h(n)}</dt><dd>${v}%</dd><svg viewBox="0 0 100 4" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="4"/><rect class="v" width="${v}" height="4"/></svg></div>`).join('')}</dl>`}</div>`).join('')}</div></div></section>
${c.screens.slice(1).map((s, i) => `<section class="case-part${i % 2 ? '' : ' tint'}"><div class="wrap"><h2>${h(s.title)}</h2><p class="lead">${h(s.text)}</p>${row(s)}</div></section>`).join('\n')}
<section class="case-part offer"><div class="wrap offer-in"><div><h2>${h(c.offer_title)}</h2><div class="ctas"><a class="btn hot" href="/#start">Start a project</a>${wa ? `<a class="btn ghost" href="${h(wa)}" rel="noopener">${I.wa}<span>Chat on WhatsApp</span></a>` : ''}</div></div>
<ul>${c.offer.map(o => `<li><h3>${h(o.name)}</h3><p>${h(o.text)}</p></li>`).join('')}</ul></div>
<div class="wrap case-end small"><p>${h(c.checked)}</p><p>${h(c.rights)}</p></div></section>
</main>
${foot}
<script src="/assets/site.js?v=${VERSION}" defer></script>
</body>
</html>
`);
};
CONCEPTS.forEach(concept);

// one page for each app (/school-management-software/ and so on), for people who search for what it does
const SOLUTIONS = S.solutions || [];
const solution = a => {
  const path = `/${a.slug}/`, url = B.url + path, json = o => JSON.stringify(o).replace(/</g, '\\u003c');
  const data = [{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: a.app, applicationCategory: 'EducationalApplication', operatingSystem: 'Any web browser on a phone, tablet or computer', description: a.desc, url, image: `${B.url}/assets/img/${a.shot}-laptop.webp`, areaServed: 'GH', inLanguage: 'en', offers: { '@type': 'Offer', price: '0', priceCurrency: 'GHS', description: 'Free plan. Larger schools pay by size.', url: a.plans }, provider: { '@type': 'Organization', name: B.name, url: B.url + '/' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: a.faq.map(([q, t]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: t } })) }];
  const go = `<a class="btn hot" href="${h(a.url)}" rel="noopener">Open ${h(a.app)}</a>`;
  const ask = C.whatsapp ? `<a class="btn ghost" href="${h(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(`Hello LetxCode, I would like to see ${a.app} for my school.`)}`)}" rel="noopener">${I.wa}<span>Ask to be shown it</span></a>` : '';
  mkdirSync(new URL('.' + path, OUT), { recursive: true });
  writeFileSync(new URL('.' + path + 'index.html', OUT), `${head(`${a.search} | ${a.app}`, a.desc, path, data.map(o => `\n<script type="application/ld+json">${json(o)}</script>`).join(''))}
<body>
${top}
<main id="main" class="case sol">
<section class="case-top"><div class="wrap sol-top"><div><h1>${h(a.title)}</h1><p class="lead">${h(a.intro)}</p><div class="ctas">${go}${ask}</div></div>
<div class="devices"><img class="laptop" src="/assets/img/${h(a.shot)}-laptop.webp" width="1240" height="775" alt="${h(a.alt)}" fetchpriority="high"><img class="phone" src="/assets/img/${h(a.shot)}-phone.webp" width="540" height="1108" alt=""></div></div></section>
<section class="case-part"><div class="wrap"><h2>${h(a.who_title)}</h2><dl class="who">${a.who.map(([n, t]) => `<div><dt>${h(n)}</dt><dd>${h(t)}</dd></div>`).join('')}</dl><p class="sol-note">Some parts belong to the paid plans. <a href="${h(a.plans)}" rel="noopener">See the plans and today's prices</a>.</p></div></section>
<section class="case-part tint"><div class="wrap sol-how"><div><h2>${h(a.steps_title)}</h2>${sk(a.art)}</div><ol class="steps">${a.steps.map(([n, t]) => `<li>${sk('ring', 'num')}<h3>${h(n)}</h3><p>${h(t)}</p></li>`).join('')}</ol></div></section>
<section class="faq"><div class="wrap faq-in"><h2>Questions schools ask</h2><div>${a.faq.map(([q, t]) => `<details><summary>${h(q)}</summary><p>${h(t)}</p></details>`).join('')}</div></div></section>
<section class="case-part offer"><div class="wrap offer-in"><div><h2>Try it with one class first</h2><div class="ctas">${go}${ask}</div></div>
<ul>${SOLUTIONS.filter(o => o !== a).map(o => `<li><h3><a href="/${h(o.slug)}/">${h(o.app)}</a></h3><p>${h(o.intro.split('. ')[0].replace(/\.$/, ''))}.</p></li>`).join('')}<li><h3><a href="/#start">Something else?</a></h3><p>Tell us the problem and get a fixed quote.</p></li></ul></div></section>
</main>
${foot}
<script src="/assets/site.js?v=${VERSION}" defer></script>
</body>
</html>
`);
};
SOLUTIONS.forEach(solution);

const more = name => { const a = SOLUTIONS.find(x => x.app === name); return a ? `<p class="more"><a href="/${h(a.slug)}/">What ${h(name)} does for a school</a></p>` : ''; };
const index = `${head(`${B.name}: software built for your problem, in Accra`, `${B.name} is a software team in Accra building web apps, school systems, business tools and websites for schools, businesses and organisations. Tell us the problem and get a fixed quote.`, '/', `\n<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n<link rel="stylesheet" href="/assets/open.css?v=${VERSION}">`)}
<body>
<div class="launch" id="launch" aria-hidden="true" data-ready="#main" data-to=".top .brand svg"><div class="launch-bg"></div><div class="launch-in"><div class="launch-mark"><i></i><svg class="o-l" viewBox="0 0 64 64"><path d="M14 20 30 32 14 44"/></svg><svg class="o-r" viewBox="0 0 64 64"><path d="M50 20 34 32 50 44"/></svg><img class="launch-3d" src="/assets/img/open-3d.webp" alt="" width="96" height="96"></div><div class="launch-words"><p class="launch-name">${h(B.name)}</p><p class="launch-line">${h(B.opening || B.place)}</p></div></div><p class="launch-wait">Still opening. The connection is slow.</p></div>
<script src="/assets/open.js?v=${VERSION}"></script>
${top}
<main id="main">
<section class="hero"><div class="wrap hero-in">
  <div>
    <h1>${h(B.tagline)}</h1>
    <p class="lead">${h(B.intro)}</p>
    <div class="ctas">
      <a class="btn hot" href="#start">Start a project</a>
      ${wa ? `<a class="btn ghost" href="${h(wa)}" rel="noopener">${I.wa}<span>Chat on WhatsApp</span></a>` : ''}
    </div>
    <p class="reply">${h(C.hours)}</p>
  </div>
  <div class="hero-art">${sk('desk')}<img class="phone" src="/assets/img/timemaster-phone.webp" width="540" height="1108" alt="The same timetable in TimeMaster, on a teacher's phone" fetchpriority="high"></div>
</div></section>

<section class="work" id="work" aria-labelledby="work-h">
  <div class="wrap work-top"><h2 id="work-h">Problems we have already solved</h2></div>
  <ol class="split">
    ${S.ledger.map(r => `<li>
      <div class="hand"><div class="half">${sk(r.art)}<p><span class="lbl">By hand</span>${h(r.problem)}</p></div></div>
      <div class="soft"><div class="half">
        <div class="devices"><img class="laptop" src="/assets/img/${h(r.shot)}-laptop.webp" width="1240" height="775" alt="${h(r.alt)}" loading="lazy" decoding="async"><img class="phone" src="/assets/img/${h(r.shot)}-phone.webp" width="540" height="1108" alt="" loading="lazy" decoding="async"></div>
        <h3><a href="${h(r.url)}" rel="noopener">${h(r.built)}</a></h3><p>${h(r.result)}</p>${more(r.built)}</div></div>
      <span class="joint" aria-hidden="true">${logo}</span>
    </li>`).join('')}
  </ol>
  ${S.ledger_note ? `<p class="wrap work-note">${h(S.ledger_note)}</p>` : ''}
  ${CONCEPTS.map(c => `<div class="concept"><div class="wrap concept-in"><div><p class="lbl">Design concept</p><h3>${h(c.title)}</h3><p>${h(c.home)}</p><a class="btn ghost" href="/work/${h(c.slug)}/">${I.arrow}<span>See the ${h(c.name)} screens</span></a></div><div class="peek">${MODES.map(m => pic(c, c.screens[0], m)).join('')}</div></div></div>`).join('')}
</section>

<section class="services" id="services" aria-labelledby="svc-h"><div class="wrap">
  <h2 id="svc-h">What we build</h2>
  <ul class="svc">
    ${S.services.map(s => `<li>${sk(ART[s.icon] ? s.icon : 'screen')}<div><h3>${h(s.name)}</h3><p>${h(s.text)}</p></div></li>`).join('')}
  </ul>
</div></section>

<section class="how" id="how" aria-labelledby="how-h"><div class="wrap how-in">
  <div>
    <h2 id="how-h">How we work</h2>
    <ol class="steps">${S.steps.map(s => `<li>${sk('ring', 'num')}<h3>${h(s.name)}</h3><p>${h(s.text)}</p></li>`).join('')}</ol>
  </div>
  <aside class="promises" aria-labelledby="pr-h"><h3 id="pr-h">On every project</h3><ul>${S.promises.map(p => `<li>${I.check}<span>${h(p)}</span></li>`).join('')}</ul></aside>
</div></section>

<section class="team" id="team" aria-labelledby="team-h"><div class="wrap team-in" data-n="${Math.min(S.team.length, 7)}">
  <div>
    <h2 id="team-h">The team</h2>
    <div class="mates" data-n="${Math.min(S.team.length, 7)}">${S.team.map(m => `<div class="mate"><span class="mpic${m.photo ? '' : ' none'}" aria-hidden="true">${m.photo ? `<img src="${h(m.photo)}" alt="" width="640" height="640" loading="lazy" decoding="async">` : h(letters(m.name))}</span><div><h3>${m.url ? `<a href="${h(m.url)}" rel="noopener">${h(m.name)}</a>` : h(m.name)}</h3><p class="role">${h(m.role)}</p><p>${h(m.bio)}</p></div></div>`).join('')}</div>
  </div>
  <div class="join"><h3>Join ${h(B.name)}</h3><p>${h(S.join)}</p><a class="btn ghost" ${S.join_url ? `href="${h(S.join_url)}" rel="noopener"` : 'href="#start" data-topic="join"'}>${I.arrow}<span>Tell us about yourself</span></a></div>
</div></section>

<section class="start" id="start" aria-labelledby="start-h"><div class="wrap start-in">
  <div>
    <h2 id="start-h">Start a project</h2>
    <p>Tell us what is slow, costly or error-prone today. You do not need to know what the software should look like; that is our job.</p>
    <ul class="plain big">
      ${wa ? `<li><a href="${h(wa)}" rel="noopener">${I.wa}<span>WhatsApp ${h(C.whatsapp_label)}</span></a></li>` : ''}
      ${C.phone ? `<li><a href="tel:${h(C.phone)}">${I.phone}<span>Call ${h(C.phone_label)}</span></a></li>` : ''}
      ${C.email ? `<li><a href="mailto:${h(C.email)}?subject=${encodeURIComponent('Project for LetxCode')}">${I.mail}<span>${h(C.email)}</span></a></li>` : ''}
    </ul>
  </div>
  <form class="form" name="project" method="POST" action="/thanks/" data-url="${h(S.enquiries.url)}" data-key="${h(S.enquiries.key)}" novalidate>
    <noscript><p class="hint bad">This form needs JavaScript. Please WhatsApp ${h(C.whatsapp_label)} or email ${h(C.email)} instead.</p></noscript>
    <p class="hp"><label>Leave this empty <input name="company_website" tabindex="-1" autocomplete="off"></label></p>
    <fieldset class="topic"><legend>I want to</legend>
      <label><input type="radio" name="topic" value="New software" checked><span>Build new software</span></label>
      <label><input type="radio" name="topic" value="Fix or finish software"><span>Fix or finish software</span></label>
      <label><input type="radio" name="topic" value="Website"><span>Get a website</span></label>
      <label><input type="radio" name="topic" value="Join the team"><span>Join the team</span></label>
    </fieldset>
    <div class="two"><label>Your name<input name="name" required autocomplete="name" maxlength="80"></label>
    <label>Organisation (optional)<input name="organisation" autocomplete="organization" maxlength="120"></label></div>
    <label>What is the problem, or what would you like built?<textarea name="problem" required rows="5" maxlength="3000"></textarea></label>
    <div class="two"><label>When do you need it? (optional)<input name="deadline" maxlength="80" placeholder="For example before next term"></label>
    <label>Budget (optional)<select name="budget"><option value="">Not sure yet</option><option>Under GHS 2,000</option><option>GHS 2,000 to 10,000</option><option>GHS 10,000 to 30,000</option><option>Over GHS 30,000</option></select></label></div>
    <div class="two"><label>WhatsApp or phone<input name="phone" type="tel" autocomplete="tel" maxlength="30"></label>
    <label>Email<input name="email" type="email" autocomplete="email" maxlength="120"></label></div>
    <p class="hint" id="reach-hint">Give a WhatsApp number or an email, so we can reply.</p>
    <p class="form-msg" id="form-msg" role="status" aria-live="polite" hidden></p>
    <button class="btn hot" type="submit">${I.arrow}<span>Send to ${h(B.name)}</span></button>
  </form>
</div></section>

<section class="faq" aria-labelledby="faq-h"><div class="wrap faq-in">
  <h2 id="faq-h">Questions people ask</h2>
  <div>${S.faq.map(f => `<details><summary>${h(f.q)}</summary><p>${h(f.a)}</p></details>`).join('')}</div>
</div></section>
</main>
${foot}
<script src="/assets/site.js?v=${VERSION}" defer></script><script src="/assets/live.js?v=${VERSION}" defer></script>
</body>
</html>
`;
writeFileSync(new URL('index.html', OUT), index);
// every drawing by name, for a service added in the team app whose drawing this page does not have yet
writeFileSync(new URL('assets/art.json', OUT), JSON.stringify(Object.fromEntries(Object.entries(ART).filter(([, a]) => a[1] === 100).map(([n]) => [n, svg(n, { shake: 2.4 })]))));

const simple = (path, title, desc, h1, body, noindex = true) => {
  mkdirSync(new URL('.' + path, OUT), { recursive: true });
  writeFileSync(new URL('.' + path + 'index.html', OUT), `${head(`${title} | ${B.name}`, desc, path, noindex ? '\n<meta name="robots" content="noindex">' : '')}
<body>${top}<main id="main" class="page"><div class="wrap narrow"><h1>${h(h1)}</h1>${body}<p><a class="btn" href="/">${I.arrow}<span>Back to ${h(B.name)}</span></a></p></div></main>${foot}<script src="/assets/site.js?v=${VERSION}" defer></script></body></html>\n`);
};
simple('/links/', 'Links', `Every LetxCode app and download in one place: Sankofa Schools, TimeMaster, VoxPulse, LetxCode Apps for Windows and more.`, 'Every app, in one place', `<p class="lead dark">Each app has a second copy on Cloudflare. If one address is slow or down, use the other.</p>${(S.links || []).map(g => `<section class="lgroup"><h2>${h(g.group)}</h2><ul class="links">${g.items.map(i => `<li><a href="${h(i.url)}" rel="noopener"><span class="lt">${h(i.label)}</span><span class="lu">${h(i.url.replace('https://', '').replace(/\/$/, ''))}</span></a>${i.note ? `<p>${h(i.note)}</p>` : ''}</li>`).join('')}</ul></section>`).join('')}`, false);
simple('/thanks/', 'Message sent', `Your message has reached ${B.name}. We reply within one working day.`, 'Thank you. Your message is with us.', `<p class="lead dark">${h(C.hours)} If it is urgent, ${wa ? `<a href="${h(wa)}" rel="noopener">send us a WhatsApp message</a>` : 'call us'}.</p>`);
writeFileSync(new URL('404.html', OUT), `${head(`Page not found | ${B.name}`, `This ${B.name} page does not exist. Everything about our work and how to reach us is on the home page.`, '/404', '\n<meta name="robots" content="noindex">')}
<body>${top}<main id="main" class="page"><div class="wrap narrow">${sk('paper')}<h1>This page does not exist.</h1><p class="lead dark">Everything about our work, and how to reach us, is on the home page.</p><p><a class="btn" href="/">${I.arrow}<span>Go to the home page</span></a></p></div></main>${foot}<script src="/assets/site.js?v=${VERSION}" defer></script></body></html>\n`);

if (S.google_file) writeFileSync(new URL(S.google_file, OUT), `google-site-verification: ${S.google_file}`);   // proves to Google Search Console that the site is ours; it must stay
if (S.search_key) writeFileSync(new URL(`${S.search_key}.txt`, OUT), S.search_key);   // proves to Bing and others that a "this page is new" message is ours (IndexNow)
writeFileSync(new URL('robots.txt', OUT), `User-agent: *\nAllow: /\nDisallow: /thanks/\nSitemap: ${B.url}/sitemap.xml\n`);
writeFileSync(new URL('sitemap.xml', OUT), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${B.url}/</loc><lastmod>${today}</lastmod></url><url><loc>${B.url}/links/</loc><lastmod>${today}</lastmod></url>${SOLUTIONS.map(a => `<url><loc>${B.url}/${a.slug}/</loc><lastmod>${today}</lastmod></url>`).join('')}${CONCEPTS.map(c => `<url><loc>${B.url}/work/${c.slug}/</loc><lastmod>${today}</lastmod></url>`).join('')}</urlset>\n`);
writeFileSync(new URL('_headers', OUT), `/*\n  Content-Security-Policy: default-src 'self'; img-src 'self' data: ${S.enquiries.url}; style-src 'self'; font-src 'self'; script-src 'self'; connect-src 'self' ${S.enquiries.url}; form-action 'self'; frame-ancestors 'none'; base-uri 'self'\n  Strict-Transport-Security: max-age=31536000; includeSubDomains\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n/assets/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n`);
writeFileSync(new URL('version.json', OUT), JSON.stringify({ app: B.name, version: VERSION }) + '\n');   // the apps hub and the nightly check read it
writeFileSync(new URL('site.webmanifest', OUT), JSON.stringify({ name: B.name, short_name: B.name, start_url: '/', display: 'standalone', background_color: '#f5f7f4', theme_color: '#0e3b35', icons: [{ src: '/assets/img/logo-192.png', sizes: '192x192', type: 'image/png' }, { src: '/assets/img/logo-512.png', sizes: '512x512', type: 'image/png' }] }, null, 2));
console.log(`built ${B.name} ${VERSION}: ${S.services.length} services, ${S.ledger.length} solved problems, ${SOCIAL.length} social links`);
