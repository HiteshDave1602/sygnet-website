// Queue Management page (build/qms-page.mjs) only: the illustration kit. Every device on that page is drawn here in code,
// because the client has no product pictures. 2026-12-19 (sixth brief): redrawn as richer devices in the same family:
// layered gradients, a darker extruded edge for depth, an inner shadow on every screen, a glass highlight or reflection
// streak, screws and speaker grilles on the LED hardware, and a soft floor shadow under each object.
// Colours: ONLY values that already exist in the site's styles (brand tokens, and the neutral blacks and greys already in
// site.css / system.css / the old page), used as gradient stops or with opacity. The gradients are defined ONCE per page
// (DEFS below, ids "qpg-*", placed at the top of main by qms-page.mjs) and referenced by url(#...), so a drawing still has
// no ids of its own and can sit on the page any number of times.
// Drawn to the client's three documents (content/qms/QMS_Basic.docx, QMS_Pro.docx, QMS_Enterprise.docx):
//   dispenser   Basic token dispenser: 8 service buttons (2 x 4) and a thermal paper slot with a token coming out
//   callpad     Basic counter calling pad: 16 x 2 character LCD and a 4 x 4 keypad of 16 keys
//   wad4, wad1  Basic waiting area display: 4 rows of seven segment digits, and the 1-row large-digit model
//   cd          Basic counter display: 3 large seven segment digits
//   kiosk       Pro touchscreen kiosk, wall mounted, with a printer slot (generic: no screen size in the art)
//   laptop, phoneCall   Pro desktop and Android calling apps ("Call next")
//   tv          Pro and Enterprise digital waiting display: advert area left, "Now serving" list right
//   phoneToken, qrStand, phoneQr   token message on a phone and a QR code to join the queue
//   tabletKiosk, dashboard, cloud  Enterprise: tablet kiosk in a browser, reports dashboard (shapes only), branches on a cloud
//   counterTab, server, phoneSetup, wiring, served   supporting drawings for the cards and the steps
//   crowd, queue                   "A day at the counter": without and with a queue system
// Every token shown is an obviously generic sample (A101 to A106); every word inside a drawing was already on the page.
import { esc } from './ui.mjs';

export const C = {
  indigo: '#293681', ink: '#1e2762', blue: '#4675d7', action: '#3a66c4', sky: '#94cddd', tint: '#e8f4f8', mist: '#f5ffff',
  line: '#cde6ee', muted: '#3f4a78', white: '#ffffff', panel: '#121733', panelIn: '#0a0d1d', led: '#ff4a3d', ledOff: '#1f1019',
  // neutrals and shades already in the site's styles (hardware bodies, bezels, edges)
  black: '#000000', k1: '#111111', k2: '#1b1b1b', g6: '#595959', g5: '#6b6b6b', g3: '#a3a3a3', g2: '#cfd6e4', g1: '#e9eef6',
  g0: '#eef1f6', g00: '#f4f4f4', indigoHi: '#34439a', blueDeep: '#2a4ca6', skyHi: '#b9e0ea', lcd: '#bfe2e8', lcdHi: '#d9f0f3',
  dark: '#222c68', notch: '#3a4589', green: '#4cc38a', ledHi: '#ff6363', grille: '#4d5964', label: '#9aa5d6', ad: '#d3ebf2', bubble: '#cfe7f7',
};
const n = v => +(+v).toFixed(1);
const R = (x, y, w, h, rx, fill, more = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" fill="${fill}"${more}/>`;
const T = (x, y, size, s, fill = C.indigo, more = '') => `<text x="${n(x)}" y="${n(y)}" font-size="${size}" fill="${fill}"${more}>${esc(s)}</text>`;
const MID = ' text-anchor="middle"';
const BOLD = ' font-weight="600"';
const MONO = ' font-family="ui-monospace, Menlo, Consolas, monospace"';
const OUT = (w = 2.5, c = C.indigo) => ` stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
const EDGE = (w = 1.5) => OUT(w, C.g2);
const poly = (pts, fill, more = '') => `<polygon points="${pts.map(([x, y]) => `${n(x)},${n(y)}`).join(' ')}" fill="${fill}"${more}/>`;
const cutPts = (x, y, w, h, c) => [[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]];
const hexPts = (x, y, r) => [[0, -1], [.866, -.5], [.866, .5], [0, 1], [-.866, .5], [-.866, -.5]].map(([a, b]) => [x + a * r, y + b * r]);
const mark = (x, y, r, col = C.sky) => `${poly(hexPts(x, y, r), 'none', ` stroke="${col}" stroke-width="${n(r * .22)}"`)}${poly(hexPts(x, y, r * .45), col)}`;
const waves = (x, y, s = 1, col = C.blue) => `<path d="M${x} ${y - 7 * s}q${7 * s} ${7 * s} 0 ${14 * s}M${x + 8 * s} ${y - 13 * s}q${13 * s} ${13 * s} 0 ${26 * s}M${x + 16 * s} ${y - 19 * s}q${19 * s} ${19 * s} 0 ${38 * s}" fill="none" stroke="${col}" stroke-width="${n(2.6 * Math.max(s, .8))}" stroke-linecap="round"/>`;

// ---------------------------------------------------------------- shared gradients (defined once a page: DEFS)
const G = k => `url(#qpg-${k})`;
const stops = list => list.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`).join('');
const lin = (id, list, [x1, y1, x2, y2] = [0, 0, 0, 1]) => `<linearGradient id="qpg-${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`;
const rad = (id, list, more = '') => `<radialGradient id="qpg-${id}"${more}>${stops(list)}</radialGradient>`;
export const DEFS = `<svg class="qp-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>${[
  lin('bezel', [[0, C.k2], [.55, C.k1], [1, C.black]]),                        // glossy black LED bezel and screen frames
  lin('shell', [[0, C.white], [.55, C.g0], [1, C.g2]]),                        // white hardware body, lit from above
  lin('side', [[0, C.g2], [1, C.g3]]),                                         // the extruded edge under a body
  lin('indigo', [[0, C.indigoHi], [1, C.ink]]),
  lin('action', [[0, C.blue], [1, C.blueDeep]]),
  lin('sky', [[0, C.skyHi], [1, C.sky]]),
  lin('key', [[0, C.white], [1, C.tint]]),
  lin('screen', [[0, C.mist], [1, C.tint]]),
  lin('panel', [[0, C.panel], [1, C.panelIn]]),
  lin('led', [[0, C.ledHi], [1, C.led]]),
  lin('lcd', [[0, C.lcdHi], [1, C.lcd]]),
  lin('dark', [[0, C.dark], [1, C.panel]]),                                    // phone and tablet bodies
  lin('metal', [[0, C.g3], [.5, C.g00], [1, C.g5]], [0, 0, 1, 0]),             // stands and brackets
  lin('glass', [[0, C.white, .5], [.42, C.white, .08], [.43, C.white, 0], [1, C.white, 0]], [0, 0, 1, 1]),
  lin('inner', [[0, C.black, .3], [.22, C.black, 0]]),                          // inner shadow under a screen's top edge
  rad('floor', [[0, C.indigo, .3], [.6, C.indigo, .1], [1, C.indigo, 0]]),
  rad('halo', [[0, C.led, .42], [.55, C.led, .12], [1, C.led, 0]]),
  rad('screw', [[0, C.g00], [.65, C.g3], [1, C.g6]], ' fx=".35" fy=".35"'),
  rad('btn', [[0, C.blue], [1, C.blueDeep]], ' fx=".38" fy=".3"'),
].join('')}</defs></svg>`;

const floor = (cx, cy, rx, ry = rx * .12) => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(Math.max(5, ry))}" fill="${G('floor')}"/>`;
// a body with depth: its darker edge a few pixels down and right, then the face
const slab = (x, y, w, h, rx, face = G('shell'), d = 6) => `${R(x + d * .7, y + d, w, h, rx, G('side'))}${R(x, y, w, h, rx, face, EDGE())}`;
const slabPoly = (pts, face = G('shell'), d = 6) => `${poly(pts.map(([a, b]) => [a + d * .7, b + d]), G('side'))}${poly(pts, face, EDGE())}`;
// screen helpers: the inner shadow under the top edge, the glass highlight (top left) and a reflection streak
const inner = (x, y, w, h, rx = 3) => R(x, y, w, h, rx, G('inner'));
const glass = (x, y, w, h) => poly([[x, y], [x + w * .62, y], [x, y + h * .9]], G('glass'));
const streak = (x, y, w, h, o = .16) => poly([[x + w * .58, y], [x + w * .74, y], [x + w * .36, y + h], [x + w * .2, y + h]], C.white, ` opacity="${o}"`);
const shine = (x, y, w) => R(x, y, w, 2.5, 1.2, C.white, ' opacity=".16"');
const screw = (x, y, r = 3) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${G('screw')}"/><path d="M${n(x - r * .6)} ${n(y)}h${n(r * 1.2)}" stroke="${C.g6}" stroke-width=".9"/>`;
const grille = (cx, cy, cols, rows, gap, r = 1.5, fill = C.grille) => {
  let out = ''; const x0 = cx - (cols - 1) * gap / 2, y0 = cy - (rows - 1) * gap / 2;
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) out += `<circle cx="${n(x0 + j * gap + (i % 2) * gap / 2)}" cy="${n(y0 + i * gap)}" r="${r}"/>`;
  return `<g fill="${fill}">${out}</g>`;
};
// a key or button: a darker base for depth, the face, a highlight along its top
const keyParts = (x, y, w, h, rx, face = G('key'), base = C.g2, more = EDGE(1)) => [R(x, y + 2.2, w, h, rx, base), `${R(x, y, w, h, rx, face, more)}${R(x + 3, y + 1.6, w - 6, Math.min(4, h * .18), 2, C.white, ' opacity=".7"')}`];
const key = (...a) => keyParts(...a).join('');
// the hands-on demo (qms-page.mjs, What is a queue management system?, 2026-12-22): the same key, its face in a group of its
// own over its base, so qms-page.js can press it down. Renders exactly like key()
const demoKey = (cls, face, a) => { const [b, f] = keyParts(...a); return `<g class="qa-k"${cls}>${b}<g class="qa-kf">${f}${face}</g></g>`; };

