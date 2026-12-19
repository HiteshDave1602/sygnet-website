// Queue Management System page only (pages.mjs qmsPage): the product presentation inside each tier panel, rendered from
// one template for all three tiers. Content: data.mjs (the QMS product's range[]: parts, steps, flow). Styles and script:
// build/qms/qms.css and build/qms/qms.js, copied to /assets/qms/ and loaded on this page only.
//   qmsScene   hero showcase: the tier's parts on a Mist ground, numbered
//   qmsSteps   how it works, four steps with chevrons
//   qmsFlow    system diagram (inline SVG: a wide one, and a vertical one below 1024px) and the same flow as a text list
//   qmsCards   component cards; "View details" content sits in <details> and qms.js opens it in the shared dialog
//   qmsPlan    typical set-up, a waiting area from above
// Every picture carries its corner tag. The drawings are line art in the brand colours, never made to look like a photo.
//   Basic and Enterprise also have (client brief 2026-12-16; Pro does not, it keeps qmsCards):
//   qmsExplorer  the components as a selector: picture gallery with a lightbox beside the facts
//   qmsModels, qmsBenefits   Basic: display models, benefits;  qmsReports, qmsPlans, qmsPlaces   Enterprise
import { createRequire } from 'node:module';
import { QMS_REFERENCE_IMAGES } from './data.mjs';
import { esc, icon } from './ui.mjs';
import { DEVICES, DEVICE_ALT } from './devices.mjs';

