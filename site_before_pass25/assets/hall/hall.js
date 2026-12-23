// /products/queue-management-2/ (build/hall.mjs). 1: the camera and the visitor follow the scroll through the hall.
// 2: a part opens in the side sheet. 3: one tier open at a time. Without script the page reads top to bottom, all open.
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)');

  // ------------------------------------------------------------ the hall
  (function () {
    var root = document.querySelector('[data-hall]');
    if (!root) return;
    var stage = root.querySelector('.hl-stage'), acts = root.querySelector('.hl-open .btn-row'), lead = root.querySelector('.hl-open .t-lead'), card = root.querySelector('.hl-ticket'), cam = root.querySelector('[data-cam]'), man = root.querySelector('[data-visitor]');
    var stops = [].slice.call(root.querySelectorAll('[data-stop]')), links = [].slice.call(root.querySelectorAll('.hl-rail a'));
    var states = [].slice.call(root.querySelectorAll('[data-s]')).map(function (g) { return [g].concat(g.dataset.s.split('-').map(Number)); });
    var S = JSON.parse(root.dataset.stops), R = JSON.parse(root.dataset.route), last = S.length - 1;
    var W = 0, H = 0, mid = [], views = [], now = null, goal = 0, raf = 0, shown = -1;

    function measure() {
      W = stage.clientWidth; H = stage.clientHeight;
      var top = root.getBoundingClientRect().top + scrollY;
      // the scroll position at which each stop is in the middle of the screen
      mid = stops.map(function (el, i) { var r = el.getBoundingClientRect(); return !i ? top : r.top + scrollY + (W >= 1024 ? (r.height - innerHeight) / 2 : r.height - innerHeight); });
      var wide = W >= 1024, foot = acts.getBoundingClientRect().bottom - stops[0].getBoundingClientRect().top + 16, side = card.getBoundingClientRect().right, edge = Math.max(lead.getBoundingClientRect().right, acts.lastElementChild.getBoundingClientRect().right) + 20,
        u = wide ? Math.min((W - side) / 948, H / 800) : Math.min(W / 560, H / 1000);
      views = S.map(function (s, i) {
        // opening view: the whole hall, below and beside the headline; later stops: the subject beside (or above) its ticket
        if (!i) {
          // wide: the hall (1715 units across, 615 of them left of its back corner) fills the space right of the words
          // narrow: it stands under the buttons, the entrance and the first counters in view
          var k = wide ? Math.max(.42, Math.min((W * 1.005 - edge) / 1715, (H - 96) / 1330)) : Math.max(.26, Math.min((H - foot) / 1180, W / 1250));
          return wide ? [k, Math.max(W * 1.005 - 1100 * k, edge + 615 * k), H * .555 - 190 * k] : [k, W * .5 - 185 * k, foot + 300 * k];
        }
        if (!wide) return [s[5] * u, W * .5 - s[3] * s[5] * u, H * .34 - s[4] * s[5] * u];
        var z = s[2] * u;
        return [z, (side + W) / 2 - s[0] * z, H * .54 - s[1] * z];
      });
    }
    // hold at each stop, travel between them
    function ease(t) { t = Math.min(1, Math.max(0, (t - .22) / .56)); return t * t * (3 - 2 * t); }
    function along(leg, t) {
      var d = [0], i;
      for (i = 1; i < leg.length; i++) d.push(d[i - 1] + Math.hypot(leg[i][0] - leg[i - 1][0], leg[i][1] - leg[i - 1][1]));
      var want = d[d.length - 1] * t;
      for (i = 1; i < leg.length - 1 && d[i] < want; i++);
      if (leg.length < 2) return leg[0];
      var f = (want - d[i - 1]) / (d[i] - d[i - 1]);
      return [leg[i - 1][0] + (leg[i][0] - leg[i - 1][0]) * f, leg[i - 1][1] + (leg[i][1] - leg[i - 1][1]) * f];
    }
    function target() {
      var y = scrollY, i = 0;
      while (i < last && y >= mid[i + 1]) i++;
      return i >= last ? last : i + Math.max(0, (y - mid[i]) / (mid[i + 1] - mid[i]));
    }
    function draw(p) {
      var i = Math.min(last - 1, Math.floor(p)), raw = p - i, t = ease(raw), a = views[i], b = views[i + 1];
      // zoom on a log scale and keep the focus point on a straight line, so the move never swings
      var k = a[0] * Math.pow(b[0] / a[0], t), m = Math.abs(b[0] - a[0]) < 1e-4 ? t : (k - a[0]) / (b[0] - a[0]);
      cam.setAttribute('transform', 'translate(' + (a[1] + (b[1] - a[1]) * m).toFixed(2) + ' ' + (a[2] + (b[2] - a[2]) * m).toFixed(2) + ') scale(' + k.toFixed(4) + ')');
      var at = along(R[i + 1], t);
      man.setAttribute('transform', 'translate(' + at[0].toFixed(1) + ' ' + at[1].toFixed(1) + ')');
      var s = Math.round(i + t);
      if (s === shown) return;
      shown = s;
      states.forEach(function (g) { g[0].style.display = s >= g[1] && s <= g[2] ? '' : 'none'; });
      links.forEach(function (l, n) { n + 1 === s ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current'); });
      root.dataset.at = s; walking();
    }
    // on a narrow screen the floating buttons would lie on the ticket: they step aside from the first stop to the last
    var near = true;
    function walking() { document.documentElement.classList.toggle('hl-walking', near && shown > 0); }
    function frame() {
      raf = 0;
      var d = goal - now;
      now = Math.abs(d) < .0015 ? goal : now + d * .16;
      draw(now);
      if (now !== goal) raf = requestAnimationFrame(frame);
    }
    function scroll() {
      goal = target();
      if (still.matches) { goal = Math.round(goal); now = goal; return draw(now); }
      if (!raf) raf = requestAnimationFrame(frame);
    }
    function fit() { measure(); goal = now = still.matches ? Math.round(target()) : target(); draw(now); }
    fit();
    root.classList.add('is-ready');
    addEventListener('scroll', scroll, { passive: true });
    addEventListener('resize', fit);
    addEventListener('load', fit);
    // the pulse on the link to head office runs only while the hall is on screen
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { near = e[0].isIntersecting; root.classList.toggle('is-off', !near); walking(); }, { rootMargin: '-45% 0px -10% 0px' }).observe(root);
  })();

  // ------------------------------------------------------------ the side sheet
  (function () {
    var d = document.getElementById('hl-sheet');
    if (!d || !d.showModal) return;
    var body = d.querySelector('.hl-sheet__body'), x = d.querySelector('.hl-sheet__x'), from = null, t = 0;
    document.querySelectorAll('[data-part]').forEach(function (b) {
      b.addEventListener('click', function () {
        clearTimeout(t); d.classList.remove('is-leaving');
        from = b; body.textContent = '';
        body.appendChild(document.getElementById('part-' + b.dataset.part).content.cloneNode(true));
        d.showModal(); body.scrollTop = 0; x.focus();
      });
    });
    function close() {
      if (still.matches) return d.close();
      d.classList.add('is-leaving'); clearTimeout(t);
      t = setTimeout(function () { d.classList.remove('is-leaving'); d.close(); }, 180);
    }
    x.addEventListener('click', close);
    d.addEventListener('click', function (e) { if (e.target === d) close(); });
    d.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    d.addEventListener('close', function () { if (from) from.focus({ preventScroll: true }); from = null; });
  })();

  // ------------------------------------------------------------ the tiers
  (function () {
    var box = document.querySelector('[data-tiers]');
    if (!box) return;
    var list = [].slice.call(box.children);
    function open(a) {
      list.forEach(function (el) {
        var on = el === a;
        el.classList.toggle('is-open', on);
        el.querySelector('button').setAttribute('aria-expanded', String(on));
        el.querySelector('.hl-tier__body').inert = !on;
      });
      box.dataset.open = list.indexOf(a);
    }
    list.forEach(function (el) {
      // the whole narrow panel is the target; the button carries the keyboard and the name
      el.addEventListener('click', function () { if (!el.classList.contains('is-open')) open(el); });
    });
    box.classList.add('is-js');
    open(list.filter(function (el) { return '#' + el.id === location.hash; })[0] || list[1]);
    addEventListener('hashchange', function () { var h = list.filter(function (el) { return '#' + el.id === location.hash; })[0]; if (h) open(h); });
  })();
})();
