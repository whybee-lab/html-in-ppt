// 모핑·차트 도우미 (05~10번 슬라이드).
// 모든 도형을 같은 개수의 점으로 바꿔 두고, 단계가 바뀌면 점끼리 보간해 한 모양이 다른 모양으로 녹아들게 한다.
// 도형은 "윗변 점 n개 + 아랫변 점 n개" 로 통일한다. 도넛 조각(바깥 호·안쪽 호), 막대(윗변·아랫변),
// 깔때기 칸(사다리꼴)이 서로 자연스럽게 바뀌는 이유다.
(function () {
  var M = window.Morph = {}, N = 48;
  M.N = N;
  function inOut(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  M.ease = inOut;

  // 도넛 조각: 각도는 12시 방향 0, 시계방향. 바깥 호(a0→a1) 다음 안쪽 호(a1→a0)
  M.arc = function (cx, cy, r0, r1, a0, a1) {
    var p = [], i, a;
    for (i = 0; i < N; i++) { a = a0 + (a1 - a0) * i / (N - 1); p.push([cx + Math.sin(a) * r1, cy - Math.cos(a) * r1]); }
    for (i = 0; i < N; i++) { a = a1 + (a0 - a1) * i / (N - 1); p.push([cx + Math.sin(a) * r0, cy - Math.cos(a) * r0]); }
    return p;
  };
  // 사다리꼴(직사각형 포함): 왼위 → 오른위, 오른아래 → 왼아래
  M.quad = function (tl, tr, br, bl) {
    var p = [], i, k;
    for (i = 0; i < N; i++) { k = i / (N - 1); p.push([tl[0] + (tr[0] - tl[0]) * k, tl[1] + (tr[1] - tl[1]) * k]); }
    for (i = 0; i < N; i++) { k = i / (N - 1); p.push([br[0] + (bl[0] - br[0]) * k, br[1] + (bl[1] - br[1]) * k]); }
    return p;
  };
  M.rect = function (x, y, w, h, r) {
    var q = M.quad([x, y], [x + w, y], [x + w, y + h], [x, y + h]);
    return r ? round(q, r) : q;
  };
  // 윗변 양 끝을 살짝 둥글린다(막대 끝)
  function round(q, r) {
    var w = q[N - 1][0] - q[0][0], y0 = q[0][1];
    for (var i = 0; i < N; i++) {
      var dx = Math.min(q[i][0] - q[0][0], q[N - 1][0] - q[i][0]);
      if (dx < r) q[i][1] = y0 + r - Math.sqrt(Math.max(0, r * r - (r - dx) * (r - dx)));
    }
    return q;
  }
  // 선 그래프: 값 배열 → 점 N*2개 (같은 개수로 맞춰 두면 다른 선으로 모핑된다)
  M.line = function (vals, x0, x1, yOf) {
    var p = [], n = N * 2, i;
    for (i = 0; i < n; i++) {
      var u = i / (n - 1) * (vals.length - 1), a = Math.floor(u), b = Math.min(vals.length - 1, a + 1), f = u - a;
      f = f * f * (3 - 2 * f);
      p.push([x0 + (x1 - x0) * i / (n - 1), yOf(vals[a] + (vals[b] - vals[a]) * f)]);
    }
    return p;
  };
  // 닫힌 다각형(레이더 등) → 점 N*2개로 고르게 다시 찍기
  M.poly = function (pts) {
    var n = N * 2, out = [], per = 0, seg = [], i;
    for (i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push(d); per += d; }
    for (i = 0; i < n; i++) {
      var s = per * i / n, j = 0;
      while (s > seg[j]) { s -= seg[j]; j++; }
      var A = pts[j], B = pts[(j + 1) % pts.length], k = seg[j] ? s / seg[j] : 0;
      out.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]);
    }
    return out;
  };

  function d(p, open) {
    var s = 'M' + p[0][0].toFixed(1) + ' ' + p[0][1].toFixed(1);
    for (var i = 1; i < p.length; i++) s += 'L' + p[i][0].toFixed(1) + ' ' + p[i][1].toFixed(1);
    return open ? s : s + 'Z';
  }
  M.d = d;

  // el(path)을 지금 모양에서 pts 로 dur 초 동안 바꾼다. 처음 부르면 바로 그 모양이 된다.
  M.to = function (el, pts, dur, delay, open) {
    if (el._raf) cancelAnimationFrame(el._raf);
    var from = el._pts;
    el._pts = pts;
    if (!from || !dur) { el.setAttribute('d', d(pts, open)); return; }
    var t0 = performance.now() + (delay || 0) * 1000;
    (function tick(now) {
      var k = Math.max(0, Math.min(1, (now - t0) / (dur * 1000))), e = inOut(k);
      el.setAttribute('d', d(from.map(function (a, i) { var b = pts[i]; return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]; }), open));
      if (k < 1) el._raf = requestAnimationFrame(tick);
    })(performance.now());
  };

  // 숫자를 지금 값에서 to 로 굴린다
  M.num = function (el, to, dur, dec, suffix) {
    if (el._nraf) cancelAnimationFrame(el._nraf);
    var from = el._v == null ? 0 : el._v, t0 = performance.now();
    el._v = to;
    (function tick(now) {
      var k = Math.min(1, (now - t0) / ((dur || 1.2) * 1000)), v = from + (to - from) * (1 - Math.pow(1 - k, 4));
      el.textContent = v.toLocaleString('ko-KR', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 }) + (suffix || '');
      if (k < 1) el._nraf = requestAnimationFrame(tick);
    })(t0);
  };

  // 요소를 (x, y) 로 미끄러뜨린다 (라벨이 도형을 따라다니게)
  M.place = function (el, x, y, dur) {
    el.style.transition = 'transform ' + (dur == null ? 1.4 : dur) + 's cubic-bezier(.65,0,.35,1), opacity .8s';
    el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  };

  M.svg = function (tag, attrs, parent) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  };
})();

