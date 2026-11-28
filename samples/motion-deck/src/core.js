// 공용 엔진: 화면 맞춤, 클릭 단계, 글자·숫자 등장, 카메라, 배경 캔버스.
// 배경 그림은 테마마다 다른 scenes/*.js 가 Deck.scene = { frame(t, cam, pulse) } 로 그린다.
// 각 슬라이드는 이 스크립트 앞에서 window.FX = { hero, camera, steps, ... } 로 설정한다.
(function () {
  var W = 1920, H = 1080, cfg = window.FX || {};
  var hero = cfg.hero || { x: W / 2, y: H * .85, h: 600, colors: ['pink', 'lime', 'cyan'] };

  // ---- 1920×1080 무대를 창에 맞춘다 (애드인 기본 크기에서는 1배)
  var stage = document.querySelector('.stage');
  function fit() {
    var k = Math.min(innerWidth / W, innerHeight / H);
    stage.style.transform = 'translate(' + (innerWidth - W * k) / 2 + 'px,' + (innerHeight - H * k) / 2 + 'px) scale(' + k + ')';
  }
  addEventListener('resize', fit); fit();

  // ---- 제목 글자를 한 글자씩 쪼갠다 (class="split")
  [].forEach.call(document.querySelectorAll('.split'), function (el) {
    var i = 0;
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split('').forEach(function (ch) {
            if (/\s/.test(ch)) { frag.appendChild(document.createTextNode(ch)); return; }
            var s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; s.style.setProperty('--i', i++); frag.appendChild(s);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      });
    })(el);
  });

  // ---- 숫자 카운트업 (data-count="128" data-dec="0")
  function countUp(el) {
    if (el._done) return; el._done = true;
    var to = +el.dataset.count, dec = +(el.dataset.dec || 0), t0 = performance.now(), dur = 1600;
    (function tick(now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = (to * e).toLocaleString('ko-KR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }

  // ---- 시계
  var start = performance.now();
  function clock() { return Math.max(0, performance.now() - start) / 1000; }

  // ---- 클릭 단계: 클릭·→·스페이스 = 다음, 우클릭·← = 이전
  var els = [].slice.call(document.querySelectorAll('[data-step]'));
  var max = cfg.steps || Math.max.apply(null, [0].concat(els.map(function (e) { return +e.dataset.step; })));
  var Deck = window.Deck = { W: W, H: H, cfg: cfg, hero: hero, step: -1, pulseAt: -10, clock: clock };
  function go(n) {
    n = Math.max(0, Math.min(max, n));
    if (n > Deck.step) Deck.pulseAt = clock();
    Deck.step = n;
    document.body.dataset.now = n;
    els.forEach(function (e) {
      var on = +e.dataset.step <= n;
      e.classList.toggle('in', on);
      if (on) setTimeout(function () { [].forEach.call(e.querySelectorAll('[data-count]'), countUp); if (e.dataset.count) countUp(e); }, 300);
    });
    if (window.onStep) window.onStep(n);
  }
  addEventListener('click', function () { go(Deck.step + 1); });
  addEventListener('contextmenu', function (e) { e.preventDefault(); go(Deck.step - 1); });
  addEventListener('keydown', function (e) {
    if (['ArrowRight', 'ArrowDown', ' ', 'PageDown', 'Enter'].indexOf(e.key) >= 0) go(Deck.step + 1);
    if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].indexOf(e.key) >= 0) go(Deck.step - 1);
  });
  var q = /[?&]step=(\d+)/.exec(location.search);
  requestAnimationFrame(function () { go(q ? +q[1] : 0); });

  // ---- 배경 캔버스 두 겹: 2D(아래) + WebGL용(위)
  var cv = document.getElementById('fx');
  cv.width = W; cv.height = H;
  var bg = document.createElement('div'); bg.id = 'bg';
  cv.parentNode.insertBefore(bg, cv); bg.appendChild(cv);
  var gcv = document.createElement('canvas'); gcv.width = W; gcv.height = H; gcv.className = 'gl'; bg.appendChild(gcv);
  Deck.ctx = cv.getContext('2d'); Deck.glCanvas = gcv;

  // ---- 난수 (같은 seed 면 항상 같은 모양)
  Deck.rng = function (seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  Deck.gauss = function (R) { return (R() + R() + R() + R() - 2) / 2; };

  // ---- 카메라: 단계마다 FX.camera[step] = {x, y, scale, focus} 로 천천히 옮겨 간다
  var cam = Deck.cam = { x: hero.x, y: hero.y, scale: hero.scale || 1, focus: 0 };
  function frame() {
    var t = clock(), list = cfg.camera || [], tg = list[Math.max(0, Deck.step)] || list[0] || {}, e = .035;
    cam.x += ((tg.x == null ? hero.x : tg.x) - cam.x) * e;
    cam.y += ((tg.y == null ? hero.y : tg.y) - cam.y) * e;
    cam.scale += ((tg.scale == null ? (hero.scale || 1) : tg.scale) - cam.scale) * e;
    cam.focus += ((tg.focus == null ? 0 : tg.focus) - cam.focus) * e;
    var pulse = Math.max(0, 1 - (t - Deck.pulseAt) / 1.2);
    if (Deck.scene) Deck.scene.frame(t, cam, pulse);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