// ---------------------------------------------------------------- seven segment digits
// a b c d e f g in the usual order (a top, then clockwise, g the middle bar); each segment is a hexagon
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', A: 'abcefg', '-': 'g', ' ': '' };
export const digitW = h => h * .56;
export function digit(ch, x, y, h, on = G('led'), off = C.ledOff) {
  const w = digitW(h), s = h * .17, g = s * .2, half = h / 2;
  const hs = (x0, yc, len) => [[x0, yc], [x0 + s / 2, yc - s / 2], [x0 + len - s / 2, yc - s / 2], [x0 + len, yc], [x0 + len - s / 2, yc + s / 2], [x0 + s / 2, yc + s / 2]];
  const vs = (xc, y0, len) => [[xc, y0], [xc + s / 2, y0 + s / 2], [xc + s / 2, y0 + len - s / 2], [xc, y0 + len], [xc - s / 2, y0 + len - s / 2], [xc - s / 2, y0 + s / 2]];
  const segs = { a: hs(x + g, y, w - 2 * g), g: hs(x + g, y + half, w - 2 * g), d: hs(x + g, y + h, w - 2 * g),
    f: vs(x, y + g, half - 2 * g), b: vs(x + w, y + g, half - 2 * g), e: vs(x, y + half + g, half - 2 * g), c: vs(x + w, y + half + g, half - 2 * g) };
  const lit = SEG[ch] ?? '';
  // a slight forward lean, pinned at the digit's foot, as on real LED digits
  return `<g transform="matrix(1 0 -.08 1 ${n(.08 * (y + h))} 0)">${Object.entries(segs).map(([k, p]) => poly(p, lit.includes(k) ? on : off)).join('')}</g>`;
}
export const digits = (str, x, y, h, gap = h * .24, on, off) => [...str].map((ch, i) => digit(ch, x + i * (digitW(h) + gap), y, h, on, off)).join('');
const digitsW = (len, h, gap = h * .24) => len * digitW(h) + (len - 1) * gap;
// the soft red glow behind a row of lit digits
const halo = (x, y, w, h) => R(x, y, w, h, 0, G('halo'));
// a token whose last digit steps on (A102 > A103 > A104, qms-page.css .qa-tick): three copies of that digit, the later two
// hidden by their own attribute, so without the stylesheet, and under reduced motion, the display reads A102. A brighter
// glow (.qa-tick__glow) flashes on each step
// demo: the digits (not the glow) in one group, .qa-tok, that qms-page.js flips and re-lights; same picture
const tickDigits = (str, x, y, h, gap = h * .24, demo = false) => {
  const head = str.slice(0, -1), last = +str.slice(-1), lx = x + head.length * (digitW(h) + gap);
  const lit = `${digits(head, x, y, h, gap)}<g class="qa-tick">${[0, 1, 2].map(k => `<g class="qa-tick__d"${k ? ' opacity="0"' : ''}>${digit(String((last + k) % 10), lx, y, h)}</g>`).join('')}</g>`;
  return `${R(x - h * .5, y - h * .45, digitsW(str.length, h, gap) + h, h * 1.9, 0, G('halo'), ' class="qa-tick__glow" opacity="0"')}${demo ? `<g class="qa-tok">${lit}</g>` : lit}`;
};

// ---------------------------------------------------------------- people (simple shapes, no faces)
export const person = (x, y, s = 1, col = C.blue, head = C.indigo) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(9 * s)}" fill="${head}"/><path d="M${n(x - 15 * s)} ${n(y + 40 * s)}v-12a${n(15 * s)} ${n(15 * s)} 0 0 1 ${n(30 * s)} 0v12z" fill="${col}"/>`;
const ticket = (x, y, s, label) => `${R(x, y, 18 * s, 12 * s, 2, C.white, OUT(1.2))}${label ? T(x + 9 * s, y + 9 * s, 7 * s, label, C.indigo, MID + BOLD) : ''}`;
// a counter desk with depth
const desk = (x, y, w, h) => `${R(x - 10, y, w + 20, 14, 3, G('sky'), OUT(1.5, C.indigo))}${R(x, y + 14, w, h, 3, G('shell'), EDGE())}${R(x + w / 2 - 26, y + 26, 52, 8, 4, C.line)}`;

// ---------------------------------------------------------------- the devices: { w, h, d(opts) }
const KIT = {};

// the seven segment waiting displays: a glossy black bezel with screws, the dark panel with its inner shadow, the glass
// over it (drawn after the digits). grille: a speaker grille under the panel
const ledFrame = (w, h, { grilleRow = false, r = 12 } = {}) => {
  const bx = 10, by = 10, bw = w - 20, bh = h - 28, px = 24, py = 22, pw = w - 48, ph = bh - 24 - (grilleRow ? 16 : 0);
  const back = `${R(bx + 4, by + 6, bw, bh, r, C.black, ' opacity=".35"')}${R(bx, by, bw, bh, r, G('bezel'), OUT(1.5, C.black))}${shine(bx + r, by + 1.5, bw - 2 * r)}
    ${R(px, py, pw, ph, 5, G('panel'))}${inner(px, py, pw, ph, 5)}
    ${screw(bx + 8, by + 8, 2.6)}${screw(bx + bw - 8, by + 8, 2.6)}${screw(bx + 8, by + bh - 8, 2.6)}${screw(bx + bw - 8, by + bh - 8, 2.6)}
    ${grilleRow ? grille(w / 2, py + ph + 9, 26, 2, 6.5, 1.5) : ''}`;
  const front = `${glass(px, py, pw, ph)}${R(px, py, pw, ph, 5, 'none', ' stroke="#000000" stroke-width="1.5" opacity=".6"')}`;
  return [back, front];
};

