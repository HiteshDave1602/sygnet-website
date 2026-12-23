// Nurse Call System page only (build/ncs-page.mjs). A copy of the Queue Management page's script (build/qms-page/
// qms-page.js, left untouched) for this page's np- components; the scroll story, the list folds and the table fade are
// not used here. Without this script the page still works: the four model cards are links to #basic, #advanced-led,
// #standard-lcd and #enterprise-lcd, and the four detail sections stand one under the other, each under its own heading.
// With it: the cards become ARIA tabs (arrow keys, Home, End), only the chosen model's detail section is shown (Basic at
// first, or the one in the URL hash), the URL hash follows the choice without a jump, the chosen model's column in the
// comparison is marked, and a link to "#spec-<model>" opens that model's specifications. After a click on a phone the
// page scrolls to the detail; on a wide screen it does not move. Reduced motion: the scroll is instant.
(function () {
  var root = document.querySelector('[data-np-tiers]');
  if (!root) return;
  var ALIAS = { enterprise: 'enterprise-lcd' };   // the old page's Enterprise hash
  var tabs = [].slice.call(root.querySelectorAll('[data-np-tab]'));
  var panels = {};
  [].slice.call(root.querySelectorAll('[data-np-panel]')).forEach(function (p) { panels[p.getAttribute('data-np-panel')] = p; });
  var ids = tabs.map(function (t) { return t.getAttribute('data-np-tab'); });
  var list = root.querySelector('.np-mcards');
  var cols = [].slice.call(document.querySelectorAll('[data-np-col]'));
  var phone = window.matchMedia ? matchMedia('(max-width: 767px)') : { matches: false };
  var reduce = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  // the sticky switcher: a slim bar under the header, one link a model (the cards' own names), on screen only while the
  // detail is. Its links are the model hashes, so the page-wide click handler below does the rest
  var stage = root.querySelector('.np-stage');
  var sw = document.createElement('nav');
  sw.className = 'np-switch';
  sw.setAttribute('aria-label', 'Switch model');
  var swIn = document.createElement('div');
  swIn.className = 'wrap np-switch__in';
  var swLinks = tabs.map(function (t) {
    var a = document.createElement('a'), id = t.getAttribute('data-np-tab'), nm = t.querySelector('.np-mcard__name');
    a.href = '#' + id;
    a.className = 'np-switch__a';
    a.setAttribute('data-np-sw', id);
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
    if (!on && sw.contains(document.activeElement)) on = true;
    sw.classList.toggle('is-on', on);
  }
  function swTick() { if (!swRaf) swRaf = requestAnimationFrame(swPlace); }
  addEventListener('scroll', swTick, { passive: true });
  addEventListener('resize', swTick);
  sw.addEventListener('focusout', function () { setTimeout(swTick, 0); });

  root.classList.add('is-js');
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-label', 'Choose a model');
  tabs.forEach(function (t) {
    var id = t.getAttribute('data-np-tab');
    t.setAttribute('role', 'tab');
    t.setAttribute('aria-controls', id);
    panels[id].setAttribute('role', 'tabpanel');
  });

  function tierOf(hash) {
    var h = (hash || '').replace(/^#/, '').toLowerCase().replace(/^spec-/, '');
    h = ALIAS[h] || h;
    return ids.indexOf(h) > -1 ? h : null;
  }
  function show(id) {
    root.setAttribute('data-np-current', id);
    swLinks.forEach(function (a) {
      if (a.getAttribute('data-np-sw') === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-np-tab') === id;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('tabindex', on ? '0' : '-1');
    });
    ids.forEach(function (k) { panels[k].hidden = k !== id; });
    cols.forEach(function (c) {
      var on = c.getAttribute('data-np-col') === id;
      c.classList.toggle('is-current', on);
      if (c.tagName === 'TH') { if (on) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current'); }
    });
  }
  function reveal(id, target, smooth) {
    (target || panels[id]).scrollIntoView({ behavior: smooth && !reduce.matches ? 'smooth' : 'auto', block: 'start' });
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
    t.addEventListener('click', function (e) { e.preventDefault(); choose(t.getAttribute('data-np-tab'), phone.matches); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, j = -1;
      if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % tabs.length;
      else if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i - 1 + tabs.length) % tabs.length;
      else if (k === 'Home') j = 0;
      else if (k === 'End') j = tabs.length - 1;
      else if (k === ' ' || k === 'Spacebar') { e.preventDefault(); t.click(); return; }
      if (j < 0) return;
      e.preventDefault();
      tabs[j].focus();
      choose(tabs[j].getAttribute('data-np-tab'), false);
    });
  });

  // any other link on the page to a model or its specifications (hero bubbles, switcher, comparison heads)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute('data-np-tab')) return;
    var href = a.getAttribute('href'), id = tierOf(href);
    if (!id) return;
    e.preventDefault();
    choose(id, true, /^#spec-/i.test(href) ? href : null);
  });
  addEventListener('hashchange', function () {
    var id = tierOf(location.hash);
    if (id) choose(id, true, /^#spec-/i.test(location.hash) ? location.hash : null);
  });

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

// What you get, the scroll story (2026-12-22, as on the QMS page). Without this script, and on phones (under 768px), the
// items stand one under the other with every line in the page's own height. From 768px, wherever the browser has
// overflow: clip (which keeps the model's cut corners without stopping position: sticky), the list is pinned (.is-pin)
// and its track is made one step (60% of the window height) longer for every further item: how far the track has scrolled
// picks the current item (.is-cur; the ones above it .is-before, below .is-after; ncs-page.css moves them in and out).
// A rail under the text (Back, one segment an item, Next) fills as you scroll and scrolls the page to an item when
// pressed. Reduced motion: the items swap at once and the page jumps instead of gliding.
(function () {
  var stories = [].slice.call(document.querySelectorAll('[data-np-get]'));
  if (!stories.length || !window.matchMedia) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var phone = matchMedia('(max-width: 767px)');
  var clipOk = !!(window.CSS && CSS.supports && CSS.supports('overflow', 'clip'));
  var STEP = 0.6;
  function arrow(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  function clamp(v, a, b) { return Math.min(Math.max(v, a), b); }

  stories.forEach(function (root) {
    var pin = root.querySelector('.np-get__pin');
    var items = [].slice.call(root.querySelectorAll('.np-get__item'));
    var n = items.length, cur = -1, on = false, raf = 0;
    if (!pin || n < 2) return;

    var nav = document.createElement('div');
    nav.className = 'np-get__nav';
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
    var prev = button('np-get__arrow', 'Previous part', arrow('M15 5l-7 7 7 7'));
    var next = button('np-get__arrow', 'Next part', arrow('M9 5l7 7-7 7'));
    var segWrap = document.createElement('div');
    segWrap.className = 'np-get__segs';
    var segs = items.map(function (li, i) {
      var h = li.querySelector('h5');
      var b = button('np-get__seg', (i + 1) + ' of ' + n + ': ' + (h ? h.textContent : ''));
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
      var txt = items[i].querySelector('.np-get__txt');
      if (txt) txt.scrollTop = 0;
      more(txt);
    }
    // a description taller than its area (only in a very short window): fade its bottom edge until scrolled to the end
    function more(txt) { if (txt) txt.classList.toggle('is-more', on && txt.scrollHeight - txt.scrollTop - txt.clientHeight > 4); }
    // measured again once the text has risen in (while its lines slide up from below they count as overflow)
    items.forEach(function (li) { var t = li.querySelector('.np-get__txt'); if (!t) return; t.addEventListener('scroll', function () { more(t); }, { passive: true }); t.addEventListener('transitionend', function () { more(t); }); });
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
        root.style.setProperty('--np-get-step', STEP * 100 + 'vh');
      }
      on = want;
      if (!want) {
        root.classList.remove('is-pin');
        cur = -1;
        items.forEach(function (li) {
          li.classList.remove('is-cur', 'is-before', 'is-after');
          var t = li.querySelector('.np-get__txt');
          if (t) t.classList.remove('is-more');
        });
        return;
      }
      update();
      if (cur > -1) more(items[cur].querySelector('.np-get__txt'));
    }
    function tick() { if (on && !raf) raf = requestAnimationFrame(update); }
    addEventListener('scroll', tick, { passive: true });
    addEventListener('resize', mode);
    addEventListener('load', mode);
    if (phone.addEventListener) phone.addEventListener('change', mode);
    var panel = root.closest('[data-np-panel]');
    if (panel && window.MutationObserver) new MutationObserver(function () { if (!panel.hidden) mode(); }).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(mode);
    mode();
  });
})();

// Motion (off under reduced motion; everything is visible without this script). Nothing is hidden until the visitor
// really scrolls (wheel, touch or a key), so a full-page capture never shows gaps; then the cards still below the fold
// fade up as they come in.
(function () {
  if (!window.IntersectionObserver || !window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var main = document.querySelector('main.np-page');
  if (!main) return;
  var CARDS = '.np-three > li, .np-mcard, .np-part, .np-get:not(.is-pin) .np-get__item, .np-fn, .np-path__step, .np-calls__list li, .np-faq__list details';
  var armed = false;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.classList.add('is-in');
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
  function below(el) { var r = el.getBoundingClientRect(); return !r.height || r.top > innerHeight; }
  function arm() {
    if (armed) return;
    armed = true;
    ['wheel', 'touchstart', 'keydown'].forEach(function (k) { removeEventListener(k, arm); });
    [].slice.call(main.querySelectorAll(CARDS)).forEach(function (el, i) {
      if (!below(el)) return;
      el.classList.add('np-rv');
      el.style.setProperty('--rv', (i % 3) * 70 + 'ms');
      io.observe(el);
    });
  }
  ['wheel', 'touchstart', 'keydown'].forEach(function (k) { addEventListener(k, arm, { passive: true }); });
  main.addEventListener('focusin', function (e) {
    var c = e.target.closest && e.target.closest('.np-rv');
    if (c) c.classList.add('is-in');
  });
})();

// The floating Download brochure and WhatsApp buttons (layout.mjs, shared by every page), on THIS page and on phones
// only: they step aside while the visitor scrolls down and come back on the way up or once the page has stopped for a
// moment. They are always there without this script; one that holds keyboard focus never hides.
(function () {
  var fabs = [].slice.call(document.querySelectorAll('main.np-page ~ .fab'));
  if (!fabs.length || !window.matchMedia) return;
  var phone = matchMedia('(max-width: 767px)');
  var lastY = scrollY, timer = 0, away = false;
  function set(v) {
    if (v && fabs.indexOf(document.activeElement) > -1) v = false;
    if (v === away) return;
    away = v;
    fabs.forEach(function (f) { f.classList.toggle('np-fab-away', v); });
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
})();
