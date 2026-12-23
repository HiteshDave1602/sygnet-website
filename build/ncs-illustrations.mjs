// Nurse Call System page (build/ncs-page.mjs) only: the illustration kit. Every device on that page is drawn here in code
// (no photographs, 2026-12-22 brief): the client has no clean product pictures that match the four configurations.
// The helpers are a copy of the Queue Management kit's (build/qms-illustrations.mjs, left untouched), with their own
// gradient ids ("npg-*", defined ONCE per page in DEFS and placed at the top of main by ncs-page.mjs).
// Colours: ONLY values that already exist in the site's built styles (brand tokens, the neutrals, and the reds, greens,
// yellow, orange, pink and blue already in site.css / the kit's CSS), used as fills, gradient stops or with opacity.
// Drawn to the client's document "Nurse Call System Models & Features" (content in ncs-page.mjs):
//   pendant, switch2, switch4, attend, codeBlue    the bed switches and special switches (2.1)
//   door (state / cycle)                            the four-section LED door indicator (2.2)
//   ledStation (rooms), lcdStation, tile (state)    the LED and LCD nurse stations and one LCD bed tile (2.3)
//   pull (adv)                                      the basic and advanced bathroom pull cords (3)
//   server (team, msg), dashboard, escalation, forward, apps, phoneAlert, deviceMap   reporting servers (4-6)
//   wiring, floors                                  communication options and the distributed architecture (7)
// Words inside a drawing are words the page already shows. No room, bed or patient values are drawn (bars stand in).
import { esc } from './ui.mjs';

