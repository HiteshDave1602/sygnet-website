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

// The What is it demo (2026-12-22, second brief: a looping animation the visitor can take over; third brief the same
// day: the same behaviour, made richer). Inside the three step cards of "What is a queue management system?" a 9 second
// loop plays once the list is on screen: a touch pointer glides in on a curve and taps a service key on the token
// dispenser (step 1, a ripple on the tap); a paper token A103 slides out of the slot, comes loose and glides along a
// path (no dotted trail behind it since 2026-12-23), over the chevron to the calling pad (step 2, Get called), where it waits at
// the pad's top edge; the pointer taps Next (a pulsing ring waits round it), the key sinks and springs back, the LCD
// types CALLING A103; the token glides on over the next chevron to the waiting display (step 3, Wait comfortably; A102
// at counter 01) and settles as the "Your token A103" marker, the first of the waiting people dots under the display
// lights up; the display flips to A103 with a flash, a bloom, a ripple ring and a short sparkle, the dots move up by one,
// a "Your turn" pill pops in, the sound-wave icon shows (no sound), the marker turns to a check; a hold, a soft fade, and
// it starts again. Each step's hexagon fills with a check (a ring bursts from it) as it is done; each chevron (on a
// phone, each rail) lights up as the token passes it (since the user's fourth brief there is no card round a step, so no
// lift, glow or tilt either). The drawings are shown larger: their empty margins are
// trimmed (the viewBox) and qms-page.css gives each stage the room for its device, a soft floor shadow and a glass sheen.
// It stops while the pointer is over the cards, while focus is in them, while they are off screen, and with Pause demo.
// Tapping a service key or Next takes over: the loop stops and the visitor drives the same flow by hand (a key prints the
// next token, which travels to the calling pad; Next calls it, it travels on to the display; Next before any token calls
// the next number anyway and the keys pulse). Try again resets and starts the loop again. Reduced motion: nothing plays
// by itself; Play demo runs the steps once with instant changes (no pointer, no flight: the path and token just appear).
// The clock only runs while it plays, and every running animation in the section is paused with it. Every control is a
// real button (each at least 44px), the moving parts are aria-hidden, a polite live line says when a token is printed and
// called. The "Tap to try" pills sit above their device, never over a key; the pointer stays inside the drawings, away
// from the controls under the cards. The drawings only carry hooks (qms-illustrations.mjs, demo); without this script the
// section is exactly as before. The page is never scrolled by it.
// 2026-12-23, the stage (user brief: the same three steps, order, words, colours, fonts and timing, shown differently):
// the three devices no longer stand side by side. They share one stage, a soft card (the list itself), and only the
// step on show is in it: the dispenser, then the calling pad, then the waiting display. A stepper above it (1 Take a
// token, 2 Get called, 3 Wait comfortably, the steps' own headings) marks the step on show and ticks the finished ones;
// each step is a button. When the step changes, the device leaves to one side and the next comes in from the other,
// while the paper token flies from the one to the next on the layer over the section (so it can leave the card). Under
// the stage only the step on show's line is seen (the lines are moved there, not copied). Picking a step takes over like
// a tap: the loop stops and that step is shown made whole (a token waiting on the pad for step 2, the token called on
// the display for step 3; from step 2, step 3 sends the waiting token on as Next does). The headings stay in the list for
// screen readers (visually hidden), the steps of the stepper carry aria-current="step".
// Later the same day (user brief), from 1024px: two columns, the heading, its line and the stepper upright on the left
// (each step also shows its own line), the stage with its line and the controls on the right; below 1024px as above.
// Replaced the same day (user brief: no empty space beside the stage): from 1024px the heading, the stepper over the
// stage, and the stage as wide as the page's content with all three devices in it side by side (dispenser, pad,
// display), a chevron between each two; the step on show is in full colour with a soft glow, the other two dimmed. The
// token flies from device to device through the chevrons; nothing slides. Below 1024px the one-device stage as above.
// Replaced again the same day (user brief), the waiting hall: the list is one wide panel at every width, each step a zone
// of a drawn hall (qms-page.mjs zone(): the entrance with the dispenser, the counter with the pad on its desk and a
// staff member, the waiting area with the display on the wall over three chairs), its heading and line under it as its
// caption (nothing is moved or hidden any more); one dotted path joins the zones. From 1024px the zones stand side by
// side; below, one under another with the path down the left. The loop is the same, with token A104: the printed token
// travels along the path to the counter and waits on the desk beside the pad; Next sends a light pulse along the path
// to the display, which calls the token with the sound-wave arcs while the people dots pulse. The zone on show is in
// full colour with a soft glow, the others dimmed; tapping a zone picks its step (as the stepper does).
(function () {
  var list = document.querySelector('.qp-what [data-qp-demo]');
  if (!list || !window.matchMedia || !window.requestAnimationFrame) return;
  var sec = list.closest('.qp-what');
  // by device, whatever their order on the page: 0 the dispenser, 1 the waiting display, 2 the calling pad (st.active and
  // st.done count the same way). Since the user's change the steps read Take a token, Get called, Wait comfortably
  var lis = ['dispenser', 'wad1', 'callpad'].map(function (k) { return list.querySelector('[data-qp-art="' + k + '"]'); });
  if (!lis[0] || !lis[1] || !lis[2]) return;
  var cards = lis.map(function (li) { return li.querySelector('.qp-step'); });
  var figs = lis.map(function (li) { return li.querySelector('.qp-fig'); });
  var svgs = figs.map(function (f) { return f && f.querySelector('svg.qa'); });
  // each zone's backdrop: its viewBox is the zone in hall units, the zone's own drawing box
  var bgs = figs.map(function (f) { return f && f.querySelector('svg.qp-hall__bg'); });
  if (!cards[0] || !cards[1] || !cards[2] || !svgs[0] || !svgs[1] || !svgs[2] || !svgs[0].viewBox || !bgs[0] || !bgs[1] || !bgs[2]) return;
  var leg2Path = bgs[2].querySelector('.qp-hall__leg2');
  var leg1a = bgs[0].querySelector('.qp-hall__leg1a'), leg1b = bgs[2].querySelector('.qp-hall__leg1b');   // the token's path, in two zones
  if (!leg2Path || !leg2Path.getPointAtLength) return;
  var tok = svgs[1].querySelector('.qa-tok');
  var lcd = [].slice.call(svgs[2].querySelectorAll('[data-lcd]'));
  var nextKey = svgs[2].querySelector('.qa-k[data-k="next"]');
  // the LCD's first row (CALLING and the token), typed in when Next is pressed
  var row1 = [].filter.call(svgs[2].querySelectorAll('text'), function (t) { return t.getAttribute('y') === '44'; });
  if (!tok || lcd.length !== 4 || !nextKey) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function still() { return reduce.matches || document.documentElement.getAttribute('data-motion') === 'off'; }
  var START = 103, LOOP = 9000, END = 7500, PRINT = 950, LEG = 700;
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
  row1.forEach(function (t, i) { t.classList.add('qa-lcd1'); t.style.setProperty('--i', i); });

  // (the drawings come cropped to what is drawn since the hall: qms-page.mjs, HALL's vb)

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
  var hintSvc = hide(el('span', 'qp-demo__hint', 'Tap to try'));
  var hintNext = hide(el('span', 'qp-demo__hint', 'Tap to try'));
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
  // the glass sheen over each device's body (the hall's backdrop has the floor shadows)
  var sheens = figs.map(function (f) { var e = hide(el('span', 'qp-demo__sheen')); f.appendChild(e); return e; });
  var ring = hide(el('span', 'qp-demo__ring'));          // the pulsing ring round Next while a token waits
  var bloom = hide(el('span', 'qp-demo__bloom'));        // the LED's soft red bloom
  var sparks = hide(el('span', 'qp-demo__sparks'));      // the short sparkle when the token is called
  for (k = 0; k < 10; k++) {
    var sp = el('i');
    sp.style.setProperty('--a', (k * 36 + (k % 2 ? 14 : 0)) + 'deg');
    sp.style.setProperty('--r', (k % 2 ? 36 : 54) + 'px');
    sparks.appendChild(sp);
  }
  var turn = hide(el('span', 'qp-demo__turn', 'Your turn'));
  var q = hide(el('span', 'qp-demo__q'));                // the people waiting, one dot each; the 7th steps in
  for (k = 0; k < 7; k++) { var d = el('i'); d.style.setProperty('--i', k); q.appendChild(d); }
  // the token's journey: a layer over the whole section (so it can cross from card to card, and use the page margin)
  var trail = hide(el('div', 'qp-demo__trail'));
  var fly = el('span', 'qp-demo__fly'), flyP = el('span', 'qp-demo__fp'), flyN = el('b', 'qp-demo__pn');
  flyP.appendChild(el('span', 'qp-demo__pk', 'TOKEN'));
  flyP.appendChild(flyN);
  fly.appendChild(flyP);
  trail.appendChild(fly);
  // the light pulse Next sends along the path to the display
  var pulse = el('span', 'qp-demo__pulse');
  trail.appendChild(pulse);
  var FINGER = '<svg viewBox="0 0 40 40" focusable="false"><circle cx="20" cy="20" r="17"/><circle cx="20" cy="20" r="6.5"/></svg>';
  var fingers = [0, 2].map(function (i) { var f = hide(el('span', 'qp-demo__finger')); f.innerHTML = FINGER; figs[i].appendChild(f); return f; });
  var taps = [0, 2].map(function (i) { var t = hide(el('span', 'qp-demo__tap')); t.innerHTML = '<i></i><i></i>'; figs[i].appendChild(t); return t; });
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
  [bloom, ripple, sparks, wave, q, mine, turn].forEach(function (e) { figs[1].appendChild(e); });
  figs[2].appendChild(ring);
  figs[2].appendChild(next);
  figs[2].appendChild(hintNext);
  // the steps' order: Take a token (the dispenser), Get called (the pad), Wait comfortably (the display), as lis indexes
  var ORD = [0, 2, 1];
  // the stepper: one button per step, made from the step's own heading (its hexagon number and its name)
  var steps = el('ol', 'qp-demo__steps'), stepLis = [], stepBs = [];
  ORD.forEach(function (i, j) {
    var li = lis[i], h = li.querySelector('h3');
    li.id = li.id || 'qp-what-' + li.getAttribute('data-qp-art');
    var sl = el('li'), b = el('button', 'qp-demo__stp');
    b.type = 'button';
    b.setAttribute('aria-controls', li.id);
    var n = h && h.querySelector('.qp-num');
    if (n) {
      n = n.cloneNode(true);
      var s = document.createElementNS(NS, 'svg');
      s.setAttribute('class', 'qp-num__ok');
      s.setAttribute('viewBox', '0 0 16 16');
      s.setAttribute('aria-hidden', 'true');
      s.setAttribute('focusable', 'false');
      s.innerHTML = '<path d="M3.5 8.5l3 3 6-7"/>';
      n.appendChild(s);
      n.appendChild(hide(el('span', 'qp-num__ring')));
      b.appendChild(n);
    }
    var nm = h && h.querySelector(':scope > span:not(.qp-num)');
    b.appendChild(el('span', 'qp-demo__stl', nm ? nm.textContent : ''));
    sl.appendChild(b);
    steps.appendChild(sl);
    stepLis.push(sl);
    stepBs.push(b);
  });
  // the stepper over the hall; under it the controls and the live line (each step's line stays under its zone)
  var wrap = list.parentNode;
  wrap.insertBefore(steps, list);
  [bar, status].reduce(function (prev, e) { wrap.insertBefore(e, prev.nextSibling); return e; }, list);
  sec.appendChild(trail);
  // the wide hall (from 1024px, as in qms-page.css): the zones side by side; below it one under another
  var wide = matchMedia('(min-width: 1024px)');

  // ---- placing: drawing units (the viewBox) to pixels in the figure, the drawing being centred in its box. The card
  // could be drawn smaller (a transform): k brings the measures back to the figure's own pixels
  function geo(i) {
    var f = figs[i].getBoundingClientRect(), r = svgs[i].getBoundingClientRect(), vb = svgs[i].viewBox.baseVal;
    var k = figs[i].offsetWidth / (f.width || 1), rw = r.width * k, rh = r.height * k;
    var s = Math.min(rw / vb.width, rh / vb.height);
    return { s: s, w: figs[i].offsetWidth, h: figs[i].offsetHeight,
      x: (r.left - f.left) * k + (rw - vb.width * s) / 2 - vb.x * s, y: (r.top - f.top) * k + (rh - vb.height * s) / 2 - vb.y * s };
  }
  function box(e, g, x, y, w, h, min) {
    var pw = Math.max(w * g.s, min || 0), ph = Math.max(h * g.s, min || 0);
    var cx = g.x + (x + w / 2) * g.s, cy = g.y + (y + h / 2) * g.s;
    e.style.left = (cx - pw / 2).toFixed(1) + 'px'; e.style.top = (cy - ph / 2).toFixed(1) + 'px';
    e.style.width = pw.toFixed(1) + 'px'; e.style.height = ph.toFixed(1) + 'px';
  }
  function at(e, g, x, y) { e.style.left = (g.x + x * g.s).toFixed(1) + 'px'; e.style.top = (g.y + y * g.s).toFixed(1) + 'px'; }
  function radius(e, g, r) { e.style.borderRadius = (r * g.s).toFixed(1) + 'px'; }
  // a hint pill: over the point (its caret points down at it), kept inside the figure; the caret follows the point
  function hintAt(e, g, x, y) {
    var px = g.x + x * g.s, hw = e.offsetWidth / 2, cx = Math.max(hw + 6, Math.min(g.w - hw - 6, px));
    e.style.left = cx.toFixed(1) + 'px'; e.style.top = (g.y + y * g.s).toFixed(1) + 'px';
    e.style.setProperty('--qp-caret', Math.max(12 - hw, Math.min(hw - 12, px - cx)).toFixed(1) + 'px');
  }
  function keyAt(k) { return [70 + ((k - 1) % 2) * 80, 86.5 + Math.floor((k - 1) / 2) * 42]; }   // a service key's centre, in units
  // the calling pad leans back in the hall (qms-illustrations.mjs PAD_TILT): its drawing is foreshortened to TILT of its
  // height about its foot (y 248), so a point of the pad's own drawing is at py(y)
  var TILT = .55;
  function py(y) { return 248 + (y - 248) * TILT; }
  function layout() {
    var g = geo(0);
    figs[0].style.setProperty('--qp-s', g.s.toFixed(3));
    // each key's cell: the key and half the gap round it (80 x 42 units), so the cells touch and never overlap (an
    // overlap would press a neighbour). With the dispenser drawn to scale (2026-12-23) a cell is about 38 x 20px at
    // 1440 and smaller on a phone: 44px cells would cover the next key's middle, so there is no minimum here
    svcs.forEach(function (b, i) { box(b, g, 30 + (i % 2) * 80, 65.5 + Math.floor(i / 2) * 42, 80, 42); });
    box(slot, g, 68, 251, 84, 79);
    hintAt(hintSvc, g, 110, 10);            // above the dispenser's top edge
    box(sheens[0], g, 20, 10, 180, 272); radius(sheens[0], g, 16);
    g = geo(1);
    box(bloom, g, 24, 22, 392, 104); radius(bloom, g, 5);
    box(ripple, g, 238, 13, 120, 120);
    at(sparks, g, 298, 73);                 // the middle of the token's digits
    // to scale (2026-12-23), every pill clear of the frame (bezel 10 to 430 x 10 to 138): the sound-wave arcs just right
    // of it at its middle height, "Your turn" above its top edge, the people dots and "Your token" a few pixels under it
    at(wave, g, 436, 74);
    at(turn, g, 220, 10);
    at(q, g, 220, 138); q.style.top = (parseFloat(q.style.top) + 14).toFixed(1) + 'px';
    at(mine, g, 220, 138); mine.style.top = (parseFloat(mine.style.top) + 26).toFixed(1) + 'px';
    box(sheens[1], g, 10, 10, 420, 128); radius(sheens[1], g, 12);
    g = geo(2);
    box(next, g, 150.5, py(156.5), 39, 36 * TILT, 46);
    box(ring, g, 150.5, py(156.5), 39, 36 * TILT); radius(ring, g, 7);
    hintAt(hintNext, g, 170, py(8));        // above the pad, over Next's column
    box(sheens[2], g, 14, py(8), 192, 230 * TILT); radius(sheens[2], g, 16);
    if (st && st.leg) redraw();
  }

  // ---- the token's journey along the hall's dotted path. Points in the trail layer's pixels; a route is a few corners,
  // rounded, sampled densely
  // where it waits: standing on the desk top just left of the pad (counter zone units, qms-illustrations.mjs HALL); its size
  var RAD = 1e4, DOCK = [124, 281.5], DOCK_S = .5;
  var legAnims = [];
  function rel(e) {
    var r = e.getBoundingClientRect(), t = trail.getBoundingClientRect(), l = r.left - t.left, tp = r.top - t.top;
    return { l: l, t: tp, r: l + r.width, b: tp + r.height, w: r.width, h: r.height };
  }
  function unit(i, x, y) { var g = geo(i), f = rel(figs[i]), k = f.w / (figs[i].offsetWidth || 1); return [f.l + (g.x + x * g.s) * k, f.t + (g.y + y * g.s) * k]; }
  // a point of a zone, in its hall units (the backdrop's viewBox is the zone)
  function zpt(i, x, y) { var f = rel(figs[i]), vb = bgs[i].viewBox.baseVal; return [f.l + x * f.w / vb.width, f.t + y * f.h / vb.height]; }
  // side by side (from 1024px) both keep to the drawn path (to scale, 2026-12-23): the token comes out of the slot, follows
  // the dots from the slot's end up to 270 units, over the first gap and down onto the desk beside the pad; the pulse
  // leaves the Next key, follows the dots past the staff member, crosses the second gap at 85 units (the display's
  // middle) and reaches the display's left end. One under another, both go by the path down the left side (the rail
  // through the hexagons)
  function samples(i, path, n, out) {
    var L = path.getTotalLength();
    for (var k = 0; k <= n; k++) { var p = path.getPointAtLength(L * k / n); out.push(zpt(i, p.x, p.y)); }
    return out;
  }
  function routes() {
    var s = rel(slot), A = [s.l + s.w / 2, s.t + s.h / 2], D = zpt(2, DOCK[0], DOCK[1]);
    var N = unit(2, 170, py(174.5)), E = zpt(1, 124, 85);
    if (wide.matches && leg1a && leg1b) {
      var out = samples(0, leg1a, 24, [A]);   // from the printed paper onto the dots at the slot's end
      samples(2, leg1b, 16, out).push(D);
      var up = samples(2, leg2Path, 30, [N]);
      up.push(zpt(1, 0, 85), E);
      return { legs: [out, up] };
    }
    var x = rel(lis[0]).l + 18;
    return { legs: [[A, [x, A[1]], [x, D[1]], D], [N, [x, N[1]], [x, E[1]], E]] };
  }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function curve(pts, r) {
    var out = [pts[0]], cur = pts[0];
    function line(a, b) { var n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)); for (var j = 1; j <= n; j++) out.push(lerp(a, b, j / n)); }
    for (var i = 1; i < pts.length; i++) {
      var p = pts[i];
      if (i === pts.length - 1) { line(cur, p); break; }
      var nx = pts[i + 1], d1 = Math.hypot(p[0] - cur[0], p[1] - cur[1]), d2 = Math.hypot(nx[0] - p[0], nx[1] - p[1]);
      var rr = Math.min(r, d1 / 2, d2 / 2), s1 = d1 ? lerp(p, cur, rr / d1) : p, s2 = d2 ? lerp(p, nx, rr / d2) : p;
      line(cur, s1);
      for (var j = 1; j <= 10; j++) { var t = j / 10; out.push(lerp(lerp(s1, p, t), lerp(p, s2, t), t)); }
      cur = s2;
    }
    var len = [0];
    for (var m = 1; m < out.length; m++) len.push(len[m - 1] + Math.hypot(out[m][0] - out[m - 1][0], out[m][1] - out[m - 1][1]));
    return { p: out, len: len, L: len[len.length - 1] };
  }
  function along(c, dist) {
    var L = c.len, lo = 0, hi = L.length - 1;
    if (dist <= 0) return c.p[0];
    if (dist >= c.L) return c.p[hi];
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (L[m] < dist) lo = m; else hi = m; }
    return lerp(c.p[lo], c.p[hi], (dist - L[lo]) / ((L[hi] - L[lo]) || 1));
  }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function flyT(p, s, r) { return 'translate(' + p[0].toFixed(1) + 'px, ' + p[1].toFixed(1) + 'px) translate(-50%, -50%) scale(' + s.toFixed(3) + ') rotate(' + (r || 0).toFixed(1) + 'deg)'; }
  function dotT(p) { return 'translate(' + p[0].toFixed(1) + 'px, ' + p[1].toFixed(1) + 'px)'; }
  // the token glides along the route (eased, a slight sway; it shrinks from s0 to s1 over the first part of the way, so it
  // is small by the time it reaches the desk). The longer way down the left side takes a little longer (at most 900ms)
  function run(c, s0, s1) {
    fly.style.transform = flyT(along(c, c.L), s1, 0);
    if (still()) return;
    var kf = [];
    for (var j = 0; j <= 36; j++) { var t = j / 36, e = ease(t); kf.push({ offset: t, transform: flyT(along(c, e * c.L), s0 + (s1 - s0) * Math.min(1, e * 2.4), Math.sin(t * Math.PI) * -8) }); }
    legAnims.push(fly.animate(kf, { duration: Math.max(LEG, Math.min(900, c.L * 1.2)), fill: 'both' }));
  }
  // the paper comes loose from the slot
  function flyOn() {
    var s = rel(slot);
    fly.style.width = s.w.toFixed(1) + 'px'; fly.style.height = s.h.toFixed(1) + 'px';
    fly.style.setProperty('--qp-s', figs[0].style.getPropertyValue('--qp-s'));
    flyN.textContent = name(st.token);
    slot.classList.remove('is-out');
    slot.classList.add('is-gone');
    fly.classList.add('is-on');
    st.leg = 1;
  }
  // the token, at once, in its place on the desk
  function placeDock() { fly.style.transform = flyT(zpt(2, DOCK[0], DOCK[1]), DOCK_S, 0); }
  // leg 1: from the dispenser along the path to the counter, where it waits on the desk
  function leg1() {
    flyOn();
    run(curve(routes().legs[0], RAD), 1, DOCK_S);
  }
  // leg 2: Next sends a light pulse along the path to the display (the token stays on the desk)
  function leg2() {
    var c = curve(routes().legs[1], RAD);
    st.leg = 2;
    pulse.style.transform = dotT(along(c, c.L));
    if (still()) return;
    pulse.classList.add('is-on');
    var kf = [];
    for (var j = 0; j <= 36; j++) { var t = j / 36; kf.push({ offset: t, transform: dotT(along(c, ease(t) * c.L)) }); }
    legAnims.push(pulse.animate(kf, { duration: LEG, fill: 'both' }));
  }
  // the pulse reaches the display: the marker shows; the first person dot is yours
  function arrive() {
    pulse.classList.remove('is-on');
    st.leg = 3; st.mine = true; st.you = true;
    paint();
    if (!still()) replay(mine, 'is-pop');
  }
  function finishLegs() { legAnims.forEach(function (a) { try { a.finish(); } catch (e) { /* nothing to finish */ } }); }
  function clearTrail() {
    legAnims.forEach(function (a) { a.cancel(); });
    legAnims = [];
    fly.classList.remove('is-on');
    fly.style.transform = '';
    pulse.classList.remove('is-on');
  }
  // after a resize: the token, once printed, at once in its place on the desk (a pulse on its way just ends)
  function redraw() {
    legAnims.forEach(function (a) { a.cancel(); });
    legAnims = [];
    pulse.classList.remove('is-on');
    placeDock();
  }

  // ---- the state the drawings show (both the loop and the hand-driven flow paint from it)
  var st, timers = [], sayT = 0, mode = 'auto';
  function fresh(served) {
    return { served: served || START, token: 0, printing: false, active: 1, done: [false, false, false], hint: true, hintNext: false,
      mine: false, called: false, wave: false, turn: false, you: false, shift: false, leg: 0 };
  }
  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearAll() { timers.forEach(clearTimeout); timers = []; }
  function say(msg) { clearTimeout(sayT); status.textContent = ''; sayT = setTimeout(function () { status.textContent = msg; }, 60); }
  function paint() {
    var cur = st.active - 1;
    lis.forEach(function (li, i) {
      li.classList.toggle('is-active', st.active === i + 1);
      li.classList.toggle('is-done', st.done[i]);
    });
    ORD.forEach(function (i, j) {
      stepLis[j].classList.toggle('is-active', i === cur);
      stepLis[j].classList.toggle('is-done', st.done[i]);
      stepLis[j].classList.toggle('is-lit', j > 0 && st.done[ORD[j - 1]]);   // the line into this step, once the one before is done
      if (i === cur) stepBs[j].setAttribute('aria-current', 'step'); else stepBs[j].removeAttribute('aria-current');
    });
    // the path's chevrons: the first lights once the token has left the dispenser, the second once it is called
    list.classList.toggle('is-a1', st.done[0]);
    list.classList.toggle('is-a2', st.done[2]);
    hintSvc.classList.toggle('is-on', st.hint && !st.printing);
    hintNext.classList.toggle('is-on', st.hintNext);
    mine.classList.toggle('is-on', st.mine);
    mine.classList.toggle('is-called', st.called);
    wave.classList.toggle('is-on', st.wave);
    turn.classList.toggle('is-on', st.turn);
    q.classList.toggle('is-you', st.you);
    q.classList.toggle('is-shift', st.shift);
    figs[2].classList.toggle('is-wait', (st.active === 3 && !st.done[2]) || st.hintNext);
    if (st.token) { mineT.textContent = 'Your token ' + name(st.token); flyN.textContent = name(st.token); }
  }
  function replay(e, cls) { e.classList.remove(cls); void e.getBoundingClientRect(); e.classList.add(cls); }
  // a state change that must not animate back (the start of a loop, a new token by hand): no transitions for two frames
  function snap() {
    sec.classList.add('is-snap');
    requestAnimationFrame(function () { requestAnimationFrame(function () { sec.classList.remove('is-snap'); }); });
  }
  // the drawn key sinks onto its base and springs back (without motion: down for a moment)
  function press(g) {
    if (!g) return;
    if (still()) { g.classList.add('is-down'); setTimeout(function () { g.classList.remove('is-down'); }, 170); }
    else replay(g, 'is-press');
  }
  function resetView() {
    clearAll();
    st = fresh();
    slot.classList.remove('is-out', 'is-gone');
    [svgs[1], svgs[2], tok, ripple, wave, figs[0], bloom, sparks, mine, q].forEach(function (e) { e.classList.remove('is-flash', 'is-type', 'is-flip', 'is-go', 'is-nudge', 'is-burst', 'is-pop', 'is-pulse'); });
    taps.forEach(function (t) { t.classList.remove('is-go'); });
    fingers.forEach(function (f) { if (f.getAnimations) f.getAnimations().forEach(function (a) { a.cancel(); }); });
    clearTrail();
    light(name(START)); lcdShow(name(START));
    snap();
    paint();
  }
  function printPaper(n) {
    pNum.textContent = name(n);
    slot.classList.remove('is-out', 'is-gone');
    void slot.getBoundingClientRect();
    slot.classList.add('is-out');
  }
  // the pad's LCD types its first row again, now with token n
  function typeLcd(n) { lcdShow(name(n)); if (!still()) replay(svgs[2], 'is-type'); }
  // the waiting display changes to token n (a flip, a flash, the bloom, a ripple; at once under reduced motion)
  function call(n) {
    st.served = n;
    if (still()) { light(name(n)); return; }
    replay(tok, 'is-flip');
    setTimeout(function () { light(name(st.served)); }, 200);
    replay(svgs[1], 'is-flash');
    replay(bloom, 'is-flash');
    replay(ripple, 'is-go');
  }
  // the visitor's own token is called: the display, the sparkle, the queue moves up and its dots pulse, the marker
  // turns to a check
  function callMine() {
    call(st.token);
    st.called = true; st.wave = true; st.done = [true, true, true]; st.active = 2; st.shift = true;
    paint();
    if (!still()) { replay(sparks, 'is-burst'); replay(q, 'is-pulse'); }
  }
  // the people dots move up by one (someone else is called), from where they stand now
  function shiftQ() {
    q.classList.add('is-snap');
    q.classList.remove('is-shift', 'is-you');
    void q.getBoundingClientRect();
    q.classList.remove('is-snap');
    q.classList.add('is-shift');
  }
  // the pointer: glides in to the part (never from below, where the controls are), taps it at 60% of its time, and leaves
  function point(i, ux, uy, dur) {
    var j = i === 0 ? 0 : 1, f = fingers[j];
    if (still() || !f.animate) return;
    var t = taps[j], g = geo(i);
    var x = g.x + ux * g.s, y = g.y + uy * g.s;
    // on the stage (2026-12-23) it comes in level with the key from the nearer side of the device (outside it, or over its
    // edge where the card is narrow) and leaves the same way, so it never passes over another key on its way
    var side = x > g.w / 2 ? 1 : -1, sx = side > 0 ? Math.min(g.w - 28, x + 96) : Math.max(28, x - 96), sy = y;
    var cx = (sx + x) / 2, cy = y;
    t.style.transform = 'translate(' + x.toFixed(1) + 'px, ' + y.toFixed(1) + 'px)';   // a transform: moving it is no layout shift
    function tr(a, b, s) { return 'translate(' + a.toFixed(1) + 'px, ' + b.toFixed(1) + 'px) scale(' + s + ')'; }
    var kf = [{ offset: 0, transform: tr(sx, sy, 1.1), opacity: 0 }];
    for (var n = 0; n <= 12; n++) {
      var u = ease(n / 12), a = (1 - u) * (1 - u), bb = 2 * u * (1 - u), c = u * u;
      kf.push({ offset: .08 + .47 * n / 12, transform: tr(a * sx + bb * cx + c * x, a * sy + bb * cy + c * y, n ? 1 : 1.1), opacity: 1 });
    }
    kf.push({ offset: .6, transform: tr(x, y, .78), opacity: 1 }, { offset: .68, transform: tr(x, y, 1), opacity: 1 },
      { offset: .82, transform: tr(x, y, 1), opacity: 1 }, { offset: 1, transform: tr(x + side * 26, y, 1), opacity: 0 });
    f.animate(kf, { duration: dur, fill: 'both' });
  }
  function tap(i) { if (!still()) replay(taps[i === 0 ? 0 : 1], 'is-go'); }
  function fadeOut(on) { list.classList.toggle('is-fading', on); trail.classList.toggle('is-fading', on); }

  // ---- the loop: [time in ms, what happens]
  var key = KEYS[0], loop = 0;
  var EVENTS = [
    [0, function () { key = KEYS[loop % KEYS.length]; resetView(); fadeOut(false); }],
    [500, function () { point(0, keyAt(key)[0], keyAt(key)[1], 1000); }],
    [1100, function () { press(svgs[0].querySelector('.qa-k[data-k="' + key + '"]')); tap(0); }],
    [1200, function () { st.token = START + 1; st.printing = true; st.hint = false; printPaper(st.token); paint(); }],
    [2150, function () { st.printing = false; st.done[0] = true; paint(); }],
    [2200, function () { leg1(); }],
    [2500, function () { st.active = 3; paint(); point(2, 170, py(174.5), 1000); if (!loop) say('Token ' + name(st.token) + ' printed.'); }],
    [3100, function () { press(nextKey); tap(2); typeLcd(st.token); }],
    [3300, function () { leg2(); }],
    [3500, function () { st.done[2] = true; st.active = 2; paint(); }],
    [4000, function () { arrive(); }],
    [4150, function () { callMine(); if (!loop) say('Token ' + name(st.token) + ' is now being called.'); }],
    [4350, function () { st.turn = true; paint(); }],
    [8500, function () { fadeOut(true); }]
  ];
  var t = 0, ev = 0, last = 0, raf = 0, frozen = [];
  var want = !still(), inView = false, hover = false, focusIn = false;
  function playing() { return mode === 'auto' && want && inView && !hover && !focusIn && !document.hidden; }
  // while the loop rests, every animation in the cards and on the token's path rests with it (CSS and script alike,
  // pulses included); they go on where they stopped when it plays again. The controls under the cards are left alone
  function anims() { return list.getAnimations({ subtree: true }).concat(trail.getAnimations({ subtree: true })); }
  function freeze() { if (!list.getAnimations) return; anims().forEach(function (a) { if (a.playState === 'running') { a.pause(); frozen.push(a); } }); }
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
    // reduced motion, nothing playing: the hall as the still scene (no zone dimmed), as without the script
    list.classList.toggle('is-still', mode === 'auto' && !want && still());
  }
  function restart() { t = 0; ev = 0; loop = 0; }
  function toAuto() {
    var back = document.activeElement === againB;
    mode = 'auto';
    resetView();
    fadeOut(false);
    status.textContent = '';
    restart();
    want = !still();
    if (back) playB.focus();
    sync();
  }

  // ---- by hand: the first tap on a key or on Next, or a step picked, stops the loop. (Before the stage it started again
  // from A102; now the step on show is kept and made whole, so the stage does not jump: settle)
  function takeOver() {
    if (mode === 'manual') return;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    thaw();
    mode = 'manual';
    fadeOut(false);
    settle();
    label();
  }
  // the step on show, made whole (nothing half done): the dispenser ready, a token waiting on the pad, or the token called
  function settle() {
    clearAll();
    finishLegs();
    fingers.forEach(function (f) { if (f.getAnimations) f.getAnimations().forEach(function (a) { a.cancel(); }); });
    if (st.active === 1) ready();
    else if (st.active === 3 && !st.done[2]) dock(st.token > st.served ? st.token : st.served + 1);
    else called();
  }
  // step 1: the dispenser, ready for a key (the display keeps the number it shows)
  function ready() {
    clearTrail();
    slot.classList.remove('is-out', 'is-gone');
    st = fresh(st.served);
    paint();
  }
  // step 2: token n printed and waiting on the pad's top edge, Next is next; the pad still shows the last number called
  function dock(n) {
    clearTrail();
    st = fresh(st.served);
    st.token = n; st.done[0] = true; st.active = 3; st.hint = false; st.hintNext = true;
    flyOn();
    placeDock();
    lcdShow(name(st.served));
    paint();
  }
  // step 3: the token called on the display (at once: the flip, the marker, the queue moved up, "Your turn")
  function called() {
    if (st.called) { st.turn = true; paint(); return; }
    var n = st.token > st.served ? st.token : st.served + 1;
    clearTrail();
    st = fresh(st.served);
    st.token = n; st.hint = false;
    flyOn();
    placeDock();
    lcdShow(name(n));
    st.leg = 3; st.mine = true; st.you = true;
    callMine();
    st.turn = true;
    paint();
  }
  // a step picked in the stepper (j: its place, 0 to 2)
  function goStep(j) {
    var i = ORD[j];
    takeOver();
    if (i === 0) { if (st.active !== 1 || st.printing) ready(); return; }
    if (i === 2) {
      if (st.active === 3 && !st.done[2] && !st.printing) return;
      clearAll();
      dock(st.served + 1);
      say('Token ' + name(st.token) + ' printed.');
      return;
    }
    if (st.called) return;
    if (st.active === 3 && st.token > st.served) { onNext(); return; }   // the token waiting on the pad is called, as by Next
    clearAll();
    called();
    say('Token ' + name(st.token) + ' is now being called.');
  }
  function print(k) {
    takeOver();
    if (st.printing) return;
    press(svgs[0].querySelector('.qa-k[data-k="' + k + '"]'));
    clearAll();
    clearTrail();
    figs[0].classList.remove('is-nudge');
    st = fresh(st.served);
    st.token = st.served + 1; st.printing = true; st.hint = false;
    snap();
    printPaper(st.token);
    paint();
    later(function () {
      st.printing = false; st.done[0] = true; st.active = 3; st.hintNext = true;
      paint();
      say('Token ' + name(st.token) + ' printed.');
      leg1();
    }, still() ? 0 : PRINT);
  }
  function onNext() {
    takeOver();
    press(nextKey);
    if (st.printing) return;
    if (st.token && st.token > st.served) {   // the waiting token is called: on to the display, then the call
      if (st.leg >= 2) return;                // already on its way
      clearAll();
      finishLegs();
      typeLcd(st.token);
      st.hintNext = false; st.done[2] = true;
      paint();
      var go = still() ? 0 : 150;
      later(function () { leg2(); st.active = 2; paint(); }, go);
      later(arrive, still() ? 0 : go + LEG);
      later(function () { callMine(); say('Token ' + name(st.token) + ' is now being called.'); }, still() ? 0 : go + LEG + 150);
      later(function () { st.turn = true; paint(); }, still() ? 0 : go + LEG + 350);
      return;
    }
    if (st.token) { typeLcd(st.served); call(st.served); say('Token ' + name(st.served) + ' is now being called.'); return; }   // called again
    // no token yet: the counter calls the next number anyway, the queue moves up, and the dispenser's keys pulse
    typeLcd(st.served + 1);
    call(st.served + 1);
    shiftQ();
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
  stepBs.forEach(function (b, j) { b.addEventListener('click', function () { goStep(j); }); });
  // a tap on a zone (not on one of its keys, nor while selecting its words) picks that zone's step, as the stepper does
  lis.forEach(function (li, i) {
    li.addEventListener('click', function (e) {
      if (e.target.closest('button, a') || (window.getSelection && String(window.getSelection()))) return;
      goStep(ORD.indexOf(i));
    });
  });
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
  // the first state is shown as it is, not transitioned into (else, frozen at once while off screen or under the mouse,
  // the first card would wait half-styled)
  if (list.getAnimations && window.CSSTransition) anims().forEach(function (an) { if (an instanceof CSSTransition) an.finish(); });
  if (window.ResizeObserver) { var ro = new ResizeObserver(function () { layout(); }); figs.forEach(function (f) { ro.observe(f); }); }
  else addEventListener('resize', layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  sync();
})();