KIT.wad4 = { w: 440, h: 270, d: ({ rows = [['01', 'A105'], ['02', 'A104'], ['03', 'A103'], ['04', 'A102']] } = {}) => {
  const [back, front] = ledFrame(440, 270, { grilleRow: true });
  return `
  ${floor(222, 262, 186)}
  ${back}
  ${T(88, 40, 11, 'COUNTER', C.label, MID + ' letter-spacing="2"')}${T(300, 40, 11, 'TOKEN', C.label, MID + ' letter-spacing="2"')}
  <path d="M196 48v160" stroke="#000000" stroke-width="2" opacity=".55"/>
  ${rows.map(([c, t], i) => { const y = 52 + i * 39, h = 26;
    return `${halo(40, y - 10, 360, h + 20)}${digits(c, 88 - digitsW(2, h) / 2, y, h)}${digits(t, 300 - digitsW(4, h) / 2, y, h)}${i < rows.length - 1 ? `<path d="M34 ${y + 33}h372" stroke="#000000" stroke-width="1.5" opacity=".5"/>` : ''}`; }).join('')}
  ${front}`; } };

// bare: no floor shadow (the waiting hall scene hangs it on a wall, 2026-12-23)
KIT.wad1 = { w: 440, h: 156, d: ({ tick = false, demo = false, bare = false } = {}) => { const h = 62;
  const [back, front] = ledFrame(440, 156);
  return `
  ${bare ? '' : floor(222, 148, 180)}
  ${back}
  ${halo(36, 28, 368, 92)}
  ${digits('01', 50, 42, h)}${tick ? tickDigits('A102', 390 - digitsW(4, h), 42, h, undefined, demo) : digits('A102', 390 - digitsW(4, h), 42, h)}
  <circle cx="${n(50 + digitsW(2, h) + 22)}" cy="${42 + h / 2 - 9}" r="3.5" fill="${C.led}" opacity=".55"/><circle cx="${n(50 + digitsW(2, h) + 22)}" cy="${42 + h / 2 + 9}" r="3.5" fill="${C.led}" opacity=".55"/>
  ${front}`; } };

KIT.cd = { w: 220, h: 182, d: ({ token = '102' } = {}) => { const h = 58;
  const [back, front] = ledFrame(220, 136, { r: 10 });
  return `
  ${floor(112, 174, 72)}
  ${R(96, 116, 28, 40, 0, G('metal'))}${R(60, 152, 100, 12, 6, G('bezel'))}${shine(66, 152.5, 88)}
  ${back}
  ${halo(30, 26, 160, 80)}
  ${digits(token, 110 - digitsW(3, h) / 2, 38, h)}
  ${front}`; } };

// demo: each service key in a group of its own (data-k 1 to 8) with its face over its base (see demoKey); same picture
// bare: no floor shadow (the waiting hall scene stands it on a post, 2026-12-23)
KIT.dispenser = { w: 220, h: 330, d: ({ demo = false, bare = false } = {}) => `
  ${bare ? '' : floor(116, 322, 86)}
  ${slabPoly(cutPts(20, 10, 180, 272, 16))}
  ${poly([[36, 10], [184, 10], [200, 26], [200, 58], [20, 58], [20, 26]], G('indigo'))}${shine(38, 11, 144)}
  ${mark(44, 34, 11)}${T(122, 39, 15, 'Take a token', C.white, MID + BOLD)}
  ${[0, 1, 2, 3].map(r => [0, 1].map(c => { const x = 32 + c * 80, y = 70 + r * 42, k = r * 2 + c + 1;
    const face = `<circle cx="${x + 17}" cy="${y + 16.5}" r="10.5" fill="${G('btn')}"/><ellipse cx="${x + 14}" cy="${y + 11.5}" rx="5" ry="2.6" fill="${C.white}" opacity=".45"/>${T(x + 17, y + 20.5, 11, String(k), C.white, MID + BOLD)}${R(x + 33, y + 12.5, 34, 8, 4, G('sky'))}`;
    return demo ? demoKey(` data-k="${k}"`, face, [x, y, 76, 33, 9]) : `${key(x, y, 76, 33, 9)}${face}`; }).join('')).join('')}
  ${R(50, 240, 120, 20, 10, G('bezel'))}${R(60, 248, 100, 5, 2.5, C.black)}<circle cx="186" cy="250" r="3" fill="${C.green}"/>
  <g class="qa-paper"><path d="M74 250h72v62l-7.2-5-7.2 5-7.2-5-7.2 5-7.2-5-7.2 5-7.2-5-7.2 5-7.2-5-7.2 5z" fill="${C.white}"${OUT(1.6, C.g2)}/>
  ${R(74, 250, 72, 6, 0, C.black, ' opacity=".12"')}${T(110, 270, 9, 'TOKEN', C.muted, MID + ' letter-spacing="1.5"')}${T(110, 295, 22, 'A102', C.indigo, MID + BOLD)}</g>
  ${poly([[36, 10], [112, 10], [20, 150], [20, 26]], G('glass'))}
  ${screw(32, 270, 2.6)}${screw(188, 270, 2.6)}` };

// demo: the token's four LCD characters carry data-lcd 0 to 3 (qms-page.js rewrites them) and the Next key is a demoKey
// tilt (the waiting hall, 2026-12-23): the pad leans back on a low wedge stand, drawn as the face foreshortened to
// PAD_TILT of its height about its foot (y 248 stays put), with the stand's dark foot under it. qms-page.js maps the
// pad's units through the same factor
export const PAD_TILT = .55;
KIT.callpad = { w: 220, h: 256, d: ({ demo = false, tilt = false } = {}) => {
  if (tilt) return `<g transform="matrix(1 0 0 ${PAD_TILT} 0 ${n(248 * (1 - PAD_TILT))})">${KIT.callpad.d({ demo })}</g>
    ${poly([[30, 244], [196, 244], [190, 250], [36, 250]], G('side'))}`;
  const row1 = 'CALLING  A102   ', row2 = 'COUNTER 1  NEXT ', cw = 148 / 16;
  const lcd = [row1, row2].map((s, r) => [...s].map((ch, i) => `${R(36 + i * cw + .6, 31 + r * 19, cw - 1.2, 17, 1, C.lcd, ' opacity=".7"')}${ch.trim() ? T(36 + i * cw + cw / 2, 44 + r * 19, 11.5, ch, C.ink, MID + MONO + BOLD + (demo && r === 0 && i >= 9 && i <= 12 ? ` data-lcd="${i - 9}"` : '')) : ''}`).join('')).join('');
  const keys = [['1', '2', '3', 'up'], ['4', '5', '6', 'down'], ['7', '8', '9', 'next'], ['*', '0', '#', 'ok']];
  const glyph = (k, cx, cy) => k === 'up' ? poly([[cx - 6, cy + 4], [cx + 6, cy + 4], [cx, cy - 5]], C.white)
    : k === 'down' ? poly([[cx - 6, cy - 4], [cx + 6, cy - 4], [cx, cy + 5]], C.white)
    : k === 'next' ? `${poly([[cx - 8, cy - 5], [cx - 1, cy], [cx - 8, cy + 5]], C.white)}${poly([[cx, cy - 5], [cx + 7, cy], [cx, cy + 5]], C.white)}`
    : T(cx, cy + 4, 11, 'OK', C.white, MID + BOLD);
  return `
  ${floor(114, 248, 92)}
  ${slab(14, 8, 192, 230, 20)}
  ${R(28, 21, 164, 58, 8, G('bezel'))}${R(34, 28, 152, 44, 3, G('lcd'))}${lcd}${inner(34, 28, 152, 44)}${glass(34, 28, 152, 44)}
  ${keys.map((row, r) => row.map((k, c) => { const x = 34 + c * 40, y = 90 + r * 35, fn = c === 3;
    if (demo && k === 'next') return `${R(x - 3.5, y - 3.5, 39, 36, 9, 'none', ` stroke="${C.sky}" stroke-width="3"`)}${demoKey(' data-k="next"', glyph(k, x + 16, y + 13.5), [x, y, 32, 27, 7, G('btn'), C.ink, ''])}`;
    return `${k === 'next' ? R(x - 3.5, y - 3.5, 39, 36, 9, 'none', ` stroke="${C.sky}" stroke-width="3"`) : ''}${fn ? key(x, y, 32, 27, 7, G('btn'), C.ink, '') : key(x, y, 32, 27, 7)}${fn ? glyph(k, x + 16, y + 13.5) : T(x + 16, y + 18.5, 13, k, C.indigo, MID + BOLD)}`; }).join('')).join('')}
  <circle cx="186" cy="230" r="2.6" fill="${C.green}"/>
  ${poly([[34, 8], [104, 8], [14, 120], [14, 28]], G('glass'))}` ; } };