const C = { indigo: '#293681', blue: '#4675d7', action: '#3a66c4', sky: '#94cddd', tint: '#e8f4f8', mist: '#f5ffff', line: '#cde6ee', muted: '#3f4a78' };
const hexPts = (x, y, r) => [[0, -1], [.866, -.5], [.866, .5], [0, 1], [-.866, .5], [-.866, -.5]].map(([a, b]) => `${+(x + a * r).toFixed(1)},${+(y + b * r).toFixed(1)}`).join(' ');
const cutPts = (x, y, w, h, c) => `${x + c},${y} ${x + w - c},${y} ${x + w},${y + c} ${x + w},${y + h - c} ${x + w - c},${y + h} ${x + c},${y + h} ${x},${y + h - c} ${x},${y + c}`;
const R = (x, y, w, h, r, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${more}/>`;
const T = (x, y, size, t, fill = C.indigo, more = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}"${more}>${esc(t)}</text>`;
const MID = ' text-anchor="middle"';
const LINE = ` stroke="${C.indigo}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const mark = (x, y, r, col = C.blue) => `<polygon points="${hexPts(x, y, r)}" fill="none" stroke="${col}" stroke-width="2.5"/><polygon points="${hexPts(x, y, r * .5)}" fill="${col}"/>`;
const lineIcon = (name, x, y, s, col) => icon(name).replace('<svg class="ico"', `<svg x="${x}" y="${y}" width="${s}" height="${s}" color="${col}"`);

// ---------------------------------------------------------------- line illustrations (parts with no clean picture)
const browserBar = (x, y, w) => `${R(x, y, w, 18, 0, C.tint)}<circle cx="${x + 11}" cy="${y + 9}" r="3" fill="${C.sky}"/><circle cx="${x + 21}" cy="${y + 9}" r="3" fill="${C.sky}"/>${R(x + 32, y + 5, w - 42, 8, 4, '#ffffff')}`;
const tokenRows = (x, y, w, n) => Array.from({ length: n }, (_, i) => `${R(x, y + i * 30, w, 24, 4, i ? '#ffffff' : C.sky)}${R(x + 10, y + i * 30 + 8, +(w * .34).toFixed(1), 8, 4, i ? C.line : C.indigo)}${R(+(x + w * .62).toFixed(1), y + i * 30 + 8, +(w * .26).toFixed(1), 8, 4, i ? C.line : C.indigo)}`).join('');
const waves = (x, y) => `<path d="M${x} ${y - 8}q8 8 0 16M${x + 9} ${y - 15}q15 15 0 30M${x + 18} ${y - 22}q22 22 0 44" fill="none" stroke="${C.blue}" stroke-width="3" stroke-linecap="round"/>`;
const tv = inner => `${R(6, 6, 368, 218, 12, C.indigo)}${R(16, 16, 348, 198, 4, C.mist)}${inner}${R(150, 224, 80, 10, 0, C.indigo)}${R(112, 234, 156, 8, 4, C.indigo)}${waves(382, 114)}`;
const ART = {
  ...DEVICES,
  dispenser: { w: 250, h: 350, d: () => `
    <polygon points="${cutPts(30, 8, 190, 300, 18)}" fill="#ffffff"${LINE}/>
    <path d="M32 70h186" stroke="${C.line}" stroke-width="2"/>${mark(125, 40, 19)}
    ${[0, 1, 2, 3].map(r => [0, 1].map(c => `${R(50 + c * 80, 86 + r * 32, 70, 23, 5, C.tint, ` stroke="${C.indigo}" stroke-width="1.8"`)}<circle cx="${63 + c * 80}" cy="${97.5 + r * 32}" r="5" fill="${C.blue}"/>${R(75 + c * 80, 94 + r * 32, 34, 7, 3.5, C.sky)}`).join('')).join('')}
    ${R(62, 228, 126, 13, 6, C.indigo)}
    <path d="M76 236h98v86l-9.800-7-9.800 7-9.800-7-9.800 7-9.800-7-9.800 7-9.800-7-9.800 7-9.800-7-9.800 7z" fill="#ffffff"${LINE}/>
    ${T(125, 262, 14, 'Token', C.muted, MID)}${T(125, 294, 30, '001', C.indigo, MID + ' font-weight="600"')}` },
  tvAd: { w: 412, h: 248, d: () => tv(`${R(16, 16, 150, 198, 0, C.sky)}${lineIcon('megaphone', 67, 78, 48, C.indigo)}${T(91, 150, 15, 'Advertisement', C.indigo, MID)}
    ${T(190, 44, 15, 'Token', C.muted)}${T(286, 44, 15, 'Counter', C.muted)}${tokenRows(180, 56, 172, 5)}`) },
  tvFull: { w: 412, h: 248, d: () => tv(`${browserBar(16, 16, 348)}${T(40, 58, 15, 'Token', C.muted)}${T(228, 58, 15, 'Counter', C.muted)}${tokenRows(30, 68, 320, 4)}`) },
  counterTab: { w: 300, h: 236, d: () => `
    <path d="M118 190h64l14 34H104z" fill="${C.sky}"${LINE}/>${R(8, 8, 284, 186, 16, '#ffffff', LINE)}${R(24, 24, 252, 154, 6, C.indigo)}
    ${T(150, 62, 22, 'Counter 1', '#ffffff', MID)}<path d="M60 78h180" stroke="${C.sky}" stroke-width="2"/>${T(150, 142, 56, 'A-001', '#ffffff', MID + ' font-weight="600"')}` },
  server: { w: 280, h: 236, d: () => `
    <path d="M226 190v28H140" fill="none"${LINE}/><circle cx="134" cy="218" r="7" fill="${C.blue}"/><path d="M62 190v10h34v-10M184 190v10h20v-10" fill="${C.indigo}"/>
    <polygon points="${cutPts(20, 60, 240, 130, 16)}" fill="#ffffff"${LINE}/><path d="M22 152h236" stroke="${C.line}" stroke-width="2"/>${mark(70, 106, 25)}
    ${[0, 1, 2, 3, 4].map(i => `<path d="M${134 + i * 20} 84v44" stroke="${C.sky}" stroke-width="6" stroke-linecap="round"/>`).join('')}
    <circle cx="44" cy="171" r="6" fill="${C.blue}"/>${R(62, 166, 40, 10, 3, C.indigo)}${R(112, 166, 40, 10, 3, C.indigo)}` },
  browserKiosk: { w: 230, h: 350, d: () => `
    ${R(84, 296, 62, 46, 4, C.sky, LINE)}${R(12, 8, 206, 300, 18, '#ffffff', LINE)}${R(26, 26, 178, 264, 6, C.mist)}${browserBar(26, 26, 178)}
    ${mark(115, 74, 15)}${T(115, 116, 17, 'Select a service', C.indigo, MID + ' font-weight="500"')}
    ${[0, 1, 2, 3].map(i => `${R(42, 132 + i * 37, 146, 28, 6, i ? C.tint : C.action)}${R(54, 142 + i * 37, 76, 8, 4, i ? C.indigo : '#ffffff')}`).join('')}` },
  browserCall: { w: 380, h: 244, d: () => `
    ${R(46, 8, 288, 200, 12, C.indigo)}${R(58, 20, 264, 172, 3, C.mist)}${browserBar(58, 20, 264)}
    ${tokenRows(72, 50, 136, 4)}${R(222, 50, 86, 54, 6, C.tint)}${T(265, 73, 13, 'Counter 1', C.indigo, MID)}${R(240, 84, 50, 8, 4, C.sky)}
    ${R(222, 114, 86, 32, 6, C.action)}${T(265, 135, 14, 'Next token', '#ffffff', MID)}
    <path d="M10 206h360l-16 26H26z" fill="#ffffff"${LINE}/><path d="M158 206h64l-6 9h-52z" fill="${C.sky}"/>` },
};
export const art = p => {
  const a = ART[p.art];
  if (!a) throw new Error(`QMS illustration not found: ${p.art}`);
  return `<svg class="qart" viewBox="0 0 ${a.w} ${a.h}" width="${a.w}" height="${a.h}" role="img" aria-label="${esc(p.alt || DEVICE_ALT[p.art])}">${a.d().trim()}</svg>`;
};
// a data.mjs picture, [source, caption, alt, tag]: 'ref:' a reference picture (build/qms/img), 'cat:' a catalogue one, 'art' the part's drawing
const REF = createRequire(import.meta.url)('./qms/images.json');
const shown = pic => !!pic && (QMS_REFERENCE_IMAGES || !pic[0].startsWith('ref:'));
function picture([src, , alt], part, img, eager) {
  if (src === 'art') return art(part);
  if (src.startsWith('cat:')) return img(src.slice(4), { alt, eager });
  const m = REF[src.slice(4)];
  if (!m) throw new Error(`QMS reference picture not found: ${src}`);
  return `<img src="/assets/qms/img/${src.slice(4)}.webp" alt="${esc(alt)}" width="${m.w}" height="${m.h}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}
const picTag = ([src, , , t], part) => t || (src.startsWith('ref:') ? 'Reference image' : part.tag);
const tag = t => `<span class="qtag">${esc(t)}</span>`;
const HEXN = '<svg viewBox="0 0 28 32" aria-hidden="true"><polygon points="14,1 27,8.5 27,23.5 14,31 1,23.5 1,8.5"/></svg>';
const num = n => `<span class="qnum">${HEXN}<b>${n}</b></span>`;
const h3 = (id, t) => `<h3 class="qh" id="${id}">${esc(t)}</h3>`;

// ---------------------------------------------------------------- hero showcase (keeps .bv__media: the viewer's script looks for it)
const scenePic = p => shown(p.scene);
export const qmsScene = (m, img, eager) => `<div class="bv__media qscene qscene--${m.id}" role="group" aria-label="${esc(`The parts of ${m.name}`)}">
      <svg class="qscene__bg" viewBox="0 0 1100 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="${C.sky}"><path d="M-60 470 260 285l320 185 320-185 320 185" stroke-opacity=".26" stroke-width="46"/><path d="M-60 590 260 405l320 185 320-185 320 185" stroke-opacity=".16" stroke-width="46"/><polygon points="${hexPts(985, 120, 150)}" stroke-opacity=".28" stroke-width="20"/><polygon points="${hexPts(985, 120, 90)}" stroke-opacity=".2" stroke-width="12"/></g></svg>
      ${m.parts.map((p, i) => `<figure class="qobj qobj--${i + 1}">
        <div class="qobj__pic">${scenePic(p) ? picture([p.scene[0], '', p.scene[1]], p, img, eager) : p.img ? img(p.img, { eager }) : art(p)}</div>
        <figcaption>${num(i + 1)}<span class="qobj__n">${esc(p.label || p.name)}</span>${tag(scenePic(p) ? 'Reference image' : p.tag)}</figcaption>
      </figure>`).join('\n      ')}
    </div>`;

// ---------------------------------------------------------------- how it works
export const qmsSteps = m => `<section class="qblock" aria-labelledby="${m.id}-how">
      ${h3(`${m.id}-how`, 'How it works')}
      <ol class="qsteps${m.steps.length === 5 ? ' qsteps--5' : ''}">${m.steps.map(([ic, t, x]) => `<li><span class="qsteps__ico">${icon(ic)}</span><b>${esc(t)}</b><span>${esc(x)}</span></li>`).join('')}</ol>
    </section>`;

// ---------------------------------------------------------------- system diagram
const chev = (x, y, down) => [0, 1, 2].map(i => down
  ? `<path d="M${x - 11} ${y + i * 10 - 13}l11 7 11-7" opacity="${[.35, .65, 1][i]}"/>`
  : `<path d="M${x + i * 10 - 13} ${y - 11}l7 11-7 11" opacity="${[.35, .65, 1][i]}"/>`).join('');
const chevs = inner => `<g fill="none" stroke="${C.action}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`;
const lines = (label, x, y, size, more = '', fill = C.indigo) => {
  const l = label.split('|'), y0 = y - (l.length - 1) * size * .6 + size * .35;
  return `<text font-size="${size}" fill="${fill}"${more}>${l.map((t, i) => `<tspan x="${x}" y="${+(y0 + i * size * 1.2).toFixed(1)}">${esc(t)}</tspan>`).join(' ')}</text>`;
};
const node = ([ic, label], x, y) => `<polygon points="${hexPts(x + 24, y, 25)}" fill="${C.tint}" stroke="${C.blue}" stroke-width="1.8"/>${lineIcon(ic, x + 13, y - 11, 22, C.indigo)}${lines(label, x + 60, y, 16, ' font-weight="500"')}`;
const hubNode = ([ic, label], x, y, r) => `<polygon points="${hexPts(x, y, r + 9)}" fill="none" stroke="${C.sky}" stroke-width="3"/><polygon points="${hexPts(x, y, r)}" fill="${C.indigo}"/>${lineIcon(ic, x - 17, y - 44, 34, '#ffffff')}${lines(label, x, y + 18, 16, MID + ' font-weight="500"', '#ffffff')}`;
const svgWrap = (m, cls, w, h, inner) => `<svg class="qflow__svg ${cls}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="${m.id}-${cls}-t ${m.id}-${cls}-d"><title id="${m.id}-${cls}-t">${esc(`${m.name}: system diagram`)}</title><desc id="${m.id}-${cls}-d">${esc(m.flow.desc)}</desc>${inner}</svg>`;

function flowWide(m) {
  const S = m.flow.stages, gap = 58, ROW = 66, hubW = 170, pw = S.length === 3 ? 270 : 226;
  const ph = n => n * ROW + 20, body = Math.max(ph(Math.max(...S.map(s => s.nodes.length))), S.some(s => s.hub) ? 210 : 0), mid = 40 + body / 2;
  const W = S.reduce((a, s) => a + (s.hub ? hubW : pw), 0) + gap * (S.length - 1) + 4;
  const bus = m.flow.bus, H = 40 + body + (bus ? 106 : 8);
  let x = 2, out = '', arrows = '';
  S.forEach((s, i) => {
    const w = s.hub ? hubW : pw, h = ph(s.nodes.length), cx = x + w / 2, top = mid - h / 2;
    if (bus) out += `<path d="M${cx} ${top + h}V${40 + body + 48}" stroke="${C.blue}" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/>`;
    if (s.hub) out += T(cx, mid - 100, 14, s.t, C.muted, MID) + hubNode(s.nodes[0], cx, mid, 74);
    else {
      out += T(x + 4, top - 12, 14, s.t, C.muted);
      out += `<polygon points="${cutPts(x, top, w, h, 12)}" fill="#ffffff" stroke="${C.line}" stroke-width="2"/>`;
      out += s.nodes.map((n, k) => node(n, x + 16, top + 10 + ROW * (k + .5))).join('');
    }
    if (i < S.length - 1) arrows += chev(x + w + gap / 2, mid, false);
    x += w + gap;
  });
  if (bus) {
    const y = 40 + body + 48, cw = (W - 4) / bus.length;
    out += `<polygon points="${cutPts(2, y, W - 4, 54, 12)}" fill="${C.indigo}"/>` + bus.map(([ic, t], k) => `${lineIcon(ic, +(cw * (k + .5) - 84).toFixed(1), y + 16, 22, C.sky)}${T(+(cw * (k + .5) - 52).toFixed(1), y + 33, 16, t, '#ffffff', ' font-weight="500"')}`).join('');
  }
  return svgWrap(m, 'qflow__wide', W, H, out + chevs(arrows));
}
function flowTall(m) {
  const S = m.flow.stages, W = 300, ROW = 58;
  let y = 4, out = '', arrows = '';
  S.forEach((s, i) => {
    if (s.hub) { out += hubNode(s.nodes[0], W / 2, y + 88, 74); y += 176; }
    else {
      const h = s.nodes.length * ROW + 38;
      out += `<polygon points="${cutPts(2, y, W - 4, h, 12)}" fill="#ffffff" stroke="${C.line}" stroke-width="2"/>${T(18, y + 26, 14, s.t, C.muted)}`;
      out += s.nodes.map((n, k) => node(n, 18, y + 32 + ROW * (k + .5))).join('');
      y += h;
    }
    if (i < S.length - 1) { arrows += chev(W / 2, y + 27, true); y += 50; }
  });
  if (m.flow.bus) {
    const h = m.flow.bus.length * 40 + 16;
    out += `<path d="M${W / 2} ${y + 3}v20" stroke="${C.blue}" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round"/>`;
    y += 24;
    out += `<polygon points="${cutPts(2, y, W - 4, h, 12)}" fill="${C.indigo}"/>` + m.flow.bus.map(([ic, t], k) => `${lineIcon(ic, 24, y + 17 + k * 40, 22, C.sky)}${T(60, y + 34 + k * 40, 16, t, '#ffffff', ' font-weight="500"')}`).join('');
    y += h;
  }
  return svgWrap(m, 'qflow__tall', W, y + 4, out + chevs(arrows));
}
const flat = t => t.replace(/\|/g, ' ');
export const qmsFlow = m => `<section class="qblock" aria-labelledby="${m.id}-sys">
      ${h3(`${m.id}-sys`, 'How the system fits together')}
      <figure class="qfig qflow">${tag('Illustrative diagram')}
        ${flowWide(m)}
        ${flowTall(m)}
        <figcaption><ol class="qflow__txt" aria-label="The flow in words">${m.flow.stages.map(s => `<li><b>${esc(s.t)}:</b> ${esc(s.nodes.map(n => flat(n[1])).join(', '))}</li>`).join('')}${m.flow.bus ? `<li><b>Communication:</b> ${esc(m.flow.bus.map(b => b[1]).join(', '))}</li>` : ''}</ol></figcaption>
      </figure>
    </section>`;

// ---------------------------------------------------------------- component cards and their details
const detail = ([h, items]) => `<div class="qd__sec"><h5 class="qd__h">${esc(h)}</h5>${Array.isArray(items[0])
  ? `<dl class="qhw">${items.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`
  : `<ul class="qcomp__pts">${items.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`}</div>`;
export const qmsCards = (m, img) => `<section class="qblock" aria-labelledby="${m.id}-parts">
      ${h3(`${m.id}-parts`, 'Components')}
      ${m.partsNote ? `<p class="qtier__note">${esc(m.partsNote)}</p>` : ''}
      <ul class="qcards qcards--${m.parts.length}">
      ${m.parts.map((p, i) => `<li class="qcard" data-qcard data-tier="${esc(m.name)}">
        <div class="qcard__media">${tag(p.tag)}${p.img ? img(p.img) : art(p)}</div>
        <div class="qcard__body">
          <div class="qcard__head">${num(i + 1)}<h4 class="qcomp__t">${esc(p.name)}</h4></div>
          <p class="qcard__line">${esc(p.line)}</p>
          <ul class="qcomp__pts">${p.facts.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
          <button class="btn btn--secondary qcard__btn" type="button" aria-haspopup="dialog" aria-label="View details: ${esc(p.name)}" hidden>View details</button>
          <details class="qcard__more"><summary>View details</summary><div class="qd">${p.details.map(detail).join('')}</div></details>
        </div>
      </li>`).join('\n      ')}
      </ul>
    </section>`;
// ---------------------------------------------------------------- Basic and Enterprise: components as a selector
// Without script every component and every picture is in view; qms.js shows one of each and opens pictures in the lightbox
const REF_NOTE = 'Pictures tagged "Reference image" show other makers\' equipment and screens, with sample data. They show the type of unit, not the Sygnet product.';
const gallery = (p, img, name) => {
  let pics = p.gallery.filter(g => g[0] !== 'art' && shown(g));
  if (!pics.length) pics = [['art', p.name, '']];
  return `<div class="qgal" data-qgal>
          <div class="qgal__stage">
            ${pics.map(g => `<figure class="qgal__pic"><div class="qgal__img">${picture(g, p, img)}</div>${tag(picTag(g, p))}<figcaption>${esc(g[1])}</figcaption></figure>`).join('\n            ')}
            <button class="qgal__zoom" type="button" data-qzoom aria-haspopup="dialog" aria-label="Enlarge picture: ${esc(name)}" hidden>${icon('maximize-2')}</button>
          </div>
          ${pics.length > 1 ? `<div class="qgal__thumbs" role="group" aria-label="Pictures: ${esc(name)}" hidden>${pics.map((g, i) => `<button type="button" aria-pressed="${i === 0}" aria-label="${esc(g[1])}">${picture([g[0], '', ''], p, img)}</button>`).join('')}</div>` : ''}
        </div>`;
};
export const qmsExplorer = (m, img) => `<section class="qblock" aria-labelledby="${m.id}-parts">
      ${h3(`${m.id}-parts`, 'Components')}
      ${m.partsNote ? `<p class="qtier__note">${esc(m.partsNote)}</p>` : ''}
      <div class="qx" data-qx>
        <div class="qx__nav" role="group" aria-label="Choose a component" style="--n: ${m.parts.length}" hidden>${m.parts.map((p, i) => `<button type="button" aria-pressed="${i === 0}" aria-controls="${m.id}-part-${i + 1}">${num(i + 1)}<span>${esc(p.label || p.name)}</span></button>`).join('')}</div>
        ${m.parts.map((p, i) => `<article class="qx__part" id="${m.id}-part-${i + 1}" data-qcard data-tier="${esc(m.name)}">
        ${gallery(p, img, p.name)}
        <div class="qx__txt">
          <h4 class="qcomp__t">${esc(p.name)}</h4>
          <p class="qcard__line">${esc(p.line)}</p>
          <ul class="qcomp__pts">${p.facts.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
          <button class="btn btn--secondary qcard__btn" type="button" aria-haspopup="dialog" aria-label="All specifications: ${esc(p.name)}" hidden>All specifications</button>
          <details class="qcard__more"><summary>All specifications</summary><div class="qd">${p.details.map(detail).join('')}</div></details>
        </div>
      </article>`).join('\n        ')}
      </div>
      ${QMS_REFERENCE_IMAGES ? `<p class="qref">${esc(REF_NOTE)}</p>` : ''}
    </section>`;

// Basic: one card a display model. A model with no Sygnet picture shows its name alone when the reference pictures are off
export const qmsModels = (m, img) => `<section class="qblock" aria-labelledby="${m.id}-models">
      ${h3(`${m.id}-models`, 'Display models')}
      <div class="qmods">${m.models.map(g => `
        <div class="qmods__grp"><h4 class="bv__label">${esc(g.t)}</h4><p class="qtier__note">${esc(g.x)}</p>
        <ul class="qmods__row" style="--n: ${g.list.length}">${g.list.map(([code, pic, specs]) => `
          <li class="qmod">${shown(pic) ? `<div class="qmod__pic">${picture(pic, {}, img)}</div>${tag(picTag(pic, {}))}` : ''}
            <h5 class="qmod__t">${esc(code)}</h5>
            <dl class="qhw">${specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></li>`).join('')}
        </ul></div>`).join('')}
      </div>
    </section>`;

export const qmsBenefits = m => `<section class="qblock" aria-labelledby="${m.id}-ben">
      ${h3(`${m.id}-ben`, 'What it gives your counters')}
      <ul class="qben">${m.benefits.map(([ic, t, x]) => `<li>${icon(ic)}<b>${esc(t)}</b><span>${esc(x)}</span></li>`).join('')}</ul>
    </section>`;

// Enterprise: the report list, by what it measures. No figures
export const qmsReports = m => `<section class="qblock" aria-labelledby="${m.id}-rep">
      ${h3(`${m.id}-rep`, 'Reports for every branch')}
      <div class="qrep">
        <p class="qrep__lead">One company admin account compares branches, departments and counters, and shows which ones need attention.</p>
        <div class="qrep__grps">${m.reports.map(([ic, t, list]) => `<div><h4>${icon(ic)}${esc(t)}</h4><ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>
      </div>
    </section>`;

export const qmsPlans = (m, href) => `<section class="qblock" aria-labelledby="${m.id}-plans">
      ${h3(`${m.id}-plans`, 'Annual subscription, by number of counters')}
      <p class="qtier__note">Every counter is licensed. Choose the slab that covers all your branches.</p>
      <ul class="qplans">${m.plans.map(([t, x]) => `<li><b>${esc(t)}</b><span>${esc(x)}</span><a class="link" href="${href}" aria-label="Request pricing: ${esc(t.toLowerCase())}">Request pricing</a></li>`).join('')}</ul>
    </section>`;

export const qmsPlaces = (m, img) => m.places.some(shown) ? `<ul class="qplaces">${m.places.filter(shown).map(g => `<li><div class="qplaces__pic">${picture([g[0], '', g[2]], {}, img)}${tag('Reference image')}</div><b>${esc(g[1])}</b></li>`).join('')}</ul>` : '';

// the chips under them: only the places with no picture above
export const qmsSectors = m => m.sectors ? m.sectors.filter(t => !m.places.some(g => shown(g) && g[1] === t)) : m.fits;

// the pictures of the open gallery, large
export const qmsZoom = () => `<dialog class="bdlg qzoom" id="qms-zoom" aria-label="Picture">
  <div class="qzoom__box">
    <button class="bdlg__x" type="button" data-qzoom-close aria-label="Close">${icon('x')}</button>
    <div class="qzoom__pic"></div>
    <div class="qzoom__bar"><button type="button" data-qzoom-step="-1" aria-label="Previous picture">${icon('chevron-left')}</button><p role="status"></p><button type="button" data-qzoom-step="1" aria-label="Next picture">${icon('chevron-right')}</button></div>
  </div>
</dialog>`;

// one dialog for all cards: qms.js moves the card's .qd into it, and back when it closes
export const qmsDialog = () => `<dialog class="bdlg qdlg" id="qms-details" aria-labelledby="qdlg-h">
  <div class="qdlg__box">
    <button class="bdlg__x" type="button" data-qdlg-close aria-label="Close">${icon('x')}</button>
    <div class="bdlg__head"><p class="eyebrow" data-qdlg-tier></p><h4 class="qdlg__t" id="qdlg-h">Details</h4></div>
    <div class="qdlg__body" tabindex="0" role="region" aria-labelledby="qdlg-h"></div>
  </div>
</dialog>`;

// ---------------------------------------------------------------- typical set-up, from above
// where each part stands (part number -> marker x, y in the drawing) and the words for it in the key
const PLAN_AT = { 1: [112, 318], 2: [550, 102], 3: [244, 76], 4: [390, 92], 5: [464, 447] };
const PLAN_WORDS = ['At the entrance', 'With the operator at each counter', 'On the waiting area wall', 'At each counter'];
const PLAN_FIFTH = { pro: 'On the premises', enterprise: 'In the Sygnet cloud, opened in a browser' };
function planSvg(m) {
  const seat = (x, y) => `${R(x, y, 30, 26, 6, '#ffffff', ` stroke="${C.sky}" stroke-width="2.5"`)}<path d="M${x + 3} ${y + 27}h24" stroke="${C.blue}" stroke-width="4" stroke-linecap="round"/>`;
  const counter = y => `${R(422, y, 46, 78, 6, C.sky, LINE)}${R(430, y + 8, 12, 30, 3, C.indigo)}${R(448, y + 44, 14, 22, 3, C.blue)}<circle cx="498" cy="${y + 40}" r="15" fill="#ffffff" stroke="${C.indigo}" stroke-width="3"/>`;
  const extra = m.id === 'pro'
    ? `<path d="M400 494v-94h186" fill="none" stroke="${C.indigo}" stroke-width="6"/>${R(496, 424, 62, 46, 6, '#ffffff', LINE)}${lineIcon('server', 512, 432, 30, C.indigo)}`
    : m.id === 'enterprise' ? `${R(496, 424, 66, 46, 6, '#ffffff', LINE + ' stroke-dasharray="7 7"')}${lineIcon('cloud', 512, 430, 34, C.indigo)}` : '';
  const low = i => m.parts[i].name.toLowerCase();
  const desc = `A waiting area from above: the entrance with the ${low(0)}, seats facing the ${low(2)} on the wall, and service counters on the right, each with a ${low(3)} and the ${low(1)}${m.id === 'pro' ? ', with the QMS server in a room on the premises' : m.id === 'enterprise' ? ', with the Sygnet cloud reached through the internet' : ''}.`;
  return `<svg class="qplan__svg" viewBox="0 0 610 524" role="img" aria-labelledby="${m.id}-plan-t ${m.id}-plan-d"><title id="${m.id}-plan-t">${esc(`${m.name}: typical set-up from above`)}</title><desc id="${m.id}-plan-d">${esc(desc)}</desc>
        <path d="M20 30h566v464H20z" fill="#ffffff"/><path d="M60 494H20V30h566v464H180" fill="none" stroke="${C.indigo}" stroke-width="8" stroke-linecap="square"/>
        ${T(120, 482, 24, 'Entrance', C.muted, MID)}
        <path d="M120 452V356M122 280c0-40 4-60 30-66M342 230c36 0 40-22 70-26" fill="none" stroke="${C.blue}" stroke-width="4" stroke-dasharray="1 10" stroke-linecap="round"/>
        ${R(38, 290, 46, 60, 6, C.sky, LINE)}${R(46, 300, 30, 24, 3, C.indigo)}
        ${R(158, 34, 172, 15, 3, C.blue)}<path d="M172 56 122 122M316 56l50 66" stroke="${C.sky}" stroke-width="2.5" stroke-dasharray="4 8"/>
        ${[0, 1, 2].map(r => [0, 1, 2, 3].map(c => seat(163 + c * 44, 124 + r * 48)).join('')).join('')}
        ${T(262, 318, 24, 'Waiting area', C.muted, MID)}
        ${[62, 174, 286].map(counter).join('')}${extra}
        ${m.parts.map((p, i) => { const [x, y] = PLAN_AT[i + 1]; return `<polygon points="${hexPts(x, y, 25)}" fill="${C.indigo}" stroke="#ffffff" stroke-width="3"/>${T(x, y + 9, 26, String(i + 1), '#ffffff', MID + ' font-weight="600"')}`; }).join('')}
      </svg>`;
}
export const qmsPlan = m => `<section class="qblock" aria-labelledby="${m.id}-set">
      ${h3(`${m.id}-set`, 'A typical set-up')}
      <figure class="qfig qplan">${tag('Illustrative diagram')}
        ${planSvg(m)}
        <figcaption><ol class="qplan__key">${m.parts.map((p, i) => `<li>${num(i + 1)}<span><b>${esc(p.name)}</b><span>${esc(PLAN_WORDS[i] || PLAN_FIFTH[m.id])}</span></span></li>`).join('')}</ol></figcaption>
      </figure>
    </section>`;
