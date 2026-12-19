// The three Sygnet QMS devices drawn as vector artwork: touch kiosk, counter calling pad, LED counter display. They replace the
// catalogue cut-outs of the same devices (160, 180 and 150 px wide in the slides, with garbled key labels), front-facing so
// they stay sharp at any size. Drawn from content/flyers/Sygnet QMS.pdf:
//   kiosk    p19 (body, printer door, scanner, camera); its screen from p5 (Choose Department: the four departments)
//   callpad  p18, the view with all 16 keys plus power (QMS_Basic.docx: "16 physical keys"); the labels are the ones that can be
//            read there. To be confirmed with the client: the words on 4, 8 and 9, and Hold's second word.
//   led      p19 (housing, stand), showing token 014 so it agrees with the TV beside it on the overview page
// Used as ART entries by qms.mjs (data.mjs parts: art: 'kiosk' | 'callpad' | 'led') and by queue.mjs.
import { readFileSync } from 'node:fs';
import { icon } from './ui.mjs';

// the mark and the word SYGNET out of the real logo file (without the small "IoT CONNECT" line)
const LOGO = [...readFileSync(new URL('./brand/sygnet-logo-white.svg', import.meta.url), 'utf8').matchAll(/ d="([^"]+)"/g)].map(m => m[1]);
const logo = (x, y, w, fill, word = LOGO.length) => `<g transform="translate(${x} ${y}) scale(${(w / 229.88).toFixed(4)})" fill="${fill}">${LOGO.slice(0, word).map(d => `<path d="${d}"/>`).join('')}</g>`;
const ico = (name, x, y, s, col) => icon(name).replace('<svg class="ico"', `<svg x="${x}" y="${y}" width="${s}" height="${s}" color="${col}"`);
// one screen icon the site's set does not have (Lucide's bone, 24 grid)
const BONE = (x, y, s, col) => `<g transform="translate(${x} ${y}) scale(${(s / 24).toFixed(3)})" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 10c.7-.7 1.69 0 2.500 0a2.500 2.500 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.500 2.500 0 1 0-5 0c0 .81.7 1.800 0 2.500l-7 7c-.7.7-1.690 0-2.500 0a2.500 2.500 0 0 0 0 5c.280 0 .5.220.5.5a2.500 2.500 0 1 0 5 0c0-.810-.7-1.800 0-2.500Z"/></g>`;
const box = (x, y, w, h, r, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${more}/>`;
const txt = (x, y, size, t, fill, weight = 500, more = '') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="middle"${more}>${t}</text>`;
// every drawing can appear several times on a page: its gradients get ids of their own each time
let n = 0;
const grads = defs => { const k = `dv${++n}`; const id = i => `url(#${k}${i})`; return [id, `<defs>${defs.map(([dir, ...stops], i) => `<linearGradient id="${k}${i}" x1="0" y1="0" x2="${dir === 'v' ? 0 : 1}" y2="${dir === 'h' ? 0 : 1}">${stops.map((c, j) => `<stop offset="${+(j / (stops.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('')}</defs>`]; };

function kiosk() {
  const [g, defs] = grads([['d', '#ffffff', '#f1f3f7', '#dde2ea'], ['h', '#b9c0cc', '#8f98a8'], ['v', '#0a2a78', '#1160c4', '#1c8be8'], ['v', '#aab2bf', '#e3e7ed'], ['v', '#f4f6f9', '#d5dae2']]);
  const tile = (x, y, ic, t) => `${box(x, y, 104, 96, 10, '#ffffff')}${(ic === 'bone' ? BONE : (...a) => ico(ic, ...a))(x + 35, y + 16, 34, '#1a62c8')}${txt(x + 52, y + 78, 14.5, t, '#16235f')}`;
  return `${defs}${box(14, 6, 312, 782, 26, g(1))}${box(4, 4, 312, 782, 26, g(0), ' stroke="#c3cad5" stroke-width="1.5"')}
    <circle cx="160" cy="28" r="4.500" fill="#1b2230"/><circle cx="158.800" cy="26.800" r="1.300" fill="#7c8aa5"/>
    ${box(26, 48, 268, 472, 12, '#0d111b')}${box(36, 58, 248, 452, 4, g(2))}<path d="M36 62a4 4 0 0 1 4-4h240a4 4 0 0 1 4 4v56H36z" fill="#081f5c"/>
    ${logo(93, 66, 142, '#ffffff', 2)}
    ${txt(160, 156, 22, 'Choose department', '#ffffff')}
    ${tile(50, 180, 'heart-pulse', 'Cardiology')}${tile(166, 180, 'bone', 'Orthopedics')}${tile(50, 288, 'user', 'General')}${tile(166, 288, 'flask-conical', 'Laboratory')}
    ${txt(160, 430, 17, 'Touch to get token', '#ffffff')}${ico('pointer', 141, 444, 38, '#ffffff')}
    ${box(38, 562, 124, 176, 8, g(4), ' stroke="#b4bcc9" stroke-width="1.500"')}${box(46, 570, 108, 50, 5, g(3))}${box(58, 590, 84, 7, 3, '#2b3242')}
    <path d="M64 594h72v62l-6-5-6 5-6-5-6 5-6-5-6 5-6-5-6 5-6-5-6 5-6-5-8 5z" fill="#ffffff" stroke="#c9d0da" stroke-width="1"/>${txt(100, 616, 11, 'Token', '#56618a', 400)}${txt(100, 638, 20, 'A-014', '#293681', 600)}
    <path d="M38 676h124" stroke="#c0c7d3" stroke-width="1.500"/>
    ${box(204, 574, 76, 76, 8, '#141923')}${box(214, 584, 56, 56, 3, g(3))}${box(226, 596, 32, 32, 2, '#0b0e15')}<circle cx="242" cy="612" r="6" fill="#27407f"/><circle cx="240" cy="610" r="1.800" fill="#9fb9f2"/>`;
}

function callpad() {
  const [g, defs] = grads([['d', '#ffffff', '#f5f7fa', '#e3e7ee'], ['h', '#c5ccd7', '#a4adbc'], ['v', '#1d55ae', '#0f3c86'], ['v', '#a6d94f', '#86c030']]);
  const key = (x, y, w, h, a, b) => `${box(x, y, w, h, Math.min(w, h) / 2, g(2), ' stroke="#0b2f6c" stroke-width="1"')}${b
    ? `${txt(x + w / 2, y + h / 2 - (h > 60 ? 8 : 4), h > 60 ? 15 : a.length > 7 ? 10 : 11, a, '#ffffff', 600)}${txt(x + w / 2, y + h / 2 + (h > 60 ? 17 : 15), /^\d$/.test(b) ? 18 : h > 60 ? 13 : 10.5, b, /^\d$/.test(b) ? '#ffffff' : '#cfe0fb', 600)}`
    : txt(x + w / 2, y + h / 2 + 8, /^\d$/.test(a) ? 22 : 15, a, '#ffffff', 600)}`;
  const row = (y, ...k) => k.map(([a, b], i) => key(92 + i * 62, y, 54, 54, a, b)).join('');
  const lcd = (y, t) => `<text x="180" y="${y}" font-size="21" font-weight="500" fill="#1f3a0a" text-anchor="middle" textLength="208" lengthAdjust="spacing" xml:space="preserve" style="font-family: var(--font-mono)">${t}</text>`;
  return `${defs}${box(13, 8, 344, 584, 54, g(1))}${box(3, 3, 350, 582, 56, g(0), ' stroke="#c3cad5" stroke-width="1.500"')}${box(13, 13, 330, 562, 47, 'none', ' stroke="#ffffff" stroke-width="3"')}
    ${logo(100, 32, 164, '#1b2a6b', 2)}
    ${box(58, 108, 244, 82, 8, '#3d5f18')}${box(64, 114, 232, 70, 5, g(3))}${lcd(143, 'TOKEN        014')}${lcd(172, 'COUNTER        1')}
    <circle cx="308" cy="234" r="24" fill="${g(2)}" stroke="#0b2f6c"/><path d="M308 222v12M300.500 226.500a11 11 0 1 0 15 0" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
    ${key(22, 274, 60, 88, 'Menu', 'F1')}${key(22, 376, 60, 88, 'Back', 'Delete')}${key(278, 274, 60, 88, 'Next', 'F2')}${key(278, 376, 60, 88, 'Hold')}
    ${row(274, ['Login', '1'], ['Logout', '2'], ['Help', '3'])}${row(341, ['Service', '4'], ['Transfer', '5'], ['Skip', '6'])}${row(408, ['Force', '7'], ['8'], ['9'])}
    ${key(46, 478, 98, 58, 'Set', 'Manual call')}${key(152, 480, 56, 54, 'Finish', '0')}${key(216, 478, 98, 58, 'Call', 'Auto call')}`;
}

// seven segment digit, 54 x 96: a top, b and c right, d bottom, e and f left, g middle
const SEG = { a: '8,0 46,0 38,9 16,9', b: '48,3 52,7 52,44 47,48 42,43 42,11', c: '47,50 52,54 52,89 48,93 42,85 42,55', d: '16,87 38,87 46,96 8,96', e: '7,50 12,55 12,85 6,93 2,89 2,54', f: '6,3 12,11 12,43 7,48 2,44 2,7', g: '14,44 40,44 45,49 40,54 14,54 9,49' };
const ON = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
export const digit = (d, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s}) skewX(-5)">${Object.entries(SEG).map(([k, p]) => `<polygon points="${p}" fill="${ON[d].includes(k) ? '#ff2a1f' : '#3a0b0c'}"/>`).join('')}</g>`;
function led() {
  const [g, defs] = grads([['d', '#3a3f49', '#22252c', '#15171c'], ['h', '#1a1c22', '#0b0c10'], ['h', '#1b1d23', '#34383f', '#1b1d23'], ['v', '#3b3f48', '#1a1c21']]);
  return `${defs}${box(118, 270, 64, 140, 4, g(2))}<path d="M54 398h192l28 44H26z" fill="${g(3)}"/><path d="M26 442h248v14a8 8 0 0 1-8 8H34a8 8 0 0 1-8-8z" fill="#101217"/>
    ${box(14, 10, 284, 272, 28, g(1))}${box(2, 4, 286, 274, 28, g(0), ' stroke="#4a505c" stroke-width="1.500"')}
    ${box(24, 28, 242, 152, 10, '#0a0506', ' stroke="#000000" stroke-width="2"')}
    ${[0, 1, 4].map((d, i) => digit(d, 48 + i * 70, 46, 1.2)).join('')}
    ${logo(61, 190, 180, '#ffffff', 2)}`;
}

export const DEVICES = {
  kiosk: { w: 328, h: 790, d: kiosk },
  callpad: { w: 360, h: 594, d: callpad },
  led: { w: 300, h: 466, d: led },
};
export const DEVICE_ALT = {
  kiosk: 'Sygnet touchscreen token kiosk: a Choose department screen with four services, a printed token in the printer slot and a scanner',
  callpad: 'Sygnet calling pad: a white unit with a two-line LCD showing token 014 at counter 1, a number pad and Next, Call, Menu and Hold keys',
  led: 'Sygnet LED counter display on a desk stand, showing token 014',
};
// the device as an inline picture (queue.mjs; qms.mjs draws it through its own ART)
export const device = k => `<svg class="qart" viewBox="0 0 ${DEVICES[k].w} ${DEVICES[k].h}" width="${DEVICES[k].w}" height="${DEVICES[k].h}" role="img" aria-label="${DEVICE_ALT[k]}">${DEVICES[k].d().trim()}</svg>`;