const appBar = (x, y, w, title, browser) => browser
  ? `${R(x, y, w, 18, 0, C.tint)}<circle cx="${x + 9}" cy="${y + 9}" r="2.6" fill="${C.sky}"/><circle cx="${x + 18}" cy="${y + 9}" r="2.6" fill="${C.sky}"/>${R(x + 28, y + 4, w - 36, 10, 5, C.white)}<circle cx="${x + 35}" cy="${y + 9}" r="2" fill="${C.blue}"/>`
  : `${R(x, y, w, 20, 0, C.tint)}${T(x + 10, y + 14, 10, title, C.indigo, BOLD)}<circle cx="${x + w - 26}" cy="${y + 10}" r="2.6" fill="${C.sky}"/><circle cx="${x + w - 17}" cy="${y + 10}" r="2.6" fill="${C.sky}"/><circle cx="${x + w - 8}" cy="${y + 10}" r="2.6" fill="${C.sky}"/>`;

// the touchscreen kiosk: a tall wall-mounted body, a glass screen with the service buttons in the brand colours, a
// reflection streak, the printer with a token out
KIT.kiosk = { w: 200, h: 370, d: () => {
  const svc = [['Service A', G('action'), C.white], ['Service B', G('indigo'), C.white], ['Service C', G('sky'), C.ink], ['Service D', G('key'), C.indigo], ['Service E', G('key'), C.indigo]];
  return `
  ${floor(106, 362, 66)}
  ${R(82, 0, 36, 10, 3, G('metal'))}
  ${slab(20, 8, 160, 330, 18)}
  <circle cx="100" cy="19" r="3" fill="${C.k1}"/><circle cx="99" cy="18" r="1" fill="${C.white}" opacity=".5"/>
  ${R(28, 27, 144, 218, 8, G('bezel'))}${R(34, 34, 132, 204, 3, G('screen'))}
  ${R(34, 34, 132, 34, 0, G('indigo'))}${T(100, 56, 11.5, 'Choose a service', C.white, MID + BOLD)}
  ${svc.map(([s, f, tc], i) => `${R(46, 80 + i * 30, 108, 23, 6, f, i > 2 ? EDGE(1) : '')}${R(50, 81.5 + i * 30, 100, 4, 2, C.white, ' opacity=".35"')}${T(100, 95.5 + i * 30, 10.5, s, tc, MID + BOLD)}`).join('')}
  ${inner(34, 34, 132, 204)}${streak(34, 34, 132, 204, .2)}${glass(34, 34, 132, 204)}
  ${key(48, 256, 104, 48, 9)}${R(60, 270, 80, 8, 4, G('bezel'))}
  <path d="M70 274h60v52l-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4z" fill="${C.white}"${OUT(1.4, C.g2)}/>${R(70, 274, 60, 5, 0, C.black, ' opacity=".12"')}
  ${T(100, 308, 15, 'A103', C.indigo, MID + BOLD)}
  ${grille(100, 330, 9, 1, 7, 1.6, C.g3)}` ; } };

// a laptop with the calling app; browser: the Enterprise calling page in a web browser
KIT.laptop = { w: 320, h: 226, d: ({ browser = false, token = 'A102' } = {}) => `
  ${floor(160, 216, 150)}
  ${R(40, 8, 240, 166, 11, G('bezel'))}${shine(52, 9, 216)}<circle cx="160" cy="14" r="1.8" fill="${C.g5}"/>
  ${R(50, 20, 220, 144, 3, G('screen'))}
  ${appBar(50, 20, 220, 'Counter 1', browser)}
  ${browser ? T(64, 56, 10, 'Counter 1', C.indigo, BOLD) : ''}
  ${T(64, browser ? 72 : 60, 9.5, 'Now serving', C.muted)}${T(64, browser ? 104 : 94, 32, token, C.indigo, BOLD)}
  ${key(176, 50, 80, 44, 7, G('action'), C.blueDeep, '')}${T(216, 77, 12.5, 'Call next', C.white, MID + BOLD)}
  ${key(176, 102, 38, 22, 5)}${T(195, 117, 9, 'Skip', C.indigo, MID)}${key(218, 102, 38, 22, 5)}${T(237, 117, 9, 'Forward', C.indigo, MID)}
  ${T(64, 136, 8.5, 'Waiting', C.muted)}${['A103', 'A104', 'A105'].map((t, i) => `${R(64 + i * 34, 141, 30, 14, 7, C.white, EDGE(1))}${T(79 + i * 34, 151, 8, t, C.indigo, MID)}`).join('')}
  ${inner(50, 20, 220, 144)}${streak(50, 20, 220, 144, .14)}${glass(50, 20, 220, 144)}
  <path d="M8 174h304l-18 24H26z" fill="${G('shell')}"${EDGE()}/><path d="M26 198h268l-5 6H31z" fill="${G('side')}"/>${R(132, 174, 56, 6, 3, C.g2)}` };

const phoneBody = (x, y, w, h) => `${R(x + w - 1.5, y + 54, 3.5, 24, 1.5, C.panel)}${R(x, y, w, h, 18, G('dark'))}${R(x + 1.5, y + 1.5, w - 3, h - 3, 16.5, 'none', ` stroke="${C.white}" stroke-width="1" opacity=".16"`)}${R(x + 6, y + 10, w - 12, h - 20, 11, G('screen'))}${R(x + w / 2 - 14, y + 4, 28, 3, 1.5, C.notch)}`;
const phoneGlass = (x, y, w, h) => `${streak(x + 6, y + 10, w - 12, h - 20, .14)}${glass(x + 6, y + 10, w - 12, h - 20)}`;
KIT.phoneCall = { w: 140, h: 262, d: ({ token = 'A104' } = {}) => `
  ${floor(72, 254, 54)}
  ${phoneBody(14, 6, 112, 238)}
  ${R(20, 30, 100, 22, 0, C.tint)}${T(28, 45, 9.5, 'Counter 2', C.indigo, BOLD)}
  ${T(70, 74, 8.5, 'Now serving', C.muted, MID)}${T(70, 104, 26, token, C.indigo, MID + BOLD)}
  ${key(30, 118, 80, 36, 7, G('action'), C.blueDeep, '')}${T(70, 140, 11.5, 'Call next', C.white, MID + BOLD)}
  ${key(30, 162, 38, 20, 5)}${T(49, 175.5, 8.5, 'Skip', C.indigo, MID)}${key(72, 162, 38, 20, 5)}${T(91, 175.5, 8.5, 'Forward', C.indigo, MID)}
  ${R(30, 196, 80, 6, 3, C.line)}${R(30, 208, 56, 6, 3, C.line)}
  ${phoneGlass(14, 6, 112, 238)}` };

