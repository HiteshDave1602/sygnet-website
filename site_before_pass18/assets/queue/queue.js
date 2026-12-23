// The working queue on /products/queue-management/ (build/queue.mjs demo): the visitor takes a token, the operator calls
// or forwards it, the display shows the call. Nothing is stored or sent; a reload starts the queue again.
(function () {
  var root = document.querySelector('[data-queue]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var Q = JSON.parse(root.dataset.queue);
  // next: the number the next visitor gets; a forwarded token keeps its own number, so it never moves this
  Q.forEach(function (q) { q.next = Number((q.wait[q.wait.length - 1] || q.now).slice(2)) + 1; });
  var cur = 0, latest = 0, voice = false, canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  var radios = [].slice.call(root.querySelectorAll('[name="qo-counter"]'));
  var call = $('[data-call]'), fwd = $('[data-forward]'), say = $('[data-say]'), vb = $('[data-voice]'), ticket = $('[data-ticket]');
  var rows = [].slice.call($('[data-tv]').children);

  function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  function speak(t) {
    if (!voice) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(t.replace(/([A-C])-0*(\d+)/, '$1 $2'));
    u.lang = 'en-IN'; u.rate = .95;
    speechSynthesis.speak(u);
  }
  function draw() {
    var q = Q[cur], to = (cur + 1) % Q.length;
    radios.forEach(function (r, i) { r.checked = i === cur; });
    $('[data-svc]').textContent = q.name;
    $('[data-now]').textContent = q.now || '–';
    var w = $('[data-wait]');
    w.textContent = '';
    if (!q.wait.length) w.textContent = 'No one waiting';
    q.wait.slice(0, 3).forEach(function (t) { var i = document.createElement('i'); i.textContent = t; w.appendChild(i); });
    if (q.wait.length > 3) w.appendChild(document.createTextNode('+' + (q.wait.length - 3)));
    // aria-disabled, not disabled: the button keeps keyboard focus when the queue runs empty
    call.setAttribute('aria-disabled', String(!q.wait.length));
    fwd.setAttribute('aria-disabled', String(!q.now));
    fwd.textContent = 'Forward to Counter ' + (to + 1);
    rows.forEach(function (li, i) { li.classList.toggle('is-latest', i === latest); li.firstChild.textContent = Q[i].now || '–'; });
  }

  root.querySelectorAll('[data-take]').forEach(function (b) {
    b.disabled = false;
    b.addEventListener('click', function () {
      var i = Number(b.dataset.take), q = Q[i], t = q.key + '-' + String(q.next++).padStart(3, '0'), ahead = q.wait.length;
      q.wait.push(t);
      $('[data-ticket-s]').textContent = q.name;
      $('[data-ticket-n]').textContent = t;
      $('[data-ticket-a]').textContent = ahead ? ahead + ' ahead of you' : 'You are next';
      replay(ticket, 'is-new');
      cur = i;   // the counter that serves this token opens, so the next step is in view
      say.textContent = 'Token ' + t + ' issued for ' + q.name + '.';
      draw();
    });
  });
  radios.forEach(function (r, i) { r.disabled = false; r.addEventListener('change', function () { cur = i; draw(); }); });
  call.disabled = fwd.disabled = false;
  call.addEventListener('click', function () {
    var q = Q[cur];
    if (!q.wait.length) { say.textContent = 'No one is waiting for ' + q.name + '. Take a token first.'; return; }
    q.now = q.wait.shift(); latest = cur;
    var t = 'Token ' + q.now + ', please go to Counter ' + (cur + 1) + '.';
    say.textContent = t;
    draw(); replay(rows[cur], 'is-new'); speak(t);
  });
  fwd.addEventListener('click', function () {
    var q = Q[cur], to = (cur + 1) % Q.length, t = q.now;
    if (!t) { say.textContent = 'Counter ' + (cur + 1) + ' has no token to forward. Call one first.'; return; }
    Q[to].wait.push(t); q.now = '';
    say.textContent = 'Token ' + t + ' forwarded to Counter ' + (to + 1) + ', with the same number.';
    draw();
  });
  if (canSpeak) {
    vb.hidden = false;
    vb.addEventListener('click', function () {
      voice = !voice;
      vb.setAttribute('aria-pressed', String(voice));
      if (!voice) return speechSynthesis.cancel();
      if (Q[latest].now) speak('Token ' + Q[latest].now + ', please go to Counter ' + (latest + 1) + '.');
    });
    addEventListener('pagehide', function () { speechSynthesis.cancel(); });
  }
  draw();
})();
