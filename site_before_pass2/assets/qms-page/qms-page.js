// Queue Management System product page only (build/qms-page.mjs). Without this script the three tier panels are
// stacked, each under its own heading, and every "View details" link jumps to its closed row in the specifications.
//  1. Tier cards: ARIA tabs (arrow keys, Home, End), one panel shown, Basic by default. The URL hash (#basic, #pro,
//     #enterprise) picks the tier on load and follows every change. On a phone or tablet a tap brings the card row up
//     under the fixed header, so the tier's heading sits right under it; on a desktop the page does not move.
//     system.js also wires [role=tablist] (it sets [hidden] on the panels): both act on the same tab, in step.
//  2. "View details" (a[data-qspec]): opens that component's row of the tier's Technical specifications and brings it
//     into view. A #basic-spec-2 style hash does the same on load.
(function () {
  var root = document.querySelector('.qms-page [data-bv]');
  if (!root) return;
  var list = root.querySelector('[role=tablist]'), tabs = [].slice.call(list.querySelectorAll('[role=tab]'));
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
  var ids = panels.map(function (p) { return p.id; }), cap = root.querySelector('.qtabcap'), cur = -1;
  var narrow = matchMedia('(max-width: 1023px)'), still = matchMedia('(prefers-reduced-motion: reduce)');
  function calm() { return still.matches || document.documentElement.dataset.motion === 'off'; }
  function how() { return calm() ? 'auto' : 'smooth'; }

  root.classList.add('bv--js');
  list.hidden = false;
  if (cap) cap.hidden = false;
  panels.forEach(function (p, i) { p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', tabs[i].id); });

  function show(i, o) {
    o = o || {};
    if (i < 0 || i >= tabs.length) return;
    if (o.instant || calm()) root.classList.add('bv--instant');
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      t.classList.toggle('is-active', on);
      panels[k].classList.toggle('is-active', on);
      panels[k].hidden = !on;
      if (on) panels[k].removeAttribute('inert'); else panels[k].setAttribute('inert', '');
    });
    [].forEach.call(document.querySelectorAll('[data-bv-col]'), function (c) {
      var on = c.getAttribute('data-bv-col') === ids[i];
      c.classList.toggle('is-current', on);
      if (c.tagName === 'TH') { if (on) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current'); }
    });
    if (cap) cap.textContent = tabs[i].querySelector('.bv__tcap').textContent;
    cur = i;
    if (o.hash && location.hash !== '#' + ids[i]) history.replaceState(null, '', '#' + ids[i]);
    if (o.instant || calm()) requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.remove('bv--instant'); }); });
  }
  // the card row at the top, under the fixed header (its scroll-margin-top); the open tier's heading follows it
  function bring(o) { list.scrollIntoView({ block: 'start', behavior: o && o.now ? 'auto' : how() }); }

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function (e) {
      e.preventDefault();
      var same = i === cur;
      show(i, { hash: true });
      if (!same && narrow.matches) bring();
    });
  });
  list.addEventListener('keydown', function (e) {
    var k = e.key, n = tabs.length, i = cur;
    if (k === 'ArrowRight' || k === 'ArrowDown') i = (cur + 1) % n;
    else if (k === 'ArrowLeft' || k === 'ArrowUp') i = (cur - 1 + n) % n;
    else if (k === 'Home') i = 0;
    else if (k === 'End') i = n - 1;
    else return;
    e.preventDefault();
    show(i, { hash: true });
    tabs[i].focus({ preventScroll: true });
  });
  // the comparison's column heads (and any other [data-bv-go] link) open their tier and bring it up
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-bv-go]');
    if (!a) return;
    var i = ids.indexOf(a.getAttribute('data-bv-go'));
    if (i < 0) return;
    e.preventDefault();
    show(i, { hash: true });
    bring();
    tabs[i].focus({ preventScroll: true });
  });

  // ---------------------------------------------------------------- 2. specification rows
  function openSpec(d, o) {
    var p = d.closest('.bv__panel'), i = p ? ids.indexOf(p.id) : -1;
    if (i >= 0 && i !== cur) show(i, { hash: true, instant: true });
    d.open = true;
    d.scrollIntoView({ block: 'start', behavior: o && o.now ? 'auto' : how() });
    var s = d.querySelector('summary');
    if (s) s.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-qspec]');
    if (!a) return;
    var d = document.getElementById(a.getAttribute('href').slice(1));
    if (!d) return;
    e.preventDefault();
    openSpec(d);
  });

  // ---------------------------------------------------------------- the hash
  function target() {
    var h = decodeURIComponent(location.hash.slice(1));
    var i = ids.indexOf(h);
    if (i >= 0) return { i: i };
    var d = h && document.getElementById(h);
    if (d && d.classList.contains('qacc__row')) return { spec: d };
    return null;
  }
  var t = target();
  if (t && t.spec) { show(ids.indexOf(t.spec.closest('.bv__panel').id), { instant: true }); }
  else show(t ? t.i : 0, { instant: true });
  if (t) {
    var land = function () { if (t.spec) openSpec(t.spec, { now: true }); else bring({ now: true }); };
    requestAnimationFrame(land);
    addEventListener('load', land, { once: true });
  }
  addEventListener('hashchange', function () {
    var x = target();
    if (!x) return;
    if (x.spec) openSpec(x.spec);
    else if (x.i !== cur) { show(x.i); bring(); }
  });
})();