// the digital waiting display: a Smart TV, adverts left and "Now serving" right (Pro and Enterprise); ad: false = full screen
KIT.tv = { w: 486, h: 300, d: ({ ad = true } = {}) => {
  const qx = ad ? 252 : 30, qw = ad ? 188 : 410;
  const rows = [['A104', '1'], ['A103', '3'], ['A102', '2'], ['A101', '4']];
  return `
  ${floor(232, 292, 176)}
  ${R(206, 262, 48, 14, 0, G('metal'))}${R(164, 274, 132, 9, 4.5, G('bezel'))}${shine(170, 274.5, 120)}
  ${R(10, 10, 440, 254, 9, G('bezel'))}${shine(20, 11, 420)}${R(20, 20, 420, 234, 2, G('screen'))}
  ${ad ? `${R(20, 20, 230, 234, 0, C.ad)}
    ${poly(hexPts(78, 82, 46), 'none', ` stroke="${C.white}" stroke-width="10" opacity=".7"`)}${poly(hexPts(205, 215, 60), 'none', ` stroke="${C.sky}" stroke-width="12" opacity=".6"`)}
    <circle cx="135" cy="118" r="30" fill="${C.white}"/>${poly([[126, 103], [126, 133], [151, 118]], C.action)}
    ${T(135, 178, 15, 'Your advert here', C.indigo, MID + BOLD)}${R(85, 190, 100, 7, 3.5, C.sky)}` : ''}
  ${R(qx, 20, qw, 34, 0, G('indigo'))}${T(qx + qw / 2, 42, 13, 'Now serving', C.white, MID + BOLD)}
  ${T(qx + 18, 72, 10, 'Token', C.muted)}${T(qx + qw - 18, 72, 10, 'Counter', C.muted, ' text-anchor="end"')}
  ${rows.map(([t, c], i) => { const y = 80 + i * 42, hi = i === 0;
    return `${R(qx + 8, y, qw - 16, 34, 5, hi ? G('action') : C.white, hi ? '' : EDGE(1))}${T(qx + 20, y + 23, hi ? 18 : 15, t, hi ? C.white : C.indigo, BOLD)}${T(qx + qw - 22, y + 23, hi ? 18 : 15, c, hi ? C.white : C.indigo, ' text-anchor="end"' + BOLD)}`; }).join('')}
  ${inner(20, 20, 420, 234, 2)}${streak(20, 20, 420, 234, .12)}${glass(20, 20, 420, 234)}
  ${waves(462, 137, 1)}`; } };

KIT.phoneToken = { w: 150, h: 280, d: ({ token = 'A106' } = {}) => `
  ${floor(77, 272, 58)}
  ${phoneBody(14, 6, 122, 256)}
  ${R(20, 16, 110, 34, 0, G('indigo'))}${poly(hexPts(36, 33, 9), C.sky)}${T(52, 37, 10, 'Service desk', C.white, BOLD)}
  ${R(20, 50, 110, 196, 0, C.tint)}
  <g class="qa-note"><path d="M28 62h86a6 6 0 0 1 6 6v62a6 6 0 0 1-6 6H40l-12 8z" fill="${C.white}"${EDGE(1.2)}/>
  ${T(36, 78, 8.5, 'Your token number', C.muted)}${T(36, 106, 24, token, C.indigo, BOLD)}${T(36, 124, 8, 'We will call you soon.', C.muted)}</g>
  <path d="M120 156H36a6 6 0 0 0-6 6v20a6 6 0 0 0 6 6h78l10 6v-32a6 6 0 0 0-4-6z" fill="${C.bubble}"/>
  ${T(40, 175, 8.5, 'Thank you', C.indigo)}
  ${phoneGlass(14, 6, 122, 256)}` };

// a QR code drawn from a fixed pattern (looks like one, encodes nothing)
function qr(x, y, size) {
  const N = 21, m = size / N; let seed = 7, out = '';
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const finder = (i, j) => (i < 7 && j < 7) || (i < 7 && j >= N - 7) || (i >= N - 7 && j < 7);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    if (finder(i, j)) continue;
    if (rnd() > .52) out += `<rect x="${n(x + j * m)}" y="${n(y + i * m)}" width="${n(m + .2)}" height="${n(m + .2)}"/>`;
  }
  const f = (i, j) => `<rect x="${n(x + j * m)}" y="${n(y + i * m)}" width="${n(7 * m)}" height="${n(7 * m)}"/><rect x="${n(x + (j + 1) * m)}" y="${n(y + (i + 1) * m)}" width="${n(5 * m)}" height="${n(5 * m)}" fill="${C.white}"/><rect x="${n(x + (j + 2) * m)}" y="${n(y + (i + 2) * m)}" width="${n(3 * m)}" height="${n(3 * m)}"/>`;
  return `<g fill="${C.ink}">${out}${f(0, 0)}${f(0, N - 7)}${f(N - 7, 0)}</g>`;
}
// the small QR on the paper token ticket (qms-page.mjs liveTicket): decorative, inside an aria-hidden component
export const qrMini = () => `<svg class="qp-qr" viewBox="0 0 21 21" width="21" height="21" aria-hidden="true" focusable="false">${qr(0, 0, 21)}</svg>`;
KIT.qrStand = { w: 150, h: 220, d: () => `
  ${floor(77, 212, 58)}
  <path d="M52 196h46l10 14H42z" fill="${G('metal')}"/>
  ${slabPoly(cutPts(18, 10, 114, 188, 12), G('key'), 5)}
  ${R(18, 26, 114, 30, 0, G('indigo'))}${T(75, 46, 11.5, 'Join the queue', C.white, MID + BOLD)}
  ${R(31, 68, 88, 88, 4, C.white, EDGE(1.2))}${qr(37, 74, 76)}
  ${T(75, 178, 10, 'Scan for a token', C.indigo, MID)}
  ${poly([[30, 10], [80, 10], [18, 110], [18, 22]], G('glass'))}` };
KIT.phoneQr = { w: 320, h: 290, d: () => `${place('phoneToken', 4, 6, 150)}${place('qrStand', 166, 64, 150)}` };

KIT.tabletKiosk = { w: 270, h: 346, d: () => `
  ${floor(137, 338, 92)}
  ${R(124, 296, 22, 30, 0, G('metal'))}${R(96, 322, 78, 10, 5, G('bezel'))}${shine(100, 322.5, 70)}
  ${R(30, 10, 210, 292, 18, G('bezel'))}${shine(46, 11, 178)}${R(40, 22, 190, 268, 6, G('screen'))}
  ${appBar(40, 22, 190, '', true)}
  ${mark(135, 66, 13, C.blue)}${T(135, 102, 13, 'Choose a service', C.indigo, MID + BOLD)}
  ${['Service A', 'Service B', 'Service C', 'Service D'].map((s, i) => `${key(58, 116 + i * 34, 154, 26, 6, i === 1 ? G('action') : G('key'), i === 1 ? C.blueDeep : C.g2, i === 1 ? '' : EDGE(1))}${T(135, 133 + i * 34, 11, s, i === 1 ? C.white : C.indigo, MID + BOLD)}`).join('')}
  ${R(58, 256, 154, 22, 11, C.white, EDGE(1))}${T(135, 271, 9, 'Token sent by WhatsApp or SMS', C.muted, MID)}
  ${inner(40, 22, 190, 268, 6)}${streak(40, 22, 190, 268, .14)}${glass(40, 22, 190, 268)}` };

