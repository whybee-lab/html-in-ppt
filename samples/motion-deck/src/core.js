// 공용 엔진: 화면 맞춤, 클릭 단계, 글자·숫자 등장, 카메라, 배경 캔버스.
// 배경 그림은 테마마다 다른 scenes/*.js 가 Deck.scene = { frame(t, cam, pulse) } 로 그린다.
// 각 슬라이드는 이 스크립트 앞에서 window.FX = { hero, camera, steps, ... } 로 설정한다.
(function () {
  var W = 1920, H = 1080, cfg = window.FX || {};
  var hero = cfg.hero || { x: W / 2, y: H * .85, h: 600, colors: ['pink', 'lime', 'cyan'] };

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

  // ---- 시계
  var start = performance.now();
  function clock() { return Math.max(0, performance.now() - start) / 1000; }

  // ---- 클릭 단계: 클릭·→·스페이스 = 다음, 우클릭·← = 이전
  var els = [].slice.call(document.querySelectorAll('[data-step]'));
  var max = cfg.steps || Math.max.apply(null, [0].concat(els.map(function (e) { return +e.dataset.step; })));
  var Deck = window.Deck = { W: W, H: H, cfg: cfg, hero: hero, step: -1, pulseAt: -10, clock: clock };
  function go(n) {
    n = Math.max(0, Math.min(max, n));
    if (n > Deck.step) Deck.pulseAt = clock();
    Deck.step = n;
    document.body.dataset.now = n;
    els.forEach(function (e) {
      var on = +e.dataset.step <= n;
      e.classList.toggle('in', on);
      if (on) setTimeout(function () { [].forEach.call(e.querySelectorAll('[data-count]'), countUp); if (e.dataset.count) countUp(e); }, 300);
    });
    if (window.onStep) window.onStep(n);
  }
  addEventListener('click', function () { go(Deck.step + 1); });
  addEventListener('contextmenu', function (e) { e.preventDefault(); go(Deck.step - 1); });
  addEventListener('keydown', function (e) {
    if (['ArrowRight', 'ArrowDown', ' ', 'PageDown', 'Enter'].indexOf(e.key) >= 0) go(Deck.step + 1);
    if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].indexOf(e.key) >= 0) go(Deck.step - 1);
  });
  var q = /[?&]step=(\d+)/.exec(location.search);
  requestAnimationFrame(function () { go(q ? +q[1] : 0); });

  // ---- 배경 캔버스 두 겹: 2D(아래) + WebGL용(위)
  var cv = document.getElementById('fx');
  cv.width = W; cv.height = H;
  var bg = document.createElement('div'); bg.id = 'bg';
  cv.parentNode.insertBefore(bg, cv); bg.appendChild(cv);
  var gcv = document.createElement('canvas'); gcv.width = W; gcv.height = H; gcv.className = 'gl'; bg.appendChild(gcv);
  Deck.ctx = cv.getContext('2d'); Deck.glCanvas = gcv;

  // ---- 난수 (같은 seed 면 항상 같은 모양)
  Deck.rng = function (seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  Deck.gauss = function (R) { return (R() + R() + R() + R() - 2) / 2; };

  // ---- 모양 만들기: 배경 장면의 빛 점(나무 잎, 별, 꽃잎, 물결 …)이 화면 위 모양으로 날아가 모인다.
  // 슬라이드가 Deck.setForm(function (g) { g 에 1920×1080 좌표로 모양을 칠한다 }, { share: .85 }) 를 부르면
  // 장면은 칠해진 픽셀을 점마다 하나씩 목표로 받는다(색도 그 픽셀 색으로 물든다). null 이면 제자리로 돌아간다.
  var form = Deck.form = { ver: 0, draw: null, at: -10, share: .85 };
  Deck.setForm = function (draw, opts) {
    form.draw = draw; form.share = (opts && opts.share) || .85; form.ver++; form.at = clock() + ((opts && opts.delay) || 0);
  };
  var fcv = document.createElement('canvas'); fcv.width = W / 4; fcv.height = H / 4;
  var fg = fcv.getContext('2d', { willReadFrequently: true });
  // n 개 점의 목표 [x, y, 참여(0/1), r, g, b] (색은 0~1). 글꼴이 아직이면 null
  Deck.sampleForm = function (n) {
    if (form.draw && document.fonts && document.fonts.status !== 'loaded') return null;
    var out = new Float32Array(n * 6), R = Deck.rng(form.ver * 7919 + n), i;
    if (!form.draw) return out;
    fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, fcv.width, fcv.height); fg.setTransform(.25, 0, 0, .25, 0, 0);
    form.draw(fg);
    var img = fg.getImageData(0, 0, fcv.width, fcv.height).data, cells = [];
    for (i = 0; i < img.length; i += 4) if (img[i + 3] > 60) cells.push(i / 4);
    if (!cells.length) return out;
    for (i = 0; i < n; i++) {
      var c = cells[Math.floor(R() * cells.length)], o = i * 6, q = c * 4;
      out[o] = (c % fcv.width + R()) * 4; out[o + 1] = (Math.floor(c / fcv.width) + R()) * 4; out[o + 2] = R() < form.share ? 1 : 0;
      out[o + 3] = img[q] / 255; out[o + 4] = img[q + 1] / 255; out[o + 5] = img[q + 2] / 255;
    }
    return out;
  };
  // 장면 쪽 도우미: 이전 목표(from)와 새 목표(to)를 들고 있다가 점마다 조금씩 시차를 두고 옮긴다
  Deck.formTrack = function (n) {
    var tr = { ver: 0, from: new Float32Array(n * 6), to: new Float32Array(n * 6), a0: 0, a1: 0, t0: -10, changed: false };
    tr.update = function () {
      tr.changed = false;
      if (tr.ver === form.ver) return;
      var next = Deck.sampleForm(n); if (!next) return;
      tr.from = tr.to; tr.a0 = tr.a1; tr.to = next; tr.a1 = form.draw ? 1 : 0; tr.ver = form.ver; tr.t0 = form.at; tr.changed = true;
    };
    // 2D 장면용: i 번째 점의 [x, y, 모양 정도, r, g, b]
    tr.at = function (i, x, y, seed, t) {
      var k = Math.max(0, Math.min(1, (t - tr.t0 - (seed * 7.13 % 1) * .7) / 1.5)); k = k * k * (3 - 2 * k);
      var o = i * 6, w0 = tr.a0 * tr.from[o + 2], w1 = tr.a1 * tr.to[o + 2];
      var fx = x + (tr.from[o] - x) * w0, fy = y + (tr.from[o + 1] - y) * w0, tx = x + (tr.to[o] - x) * w1, ty = y + (tr.to[o + 1] - y) * w1;
      var a = (seed * 3.7 % 1) * 6.2832, arc = Math.sin(k * Math.PI) * 140 * (w0 + w1 > 0 ? 1 : 0), amt = w0 + (w1 - w0) * k;
      return [fx + (tx - fx) * k + Math.cos(a) * arc + Math.sin(t * 1.3 + seed * 9) * 2 * amt, fy + (ty - fy) * k + Math.sin(a) * arc + Math.cos(t * 1.1 + seed * 7) * 2 * amt, amt,
        tr.to[o + 3], tr.to[o + 4], tr.to[o + 5]];
    };
    return tr;
  };
  // WebGL 장면용: 정점 셰이더에 붙일 함수들. formPos(원래 화면 위치, 씨앗, 참여 여부, 시간)
  Deck.FORM_GLSL = [
    'attribute vec3 aT0, aT1, aC0, aC1; uniform float uFt, uA0, uTo;',
    'float formK(float sd){ float k = clamp((uFt - fract(sd * 7.13) * .7) / 1.5, 0., 1.); return k * k * (3. - 2. * k); }',
    'float formAmt(float sd, float el){ return mix(uA0 * aT0.z, uTo * aT1.z, formK(sd)) * el; }',
    'vec2 formPos(vec2 nat, float sd, float el, float t){',
    '  float k = formK(sd), w0 = uA0 * aT0.z * el, w1 = uTo * aT1.z * el;',
    '  vec2 p = mix(mix(nat, aT0.xy, w0), mix(nat, aT1.xy, w1), k);',
    '  float a = fract(sd * 3.7) * 6.2832; p += vec2(cos(a), sin(a)) * sin(k * 3.1416) * 140. * step(.001, w0 + w1);',
    '  return p + vec2(sin(t * 1.3 + sd * 9.), cos(t * 1.1 + sd * 7.)) * 2. * mix(w0, w1, k);',
    '}',
    'vec3 formCol(vec3 nat, float sd, float el){ float k = formK(sd); return mix(mix(nat, aC0, uA0 * aT0.z * el), mix(nat, aC1, uTo * aT1.z * el), k); }'
  ].join('\n');
  // gl 프로그램에 목표 버퍼를 붙이고, 매 프레임 sync() 로 갱신·유니폼 설정
  Deck.formGL = function (gl, prog, n) {
    var tr = Deck.formTrack(n), buf = gl.createBuffer(), data = new Float32Array(n * 12), loc = {};
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    [['aT0', 0], ['aC0', 3], ['aT1', 6], ['aC1', 9]].forEach(function (a) {
      var l = gl.getAttribLocation(prog, a[0]); if (l < 0) return;
      gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 48, a[1] * 4);
    });
    ['uFt', 'uA0', 'uTo'].forEach(function (u) { loc[u] = gl.getUniformLocation(prog, u); });
    return function sync(t) {
      tr.update();
      if (tr.changed) {
        for (var i = 0; i < n; i++) {
          var o = i * 12, f = i * 6;
          data[o] = tr.from[f]; data[o + 1] = tr.from[f + 1]; data[o + 2] = tr.from[f + 2]; data[o + 3] = tr.from[f + 3]; data[o + 4] = tr.from[f + 4]; data[o + 5] = tr.from[f + 5];
          data[o + 6] = tr.to[f]; data[o + 7] = tr.to[f + 1]; data[o + 8] = tr.to[f + 2]; data[o + 9] = tr.to[f + 3]; data[o + 10] = tr.to[f + 4]; data[o + 11] = tr.to[f + 5];
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
      }
      gl.uniform1f(loc.uFt, t - tr.t0); gl.uniform1f(loc.uA0, tr.a0); gl.uniform1f(loc.uTo, tr.a1);
    };
  };

  // ---- 카메라: 단계마다 FX.camera[step] = {x, y, scale, focus, rot(회전), tilt(기울기)} 로 천천히 옮겨 간다
  var cam = Deck.cam = { x: hero.x, y: hero.y, scale: hero.scale || 1, focus: 0, rot: 0, tilt: 0 };
  function frame() {
    var t = clock(), list = cfg.camera || [], tg = list[Math.max(0, Deck.step)] || list[0] || {}, e = .035;
    cam.x += ((tg.x == null ? hero.x : tg.x) - cam.x) * e;
    cam.y += ((tg.y == null ? hero.y : tg.y) - cam.y) * e;
    cam.scale += ((tg.scale == null ? (hero.scale || 1) : tg.scale) - cam.scale) * e;
    cam.focus += ((tg.focus == null ? 0 : tg.focus) - cam.focus) * e;
    cam.rot += ((tg.rot || 0) - cam.rot) * e * .8;
    cam.tilt += ((tg.tilt || 0) - cam.tilt) * e * .8;
    var pulse = Math.max(0, 1 - (t - Deck.pulseAt) / 1.2);
    if (Deck.scene) Deck.scene.frame(t, cam, pulse);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
