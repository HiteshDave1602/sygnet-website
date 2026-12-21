// The Queue Management page as ONE self-contained HTML file with a glass ("glassmorphism") theme, to send to someone.
//   node tools/make-glass.mjs      ->  share/queue-management-glass.html
// Reads the built page (site/products/queue-management-system/index.html) and its styles, scripts, fonts and pictures, and
// writes one file that opens with a double-click (file://) and makes no network request. Nothing in site/ or build/ is
// written. The page's content, order, pictures and behaviour are the website's; only a glass layer of CSS is added after
// the page's own styles (GLASS below). Links to other pages of the site go to the live site (LIVE).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const LIVE = 'https://sygnet-website.vercel.app';   // the live site: every link to another page of the site goes here

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), SITE = join(ROOT, 'site');
const PAGE = '/products/queue-management-system/';
const OUT = join(ROOT, 'share', 'queue-management-glass.html');
const TITLE = 'Sygnet Queue Management System';

const MIME = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.js': 'text/javascript' };
const file = p => join(SITE, decodeURIComponent(p.split(/[?#]/)[0]));
const text = p => readFileSync(file(p), 'utf8');
const uri = (p, body) => {
  if (!body && !existsSync(file(p))) throw new Error(`missing file: ${p}`);
  return `data:${MIME[extname(p.split(/[?#]/)[0])]};base64,${(body != null ? Buffer.from(body) : readFileSync(file(p))).toString('base64')}`;
};
const safeJs = js => js.replace(/<\/script/gi, '<\\/script');
// a style sheet: every url(/...) goes inside; a font face whose files are not on the site (Nulshock: the live site answers
// 404 for them and falls back to Jost) is left out, so the browser never asks for them
const inlineCss = css => css
  .replace(/@font-face\s*{[^}]*}/g, f => { const m = f.match(/url\("?(\/[^")]+)/); return m && !existsSync(file(m[1])) ? '' : f; })
  .replace(/url\(\s*(["']?)(\/[^"')]+)\1\s*\)/g, (_, q, u) => `url("${uri(u)}")`);
const safeCss = css => css.replace(/<\/style/gi, '<\\/style');

let html = text(`${PAGE}index.html`);

// ------------------------------------------------------------------ head
html = html
  .replace(/<title>[^<]*<\/title>/, `<title>${TITLE}</title>`)
  .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex, nofollow">')
  .replace(/<link rel="preload"[^>]*>\n?/g, '');   // the font is inside the file
if (!html.includes('content="noindex, nofollow"')) throw new Error('robots meta not set');

// style sheets, in place and in order
html = html.replace(/<link rel="stylesheet" href="(\/[^"]+)">/g, (_, p) => `<style data-origin="${p}">\n${safeCss(inlineCss(text(p)))}\n</style>`);
// the glass layer, after every style of the page
const lastStyle = html.lastIndexOf('</style>', html.indexOf('</head>'));
html = html.slice(0, lastStyle + 8) + `\n<style id="glass-theme">\n${safeCss(inlineCss(GLASS()))}\n</style>` + html.slice(lastStyle + 8);

// ------------------------------------------------------------------ scripts
// Module scripts cannot load from file://, so each goes inline. The kit's shared module (ui.js) is imported by two of them:
// it goes into an import map once under a plain name, so both get the same instance. ui.js finds its fragments next to
// itself; inside a data: URL that base is the page's folder instead (this page loads no fragment).
const UI = 'sygnet-ui';
const shared = js => js.replace(/from\s+'\.\.\/ui\/ui\.js'/g, `from '${UI}'`).replace(/import\(new URL\('ui\/ui\.js', HERE\)\.href\)/g, `import('${UI}')`);
const uiJs = text('/assets/ui/ui.js');
if (!uiJs.includes("new URL('./', import.meta.url)")) throw new Error('ui.js base not found');
const importMap = `<script type="importmap">${JSON.stringify({ imports: { [UI]: uri('/assets/ui/ui.js', uiJs.replace("new URL('./', import.meta.url)", "new URL('./', document.baseURI)")) } })}</script>`;
html = html.replace('<meta charset="utf-8">', m => `${m}\n${importMap}`);

// A deferred classic script runs after parsing, before the modules: it moves to the end of the body, just before them
let deferred = '';
html = html.replace(/<script([^>]*?) src="(\/[^"]+)"([^>]*)><\/script>\n?/g, (_, a, p, b) => {
  const js = safeJs(shared(text(p)));
  if (/\bdefer\b/.test(a + b)) { deferred += `<script data-origin="${p}">\n${js}\n</script>\n`; return ''; }
  return `<script${a}${b} data-origin="${p}">\n${js}\n</script>\n`;
});
const firstModule = html.indexOf('<script type="module"');
if (firstModule < 0) throw new Error('module scripts not found');
html = html.slice(0, firstModule) + deferred + html.slice(firstModule);

// ------------------------------------------------------------------ pictures, icons
html = html.replace(/(src|href)="(\/[^"]+\.(?:webp|png|jpg|svg))"/g, (_, k, p) => `${k}="${uri(p)}"`);
html = html.replace(/ loading="lazy"/g, '');   // already in the file: show them at once