// reports: shapes only, no figures; a browser window on a monitor-like frame
KIT.dashboard = { w: 420, h: 286, d: () => `
  ${floor(212, 278, 176)}
  ${slab(10, 10, 400, 252, 10, C.white, 6)}
  ${appBar(12, 12, 396, '', true)}
  ${R(12, 30, 72, 230, 0, G('key'))}${[0, 1, 2, 3, 4].map(i => `${R(24, 46 + i * 24, i ? 40 : 48, 8, 4, i === 0 ? C.action : C.sky)}`).join('')}
  ${[0, 1, 2].map(i => `${R(98 + i * 102, 44, 92, 50, 6, i === 0 ? G('indigo') : C.mist, i === 0 ? '' : EDGE(1.2))}${R(110 + i * 102, 56, 36, 6, 3, i === 0 ? C.sky : C.line)}${R(110 + i * 102, 70, 58, 12, 4, i === 0 ? C.white : C.blue)}`).join('')}
  ${R(98, 106, 182, 142, 6, C.mist, EDGE(1.2))}
  ${[38, 62, 48, 80, 70, 96, 58].map((h, i) => R(112 + i * 23, 236 - h, 14, h, 2, i === 5 ? G('action') : G('sky'))).join('')}
  ${R(290, 106, 106, 142, 6, C.mist, EDGE(1.2))}
  <polyline points="300,220 318,196 336,206 354,170 372,182 388,142" fill="none" stroke="${C.action}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M300 236h88" stroke="${C.line}" stroke-width="1.5"/>
  ${poly([[12, 12], [150, 12], [12, 150]], G('glass'))}` };

const building = (x, y, w, h, big) => {
  const cols = big ? 4 : 3, rows = big ? 4 : 2, gx = (w - 16) / cols;
  return `${R(x + 4, y + 4, w, h, 3, G('side'))}${R(x, y, w, h, 3, G('shell'), EDGE())}${R(x - 4, y - 8, w + 8, 10, 2, G('indigo'))}
    ${Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => R(x + 8 + c * gx + 2, y + 10 + r * 16, gx - 6, 9, 1.5, G('sky'))).join('')).join('')}
    ${R(x + w / 2 - 7, y + h - 18, 14, 18, 1.5, G('action'))}`;
};
KIT.cloud = { w: 520, h: 316, d: () => {
  const sites = [[30, 236, 'Branch'], [140, 252, 'Branch'], [312, 252, 'Branch'], [424, 236, 'Branch']];
  return `
  ${floor(260, 306, 240, 14)}
  <g fill="none" stroke="${C.blue}" stroke-width="2.5" stroke-dasharray="2 8" stroke-linecap="round">
    ${sites.map(([x, y]) => `<path d="M260 118 ${x + 33} ${y - 12}"/>`).join('')}<path d="M260 118v80"/>
  </g>
  ${sites.map(([x, y], i) => `<circle class="qa-dot" r="4.5" fill="${C.action}" opacity="0" style="offset-path: path('M260 118L${x + 33} ${y - 12}'); --d: ${i}"/>`).join('')}
  <path d="M192 124a36 36 0 0 1 8-71 54 54 0 0 1 102-10 42 42 0 0 1 32 81z" fill="${C.sky}" opacity=".45"/>
  <path d="M188 118a36 36 0 0 1 8-71 54 54 0 0 1 102-10 42 42 0 0 1 32 81z" fill="${G('screen')}"${OUT(2.4, C.sky)}/>
  <path d="M204 60a46 46 0 0 1 88-14" fill="none" stroke="${C.white}" stroke-width="5" stroke-linecap="round" opacity=".9"/>
  ${mark(232, 82, 13, C.blue)}${T(252, 87, 14, 'Sygnet cloud', C.indigo, BOLD)}
  ${building(220, 198, 80, 96, true)}${T(260, 312, 11, 'Head office', C.indigo, MID + BOLD)}
  ${sites.map(([x, y, l]) => `${building(x, y, 66, 46, false)}${T(x + 33, y + 62, 10, l, C.muted, MID)}`).join('')}`; } };

KIT.counterTab = { w: 280, h: 218, d: ({ token = 'A104' } = {}) => `
  ${floor(142, 210, 98)}
  ${R(128, 184, 24, 16, 0, G('metal'))}${R(96, 196, 88, 10, 5, G('bezel'))}${shine(100, 196.5, 80)}
  ${R(12, 10, 256, 176, 16, G('bezel'))}${shine(28, 11, 224)}${R(24, 22, 232, 152, 6, G('indigo'))}
  ${T(140, 54, 17, 'Counter 2', C.sky, MID + BOLD)}<path d="M70 68h140" stroke="${C.blue}" stroke-width="2" opacity=".6"/>
  ${T(140, 140, 54, token, C.white, MID + BOLD)}
  ${streak(24, 22, 232, 152, .1)}${glass(24, 22, 232, 152)}` };

KIT.server = { w: 300, h: 216, d: () => `
  ${floor(150, 208, 136)}
  <g fill="none" stroke="${C.blue}" stroke-width="2.5" stroke-linecap="round"><path d="M150 134v20M48 154h204M48 154v14M150 154v14M252 154v14"/></g>
  ${[48, 150, 252].map((x, i) => `${slab(x - 24, 168, 48, 32, 6, G('shell'), 4)}${i === 0 ? R(x - 14, 175, 28, 18, 2, G('screen')) : i === 1 ? `${R(x - 16, 175, 32, 16, 2, G('screen'))}${R(x - 6, 192, 12, 3, 1, C.indigo)}` : R(x - 10, 174, 20, 21, 3, G('screen'))}`).join('')}
  ${slabPoly(cutPts(60, 26, 180, 102, 14))}<path d="M62 96h176" stroke="${C.g2}" stroke-width="2"/>
  ${mark(96, 61, 18, C.blue)}${[0, 1, 2, 3, 4].map(i => `<path d="M${136 + i * 18} 46v30" stroke="${C.g3}" stroke-width="6" stroke-linecap="round"/>`).join('')}
  <circle cx="80" cy="112" r="5" fill="${C.green}"/>${R(94, 108, 30, 8, 3, G('indigo'))}${R(132, 108, 30, 8, 3, G('indigo'))}
  ${poly([[74, 26], [150, 26], [60, 100], [60, 40]], G('glass'))}` };

// Basic: the token dispenser's mobile page over Wi-Fi (receipt details, daily summary, 30-day report download)
KIT.phoneSetup = { w: 200, h: 282, d: () => `
  ${floor(92, 274, 60)}
  ${phoneBody(28, 6, 124, 258)}
  ${R(34, 16, 112, 32, 0, G('indigo'))}${T(90, 36, 10, 'Token dispenser', C.white, MID + BOLD)}
  ${T(44, 66, 8.5, 'Name on the token', C.muted)}${R(44, 71, 92, 16, 4, C.white, EDGE(1))}${R(50, 77, 50, 4, 2, C.indigo)}
  ${T(44, 103, 8.5, 'Message', C.muted)}${R(44, 108, 92, 16, 4, C.white, EDGE(1))}${R(50, 114, 64, 4, 2, C.indigo)}
  ${T(44, 142, 8.5, 'Tokens today', C.muted)}${[18, 26, 14, 30, 22, 34, 28].map((h, i) => R(46 + i * 13, 186 - h, 8, h, 2, i === 6 ? G('action') : G('sky'))).join('')}
  ${key(44, 200, 92, 24, 5, G('action'), C.blueDeep, '')}${T(90, 216, 9.5, 'Download report', C.white, MID + BOLD)}
  ${phoneGlass(28, 6, 124, 258)}
  ${waves(160, 40, .8)}` };

// Basic: the units on one wired loop, or over Wi-Fi
KIT.wiring = { w: 320, h: 214, d: () => `
  ${floor(160, 206, 146)}
  <path d="M60 176v14h200v-14M160 176v14" fill="none" stroke="${C.indigo}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  ${place('dispenser', 20, 60, 80)}${place('wad1', 112, 96, 100)}${place('callpad', 220, 76, 86)}
  <g fill="none" stroke="${C.blue}" stroke-width="3" stroke-linecap="round"><path d="M138 44a17 17 0 0 1 24 0M130 36a28 28 0 0 1 40 0M122 28a39 39 0 0 1 56 0"/></g><circle cx="150" cy="52" r="3.5" fill="${C.blue}"/>` };

