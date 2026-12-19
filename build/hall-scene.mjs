// The waiting hall on /products/queue-management-2/ (build/hall.mjs): one isometric drawing, made here from boxes on a floor grid.
// Units are centimetres-ish: x runs down to the right along the back wall, y runs down to the left, z is up. The camera
// (build/hall/hall.js) moves over the drawing; data-s="from-to" marks what shows at which stop. Brand colours only.
import { DEVICES, digit } from './devices.mjs';
import { icon } from './ui.mjs';

const C = { indigo: '#293681', ink: '#1e2762', blue: '#4675d7', action: '#3a66c4', sky: '#94cddd', tint: '#e8f4f8', mist: '#f5ffff', line: '#cde6ee', white: '#ffffff', deep: '#7dbccf' };
const K = Math.sqrt(3) / 2, r1 = n => +n.toFixed(1);
export const at = (x, y, z = 0) => [r1((x - y) * K), r1((x + y) / 2 - z)];
const pts = list => list.map(p => at(...p).join(',')).join(' ');
const poly = (list, fill, more = '') => `<polygon points="${pts(list)}" fill="${fill}"${more}/>`;
// a box with its three visible faces: top, the one towards +y (front left), the one towards +x (front right)
const box = (x, y, z, w, d, h, [top, left, right], more = '') =>
  poly([[x, y + d, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x, y + d, z]], left, more) +
  poly([[x + w, y, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x + w, y, z]], right, more) +
  poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top, more);