export const C = {
  indigo: '#293681', ink: '#1e2762', blue: '#4675d7', action: '#3a66c4', sky: '#94cddd', tint: '#e8f4f8', mist: '#f5ffff',
  line: '#cde6ee', muted: '#3f4a78', white: '#ffffff', panel: '#121733', panelIn: '#0a0d1d',
  black: '#000000', k1: '#111111', k2: '#1b1b1b', g6: '#595959', g5: '#6b6b6b', g3: '#a3a3a3', g2: '#cfd6e4', g1: '#e9eef6',
  g0: '#eef1f6', g00: '#f4f4f4', indigoHi: '#34439a', blueDeep: '#2a4ca6', skyHi: '#b9e0ea', dark: '#222c68', slate: '#25303a',
  // the call colours of the document's door indicator and LCD tile tables, each a value the site already uses
  red: '#d92d20', redHi: '#f87171', green: '#15803d', greenHi: '#4cc38a', yellow: '#fbbf24', orange: '#e8571f',
  pink: '#ffb4b4', codeBlue: '#1a4be0', codeBlueDeep: '#13245a', ok: '#2f9e5b',
};
const n = v => +(+v).toFixed(1);
const R = (x, y, w, h, rx, fill, more = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" fill="${fill}"${more}/>`;
const T = (x, y, size, s, fill = C.indigo, more = '') => `<text x="${n(x)}" y="${n(y)}" font-size="${size}" fill="${fill}"${more}>${esc(s)}</text>`;
const MID = ' text-anchor="middle"';
const BOLD = ' font-weight="600"';
const OUT = (w = 2.5, c = C.indigo) => ` stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
const EDGE = (w = 1.5) => OUT(w, C.g2);
const poly = (pts, fill, more = '') => `<polygon points="${pts.map(([x, y]) => `${n(x)},${n(y)}`).join(' ')}" fill="${fill}"${more}/>`;
const hexPts = (x, y, r) => [[0, -1], [.866, -.5], [.866, .5], [0, 1], [-.866, .5], [-.866, -.5]].map(([a, b]) => [x + a * r, y + b * r]);
const mark = (x, y, r, col = C.sky) => `${poly(hexPts(x, y, r), 'none', ` stroke="${col}" stroke-width="${n(r * .22)}"`)}${poly(hexPts(x, y, r * .45), col)}`;
const line = (d, col = C.g3, w = 2, more = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
const dash = (d, col = C.action, w = 2) => line(d, col, w, ' stroke-dasharray="5 5"');

// ---------------------------------------------------------------- shared gradients (defined once a page: DEFS)
const G = k => `url(#npg-${k})`;
const stops = list => list.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`).join('');
const lin = (id, list, [x1, y1, x2, y2] = [0, 0, 0, 1]) => `<linearGradient id="npg-${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`;
const rad = (id, list, more = '') => `<radialGradient id="npg-${id}"${more}>${stops(list)}</radialGradient>`;
export const DEFS = `<svg class="np-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>${[
  lin('bezel', [[0, C.k2], [.55, C.k1], [1, C.black]]),
  lin('shell', [[0, C.white], [.55, C.g0], [1, C.g2]]),
  lin('side', [[0, C.g2], [1, C.g3]]),
  lin('indigo', [[0, C.indigoHi], [1, C.ink]]),
  lin('action', [[0, C.blue], [1, C.blueDeep]]),
  lin('key', [[0, C.white], [1, C.tint]]),
  lin('screen', [[0, C.mist], [1, C.tint]]),
  lin('dark', [[0, C.dark], [1, C.panel]]),
  lin('metal', [[0, C.g3], [.5, C.g00], [1, C.g5]], [0, 0, 1, 0]),
  lin('glass', [[0, C.white, .5], [.42, C.white, .08], [.43, C.white, 0], [1, C.white, 0]], [0, 0, 1, 1]),
  lin('blue', [[0, C.blue], [1, C.codeBlue]]),
  rad('floor', [[0, C.indigo, .3], [.6, C.indigo, .1], [1, C.indigo, 0]]),
  rad('btn', [[0, C.blue], [1, C.blueDeep]], ' fx=".38" fy=".3"'),
].join('')}</defs></svg>`;

const floor = (cx, cy, rx, ry = rx * .12) => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(Math.max(5, ry))}" fill="${G('floor')}"/>`;
// a body with depth: its darker edge a few units down and right, then the face
const slab = (x, y, w, h, rx, face = G('shell'), d = 6) => `${R(x + d * .7, y + d, w, h, rx, G('side'))}${R(x, y, w, h, rx, face, EDGE())}`;
const glass = (x, y, w, h) => poly([[x, y], [x + w * .62, y], [x, y + h * .9]], G('glass'));
// a key: a darker base for depth, the face, a highlight along its top
const key = (x, y, w, h, rx, face = G('key'), base = C.g2, more = EDGE(1)) => `${R(x, y + 2.2, w, h, rx, base)}${R(x, y, w, h, rx, face, more)}${R(x + 3, y + 1.6, w - 6, Math.min(4, h * .18), 2, C.white, ' opacity=".7"')}`;
const dot = (x, y, r, fill) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"/>`;
// an LED: a lit one gets a soft ring of its own colour
const led = (x, y, r, col) => col ? `${dot(x, y, r * 1.7, col)}`.replace('/>', ' opacity=".22"/>') + dot(x, y, r, col) + dot(x - r * .3, y - r * .3, r * .32, C.white).replace('/>', ' opacity=".6"/>') : `${dot(x, y, r, C.g2)}${dot(x, y, r * .62, C.g1)}`;
export const person = (x, y, s = 1, col = C.blue, head = C.indigo) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(9 * s)}" fill="${head}"/><path d="M${n(x - 15 * s)} ${n(y + 40 * s)}v-12a${n(15 * s)} ${n(15 * s)} 0 0 1 ${n(30 * s)} 0v12z" fill="${col}"/>`;
// the call colour of each state, as the document's tables give it
const CALL = { call: C.red, attend: C.green, hk: C.yellow, bath: C.red, blue: C.codeBlue };

const KIT = {};

// ---------------------------------------------------------------- 2.1 bed switches
// single call pendant: a handheld body on a cable, a Call button and a Clear key, the RJ-11 plug in a wall socket
KIT.pendant = { w: 200, h: 240, d: () => `${floor(100, 230, 70)}
  ${slab(14, 186, 70, 40, 7)}${R(31, 197, 36, 20, 3, C.k2)}${R(37, 191, 24, 16, 2, G('shell'), EDGE(1))}
  ${line('M100 170C100 206 52 168 49 192', C.g5, 4)}
  ${slab(70, 14, 60, 158, 30)}${R(80, 24, 40, 6, 3, C.white, ' opacity=".8"')}
  <circle cx="100" cy="62" r="21" fill="${C.g2}"/><circle cx="100" cy="60" r="21" fill="${G('btn')}"/>${T(100, 64, 11, 'Call', C.white, MID + BOLD)}
  ${key(80, 100, 40, 24, 9)}${T(100, 116, 10, 'Clear', C.indigo, MID + BOLD)}
  ${mark(100, 150, 7, C.sky)}` };

