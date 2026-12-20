// NOT BUILT since 2026-12-20: /products/queue-management/ now redirects to /products/queue-management-system/ (build.mjs
// REDIRECTS, vercel.json) and nothing links here; the module stays because hall.mjs reads CHANNELS, FITS and FAQ from it.
// It was: Queue Management overview page: /products/queue-management/ (pages.mjs allPages). The Products card, the Home card and
// the footer link pointed here (data.mjs LIST_NAMES); it links on to /products/queue-management-system/#basic, #pro and
// #enterprise, the page with every component's details. The tier facts are read from that product's entry in data.mjs
// (range, compare), so the two pages cannot disagree; the rest of the copy is below, from the same client documents
// (content/qms/). Same exclusions: no prices, no power supply, no Android requirements, no catalogue figures.
// Styles and script: build/queue/, copied to /assets/queue/ and loaded on this page only.
import { productBySlug } from './data.mjs';
import { esc, url, btn, brochureBtn, icon, section, head, checks } from './ui.mjs';
import { page } from './layout.mjs';
import { DEVICES, device } from './devices.mjs';

export const QUEUE_PATH = url.product('queue-management');
const P = productBySlug['queue-management-system'];
const DETAIL = url.product(P.slug);
const DEMO = `/contact/?product=${P.slug}`;

// ---------------------------------------------------------------- content
// the demo queue: one service a counter. queue.js reads these from the markup (data-queue) and starts from the same state
const SERVICES = [
  { key: 'A', name: 'Registration', ico: 'clipboard-list', now: 'A-014', wait: ['A-015', 'A-016'] },
  { key: 'B', name: 'Billing', ico: 'receipt-text', now: 'B-009', wait: ['B-010'] },
  { key: 'C', name: 'Pharmacy', ico: 'heart-pulse', now: 'C-021', wait: ['C-022', 'C-023'] },
];
export const CHANNELS = [['tablet', 'Touchscreen kiosk'], ['receipt-text', 'Printed token'], ['message-circle', 'WhatsApp'], ['message-square', 'SMS'], ['qr-code', 'Link or QR code']];
// [id, heading, text, tiers that have it, pictures, extra markup]
const PARTS = [
  { id: 'tokens', t: 'Token issuing', x: 'Visitors choose a service on the kiosk and take a printed token, or get one on their own phone. The kiosk screen works in Hindi, Gujarati, English and other supported languages.', pics: ['kiosk'], channels: true },
  { id: 'calling', t: 'Token calling', x: 'Operators call the next token from a calling pad, a Windows PC, an Android device or a web browser.', pics: ['qms-console-cut', 'callpad'] },
  { id: 'waiting', t: 'Waiting area display', x: 'Seven segment LED digits, or a smart TV that highlights the latest call and announces it aloud.', pics: ['qms-wad-cut'] },
  { id: 'counter', t: 'Counter display', x: 'The called token number in large digits at each counter, on a Sygnet LED unit or a 10-inch Android tablet.', pics: ['led'] },
];
const REPORTS = ['Customer footfall and tokens issued each day', 'Waiting, transaction and turnaround time', 'Counter, department and branch performance', 'Counters with long waits and departments with bottlenecks'];
export const FITS = [['hospital', 'Hospitals and clinics'], ['landmark', 'Banks and financial institutions'], ['building-2', 'Government and municipal offices'], ['flask-conical', 'Diagnostic laboratories'], ['graduation-cap', 'Educational institutions'], ['headphones', 'Customer service centres']];
const TIER_ROWS = ['Hardware', 'Token issuing', 'Calling', 'Waiting display', 'Internet'];
export const FAQ = [
  ['Does the queue need an internet connection?', 'Basic units talk to each other over an RS485 wired loop, Wi-Fi or LAN. Pro runs regular queues on your own server and local network; the internet is needed only for remote tokens and multi-location reporting. Enterprise runs in the cloud and needs a connection.'],
  ['Can we use the tablets, PCs and TVs we already have?', 'Yes, with Enterprise. It opens in a web browser on compatible Android tablets, PCs and Smart TVs. With Pro, your own compatible Android tablets can work as counter displays.'],
  ['Can visitors get a token without going to the kiosk?', 'Yes, with Pro and Enterprise. They can get a token on WhatsApp or SMS, or join a virtual queue from a shared link or QR code.'],
  ['Does a visitor need a new token for a second counter?', 'No. An operator forwards the same token to the next counter. All three tiers do this, and Pro and Enterprise can also move an entire queue to another counter.'],
  ['Can one counter handle several services?', 'Yes, with Pro and Enterprise. In a pathology laboratory, for example, one counter can collect blood samples and accept samples brought from outside.'],
  ['Does it connect to our hospital software?', 'Pro and Enterprise integrate with hospital management systems and other software through APIs.'],
];

