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

// What you get, long lists (2026-12-20, tenth brief): a part's key features or set-up over four lines ([data-qp-fold])
// folds to its first four lines (.is-folded) with a Show all / Show fewer button under it. Without this script every
// line shows. In the pinned story the text area may then scroll: a scroll event lets the story refresh its bottom fade.
(function () {
  [].slice.call(document.querySelectorAll('[data-qp-fold]')).forEach(function (ul) {
    var n = ul.children.length, keep = parseInt(ul.getAttribute('data-qp-fold'), 10) || 4;
    if (!ul.id || n <= keep) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'qp-get__more';
    b.setAttribute('aria-controls', ul.id);
    var label = document.createElement('span');
    b.appendChild(label);
    b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>');
    function set(open) {
      ul.classList.toggle('is-folded', !open);
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      label.textContent = open ? 'Show fewer' : 'Show all ' + n;
      var txt = ul.closest('.qp-get__txt');
      if (txt) txt.dispatchEvent(new Event('scroll'));
    }
    b.addEventListener('click', function () { set(b.getAttribute('aria-expanded') !== 'true'); });
    ul.parentNode.insertBefore(b, ul.nextSibling);
    set(false);
  });
})();

// What you get, the scroll story (2026-12-19, eighth brief). Without this script the items stand one under the other.
// Phones (under 768px, 2026-12-20 fixes): never pinned either. Each part's description, key features and set-up flow in
// the page's own height, with no inner scroll box and no faded cut-off (the Show all / Show fewer fold above still works).
// With it, from 768px (the user wants one description at a time), wherever the browser has overflow: clip
// (which keeps the model's cut corners without stopping position: sticky), the list is pinned (.is-pin) and its track is made one
// step (60% of the window height) longer for every further item: how far the track has scrolled picks the current item
// (.is-cur; the ones above it .is-before, below .is-after; qms-page.css moves them in and out). A rail under the text
// (Back, one segment an item, Next) fills as you scroll and scrolls the page to an item when pressed. A drawing with a
// moment in it (the printer's paper, the phone's message) plays it each time its item comes in. Reduced motion: the
// items swap at once and the page jumps instead of gliding.
(function () {
  var stories = [].slice.call(document.querySelectorAll('[data-qp-get]'));
  if (!stories.length || !window.matchMedia) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var phone = matchMedia('(max-width: 767px)');
  var clipOk = !!(window.CSS && CSS.supports && CSS.supports('overflow', 'clip'));
  var STEP = 0.6;
  function arrow(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  function clamp(v, a, b) { return Math.min(Math.max(v, a), b); }

  stories.forEach(function (root) {
    var pin = root.querySelector('.qp-get__pin');
    var items = [].slice.call(root.querySelectorAll('.qp-get__item'));
    var n = items.length, cur = -1, on = false, raf = 0;
    if (!pin || n < 2) return;

    var nav = document.createElement('div');
    nav.className = 'qp-get__nav';
    nav.setAttribute('role', 'group');
    nav.setAttribute('aria-label', 'What you get: parts');
    function button(cls, label, html) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = cls;
      b.setAttribute('aria-label', label);
      if (html) b.innerHTML = html;
      return b;
    }
    var prev = button('qp-get__arrow', 'Previous part', arrow('M15 5l-7 7 7 7'));
    var next = button('qp-get__arrow', 'Next part', arrow('M9 5l7 7-7 7'));
    var segWrap = document.createElement('div');
    segWrap.className = 'qp-get__segs';
    var segs = items.map(function (li, i) {
      var h = li.querySelector('h5');
      var b = button('qp-get__seg', (i + 1) + ' of ' + n + ': ' + (h ? h.textContent : ''));
      b.addEventListener('click', function () { go(i); });
      segWrap.appendChild(b);
      return b;
    });
    nav.appendChild(prev);
    nav.appendChild(segWrap);
    nav.appendChild(next);
    pin.appendChild(nav);
    prev.addEventListener('click', function () { if (cur > 0) go(cur - 1); });
    next.addEventListener('click', function () { if (cur < n - 1) go(cur + 1); });

    function top() { return parseFloat(getComputedStyle(pin).top) || 0; }
    function step() { return innerHeight * STEP; }
    function go(i) {
      var y = scrollY + root.getBoundingClientRect().top - top() + i * step() + 2;
      scrollTo({ top: y, behavior: reduce.matches ? 'auto' : 'smooth' });
    }
    function replay(li) {
      var fig = li.querySelector('.qp-fig');
      if (reduce.matches || !fig || !fig.querySelector('.qa-paper, .qa-note')) return;
      fig.classList.remove('qp-in');
      fig.classList.add('qp-pre');
      void fig.offsetWidth;
      fig.classList.remove('qp-pre');
      fig.classList.add('qp-in');
    }
    function set(i) {
      if (i === cur) return;
      cur = i;
      items.forEach(function (li, k) {
        li.classList.toggle('is-cur', k === i);
        li.classList.toggle('is-before', k < i);
        li.classList.toggle('is-after', k > i);
      });
      segs.forEach(function (b, k) { if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      prev.setAttribute('aria-disabled', i === 0 ? 'true' : 'false');
      next.setAttribute('aria-disabled', i === n - 1 ? 'true' : 'false');
      var txt = items[i].querySelector('.qp-get__txt');
      if (txt) txt.scrollTop = 0;   // a long description that scrolls inside a short window starts at its top
      more(txt);
      replay(items[i]);
    }
    // a description taller than its area: fade its bottom edge until it has been scrolled to the end
    function more(txt) { if (txt) txt.classList.toggle('is-more', on && txt.scrollHeight - txt.scrollTop - txt.clientHeight > 4); }
    items.forEach(function (li) { var t = li.querySelector('.qp-get__txt'); if (t) t.addEventListener('scroll', function () { more(t); }, { passive: true }); });
    function update() {
      raf = 0;
      if (!on) return;
      var pos = clamp((top() - root.getBoundingClientRect().top) / step(), 0, n - 1);
      segs.forEach(function (b, k) { b.style.setProperty('--p', clamp(pos - k + 1, 0, 1).toFixed(3)); });
      set(Math.min(n - 1, Math.floor(pos + 0.5)));
    }
    function mode() {
      if (!root.getClientRects().length) return;   // its model is not the one shown
      var want = clipOk && !phone.matches;
      if (want) {
        root.classList.add('is-pin');
        root.style.setProperty('--qp-get-step', STEP * 100 + 'vh');
      }
      on = want;
      if (!want) {
        root.classList.remove('is-pin');
        cur = -1;
        items.forEach(function (li) {
          li.classList.remove('is-cur', 'is-before', 'is-after');
          var t = li.querySelector('.qp-get__txt');
          if (t) t.classList.remove('is-more');
        });
        return;
      }
      update();
      if (cur > -1) more(items[cur].querySelector('.qp-get__txt'));
    }
    function tick() { if (on && !raf) raf = requestAnimationFrame(update); }
    addEventListener('scroll', tick, { passive: true });
    addEventListener('resize', mode);
    addEventListener('load', mode);
    if (phone.addEventListener) phone.addEventListener('change', mode);
    var panel = root.closest('[data-qp-panel]');
    if (panel && window.MutationObserver) new MutationObserver(function () { if (!panel.hidden) mode(); }).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(mode);
    mode();
  });
})();

// Motion on this page (all of it off under reduced motion; everything is visible without this script). Like the Home
// page, nothing is hidden until the visitor really scrolls (wheel, touch or a key), so a full-page capture never shows
// gaps. Then the cards still below the fold fade up as they come in, and the drawings with a moment in them (the token
// printer's paper, the phone's message, the paper token and message card of the model scenes) play it once when they
// reach the screen. Hidden detail sections count as below the fold: their cards play when that model is chosen and
// scrolled to. The hero's scene and the Now-serving boards need no script: their motion is CSS only.
(function () {
  if (!window.IntersectionObserver || !window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var main = document.querySelector('main.qp-page');
  if (!main) return;
  var CARDS = '.qp-three > li, .qp-day__card, .qp-mcard, .qp-get:not(.is-pin) .qp-get__item, .qp-path__step, .qp-slabs li, .qp-faq__list details';
  var HOSTS = '.qp-fig, .qp-path__dot, .qp-mcard__art';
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
      if (!el.querySelector('.qa-paper, .qa-note, .qp-ticket, .qp-msg') || !below(el) || el.closest('.qp-get.is-pin')) return;   // pinned: the story replays it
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

// The floating Download brochure and WhatsApp buttons (layout.mjs, shared by every page), on THIS page and on phones only
// (2026-12-20 fixes; qms-page.css makes them 44px there): they step aside while the visitor scrolls down and come back
// on the way up or once the page has stopped for a moment, and stay aside while they would sit over a sideways table
// (qms-page.css keeps every other text block clear of them). They are always
// there without this script; one that holds keyboard focus never hides. Reduced motion: they fade without sliding
// (qms-page.css). The shared script's own rule (hide over anything that can be pressed) still applies on top.
(function () {
  var fabs = [].slice.call(document.querySelectorAll('main.qp-page ~ .fab'));
  if (!fabs.length || !window.matchMedia) return;
  var phone = matchMedia('(max-width: 767px)');
  var lastY = scrollY, timer = 0, away = false;
  var tables = [].slice.call(document.querySelectorAll('main.qp-page .qp-cmp, main.qp-page .qp-tscroll'));
  // a sideways table under either button (its cells cannot keep the buttons' column clear while it scrolls)
  function overTable() {
    for (var i = 0; i < fabs.length; i++) {
      if (fabs[i].hidden) continue;
      var b = fabs[i].getBoundingClientRect();
      for (var j = 0; j < tables.length; j++) {
        var r = tables[j].getBoundingClientRect();
        if (r.width && r.bottom > b.top - 8 && r.top < b.bottom + 8 && r.right > b.left - 8 && r.left < b.right + 8) return true;
      }
    }
    return false;
  }
  function set(v) {
    if (!v && phone.matches && overTable()) v = true;
    if (v && fabs.indexOf(document.activeElement) > -1) v = false;
    if (v === away) return;
    away = v;
    fabs.forEach(function (f) { f.classList.toggle('qp-fab-away', v); });
  }
  addEventListener('scroll', function () {
    var y = scrollY, dy = y - lastY;
    lastY = y;
    clearTimeout(timer);
    if (!phone.matches) { set(false); return; }
    if (dy > 2 && y > 80) set(true);
    else if (dy < -2) set(false);
    if (away) timer = setTimeout(function () { set(false); }, 450);
  }, { passive: true });
  function settle() { set(false); }
  if (phone.addEventListener) phone.addEventListener('change', settle);
  addEventListener('resize', settle);
  addEventListener('load', settle);
  document.addEventListener('toggle', settle, true);   // a specification opening under the buttons
  document.addEventListener('fab:shown', settle);
})();

// The comparison (2026-12-20 fixes): while the table scrolls sideways and more columns are still hidden on the right, a
// soft fade shows on its right edge (.is-more on its wrapper, qms-page.css). Without this script there is no fade.
(function () {
  var wrap = document.querySelector('.qp-cmpwrap'), box = wrap && wrap.querySelector('.qp-cmp');
  if (!box) return;
  var raf = 0;
  function check() {
    raf = 0;
    wrap.classList.toggle('is-more', box.scrollWidth - box.clientWidth - box.scrollLeft > 2);
  }
  function tick() { if (!raf) raf = requestAnimationFrame(check); }
  box.addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', tick);
  addEventListener('load', tick);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tick);
  check();
})();

// The What is it demo (2026-12-22, second brief: a looping animation the visitor can take over). Inside the three step
// cards of "What is a queue management system?" a 9 second loop plays once the list is on screen: a touch pointer taps a
// service key on the token dispenser (step 1), a paper token A103 slides out of the slot and "Your token A103" shows under
// the waiting display; the pointer taps Next on the calling pad (step 2, Get called), its LCD reads CALLING A103; the
// waiting display (step 3, Wait comfortably; A102 at counter 01) glows, then flips to A103 with a ripple and a small
// sound-wave icon (no sound), the marker turns to a check; a hold, a soft fade, and it starts again (order since the
// user's swap of steps 2 and 3, same day). Each step's hexagon fills with a check as it is done; the step being shown lifts.
// It stops while the pointer is over the cards, while focus is in them, while they are off screen, and with Pause demo.
// Tapping a service key or Next takes over: the loop stops and the visitor drives the same flow by hand (a key prints the
// next token, Next calls it; Next before any token calls the next number anyway and the keys pulse). Try again resets and
// starts the loop again. Reduced motion: nothing plays by itself; Play demo runs the steps once with instant changes.
// The clock only runs while it plays, and every running animation in the section is paused with it. Every control is a
// real button (each at least 44px: qms-page.css gives the drawings a taller stage), the moving parts are aria-hidden, a
// polite live line says when a token is printed and called. The drawings only carry hooks (qms-illustrations.mjs, demo);
// without this script the section is exactly as before. The page is never scrolled by it.
(function () {
  var list = document.querySelector('.qp-what [data-qp-demo]');
  if (!list || !window.matchMedia || !window.requestAnimationFrame) return;
  var sec = list.closest('.qp-what');
  // by device, whatever their order on the page: 0 the dispenser, 1 the waiting display, 2 the calling pad (st.active and
  // st.done count the same way). Since the user's change the steps read Take a token, Get called, Wait comfortably
  var lis = ['dispenser', 'wad1', 'callpad'].map(function (k) { return list.querySelector('[data-qp-art="' + k + '"]'); });
  var figs = lis.map(function (li) { return li && li.querySelector('.qp-fig'); });
  var svgs = figs.map(function (f) { return f && f.querySelector('svg.qa'); });
  var tok = svgs[1] && svgs[1].querySelector('.qa-tok');
  var lcd = svgs[2] ? [].slice.call(svgs[2].querySelectorAll('[data-lcd]')) : [];
  var nextKey = svgs[2] && svgs[2].querySelector('.qa-k[data-k="next"]');
  if (!svgs[0] || !svgs[1] || !svgs[2] || !tok || lcd.length !== 4 || !nextKey || !svgs[0].viewBox) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function still() { return reduce.matches || document.documentElement.getAttribute('data-motion') === 'off'; }
  var START = 102, LOOP = 9000, END = 7500, PRINT = 950;
  var KEYS = [3, 5, 2, 8, 4, 6, 1, 7];   // the key the pointer taps, one per loop
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function hide(e) { e.setAttribute('aria-hidden', 'true'); return e; }
  function name(n) { return 'A' + ('00' + n).slice(-3); }

  // ---- the seven segment digits: each digit is a group of seven polygons in the kit's order a g d f b e c
  var SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', A: 'abcefg' };
  var ORDER = 'agdfbec', ON = 'url(#qpg-led)', OFF = '#1f1019';
  var slots = [].filter.call(tok.children, function (g) { return g.tagName.toLowerCase() === 'g' && !g.classList.contains('qa-tick'); });
  var lastD = tok.querySelector('.qa-tick__d > g');
  if (slots.length !== 3 || !lastD) return;
  slots.push(lastD);
  function light(str) {
    slots.forEach(function (g, i) {
      var on = SEG[str.charAt(i)] || '';
      [].forEach.call(g.querySelectorAll('polygon'), function (p, j) { p.setAttribute('fill', on.indexOf(ORDER.charAt(j)) > -1 ? ON : OFF); });
    });
  }
  function lcdShow(str) { lcd.forEach(function (t, i) { t.textContent = str.charAt(i); }); }

  // ---- what the script adds
  var svcs = [];
  for (var k = 1; k <= 8; k++) {
    var b = el('button', 'qp-demo__hit qp-demo__svc');
    b.type = 'button';
    b.setAttribute('data-k', k);
    b.setAttribute('aria-label', 'Service ' + k + ', print a token');
    svcs.push(b);
  }
  var next = el('button', 'qp-demo__hit qp-demo__next');
  next.type = 'button';
  next.setAttribute('aria-label', 'Next, call the next token');
  var hintSvc = hide(el('span', 'qp-demo__hint qp-demo__hint--up', 'Tap to try'));
  var hintNext = hide(el('span', 'qp-demo__hint qp-demo__hint--left', 'Tap to try'));
  var slot = hide(el('span', 'qp-demo__slot'));
  var paper = el('span', 'qp-demo__paper'), pNum = el('b', 'qp-demo__pn');
  paper.appendChild(el('span', 'qp-demo__pk', 'TOKEN'));
  paper.appendChild(pNum);
  slot.appendChild(paper);
  var mine = el('span', 'qp-demo__mine'), mineT = el('span', 'qp-demo__mine-t');
  mine.innerHTML = '<span class="qp-demo__mine-i" aria-hidden="true"><svg viewBox="0 0 16 16" focusable="false"><path d="M3.5 8.5l3 3 6-7"/></svg></span>';
  mine.appendChild(mineT);
  var ripple = hide(el('span', 'qp-demo__ripple'));
  var wave = hide(el('span', 'qp-demo__wave'));
  wave.innerHTML = '<svg viewBox="0 0 28 28" focusable="false"><path d="M7 10.5q3.5 3.5 0 7"/><path d="M11.5 7q7 7 0 14"/><path d="M16 3.5q10.5 10.5 0 21"/></svg>';
  var FINGER = '<svg viewBox="0 0 40 40" focusable="false"><circle cx="20" cy="20" r="17"/><circle cx="20" cy="20" r="6.5"/></svg>';
  var fingers = [0, 2].map(function (i) { var f = hide(el('span', 'qp-demo__finger')); f.innerHTML = FINGER; figs[i].appendChild(f); return f; });
  var taps = [0, 2].map(function (i) { var t = hide(el('span', 'qp-demo__tap')); figs[i].appendChild(t); return t; });
  var status = el('p', 'qp-demo__sr');
  status.setAttribute('aria-live', 'polite');
  var bar = el('div', 'qp-demo__bar');
  var playB = el('button', 'btn btn--secondary qp-demo__play');
  playB.type = 'button';
  playB.innerHTML = '<svg class="qp-demo__pi" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path class="qp-demo__pi-pause" d="M5.5 3.5v9M10.5 3.5v9"/><path class="qp-demo__pi-play" d="M5 3.2l8 4.8-8 4.8z"/></svg>';
  var playT = el('span', '', 'Pause demo');
  playB.appendChild(playT);
  var againB = el('button', 'btn btn--secondary qp-demo__again', 'Try again');
  againB.type = 'button';
  bar.appendChild(playB);
  bar.appendChild(againB);

  svcs.forEach(function (b) { figs[0].appendChild(b); });
  figs[0].appendChild(slot);
  figs[0].appendChild(hintSvc);
  figs[1].appendChild(ripple);
  figs[1].appendChild(wave);
  figs[1].appendChild(mine);
  figs[2].appendChild(next);
  figs[2].appendChild(hintNext);
  list.parentNode.insertBefore(bar, list.nextSibling);
  list.parentNode.insertBefore(status, bar.nextSibling);
  lis.forEach(function (li) {
    var n = li.querySelector('.qp-num');
    if (!n) return;
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('class', 'qp-num__ok');
    s.setAttribute('viewBox', '0 0 16 16');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    s.innerHTML = '<path d="M3.5 8.5l3 3 6-7"/>';
    n.appendChild(s);
  });

  // ---- placing: drawing units (the viewBox) to pixels in the figure, the drawing being centred in its box
  function geo(i) {
    var f = figs[i].getBoundingClientRect(), r = svgs[i].getBoundingClientRect(), vb = svgs[i].viewBox.baseVal;
    var s = Math.min(r.width / vb.width, r.height / vb.height);
    return { s: s, w: f.width, h: f.height, x: r.left - f.left + (r.width - vb.width * s) / 2, y: r.top - f.top + (r.height - vb.height * s) / 2 };
  }
  function box(e, g, x, y, w, h, min) {
    var pw = Math.max(w * g.s, min || 0), ph = Math.max(h * g.s, min || 0);
    var cx = g.x + (x + w / 2) * g.s, cy = g.y + (y + h / 2) * g.s;
    e.style.left = (cx - pw / 2).toFixed(1) + 'px'; e.style.top = (cy - ph / 2).toFixed(1) + 'px';
    e.style.width = pw.toFixed(1) + 'px'; e.style.height = ph.toFixed(1) + 'px';
  }
  function at(e, g, x, y) { e.style.left = (g.x + x * g.s).toFixed(1) + 'px'; e.style.top = (g.y + y * g.s).toFixed(1) + 'px'; }
  function keyAt(k) { return [70 + ((k - 1) % 2) * 80, 86.5 + Math.floor((k - 1) / 2) * 42]; }   // a service key's centre, in units
  function layout() {
    var g = geo(0);
    figs[0].style.setProperty('--qp-s', g.s.toFixed(3));
    // each key's cell: the key and half the gap round it (80 x 42 units), so the cells touch but never overlap
    svcs.forEach(function (b, i) { box(b, g, 30 + (i % 2) * 80, 65.5 + Math.floor(i / 2) * 42, 80, 42); });
    box(slot, g, 68, 251, 84, 79);
    at(hintSvc, g, 110, 252);
    g = geo(1);
    box(ripple, g, 258, 33, 80, 80);
    at(mine, g, 220, 147);
    at(wave, g, 416, -6);
    g = geo(2);
    box(next, g, 150.5, 156.5, 39, 36, 44);
    at(hintNext, g, 147, 174);
  }

  // ---- the state the drawings show (both the loop and the hand-driven flow paint from it)
  var st, timers = [], sayT = 0, mode = 'auto';
  function fresh() { return { served: START, token: 0, printing: false, active: 1, done: [false, false, false], hint: true, hintNext: false, mine: false, called: false, wave: false }; }
  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearAll() { timers.forEach(clearTimeout); timers = []; }
  function say(msg) { clearTimeout(sayT); status.textContent = ''; sayT = setTimeout(function () { status.textContent = msg; }, 60); }
  function paint() {
    lis.forEach(function (li, i) {
      li.classList.toggle('is-active', st.active === i + 1);
      li.classList.toggle('is-done', st.done[i]);
    });
    hintSvc.classList.toggle('is-on', st.hint && !st.printing);
    hintNext.classList.toggle('is-on', st.hintNext);
    mine.classList.toggle('is-on', st.mine);
    mine.classList.toggle('is-called', st.called);
    wave.classList.toggle('is-on', st.wave);
    if (st.token) mineT.textContent = 'Your token ' + name(st.token);
  }
  function replay(e, cls) { e.classList.remove(cls); void e.getBoundingClientRect(); e.classList.add(cls); }
  function press(g) {
    g.classList.add('is-down');
    setTimeout(function () { g.classList.remove('is-down'); }, 170);
  }
  function resetView() {
    clearAll();
    st = fresh();
    slot.classList.remove('is-out');
    [svgs[1], svgs[2], tok, ripple, wave, figs[0]].forEach(function (e) { e.classList.remove('is-flash', 'is-lcd', 'is-flip', 'is-go', 'is-nudge'); });
    taps.forEach(function (t) { t.classList.remove('is-go'); });
    fingers.forEach(function (f) { if (f.getAnimations) f.getAnimations().forEach(function (a) { a.cancel(); }); });
    light(name(START)); lcdShow(name(START));
    paint();
  }
  function printPaper(n) {
    pNum.textContent = name(n);
    slot.classList.remove('is-out');
    void slot.getBoundingClientRect();
    slot.classList.add('is-out');
  }
  // the pad and the waiting display change to token n (a flip, a glow, a ripple; at once under reduced motion)
  function call(n) {
    st.served = n;
    lcdShow(name(n));
    if (still()) { light(name(n)); return; }
    replay(svgs[2], 'is-lcd');
    replay(tok, 'is-flip');
    setTimeout(function () { light(name(st.served)); }, 200);
    replay(svgs[1], 'is-flash');
    replay(ripple, 'is-go');
  }
  // the pointer: glides in from below right of the part, taps it (at 50% of its second), fades away
  function point(i, ux, uy) {
    if (still() || !fingers[i === 0 ? 0 : 1].animate) return;
    var f = fingers[i === 0 ? 0 : 1], t = taps[i === 0 ? 0 : 1], g = geo(i);
    var x = g.x + ux * g.s, y = g.y + uy * g.s, sx = Math.min(x + 64, g.w - 22), sy = Math.min(y + 86, g.h - 44);
    t.style.left = x.toFixed(1) + 'px'; t.style.top = y.toFixed(1) + 'px';
    function tr(a, b, s) { return 'translate(' + a.toFixed(1) + 'px, ' + b.toFixed(1) + 'px) scale(' + s + ')'; }
    f.animate([
      { transform: tr(sx, sy, 1), opacity: 0, offset: 0 },
      { transform: tr(sx, sy, 1), opacity: 1, offset: .12, easing: 'cubic-bezier(.45, 0, .2, 1)' },
      { transform: tr(x, y, 1), opacity: 1, offset: .45, easing: 'ease-in' },
      { transform: tr(x, y, .8), opacity: 1, offset: .5, easing: 'ease-out' },
      { transform: tr(x, y, 1), opacity: 1, offset: .58 },
      { transform: tr(x, y, 1), opacity: 1, offset: .75 },
      { transform: tr(x, y, 1), opacity: 0, offset: 1 }
    ], { duration: 1000, fill: 'both' });
  }
  function tap(i) { if (!still()) replay(taps[i === 0 ? 0 : 1], 'is-go'); }

  // ---- the loop: [time in ms, what happens]
  var key = KEYS[0], loop = 0;
  var EVENTS = [
    [0, function () { key = KEYS[loop % KEYS.length]; resetView(); list.classList.remove('is-fading'); }],
    [600, function () { point(0, keyAt(key)[0], keyAt(key)[1]); }],
    [1100, function () { press(svgs[0].querySelector('.qa-k[data-k="' + key + '"]')); tap(0); }],
    [1200, function () { st.token = START + 1; st.printing = true; st.hint = false; printPaper(st.token); paint(); }],
    [2000, function () { st.printing = false; st.done[0] = true; paint(); }],
    [2600, function () { st.active = 3; st.mine = true; paint(); point(2, 170, 174.5); if (!loop) say('Token ' + name(st.token) + ' printed.'); }],
    [3100, function () { press(nextKey); tap(2); lcdShow(name(st.token)); if (!still()) replay(svgs[2], 'is-lcd'); }],
    [3500, function () { st.done[2] = true; st.active = 2; paint(); }],
    [4000, function () { call(st.token); st.called = true; st.wave = true; st.done[1] = true; paint(); if (!loop) say('Token ' + name(st.token) + ' is now being called.'); }],
    [8500, function () { list.classList.add('is-fading'); }]
  ];
  var t = 0, ev = 0, last = 0, raf = 0, frozen = [];
  var want = !still(), inView = false, hover = false, focusIn = false;
  function playing() { return mode === 'auto' && want && inView && !hover && !focusIn && !document.hidden; }
  // while the loop rests, every animation in the cards rests with it (CSS and pointer alike, pulses included); they go on
  // where they stopped when it plays again. The controls under the cards are left alone
  function freeze() { if (!list.getAnimations) return; list.getAnimations({ subtree: true }).forEach(function (a) { if (a.playState === 'running') { a.pause(); frozen.push(a); } }); }
  function thaw() { frozen.forEach(function (a) { if (a.playState === 'paused') a.play(); }); frozen = []; }
  function tick(now) {
    t += Math.min(100, Math.max(0, now - last));
    last = now;
    while (ev < EVENTS.length && EVENTS[ev][0] <= t) EVENTS[ev++][1]();
    if (still() && t >= END) { want = false; raf = 0; label(); return; }   // reduced motion: once, then it stays on the last step
    if (t >= LOOP) { t = 0; ev = 0; loop++; }
    raf = requestAnimationFrame(tick);
  }
  function sync() {
    var p = playing();
    if (p && !raf) { last = performance.now(); thaw(); raf = requestAnimationFrame(tick); }
    else if (!p) { if (raf) { cancelAnimationFrame(raf); raf = 0; } if (mode === 'auto') freeze(); }
    label();
  }
  function label() {
    var on = mode === 'auto' && want;
    playT.textContent = on ? 'Pause demo' : 'Play demo';
    playB.classList.toggle('is-paused', !on);
    againB.classList.toggle('is-on', mode === 'manual');
    list.classList.toggle('is-auto', mode === 'auto');
  }
  function restart() { t = 0; ev = 0; loop = 0; }
  function toAuto() {
    var back = document.activeElement === againB;
    mode = 'auto';
    resetView();
    status.textContent = '';
    restart();
    want = !still();
    if (back) playB.focus();
    sync();
  }

  // ---- by hand: the first tap on a key or on Next stops the loop and starts from A102
  function takeOver() {
    if (mode === 'manual') return;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    thaw();
    mode = 'manual';
    list.classList.remove('is-fading');
    resetView();
    label();
  }
  function print(k) {
    takeOver();
    if (st.printing) return;
    press(svgs[0].querySelector('.qa-k[data-k="' + k + '"]'));
    clearAll();
    figs[0].classList.remove('is-nudge');
    st = { served: st.served, token: st.served + 1, printing: true, active: 1, done: [false, false, false], hint: false, hintNext: false, mine: false, called: false, wave: false };
    printPaper(st.token);
    paint();
    later(function () {
      st.printing = false; st.done[0] = true; st.active = 3; st.mine = true; st.hintNext = true;
      paint();
      say('Token ' + name(st.token) + ' printed.');
    }, still() ? 0 : PRINT);
  }
  function onNext() {
    takeOver();
    press(nextKey);
    if (st.printing) return;
    if (st.token && st.token > st.served) {   // the waiting token is called
      clearAll();
      call(st.token);
      st.done = [true, true, true]; st.active = 2; st.hintNext = false; st.called = true; st.wave = true;
      paint();
      say('Token ' + name(st.token) + ' is now being called.');
      return;
    }
    if (st.token) { call(st.served); say('Token ' + name(st.served) + ' is now being called.'); return; }   // called again
    // no token yet: the counter calls the next number anyway, and the dispenser's keys pulse
    call(st.served + 1);
    replay(figs[0], 'is-nudge');
    say('Token ' + name(st.served) + ' is now being called.');
  }

  // hover and keyboard focus lift the drawn key under the button (a tap on a phone only presses it)
  function hot(b, g) {
    b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') g.classList.add('is-hot'); });
    b.addEventListener('pointerleave', function () { if (document.activeElement !== b) g.classList.remove('is-hot'); });
    b.addEventListener('focus', function () { if (b.matches(':focus-visible')) g.classList.add('is-hot'); });
    b.addEventListener('blur', function () { g.classList.remove('is-hot'); });
  }
  svcs.forEach(function (b) {
    var n = +b.getAttribute('data-k');
    hot(b, svgs[0].querySelector('.qa-k[data-k="' + n + '"]'));
    b.addEventListener('click', function () { print(n); });
  });
  hot(next, nextKey);
  next.addEventListener('click', onNext);
  againB.addEventListener('click', toAuto);
  playB.addEventListener('click', function () {
    if (mode === 'manual') { toAuto(); want = true; sync(); return; }
    if (want) want = false;
    else { want = true; if (still() && t >= END) { resetView(); restart(); } }
    sync();
  });
  // the loop rests while the pointer is over the cards, while focus is in them and while they are off screen
  list.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; sync(); } });
  list.addEventListener('pointerleave', function () { if (hover) { hover = false; sync(); } });
  // keyboard focus only: a key tapped or clicked keeps focus too, and must not hold the loop once it is back
  function kbFocus() { var a = document.activeElement; return !!a && list.contains(a) && a.matches(':focus-visible'); }
  list.addEventListener('focusin', function () { focusIn = kbFocus(); sync(); });
  list.addEventListener('focusout', function () { setTimeout(function () { focusIn = kbFocus(); sync(); }, 0); });
  document.addEventListener('visibilitychange', sync);
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { inView = es[es.length - 1].isIntersecting; sync(); }, { threshold: 0.12 }).observe(list);
  else inView = true;

  sec.classList.add('is-demo');
  resetView();
  layout();
  label();
  if (window.ResizeObserver) { var ro = new ResizeObserver(function () { layout(); }); figs.forEach(function (f) { ro.observe(f); }); }
  else addEventListener('resize', layout);
  sync();
})();