// two-call bed switch on the bed head panel: Call, Attend, Clear and the socket for an extra pendant
const plate3 = (x0, labels, dots) => labels.map((l, i) => `${key(x0 + i * 71, 60, 58, 44, 9)}${dot(x0 + i * 71 + 29, 82, 6, dots[i])}${T(x0 + i * 71 + 29, 126, 11, l, C.indigo, MID + BOLD)}`).join('');
KIT.switch2 = { w: 260, h: 190, d: () => `${floor(130, 180, 116)}${slab(16, 16, 228, 136, 14)}
  ${mark(36, 36, 8, C.sky)}<circle cx="222" cy="36" r="8" fill="${C.k2}" stroke="${C.g3}" stroke-width="2"/>
  ${plate3(30, ['Call', 'Attend', 'Clear'], [C.red, C.green, C.g3])}` };

// four-call bed switch: Nurse Call, Attend, Code Blue and Housekeeping, each with the colour it shows
const quad = (labels, dots) => labels.map((l, i) => { const x = 32 + (i % 2) * 112, y = 56 + Math.floor(i / 2) * 52;
  return `${key(x, y, 104, 40, 9)}${dot(x + 16, y + 20, 6, dots[i])}${T(x + 28, y + 24, 10.5, l, C.indigo, BOLD)}`; }).join('');
KIT.switch4 = { w: 280, h: 200, d: () => `${floor(140, 190, 124)}${slab(14, 14, 252, 156, 14)}
  ${mark(34, 34, 8, C.sky)}<circle cx="244" cy="34" r="8" fill="${C.k2}" stroke="${C.g3}" stroke-width="2"/>
  ${quad(['Nurse Call', 'Attend', 'Code Blue', 'Housekeeping'], [C.red, C.green, C.codeBlue, C.yellow])}` };

// attend / acknowledge switch: a nurse button and a housekeeping button
KIT.attend = { w: 240, h: 180, d: () => `${floor(120, 170, 104)}${slab(16, 16, 208, 132, 14)}
  ${T(120, 44, 11, 'Acknowledge', C.muted, MID + BOLD)}
  ${key(34, 58, 80, 44, 9)}${dot(74, 80, 6, C.green)}${key(126, 58, 80, 44, 9)}${dot(166, 80, 6, C.yellow)}
  ${T(74, 124, 11, 'Nurse', C.indigo, MID + BOLD)}${T(166, 124, 11, 'Housekeeping', C.indigo, MID + BOLD)}` };

// standalone Code Blue switch: a large Code Blue button and a Clear button
KIT.codeBlue = { w: 220, h: 200, d: () => `${floor(110, 190, 96)}${slab(20, 14, 180, 160, 14)}
  ${key(40, 34, 140, 66, 12, G('blue'), C.codeBlueDeep, '')}${T(110, 73, 16, 'Code Blue', C.white, MID + BOLD)}
  ${key(70, 118, 80, 36, 10)}${T(110, 141, 12, 'Clear', C.indigo, MID + BOLD)}` };

// ---------------------------------------------------------------- 2.2 door indicator
// four sections above the door. state: call (first red), attend (second green), hk (third yellow), bath (all red),
// blue (all blue), off. cycle: all five states stacked for the page's CSS to step through (the first shows without it)
const SECT = { call: [C.red, 0, 0, 0], attend: [0, C.green, 0, 0], hk: [0, 0, C.yellow, 0], bath: [C.red, C.red, C.red, C.red], blue: [C.codeBlue, C.codeBlue, C.codeBlue, C.codeBlue], off: [0, 0, 0, 0] };
const sections = s => SECT[s].map((c, i) => { const x = 74 + i * 34.5;
  return c ? `${R(x - 3, 26, 36, 26, 5, c, ' opacity=".28"')}${R(x, 29, 30, 20, 3, c)}${R(x + 3, 31, 24, 4, 2, C.white, ' opacity=".35"')}` : R(x, 29, 30, 20, 3, C.slate); }).join('');
export const DOOR_STATES = ['call', 'attend', 'hk', 'bath', 'blue'];
KIT.door = { w: 280, h: 260, d: ({ state = 'call', cycle = false } = {}) => `${R(0, 0, 280, 250, 12, G('screen'))}${R(0, 246, 280, 6, 3, C.g2)}
  ${R(82, 76, 116, 174, 4, C.g2)}${R(92, 86, 96, 164, 3, G('shell'), EDGE())}${R(104, 100, 72, 56, 3, 'none', EDGE(1.5))}${R(104, 172, 72, 64, 3, 'none', EDGE(1.5))}
  ${R(168, 162, 7, 24, 3, G('metal'))}
  ${slab(66, 21, 148, 36, 8, G('bezel'), 4)}
  ${cycle ? `<g class="na-cyc">${DOOR_STATES.map(s => `<g class="na-cyc__s${s === 'bath' || s === 'blue' ? ' na-blink' : ''}">${sections(s)}</g>`).join('')}</g>` : sections(state)}` };

