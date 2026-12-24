// 별자리 네트워크 장면: 남보라 우주와 성운 + 천천히 도는 3D 점·선 네트워크, 선을 따라 흐르는 빛 신호
(function () {
  Deck.formStyle = 6; // 모이는 궤적: 당김 (core.js Deck.formPath)
  var W = Deck.W, H = Deck.H, ctx = Deck.ctx, hero = Deck.hero, rng = Deck.rng, gauss = Deck.gauss, i, j;
  var css = getComputedStyle(document.documentElement);
  function rgb(name) { var c = document.createElement('canvas').getContext('2d'); c.fillStyle = css.getPropertyValue('--' + name).trim(); var h = c.fillStyle; return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  var COL = { pink: rgb('pink'), lime: rgb('lime'), cyan: rgb('cyan'), yellow: rgb('yellow') };

  function sprite(c) {
    var s = document.createElement('canvas'); s.width = s.height = 64;
    var g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.12, 'rgba(' + c + ',.95)'); gr.addColorStop(.4, 'rgba(' + c + ',.25)'); gr.addColorStop(1, 'rgba(' + c + ',0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return s;
  }
  var SPR = {}; Object.keys(COL).forEach(function (k) { SPR[k] = sprite(COL[k].join(',')); });

  var R = rng(hero.seed || 5), R0 = rng(31);
  var stars = []; for (i = 0; i < 1100; i++) stars.push({ x: R0() * W, y: R0() * H, r: R0() * 1.5 + .2, p: R0() * 6 });
  var nebula = []; for (i = 0; i < 5; i++) nebula.push({ x: R0() * W, y: R0() * H * .8, r: 300 + R0() * 400, c: ['cyan', 'pink', 'yellow'][i % 3], p: R0() * 6 });

  // 색마다 덩어리를 하나씩 만들어 점을 흩뿌린다
  var h = hero.h, cols = hero.colors, nodes = [], per = Math.round((hero.leaves || 110) * 1.1);
  cols.forEach(function (c, k) {
    var a = k / cols.length * Math.PI * 2, cx = Math.cos(a) * h * .46, cz = Math.sin(a) * h * .46, cy = h * (.5 + (k % 2) * .12);
    for (i = 0; i < per; i++) {
      var p = [cx + gauss(R) * h * .3, cy + gauss(R) * h * .22, cz + gauss(R) * h * .3];
      nodes.push({ p: p, c: c, s: R() < .08 ? 2.4 : .7 + R() * .9, ph: R() * 6.28 });
    }
  });
  var mid = [0, h * .55, 0];
  nodes.forEach(function (n) { n.d = Math.hypot(n.p[0] - mid[0], n.p[1] - mid[1], n.p[2] - mid[2]); n.t = n.d / h * 2.2 + R() * .3; });
  // 가까운 점끼리 잇는다 (점마다 최대 3개)
  var edges = [];
  for (i = 0; i < nodes.length; i++) {
    var best = [];
    for (j = 0; j < nodes.length; j++) {
      if (i === j) continue;
      var a = nodes[i].p, b = nodes[j].p, d = (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) + (a[2] - b[2]) * (a[2] - b[2]);
      best.push([d, j]);
    }
    best.sort(function (x, y) { return x[0] - y[0]; });
    for (j = 0; j < 3; j++) if (best[j][1] > i || R() < .3) edges.push([i, best[j][1]]);
  }
  // 별과 점이 슬라이드가 정한 모양(차트·숫자)으로 날아가 모인다
  var form = Deck.formTrack(nodes.length + stars.length);
  var packets = []; for (i = 0; i < 60; i++) packets.push({ e: Math.floor(R() * edges.length), u: R(), sp: .3 + R() * .5 });

  function frame(t, cam, pulse) {
    var grow = hero.grow === false ? 99 : t * (hero.speed || 1);
    var rot = (hero.rot || 0) + cam.rot + t * (hero.spin == null ? .06 : hero.spin) + Math.sin(t * .23) * .08;
    var cs = Math.cos(rot), sn = Math.sin(rot), tilt = .18 + cam.tilt, ct = Math.cos(tilt), st = Math.sin(tilt);
    // 하늘
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = css.getPropertyValue('--bg'); ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    nebula.forEach(function (n) {
      var x = n.x + Math.sin(t * .05 + n.p) * 60, y = n.y + Math.cos(t * .04 + n.p) * 40;
      var g = ctx.createRadialGradient(x, y, 0, x, y, n.r);
      g.addColorStop(0, 'rgba(' + COL[n.c] + ',.07)'); g.addColorStop(1, 'rgba(' + COL[n.c] + ',0)');
      ctx.fillStyle = g; ctx.fillRect(x - n.r, y - n.r, n.r * 2, n.r * 2);
    });
    form.update();
    var NN = nodes.length;
    stars.forEach(function (s, k) {
      var f = form.at(NN + k, s.x, s.y, s.p / 6.28, t), tw = .5 + .5 * Math.sin(t * 1.1 + s.p);
      if (f[2] > .01) {
        ctx.globalAlpha = .55 + .45 * tw; ctx.fillStyle = 'rgb(' + (f[3] * 255 | 0) + ',' + (f[4] * 255 | 0) + ',' + (f[5] * 255 | 0) + ')';
        var r = s.r + f[2] * 2.2; ctx.fillRect(f[0] - r / 2, f[1] - r / 2, r, r);
      } else { ctx.globalAlpha = (.15 + .45 * tw) * (k < 320 ? 1 : .5); ctx.fillStyle = '#e6e2ff'; ctx.fillRect(s.x, s.y, s.r, s.r); }
    });
    ctx.globalAlpha = 1;

    // 투영
    var P = nodes.map(function (n) {
      var x = n.p[0] * cs - n.p[2] * sn, z = n.p[0] * sn + n.p[2] * cs, y = n.p[1] - mid[1];
      var y2 = y * ct - z * st, z2 = y * st + z * ct;
      var k = 2200 / (2200 + z2) * cam.scale;
      return [cam.x + x * k, cam.y - (y2 + mid[1]) * k, k, z2];
    });
    // 모양을 이루는 점은 화면 위 목표로 옮기고 또렷하게
    P.forEach(function (p, idx) {
      var f = form.at(idx, p[0], p[1], nodes[idx].ph / 6.28, t);
      if (f[2] > .001) { p[0] = f[0]; p[1] = f[1]; p[4] = f[2]; p[3] = p[3] + (cam.focus - p[3]) * f[2]; p[2] = p[2] * (1 - f[2]) + .7 * f[2]; }
    });
    // 바닥의 기울어진 궤도 고리 두 개
    ctx.lineWidth = 1.2;
    [0, 1].forEach(function (q) {
      var rr = h * (.7 + q * .25) * cam.scale, cy = cam.y - h * .1 * cam.scale;
      ctx.strokeStyle = 'rgba(' + COL[q ? 'cyan' : 'yellow'] + ',' + (.18 + pulse * .3) + ')';
      ctx.beginPath(); ctx.ellipse(cam.x, cy, rr, rr * .16, Math.sin(t * .1 + q) * .05, 0, Math.PI * 2); ctx.stroke();
    });
    // 선
    var wave = (t - Deck.pulseAt) * h * 1.2;
    edges.forEach(function (e) {
      var A = nodes[e[0]], B = nodes[e[1]], k = Math.min(1, Math.max(0, (grow - Math.max(A.t, B.t)) / .8));
      if (k <= 0) return;
      var pa = P[e[0]], pb = P[e[1]], depth = 1 / (1 + Math.abs(pa[3] - cam.focus) / 500);
      var lit = Math.max(0, 1 - Math.abs(A.d - wave) / 120) * pulse;
      // 모양을 이룬 점끼리는 가까운 선만 남긴다(별자리처럼)
      var fm = Math.max(pa[4] || 0, pb[4] || 0), near = Math.max(0, 1 - Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) / 90);
      depth *= 1 - fm + fm * near * 2;
      ctx.strokeStyle = 'rgba(' + COL[A.c] + ',' + (.16 + lit * .6) * depth * k + ')';
      ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pa[0] + (pb[0] - pa[0]) * k, pa[1] + (pb[1] - pa[1]) * k); ctx.stroke();
    });
    // 점 (초점에서 멀면 크고 흐리게)
    nodes.forEach(function (n, idx) {
      var k = Math.min(1, Math.max(0, (grow - n.t) / .6)); if (k <= 0) return;
      var p = P[idx], blur = Math.min(1.6, Math.abs(p[3] - cam.focus) / 500);
      var lit = Math.max(0, 1 - Math.abs(n.d - wave) / 120) * pulse;
      var size = (10 + n.s * 14) * p[2] * (1 + blur * 1.8) * (1 + lit * .6);
      ctx.globalAlpha = k * (.55 + .45 * Math.sin(t * 1.6 + n.ph)) / (1 + blur * blur * 3) * (1 + lit);
      ctx.drawImage(SPR[n.c], p[0] - size / 2, p[1] - size / 2, size, size);
    });
    // 선을 따라 흐르는 빛 신호
    if (grow > 2.5) packets.forEach(function (pk) {
      pk.u += pk.sp / 60; if (pk.u > 1) { pk.u = 0; pk.e = Math.floor(R() * edges.length); }
      var e = edges[pk.e], pa = P[e[0]], pb = P[e[1]], x = pa[0] + (pb[0] - pa[0]) * pk.u, y = pa[1] + (pb[1] - pa[1]) * pk.u, s = 18 * pa[2];
      ctx.globalAlpha = Math.sin(pk.u * Math.PI);
      ctx.drawImage(SPR[nodes[e[0]].c], x - s / 2, y - s / 2, s, s);
    });
    ctx.globalAlpha = 1;
  }
  Deck.scene = { frame: frame };
})();
