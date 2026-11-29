// 레이아웃 보정 (모든 슬라이드 공용). 어떤 글을 넣어도 모양이 무너지지 않게 불러온 뒤 한 번 맞춘다.
// 1) 자간 하한: 글자가 작을수록 덜 좁게. 큰 제목만 좁게 남긴다.
// 2) 같은 줄에 나란히 놓인 패널은 높이를 맞춘다. 막대 차트처럼 높이가 뜻인 것은 data-free 로 뺀다.
// 3) 패널 안 글이 넘치면 그 패널의 글자를 조금씩 줄인다 (최대 20%). data-fit="2" 는 그 줄 수 안에 들게 줄인다.
(function () {
  var stage = document.querySelector('.stage');
  if (!stage) return;
  function floor(px) { return px >= 120 ? -0.04 : px >= 64 ? -0.035 : px >= 34 ? -0.03 : -0.02; }
  function own(el) {
    for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.textContent.trim()) return true;
    return false;
  }
  function panel(el) {
    var cs = getComputedStyle(el);
    if (cs.display.indexOf('inline') === 0 || cs.position === 'absolute' || cs.position === 'fixed') return false;
    return cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none' || parseFloat(cs.borderTopWidth) > 0 || cs.boxShadow !== 'none';
  }
  // 넘침: 흐름 안 자식(절대 위치 장식은 빼고)이 아래·오른쪽 테두리를 넘는지로 본다
  function over(el) {
    if (!el.children.length) return getComputedStyle(el).overflow !== 'visible' && (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2);
    var r = el.getBoundingClientRect(), k = r.width / el.offsetWidth || 1;
    return [].some.call(el.children, function (c) {
      var p = getComputedStyle(c).position;
      if (p === 'absolute' || p === 'fixed') return false;
      var q = c.getBoundingClientRect();
      return q.bottom > r.bottom + 2 * k || q.right > r.right + 2 * k;
    });
  }
  function shrink(el, k) {
    [el].concat([].slice.call(el.querySelectorAll('*'))).forEach(function (e) {
      if (!e._fs) e._fs = parseFloat(getComputedStyle(e).fontSize);
      e.style.fontSize = (e._fs * k).toFixed(1) + 'px';
    });
  }
  // 1) 자간 하한. 나중에 스크립트가 넣는 글자(카운터·스티커 등)도 맞추도록 바뀔 때마다 다시 본다
  function spacing(list) {
    list.forEach(function (el) {
      if (!own(el)) return;
      var cs = getComputedStyle(el), fs = parseFloat(cs.fontSize);
      var ls = cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing) / fs;
      if (ls < floor(fs) - 0.001) el.style.letterSpacing = floor(fs) + 'em';
    });
  }
  function run() {
    document.body.classList.add('measuring');
    var all = [].slice.call(stage.querySelectorAll('*'));
    spacing(all);
    // 3) 넘침: 줄 수 제한(data-fit) → 패널 넘침
    [].forEach.call(stage.querySelectorAll('[data-fit]'), function (el) {
      var n = +el.dataset.fit || 2, lh = parseFloat(getComputedStyle(el).lineHeight) || parseFloat(getComputedStyle(el).fontSize) * 1.2;
      for (var k = 1; k > 0.6 && el.offsetHeight > n * lh * k + 4; k -= 0.04) shrink(el, k - 0.04);
    });
    all.forEach(function (el) {
      if (!panel(el) || el.closest('[data-free]')) return;
      for (var k = 1; k >= 0.8 && over(el); k -= 0.04) shrink(el, k - 0.04);
    });
    // 2) 같은 줄 패널 높이 맞춤
    var seen = new Set();
    all.forEach(function (el) {
      var p = el.parentElement;
      if (!p || seen.has(p) || p.closest('[data-free]')) return;
      seen.add(p);
      var rows = {};
      [].forEach.call(p.children, function (c) {
        if (c.offsetWidth < 120 || c.offsetHeight < 60 || !panel(c) || c.hasAttribute('data-free')) return;
        var cs = getComputedStyle(c), span = /span [2-9]/.test(cs.gridRowStart + cs.gridRowEnd) || /\d+ \/ \d+/.test(cs.gridRow) && (function (a) { return a[1] - a[0] > 1; })(cs.gridRow.split(' / ').map(Number));
        if (span) return; // 여러 줄을 차지하는 벤토 칸은 빼고 맞춘다
        var key = Math.round(c.offsetTop / 8);
        (rows[key] = rows[key] || []).push(c);
      });
      Object.keys(rows).forEach(function (key) {
        var r = rows[key];
        if (r.length < 2) return;
        var h = Math.max.apply(null, r.map(function (c) { return c.offsetHeight; }));
        r.forEach(function (c) { if (c.offsetHeight < h - 2) c.style.minHeight = h + 'px'; });
      });
    });
    document.body.classList.remove('measuring');
  }
  var css = document.createElement('style');
  css.textContent = 'body.measuring [data-step], body.measuring .ch { transform: none !important; transition: none !important; }';
  document.head.appendChild(css);
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
    run();
    var t;
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(function () { spacing([].slice.call(stage.querySelectorAll('*'))); }, 120);
    }).observe(stage, { childList: true, subtree: true });
  });
})();
