// 들판 위 한 그루 나무(선으로 그린다, 입자 없음). 슬라이드마다 SB = { grow: [시작, 끝], forest: [시작, 끝] } 로 자라는 범위를 정한다.
// 앞 장이 끝난 모습 그대로 다음 장이 시작하도록, 시작값은 앞 장의 끝값과 같게 둔다. 단계별 목표는 SB.steps[n] 으로 덮어쓴다.
(function () {
  var cv = document.getElementById('world'), g = cv.getContext('2d'), W = 1920, H = 1080, GY = 900;
  var S = window.SB, grow = S.grow[0], forest = S.forest[0], tg = S.grow[1], tf = S.forest[1], t0 = performance.now();
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  // 가지 목록: [x0,y0,x1,y1,굵기,자라기 시작(0~1), 끝]
  function tree(x, h, seed) {
    var R = rng(seed), out = [];
    (function br(x0, y0, a, len, w, d, s0) {
      var x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len, s1 = s0 + (d === 0 ? .32 : .14);
      out.push([x0, y0, x1, y1, w, s0, s1]);
      if (d >= 5) return;
      var n = d < 1 ? 3 : 2;
      for (var i = 0; i < n; i++) br(x1, y1, a + (i - (n - 1) / 2) * (.5 + R() * .3) + (R() - .5) * .2, len * (.68 + R() * .12), w * .66, d + 1, s1 - .02);
    })(x, GY, -Math.PI / 2, h, h / 26, 0, 0);
    return out;
  }
  var MAIN = tree(1340, 175, 7), WOODS = [[1000, .62, 3], [1700, .7, 5], [1150, .45, 11], [1560, .5, 13], [1830, .42, 17], [930, .38, 19]].map(function (w) { return tree(w[0], 175 * w[1], w[2]); });
  function draw(list, k, alpha) {
    list.forEach(function (b) {
      var u = Math.max(0, Math.min(1, (k - b[5]) / (b[6] - b[5]))); if (!u) return;
      g.strokeStyle = 'rgba(214,245,225,' + (.55 * alpha) + ')'; g.lineWidth = Math.max(1, b[4]); g.lineCap = 'round';
      g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] + (b[2] - b[0]) * u, b[1] + (b[3] - b[1]) * u); g.stroke();
      if (u === 1 && b[6] > .85 && k > .9) { // 가지 끝에 잎
        g.fillStyle = 'rgba(184,240,74,' + (.75 * alpha * Math.min(1, (k - .9) * 10)) + ')'; g.beginPath(); g.arc(b[2], b[3], 5 + b[4], 0, 7); g.fill();
      }
    });
  }
  window.onStep = function (s) { var o = S.steps && S.steps[s]; if (o) { if (o.grow != null) tg = o.grow; if (o.forest != null) tf = o.forest; } if (S.onStep) S.onStep(s); };
  (function loop(now) {
    var t = Math.max(0, now - t0) / 1000;
    if (t > .6) { grow += (tg - grow) * .025; forest += (tf - forest) * .025; }
    g.clearRect(0, 0, W, H);
    // 땅: 지평선과 씨앗 자리에서 퍼지는 물결 고리
    g.strokeStyle = 'rgba(200,255,220,.14)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, GY); g.lineTo(W, GY); g.stroke();
    for (var i = 0; i < 6; i++) {
      var r = ((t * 40 + i * 90) % 540), a = (1 - r / 540) * .35;
      g.strokeStyle = 'rgba(70,214,176,' + a + ')'; g.beginPath(); g.ellipse(1340, GY, r * 1.6, r * .22, 0, 0, 7); g.stroke();
    }
    WOODS.forEach(function (w, j) { var k = Math.max(0, Math.min(1.05, forest * WOODS.length - j)); draw(w, k, .7); });
    draw(MAIN, grow, 1);
    // 씨앗: 아직 줄기가 짧을 때는 땅 위의 빛나는 점
    var sd = Math.max(0, 1 - grow * 4), gl = g.createRadialGradient(1340, GY, 0, 1340, GY, 60);
    gl.addColorStop(0, 'rgba(255,240,180,' + (.9 * sd + .2) + ')'); gl.addColorStop(1, 'rgba(255,210,122,0)');
    g.fillStyle = gl; g.beginPath(); g.arc(1340, GY, 60, 0, 7); g.fill();
    requestAnimationFrame(loop);
  })(t0);
})();
