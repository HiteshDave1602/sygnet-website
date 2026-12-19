// One page of the built site as a single HTML file to send to someone: styles, fonts, pictures and scripts inside it, so it
// opens with a double-click, with no server and no other files. Run after build.mjs, from the project folder:
//   node build/tools/standalone.mjs products/queue-management      ->  share/queue-management.html
//   node build/tools/standalone.mjs products/queue-management-2    ->  share/queue-management-2.html
// The other pages are not in the file: "Request a demo" goes to the page's own contact band, and any other link to the
// site shows a short note instead of a browser error. share/ is outside site/, so it is never deployed.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), SITE = join(ROOT, 'site');
const page = (process.argv[2] || '').replace(/^\/|\/$/g, '');
if (!page || !existsSync(join(SITE, page, 'index.html'))) { console.error(`No built page at site/${page}. Usage: node build/tools/standalone.mjs products/queue-management`); process.exit(1); }

const MIME = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.js': 'text/javascript' };
const text = p => readFileSync(join(SITE, p), 'utf8');
const uri = (p, body) => `data:${MIME[extname(p)]};base64,${(body ? Buffer.from(body) : readFileSync(join(SITE, p))).toString('base64')}`;
const safe = js => js.replace(/<\/script/gi, '<\\/script');
// a font face whose file is not on the site yet (Nulshock) is dropped; every other url(/...) goes inside
const css = p => text(p).replace(/@font-face\s*{[^}]*}/g, f => { const m = f.match(/url\("?(\/[^")]+)/); return m && !existsSync(join(SITE, m[1])) ? '' : f; })
  .replace(/url\("?(\/[^")]+)"?\)/g, (_, u) => `url("${uri(u)}")`);

// The Queue Management file also carries the three models with all their details. They are cut from the built detail page
// (/products/queue-management-system/: tier viewer, comparison, details dialog and their script), so they always match the
// website. They take the place of the overview's three short cards, and the links that led to that page now land on them.
// Left out of the file (client's version, 2026-12-15; the website page keeps them): the queue demo with its script,
// the parts tiles and the reports band. The tier viewer then follows the hero directly, as on the detail page, so its own cards
// stand in for the hero's and it needs no heading.
const LEFT_OUT = ['try', 'parts', 'reports'];
function withModels(html) {
  for (const id of LEFT_OUT) {
    const re = new RegExp(`<section class="[^"]*" id="${id}"[\\s\\S]*?</section>\\n?`);
    if (!re.test(html)) throw new Error(`section not found: ${id}`);
    html = html.replace(re, '');
  }
  const cards = /\s*<nav class="[^"]*qo-hero__tiers"[\s\S]*?<\/nav>/;
  if (!cards.test(html)) throw new Error('hero tier cards not found');
  html = html.replace(cards, '').replace(/<script src="\/assets\/queue\/queue\.js"[^>]*><\/script>\n?/, '');
  const DETAIL = '/products/queue-management-system/', src = text(`${DETAIL}index.html`);
  const cut = (s, from, to) => { const a = s.indexOf(from), b = s.indexOf(to, a); if (a < 0 || b < 0) throw new Error(`not found: ${a < 0 ? from : to}`); return [a, b]; };
  const [a, b] = cut(src, '<section class="section bv-sec" id="tiers"', '<section class="section pind"');
  const [c, d] = cut(html, '<section class="section qo-tiers-sec" id="tiers"', '<section class="section qo-fits"');
  const models = src.slice(a, b).replace(/<section class="[^"]*" id="faq"[\s\S]*?<\/section>\n?/, '');   // the overview has its own questions
  const css = src.match(/<link rel="stylesheet" href="\/assets\/qms\/[^>]+>/)[0], js = src.match(/<script src="\/assets\/qms\/[^>]+><\/script>/)[0];
  return (html.slice(0, c) + models + html.slice(d)).replace('</head>', () => `${css}\n${js}\n</head>`)
    .replace('<main id="top" class="qo">', '<main id="top" class="qo qms-page">')
    .replaceAll(`href="${DETAIL}#`, 'href="#').replaceAll(`href="${DETAIL}"`, 'href="#tiers"');
}

