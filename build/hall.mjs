// Queue Management, second layout: /products/queue-management-2/ (pages.mjs allPages). The same product, facts, fonts and
// colours as /products/queue-management/ in a different composition: one waiting hall the reader moves through with token
// A-014, a picture matrix of the parts, the operator's keys, three expanding tiers, the questions open on the page.
// It is an alternative to choose from: not linked from the site, noindex, and left out of the sitemap (build.mjs).
// Facts come from the QMS product in data.mjs (range, compare) and from queue.mjs (CHANNELS, FITS, FAQ), so the pages agree.
// Same exclusions: no prices, no power supply, no Android requirements. Styles and script: build/hall/ -> /assets/hall/.
import { productBySlug } from './data.mjs';
import { esc, url, btn, brochureBtn, icon, section, head, checks, CHEV } from './ui.mjs';
import { page } from './layout.mjs';
import { art } from './qms.mjs';
import { device } from './devices.mjs';
import { CHANNELS, FITS, FAQ } from './queue.mjs';
import { hallScene, ROUTE, STOPS } from './hall-scene.mjs';

export const HALL_PATH = url.product('queue-management-2');
const P = productBySlug['queue-management-system'];
const DETAIL = url.product(P.slug);
const DEMO = `/contact/?product=${P.slug}`;

// ---------------------------------------------------------------- content
// the stops after the opening view: [id, short name, heading, text, what the token's stub says]
const WALK = [
  ['token', 'Token', 'Take a token', 'The visitor picks a service on the kiosk, in Hindi, Gujarati, English or another supported language. The token is printed, or it goes to their phone.', 'Registration'],
  ['call', 'Call', 'Wait for the call', 'The waiting area display highlights the latest token and the counter it goes to. A smart TV also announces the number aloud.', 'Go to Counter 1'],
  ['counter', 'Counter', 'Walk to the counter', 'The operator calls from a calling pad, a Windows PC, an Android device or a web browser. The counter display shows the same number in large digits.', 'At Counter 1'],
  ['forward', 'Forward', 'Keep it for the next counter', 'If the visit needs a second counter, the operator forwards the token. The visitor keeps the number and follows the display.', 'Forwarded to Counter 2'],
  ['reports', 'Reports', 'Review the day', 'With Pro and Enterprise, head office sees footfall, waiting time and transaction time by counter, department and branch. Basic keeps 30 days of daily token reports.', 'Counted in the report'],
];
// the matrix: each row is one job, each cell the part that does it in that tier (index into range[].parts)
const JOBS = [['Issue the token', 0], ['Call the token', 1], ['Show it in the waiting area', 2], ['Show it at the counter', 3], ['Run the queue', 4]];
// the operator's keys (data.mjs: Basic's calling pad functions; the last two from Pro and Enterprise)
const KEYS = [
  ['Next', 'Call the next waiting token from the active queue.'],
  ['Manual call', 'Type any token number and call it.'],
  ['Forward', 'Send a token on to another counter. The visitor needs no new token.'],
  ['Skip', 'Pass over a token.'],
  ['+ / −', 'Step the token number up or down.'],
  ['Close', 'Close the counter.'],
  ['Transfer', 'Move the entire queue to another counter.', 'Pro and Enterprise'],
  ['Float', 'Keep calling from a small floating window while other work stays open on the PC.', 'Pro, Windows app'],
];
const row = name => { const r = P.compare.rows.find(([f]) => f === name); if (!r) throw new Error(`QMS comparison row not found: ${name}`); return r[1]; };
const ROWS = [['Internet', row('Internet')], ['Branch reporting', row('Multi-branch and head-office reporting')]];
const PICK = { basic: [0, 1, 2], pro: [0, 4, 7], enterprise: [0, 3, 7] };   // three lines from each tier's features
const short = p => p.label || p.name;

