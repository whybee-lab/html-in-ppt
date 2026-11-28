// 밝은 종이 장면: 회백색 바탕의 점 격자 + 천천히 흐르는 등고선(높은 곳일수록 포인트색)
(function () {
  Deck.formStyle = 4; // 모이는 궤적: 분수 (core.js Deck.formPath)
  var W = Deck.W, H = Deck.H, ctx = Deck.ctx, hero = Deck.hero, i, j;
  var css = getComputedStyle(document.documentElement);
  function rgb(name) { var c = document.createElement('canvas').getContext('2d'); c.fillStyle = css.getPropertyValue('--' + name).trim(); var h = c.fillStyle; return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  var bg = css.getPropertyValue('--bg').trim(), ink = rgb('text');
  var cols = (hero.colors || ['pink', 'lime', 'cyan']).map(rgb);

  // 작은 값 노이즈 표 (바둑판처럼 이어 붙여 쓴다)
  var R = Deck.rng(hero.seed || 9), NS = 32, noise = new Float32Array(NS * NS);
  for (i = 0; i < noise.length; i++) noise[i] = R();
  function nz(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    function v(a, b) { return noise[((b % NS + NS) % NS) * NS + ((a % NS + NS) % NS)]; }
    return v(xi, yi) * (1 - fx) * (1 - fy) + v(xi + 1, yi) * fx * (1 - fy) + v(xi, yi + 1) * (1 - fx) * fy + v(xi + 1, yi + 1) * fx * fy;
  }

  // 봉우리: 가운데 큰 봉우리 하나 + 색마다 작은 봉우리
  var peaks = cols.map(function (c, k) {
    var a = k / cols.length * Math.PI * 2 + .6;
    return { dx: Math.cos(a) * .55, dy: Math.sin(a) * .32 - .1, amp: .55 + R() * .2, sig: .32 + R() * .1, c: k };
  });

  var CELL = 18, GX = Math.ceil(W / CELL) + 1, GY = Math.ceil(H / CELL) + 1, F = new Float32Array(GX * GY), D = new Uint8Array(GX * GY);

  // 점 격자의 점들이 슬라이드가 정한 모양(차트·숫자)으로 옮겨 가 찍힌다
  var grid = []; for (var gy0 = 24; gy0 < H; gy0 += 36) for (var gx0 = 24; gx0 < W; gx0 += 36) grid.push([gx0, gy0, R()]);
  for (i = 0; i < 4000; i++) grid.push([R() * W, R() * H, R(), 1]);
  var form = Deck.formTrack(grid.length);

  function frame(t, cam, pulse) {
    var h = hero.h * cam.scale, cx = cam.x, cy = cam.y - hero.h * .5 * cam.scale, sig0 = h * .62;
    var grow = hero.grow === false ? 99 : t * (hero.speed || 1);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    // 점 격자
    form.update();
    grid.forEach(function (g, k) {
      var f = form.at(k, g[0], g[1], g[2], t);
      if (f[2] > .01) {
        ctx.fillStyle = 'rgba(' + (f[3] * 255 | 0) + ',' + (f[4] * 255 | 0) + ',' + (f[5] * 255 | 0) + ',' + (.25 + .7 * f[2]) + ')';
        ctx.beginPath(); ctx.arc(f[0], f[1], 1.2 + f[2] * 1.6, 0, 6.3); ctx.fill();
      } else if (!g[3]) { ctx.fillStyle = 'rgba(' + ink + ',.10)'; ctx.fillRect(g[0], g[1], 2, 2); }
    });

    // 높이 값 계산
    for (j = 0; j < GY; j++) for (i = 0; i < GX; i++) {
      var x = i * CELL, y = j * CELL, dx = (x - cx) / sig0, dy = (y - cy) / (sig0 * .8);
      var v = Math.exp(-(dx * dx + dy * dy)), best = v * .6, who = -1;
      for (var k = 0; k < peaks.length; k++) {
        var pk = peaks[k], px = (x - (cx + pk.dx * h)) / (h * pk.sig), py = (y - (cy + pk.dy * h)) / (h * pk.sig * .8);
        var pv = pk.amp * Math.exp(-(px * px + py * py)); v += pv; if (pv > best) { best = pv; who = k; }
      }
      v += (nz(x / 220 + t * .05, y / 220 - t * .03) - .5) * .35;
      F[j * GX + i] = v; D[j * GX + i] = who + 1;
    }

    // 등고선 (마칭 스퀘어). 위로 갈수록 진하게, 높은 곳은 봉우리 색으로
    var reveal = Math.min(1, grow / 2.4), maxR = Math.hypot(W, H) * reveal;
    var step = .085, shift = (t * .03 + (1 - pulse) * 0) % step - pulse * .04;
    for (var L = shift; L < 1.6; L += step) {
      if (L <= 0.04) continue;
      var hi = L > .62, paths = {};
      for (j = 0; j < GY - 1; j++) for (i = 0; i < GX - 1; i++) {
        var a = F[j * GX + i], b = F[j * GX + i + 1], c = F[(j + 1) * GX + i + 1], d = F[(j + 1) * GX + i];
        var idx = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (c > L ? 2 : 0) | (d > L ? 1 : 0);
        if (idx === 0 || idx === 15) continue;
        var x0 = i * CELL, y0 = j * CELL;
        if (Math.hypot(x0 - cx, y0 - cy) > maxR) continue;
        var top = [x0 + CELL * (L - a) / (b - a), y0], right = [x0 + CELL, y0 + CELL * (L - b) / (c - b)],
            bot = [x0 + CELL * (L - d) / (c - d), y0 + CELL], left = [x0, y0 + CELL * (L - a) / (d - a)];
        var segs = { 1: [left, bot], 2: [bot, right], 3: [left, right], 4: [top, right], 5: [left, top, bot, right], 6: [top, bot], 7: [left, top],
          8: [left, top], 9: [top, bot], 10: [left, bot, top, right], 11: [top, right], 12: [left, right], 13: [bot, right], 14: [left, bot] }[idx];
        var key = hi ? D[j * GX + i] : 0;
        var arr = paths[key] || (paths[key] = []);
        for (var s = 0; s < segs.length; s += 2) arr.push(segs[s], segs[s + 1]);
      }
      Object.keys(paths).forEach(function (key) {
        var arr = paths[key], col = key > 0 ? cols[key - 1] : (hi ? cols[0] : ink);
        ctx.strokeStyle = 'rgba(' + col + ',' + (hi ? .75 : .1 + L * .25) + ')';
        ctx.lineWidth = hi ? 1.8 : 1;
        ctx.beginPath();
        for (var q = 0; q < arr.length; q += 2) { ctx.moveTo(arr[q][0], arr[q][1]); ctx.lineTo(arr[q + 1][0], arr[q + 1][1]); }
        ctx.stroke();
      });
    }
    // 가장 높은 곳에 표시점
    var pr = 6 + pulse * 10;
    ctx.fillStyle = 'rgba(' + cols[0] + ',1)'; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(' + cols[0] + ',' + (.4 + pulse * .5) + ')'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, 12 + pr + Math.sin(t * 2) * 2, 0, Math.PI * 2); ctx.stroke();
  }
  Deck.scene = { frame: frame };
})();
