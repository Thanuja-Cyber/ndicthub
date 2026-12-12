/* ND ICT HUB - loading + welcome intro (auto-enters the site) */
(function () {
  var root = document.documentElement;
  var seen = false;
  try { seen = sessionStorage.getItem('nd-intro-seen') === '1'; } catch (e) {}
  if (seen) return;                       // show once per visit/session
  root.classList.add('nd-intro-lock');

  var msgs = [
    'පද්ධතිය සූදානම් කරමින්… / Preparing system…',
    '3D මාදිලි පූරණය වෙමින්… / Loading 3D models…',
    'පරිගණක කොටස් සකසමින්… / Assembling PC parts…',
    'සිංහල · English භාෂා සූදානම්… / Languages ready…'
  ];
  var el = document.createElement('div');
  el.id = 'nd-intro';
  el.innerHTML =
    '<button class="nd-skip" type="button">Skip ▸ මඟහරින්න</button>' +
    '<div class="nd-stage">' +
      '<div class="nd-scene"><div class="nd-ring"></div><div class="nd-ring r2"></div>' +
        '<div class="nd-cube"><div class="nd-face f1">ND</div><div class="nd-face f2">ICT</div>' +
        '<div class="nd-face f3"></div><div class="nd-face f4"></div><div class="nd-face f5"></div><div class="nd-face f6"></div></div></div>' +
      '<div class="nd-view" id="nd-load">' +
        '<div class="nd-brand">ND <span>ICT</span> HUB</div>' +
        '<div class="nd-status" id="nd-status"></div>' +
        '<div class="nd-bar"><i id="nd-fill"></i></div><div class="nd-pct" id="nd-pct">0%</div>' +
      '</div>' +
      '<div class="nd-welcome" id="nd-welcome">' +
        '<div class="nd-hi-si">ආයුබෝවන්! සාදරයෙන් පිළිගනිමු</div>' +
        '<div class="nd-hi-en">Welcome to ND ICT HUB</div>' +
        '<div class="nd-tag">Learn · Practice · Achieve</div>' +
        '<div class="nd-by">Niroshan Dhananjaya ICT</div>' +
        '<div class="nd-bar"><i></i></div>' +
      '</div>' +
    '</div>';
  root.appendChild(el);

  var $ = function (id) { return document.getElementById(id); };
  var done = false, loaded = document.readyState === 'complete', pct = 0, last = performance.now();
  window.addEventListener('load', function () { loaded = true; });

  function finish() {
    if (done) return; done = true;
    try { sessionStorage.setItem('nd-intro-seen', '1'); } catch (e) {}
    el.classList.add('nd-out');
    root.classList.remove('nd-intro-lock');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 900);
  }
  function welcome() {
    if (done) return;
    $('nd-load').classList.add('nd-hide');
    $('nd-welcome').classList.add('nd-show');
    setTimeout(finish, 2200);             // auto-enter the site
  }
  el.querySelector('.nd-skip').addEventListener('click', finish);

  function tick(now) {
    if (done) return;
    var dt = Math.min(now - last, 50); last = now;
    var cap = loaded ? 100 : 88;           // wait for real page load before 100%
    if (pct < cap) pct = Math.min(cap, pct + dt * 0.035);   // ~2.8s full run
    $('nd-fill').style.width = pct + '%';
    $('nd-pct').textContent = Math.floor(pct) + '%';
    $('nd-status').textContent = msgs[Math.min(msgs.length - 1, Math.floor(pct / 25))];
    if (pct >= 100) { setTimeout(welcome, 250); return; }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  setTimeout(function () { if (!done) { loaded = true; } }, 8000);  // safety if load event is slow
})();
