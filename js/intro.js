/* ND ICT HUB - loading + welcome intro (auto-enters the site) */
(function () {
  var root = document.documentElement;
  // plays every time the site is opened / reloaded
  root.classList.add('nd-intro-lock');

  var msgs = ['Initializing system…', 'Loading 3D models…', 'Assembling PC components…', 'Almost ready…'];
  var el = document.createElement('div');
  el.id = 'nd-intro';
  el.innerHTML =
    '<canvas id="nd-rain"></canvas>' +
    '<div class="nd-stage">' +
      '<div class="nd-drop"><div class="nd-float"><div class="nd-photo" id="nd-photo">' +
        '<img src="images/intro.jpg" alt="" decoding="async">' +
        '<div class="nd-scan"></div><i class="nd-corner a"></i><i class="nd-corner b"></i><i class="nd-corner c"></i><i class="nd-corner d"></i>' +
      '</div></div></div>' +
      '<div class="nd-below">' +
        '<div class="nd-view" id="nd-load">' +
          '<div class="nd-brand">ND <span>ICT</span> HUB</div>' +
          '<div class="nd-status" id="nd-status"></div>' +
          '<div class="nd-bar"><i id="nd-fill"></i></div><div class="nd-pct" id="nd-pct">0%</div>' +
        '</div>' +
        '<div class="nd-welcome" id="nd-welcome">' +
          '<div class="nd-hi-si">ආයුබෝවන්! ND ICT HUB වෙත සාදරයෙන් පිළිගනිමු</div>' +
          '<div class="nd-hi-en">Welcome to ND ICT HUB</div>' +
          '<div class="nd-tag">Learn · Practice · Achieve</div>' +
          '<div class="nd-by">Niroshan Dhananjaya ICT</div>' +
          '<div class="nd-bar"><i></i></div>' +
        '</div>' +
      '</div>' +
    '</div>';
  root.appendChild(el);

  var $ = function (id) { return document.getElementById(id); };
  var done = false, loaded = document.readyState === 'complete', pct = 0, last = performance.now();
  window.addEventListener('load', function () { loaded = true; });

  // start the "falling photo" once the image is ready (or failed)
  var img = el.querySelector('img');
  var go = function () { el.classList.add('nd-go'); };
  if (img.complete) go(); else { img.onload = go; img.onerror = go; }

  // falling binary rain background
  var cv = $('nd-rain'), cx = cv.getContext('2d'), cols = [], fs = 16;
  function size() {
    cv.width = innerWidth; cv.height = innerHeight;
    cols = []; for (var i = 0; i < Math.ceil(cv.width / fs); i++) cols.push(Math.random() * -40);
  }
  size(); window.addEventListener('resize', size);
  function rain() {
    if (done) return;
    cx.fillStyle = 'rgba(5,9,20,.12)'; cx.fillRect(0, 0, cv.width, cv.height);
    cx.font = fs + 'px JetBrains Mono, monospace'; cx.fillStyle = 'rgba(56,189,248,.8)';
    for (var i = 0; i < cols.length; i++) {
      cx.fillText(Math.random() > .5 ? '1' : '0', i * fs, cols[i] * fs);
      if (cols[i] * fs > cv.height && Math.random() > .975) cols[i] = 0;
      cols[i] += .6;
    }
    setTimeout(function () { requestAnimationFrame(rain); }, 45);
  }
  rain();

  function finish() {
    if (done) return; done = true;
    el.classList.add('nd-out');
    root.classList.remove('nd-intro-lock');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 900);
  }
  function welcome() {
    if (done) return;
    el.classList.add('nd-welcome-mode');
    $('nd-load').classList.add('nd-hide');
    $('nd-welcome').classList.add('nd-show');
    setTimeout(finish, 2600);             // auto-enter the site
  }

  function tick(now) {
    if (done) return;
    var dt = Math.min(now - last, 50); last = now;
    var cap = loaded ? 100 : 88;           // wait for real page load before 100%
    if (pct < cap) pct = Math.min(cap, pct + dt * 0.035);   // ~2.8s full run
    $('nd-fill').style.width = pct + '%';
    $('nd-pct').textContent = Math.floor(pct) + '%';
    $('nd-status').textContent = msgs[Math.min(msgs.length - 1, Math.floor(pct / 25))];
    $('nd-photo').style.setProperty('--p', (pct / 100).toFixed(3));   // photo fades from grey to full colour
    if (pct >= 100) { setTimeout(welcome, 300); return; }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  setTimeout(function () { loaded = true; }, 8000);  // safety if load event is slow
})();

/* Deter casual inspecting (cannot fully block browser dev tools) */
document.addEventListener('contextmenu', function (e) {
  if (!e.target.closest('input, textarea')) e.preventDefault();
});
document.addEventListener('keydown', function (e) {
  var c = e.code, mod = e.ctrlKey || e.metaKey;
  if (c === 'F12' ||
      (mod && (e.shiftKey || e.altKey) && (c === 'KeyI' || c === 'KeyJ' || c === 'KeyC')) ||
      (mod && c === 'KeyU')) e.preventDefault();
}, true);