// ---------------------------------------------------------------- 2.3 nurse stations
// LED nurse station: a vertical panel, two columns of rooms, two LEDs a room. rooms: 8, 16 or 24. lit: room -> [led, led]
// (a sample: one call, an attend, two different calls, a Code Blue)
const LIT = { 2: [C.red, C.red], 3: [C.green, C.green], 5: [C.red, C.yellow], 7: [C.codeBlue, C.codeBlue] };
KIT.ledStation = { w: 220, h: 320, d: ({ rooms = 16, lit = LIT } = {}) => { const per = rooms / 2, top = 56, area = 232, step = area / per;
  const fs = Math.min(11, step * .58), r = Math.min(7, step * .3);
  let rows = '';
  for (let c = 0; c < 2; c++) for (let k = 0; k < per; k++) { const room = c * per + k + 1, x = 36 + c * 82, y = top + k * step + step / 2, l = lit[room] || [];
    rows += `${T(x + 10, y + fs * .36, fs, String(room), C.muted, MID + BOLD)}${led(x + 34, y, r, l[0])}${led(x + 56, y, r, l[1])}`; }
  return `${floor(110, 312, 92)}${slab(20, 10, 180, 290, 12)}${R(32, 20, 156, 24, 6, G('indigo'))}${mark(46, 32, 6, C.sky)}${R(60, 29, 60, 6, 3, C.white, ' opacity=".5"')}
  ${R(109, top, 2, area, 1, C.g2)}${rows}`; } };

// LCD nurse station: a monitor showing 30 bed tiles, on a stand, with its Display Driver Unit beside it
const TILE = { 1: 'call', 4: 'attend', 8: 'hk', 13: 'help', 17: 'blue', 22: 'call', 26: 'attend' };
const TILE_FILL = { call: C.red, attend: C.green, hk: C.orange, help: C.pink, blue: C.codeBlue, bath: C.red };
const tileMini = (x, y, w, h, s) => { const f = TILE_FILL[s], light = !f || s === 'help';
  const ink = light ? C.indigo : C.white;
  return `${R(x, y, w, h, 3, f || C.white, f ? '' : EDGE(1))}${R(x + 4, y + 5, w * .56, 4, 2, ink, ' opacity=".7"')}${R(x + 4, y + 12, w * .34, 3, 1.5, ink, ' opacity=".45"')}${f ? R(x + w - 15, y + h - 8, 11, 4, 2, ink, ' opacity=".8"') : ''}`; };
KIT.lcdStation = { w: 360, h: 270, d: ({ tiles = TILE, ddu = true } = {}) => { const tw = (300 - 8 - 5 * 4) / 6, th = (180 - 8 - 4 * 4) / 5;
  let grid = '';
  for (let i = 0; i < 30; i++) grid += tileMini(34 + (i % 6) * (tw + 4), 24 + Math.floor(i / 6) * (th + 4), tw, th, tiles[i]);
  return `${floor(180, 258, 156)}${R(168, 206, 24, 34, 3, G('metal'))}${R(128, 234, 104, 10, 5, G('metal'))}
  ${R(20, 10, 320, 200, 10, G('bezel'))}${R(30, 20, 300, 180, 4, C.g0)}${grid}${glass(30, 20, 300, 180)}
  ${ddu ? `${line('M300 210C300 226 290 230 284 236', C.g5, 3)}${slab(262, 230, 84, 26, 6, G('dark'), 4)}${dot(276, 243, 3.5, C.greenHi)}${R(288, 240, 46, 5, 2.5, C.white, ' opacity=".25"')}` : ''}`; } };

// one LCD bed tile, large: name and details as bars, the call timer, the bathroom and housekeeping icons.
// state: idle (white / grey), call (red), attend (green), hk (orange, housekeeping icon lit), bath (red, bathroom icon
// lit), help (pink), blue (Code Blue)
KIT.tile = { w: 220, h: 160, d: ({ state = 'call' } = {}) => { const f = TILE_FILL[state], light = !f || state === 'help', ink = light ? C.indigo : C.white;
  const ico = (x, on, glyph) => `${R(x, 104, 30, 30, 7, on ? C.white : (light ? C.g1 : C.white), on ? OUT(2, C.indigo) : ` opacity="${light ? 1 : .3}"`)}${glyph(x + 15, 119, on ? C.indigo : (light ? C.g3 : C.white))}`;
  const drop = (x, y, c) => `<path d="M${x} ${y - 9}c5 7 7 10 7 13a7 7 0 0 1-14 0c0-3 2-6 7-13z" fill="${c}"/>`;
  const bucket = (x, y, c) => `<path d="M${x - 8} ${y - 5}h16l-2.5 13h-11z" fill="${c}"/>${line(`M${x - 7} ${y - 5}q7 -9 14 0`, c, 2)}`;
  return `${floor(110, 152, 96)}${R(12, 12, 196, 132, 12, f || C.white, f ? '' : EDGE(2))}
  ${R(28, 30, 112, 10, 5, ink, ' opacity=".85"')}${R(28, 50, 70, 7, 3.5, ink, ' opacity=".55"')}${R(28, 66, 90, 7, 3.5, ink, ' opacity=".55"')}${R(28, 82, 56, 7, 3.5, ink, ' opacity=".55"')}
  <circle cx="176" cy="42" r="15" fill="none" stroke="${ink}" stroke-width="2.5" opacity="${f ? .95 : .4}"/>${line('M176 34v8l6 4', ink, 2.5, ` opacity="${f ? .95 : .4}"`)}
  ${ico(28, state === 'bath', drop)}${ico(66, state === 'hk', bucket)}`; } };

