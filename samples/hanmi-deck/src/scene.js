// 분자 장면: 3D로 떠다니며 도는 육각 고리 분자 + 결합선을 따라 흐르는 빛 + 피사계 심도
// 설정: window.FX.scene = { mols, red, clear, light, glow, spread, seed, alpha }
(function () {
  var W = Deck.W, H = Deck.H, ctx = Deck.ctx, o = Deck.cfg.scene || {}, R = Deck.rng(o.seed || 7), i, k;
  var css = getComputedStyle(document.documentElement), light = document.documentElement.classList.contains('light');
  function rgb(n) { var c = document.createElement('canvas').getContext('2d'); c.fillStyle = css.getPropertyValue('--' + n).trim(); var h = c.fillStyle; return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  var COL = { sky: rgb('sky'), blue: rgb('blue'), red: rgb('red') };
  function sprite(c) {
    var s = document.createElement('canvas'); s.width = s.height = 64;
    var g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    if (light) { gr.addColorStop(0, 'rgba(' + c + ',.95)'); gr.addColorStop(.3, 'rgba(' + c + ',.5)'); gr.addColorStop(1, 'rgba(' + c + ',0)'); }
    else { gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.14, 'rgba(' + c + ',.95)'); gr.addColorStop(.42, 'rgba(' + c + ',.22)'); gr.addColorStop(1, 'rgba(' + c + ',0)'); }
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return s;
  }
  var SPR = {}; Object.keys(COL).forEach(function (n) { SPR[n] = sprite(COL[n].join(',')); });

  // 분자: 육각 고리 1~2개 + 곁가지
  var sp = o.spread || 1, mols = [], n = o.mols || 16;
  for (i = 0; i < n; i++) {
    var r = 34 + R() * 46, atoms = [], bonds = [], twin = R() < .4;
    for (k = 0; k < 6; k++) { var a = k / 6 * Math.PI * 2; atoms.push([Math.cos(a) * r, Math.sin(a) * r, 0]); bonds.push([k, (k + 1) % 6]); }
    if (twin) { // 옆에 고리 하나 더 (나프탈렌 모양)
      var cxr = 1.5 * r, cyr = .866 * r; // 0번·1번 원자를 공유하는 이웃 고리
      [300, 0, 60, 120].forEach(function (d) { var b = d * Math.PI / 180; atoms.push([cxr + Math.cos(b) * r, cyr + Math.sin(b) * r, 0]); });
      bonds.push([0, 6], [6, 7], [7, 8], [8, 9], [9, 1]);
    }
    var tail = Math.floor(R() * 3);
    for (k = 0; k < tail; k++) { var from = Math.floor(R() * 6), q = atoms[from], m = Math.hypot(q[0], q[1]) || 1; atoms.push([q[0] / m * r * 1.9, q[1] / m * r * 1.9, (R() - .5) * r]); bonds.push([from, atoms.length - 1]); }
    var red = R() < (o.red == null ? .22 : o.red);
    mols.push({ x: (R() - .5) * 2300 * sp, y: (R() - .5) * 1300 * sp, z: -500 + R() * 1500, atoms: atoms, bonds: bonds,
      ax: R() * 6, ay: R() * 6, sx: (R() - .5) * .3, sy: .1 + R() * .25, fl: R() * 6, c: red ? 'red' : (R() < .5 ? 'sky' : 'blue'), pk: R() });
  }
  var dust = []; for (i = 0; i < (o.dust || 260); i++) dust.push({ x: (R() - .5) * 2600, y: (R() - .5) * 1600, z: -500 + R() * 1700, ph: R() * 6, c: R() < .15 ? 'red' : 'sky' });

  var glowAt = o.glow === false ? [] : [[W * .12, H * 1.05, 900, 'red', .16], [W * .92, H * -.1, 1100, 'blue', .22], [W * .6, H * .6, 800, 'sky', .06]];
  var A = o.alpha == null ? 1 : o.alpha;

  function proj(x, y, z, cam) {
    var f = 1000 / (1000 + z);
    return [960 + (x + 960 - cam.x) * f * cam.scale, 540 + (y + 540 - cam.y) * f * cam.scale, f];
  }
  Deck.scene = { frame: function (t, cam, pulse) {
    if (o.clear) ctx.clearRect(0, 0, W, H);
    else { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = css.getPropertyValue('--bg'); ctx.fillRect(0, 0, W, H); }
    ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
    glowAt.forEach(function (g, j) {
      var x = g[0] + Math.sin(t * .07 + j) * 80, y = g[1] + Math.cos(t * .05 + j) * 50, gr = ctx.createRadialGradient(x, y, 0, x, y, g[2]);
      gr.addColorStop(0, 'rgba(' + COL[g[3]] + ',' + g[4] * (1 + pulse * .6) * A + ')'); gr.addColorStop(1, 'rgba(' + COL[g[3]] + ',0)');
      ctx.globalAlpha = 1; ctx.fillStyle = gr; ctx.fillRect(x - g[2], y - g[2], g[2] * 2, g[2] * 2);
    });
    var fz = cam.focus * 600;
    dust.forEach(function (d) {
      var p = proj(d.x + Math.sin(t * .1 + d.ph) * 30, d.y - ((t * 8 + d.ph * 100) % 1600) + 800, d.z, cam);
      var blur = Math.min(1, Math.abs(d.z - fz) / 900), s = (3 + blur * 14) * p[2];
      ctx.globalAlpha = A * (.18 + .4 * (1 - blur)) * (.6 + .4 * Math.sin(t + d.ph));
      ctx.drawImage(SPR[d.c], p[0] - s, p[1] - s, s * 2, s * 2);
    });
    mols.forEach(function (m) {
      var ax = m.ax + t * m.sx, ay = m.ay + t * m.sy, cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
      var my = m.y + Math.sin(t * .2 + m.fl) * 40, blur = Math.min(1, Math.abs(m.z - fz) / 800);
      var pts = m.atoms.map(function (a) {
        var y1 = a[1] * cx - a[2] * sx, z1 = a[1] * sx + a[2] * cx, x2 = a[0] * cy + z1 * sy, z2 = -a[0] * sy + z1 * cy;
        return proj(m.x + x2, my + y1, m.z + z2, cam);
      });
      var col = COL[m.c].join(',');
      ctx.globalAlpha = A * (light ? .5 : .55) * (1 - blur * .75) * (1 + pulse * .5);
      ctx.strokeStyle = 'rgba(' + col + ',' + (light ? .55 : .7) + ')'; ctx.lineWidth = (1 + (1 - blur) * 1.2) * pts[0][2];
      ctx.beginPath();
      m.bonds.forEach(function (b) { ctx.moveTo(pts[b[0]][0], pts[b[0]][1]); ctx.lineTo(pts[b[1]][0], pts[b[1]][1]); });
      ctx.stroke();
      pts.forEach(function (p) {
        var s = (6 + blur * 22) * p[2];
        ctx.globalAlpha = A * (.35 + .6 * (1 - blur)) * (1 + pulse * .4);
        ctx.drawImage(SPR[m.c], p[0] - s, p[1] - s, s * 2, s * 2);
      });
      // 고리를 따라 도는 빛 신호
      var u = (t * .25 + m.pk) % 1 * 6, i0 = Math.floor(u), f = u - i0, p0 = pts[i0], p1 = pts[(i0 + 1) % 6], s2 = 14 * p0[2] * (1 + pulse);
      ctx.globalAlpha = A * (1 - blur * .7);
      ctx.drawImage(SPR[m.c], p0[0] + (p1[0] - p0[0]) * f - s2, p0[1] + (p1[1] - p0[1]) * f - s2, s2 * 2, s2 * 2);
    });
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  } };
})();