// ------------------------------------------------------------------ the brochure form never sends anything
// (the page's own script then shows its usual thank-you line instead of posting or downloading)
html = html.replace(/(<form class="form--card bform"[^>]*?) data-endpoint="[^"]*"/, '$1 data-endpoint=""').replace(/(<form class="form--card bform"[^>]*?) data-file="[^"]*"/, '$1 data-file=""');
if (!/<form class="form--card bform"[^>]*data-endpoint=""[^>]*data-file=""/.test(html)) throw new Error('brochure form not neutralised');

// ------------------------------------------------------------------ links to the rest of the site -> the live site
html = html.replace(/(<a\b[^>]*?\shref=")(\/[^"]*)"/g, (_, a, h) => `${a}${LIVE}${h}"`);

// ------------------------------------------------------------------ checks
const left = html.match(/(?:src|srcset|href|action)="\/[^"]*"|url\(\s*["']?\/[^)]*\)/g);
if (left) throw new Error(`still points at the server: ${left.slice(0, 5).join(', ')}`);
const ext = html.match(/(?:src|srcset)="https?:[^"]*"|url\(\s*["']?https?:[^)]*\)|@import/g);
if (ext) throw new Error(`external resource: ${ext.slice(0, 5).join(', ')}`);
if ((html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '').match(/<h1\b/g) || []).length !== 1) throw new Error('expected one h1');

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, html);
console.log(`${OUT}  ${(Buffer.byteLength(html) / 1048576).toFixed(2)} MB`);

// ================================================================== the glass layer (CSS only)
// Brand colours only: Indigo #293681 (41 54 129), Signal Blue #4675d7 (70 117 215) and the page's action blue #3a66c4
// (58 102 196), Sky #94cddd (148 205 221), Mist #f5ffff, Tint #e8f4f8 (232 244 248), white; deep Indigo #1e2762 is the ink.
function GLASS() { return String.raw`
/* ================================================================ GLASS THEME (share/queue-management-glass.html only)
   Added after the page's own styles. Layout, sizes, fonts and words are the page's; only grounds, surfaces, borders and
   shadows change. One fixed backdrop of brand-colour light; frosted panels over it. Blur sits only on the big surfaces
   (header, switcher, cards, panels, table, FAQ items, floating buttons), never on two nested elements: everything inside
   a frosted surface is a plain translucent fill. */
:root {
  --gl-blur: blur(20px) saturate(140%);
  --gl-fill: linear-gradient(160deg, rgba(255, 255, 255, .80) 0%, rgba(255, 255, 255, .66) 100%);
  --gl-fill-soft: linear-gradient(160deg, rgba(255, 255, 255, .62) 0%, rgba(255, 255, 255, .46) 100%);
  --gl-inner: rgba(255, 255, 255, .5);
  --gl-edge: rgba(255, 255, 255, .5);
  --gl-hair: rgba(41, 54, 129, .10);
  --gl-hi: inset 0 1px 0 rgba(255, 255, 255, .9);
  --gl-sh: var(--gl-hi), 0 0 0 1px var(--gl-hair), 0 1px 2px rgba(41, 54, 129, .06), 0 14px 30px -16px rgba(41, 54, 129, .30), 0 40px 80px -46px rgba(41, 54, 129, .40);
  --gl-sh-up: var(--gl-hi), 0 0 0 1px var(--gl-hair), 0 2px 4px rgba(41, 54, 129, .08), 0 20px 40px -18px rgba(41, 54, 129, .40), 0 50px 90px -46px rgba(41, 54, 129, .48);
  --gl-ink-fill: linear-gradient(160deg, rgba(41, 54, 129, .88) 0%, rgba(30, 39, 98, .92) 100%);
}
@media (max-width: 767px) { :root { --gl-blur: blur(16px) saturate(140%); } }