// ---------------------------------------------------------------- 3. bathroom pull cord
// basic: the cord's call goes to the bed switch; adv: its own bathroom calling unit on the wall
KIT.pull = { w: 280, h: 230, d: ({ adv = false } = {}) => `${R(0, 0, 280, 222, 12, G('screen'))}${R(0, 14, 280, 5, 2, C.g2)}
  ${slab(52, 19, 36, 14, 4)}${line('M70 33V150', C.g5, 2)}${poly([[58, 150], [82, 150], [70, 172]], C.indigo)}${dot(70, 158, 3, C.white)}
  ${adv
    ? `${dash('M88 26H218V70')}${slab(176, 70, 84, 100, 10)}${R(190, 84, 56, 34, 5, G('dark'))}${dot(204, 101, 6, C.red)}${R(216, 97, 22, 7, 3.5, C.white, ' opacity=".45"')}${key(196, 132, 44, 22, 8)}`
    : `${dash('M88 26H222V104')}${slab(180, 104, 84, 62, 10)}${[0, 1, 2].map(i => `${key(190 + i * 24, 122, 18, 26, 5)}`).join('')}`}` };

// ---------------------------------------------------------------- 4-6. reporting servers, apps and maps
// a server (tower) with a monitor of reports (shapes only). team: several users above it (multi-user);
// msg: two message bubbles (SMS / WhatsApp notifications, drawn as plain bubbles, no logos)
KIT.server = { w: 340, h: 250, d: ({ team = false, msg = false } = {}) => `${floor(170, 238, 156)}
  ${slab(24, 64, 70, 160, 8, G('dark'), 5)}${[0, 1, 2].map(i => R(34, 80 + i * 14, 50, 6, 3, C.white, ' opacity=".18"')).join('')}${dot(42, 204, 3.5, C.greenHi)}
  ${R(110, 40, 200, 132, 8, G('bezel'))}${R(118, 48, 184, 114, 3, C.mist)}${R(128, 58, 80, 7, 3.5, C.indigo)}
  ${[34, 58, 44, 72, 52, 80].map((h, i) => R(132 + i * 26, 150 - h, 16, h, 2, i % 2 ? C.sky : C.action)).join('')}
  ${R(196, 172, 28, 28, 3, G('metal'))}${R(166, 198, 88, 9, 4, G('metal'))}
  ${team ? `${person(36, 16, .62, C.sky)}${person(59, 8, .72)}${person(82, 16, .62, C.sky)}` : person(59, 12, .78)}
  ${msg ? `${R(256, 4, 76, 34, 12, C.white, EDGE(1.5))}${poly([[270, 37], [282, 37], [268, 48]], C.white)}${R(268, 15, 50, 5, 2.5, C.action, ' opacity=".7"')}${R(268, 25, 34, 5, 2.5, C.sky)}
    ${R(282, 48, 52, 26, 10, C.action)}${R(292, 58, 32, 5, 2.5, C.white, ' opacity=".8"')}` : ''}` };