// ---------------------------------------------------------------- the hall
function hall() {
  const route = JSON.stringify(ROUTE), stops = JSON.stringify(STOPS.map(({ p, k, n }) => [...p, k, ...n]));
  return `<section class="section hl-hall" id="hall" aria-labelledby="hero-h" data-hall data-route="${esc(route)}" data-stops="${esc(stops)}">
<div class="hl-stage">${hallScene()}</div>
<nav class="hl-rail" aria-label="One token, stop by stop"><ol>${WALK.map(([id, t]) => `<li><a href="#stop-${id}">${t}</a></li>`).join('')}</ol></nav>
<div class="hl-stops">
  <div class="hl-open" data-stop><div class="wrap" data-enter>
    <h1 id="hero-h">Queue management, from the door to the counter</h1>
    <p class="t-lead">For hospitals, banks and offices. One token takes each visitor from the kiosk to the right counter, and every display shows the call.</p>
    <div class="btn-row">${btn(DEMO, 'Request a demo')}${brochureBtn()}</div>
  </div></div>
  ${WALK.map(([id, , t, x, stub]) => `<div class="hl-stop" id="stop-${id}" data-stop><div class="wrap"><article class="hl-ticket">
    <div class="hl-ticket__main"><h2>${esc(t)}</h2><p>${esc(x)}</p>${id === 'token' ? `<ul class="hl-chan">${CHANNELS.map(([ic, c]) => `<li>${icon(ic)}${esc(c)}</li>`).join('')}</ul>` : ''}</div>
    <p class="hl-ticket__stub"><b>A-014</b><span>${esc(stub)}</span></p>
  </article></div></div>`).join('\n  ')}
</div>
</section>`;
}