/* ---------------------------------------------------------------- the backdrop: Mist, soft mesh light, faint hexagons */
html { background: #eef8fb; }
html body { background: transparent; }
body::before, body::after { content: ""; position: fixed; pointer-events: none; }
/* the colour blobs: large, soft radial light, drifting very slowly */
body::before {
  inset: -18vmax; z-index: -2;
  background:
    radial-gradient(38vmax 32vmax at 18% 14%, rgba(148, 205, 221, .70), rgba(148, 205, 221, 0) 70%),
    radial-gradient(34vmax 30vmax at 86% 18%, rgba(70, 117, 215, .30), rgba(70, 117, 215, 0) 70%),
    radial-gradient(40vmax 34vmax at 72% 78%, rgba(41, 54, 129, .16), rgba(41, 54, 129, 0) 70%),
    radial-gradient(36vmax 30vmax at 12% 86%, rgba(148, 205, 221, .55), rgba(148, 205, 221, 0) 70%),
    radial-gradient(30vmax 26vmax at 50% 48%, rgba(245, 255, 255, .85), rgba(245, 255, 255, 0) 70%),
    linear-gradient(135deg, #f5ffff 0%, #e8f4f8 45%, #f5ffff 100%);
  animation: gl-drift 46s ease-in-out infinite alternate;
  will-change: transform;
}
/* the logo's hexagons, faint, over the light */
body::after {
  inset: 0; z-index: -1;
  background: url("/img/brand/hex-ink.svg") 0 0 / 36.4px 63px;
  opacity: .45;
  -webkit-mask-image: radial-gradient(120% 90% at 50% 30%, #000 0%, rgba(0, 0, 0, .35) 100%);
  mask-image: radial-gradient(120% 90% at 50% 30%, #000 0%, rgba(0, 0, 0, .35) 100%);
}
@keyframes gl-drift {
  0%   { transform: translate3d(0, 0, 0) rotate(0deg) scale(1); }
  50%  { transform: translate3d(4vmax, -3vmax, 0) rotate(6deg) scale(1.06); }
  100% { transform: translate3d(-3vmax, 2vmax, 0) rotate(-4deg) scale(1.03); }
}
/* the drift repaints every frosted panel above it: a phone keeps the light still */
@media (prefers-reduced-motion: reduce), (max-width: 767px) { body::before { animation: none; } }

/* ---------------------------------------------------------------- section grounds: the backdrop shows through */
main.qp-page > section.qp-hero.hero--brand {
  background:
    url("/img/brand/bg-mark-tint.svg") no-repeat left calc(-1 * min(22vw, 300px)) top calc(var(--nav) - 40px) / min(44vw, 620px) auto,
    url("/img/brand/bg-mark-tint.svg") no-repeat right calc(-1 * min(26vw, 380px)) bottom calc(-1 * min(18vw, 240px)) / min(56vw, 800px) auto,
    transparent;
}
@media (max-width: 639px) {
  main.qp-page > section.qp-hero.hero--brand { background: url("/img/brand/bg-mark-tint.svg") no-repeat right -38vw top 30% / 90vw auto, transparent; }
}
main.qp-page > section.qp-what, main.qp-page > section.qp-faq { background: linear-gradient(180deg, rgba(255, 255, 255, .34), rgba(255, 255, 255, .18)); }
main.qp-page > section.qp-tiers-sec, main.qp-page > section.qp-compare { background: linear-gradient(180deg, rgba(232, 244, 248, .55) 0%, rgba(232, 244, 248, .12) 100%); }
main.qp-page > section.pind { background: rgba(245, 255, 255, .30); }
/* the dark band: tinted Indigo glass (white text only here and in the footer) */
main.qp-page > section.qp-day {
  background:
    radial-gradient(ellipse 70% 55% at 78% 22%, rgba(70, 117, 215, .50), rgba(70, 117, 215, 0) 70%),
    radial-gradient(ellipse 50% 40% at 8% 95%, rgba(148, 205, 221, .14), rgba(148, 205, 221, 0) 70%),
    url("/img/brand/hex-light.svg") 0 0 / 36.4px 63px,
    linear-gradient(160deg, rgba(41, 54, 129, .95), rgba(30, 39, 98, .97));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .18), inset 0 -1px 0 rgba(255, 255, 255, .10);
}

/* ---------------------------------------------------------------- frosted surfaces (the only blurred elements) */
.nav,
.qp-page .qp-switch,
.qp-page .qp-facts li,
.qp-page .qp-step,
.qp-page .qp-day__card,
.qp-page .qp-mcard,
.qp-page .qp-model,
.qp-page .qp-faq__list details,
.qp-page .qp-cmpwrap,
.bdlg .bform {
  -webkit-backdrop-filter: var(--gl-blur); backdrop-filter: var(--gl-blur);
}
.qp-page .qp-facts li,
.qp-page .qp-step,
.qp-page .qp-mcard,
.qp-page .qp-model,
.qp-page .qp-faq__list details {
  background: var(--gl-fill);
  border: 1px solid var(--gl-edge);
  box-shadow: var(--gl-sh);
}
.qp-page :is(.qp-step, .qp-mcard):hover, .qp-page .qp-mcard[aria-selected="true"], .qp-page .qp-faq__list details[open] { box-shadow: var(--gl-sh-up); }

/* header: a frosted bar */
.nav {
  background: linear-gradient(180deg, rgba(255, 255, 255, .78), rgba(255, 255, 255, .64));
  border-bottom: 1px solid rgba(255, 255, 255, .55);
  box-shadow: 0 1px 0 var(--gl-hair), 0 10px 30px -22px rgba(41, 54, 129, .45);
}
/* its menus sit inside the frosted bar: no second blur, a nearly solid fill */
.nav .nav__menu { background: rgba(255, 255, 255, .96); }
@media (max-width: 1023px) {
  .nav.is-open { background: rgba(255, 255, 255, .97); }
  .nav.is-open .nav__links, .nav.is-open .nav__actions { background: rgba(255, 255, 255, .97); }
}

/* the sticky model switcher: a glass strip with glass pills */
.qp-page .qp-switch {
  background: linear-gradient(180deg, rgba(255, 255, 255, .72), rgba(255, 255, 255, .58));
  border-bottom: 1px solid rgba(255, 255, 255, .55);
  box-shadow: 0 1px 0 var(--gl-hair), 0 12px 26px -18px rgba(41, 54, 129, .5);
}
.qp-page .qp-switch__a { background: rgba(255, 255, 255, .55); box-shadow: var(--gl-hi), 0 0 0 1px rgba(41, 54, 129, .12); }
.qp-page .qp-switch__a:hover { background: rgba(255, 255, 255, .85); }
.qp-page .qp-switch__a[aria-current="true"] {
  background: linear-gradient(135deg, rgba(58, 102, 196, .96), rgba(41, 54, 129, .96));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .35), 0 0 0 1px rgba(255, 255, 255, .4), 0 8px 20px -8px rgba(70, 117, 215, .75);
}

/* ---------------------------------------------------------------- hero */
.qp-page .qp-chip { background: rgba(255, 255, 255, .62); box-shadow: var(--gl-hi), 0 0 0 1px rgba(41, 54, 129, .12); border-color: rgba(255, 255, 255, .6); }
/* the three quick facts become small glass stat cards (the hairline above them gives way to the cards' own edges) */
.qp-page .qp-facts { display: grid; gap: 8px; border-top: 0; }
.qp-page .qp-facts li { padding: 12px 14px; border: 1px solid rgba(255, 255, 255, .6); }
@media (min-width: 520px) { .qp-page .qp-facts { gap: 12px; } .qp-page .qp-facts li { padding: 14px 16px; } }
@media (max-width: 767px) { .qp-page .qp-facts li { padding-right: var(--qp-fab-room); } }
/* the product pictures stand on round glass stages */
.qp-page .qp-bub__pic {
  background: radial-gradient(circle at 38% 30%, rgba(255, 255, 255, .92) 0 40%, rgba(232, 244, 248, .62) 100%);
  box-shadow: 0 0 0 6px rgba(255, 255, 255, .55), inset 0 0 0 1px rgba(255, 255, 255, .9), inset 0 2px 0 rgba(255, 255, 255, .95), 0 0 0 7px rgba(41, 54, 129, .08), 0 24px 48px -24px rgba(41, 54, 129, .5);
}
.qp-page .qp-bub:hover .qp-bub__pic { box-shadow: 0 0 0 6px rgba(255, 255, 255, .7), inset 0 0 0 2px var(--brand-sky), 0 0 0 7px rgba(41, 54, 129, .1), 0 28px 52px -22px rgba(41, 54, 129, .55); }
@media (max-width: 767px) {
  .qp-page .qp-bub__pic { box-shadow: 0 0 0 4px rgba(255, 255, 255, .55), inset 0 0 0 1px rgba(255, 255, 255, .9), 0 0 0 5px rgba(41, 54, 129, .08), 0 18px 36px -20px rgba(41, 54, 129, .5); }
}
.qp-page .qp-bub__pill { background: rgba(255, 255, 255, .9); box-shadow: var(--gl-hi), 0 0 0 1px rgba(41, 54, 129, .10), 0 8px 20px -12px rgba(41, 54, 129, .45); }

/* ---------------------------------------------------------------- drawings sit on glass stages inside their cards */
.qp-page :is(.qp-fig, .qp-mcard__art) {
  background:
    radial-gradient(ellipse 60% 50% at 50% 42%, rgba(255, 255, 255, .75), rgba(255, 255, 255, 0) 70%),
    url("/img/brand/hex-ink.svg") center / 24.25px 42px,
    linear-gradient(180deg, rgba(232, 244, 248, .70) 0%, rgba(255, 255, 255, .45) 88%);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .7), inset 0 1px 0 rgba(255, 255, 255, .95);
}
.qp-page .qp-get__pic .qp-fig { background: none; box-shadow: none; }
.qp-page .qp-get__pic, .qp-page .qp-get.is-pin .qp-get__pin::before {
  background:
    radial-gradient(ellipse 70% 60% at 60% 45%, color-mix(in oklab, var(--tier) 22%, transparent), transparent 70%),
    url("/img/brand/hex-ink.svg") center / 24.25px 42px,
    linear-gradient(180deg, rgba(232, 244, 248, .66), rgba(255, 255, 255, .42));
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .75), inset 0 0 0 2px rgba(41, 54, 129, .06);
}
.qp-page .qp-get.is-pin .qp-get__pic { background: none; box-shadow: none; }