// the centralized monitoring dashboard in a browser: cards and a chart, shapes only
KIT.dashboard = { w: 340, h: 230, d: () => `${floor(170, 222, 150)}${R(10, 10, 320, 200, 12, C.white, EDGE(2))}${R(10, 10, 320, 26, 12, C.g0)}${R(10, 30, 320, 6, 0, C.g0)}
  ${[0, 1, 2].map(i => dot(28 + i * 14, 23, 4, C.g2)).join('')}
  ${[0, 1, 2, 3].map(i => `${R(24 + i * 76, 48, 66, 44, 6, i === 3 ? C.indigo : C.tint)}${R(32 + i * 76, 58, 34, 5, 2.5, i === 3 ? C.white : C.muted, ' opacity=".6"')}${R(32 + i * 76, 72, 22, 10, 3, i === 3 ? C.sky : C.action)}`).join('')}
  ${R(24, 104, 190, 92, 6, C.mist, EDGE(1))}${[40, 58, 30, 66, 48, 74, 54].map((h, i) => R(38 + i * 24, 186 - h, 14, h, 2, i % 3 ? C.action : C.sky)).join('')}
  ${R(226, 104, 90, 92, 6, C.mist, EDGE(1))}${[0, 1, 2, 3].map(i => `${dot(240, 120 + i * 20, 4, i === 2 ? C.red : C.ok)}${R(250, 117 + i * 20, 52, 6, 3, C.g2)}`).join('')}` };

// automatic escalation: a clock, then the two levels (the document's own words)
KIT.escalation = { w: 340, h: 200, d: () => `${floor(170, 192, 150)}
  <circle cx="54" cy="100" r="38" fill="${C.white}" stroke="${C.indigo}" stroke-width="4"/>${line('M54 76v24l16 10', C.indigo, 4)}${dot(54, 100, 4, C.indigo)}
  ${line('M98 100h14', C.action, 3)}${line('M112 60v80', C.action, 3)}${line('M112 60h12M112 140h12', C.action, 3)}
  ${R(126, 30, 200, 60, 10, C.white, EDGE(2))}${person(152, 44, .62, C.sky)}${T(176, 56, 13, '5 minutes', C.indigo, BOLD)}${T(176, 76, 11.5, 'Nursing Manager', C.muted)}
  ${R(126, 110, 200, 60, 10, C.white, EDGE(2))}${person(152, 124, .62)}${T(176, 136, 13, '10 minutes', C.indigo, BOLD)}${T(176, 156, 11.5, 'Hospital Admin', C.muted)}` };

// inter-station call forwarding: from Nurse Station 5 to Nurse Station 6, which shows a popup
const miniLcd = (x, y, hot) => `${R(x, y, 130, 86, 8, G('bezel'))}${R(x + 6, y + 6, 118, 74, 3, C.g0)}${[0, 1, 2, 3, 4, 5].map(i => R(x + 10 + (i % 3) * 38, y + 10 + Math.floor(i / 3) * 34, 34, 30, 3, i === hot ? C.red : C.white, i === hot ? '' : EDGE(1))).join('')}${R(x + 52, y + 86, 26, 12, 2, G('metal'))}${R(x + 36, y + 96, 58, 6, 3, G('metal'))}`;
KIT.forward = { w: 360, h: 210, d: () => `${floor(180, 200, 166)}
  ${miniLcd(14, 54, 1)}${miniLcd(216, 54, -1)}
  ${R(232, 70, 98, 46, 8, C.white, OUT(2.5, C.action))}${R(242, 80, 22, 26, 3, C.red)}${R(272, 82, 48, 6, 3, C.indigo)}${R(272, 96, 32, 6, 3, C.sky)}
  ${line('M146 74C178 28 206 28 228 66', C.action, 3)}${poly([[222, 56], [236, 70], [218, 72]], C.action)}
  ${person(180, 2, .7)}
  ${T(79, 182, 12, 'Nurse Station 5', C.indigo, MID + BOLD)}${T(281, 182, 12, 'Nurse Station 6', C.indigo, MID + BOLD)}` };

// a phone body with a screen; inner: what the screen shows
const phone = (x, y, w, h, inner) => `${R(x, y, w, h, 14, G('dark'))}${R(x + 6, y + 12, w - 12, h - 24, 7, C.white)}${inner}${R(x + w / 2 - 12, y + 4, 24, 4, 2, C.white, ' opacity=".25"')}`;
// the three staff apps: nursing, housekeeping and Code Blue
KIT.apps = { w: 360, h: 250, d: () => { const app = (x, col, label, ink = C.white) => phone(x, 20, 100, 200, `${R(x + 6, 32, 88, 40, 7, col)}${R(x + 6, 60, 88, 12, 0, col)}${T(x + 50, 57, 11, label, ink, MID + BOLD)}${[0, 1, 2].map(i => `${R(x + 14, 86 + i * 34, 72, 26, 6, C.g0)}${R(x + 22, 94 + i * 34, 40, 5, 2.5, C.muted, ' opacity=".55"')}${R(x + 22, 103 + i * 34, 26, 4, 2, C.g3)}`).join('')}`);
  return `${floor(180, 240, 160)}${app(14, C.action, 'Nursing')}${app(130, C.yellow, 'Housekeeping', C.indigo)}${app(246, C.codeBlue, 'Code Blue')}`; } };