// a visitor served at the counter: the counter display above shows the called token
KIT.served = { w: 300, h: 230, d: ({ screen = 'led' } = {}) => `
  ${floor(150, 222, 136)}
  ${screen === 'led' ? place('cd', 106, 2, 88) : place('counterTab', 100, 2, 100)}
  ${person(96, 104, 1.5, C.blue)}${person(214, 104, 1.5, C.sky, C.indigo)}
  ${desk(30, 150, 240, 62)}
  ${ticket(220, 132, 1.3, 'A102')}` };

// "A day at the counter": without a queue system (a crowd at the counter) and with one (seated, numbered, called). The
// "with" scene leaves the top left free: the page's live Now-serving board hangs there (qms-page.mjs, .qp-day__board)
KIT.crowd = { w: 380, h: 250, d: () => {
  const ppl = [[150, 100, C.blue], [186, 96, C.sky], [222, 104, C.blue], [120, 120, C.sky], [168, 126, C.indigo], [206, 132, C.sky], [250, 120, C.blue], [100, 160, C.blue], [146, 166, C.sky], [196, 172, C.blue], [240, 162, C.indigo], [282, 150, C.sky], [70, 176, C.sky], [312, 182, C.blue]];
  const bubble = (x, y, s) => `<path d="M${x} ${y}h26a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6h-14l-8 7v-7h-4a6 6 0 0 1-6-6v-14a6 6 0 0 1 6-6z" fill="${C.white}"${OUT(1.6)}/>${T(x + 13, y + 18, 15, s, C.indigo, MID + BOLD)}`;
  return `
  ${R(0, 214, 380, 36, 0, G('screen'))}${floor(190, 222, 170, 14)}
  ${desk(118, 34, 154, 34)}${person(195, 14, 1.1, C.indigo)}
  ${ppl.map(([x, y, c]) => person(x, y, 1.15, c, C.ink)).join('')}
  ${bubble(40, 92, '?')}${bubble(302, 96, '?')}${bubble(250, 56, '!')}`; } };

KIT.queue = { w: 380, h: 250, d: () => {
  const seat = (x, y) => `${R(x - 18, y + 34, 36, 8, 3, G('indigo'))}${R(x - 15, y + 42, 4, 14, 1, C.indigo)}${R(x + 11, y + 42, 4, 14, 1, C.indigo)}`;
  const seated = [[40, 'A105'], [92, 'A104'], [144, 'A103']];
  return `
  ${R(0, 214, 380, 36, 0, G('screen'))}${floor(190, 222, 170, 14)}
  ${desk(246, 112, 114, 88)}${person(318, 70, 1.1, C.indigo)}
  ${person(262, 132, 1.25, C.blue, C.ink)}${ticket(268, 150, 1.1, 'A102')}
  ${seated.map(([x, t]) => `${seat(x, 156)}${person(x, 150, 1.05, C.sky, C.ink)}${ticket(x + 2, 168, 1, t)}`).join('')}
  <g fill="none" stroke="${C.action}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${[0, 1, 2].map(i => `<path d="M${192 + i * 11} 166l7 8-7 8" opacity="${[.35, .65, 1][i]}"/>`).join('')}</g>`; } };

// Pro: the desktop and the Android calling app together
KIT.callApps = { w: 400, h: 262, d: () => `${place('laptop', 0, 22, 310)}${place('phoneCall', 284, 0, 116)}` };
// the three model cards (and each model's header band): each version's own parts together, at different depths
KIT.tierBasic = { w: 360, h: 250, d: () => `${place('wad4', 96, 4, 256)}${place('dispenser', 6, 40, 128)}${place('cd', 128, 150, 92)}${place('callpad', 236, 118, 112)}` };
// (Pro's viewBox is 14 units taller at the bottom, 2026-12-20 fixes: the laptop's base and floor shadow were cut off)
KIT.tierPro = { w: 360, h: 264, d: () => `${place('tv', 150, 6, 206)}${place('kiosk', 14, 4, 124)}${place('laptop', 120, 112, 196)}` };
KIT.tierEnterprise = { w: 360, h: 250, d: () => `${place('dashboard', 104, 6, 248)}${place('tabletKiosk', 2, 46, 136)}${place('phoneToken', 268, 104, 76)}` };

// ---------------------------------------------------------------- composing
// a device inside another drawing (decorative: the outer drawing carries the label)
export function place(name, x, y, w, opts) {
  const a = KIT[name];
  if (!a) throw new Error(`QMS illustration not found: ${name}`);
  return `<svg x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(w * a.h / a.w)}" viewBox="0 0 ${a.w} ${a.h}" overflow="visible">${a.d(opts || undefined).trim()}</svg>`;
}
// a drawing on its own: role="img" with its own label
// vb: a viewBox of its own [x, y, w, h] (the same picture cropped to what is drawn); style: an inline style
export function art(name, label, { opts, cls = '', vb, style } = {}) {
  const a = KIT[name];
  if (!a) throw new Error(`QMS illustration not found: ${name}`);
  if (!label) throw new Error(`QMS illustration needs a label: ${name}`);
  const [x, y, w, h] = vb || [0, 0, a.w, a.h];
  return `<svg class="qa${cls ? ' ' + cls : ''}" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}"${style ? ` style="${style}"` : ''} role="img" aria-label="${esc(label)}">${a.d(opts || undefined).trim().replace(/\n\s*/g, '')}</svg>`;
}

// ---------------------------------------------------------------- the waiting hall (2026-12-23, user brief)
// "What is a queue management system?" as one illustrated hall: three zones, each its own drawing in one shared unit,
// all HALL.H units high with the floor at HALL.F, so side by side (desktop) the floors and the dotted path meet; one
// under another (tablet, phone) each zone stands on its own. The backdrop (hallBg, decorative) is drawn behind the
// zone's device; the device is the kit's own drawing, cropped to what is drawn (vb) and placed at dev [x, y, w, h] in
// the zone. The dotted path: Signal Blue dots 10 units apart. Below 1024px (a zone a row) the path runs down the left
// side instead and the pieces in the zones (.qp-hall__path) are hidden. People: flat shapes, no faces, as person() above.
// COLOURS: the kit's own (C and the DEFS gradients) only.
// Redrawn to scale the same day (user brief, "believable and professional"): ONE scale for everything, M = 190 units to
// the metre, the floor at F = 484 in every zone, every object standing on it with the same soft contact shadow (ry 6).
// Sizes: the dispenser kiosk 1.4 m to its top (its body 0.46 m wide on a post), the counter desk 1.0 m high and 1.6 m
// wide, the calling pad a quarter of the desk wide, leaning back on its stand (tilt above), the staff member standing
// behind the desk (1.7 m to the top of the head; chest up above the pad), the chairs' seats at 0.46 m, the seated
// visitors in profile (knees forward, feet flat, shins in front of the chair's front leg), the display 1.0 m wide, its
// foot at 1.95 m (above head height) on a wall bracket. The door is drawn whole (0.9 x 2.1 m). The token's path leaves
// the slot, crosses the first gap at y 270 and lands on the desk left of the pad (the token's place, qms-page.js DOCK);
// the call's path leaves the pad's Next key, rises past the staff member, crosses the second gap at y 85 (the display's
// middle) and ends at the display. The gaps' dots are drawn by qms-page.css at those heights.
const M = 190, F = 484;
const DOT = ` fill="none" stroke="${C.blue}" stroke-width="4.4" stroke-linecap="round" stroke-dasharray="0 10"`;
const floorLine = w => `<path d="M0 ${F}H${w}" stroke="${C.line}" stroke-width="2.5"/>`;
const contact = (cx, rx) => floor(cx, F, rx, 6);
// a device drawing placed at scale k in a zone: its point (ax, ay) in its own units lands on (zx, zy) in the zone
const placeAt = ([x, y, w, h], k, ax, ay, zx, zy) => [zx - (ax - x) * k, zy - (ay - y) * k, w * k, h * k].map(v => +v.toFixed(2));
// the glass door at the back of the entrance, whole and quiet (half see-through, so the zone's glow shows through it):
// frame, a glass pane, a push bar at 1 m, a kick plate
const door = (x, w = .9 * M, h = 2.1 * M) => { const y = F - h;
  return `${R(x - 7, y - 7, w + 14, h + 7, 3, C.mist, ` fill-opacity=".5" stroke="${C.line}" stroke-width="3"`)}${R(x, y, w, h, 2, C.white, ` fill-opacity=".55" stroke="${C.line}" stroke-width="2"`)}
  ${R(x + 14, y + 14, w - 28, h - 68, 2, G('sky'), ' opacity=".22"')}${poly([[x + 14, y + 14], [x + 60, y + 14], [x + 14, y + 120]], C.white, ' opacity=".5"')}
  ${R(x + 22, F - M - 4, w - 44, 8, 4, G('metal'))}${R(x + 10, F - 40, w - 20, 30, 2, C.tint, ` stroke="${C.line}" stroke-width="1.5"`)}`; };
