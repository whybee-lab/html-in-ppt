// 길 위의 여정: 하늘 · 먼 산 · 가까운 언덕 · 길이 서로 다른 속도로 지나간다(시차). 길 위 빛 점이 고객이고, 지나온 길은 빛 줄로 남는다.
// 슬라이드마다 SC = { from: 앞 이정표, to: 이 장의 이정표 } — 앞 장이 멈춘 자리에서 출발해 이 장의 이정표에 멈춘다.
(function () {
  var cv = document.getElementById('road'), g = cv.getContext('2d'), W = 1920, H = 1080, GY = 800, GAP = 1700;
  var MS = [['리드', 0], ['제안', 3], ['수주', 21], ['갱신', 365]], S = window.SC, t0 = performance.now(), dEl = document.getElementById('day');
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function ridge(seed, n, base, amp) { var R = rng(seed), p = []; for (var i = 0; i <= n; i++) p.push(base - R() * amp - Math.sin(i * .7) * amp * .3); return p; }
  var FAR = ridge(3, 60, 640, 120), NEAR = ridge(9, 60, 740, 70);
  function hills(pts, off, sp, col) {
    var step = 140, s0 = Math.floor(off * sp / step);
    g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
    for (var i = -1; i < W / step + 2; i++) { var k = ((s0 + i) % pts.length + pts.length) % pts.length; g.lineTo((s0 + i) * step - off * sp, pts[k]); }
    g.lineTo(W, H); g.fill();
  }
  function ease(u) { return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  (function loop(now) {
    var t = Math.max(0, now - t0) / 1000, u = ease(Math.min(1, Math.max(0, (t - .5) / 3.2))), pos = (S.from + (S.to - S.from) * u);
    var cam = pos * GAP - 620, me = pos * GAP - cam;
    // 하늘과 해
    var sky = g.createLinearGradient(0, 0, 0, GY); sky.addColorStop(0, '#120d1c'); sky.addColorStop(.6, '#4a2440'); sky.addColorStop(1, '#ff9a6a');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    var sx = 1350 - cam * .04, sun = g.createRadialGradient(sx, 640, 0, sx, 640, 260); sun.addColorStop(0, 'rgba(255,236,200,1)'); sun.addColorStop(.25, 'rgba(255,176,112,.8)'); sun.addColorStop(1, 'rgba(255,140,100,0)');
    g.fillStyle = sun; g.beginPath(); g.arc(sx, 640, 260, 0, 7); g.fill();
    hills(FAR, cam, .2, '#3a1e3a'); hills(NEAR, cam, .5, '#22142a');
    g.fillStyle = '#140c1a'; g.fillRect(0, GY, W, H - GY);
    // 길: 가운데 점선이 카메라와 함께 흐른다
    g.strokeStyle = 'rgba(255,240,230,.25)'; g.lineWidth = 3; g.setLineDash([40, 50]); g.lineDashOffset = cam; g.beginPath(); g.moveTo(0, GY + 60); g.lineTo(W, GY + 60); g.stroke(); g.setLineDash([]);
    // 지나온 길은 빛 줄로 남는다
    var tr = g.createLinearGradient(Math.max(0, me - 900), 0, me, 0); tr.addColorStop(0, 'rgba(255,176,112,0)'); tr.addColorStop(1, 'rgba(255,176,112,.95)');
    g.strokeStyle = tr; g.lineWidth = 6; g.beginPath(); g.moveTo(-cam, GY + 60); g.lineTo(me, GY + 60); g.stroke();
    // 이정표
    MS.forEach(function (m, i) {
      var x = i * GAP - cam; if (x < -200 || x > W + 200) return;
      var on = i <= pos + .02;
      g.strokeStyle = on ? 'rgba(255,236,210,.9)' : 'rgba(255,240,230,.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, GY + 60); g.lineTo(x, GY - 90); g.stroke();
      g.fillStyle = on ? '#ffb070' : 'rgba(255,240,230,.2)'; g.beginPath(); g.roundRect(x - 70, GY - 150, 140, 60, 12); g.fill();
      g.fillStyle = on ? '#120d1c' : '#fff6ee'; g.font = '800 26px Freesentation, sans-serif'; g.textAlign = 'center'; g.fillText(m[0] + ' D+' + m[1], x, GY - 110);
    });
    // 고객 빛 점
    var gl = g.createRadialGradient(me, GY + 60, 0, me, GY + 60, 50); gl.addColorStop(0, 'rgba(255,250,235,1)'); gl.addColorStop(.3, 'rgba(255,176,112,.8)'); gl.addColorStop(1, 'rgba(255,176,112,0)');
    g.fillStyle = gl; g.beginPath(); g.arc(me, GY + 60, 50, 0, 7); g.fill();
    // 위쪽 날짜: 여정 중에는 앞 이정표의 날짜에서 이 장의 날짜까지 굴러간다
    var i0 = Math.floor(pos), f = pos - i0, d = pos <= 0 ? 0 : i0 >= MS.length - 1 ? MS[MS.length - 1][1] : MS[i0][1] + (MS[i0 + 1][1] - MS[i0][1]) * f;
    dEl.textContent = 'D+' + Math.round(d);
    requestAnimationFrame(loop);
  })(t0);
})();