// a Code Blue alert on a staff phone: the alert, then floor, room, bed and station as bars; vibration marks
KIT.phoneAlert = { w: 170, h: 290, d: () => `${floor(85, 282, 62)}
  ${line('M18 96l-8 8 8 8-8 8 8 8', C.action, 3)}${line('M152 96l8 8-8 8 8 8-8 8', C.action, 3)}
  ${phone(30, 10, 110, 262, `${R(36, 22, 98, 82, 7, G('blue'))}${R(36, 80, 98, 24, 0, C.codeBlue)}${poly([[85, 32], [101, 60], [69, 60]], C.white)}${T(85, 57, 16, '!', C.codeBlue, MID + BOLD)}${T(85, 90, 14, 'Code Blue', C.white, MID + BOLD)}
    ${['Floor', 'Room', 'Bed', 'Station'].map((l, i) => `${T(44, 128 + i * 28, 10, l, C.muted, BOLD)}${R(88, 120 + i * 28, 38, 9, 4.5, C.g1)}`).join('')}${R(48, 232, 74, 22, 11, C.action)}`)}` };

// the device health map: hospital, floors, nurse stations, rooms, devices; one device in the fault colour
KIT.deviceMap = { w: 360, h: 260, d: () => { const box = (cx, y, w, label, fill, ink) => `${R(cx - w / 2, y, w, 26, 7, fill, fill === C.white ? EDGE(1.5) : '')}${T(cx, y + 17, 11, label, ink, MID + BOLD)}`;
  const rooms = [48, 132, 228, 312];
  return `${floor(180, 252, 160)}
  ${line('M180 40V58M90 58H270M90 58V76M270 58V76M90 102V120M270 102V120')}${line(rooms.map((x, i) => `M${i < 2 ? 90 : 270} 146V158H${x}V174`).join(''))}
  ${line(rooms.map(x => `M${x} 200V210M${x - 20} 210H${x + 20}M${x - 20} 210V222M${x} 210V222M${x + 20} 210V222`).join(''))}
  ${box(180, 14, 110, 'Hospital', C.indigo, C.white)}${box(90, 76, 92, 'Floor', C.action, C.white)}${box(270, 76, 92, 'Floor', C.action, C.white)}
  ${box(90, 120, 112, 'Nurse Station', C.sky, C.indigo)}${box(270, 120, 112, 'Nurse Station', C.sky, C.indigo)}
  ${rooms.map(x => box(x, 174, 64, 'Room', C.white, C.indigo)).join('')}
  ${rooms.map((x, i) => [-20, 0, 20].map((d, k) => dot(x + d, 230, 7, i === 2 && k === 1 ? C.red : C.ok)).join('')).join('')}`; } };

// ---------------------------------------------------------------- 7. connectivity and architecture
// RS485 wired (a cable through the devices) and Wi-Fi wireless (a router and waves)
const waves = (x, y, s = 1, col = C.action) => `<path d="M${x - 14 * s} ${y - 6 * s}a${20 * s} ${20 * s} 0 0 1 ${28 * s} 0M${x - 24 * s} ${y - 15 * s}a${34 * s} ${34 * s} 0 0 1 ${48 * s} 0M${x - 34 * s} ${y - 24 * s}a${48 * s} ${48 * s} 0 0 1 ${68 * s} 0" fill="none" stroke="${col}" stroke-width="${n(3 * s)}" stroke-linecap="round"/>`;
KIT.wiring = { w: 360, h: 220, d: () => `${floor(180, 212, 166)}${R(178, 14, 2, 170, 1, C.g2)}
  ${line('M40 72V150H140V96M90 150V110', C.indigo, 4)}
  ${slab(16, 28, 48, 64, 6)}${[0, 1, 2, 3].map(i => `${dot(30, 40 + i * 13, 3, i === 1 ? C.red : C.g2)}${dot(44, 40 + i * 13, 3, i === 1 ? C.red : C.g2)}`).join('')}
  ${slab(70, 86, 40, 28, 5)}${dot(90, 100, 5, C.red)}${slab(118, 70, 44, 28, 5, G('bezel'), 3)}${R(124, 78, 32, 12, 2, C.slate)}${R(124, 78, 8, 12, 2, C.red)}
  ${T(90, 190, 14, 'RS485', C.indigo, MID + BOLD)}
  ${slab(240, 118, 70, 30, 6)}${dot(256, 133, 3.5, C.greenHi)}${dot(268, 133, 3.5, C.greenHi)}${line('M256 118V96M294 118V96', C.g5, 3)}
  ${waves(275, 84)}
  ${slab(206, 52, 30, 22, 4)}${slab(318, 52, 30, 22, 4)}${slab(206, 158, 30, 22, 4, G('bezel'), 3)}${slab(318, 158, 30, 22, 4)}
  ${T(275, 206, 14, 'Wi-Fi', C.indigo, MID + BOLD)}` };