// the staff member behind the counter, centred on cx: head, neck, shoulders in the Indigo jacket, the white collar, a
// small Sky badge, the arms' edges; the desk drawn after hides everything under its top
const staff = cx => { const top = F - 1.7 * M, hy = top + 21;
  return `<circle cx="${cx}" cy="${n(hy)}" r="21" fill="${C.ink}"/>${R(cx - 8, hy + 14, 16, 16, 4, C.ink)}
  <path d="M${cx - 46} 312V${n(hy + 56)}Q${cx - 46} ${n(hy + 28)} ${cx - 20} ${n(hy + 27)}H${cx + 20}Q${cx + 46} ${n(hy + 28)} ${cx + 46} ${n(hy + 56)}V312Z" fill="${G('indigo')}"/>
  <path d="M${cx - 13} ${n(hy + 27)}L${cx} ${n(hy + 44)}L${cx + 13} ${n(hy + 27)}Z" fill="${C.white}"/><path d="M${cx - 13} ${n(hy + 27)}l7 11 7-6zM${cx + 13} ${n(hy + 27)}l-7 11-7-6z" fill="${C.skyHi}"/>
  <path d="M${cx - 31} ${n(hy + 52)}V300M${cx + 31} ${n(hy + 52)}V300" stroke="${C.ink}" stroke-width="2" opacity=".35"/>${R(cx + 18, n(hy + 58), 15, 9, 2, C.sky)}`; };
// the counter desk, front on: the top seen just from above (objects stand on it at y DESK - 3), its Sky edge, the front
// panel with the hexagon mark, a kick plate
const DESK = F - M;   // the desk's top, 1 m up
const counterDesk = (x, w) => `${poly([[x + 10, DESK - 7], [x + w - 10, DESK - 7], [x + w, DESK], [x, DESK]], G('key'), EDGE(1))}
  ${R(x, DESK, w, 12, 3, G('sky'), OUT(1.5, C.indigo))}${R(x + 10, DESK + 12, w - 20, F - DESK - 20, 3, G('shell'), EDGE())}
  ${R(x + 14, F - 8, w - 28, 8, 2, G('side'))}${mark(x + w / 2, DESK + 12 + (F - DESK - 20) / 2, 15)}`;
// a chair in profile facing left, its seat's middle at cx: legs, backrest, seat (seat top 0.48 m)
const SEAT = F - 92;
const chairBack = cx => `${R(cx + 34, SEAT + 8, 5, F - SEAT - 8, 2, G('metal'))}${R(cx + 33, F - .87 * M, 12, .87 * M - 92 + 6, 6, G('sky'), OUT(1.5, C.indigo))}`;
const chairSeat = cx => `${R(cx - 42, SEAT, 88, 10, 5, G('sky'), OUT(1.5, C.indigo))}${R(cx - 36, SEAT + 8, 5, F - SEAT - 8, 2, G('metal'))}`;
// a visitor seated on the chair at cx, in profile facing left: torso on the seat against the backrest, head, the thigh
// forward along the seat, the knee past its front edge, the shin down in front of the chair's front leg, the foot flat
const sitter = (cx, body) => `<circle cx="${cx + 10}" cy="${SEAT - 128}" r="21" fill="${C.ink}"/>${R(cx + 3, SEAT - 112, 14, 14, 4, C.ink)}
  ${R(cx - 8, SEAT - 102, 38, 108, 14, body)}`;
const sitterLegs = (cx, arm) => `${R(cx - 62, SEAT - 26, 90, 28, 14, C.ink)}${R(cx - 62, SEAT - 12, 20, F - 6 - SEAT + 12, 9, C.ink)}${R(cx - 84, F - 12, 42, 12, 6, C.ink)}
  ${R(cx + 2, SEAT - 94, 16, 62, 8, arm)}${R(cx - 40, SEAT - 42, 58, 15, 7.5, arm)}`;
const CHAIRS = [104, 240, 376];
export const HALL = {
  H: 500, F,
  zones: {
    // the entrance: the glass door at the back, the dispenser kiosk on its post beside it (body 0.46 m wide, top at 1.4 m)
    dispenser: { w: 360, vb: [16, 6, 192, 328], dev: placeAt([16, 6, 192, 328], .46 * M / 180, 20, 10, 220, F - 1.4 * M), bg: () => `
      ${door(26)}
      ${floorLine(360)}${contact(263.5, 46)}
      ${R(257, 344, 13, 132, 3, G('metal'))}${R(225.5, 474, 76, 10, 5, G('side'))}
      <g class="qp-hall__path"><path class="qp-hall__leg1a" d="M298 334H316C344 334 332 270 360 270"${DOT}/></g>` },
    // the counter: the staff member standing behind the desk, centred on the pad; the token's place on the desk, left of it
    callpad: { w: 360, vb: [10, 113, 204, 145], dev: placeAt([10, 113, 204, 145], .4 * M / 192, 14, 248, 142, DESK - 3), bg: () => `
      ${floorLine(360)}${contact(180, 166)}
      ${staff(180)}${counterDesk(22, 316)}
      <g class="qp-hall__path"><path class="qp-hall__leg1b" d="M0 270H88C102 270 104 281 110 281"${DOT}/><path class="qp-hall__leg2" d="M214 275H258C298 275 288 85 330 85H360"${DOT}/></g>` },
    // the waiting area: the display on its wall bracket, three chairs in a row under it, two of them taken
    wad1: { w: 448, vb: [6, 6, 432, 160], dev: placeAt([6, 6, 432, 160], M / 420, 220, 138, 224, F - 1.95 * M), bg: () => `
      ${R(133, 49, 12, 14, 2, G('metal'))}${R(303, 49, 12, 14, 2, G('metal'))}${R(133, 62, 190, 58, 8, C.indigo, ' opacity=".07"')}
      ${floorLine(448)}${contact(CHAIRS[0] - 22, 64)}${contact(CHAIRS[1] - 22, 64)}${contact(CHAIRS[2] + 2, 48)}
      ${CHAIRS.map(chairBack).join('')}${sitter(CHAIRS[0], G('action'))}${sitter(CHAIRS[1], C.muted)}
      ${CHAIRS.map(chairSeat).join('')}${sitterLegs(CHAIRS[0], C.blueDeep)}${sitterLegs(CHAIRS[1], C.ink)}
      <path class="qp-hall__path" d="M0 85H122"${DOT}/>` },
  },
};
export const hallBg = k => { const z = HALL.zones[k];
  return `<svg class="qp-hall__bg" viewBox="0 0 ${z.w} ${HALL.H}" width="${z.w}" height="${HALL.H}" aria-hidden="true" focusable="false">${z.bg().trim().replace(/\n\s*/g, '')}</svg>`; };

export const KIT_NAMES = Object.keys(KIT);
