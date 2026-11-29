// 템플릿 에셋: 템플릿마다 고유한 입자(모양·색·움직임)가 화면에서 살아 움직이다가,
// 클릭할 때마다 그 템플릿의 핵심 요소(제목 글자·숫자·카드 틀 …) 모양으로 날아가 모이고, 터지고, 다시 흩어진다.
// morph.js·core.js 뒤에 넣고, 그보다 앞에서 window.FX.asset 으로 정한다.
//   n       입자 수(실제로는 calm 배율 0.4 를 곱한다)         shape  'dot' 'square' 'pixel' 'star' 'ring' 'dash' 'confetti' 'glyph' 'brutal' 'bubble' 'soft'
//   colors  색 목록(#hex 또는 CSS 변수 이름)       size   [최소, 최대] 크기      chars  glyph 일 때 쓸 글자들
//   idle    'drift' 'grid' 'orbit' 'rain' 'float' 'confetti' 'swarm' 'marquee' 'ripple' 'disc' 'still'
//   area    [x, y, w, h] 평소 머무는 영역    center [x, y] (orbit·swarm·ripple·disc 의 중심)   radius 퍼지는 반지름
//   rows    marquee 의 줄 y 목록   gap  grid 간격   blend  'lighter' 등
//   after   이 요소 바로 뒤에 캔버스를 둔다   top  true 면 맨 위(글자 위)
//   wait    단계가 바뀐 뒤 모양을 재기까지 기다릴 ms   path  모이는 궤적 번호 (core.js Deck.formPath)
//   forms   function (step) { return Morph 항목 배열 또는 null }   share  모양에 참여하는 비율
//   burst   function (step) { return [x, y, 세기] 또는 null }  단계가 넘어갈 때 그 점에서 입자가 터져 나간다
//   from    이 단계부터 보인다(축하 순간에만 쓰는 색종이 등)
//   trail   0~1  잔상 길이 (0 이면 매 프레임 지운다)
//   cam     [{ scale, rot, x, y }, …] 단계마다 평소 입자 무리를 확대·회전·이동
(function () {
  var A = (window.FX || {}).asset; if (!A) return;
  if (A.path != null) Deck.formStyle = A.path; // 모이는 궤적 (core.js Deck.formPath)
  var W = Deck.W, H = Deck.H, stage = document.querySelector('.stage'), R = Deck.rng(A.seed || 11), i;
  var cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'asset';
  cv.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:1080px;pointer-events:none;' + (A.style || '');
  var ref = A.after && document.querySelector(A.after);
  if (A.top) stage.appendChild(cv); else if (ref) ref.parentNode.insertBefore(cv, ref.nextSibling); else stage.insertBefore(cv, document.getElementById('bg').nextSibling);
  var g = cv.getContext('2d');
  var cols = (A.colors || ['#ffffff']).map(function (c) { return c.charAt(0) === '#' || c.indexOf('rgb') === 0 ? c : Morph.css(c); });
  // 절제: 입자 수·밝기·잔상·터짐·카메라를 전부 줄여 글자와 내용이 먼저 보이게 한다 (CALM 하나로 조절)
  var CALM = A.calm || .4;
  var n = Math.round((A.n || 900) * CALM), size = A.size || [2, 5], area = A.area || [0, 0, W, H], ctr = A.center || [W / 2, H / 2], shape = A.shape || 'dot';
  var rows = A.rows || [540], chars = A.chars || '✦', font = A.font || "'A2Z', 'Freesentation', sans-serif";
  var P = [];
  for (i = 0; i < n; i++) P.push({ x: area[0] + R() * area[2], y: area[1] + R() * area[3], s: (size[0] + R() * (size[1] - size[0])) * .75, c: cols[i % cols.length],
    sd: R(), ph: R() * 6.28, sp: .4 + R(), r: 80 + R() * (A.radius || 420), k: i, ch: chars.charAt(i % chars.length), ox: 0, oy: 0, vx: 0, vy: 0 });
  var gs = Math.max(A.gap || 40, Math.sqrt(area[2] * area[3] / n)), gc = Math.ceil(area[2] / gs); // 입자가 줄어도 격자가 화면 전체에 고르게
  function idle(p, t) {
    switch (A.idle) {
      case 'grid': var gx = p.k % gc, gy = Math.floor(p.k / gc); return [area[0] + gx * gs + gs / 2, area[1] + gy * gs + gs / 2 + Math.sin(t * 1.2 + gx * .4) * 3];
      case 'orbit': var a = p.ph + t * p.sp * .25; return [ctr[0] + Math.cos(a) * p.r * 1.6, ctr[1] + Math.sin(a) * p.r * .42 + Math.sin(a * 2 + p.ph) * 12];
      case 'rain': return [p.x, area[1] + ((p.y - area[1] + t * 60 * p.sp) % area[3])];
      case 'float': return [p.x + Math.sin(t * .5 + p.ph) * 30, area[1] + area[3] - ((area[1] + area[3] - p.y + t * 22 * p.sp) % area[3])];
      case 'confetti': return [p.x + Math.sin(t * .9 + p.ph) * 40, area[1] + ((p.y - area[1] + t * 45 * p.sp) % area[3])];
      case 'swarm': var b = p.ph + t * .2 * p.sp, rr = p.r * (.6 + .4 * Math.sin(t * .3 + p.sd * 9)); return [ctr[0] + Math.cos(b) * rr + Math.sin(t * .7 + p.k) * 20, ctr[1] + Math.sin(b * 1.3) * rr * .6];
      // 전광판처럼 줄마다 반대 방향으로 흐른다
      case 'marquee': var row = p.k % rows.length, dir = row % 2 ? -1 : 1, x = (p.x + t * 90 * dir * (1 + row * .15)) % W; return [x < 0 ? x + W : x, rows[row] + Math.sin(t * 2 + p.ph) * 4 + (p.sd - .5) * 40];
      // 가운데서 고리가 계속 퍼져 나간다
      case 'ripple': var u = (t * .12 + p.sd) % 1, ra = u * (A.radius || 700), an = p.ph; return [ctr[0] + Math.cos(an) * ra, ctr[1] + Math.sin(an) * ra * .55];
      // 원판을 채우고 천천히 돈다
      case 'disc': var rd = Math.sqrt(p.sd) * (A.radius || 300), ad = p.ph + t * .08; return [ctr[0] + Math.cos(ad) * rd, ctr[1] + Math.sin(ad) * rd];
      case 'still': return [p.x + Math.sin(t + p.ph) * 2, p.y + Math.cos(t * .8 + p.ph) * 2];
      default: return [p.x + Math.sin(t * .3 * p.sp + p.ph) * 40, p.y + Math.cos(t * .25 * p.sp + p.ph * 1.3) * 30];
    }
  }
  function draw(x, y, s, c, p, t, amt) {
    g.fillStyle = g.strokeStyle = c;
    switch (shape) {
      case 'square': g.fillRect(x - s / 2, y - s / 2, s, s); break;
      case 'pixel': var q = 6; g.fillRect(Math.round(x / q) * q, Math.round(y / q) * q, Math.max(q, s), Math.max(q, s)); break;
      case 'ring': g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, s, 0, 6.3); g.stroke(); break;
      case 'dash': var a = p.ph + t * .3; g.lineWidth = Math.max(1.5, s / 3); g.beginPath(); g.moveTo(x - Math.cos(a) * s * 2, y - Math.sin(a) * s * 2); g.lineTo(x + Math.cos(a) * s * 2, y + Math.sin(a) * s * 2); g.stroke(); break;
      case 'confetti': g.save(); g.translate(x, y); g.rotate(p.ph + t * p.sp * (1 - amt)); g.fillRect(-s, -s * .45, s * 2, s * .9); g.restore(); break;
      case 'star': g.beginPath(); g.moveTo(x, y - s * 2); g.quadraticCurveTo(x, y, x + s * 2, y); g.quadraticCurveTo(x, y, x, y + s * 2); g.quadraticCurveTo(x, y, x - s * 2, y); g.quadraticCurveTo(x, y, x, y - s * 2); g.fill(); break;
      // 글자 입자: 모일수록 작아지며 똑바로 선다
      case 'glyph': g.save(); g.translate(x, y); g.rotate((p.ph - 3.14) * .3 * (1 - amt)); g.font = '800 ' + (s * 3 | 0) + 'px ' + font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.ch, 0, 0); g.restore(); break;
      // 굵은 검은 테두리 블록
      case 'brutal': g.save(); g.translate(x, y); g.rotate((p.ph - 3.14) * .25 * (1 - amt)); g.fillRect(-s / 2, -s / 2, s, s); g.lineWidth = Math.max(1.5, s / 6); g.strokeStyle = '#111'; g.strokeRect(-s / 2, -s / 2, s, s); g.restore(); break;
      // 유리 방울: 테두리 + 작은 하이라이트
      case 'bubble': g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, s, 0, 6.3); g.stroke(); g.globalAlpha *= .8; g.fillStyle = '#fff'; g.beginPath(); g.arc(x - s * .35, y - s * .35, Math.max(1, s * .22), 0, 6.3); g.fill(); break;
      // 번지는 빛 방울
      case 'soft': var gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); break;
      default: g.beginPath(); g.arc(x, y, s / 2, 0, 6.3); g.fill();
    }
  }
  var form = Deck.formTrack(n), cam = { scale: 1, rot: 0, x: 0, y: 0 };
  function loop() {
    var t = Deck.clock(), tg = (A.cam || [])[Math.max(0, Deck.step)] || {};
    ['scale', 'rot', 'x', 'y'].forEach(function (k) { var v = tg[k] == null ? (k === 'scale' ? 1 : 0) : tg[k]; if (k === 'scale') v = 1 + (v - 1) * .5; else if (k === 'rot') v *= .5; cam[k] += (v - cam[k]) * .03; });
    var cs = Math.cos(cam.rot) * cam.scale, sn = Math.sin(cam.rot) * cam.scale;
    if (A.trail) { g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1 - Math.min(A.trail, .55); g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    else g.clearRect(0, 0, W, H);
    g.globalCompositeOperation = A.blend || 'source-over';
    form.update();
    if (A.from && Deck.step < A.from) { requestAnimationFrame(loop); return; } // from 단계 전에는 숨긴다
    for (var k = 0; k < n; k++) {
      var p = P[k], q = idle(p, t), dx = q[0] - ctr[0], dy = q[1] - ctr[1];
      // 터진 뒤 튕겨 나간 만큼(ox, oy)은 용수철처럼 제자리로 돌아온다
      p.vx = (p.vx - p.ox * .012) * .93; p.vy = (p.vy - p.oy * .012) * .93; p.ox += p.vx; p.oy += p.vy;
      var x = ctr[0] + dx * cs - dy * sn + cam.x + p.ox, y = ctr[1] + dx * sn + dy * cs + cam.y + p.oy;
      var f = form.at(k, x, y, p.sd, t), amt = f[2];
      g.globalAlpha = (A.alpha || .8) * .5 * (1 - amt) + amt * (A.formAlpha || .95) * .75;
      var c = amt > .5 && A.tint !== false ? 'rgb(' + (f[3] * 255 | 0) + ',' + (f[4] * 255 | 0) + ',' + (f[5] * 255 | 0) + ')' : p.c;
      draw(f[0], f[1], p.s * (1 - amt) + (A.formSize || 3.5) * amt, c, p, t, amt);
    }
    g.globalAlpha = 1;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  // 단계가 바뀌면 forms(step) 모양으로 모이고, burst(step) 자리에서 터진다 (슬라이드에 원래 있던 onStep 은 그대로 부른다)
  var prev = window.onStep, last = -1;
  window.onStep = function (s) { if (prev) prev(s); mine(s); };
  // 글꼴이 큰 페이지는 이 파일이 읽히기 전에 첫 단계가 이미 시작됐을 수 있다
  if (Deck.step >= 0) mine(Deck.step);
  function mine(s) {
    if (A.burst && s > last) {
      var b = A.burst(s);
      if (b) P.forEach(function (p) {
        var q = idle(p, Deck.clock()), dx = q[0] - b[0], dy = q[1] - b[1], d = Math.hypot(dx, dy) || 1, f = (b[2] || 30) * .3 * (.5 + p.sd) * Math.exp(-d / 600);
        p.vx += dx / d * f; p.vy += dy / d * f;
      });
    }
    last = s;
    if (!A.forms) return;
    clearTimeout(A._w);
    A._w = setTimeout(function () { var it = A.forms(s); Deck.setForm(it ? Morph.paint(it) : null, { share: A.share || .9, delay: s === 0 ? (A.delay == null ? 1 : A.delay) : 0 }); }, A.wait || 0);
  }
})();