// three floors, each with its own nurse station; the reporting server outside, joined by dashed (optional) links
KIT.floors = { w: 360, h: 270, d: () => `${floor(150, 262, 150)}
  ${poly([[20, 46], [150, 8], [280, 46]], G('indigo'))}${R(28, 46, 244, 210, 4, G('shell'), EDGE(2))}
  ${[0, 1, 2].map(k => { const y = 58 + k * 66;
    return `${R(40, y, 220, 56, 4, C.mist, EDGE(1))}${R(52, y + 10, 52, 34, 4, G('bezel'))}${R(56, y + 14, 44, 26, 2, C.g0)}${[0, 1, 2, 3].map(i => R(59 + (i % 2) * 20, y + 17 + Math.floor(i / 2) * 11, 18, 9, 1.5, i === k ? C.red : C.white)).join('')}
      ${[0, 1, 2, 3, 4].map(i => `${R(120 + i * 27, y + 22, 20, 14, 3, C.white, EDGE(1))}${R(120 + i * 27, y + 18, 8, 5, 2, C.sky)}`).join('')}
      ${dash(`M260 ${y + 28}H300`, C.action, 2)}`; }).join('')}
  ${dash('M300 86V218', C.action, 2)}
  ${slab(302, 118, 46, 76, 6, G('dark'), 4)}${[0, 1, 2].map(i => R(310, 130 + i * 12, 30, 5, 2.5, C.white, ' opacity=".2"')).join('')}${dot(316, 180, 3, C.greenHi)}` };

// ---------------------------------------------------------------- the model cards and the hero
KIT.tierBasic = { w: 360, h: 260, d: () => `${place('ledStation', 22, 4, 152, { rooms: 16 })}${place('pendant', 176, 8, 96)}${place('switch2', 232, 132, 124)}` };
KIT.tierAdvanced = { w: 360, h: 260, d: () => `${place('ledStation', 8, 4, 148, { rooms: 24 })}${place('door', 164, 4, 132, { state: 'blue' })}${place('switch4', 168, 136, 180)}` };
KIT.tierStandard = { w: 360, h: 260, d: () => `${place('lcdStation', 2, 14, 252)}${place('server', 210, 104, 146)}` };
KIT.tierEnterprise = { w: 360, h: 260, d: () => `${place('lcdStation', 2, 2, 228)}${place('server', 120, 142, 156, { team: true, msg: true })}${place('phoneAlert', 268, 34, 88)}` };
// the three layers of the system (document section 11)
KIT.layer1 = { w: 360, h: 230, d: () => `${place('door', 6, 6, 150, { state: 'attend' })}${place('switch4', 150, 30, 200)}${place('pendant', 8, 120, 92)}` };
KIT.layer2 = { w: 360, h: 230, d: () => `${place('ledStation', 10, 4, 136, { rooms: 8 })}${place('lcdStation', 132, 30, 226)}` };
KIT.layer3 = { w: 360, h: 230, d: () => `${place('server', 0, 24, 250, { team: true, msg: true })}${place('phoneAlert', 250, 18, 104)}` };

// ---------------------------------------------------------------- composing
// a device inside another drawing (decorative: the outer drawing carries the label)
export function place(name, x, y, w, opts) {
  const a = KIT[name];
  if (!a) throw new Error(`NCS illustration not found: ${name}`);
  return `<svg x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(w * a.h / a.w)}" viewBox="0 0 ${a.w} ${a.h}" overflow="visible">${a.d(opts || undefined).trim()}</svg>`;
}
// a drawing on its own: role="img" with its own label
export function art(name, label, { opts, cls = '' } = {}) {
  const a = KIT[name];
  if (!a) throw new Error(`NCS illustration not found: ${name}`);
  if (!label) throw new Error(`NCS illustration needs a label: ${name}`);
  return `<svg class="na${cls ? ' ' + cls : ''}" viewBox="0 0 ${a.w} ${a.h}" width="${a.w}" height="${a.h}" role="img" aria-label="${esc(label)}">${a.d(opts || undefined).trim().replace(/\n\s*/g, '')}</svg>`;
}
export const KIT_NAMES = Object.keys(KIT);
