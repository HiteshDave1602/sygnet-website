// Queue Management page only (build/qms-page.mjs). Without this script the page still works: the three model cards are
// links to #basic, #pro and #enterprise, and the three detail sections stand one under the other, each under its own
// heading (with the page's early "m-enter" class, CSS shows only Basic or the :target section until this script runs).
// With it: the cards become ARIA tabs (arrow keys, Home, End), only the chosen model's detail section is shown (Basic at
// first, or the one in the URL hash), the URL hash follows the choice without a jump, the chosen model's column in the
// comparison is marked, and a link to "#spec-<model>" opens that model's specifications. After a click on a phone the
// page scrolls smoothly to the detail heading (html scroll-padding-top in site.css keeps it clear of the sticky header);
// on a wide screen the page does not move. Reduced motion: the scroll is instant. Old hashes (#lite, #professional)
// still open the right model.
(function () {
  var root = document.querySelector('[data-qp-tiers]');
  if (!root) return;
  var ALIAS = { lite: 'basic', professional: 'pro' };
  var tabs = [].slice.call(root.querySelectorAll('[data-qp-tab]'));
  var panels = {};
  [].slice.call(root.querySelectorAll('[data-qp-panel]')).forEach(function (p) { panels[p.getAttribute('data-qp-panel')] = p; });
  var ids = tabs.map(function (t) { return t.getAttribute('data-qp-tab'); });
  var list = root.querySelector('.qp-mcards');
  var cols = [].slice.call(document.querySelectorAll('[data-qp-col]'));
  var phone = window.matchMedia ? matchMedia('(max-width: 767px)') : { matches: false };
  var reduce = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var current = null;

  // the sticky switcher: a slim bar under the header with one link a model (the cards' own names), shown only while the
  // detail is on screen. Its links are "#basic", "#pro", "#enterprise", so the page-wide click handler below does the rest
  var stage = root.querySelector('.qp-stage');
  var sw = document.createElement('nav');
  sw.className = 'qp-switch';
  sw.setAttribute('aria-label', 'Switch version');
  var swIn = document.createElement('div');
  swIn.className = 'wrap qp-switch__in';
  var swLinks = tabs.map(function (t) {
    var a = document.createElement('a'), id = t.getAttribute('data-qp-tab'), nm = t.querySelector('.qp-mcard__name');
    a.href = '#' + id;
    a.className = 'qp-switch__a';
    a.setAttribute('data-qp-sw', id);
    a.textContent = nm ? nm.textContent : id;
    swIn.appendChild(a);
    return a;
  });
  sw.appendChild(swIn);
  root.insertBefore(sw, stage);
  var swRaf = 0;
  function swPlace() {
    swRaf = 0;
    var r = stage.getBoundingClientRect(), nav = document.querySelector('.nav'), top = nav ? nav.getBoundingClientRect().bottom : 0;
    var on = r.top < top + 96 && r.bottom > top + 180;
    if (!on && sw.contains(document.activeElement)) on = true;   // never hide the bar under a keyboard user's focus
    sw.classList.toggle('is-on', on);
  }
  function swTick() { if (!swRaf) swRaf = requestAnimationFrame(swPlace); }
  addEventListener('scroll', swTick, { passive: true });
  addEventListener('resize', swTick);
  sw.addEventListener('focusout', function () { setTimeout(swTick, 0); });

  root.classList.add('is-js');
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-label', 'Choose a version');
  tabs.forEach(function (t) {
    var id = t.getAttribute('data-qp-tab');
    t.setAttribute('role', 'tab');
    t.setAttribute('aria-controls', id);
    panels[id].setAttribute('role', 'tabpanel');
  });

  // "#pro", "#spec-pro" or an old alias: the model it belongs to
  function tierOf(hash) {
    var h = (hash || '').replace(/^#/, '').toLowerCase().replace(/^spec-/, '');
    h = ALIAS[h] || h;
    return ids.indexOf(h) > -1 ? h : null;
  }
  function show(id) {
    current = id;
    root.setAttribute('data-qp-current', id);   // the pointer notch over the detail (qms-page.css)
    swLinks.forEach(function (a) {
      if (a.getAttribute('data-qp-sw') === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-qp-tab') === id;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('tabindex', on ? '0' : '-1');
    });
    ids.forEach(function (k) { panels[k].hidden = k !== id; });
    cols.forEach(function (c) {
      var on = c.getAttribute('data-qp-col') === id;
      c.classList.toggle('is-current', on);
      if (c.tagName === 'TH') { if (on) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current'); }
    });
  }
  // bring the chosen model's detail section (its type tag and heading), or its specifications, into view
  function reveal(id, target, smooth) {
    var el = target || panels[id];
    el.scrollIntoView({ behavior: smooth && !reduce.matches ? 'smooth' : 'auto', block: 'start' });
  }
  function openSpec(hash) {
    var d = hash && document.getElementById(hash.replace(/^#/, ''));
    if (d && d.tagName === 'DETAILS') { d.open = true; return d; }
    return null;
  }
  function choose(id, scroll, hash) {
    show(id);
    if (history.replaceState) history.replaceState(null, '', hash || '#' + id);
    var spec = openSpec(hash);
    if (scroll) reveal(id, spec, true);
  }

  tabs.forEach(function (t, i) {
    // a card (or its "View full details" button): no jump on a wide screen, a smooth scroll to the detail on a phone
    t.addEventListener('click', function (e) { e.preventDefault(); choose(t.getAttribute('data-qp-tab'), phone.matches); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, j = -1;
      if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % tabs.length;
      else if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i - 1 + tabs.length) % tabs.length;
      else if (k === 'Home') j = 0;
      else if (k === 'End') j = tabs.length - 1;
      else if (k === ' ' || k === 'Spacebar') { e.preventDefault(); t.click(); return; }   // links ignore Space; tabs take it
      if (j < 0) return;
      e.preventDefault();
      tabs[j].focus();
      choose(tabs[j].getAttribute('data-qp-tab'), false);
    });
  });

  // any other link on the page to a model or its specifications (the comparison's column heads): show it and go there
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute('data-qp-tab')) return;
    var href = a.getAttribute('href'), id = tierOf(href);
    if (!id) return;
    e.preventDefault();
    choose(id, true, /^#spec-/i.test(href) ? href : null);
  });
  addEventListener('hashchange', function () {
    var id = tierOf(location.hash);
    if (id) choose(id, true, /^#spec-/i.test(location.hash) ? location.hash : null);
  });

  // first load: the model in the hash (scrolled to, without animation), else Basic
  var first = tierOf(location.hash);
  show(first || 'basic');
  if (first) {
    var h = /^#spec-/i.test(location.hash) ? location.hash : '#' + first;
    if (location.hash !== h && history.replaceState) history.replaceState(null, '', h);
    var spec = openSpec(h);
    requestAnimationFrame(function () { reveal(first, spec, false); });
  }
  swTick();
})();

// Motion on this page (all of it off under reduced motion; everything is visible without this script). Like the Home
// page, nothing is hidden until the visitor really scrolls (wheel, touch or a key), so a full-page capture never shows
// gaps. Then the cards still below the fold fade up as they come in, and the drawings with a moment in them (the token
// printer's paper, the phone's message) play it once when they reach the screen. Hidden detail sections count as
// below the fold: their cards play when that model is chosen and scrolled to.
(function () {
  if (!window.IntersectionObserver || !window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var main = document.querySelector('main.qp-page');
  if (!main) return;
  var CARDS = '.qp-three > li, .qp-day__card, .qp-mcard, .qp-card, .qp-flow li, .qp-slabs li, .qp-setup__list li';
  var HOSTS = '.qp-fig, .qp-flow__art, .qp-mcard__art';
  var armed = false;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      io.unobserve(el);
      if (el.classList.contains('qp-rv')) el.classList.add('is-in');
      if (el.classList.contains('qp-pre')) { el.classList.remove('qp-pre'); el.classList.add('qp-in'); }
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
  function below(el) { var r = el.getBoundingClientRect(); return !r.height || r.top > innerHeight; }
  function arm() {
    if (armed) return;
    armed = true;
    ['wheel', 'touchstart', 'keydown'].forEach(function (k) { removeEventListener(k, arm); });
    [].slice.call(main.querySelectorAll(CARDS)).forEach(function (el, i) {
      if (!below(el)) return;
      el.classList.add('qp-rv');
      el.style.setProperty('--rv', (i % 3) * 70 + 'ms');
      io.observe(el);
    });
    [].slice.call(main.querySelectorAll(HOSTS)).forEach(function (el) {
      if (!el.querySelector('.qa-paper, .qa-note') || !below(el)) return;
      el.classList.add('qp-pre');
      io.observe(el);
    });
  }
  ['wheel', 'touchstart', 'keydown'].forEach(function (k) { addEventListener(k, arm, { passive: true }); });
  // a card that takes keyboard focus before it is revealed shows at once
  main.addEventListener('focusin', function (e) {
    var c = e.target.closest && e.target.closest('.qp-rv');
    if (c) c.classList.add('is-in');
  });
})();
