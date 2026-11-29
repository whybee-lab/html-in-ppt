// 오로라 나무 장면: 밤하늘·지평선 빛·물결 링 + WebGL 파티클 나무(잎·반짝이·빛 먼지)
(function () {
  Deck.formStyle = 1; // 모이는 궤적: 나선 (core.js Deck.formPath)
  var W = Deck.W, H = Deck.H, cfg = Deck.cfg, ctx = Deck.ctx, gcv = Deck.glCanvas, cam = Deck.cam;
  var rng = Deck.rng, gauss = Deck.gauss, i;
  var COLORS = { pink: [255, 79, 134], lime: [184, 240, 74], cyan: [60, 196, 255], yellow: [255, 226, 110], white: [255, 248, 225] };
  var R0 = rng(99);
  var stars = []; for (i = 0; i < 260; i++) stars.push({ x: R0() * W, y: R0() * H * .6, r: R0() * 1.6 + .3, p: R0() * 6 });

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

  var tree = buildTree(Deck.hero);

  // ---- WebGL 점 렌더러 (가산 혼합, 깊이에 따른 흐림)
  var gl = gcv.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true }), prog, count = 0, U = {};
  if (gl) {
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
      // 잎이 가지를 떠나 슬라이드가 정한 모양(차트·숫자)으로 날아가 모인다 (빛 먼지는 제자리)
      '  float el = step(aK, 1.5), fa = formAmt(aM.w, el);',
      '  sc = formPos(sc, aM.w, el, uT);',
      '  gl_Position = vec4(sc.x / 960. - 1., 1. - sc.y / 540., 0., 1.);',
      '  float blur = clamp(abs(z - uFocus) / 520., 0., 1.6) * (1. - fa);',
      '  float tw = .62 + .38 * sin(uT * (aK > .5 ? 3.1 : 1.7) + aM.w * 3.);',
      '  gl_PointSize = mix(aM.y * persp * (1. + blur * 3.2) * (1. + uPulse * .35), 2.6 + aM.y * .35, fa);',
      '  vA = mix(aM.z * k * tw / (1. + blur * blur * 6.) * (1. + uPulse * .8), (.3 + aM.z) * tw, fa);',
      '  if (aK > 1.5) vA *= sin(clamp(p.y / (uH * 1.25), 0., 1.) * 3.1416);',
      '  vBlur = blur; vC = formCol(aC / 255., aM.w, el);',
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
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, Deck.FORM_GLSL + '\n' + vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog); gl.useProgram(prog);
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
    var formSync = Deck.formGL(gl, prog, count);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.viewport(0, 0, W, H);
  }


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

  function drawGround(t, cx, cy, sc, pulseAt) {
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


  Deck.scene = {
    frame: function (t, cam, pulse) {
      var o = tree.o, pulseAt = Deck.pulseAt;
      drawSky(t);
      drawGround(t, cam.x, cam.y, cam.scale, pulseAt);
      var g = o.grow === false ? 99 : t * (o.speed || 1);
      var rot = (o.rot || 0) + cam.rot + t * (o.spin == null ? .06 : o.spin) + Math.sin(t * .23) * .08;
      drawBranches(t, g, rot);
      if (gl && count) {
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(U.uT, t); gl.uniform1f(U.uG, g); gl.uniform1f(U.uRot, rot); gl.uniform1f(U.uScale, cam.scale);
        gl.uniform1f(U.uH, o.h); gl.uniform1f(U.uFocus, cam.focus); gl.uniform1f(U.uPulse, pulse); gl.uniform2f(U.uO, cam.x, cam.y);
        formSync(t);
        gl.drawArrays(gl.POINTS, 0, count);
      }
    }
  };
})();