/* ---------------------------------------------------------------- A day at the counter (on the Indigo glass band) */
.qp-page .qp-day__card--no {
  background: linear-gradient(160deg, rgba(255, 255, 255, .12), rgba(255, 255, 255, .05));
  border: 1px solid rgba(255, 255, 255, .28);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .25), 0 20px 40px -24px rgba(0, 0, 0, .45);
}
.qp-page .qp-day__card--yes {
  background: linear-gradient(160deg, rgba(255, 255, 255, .92), rgba(255, 255, 255, .84));
  border: 1px solid rgba(255, 255, 255, .7);
  box-shadow: inset 0 1px 0 #ffffff, 0 0 0 4px rgba(148, 205, 221, .28), 0 0 56px -6px rgba(70, 117, 215, .85), 0 30px 60px -30px rgba(0, 0, 0, .5);
}

/* the band's eyebrow: Sky lifted with Mist, so it clears 4.5:1 over the hexagon lines too */
main.qp-page .qp-day .qp-head h2 .muted { color: color-mix(in oklab, var(--brand-sky) 60%, var(--brand-mist)); }
/* the "without" drawing stays muted, but its tag keeps full strength: the drawing and its stage are faded, not the frame
   (the page fades the whole frame, tag included, to 55%) */
.qp-page .qp-day__card--no .qp-fig {
  opacity: 1;
  background:
    radial-gradient(ellipse 60% 50% at 50% 42%, rgba(255, 255, 255, .40), rgba(255, 255, 255, 0) 70%),
    linear-gradient(180deg, rgba(232, 244, 248, .40) 0%, rgba(255, 255, 255, .26) 88%);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .35);
}
.qp-page .qp-day__card--no .qp-fig > :not(.qp-tag) { opacity: .55; }