// ---------------------------------------------------------------- parts of the page
const tvRows = now => SERVICES.map((s, i) => `<li${i === now ? ' class="is-latest"' : ''}><b>${s.now}</b><span>Counter ${i + 1}</span></li>`).join('');
const tv = (now, attrs) => `<div class="qo-tv"${attrs}><div class="qo-tv__scr"><p class="qo-tv__cols"><span>Token</span><span>Go to</span></p><ol class="qo-tv__rows" data-tv>${tvRows(now)}</ol></div></div>`;
const num = n => `<span class="qo-num" aria-hidden="true">${n}</span>`;

// the detail page's centred hero (client, 2026-12-15: it replaces the dark kiosk scene): label, heading, lead, two buttons, then
// the three tier cards. Same shared styles (site.css .bintro, .hero--brand, .bv__tab); here each card is a link to that tier's
// details, so none is marked as open. standalone.mjs takes the cards out of the share file, where the tier viewer's own follow
function hero(img) {
  return `<section class="section bintro hero--brand qo-hero" data-enter aria-labelledby="hero-h"><div class="wrap">
  <p class="eyebrow">${esc(P.eyebrow)}</p>
  <h1 id="hero-h">Queue management for hospitals, banks and offices</h1>
  <p class="t-lead">Visitors take a token, operators call it, and every display in the waiting area updates. Choose hardware, on-premises software or cloud.</p>
  <div class="btn-row">${btn(DEMO, 'Request a demo')}${brochureBtn()}</div>
  <nav class="bv bv--qms qo-hero__tiers" aria-label="The three QMS tiers"><div class="bv__tabs bv__tabs--3">
    ${P.range.map(m => `<a class="bv__tab" href="${DETAIL}#${m.id}">
      <span class="bv__thumb">${img(m.img, { alt: '', eager: true })}</span><span class="bv__ttext"><span class="bv__tname">${esc(m.short)}</span><span class="bv__tcap">${esc(m.tagline)}</span></span></a>`).join('\n    ')}
  </div></nav>
</div></section>`;
}

// the working queue: kiosk, counter, display. Without script it shows its first state and the controls stay disabled
function demo() {
  const state = JSON.stringify(SERVICES.map(({ key, name, now, wait }) => ({ key, name, now, wait })));
  const first = SERVICES[0];
  return section({ id: 'try', cls: 'qo-try' }, `${head('try', 'Try the queue.', 'Take a token, call it, watch the display.')}
<div class="qo-demo" data-queue="${esc(state)}">
  <div class="qo-step qo-step--kiosk" role="group" aria-labelledby="qo-k">
    <h3 class="qo-step__t" id="qo-k">${num(1)}Visitor takes a token</h3>
    <div class="qo-kiosk"><div class="qo-kiosk__scr">
      <p class="qo-kiosk__h">Choose a service</p>
      ${SERVICES.map((s, i) => `<button class="qo-svc" type="button" data-take="${i}" disabled>${icon(s.ico)}<span>${esc(s.name)}</span></button>`).join('\n      ')}
    </div>
    <div class="qo-slot"><div class="qo-ticket" data-ticket><span data-ticket-s>${esc(first.name)}</span><b data-ticket-n>${first.wait.at(-1)}</b><span data-ticket-a>${first.wait.length - 1} ahead of you</span></div></div></div>
  </div>
  <div class="qo-step qo-step--counter" role="group" aria-labelledby="qo-c">
    <h3 class="qo-step__t" id="qo-c">${num(2)}Operator calls it</h3>
    <div class="qo-app">
      <fieldset class="qo-pick"><legend class="sr-only">Counter</legend>
        ${SERVICES.map((s, i) => `<label><input type="radio" name="qo-counter" value="${i}"${i ? '' : ' checked'} disabled><span>Counter ${i + 1}</span></label>`).join('')}
      </fieldset>
      <div class="qo-app__now"><span data-svc>${esc(first.name)}</span><b data-now>${first.now}</b><span>Now serving</span></div>
      <p class="qo-app__wait"><span>Waiting</span><span class="qo-wait" data-wait>${first.wait.map(t => `<i>${t}</i>`).join('')}</span></p>
      <div class="qo-app__acts">
        <button class="btn btn--primary" type="button" data-call disabled>Call next token</button>
        <button class="btn btn--secondary" type="button" data-forward disabled>Forward to Counter 2</button>
      </div>
    </div>
  </div>
  <div class="qo-step qo-step--tv" role="group" aria-labelledby="qo-d">
    <h3 class="qo-step__t" id="qo-d">${num(3)}Display shows the call</h3>
    ${tv(0, '')}
    <div class="qo-say"><p role="status" data-say>Token ${first.now}, please go to Counter 1.</p>
      <button class="qo-voice" type="button" data-voice aria-pressed="false" hidden>${icon('volume-2')}<span>Voice call</span></button></div>
  </div>
</div>`);
}