// ---- 배경 장면의 빛 점으로 모양 만들기 (core.js 의 Deck.setForm 과 함께)
// items: { pts, color, open, width } 도형 / { text, x, y, size, color, font, weight, align } 글자 / { circle: [x, y, r], color }
// / { rect: [x, y, w, h, 둥글기], width(있으면 테두리만) }
(function () {
  var M = window.Morph;
  M.css = function (name) { return getComputedStyle(document.documentElement).getPropertyValue('--' + name).trim(); };
  M.paint = function (items) {
    return function (g) {
      items.forEach(function (it) {
        g.fillStyle = g.strokeStyle = it.color || '#fff';
        g.globalAlpha = it.alpha == null ? 1 : it.alpha;
        if (it.text != null) {
          g.font = (it.weight || 800) + ' ' + it.size + 'px ' + (it.font || M.css('font-title') || "'A2Z', 'Freesentation'") + ', sans-serif'; g.textBaseline = 'top'; g.textAlign = it.align || 'left';
          if ('letterSpacing' in g) g.letterSpacing = (it.ls == null ? it.size * -.06 : it.ls) + 'px';
          g.fillText(it.text, it.x, it.y);
          if ('letterSpacing' in g) g.letterSpacing = '0px';
        } else if (it.rect) {
          var r = it.rect; g.beginPath(); g.roundRect(r[0], r[1], r[2], r[3], r[4] || 0);
          if (it.width) { g.lineWidth = it.width; g.stroke(); } else g.fill();
        } else if (it.circle) {
          g.beginPath(); g.arc(it.circle[0], it.circle[1], it.circle[2], 0, 6.3); g.fill();
        } else {
          var p = new Path2D(M.d(it.pts, it.open));
          if (it.open) { g.lineWidth = it.width || 10; g.lineCap = g.lineJoin = 'round'; g.stroke(p); } else g.fill(p);
        }
      });
      g.globalAlpha = 1;
    };
  };
  // 점 배열을 (dx, dy) 만큼 옮긴다 (SVG 안쪽 좌표 → 1920×1080 화면 좌표)
  // 요소의 무대(1920×1080) 위 자리 [x, y, 너비, 높이] — 등장 중인 transform 은 무시
  M.box = function (el) {
    var x = 0, y = 0, e = el;
    // SVG 요소에는 offset 값이 없으니 화면 위 사각형을 무대 크기로 되돌려 쓴다
    if (el.offsetWidth == null) {
      var st = document.querySelector('.stage').getBoundingClientRect(), r = el.getBoundingClientRect(), k = st.width / 1920;
      return [(r.left - st.left) / k, (r.top - st.top) / k, r.width / k, r.height / k];
    }
    while (e && !(e.classList && e.classList.contains('stage'))) {
      x += e.offsetLeft; y += e.offsetTop;
      // CSS translate 속성(가운데 맞춤 translate: -50% 0 등)은 자리 계산에 넣는다
      var tr = (getComputedStyle(e).translate || 'none').split(' ');
      if (tr[0] !== 'none') { x += /%$/.test(tr[0]) ? parseFloat(tr[0]) / 100 * e.offsetWidth : parseFloat(tr[0]) || 0; if (tr[1]) y += /%$/.test(tr[1]) ? parseFloat(tr[1]) / 100 * e.offsetHeight : parseFloat(tr[1]) || 0; }
      e = e.offsetParent;
    }
    return [x, y, el.offsetWidth, el.offsetHeight];
  };
  // 화면에 있는 글자 요소를 그대로 덮는 글자 항목들 (줄마다 하나). 입자가 실제 글자 위에 겹쳐 모인다
  M.text = function (el, color, o) {
    var cs = getComputedStyle(el), b = M.box(el), size = parseFloat(cs.fontSize), lh = parseFloat(cs.lineHeight) || size * 1.2;
    var mid = cs.textAlign === 'center', pl = parseFloat(cs.paddingLeft) || 0, pt = parseFloat(cs.paddingTop) || 0;
    return el.innerText.split('\n').filter(function (s) { return s.trim(); }).map(function (s, i) {
      var it = { text: s, x: mid ? b[0] + b[2] / 2 : b[0] + pl, y: b[1] + pt + i * lh + (lh - size) / 2, size: size, color: color, align: mid ? 'center' : 'left',
        font: cs.fontFamily, weight: cs.fontWeight, ls: parseFloat(cs.letterSpacing) || 0 };
      for (var k in o) it[k] = o[k];
      return it;
    });
  };
  // 요소 둘레 틀 (pad 만큼 바깥, 굵기 w, 둥글기 r). w 가 0 이면 속을 채운다
  M.frame = function (el, color, pad, w, r, o) {
    var b = M.box(el), p = pad || 0, it = { rect: [b[0] - p, b[1] - p, b[2] + p * 2, b[3] + p * 2, r == null ? 12 : r], width: w == null ? 5 : w, color: color };
    for (var k in o) it[k] = o[k];
    return it;
  };
  M.$ = function (sel) { return [].slice.call(document.querySelectorAll(sel)); };
  M.shift = function (pts, dx, dy) { return pts.map(function (p) { return [p[0] + dx, p[1] + dy]; }); };
  M.form = function (items, opts) { if (window.Deck && Deck.setForm) Deck.setForm(items ? M.paint(items) : null, opts); };
})();