/* ---------------------------------------------------------------- Pick your version: model cards */
.qp-page .qp-mcard { border-color: rgba(255, 255, 255, .6); }
.qp-page .qp-mcard__fit > span:not(.qp-mcard__fitl) { background: rgba(255, 255, 255, .62); box-shadow: inset 0 0 0 1px rgba(41, 54, 129, .12); }

/* ---------------------------------------------------------------- one model's detail panel; everything inside is unblurred */
.qp-page .qp-model { border-color: rgba(255, 255, 255, .6); }
.qp-page .qp-model__head {
  background:
    url("/img/brand/hex-ink.svg") right top / 24.25px 42px,
    radial-gradient(ellipse 60% 80% at 85% 20%, color-mix(in oklab, var(--tier) 22%, transparent), transparent 70%),
    linear-gradient(180deg, rgba(232, 244, 248, .55), rgba(255, 255, 255, .15));
  box-shadow: inset 0 -1px 0 rgba(255, 255, 255, .7);
}
.qp-page .qp-model__art { background: rgba(255, 255, 255, .55); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .8), inset 0 1px 0 #ffffff, 0 0 0 1px var(--gl-hair), 0 16px 32px -20px rgba(41, 54, 129, .45); }
.qp-page .qp-slabs li {
  background: linear-gradient(160deg, rgba(255, 255, 255, .78), rgba(232, 244, 248, .55));
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .8), inset 0 1px 0 #ffffff, 0 0 0 1px var(--gl-hair), 0 10px 22px -14px rgba(41, 54, 129, .4);
}
.qp-page .qp-spec {
  background: linear-gradient(160deg, rgba(255, 255, 255, .70), rgba(255, 255, 255, .52));
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .85), inset 0 1px 0 #ffffff, 0 0 0 1px var(--gl-hair), 0 10px 24px -16px rgba(41, 54, 129, .4);
}
.qp-page .qp-kv :is(th, td) { background: transparent; }
.qp-page .qp-wide thead th { background: rgba(232, 244, 248, .8); }
.qp-page .qp-wide tbody tr:nth-child(even) > * { background: rgba(232, 244, 248, .45); }
.qp-page .qp-path__dot { box-shadow: 0 0 0 4px rgba(255, 255, 255, .85), 0 0 0 6px var(--tier, var(--brand-sky)), 0 0 0 7px rgba(255, 255, 255, .6), var(--qp-sh-2); }
.qp-page .qp-get__arrow, .qp-page .qp-pm { background: rgba(255, 255, 255, .62); box-shadow: inset 0 1px 0 #ffffff, inset 0 0 0 1px rgba(41, 54, 129, .14); }
.qp-page .qp-get__arrow:hover, .qp-page details[open] > summary .qp-pm, .qp-page :is(.qp-spec, .qp-faq__list) summary:hover .qp-pm { background: rgba(255, 255, 255, .95); }
.qp-page .qp-get__arrow[aria-disabled="true"] { background: rgba(255, 255, 255, .4); }
/* readability: the "Show all" link and the H1's light end in the page's deeper action blue (Signal Blue gives 4.1 to 4.4:1 here) */
.qp-page .qp-get__more { color: #3a66c4; }
.qp-page .qp-hero h1 { background-image: linear-gradient(90deg, var(--brand-indigo) 0%, #3a66c4 100%); }
.qp-page .qp-tag { background: rgba(255, 255, 255, .88); box-shadow: inset 0 1px 0 #ffffff, 0 0 0 1px rgba(41, 54, 129, .10); }

/* ---------------------------------------------------------------- FAQ */
.qp-page .qp-faq__list details { border-color: rgba(255, 255, 255, .6); }

/* ---------------------------------------------------------------- comparison table: one glass panel, translucent rows */
.qp-page .qp-cmpwrap {
  background: linear-gradient(160deg, rgba(255, 255, 255, .62), rgba(255, 255, 255, .48));
  box-shadow: var(--gl-sh);
}
.qp-page .qp-cmp tbody tr > * { background: rgba(255, 255, 255, .42); }
.qp-page .qp-cmp tbody tr:nth-child(even) > * { background: rgba(232, 244, 248, .55); }
.qp-page .qp-cmp tbody tr > td.is-current { background: color-mix(in oklab, var(--tier) 10%, rgba(255, 255, 255, .6)); }
.qp-page .qp-cmp tbody tr:nth-child(even) > td.is-current { background: color-mix(in oklab, var(--tier) 16%, rgba(255, 255, 255, .6)); }
.qp-page .qp-cmp thead th[data-qp-col] { background: color-mix(in oklab, var(--tier) 16%, rgba(255, 255, 255, .72)); }
/* the first column stays put while the rest scrolls under it: nearly solid so nothing shows through */
.qp-page .qp-cmp thead th:first-child { background: rgba(255, 255, 255, .95); }
.qp-page .qp-cmp tbody th:first-child { background: rgba(250, 254, 255, .97); }
.qp-page .qp-cmp tbody tr:nth-child(even) > th:first-child { background: rgba(239, 248, 251, .98); }
.qp-page .qp-cmpwrap::after { background: linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, .92) 85%); }
.qp-page .qp-yes { background: rgba(255, 255, 255, .75); box-shadow: inset 0 0 0 1px rgba(41, 54, 129, .16); }

/* ---------------------------------------------------------------- buttons */
/* primary: glass tinted Signal Blue to Indigo, with a glow */
.btn--primary, .qp-page .btn--primary, main.qp-page ~ footer.closing .closing__cta .btn--primary {
  background: linear-gradient(135deg, rgba(58, 102, 196, .95) 0%, rgba(41, 54, 129, .95) 100%);
  color: #ffffff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .35), inset 0 0 0 1px rgba(255, 255, 255, .22), 0 0 0 1px rgba(41, 54, 129, .2), 0 10px 26px -10px rgba(70, 117, 215, .8);
}
.btn--primary:hover, .qp-page .btn--primary:hover, html:not([data-motion="off"]) main.qp-page ~ footer.closing .closing__cta .btn--primary:hover {
  background: linear-gradient(135deg, rgba(41, 54, 129, .96) 0%, rgba(58, 102, 196, .96) 100%);
  color: #ffffff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .4), inset 0 0 0 1px rgba(255, 255, 255, .3), 0 0 0 1px rgba(41, 54, 129, .2), 0 16px 34px -12px rgba(70, 117, 215, .95);
}
main.qp-page ~ footer.closing .closing__cta .btn--primary { box-shadow: inset 0 1px 0 rgba(255, 255, 255, .4), inset 0 0 0 1px rgba(255, 255, 255, .45), 0 0 0 1px rgba(148, 205, 221, .35), 0 12px 30px -10px rgba(70, 117, 215, .95); }
/* secondary: clear glass with a light border */
.btn--secondary, .qp-page .btn--secondary, .qp-page .qp-hero .btn-row > .btn--secondary {
  background: linear-gradient(160deg, rgba(255, 255, 255, .78), rgba(255, 255, 255, .58));
  color: var(--brand-indigo);
  box-shadow: inset 0 1px 0 #ffffff, inset 0 0 0 1px rgba(255, 255, 255, .7), 0 0 0 1px rgba(41, 54, 129, .14), 0 8px 20px -12px rgba(41, 54, 129, .45);
}
.btn--secondary:hover, .qp-page .btn--secondary:hover { background: rgba(255, 255, 255, .92); }
@media (prefers-reduced-motion: no-preference) {
  .btn { transition: transform .18s cubic-bezier(.2, .7, .2, 1), box-shadow .18s, background-color .18s; }
  .btn:hover { transform: translateY(-2px); }
  .btn:active { transform: translateY(0) scale(.98); transition-duration: .06s; }
}
.btn:active { box-shadow: inset 0 1px 0 rgba(255, 255, 255, .3), 0 0 0 1px rgba(41, 54, 129, .2), 0 3px 8px -4px rgba(41, 54, 129, .55); }
/* the selected model card's "View full details" */
.qp-page .qp-mcard[aria-selected="true"] .qp-mcard__btn { background: linear-gradient(135deg, rgba(41, 54, 129, .95), rgba(58, 102, 196, .95)); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .3), 0 8px 20px -10px rgba(70, 117, 215, .8); }
.qp-page .qp-mcard:not([aria-selected="true"]) .qp-mcard__btn { background: rgba(255, 255, 255, .7); box-shadow: inset 0 1px 0 #ffffff, inset 0 0 0 1px rgba(41, 54, 129, .14); }

/* ---------------------------------------------------------------- industries chips */
.pind .chip { background: rgba(255, 255, 255, .62); border-color: rgba(255, 255, 255, .7); box-shadow: inset 0 1px 0 #ffffff, 0 0 0 1px rgba(41, 54, 129, .12), 0 6px 14px -10px rgba(41, 54, 129, .4); }

/* ---------------------------------------------------------------- closing band and footer: tinted Indigo glass */
main.qp-page ~ footer.closing { background: linear-gradient(180deg, rgba(41, 54, 129, .93), rgba(30, 39, 98, .96)); }

/* ---------------------------------------------------------------- floating buttons: glass circles */
.fab {
  border-radius: 50%; corner-shape: round; clip-path: none;
  border: 1px solid rgba(255, 255, 255, .55);
  background: linear-gradient(160deg, rgba(58, 102, 196, .88), rgba(41, 54, 129, .92));
  -webkit-backdrop-filter: blur(16px) saturate(140%); backdrop-filter: blur(16px) saturate(140%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .4), 0 0 0 1px rgba(41, 54, 129, .15), 0 10px 24px -8px rgba(41, 54, 129, .6), 0 0 22px -6px rgba(70, 117, 215, .6);
}
.br-float, .wa-float { background: linear-gradient(160deg, rgba(58, 102, 196, .88), rgba(41, 54, 129, .92)); }
.br-float:hover, .wa-float:hover, .br-float:focus-visible, .wa-float:focus-visible { background: linear-gradient(160deg, rgba(41, 54, 129, .95), rgba(58, 102, 196, .95)); }
.fab:focus-visible { outline: 2px solid var(--brand-indigo); outline-offset: 3px; }

/* ---------------------------------------------------------------- brochure dialog */
.bdlg::backdrop { background: rgba(41, 54, 129, .45); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
.bdlg .bform {
  background: linear-gradient(160deg, rgba(255, 255, 255, .92), rgba(255, 255, 255, .84));
  border: 1px solid rgba(255, 255, 255, .7);
  box-shadow: var(--gl-sh-up);
}

/* ---------------------------------------------------------------- fallbacks */
/* no backdrop blur: the same surfaces, nearly solid */
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .qp-page .qp-facts li, .qp-page .qp-step, .qp-page .qp-mcard, .qp-page .qp-model, .qp-page .qp-faq__list details, .qp-page .qp-cmpwrap { background: rgba(255, 255, 255, .94); }
  .nav, .qp-page .qp-switch { background: rgba(255, 255, 255, .96); }
  .qp-page .qp-day__card--yes, .bdlg .bform { background: #ffffff; }
  .fab { background: var(--brand-indigo); }
}
/* the reader asks for less transparency: solid surfaces, no blur, no drifting light */
@media (prefers-reduced-transparency: reduce) {
  .nav, .qp-page .qp-switch, .qp-page .qp-facts li, .qp-page .qp-step, .qp-page .qp-day__card, .qp-page .qp-mcard, .qp-page .qp-model,
  .qp-page .qp-faq__list details, .qp-page .qp-cmpwrap, .bdlg .bform, .fab, .bdlg::backdrop { -webkit-backdrop-filter: none; backdrop-filter: none; }
  .qp-page .qp-facts li, .qp-page .qp-step, .qp-page .qp-mcard, .qp-page .qp-model, .qp-page .qp-faq__list details, .qp-page .qp-cmpwrap,
  .qp-page .qp-day__card--yes, .bdlg .bform { background: #ffffff; }
  .nav, .qp-page .qp-switch { background: #ffffff; }
  .qp-page .qp-day__card--no { background: rgba(255, 255, 255, .08); }
  main.qp-page > section.qp-day { background: url("/img/brand/hex-light.svg") 0 0 / 36.4px 63px, var(--brand-indigo); }
  main.qp-page ~ footer.closing { background: var(--brand-indigo); }
  .fab { background: var(--brand-indigo); }
  body::before { animation: none; }
}
@media print { body::before, body::after { display: none; } }
`; }