function parts(img) {
  return section({ id: 'parts', cls: 'qo-parts' }, `${head('parts', 'Kiosks, calling and displays.', 'Pick the parts your counters need.')}
<div class="qo-bento">
  ${PARTS.map(p => `<article class="qo-tile qo-tile--${p.id}">
    <div class="qo-tile__pic">${p.pics.map(id => DEVICES[id] ? device(id) : img(id)).join('')}</div>
    <div class="qo-tile__txt"><h3>${esc(p.t)}</h3><p>${esc(p.x)}</p>${p.channels ? `<ul class="qo-chan">${CHANNELS.map(([ic, t]) => `<li>${icon(ic)}${esc(t)}</li>`).join('')}</ul>` : ''}</div>
  </article>`).join('\n  ')}
</div>
<p class="qo-more"><a class="link" href="${DETAIL}">See every component and model</a></p>`);
}

function reports(img) {
  return `<section class="section ground-inverse band qo-rep" id="reports" aria-labelledby="reports-h"><div class="wrap">
<div class="grid qo-rep__in">
  <div class="span-5 qo-rep__txt">${head('reports', 'Queue reports for every branch.', 'On one dashboard.')}
    ${checks(REPORTS)}
    <p class="qo-rep__note">Branch reporting and HMIS and API integration come with Pro and Enterprise.</p>
    <a class="link" href="/platform/#build">See integrations and APIs</a>
  </div>
  <div class="span-7 qo-rep__pic">${img('qms-ent-cut')}</div>
</div></div></section>`;
}

function tiers(img) {
  const rows = TIER_ROWS.map(k => { const r = P.compare.rows.find(([f]) => f === k); if (!r) throw new Error(`QMS comparison row not found: ${k}`); return r; });
  return section({ id: 'tiers', cls: 'qo-tiers-sec' }, `${head('tiers', 'Basic, Pro and Enterprise.', 'From a single counter to many branches.')}
<ul class="qo-tiers" style="--rows: ${rows.length}">
  ${P.range.map((m, i) => `<li class="qo-tier">
    <div class="qo-tier__pic">${img(m.img, { alt: '' })}</div>
    <div class="qo-tier__head"><h3>${esc(m.short)}</h3><p>${esc(m.kind)}</p></div>
    <dl>${rows.map(([f, v]) => `<div><dt>${esc(f)}</dt><dd>${esc(v[i])}</dd></div>`).join('')}</dl>
    <a class="btn btn--secondary" href="${DETAIL}#${m.id}">See Sygnet ${esc(m.short)}</a>
  </li>`).join('\n  ')}
</ul>`);
}

const fits = () => section({ id: 'fits', cls: 'qo-fits' }, `<div class="grid">
  <div class="span-5">${head('fits', 'Where it fits.', 'Any place with a waiting area and a counter.')}</div>
  <ul class="span-7 qo-fit">${FITS.map(([ic, t]) => `<li>${icon(ic)}<span>${esc(t)}</span></li>`).join('')}</ul>
</div>`);

const questions = () => section({ id: 'questions', cls: 'qo-faq-sec' }, `<div class="grid">
  <div class="span-5">${head('questions', 'Questions about the system.')}</div>
  <div class="span-7 qo-faq">${FAQ.map(([q, a], i) => `<details${i ? '' : ' open'}><summary><span>${esc(q)}</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v12M2 8h12"/></svg></summary><p>${esc(a)}</p></details>`).join('\n  ')}</div>
</div>`);

// img: pages.mjs bellImg, the catalogue picture helper
export function queuePage(img) {
  const body = [hero(img), demo(), parts(img), reports(img), tiers(img), fits(), questions()].join('\n');
  const html = page({ path: QUEUE_PATH, nav: 'products', productSlug: P.slug, body,
    title: 'Queue management system for hospitals, banks and offices: Sygnet QMS',
    desc: 'Sygnet queue management: token kiosks, WhatsApp, SMS and QR tokens, calling apps, waiting area and counter displays, and branch reports. Hardware, on-premises or cloud.',
    close: { h2: 'See Sygnet QMS on your counters', line: 'Tell us how your visitors wait today and we will walk you through the three tiers.', label: 'Request a demo', href: DEMO } });
  return html.replace('</head>', '<link rel="stylesheet" href="/assets/queue/queue.css">\n<script src="/assets/queue/queue.js" defer></script>\n</head>')
    .replace('<main id="top">', '<main id="top" class="qo">');
}
