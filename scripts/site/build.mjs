// Writes the static public pages (/installers, /privacy, in English and
// Hindi) into app/web, where `flutter build web` picks them up.
// Run from anywhere after editing the text: node scripts/site/build.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

import { installers } from './installers.mjs';
import { privacy } from './privacy.mjs';

const WEB = new URL('../../app/web/', import.meta.url);
const SITE = 'https://www.solarkatha.in';
const ENDPOINT = 'https://ffygaowdbkunrkdxksig.supabase.co/functions/v1/demo-request';

function page({ lang, path, title, desc, body, head = '' }) {
  const hi = lang === 'hi';
  const prefix = hi ? '/hi' : '';
  const forInstallers = hi ? 'इंस्टॉलर के लिए' : 'For installers';
  const html = `<!DOCTYPE html>
<html lang="${lang}-IN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${desc}">
  <link rel="canonical" href="${SITE}${prefix}/${path}">
  <link rel="alternate" hreflang="en-IN" href="${SITE}/${path}">
  <link rel="alternate" hreflang="hi-IN" href="${SITE}/hi/${path}">
  <link rel="alternate" hreflang="x-default" href="${SITE}/${path}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="SolarKatha">
  <meta property="og:url" content="${SITE}${prefix}/${path}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:image" content="${SITE}/og-image.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#EA580C">
  <link rel="icon" type="image/png" href="/favicon.png">
  <link rel="stylesheet" href="/site/site.css">${head}
  <script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>
  <script defer src="/_vercel/insights/script.js"></script>
</head>
<body>
<header class="top"><div class="wrap">
  <a class="brand" href="/"><img src="/icons/Icon-192.png" alt="" width="34" height="34">SolarKatha</a>
  ${path === 'installers' ? '' : `<a class="opt" href="${prefix}/installers">${forInstallers}</a>`}
  <a href="${hi ? '' : '/hi'}/${path}" lang="${hi ? 'en' : 'hi'}">${hi ? 'English' : 'हिंदी'}</a>
  <a href="/login">${hi ? 'साइन इन' : 'Sign in'}</a>
</div></header>
<main>
${body}
</main>
<footer><div class="wrap">
  <span>© 2026 Tychon Software</span>
  <a href="${prefix}/installers">${forInstallers}</a>
  <a href="${prefix}/privacy">${hi ? 'गोपनीयता नीति' : 'Privacy policy'}</a>
  <a href="mailto:info@tychonsoftware.com">info@tychonsoftware.com</a>
</div></footer>
</body>
</html>
`;
  const dir = new URL(`${hi ? 'hi/' : ''}${path}/`, WEB);
  mkdirSync(dir, { recursive: true });
  writeFileSync(new URL('index.html', dir), html);
}

function installersBody(t) {
  const l = t.labels;
  return `<section class="hero"><div class="wrap">
  <div>
    <h1>${t.h1}</h1>
    <p>${t.sub}</p>
    <a class="btn" href="#demo">${t.cta}</a>
  </div>
  <img src="/site/dashboard.jpg" alt="${t.dashAlt}" width="1400" height="875">
</div></section>
<section><div class="wrap">
  <h2>${t.how}</h2>
  <ol class="steps">
${t.steps.map(([h, p]) => `    <li><h3>${h}</h3><p>${p}</p></li>`).join('\n')}
  </ol>
</div></section>
<section class="soft"><div class="wrap split">
  <div>
    <h2>${t.show}</h2>
${t.showText.map((p) => `    <p>${p}</p>`).join('\n')}
  </div>
  <div class="phones">
    <img src="/site/project.jpg" alt="${t.projectAlt}" width="480" height="874" loading="lazy">
    <img src="/site/sizing-hi.jpg" alt="${t.sizingAlt}" width="480" height="874" loading="lazy">
  </div>
</div></section>
<section><div class="wrap">
  <h2>${t.team}</h2>
  <div class="roles">
${t.roles.map(([h, p]) => `    <div><h3>${h}</h3><p>${p}</p></div>`).join('\n')}
  </div>
</div></section>
<section class="soft" id="demo"><div class="wrap split">
  <div>
    <h2>${t.formTitle}</h2>
    <p>${t.formText}</p>
    <p class="muted">${t.orMail} <a href="mailto:info@tychonsoftware.com?subject=SolarKatha%20demo">info@tychonsoftware.com</a></p>
  </div>
  <div>
    <form id="demo-form" novalidate data-endpoint="${ENDPOINT}"
${Object.entries(t.messages).map(([k, v]) => `      data-${k}="${v}"`).join('\n')}>
      <label>${l.name}<input name="name" autocomplete="name" maxlength="80" required></label>
      <label>${l.company}<input name="company" autocomplete="organization" maxlength="120" required></label>
      <label>${l.phone}<input name="phone" type="tel" autocomplete="tel" maxlength="16" required></label>
      <label>${l.city}<input name="city" autocomplete="address-level2" maxlength="80" required></label>
      <label>${l.team}<select name="team_size">
        <option value="">${l.pick}</option>
        <option value="1-5">1–5 ${l.people}</option>
        <option value="6-20">6–20 ${l.people}</option>
        <option value="21+">21+ ${l.people}</option>
      </select></label>
      <label>${l.message}<textarea name="message" rows="3" maxlength="500"></textarea></label>
      <div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
      <label class="check"><input name="consent" type="checkbox" required><span>${l.consent}</span></label>
      <button class="btn" type="submit">${t.cta}</button>
      <p id="status" role="status"></p>
    </form>
    <div id="done" class="done" tabindex="-1" hidden><h3>${t.done}</h3><p>${t.doneText}</p></div>
  </div>
</div></section>
<section><div class="wrap faq">
  <h2>${t.faqTitle}</h2>
${t.faq.map(([q, a]) => `  <details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}
</div></section>
<script src="/site/demo.js" defer></script>`;
}

for (const lang of ['en', 'hi']) {
  const t = installers[lang];
  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: `${lang}-IN`,
    mainEntity: t.faq.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
  page({
    lang,
    path: 'installers',
    title: t.title,
    desc: t.desc,
    body: installersBody(t),
    head: `\n  <script type="application/ld+json">${JSON.stringify(faq)}</script>`,
  });
  const p = privacy[lang];
  page({
    lang,
    path: 'privacy',
    title: p.title,
    desc: p.desc,
    body: `<section><div class="wrap"><div class="doc">${p.body}\n</div></div></section>`,
  });
}
console.log('Wrote 4 pages to app/web');