// flat drawings laid on a wall or on a surface; the origin is the drawing's top left corner as the viewer sees it
const onY = (x, y, z, s, inner) => { const [a, b] = at(x, y, z); return `<g transform="matrix(${r3(K * s)} ${r3(.5 * s)} 0 ${s} ${a} ${b})">${inner}</g>`; };
const onX = (x, y, z, s, inner) => { const [a, b] = at(x, y, z); return `<g transform="matrix(${r3(K * s)} ${r3(-.5 * s)} 0 ${s} ${a} ${b})">${inner}</g>`; };
const onTop = (x, y, z, s, inner) => { const [a, b] = at(x, y, z); return `<g transform="matrix(${r3(K * s)} ${r3(.5 * s)} ${r3(-K * s)} ${r3(.5 * s)} ${a} ${b})">${inner}</g>`; };
const r3 = n => +n.toFixed(4);
const R = (x, y, w, h, r, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${more}/>`;
const T = (x, y, size, t, fill, more = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}"${more}>${t}</text>`;
const ico = (name, x, y, s, col) => icon(name).replace('<svg class="ico"', `<svg x="${x}" y="${y}" width="${s}" height="${s}" color="${col}"`);
const when = (s, inner) => `<g data-s="${s}"${s.startsWith('0') ? '' : ' style="display:none"'}>${inner}</g>`;
const shade = (x, y, rx, o = .13) => { const [a, b] = at(x, y); return `<ellipse cx="${a}" cy="${b}" rx="${rx}" ry="${r1(rx * .56)}" fill="${C.indigo}" opacity="${o}"/>`; };

// a visitor or an operator: body and head, drawn from the point on the floor
const person = (x, y, body, head, { z = 0, h = 104, w = 44, cls = '' } = {}) => {
  const [a, b] = at(x, y, z), k = w / 2, t = b - h;
  return `<g${cls}><path d="M${r1(a - k * .72)} ${r1(b - 6)}L${r1(a - k)} ${r1(t + 24)}Q${r1(a - k)} ${r1(t)} ${a} ${r1(t)}T${r1(a + k)} ${r1(t + 24)}L${r1(a + k * .72)} ${r1(b - 6)}Q${a} ${r1(b + 7)} ${r1(a - k * .72)} ${r1(b - 6)}Z" fill="${body}"/>
    <path d="M${r1(a + k * .2)} ${r1(t + .6)}Q${r1(a + k)} ${r1(t + 2)} ${r1(a + k)} ${r1(t + 24)}L${r1(a + k * .72)} ${r1(b - 6)}Q${r1(a + k * .5)} ${r1(b - 1)} ${r1(a + k * .3)} ${r1(b)}Z" fill="${C.ink}" opacity=".13"/>
    <circle cx="${a}" cy="${r1(t - 15)}" r="16.5" fill="${head}"/></g>`;
};

// ---------------------------------------------------------------- the room
const X = 1270, Y = 710, H = 300;
function room() {
  const tiles = [];
  for (let x = 90; x < X; x += 90) { const a = at(x, 0), b = at(x, Y); tiles.push(`M${a}L${b}`); }
  for (let y = 80; y < Y; y += 90) { const a = at(0, y), b = at(X, y); tiles.push(`M${a}L${b}`); }
  const [dy0, dy1, dh] = [548, 678, 232];
  return box(-14, -14, -34, X + 14, Y + 14, 34, [C.white, C.blue, C.indigo])
    + `<path d="${tiles.join('')}" fill="none" stroke="${C.tint}" stroke-width="2"/>`
    // back wall (towards +y) and left wall (towards +x), each with a white top edge
    + poly([[0, 0, H], [X, 0, H], [X, 0, 0], [0, 0, 0]], '#d9eef5') + poly([[0, Y, H], [0, 0, H], [0, 0, 0], [0, Y, 0]], '#bfe0ea')
    + poly([[-14, -14, H], [X, -14, H], [X, 0, H], [0, 0, H], [0, Y, H], [-14, Y, H]], C.white)
    + poly([[-14, Y, H], [0, Y, H], [0, Y, 0], [-14, Y, 0]], '#a9d5e2') + poly([[X, -14, H], [X, 0, H], [X, 0, 0], [X, -14, 0]], '#a9d5e2')
    + poly([[0, 0, 16], [X, 0, 16], [X, 0, 0], [0, 0, 0]], C.sky) + poly([[0, Y, 16], [0, 0, 16], [0, 0, 0], [0, Y, 0]], C.deep)
    // the entrance: two glass doors in the left wall, and a mat
    + poly([[0, dy1, dh], [0, dy0, dh], [0, dy0, 0], [0, dy1, 0]], C.indigo)
    + [dy0 + 8, dy0 + 69].map(y => poly([[0, y + 53, dh - 9], [0, y, dh - 9], [0, y, 4], [0, y + 53, 4]], '#e3f5fa') + poly([[0, y + 40, dh - 9], [0, y + 24, dh - 9], [0, y + 4, 4], [0, y + 20, 4]], C.white, ' opacity=".7"')).join('')
    + poly([[26, dy0 + 6, 0], [120, dy0 + 6, 0], [120, dy1 - 6, 0], [26, dy1 - 6, 0]], C.sky, ' opacity=".55"')
    + onX(0, 664, 276, 1, `${T(0, 14, 25, 'Entrance', C.indigo, ' font-weight="600"')}`);
}

// the kiosk is the product drawing itself, standing at the left wall
function kiosk() {
  const y = 372, w = 98, s = w / 320, h = 786 * s, z = 12, d = 30;
  return shade(52, y + w / 2, 58) + poly([[0, y + w, z + h], [d, y + w, z + h], [d, y + w, z], [0, y + w, z]], '#8f98a8')
    + poly([[0, y, z + h], [d, y, z + h], [d, y + w, z + h], [0, y + w, z + h]], '#f4f6f9')
    + onX(d, y + w, z + h + 1, s, DEVICES.kiosk.d());
}

// the smart TV on the back wall: the same three rows at every stop, the latest call marked
function tv() {
  const row = (i, t, n, hot) => `${R(14, 56 + i * 46, 292, 40, 4, hot ? C.sky : '#33429a')}${T(28, 85 + i * 46, 27, t, hot ? C.ink : C.white, ' font-weight="600"')}${T(174, 84 + i * 46, 23, `Counter ${n}`, hot ? C.ink : '#dfe7fb', ' font-weight="500"')}`;
  const list = (rows, hot) => rows.map(([t, n], i) => row(i, t, n, i === hot)).join('');
  const x = 210, z = 262;
  return box(x - 8, 0, z - 208, 336, 12, 212, ['#39425c', '#10141f', '#1b2130'])
    + onY(x, 12, z - 4, 1, `${R(0, 0, 320, 200, 3, C.indigo)}${T(28, 38, 19, 'Token', '#c6d0f0')}${T(174, 38, 19, 'Go to', '#c6d0f0')}
      ${when('0-1', list([['A-013', 1], ['B-009', 2], ['C-021', 3]], 0))}${when('2-3', list([['A-014', 1], ['B-009', 2], ['C-021', 3]], 0))}${when('4-5', list([['A-014', 2], ['A-015', 1], ['C-021', 3]], 0))}`)
    + when('2-2', onY(x + 344, 12, z - 70, 1, `<g class="hl-voice" fill="none" stroke="${C.action}" stroke-width="7" stroke-linecap="round"><path d="M0 22q14 18 0 36"/><path d="M18 8q26 32 0 64"/><path d="M36-6q38 46 0 92"/></g>`));
}

// beam seating, backs towards the viewer; who sits where is fixed
function seats() {
  const SIT = { '0-1': [C.indigo, C.blue], '0-4': [C.sky, C.indigo], '1-0': [C.sky, C.blue], '1-3': [C.blue, C.indigo], '2-1': [C.sky, C.blue], '2-4': [C.indigo, C.sky] };
  let out = '';
  for (let r = 0; r < 3; r++) {
    const y = 212 + r * 116;
    out += poly([[232, y + 6, 0], [578, y + 6, 0], [578, y + 66, 0], [232, y + 66, 0]], C.indigo, ' opacity=".1"');
    out += [262, 542].map(x => box(x, y + 16, 0, 8, 26, 30, [C.ink, C.ink, C.ink])).join('') + box(236, y + 22, 28, 336, 10, 8, [C.ink, C.ink, C.ink]);
    for (let i = 0; i < 5; i++) {
      const x = 236 + i * 68, who = SIT[`${r}-${i}`];
      out += box(x, y, 36, 58, 48, 8, ['#7ea0e6', C.action, C.action]);
      if (who) out += person(x + 29, y + 30, who[0], who[1], { z: 42, h: 66, w: 42 });
      out += box(x, y + 46, 44, 58, 8, 50, ['#a9c0ef', C.blue, C.action]);
    }
  }
  return out;
}

// three counters against the back wall: sign, operator, desk, calling device, counter display
function counters() {
  const led = (x, y, z, num) => box(x + 24, y + 4, z, 12, 10, 16, ['#2a2e37', '#15171c', '#0b0c10']) + box(x, y, z + 16, 76, 16, 50, ['#4a505c', '#1a1c22', '#0b0c10'])
    + onY(x + 5, y + 16, z + 61, 1, `${R(0, 0, 66, 40, 3, '#0a0506')}${num.map(([s, n]) => when(s, [...n].map((d, i) => digit(d, 7 + i * 19, 5, .31)).join(''))).join('')}`);
  const D = [
    ['1', 'Registration', C.blue, C.sky, [['0-1', '013'], ['2-3', '014'], ['4-5', '015']]],
    ['2', 'Billing', C.indigo, C.sky, [['0-3', '009'], ['4-5', '014']]],
    ['3', 'Pharmacy', C.blue, C.indigo, [['0-5', '021']]],
  ];
  return D.map(([n, t, body, head, num], i) => {
    const x = 700 + i * 190, y = 150, w = 164, d = 62, h = 98;
    return onY(x + 2, 0, 268, 1, `${R(0, 0, 172, 42, 6, C.indigo)}${T(14, 31, 27, n, C.sky, ' font-weight="600"')}${T(38, 30, 22, t, C.white, ' font-weight="500"')}`)
      + shade(x + 44, 84, 34) + person(x + 44, 84, body, head, { h: 112 })
      + poly([[x - 4, y + d, 0], [x + w + 14, y + d, 0], [x + w + 14, y + d + 20, 0], [x - 4, y + d + 20, 0]], C.indigo, ' opacity=".1"')
      + box(x, y, 0, w, d, h, [C.white, '#e8f4f8', C.sky]) + box(x - 5, y - 4, h, w + 10, d + 10, 8, [C.white, C.sky, C.deep])
      + onY(x + 14, y + d, h - 18, 1, `${R(0, 0, w - 28, 58, 4, C.sky, ' opacity=".35"')}`)
      // the operator's side: a calling pad at counters 1 and 3, a screen at counter 2
      + (i === 1 ? box(x + 14, y + 12, h + 8, 60, 6, 42, ['#4c587f', C.indigo, C.ink]) : onTop(x + 16, y + 2, h + 9, .125, `<g>${DEVICES.callpad.d()}</g>`))
      + led(x + 88, y + 38, h + 8, num);
  }).join('');
}

const plant = (x, y) => { const [a, b] = at(x, y, 44); return shade(x, y, 30) + box(x - 17, y - 17, 0, 34, 34, 44, [C.ink, C.white, C.line])
  + [[-22, -34, -38], [22, -36, 36], [-10, -56, -14], [12, -60, 14], [0, -44, 0]].map(([dx, dy, rot], i) => `<ellipse cx="${a + dx * .8}" cy="${b + dy * .8}" rx="11" ry="32" transform="rotate(${rot} ${a + dx * .8} ${b + dy * .8})" fill="${[C.deep, C.sky, C.blue, C.deep, C.sky][i]}"/>`).join(''); };

// the head office: a second floor plate to the right, with the reports on its wall (no figures on the screen)
const OX = 1620, OY = -40, OW = 430, OD = 400;
function office() {
  const x = OX, y = OY, hh = 270;
  const chart = `${R(0, 0, 300, 176, 4, C.mist)}${R(0, 0, 44, 176, 4, C.indigo)}${[0, 1, 2, 3].map(i => R(11, 18 + i * 22, 22, 5, 2, '#8fa3dd')).join('')}
    ${[0, 1, 2].map(i => `${R(56 + i * 80, 14, 70, 34, 4, C.white, ` stroke="${C.line}"`)}${R(64 + i * 80, 22, 34, 5, 2, C.sky)}${R(64 + i * 80, 33, 22, 7, 3, C.indigo)}`).join('')}
    ${R(56, 58, 144, 104, 4, C.white, ` stroke="${C.line}"`)}<path d="M66 146h124M66 122h124M66 98h124" stroke="${C.tint}" stroke-width="2"/><path d="M66 140l22-18 20 8 24-30 22 12 34-32" fill="none" stroke="${C.action}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    ${R(208, 58, 80, 104, 4, C.white, ` stroke="${C.line}"`)}${[[18, C.indigo], [32, C.blue], [26, C.sky], [44, C.action]].map(([v, c], i) => R(218 + i * 16, 152 - v * 1.6, 10, v * 1.600, 2, c)).join('')}`;
  return box(x - 14, y - 14, -34, OW + 14, OD + 14, 34, [C.white, C.blue, C.indigo])
    + poly([[x, y, hh], [x + OW, y, hh], [x + OW, y, 0], [x, y, 0]], '#d9eef5') + poly([[x, y + OD, hh], [x, y, hh], [x, y, 0], [x, y + OD, 0]], '#bfe0ea')
    + poly([[x - 14, y - 14, hh], [x + OW, y - 14, hh], [x + OW, y, hh], [x, y, hh], [x, y + OD, hh], [x - 14, y + OD, hh]], C.white)
    + poly([[x - 14, y + OD, hh], [x, y + OD, hh], [x, y + OD, 0], [x - 14, y + OD, 0]], '#a9d5e2') + poly([[x + OW, y - 14, hh], [x + OW, y, hh], [x + OW, y, 0], [x + OW, y - 14, 0]], '#a9d5e2')
    + poly([[x, y, 16], [x + OW, y, 16], [x + OW, y, 0], [x, y, 0]], C.sky) + poly([[x, y + OD, 16], [x, y, 16], [x, y, 0], [x, y + OD, 0]], C.deep)
    + onX(x, y + OD - 20, 236, 1, T(0, 14, 25, 'Head office', C.indigo, ' font-weight="600"'))
    + box(x + 56, y, 62, 316, 10, 190, ['#39425c', '#10141f', '#1b2130']) + onY(x + 64, y + 10, 245, 1, chart)
    + poly([[x + 90, y + 190, 0], [x + 340, y + 190, 0], [x + 340, y + 290, 0], [x + 90, y + 290, 0]], C.indigo, ' opacity=".1"')
    + person(x + 170, y + 150, C.blue, C.indigo, { h: 108 })
    + [[96, 186], [300, 186], [96, 252], [300, 252]].map(([a, b]) => box(x + a, y + b, 0, 8, 8, 70, [C.ink, C.indigo, C.ink])).join('') + box(x + 84, y + 178, 70, 236, 92, 10, [C.white, C.sky, C.deep])
    + box(x + 138, y + 200, 80, 74, 5, 48, ['#4c587f', C.indigo, C.ink]) + box(x + 138, y + 205, 80, 74, 34, 3, ['#dfe7fb', C.blue, C.ink])
    + plant(x + 380, y + 60);
}

// ---------------------------------------------------------------- the visitor's way, stop by stop (floor points), and the link to head office
export const ROUTE = [
  [[90, 612]],
  [[90, 612], [160, 612], [160, 410]],
  [[160, 410], [160, 612], [640, 612], [640, 420]],
  [[640, 420], [640, 335], [716, 335]],
  [[716, 335], [906, 335]],
  [[906, 335]],
].map(leg => leg.map(([x, y]) => at(x, y)));
const way = list => `M${list.map(([x, y]) => at(x, y).join(' ')).join('L')}`;
const FLOORWAY = way([[90, 612], [640, 612], [640, 335], [906, 335]]) + way([[160, 612], [160, 410]]);
const LINK = way([[X + 2, 110], [OX - 16, 110]]);

// where the camera looks at each stop (scene point) and how close it goes; n: the same for a narrow screen, where the ticket is
// under the drawing instead of beside it. The opening view is worked out from the screen (hall.js)
export const STOPS = [
  { p: [0, 0], k: 0, n: [0, 0, 0] },
  { p: at(30, 500, 110), k: 1.62, n: [-285, 165, .95] },
  { p: at(440, 235, 90), k: 1.12, n: [300, 165, .93] },
  { p: at(790, 200, 110), k: 1.6, n: [455, 395, 1.25] },
  { p: at(930, 200, 110), k: 1.45, n: [615, 490, 1.25] },
  { p: at(OX + 190, OY + 190, 80), k: 1.2, n: [1450, 865, .74] },
];

export const hallScene = () => `<svg class="hl-scene" role="img" aria-label="A waiting hall from above: the entrance and the token kiosk on the left, rows of seats facing a display on the wall, three counters with operators and counter displays, and the head office with its reports on the right" focusable="false">
<g data-cam transform="translate(850 290) scale(.5)">
  <g data-link><path d="${LINK}" fill="none" stroke="${C.sky}" stroke-width="10"/><path class="hl-pulse" d="${LINK}" fill="none" stroke="${C.action}" stroke-width="10" stroke-linecap="round"/></g>
  ${room()}
  <path d="${FLOORWAY}" fill="none" stroke="${C.action}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray=".1 16"/>
  ${tv()}${counters()}${kiosk()}${seats()}${person(330, 660, C.sky, C.indigo)}${plant(60, 60)}${plant(1215, 655)}
  ${office()}
  <g data-visitor transform="translate(${ROUTE[0][0].join(' ')})">
    <ellipse cx="0" cy="0" rx="34" ry="19" fill="${C.indigo}" opacity=".16"/>
    <g transform="translate(${at(0, 0).map(n => -n).join(' ')})">${person(0, 0, C.action, C.ink)}</g>
    <g class="hl-flag"><path d="M-58-212h104l10 10v28l-10 10H8l-8 12-8-12h-50l-10-10v-28z" fill="${C.white}" stroke="${C.action}" stroke-width="3" stroke-linejoin="round"/>${T(-6, -177, 30, 'A-014', C.indigo, ' font-weight="600" text-anchor="middle"')}</g>
  </g>
</g></svg>`;
