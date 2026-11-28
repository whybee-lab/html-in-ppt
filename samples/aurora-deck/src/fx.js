// 공용 연출: 화면 맞춤, 클릭 단계, 배경(별·지평선 빛·물결 링·파티클 나무)
// 각 슬라이드는 이 스크립트 앞에서 window.FX = { tree: {...}, ground: {...} } 로 설정한다.
(function () {
  var W = 1920, H = 1080;
  var COLORS = { pink: [255, 79, 134], lime: [184, 240, 74], cyan: [60, 196, 255], yellow: [242, 225, 76], white: [255, 250, 220] };

  // ---- 1920×1080 무대를 창에 맞춘다 (애드인 기본 크기에서는 1배)
  var stage = document.querySelector('.stage');
  function fit() {
    var k = Math.min(innerWidth / W, innerHeight / H);
    stage.style.transform = 'translate(' + (innerWidth - W * k) / 2 + 'px,' + (innerHeight - H * k) / 2 + 'px) scale(' + k + ')';
  }
  addEventListener('resize', fit); fit();

  // ---- 클릭 단계: 클릭·→·스페이스 = 다음, 우클릭·← = 이전
  var els = [].slice.call(document.querySelectorAll('[data-step]'));
  var max = (window.FX || {}).steps || Math.max.apply(null, [0].concat(els.map(function (e) { return +e.dataset.step; })));
  var step = -1;
  function go(n) {
    step = Math.max(0, Math.min(max, n));
    document.body.dataset.now = step;
    els.forEach(function (e) { e.classList.toggle('in', +e.dataset.step <= step); });
    if (window.onStep) window.onStep(step);
  }
  addEventListener('click', function () { go(step + 1); });
  addEventListener('contextmenu', function (e) { e.preventDefault(); go(step - 1); });
  addEventListener('keydown', function (e) {
    if (['ArrowRight', 'ArrowDown', ' ', 'PageDown', 'Enter'].indexOf(e.key) >= 0) go(step + 1);
    if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].indexOf(e.key) >= 0) go(step - 1);
  });
  var q = /[?&]step=(\d+)/.exec(location.search);
  requestAnimationFrame(function () { go(q ? +q[1] : 0); });

  // ---- 배경 캔버스
  var cfg = window.FX || {};
  var cv = document.getElementById('fx'), ctx = cv.getContext('2d');
  cv.width = W; cv.height = H;

  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function gauss(R) { return (R() + R() + R() - 1.5) / 1.5; }
  var R0 = rng(99);

  // 빛 번짐용 스프라이트
  function glowSprite(c, core) {
    var s = document.createElement('canvas'); s.width = s.height = 64;
    var g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, core ? 'rgba(255,255,255,1)' : 'rgba(' + c + ',.5)'); gr.addColorStop(.15, 'rgba(' + c + ',' + (core ? .9 : .35) + ')'); gr.addColorStop(1, 'rgba(' + c + ',0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return s;
  }
  var GLOW = {}, HAZE = {}; Object.keys(COLORS).forEach(function (k) { GLOW[k] = glowSprite(COLORS[k].join(','), true); HAZE[k] = glowSprite(COLORS[k].join(','), false); });

  var stars = []; for (var i = 0; i < 220; i++) stars.push({ x: R0() * W, y: R0() * H * .62, r: R0() * 1.4 + .3, p: R0() * 6 });

  // ---- 파티클 나무 (3D 가지를 재귀로 만들고 잎은 점 구름)
  function buildTree(o) {
    var R = rng(o.seed || 7), segs = [], leaves = [], sparks = [], glows = [], depthMax = o.depth || 5;
    function norm(v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
    function branch(p, dir, len, d, t0, limb) {
      var e = [p[0] + dir[0] * len, p[1] + dir[1] * len, p[2] + dir[2] * len], dur = .32;
      segs.push({ a: p, b: e, d: d, t0: t0, t1: t0 + dur });
      if (d >= depthMax) { tip(e, t0 + dur, limb); return; }
      if (d >= depthMax - 1 && R() < .5) tip(e, t0 + dur, limb);
      var n = d === 0 ? o.colors.length : (R() < .45 ? 3 : 2), off = R() * Math.PI * 2;
      for (var i = 0; i < n; i++) {
        // 자식 가지는 방위를 고르게 나눠 겹치지 않게, 위로 갈수록 옆으로 퍼지게
        var az = off + (i + R() * .5) / n * Math.PI * 2, spread = d === 0 ? 1.1 + R() * .3 : .55 + R() * .4;
        var nd = norm([dir[0] + Math.cos(az) * spread, dir[1] + .2, dir[2] + Math.sin(az) * spread]);
        branch(e, nd, len * (.7 + R() * .14), d + 1, t0 + dur, d === 0 ? i : limb);
      }
    }
    function tip(p, t, limb) {
      var col = o.colors[limb % o.colors.length];
      var r = o.h * .09, n = o.leaves || 44;
      glows.push({ p: p, c: col, t: t, r: r });
      for (var i = 0; i < n; i++) {
        var lp = [p[0] + gauss(R) * r, p[1] + gauss(R) * r * .8, p[2] + gauss(R) * r];
        var far = [lp[0] + gauss(R) * o.h * 1.4, lp[1] + R() * o.h * .8 - o.h * .2, lp[2] + gauss(R) * o.h];
        leaves.push({ p: lp, f: far, c: col, t: t + R() * .5, s: 2 + R() * 4, a: .25 + R() * .45, ph: R() * 7 });
      }
      if (R() < .35) sparks.push({ p: [p[0] + gauss(R) * r, p[1] + gauss(R) * r, p[2] + gauss(R) * r], t: t + .6, ph: R() * 7 });
    }
    branch([0, 0, 0], [0, 1, 0], o.h * .3, 0, 0, 0);
    var byCol = {}; leaves.forEach(function (l) { (byCol[l.c] = byCol[l.c] || []).push(l); });
    return { o: o, segs: segs, byCol: byCol, sparks: sparks, glows: glows, depthMax: depthMax };
  }

  var tree = cfg.tree ? buildTree(cfg.tree) : null;
  var flies = []; for (i = 0; i < 46; i++) flies.push({ x: gauss(R0), y: R0(), z: gauss(R0), sp: .02 + R0() * .04, ph: R0() * 7 });
  var start = performance.now();
  var easeOut = function (x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); };

  function drawSky(t) {
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#04070d'; ctx.fillRect(0, 0, W, H);
    var hz = (cfg.horizon || .5) * H;
    var g = ctx.createLinearGradient(0, hz - 260, 0, hz + 200);
    g.addColorStop(0, 'rgba(20,40,70,0)'); g.addColorStop(.55, 'rgba(36,78,120,.32)'); g.addColorStop(.62, 'rgba(70,120,160,.22)'); g.addColorStop(1, 'rgba(4,7,13,0)');
    ctx.fillStyle = g; ctx.fillRect(0, hz - 260, W, 460);
    ctx.globalCompositeOperation = 'lighter';
    stars.forEach(function (s) {
      ctx.globalAlpha = .25 + .35 * (.5 + .5 * Math.sin(t * 1.3 + s.p));
      ctx.fillStyle = '#cfe3ff'; ctx.fillRect(s.x, s.y, s.r, s.r);
    });
    ctx.globalAlpha = 1;
  }

  function drawGround(t, cx, cy) {
    var gnd = cfg.ground; if (!gnd) return;
    var n = gnd.rings || 42, maxR = gnd.r || 1100, flat = gnd.flat || .2;
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < n; i++) {
      var u = ((i / n) + t * .018) % 1, r = u * maxR;
      var a = Math.pow(1 - u, 1.6) * Math.min(1, u * 10) * (gnd.alpha || .45);
      ctx.strokeStyle = 'rgba(150,215,170,' + a + ')'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(cx, cy, r, r * flat, 0, 0, Math.PI * 2); ctx.stroke();
    }
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 160);
    g.addColorStop(0, 'rgba(200,255,200,.25)'); g.addColorStop(1, 'rgba(200,255,200,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, 160, 160 * flat, 0, 0, Math.PI * 2); ctx.fill();
  }

  function drawTree(t) {
    var o = tree.o, F = 2200, rot = (o.rot || 0) + t * (o.spin == null ? .06 : o.spin);
    var cs = Math.cos(rot), sn = Math.sin(rot);
    var g = o.grow === false ? 99 : t * (o.speed || 1.1);
    var scale = o.scale || 1;
    function P(p) {
      var x = p[0] * cs - p[2] * sn, z = p[0] * sn + p[2] * cs, s = F / (F + z) * scale;
      return [o.x + x * s, o.y - p[1] * s, s];
    }
    // 가지
    ctx.globalCompositeOperation = 'source-over'; ctx.lineCap = 'round';
    tree.segs.forEach(function (sg) {
      var k = (g - sg.t0) / (sg.t1 - sg.t0); if (k <= 0) return; k = Math.min(1, k);
      var b = [sg.a[0] + (sg.b[0] - sg.a[0]) * k, sg.a[1] + (sg.b[1] - sg.a[1]) * k, sg.a[2] + (sg.b[2] - sg.a[2]) * k];
      var A = P(sg.a), B = P(b), w = Math.pow(tree.depthMax + 1.2 - sg.d, 1.6) * 1.5 * A[2];
      ctx.strokeStyle = 'rgba(52,78,84,.8)'; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
      ctx.strokeStyle = 'rgba(160,205,190,.22)'; ctx.lineWidth = Math.max(1, w * .3);
      ctx.beginPath(); ctx.moveTo(A[0] - w * .2, A[1]); ctx.lineTo(B[0] - w * .2, B[1]); ctx.stroke();
    });
    // 잎 (가산 혼합 점 구름) — 아래에 큰 빛 번짐을 깔아 부피감을 준다
    ctx.globalCompositeOperation = 'lighter';
    tree.glows.forEach(function (gl) {
      var k = easeOut((g - gl.t) / 1.6); if (k <= 0) return;
      var Q = P(gl.p), s = gl.r * 3.2 * Q[2];
      ctx.globalAlpha = .1 * k; ctx.drawImage(HAZE[gl.c], Q[0] - s / 2, Q[1] - s / 2, s, s);
    });
    ctx.globalAlpha = 1;
    Object.keys(tree.byCol).forEach(function (c) {
      var rgb = COLORS[c].join(',');
      tree.byCol[c].forEach(function (l) {
        var k = easeOut((g - l.t) / 1.4); if (k <= 0) return;
        var p = [l.f[0] + (l.p[0] - l.f[0]) * k, l.f[1] + (l.p[1] - l.f[1]) * k + Math.sin(t * 1.2 + l.ph) * 3, l.f[2] + (l.p[2] - l.f[2]) * k];
        var Q = P(p), s = l.s * Q[2];
        ctx.fillStyle = 'rgba(' + rgb + ',' + (l.a * k * (.65 + .35 * Math.sin(t * 2 + l.ph))) + ')';
        ctx.fillRect(Q[0] - s / 2, Q[1] - s / 2, s, s);
      });
    });
    // 반짝이
    tree.sparks.forEach(function (sp) {
      var k = easeOut((g - sp.t) / .8); if (k <= 0) return;
      var Q = P(sp.p), s = (18 + 10 * Math.sin(t * 3 + sp.ph)) * Q[2];
      ctx.globalAlpha = k * .9; ctx.drawImage(GLOW.white, Q[0] - s / 2, Q[1] - s / 2, s, s);
    });
    ctx.globalAlpha = 1;
    return P([0, 0, 0]);
  }

  function drawFlies(t, cx, cy) {
    if (!tree) return;
    var h = tree.o.h;
    flies.forEach(function (f) {
      var y = ((f.y + t * f.sp) % 1);
      var x = cx + f.x * h * .7 + Math.sin(t * .7 + f.ph) * 20, yy = cy - y * h * 1.1;
      ctx.globalAlpha = Math.sin(y * Math.PI) * .8;
      ctx.drawImage(GLOW.yellow, x - 7, yy - 7, 14, 14);
    });
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    var t = Math.max(0, now - start) / 1000;
    drawSky(t);
    var base = tree ? [tree.o.x, tree.o.y] : [W / 2, H * .85];
    drawGround(t, base[0], base[1]);
    if (tree) drawTree(t);
    drawFlies(t, base[0], base[1]);
    if (window.onFrame) window.onFrame(t, ctx);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