// ---------------------------------------------------------------- the parts, tier by tier. Each cell opens its details in the side sheet
const detail = ([h, items]) => `<h4>${esc(h)}</h4>${Array.isArray(items[0])
  ? `<dl>${items.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`
  : `<ul>${items.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`}`;
function matrix(img) {
  const pic = p => p.img ? img(p.img, { alt: '' }) : art(p).replace('role="img"', 'aria-hidden="true"').replace(/ aria-label="[^"]*"/, '');
  const cell = (m, k) => {
    const p = m.parts[k];
    if (!p) return `<div class="hl-cell hl-cell--links" role="cell"><ul>${m.connects.map(([ic, t]) => `<li>${icon(ic)}${esc(t)}</li>`).join('')}</ul><span class="hl-cell__n">Units link directly</span></div>`;
    return `<div class="hl-cell" role="cell"><button type="button" class="hl-part" data-part="${m.id}-${k}" aria-haspopup="dialog"><span class="hl-part__pic">${pic(p)}</span><span class="hl-cell__n">${esc(short(p))}${CHEV}</span></button></div>`;
  };
  return section({ id: 'parts', cls: 'hl-parts' }, `${head('parts', 'The parts in each tier.', 'Open one for details.')}
<div class="hl-matrix" role="table" aria-labelledby="parts-h">
  <div class="hl-row hl-row--head" role="row"><span role="columnheader" class="hl-job"><span class="sr-only">Job</span></span>${P.range.map(m => `<span role="columnheader" class="hl-col"><b>${esc(m.short)}</b><span>${esc(m.kind)}</span></span>`).join('')}</div>
  ${JOBS.map(([t, k]) => `<div class="hl-row" role="row"><h3 class="hl-job" role="rowheader">${esc(t)}</h3>${P.range.map(m => cell(m, k)).join('')}</div>`).join('\n  ')}
</div>
${P.range.map(m => m.parts.map((p, k) => `<template id="part-${m.id}-${k}"><div class="hl-sheet__pic">${p.img ? img(p.img) : art(p)}</div><p class="hl-sheet__tier">${esc(m.name)}</p><h3 id="hl-sheet-h">${esc(p.name)}</h3><p>${esc(p.line)}</p>${p.details.map(detail).join('')}</template>`).join('')).join('\n')}
<dialog class="hl-sheet" id="hl-sheet" aria-labelledby="hl-sheet-h"><button class="hl-sheet__x" type="button" aria-label="Close">${icon('x')}</button><div class="hl-sheet__body" tabindex="0"></div></dialog>`);
}

// ---------------------------------------------------------------- the operator's side
function operator(img) {
  return `<section class="section ground-inverse band hl-op" id="operator" aria-labelledby="operator-h"><div class="wrap hl-op__in">
  <div class="hl-op__pic">${img('qms-console-cut')}${device('callpad')}</div>
  <div class="hl-op__txt">${head('operator', 'What the operator can do.')}
    <dl class="hl-keys">${KEYS.map(([k, t, only]) => `<div><dt><span>${esc(k)}</span></dt><dd>${esc(t)}${only ? ` <em>${esc(only)}</em>` : ''}</dd></div>`).join('')}</dl>
  </div>
</div></section>`;
}

// ---------------------------------------------------------------- the three tiers: one open, two waiting beside it
function tiers(img) {
  return section({ id: 'tiers', cls: 'hl-tiers-sec' }, `${head('tiers', 'Choose where it runs.', 'On its own hardware, on your server or in the cloud.')}
<div class="hl-tiers" data-tiers>
  ${P.range.map((m, i) => `<article class="hl-tier hl-tier--${m.id}${i === 1 ? ' is-open' : ''}" id="${m.id}">
    <h3><button type="button" aria-expanded="true" aria-controls="tier-${m.id}"><b>${esc(m.short)}</b><span>${esc(m.kind)}</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v12M2 8h12"/></svg></button></h3>
    <div class="hl-tier__pic">${img(m.img, { alt: '' })}</div>
    <div class="hl-tier__body" id="tier-${m.id}"><div>
      <p class="hl-tier__p">${esc(m.tagline)}</p>
      ${checks(PICK[m.id].map(k => m.features[k]))}
      <dl>${ROWS.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v[i])}</dd></div>`).join('')}</dl>
      <a class="link hl-detail" href="${DETAIL}#${m.id}">See Sygnet ${esc(m.short)}</a>
    </div></div>
  </article>`).join('\n  ')}
</div>`);
}

// ---------------------------------------------------------------- places, then the questions with their answers open
const places = () => `<section class="section hl-places" id="places" aria-labelledby="places-h"><div class="wrap">
  <h2 id="places-h">Made for any place with a waiting area and a counter.</h2>
  <ul>${FITS.map(([ic, t]) => `<li>${icon(ic)}<span>${esc(t)}</span></li>`).join('')}</ul>
</div></section>`;
const questions = () => section({ id: 'questions', cls: 'hl-faq' }, `${head('questions', 'Questions before you choose.')}
<dl>${FAQ.map(([q, a]) => `<div><dt>${esc(q)}</dt><dd>${esc(a)}</dd></div>`).join('')}</dl>`);

// img: pages.mjs bellImg, the catalogue picture helper
export function hallPage(img) {
  const body = [hall(), matrix(img), operator(img), tiers(img), places(), questions()].join('\n');
  const html = page({ path: HALL_PATH, nav: 'products', productSlug: P.slug, body, noindex: true,
    title: 'Queue management from the door to the counter: Sygnet QMS',
    desc: 'Follow one token through a Sygnet queue: kiosk, waiting area display, counter, second counter and reports. Basic hardware, Pro on your own server, Enterprise in the cloud.',
    close: { h2: 'Plan the queue for your hall', line: 'Tell us how many counters and services you have, and we will show you the tier that fits.', label: 'Request a demo', href: DEMO } });
  return html.replace('</head>', '<link rel="stylesheet" href="/assets/hall/hall.css">\n<script src="/assets/hall/hall.js" defer></script>\n</head>')
    .replace('<main id="top">', '<main id="top" class="hl">');
}
