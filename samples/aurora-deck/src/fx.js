// 공용 연출: 화면 맞춤, 클릭 단계, 글자·숫자 등장, 배경(별·지평선 빛·물결 링·파티클 나무)
// 각 슬라이드는 이 스크립트 앞에서 window.FX = { tree, ground, camera, ... } 로 설정한다.
// 배경은 두 겹이다: 2D 캔버스(하늘·바닥·가지) 위에 WebGL 캔버스(잎·반짝이·빛 먼지 수만 개).
(function () {
  var W = 1920, H = 1080;
  var COLORS = { pink: [255, 79, 134], lime: [184, 240, 74], cyan: [60, 196, 255], yellow: [255, 226, 110], white: [255, 248, 225] };
  var cfg = window.FX || {};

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

  // ---- 클릭 단계: 클릭·→·스페이스 = 다음, 우클릭·← = 이전
  var els = [].slice.call(document.querySelectorAll('[data-step]'));
  var max = cfg.steps || Math.max.apply(null, [0].concat(els.map(function (e) { return +e.dataset.step; })));
  var step = -1, pulseAt = -10;
  function go(n) {
    n = Math.max(0, Math.min(max, n));
    if (n > step) pulseAt = clock();
    step = n;
    document.body.dataset.now = step;
    els.forEach(function (e) {
      var on = +e.dataset.step <= step;
      e.classList.toggle('in', on);
      if (on) setTimeout(function () { [].forEach.call(e.querySelectorAll('[data-count]'), countUp); if (e.dataset.count) countUp(e); }, 300);
    });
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

  // ---- 배경 캔버스 두 겹
  var cv = document.getElementById('fx'), ctx = cv.getContext('2d');
  cv.width = W; cv.height = H;
  var bg = document.createElement('div'); bg.id = 'bg';
  cv.parentNode.insertBefore(bg, cv); bg.appendChild(cv);
  var gcv = document.createElement('canvas'); gcv.width = W; gcv.height = H; gcv.className = 'gl'; bg.appendChild(gcv);

  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function gauss(R) { return (R() + R() + R() + R() - 2) / 2; }
  var R0 = rng(99);
  var stars = []; for (var i = 0; i < 260; i++) stars.push({ x: R0() * W, y: R0() * H * .6, r: R0() * 1.6 + .3, p: R0() * 6 });

  // ---- 나무 모양: 3D 가지를 재귀로 만들고, 가지 끝마다 잎 점 구름을 붙인다
  function buildTree(o) {
    var R = rng(o.seed || 7), segs = [], pts = [], depthMax = o.depth || 5, n0 = o.leaves || 110;
    function norm(v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
    function branch(p, dir, len, d, t0, limb) {
      // 가지를 세 마디로 나눠 살짝 휘게 한다
      var bend = [gauss(R) * .18, 0, gauss(R) * .18], a = p, dur = .3;
      for (var k = 1; k <= 3; k++) {
        var dd = norm([dir[0] + bend[0] * k, dir[1], dir[2] + bend[2] * k]);
        var b = [a[0] + dd[0] * len / 3, a[1] + dd[1] * len / 3, a[2] + dd[2] * len / 3];
        segs.push({ a: a, b: b, d: d + (k - 1) / 3, t0: t0 + dur * (k - 1) / 3, t1: t0 + dur * k / 3 });
        a = b;
      }
      var e = a; t0 += dur;
      if (d >= depthMax) { tip(e, t0, limb, 1); return; }
      if (d >= depthMax - 2) tip(e, t0, limb, .35);
      var n = d === 0 ? o.colors.length : (R() < .45 ? 3 : 2), off = R() * Math.PI * 2;
      for (var i = 0; i < n; i++) {
        var az = off + (i + R() * .5) / n * Math.PI * 2, spread = d === 0 ? 1.1 + R() * .3 : .55 + R() * .45;
        var nd = norm([dir[0] + Math.cos(az) * spread, dir[1] + .2, dir[2] + Math.sin(az) * spread]);
        branch(e, nd, len * (.7 + R() * .14), d + 1, t0, d === 0 ? i : limb);
      }
    }
    function tip(p, t, limb, amt) {
      var col = COLORS[o.colors[limb % o.colors.length]], r = o.h * .1, n = Math.round(n0 * amt);
      for (var i = 0; i < n; i++) {
        var lp = [p[0] + gauss(R) * r, p[1] + gauss(R) * r * .75 + r * .2, p[2] + gauss(R) * r];
        var far = [lp[0] + gauss(R) * o.h * 1.6, lp[1] + (R() - .3) * o.h, lp[2] + gauss(R) * o.h * 1.2];
        // 0: 잎(작고 선명), 1: 반짝이(밝은 흰 점)
        var spark = R() < .012;
        pts.push(lp, far, spark ? COLORS.white : col, [t + R() * .7, spark ? 7 + R() * 6 : 2.2 + R() * 4.2, spark ? 1 : .22 + R() * .4, R() * 6.28], spark ? 1 : 0);
      }
    }
    branch([0, 0, 0], [0, 1, 0], o.h * .3, 0, 0, 0);
    // 2: 나무 주위를 떠오르는 빛 먼지(카메라 앞쪽은 크게 흐려져 보케가 된다)
    var nm = o.motes || 260;
    for (i = 0; i < nm; i++) {
      var mp = [gauss(R) * o.h * .9, R() * o.h * 1.2, gauss(R) * o.h * .9 - (R() < .25 ? o.h * .9 : 0)];
      pts.push(mp, mp, R() < .7 ? COLORS.yellow : COLORS[o.colors[i % o.colors.length]], [0, 2 + R() * 4, .3 + R() * .5, R() * 6.28], 2);
    }
    return { o: o, segs: segs, pts: pts, depthMax: depthMax };
  }

  var tree = cfg.tree ? buildTree(cfg.tree) : null;

  // ---- WebGL 점 렌더러 (가산 혼합, 깊이에 따른 흐림)
  var gl = gcv.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true }), prog, count = 0, U = {};
  if (gl && tree) {
    var vs = [
      'attribute vec3 aP; attribute vec3 aF; attribute vec3 aC; attribute vec4 aM; attribute float aK;',
      'uniform float uT, uG, uRot, uScale, uH, uFocus, uPulse; uniform vec2 uO;',
      'varying vec3 vC; varying float vA; varying float vBlur;',
      'void main(){',
      '  float k = clamp((uG - aM.x) / 1.6, 0., 1.); k = 1. - pow(1. - k, 3.);',
      '  vec3 p = mix(aF, aP, k);',
      '  if (aK > 1.5) { p.y = mod(aP.y + uT * (12. + aM.y * 6.), uH * 1.25); p.x += sin(uT * .5 + aM.w) * 24.; k = 1.; }',
      '  else { float sway = p.y / uH; p.x += sin(uT * .9 + aM.w + p.y * .004) * 7. * sway; p.z += cos(uT * .7 + aM.w) * 5. * sway; }',
      '  float c = cos(uRot), s = sin(uRot);',
      '  float x = p.x * c - p.z * s, z = p.x * s + p.z * c;',
      '  float persp = 2200. / (2200. + z) * uScale;',
      '  vec2 sc = vec2(uO.x + x * persp, uO.y - p.y * persp);',
      '  gl_Position = vec4(sc.x / 960. - 1., 1. - sc.y / 540., 0., 1.);',
      '  float blur = clamp(abs(z - uFocus) / 520., 0., 1.6);',
      '  float tw = .62 + .38 * sin(uT * (aK > .5 ? 3.1 : 1.7) + aM.w * 3.);',
      '  gl_PointSize = aM.y * persp * (1. + blur * 3.2) * (1. + uPulse * .35);',
      '  vA = aM.z * k * tw / (1. + blur * blur * 6.) * (1. + uPulse * .8);',
      '  if (aK > 1.5) vA *= sin(clamp(p.y / (uH * 1.25), 0., 1.) * 3.1416);',
      '  vBlur = blur; vC = aC / 255.;',
      '}'].join('\n');
    var fs = [
      'precision mediump float; varying vec3 vC; varying float vA; varying float vBlur;',
      'void main(){',
      '  vec2 d = gl_PointCoord * 2. - 1.;',
      // 초점이 맞은 점은 네모난 픽셀 잎처럼, 흐린 점은 둥근 빛망울처럼
      '  float sq = max(abs(d.x), abs(d.y)), rd = length(d);',
      '  float m = mix(sq, rd, clamp(vBlur * 1.5, 0., 1.));',
      '  float a = (1. - smoothstep(.55 - vBlur * .3, 1., m)) * vA;',
      '  float core = (1. - smoothstep(0., .5, rd)) * .35;',
      '  gl_FragColor = vec4((vC + core) * a, a);',
      '}'].join('\n');
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog); gl.useProgram(prog);
    var P = tree.pts, n = P.length / 5, data = new Float32Array(n * 17);
    for (i = 0; i < n; i++) {
      var o = i * 17, b = i * 5;
      data.set(P[b], o); data.set(P[b + 1], o + 3); data.set(P[b + 2], o + 6); data.set(P[b + 3], o + 9); data[o + 13] = P[b + 4];
    }
    count = n;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    [['aP', 3, 0], ['aF', 3, 3], ['aC', 3, 6], ['aM', 4, 9], ['aK', 1, 13]].forEach(function (a) {
      var loc = gl.getAttribLocation(prog, a[0]); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, a[1], gl.FLOAT, false, 17 * 4, a[2] * 4);
    });
    ['uT', 'uG', 'uRot', 'uScale', 'uH', 'uFocus', 'uPulse', 'uO'].forEach(function (u) { U[u] = gl.getUniformLocation(prog, u); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.viewport(0, 0, W, H);
  }

  // ---- 카메라: 단계마다 window.FX.camera[step] = {x, y, scale, focus} 로 천천히 옮겨 간다
  var cam = { x: tree ? tree.o.x : W / 2, y: tree ? tree.o.y : H * .85, scale: (tree && tree.o.scale) || 1, focus: 0 };
  function camTarget() { var c = (cfg.camera || [])[Math.max(0, step)] || (cfg.camera || [])[0] || {}; return c; }

  var start = performance.now();
  function clock() { return Math.max(0, performance.now() - start) / 1000; }

  function drawSky(t) {
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#04070d'; ctx.fillRect(0, 0, W, H);
    var hz = (cfg.horizon || .5) * H;
    var g = ctx.createLinearGradient(0, hz - 300, 0, hz + 220);
    g.addColorStop(0, 'rgba(20,40,70,0)'); g.addColorStop(.55, 'rgba(36,82,128,.36)'); g.addColorStop(.6, 'rgba(90,140,180,.26)'); g.addColorStop(1, 'rgba(4,7,13,0)');
    ctx.fillStyle = g; ctx.fillRect(0, hz - 300, W, 520);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#cfe3ff';
    stars.forEach(function (s) {
      ctx.globalAlpha = .2 + .4 * (.5 + .5 * Math.sin(t * 1.3 + s.p));
      ctx.fillRect(s.x, s.y, s.r, s.r);
    });
    ctx.globalAlpha = 1;
  }

  function drawGround(t, cx, cy, sc) {
    var gnd = cfg.ground; if (!gnd) return;
    var n = gnd.rings || 46, maxR = (gnd.r || 1100) * sc, flat = gnd.flat || .2, i, u, r, a;
    ctx.globalCompositeOperation = 'lighter';
    for (i = 0; i < n; i++) {
      u = ((i / n) + t * .02) % 1; r = u * maxR;
      a = Math.pow(1 - u, 1.8) * Math.min(1, u * 12) * (gnd.alpha || .5);
      ctx.strokeStyle = 'rgba(150,220,175,' + a + ')'; ctx.lineWidth = 1.4 + (1 - u) * 1.2;
      ctx.beginPath(); ctx.ellipse(cx, cy, r, r * flat, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // 클릭할 때 바닥에서 밝은 파동이 퍼진다
    var pt = t - pulseAt;
    if (pt >= 0 && pt < 2.4) {
      u = pt / 2.4; r = (1 - Math.pow(1 - u, 2)) * maxR;
      ctx.strokeStyle = 'rgba(210,255,200,' + (1 - u) * .8 + ')'; ctx.lineWidth = 3 * (1 - u) + 1;
      ctx.beginPath(); ctx.ellipse(cx, cy, r, r * flat, 0, 0, Math.PI * 2); ctx.stroke();
    }
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 220 * sc);
    g.addColorStop(0, 'rgba(210,255,210,.3)'); g.addColorStop(1, 'rgba(210,255,210,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, 220 * sc, 220 * sc * flat, 0, 0, Math.PI * 2); ctx.fill();
  }

  function drawBranches(t, g, rot) {
    var o = tree.o, cs = Math.cos(rot), sn = Math.sin(rot);
    function P(p) {
      var sway = p[1] / o.h, px = p[0] + Math.sin(t * .9 + p[1] * .004) * 5 * sway;
      var x = px * cs - p[2] * sn, z = px * sn + p[2] * cs, s = 2200 / (2200 + z) * cam.scale;
      return [cam.x + x * s, cam.y - p[1] * s, s];
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.lineCap = 'round';
    tree.segs.forEach(function (sg) {
      var k = (g - sg.t0) / (sg.t1 - sg.t0); if (k <= 0) return; k = Math.min(1, k);
      var b = [sg.a[0] + (sg.b[0] - sg.a[0]) * k, sg.a[1] + (sg.b[1] - sg.a[1]) * k, sg.a[2] + (sg.b[2] - sg.a[2]) * k];
      var A = P(sg.a), B = P(b), w = Math.pow(tree.depthMax + 1.3 - sg.d, 1.65) * 1.45 * A[2];
      ctx.strokeStyle = 'rgb(40,64,72)'; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
      // 왼쪽 위에서 빛을 받은 듯한 테두리
      ctx.strokeStyle = 'rgb(84,122,120)'; ctx.lineWidth = Math.max(.8, w * .28);
      ctx.beginPath(); ctx.moveTo(A[0] - w * .25, A[1]); ctx.lineTo(B[0] - w * .25, B[1]); ctx.stroke();
    });
  }

  function frame() {
    var t = clock(), o = tree && tree.o;
    // 카메라를 목표로 부드럽게
    var tg = camTarget(), e = .035;
    if (tree) {
      cam.x += ((tg.x == null ? o.x : tg.x) - cam.x) * e;
      cam.y += ((tg.y == null ? o.y : tg.y) - cam.y) * e;
      cam.scale += ((tg.scale == null ? (o.scale || 1) : tg.scale) - cam.scale) * e;
      cam.focus += ((tg.focus == null ? 0 : tg.focus) - cam.focus) * e;
    }
    drawSky(t);
    drawGround(t, cam.x, cam.y, cam.scale);
    var pulse = Math.max(0, 1 - (t - pulseAt) / 1.2);
    if (tree) {
      var g = o.grow === false ? 99 : t * (o.speed || 1);
      var rot = (o.rot || 0) + t * (o.spin == null ? .06 : o.spin) + Math.sin(t * .23) * .08;
      drawBranches(t, g, rot);
      if (gl && count) {
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(U.uT, t); gl.uniform1f(U.uG, g); gl.uniform1f(U.uRot, rot); gl.uniform1f(U.uScale, cam.scale);
        gl.uniform1f(U.uH, o.h); gl.uniform1f(U.uFocus, cam.focus); gl.uniform1f(U.uPulse, pulse); gl.uniform2f(U.uO, cam.x, cam.y);
        gl.drawArrays(gl.POINTS, 0, count);
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