let html = text(`${page}/index.html`), atEnd = '';
if (page === 'products/queue-management') html = withModels(html);
// the second layout carries its details in its own side sheet: only its links on to the tier page are left out
if (page === 'products/queue-management-2') html = html.replace(/\s*<a class="link hl-detail"[^>]*>[^<]*<\/a>/g, '');
html = html.replace(/<link rel="preload"[^>]*>\n?/g, '').replace(/<link rel="apple-touch-icon"[^>]*>\n?/g, '')
  .replace('content="index, follow"', 'content="noindex"')
  .replace(/<link rel="stylesheet" href="(\/[^"]+)">/g, (_, p) => `<style>\n${css(p)}\n</style>`);

// scripts: modules stay where they are; a deferred script moves to the end of the body. The kit's shared module (ui.js) is
// imported by two of them, so it goes into an import map once, under a plain name
const UI = 'sygnet-ui';
const shared = js => js.replace(/from\s+'\.\.\/ui\/ui\.js'/g, `from '${UI}'`).replace(/import\(new URL\('ui\/ui\.js', HERE\)\.href\)/g, `import('${UI}')`);
html = html.replace(/<script([^>]*?) src="(\/[^"]+)"([^>]*)><\/script>/g, (_, a, p, b) => {
  const js = safe(shared(text(p)));
  if (/\bdefer\b/.test(a + b)) { atEnd += `<script>\n${js}\n</script>\n`; return ''; }
  return `<script${a}>\n${js}\n</script>`;
});
html = html.replace('</title>', () => `</title>\n<script type="importmap">${JSON.stringify({ imports: { [UI]: uri('/assets/ui/ui.js', text('/assets/ui/ui.js').replace("new URL('./', import.meta.url)", "new URL('./', document.baseURI)")) } })}</script>`);

// pictures and the icon
html = html.replace(/(src|srcset|href)="(\/[^"]+\.(?:webp|png|jpg|svg))"/g, (_, k, p) => `${k}="${uri(p)}"${k === 'src' ? ` data-file="${basename(p)}"` : ''}`)
  .replace(/img\[src\$=/g, 'img[data-file$=');   // rules that find a picture by its file name

html = html.replace(/ loading="lazy"/g, '').replace(/ decoding="async"/g, '');   // they are already in the file: show them at once

// links to the rest of the site
html = html.replace(/<a([^>]*?) href="(\/[^"]*)"/g, (_, a, h) => h.startsWith('/contact/') ? `<a${a} href="#close-h"`
  : h === `/${page}/` ? `<a${a} href="#top"` : `<a${a} href="#" data-off`);
atEnd += `<div class="off-note" role="status"></div>
<style>.off-note{position:fixed;left:50%;bottom:24px;z-index:200;max-width:calc(100vw - 32px);padding:14px 20px;border-radius:8px;background:#1e2762;color:#fff;font:500 16px/1.4 var(--font-text);text-align:center;transform:translate(-50%,16px);opacity:0;visibility:hidden;transition:opacity .18s,transform .18s,visibility 0s .18s}.off-note.is-on{opacity:1;visibility:visible;transform:translate(-50%,0);transition:opacity .18s,transform .18s}</style>
<script>(function(){var n=document.querySelector('.off-note'),t;document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-off]');if(!a)return;e.preventDefault();n.textContent='This link opens another page of the website. It is not included in this preview.';n.classList.add('is-on');clearTimeout(t);t=setTimeout(function(){n.classList.remove('is-on')},3200)})})()</script>\n`;
html = html.replace(/<\/body>(?![\s\S]*<\/body>)/, () => `${atEnd}</body>`);

const left = html.match(/(?:src|srcset|href)="\/[^"]*"|url\("?\/[^)]*\)/g);
if (left) throw new Error(`still points at the server: ${left.slice(0, 5).join(', ')}`);
const out = join(ROOT, 'share', `${basename(page)}.html`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html);
console.log(`${out}  ${(Buffer.byteLength(html) / 1048576).toFixed(2)} MB`);
