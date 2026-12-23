// Queue Management System page only: "View details" opens a card's details in one dialog. Without this script (or
// without <dialog>) the same content stays in the <details> under each card.
(function () {
  var d = document.getElementById('qms-details');
  if (!d || !d.showModal) return;
  var body = d.querySelector('.qdlg__body'), x = d.querySelector('[data-qdlg-close]'), from = null, home = null, opener = null;
  function back() { if (from && home) home.appendChild(from); from = home = null; }
  document.querySelectorAll('[data-qcard]').forEach(function (c) {
    var b = c.querySelector('.qcard__btn'), m = c.querySelector('.qcard__more');
    b.hidden = false; m.hidden = true;
    b.addEventListener('click', function () {
      back();
      home = m; from = m.querySelector('.qd'); opener = b;
      d.querySelector('[data-qdlg-tier]').textContent = c.dataset.tier;
      d.querySelector('.qdlg__t').textContent = c.querySelector('.qcomp__t').textContent;
      body.appendChild(from); d.showModal(); body.scrollTop = 0; x.focus();
    });
  });
  x.addEventListener('click', function () { d.close(); });
  d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
  // the page behind a modal dialog is inert; this keeps Tab from leaving to the browser's own bar as well
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var a = document.activeElement;
    if (e.shiftKey && a === x) { e.preventDefault(); body.focus(); }
    else if (!e.shiftKey && a === body) { e.preventDefault(); x.focus(); }
  });
  d.addEventListener('close', function () { back(); if (opener) opener.focus({ preventScroll: true }); opener = null; });
})();

// Basic and Enterprise: one component at a time, one picture at a time, and the lightbox. Without this script every component
// and every picture is in view.
(function () {
  function one(buttons, items, root) {
    function show(i, live) {
      buttons.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      items.forEach(function (p, k) { p.hidden = k !== i; });
      if (live) root.classList.add('is-live');
    }
    buttons.forEach(function (b, i) { b.addEventListener('click', function () { show(i, true); }); });
    show(0);
    return show;
  }
  var list = function (root, sel) { return [].slice.call(root.querySelectorAll(sel)); };
  document.querySelectorAll('[data-qx]').forEach(function (x) {
    var nav = x.querySelector('.qx__nav');
    nav.hidden = false; x.classList.add('is-on');
    one(list(nav, 'button'), list(x, '.qx__part'), x);
  });

  var z = document.getElementById('qms-zoom'), can = z && z.showModal;
  var box = can && z.querySelector('.qzoom__pic'), say = can && z.querySelector('.qzoom__bar p'), steps = can ? list(z, '[data-qzoom-step]') : [];
  var pics = [], at = 0, pick = null, opener = null;
  function large(i) {
    at = (i + pics.length) % pics.length;
    var p = pics[at];
    box.replaceChildren(p.querySelector('.qgal__img').firstElementChild.cloneNode(true));
    say.textContent = p.querySelector('figcaption').textContent + ' (' + p.querySelector('.qtag').textContent.toLowerCase() + ')';
    if (pick) pick(at);
  }
  document.querySelectorAll('[data-qgal]').forEach(function (g) {
    var figs = list(g, '.qgal__pic'), thumbs = g.querySelector('.qgal__thumbs'), zoom = g.querySelector('[data-qzoom]'), show = null;
    if (thumbs) { thumbs.hidden = false; show = one(list(thumbs, 'button'), figs, g); }
    if (!can) return;
    zoom.hidden = false;
    zoom.addEventListener('click', function () {
      pics = figs; pick = show; opener = zoom;
      steps.forEach(function (b) { b.hidden = figs.length < 2; });
      large(Math.max(0, figs.findIndex(function (f) { return !f.hidden; })));
      z.showModal(); z.querySelector('[data-qzoom-close]').focus();
    });
  });
  if (!can) return;
  steps.forEach(function (b) { b.addEventListener('click', function () { large(at + Number(b.dataset.qzoomStep)); }); });
  z.addEventListener('keydown', function (e) {
    if (pics.length > 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); large(at + (e.key === 'ArrowLeft' ? -1 : 1)); }
  });
  z.querySelector('[data-qzoom-close]').addEventListener('click', function () { z.close(); });
  z.addEventListener('click', function (e) { if (e.target === z) z.close(); });
  z.addEventListener('close', function () { box.replaceChildren(); if (opener) opener.focus({ preventScroll: true }); opener = null; });
})();
