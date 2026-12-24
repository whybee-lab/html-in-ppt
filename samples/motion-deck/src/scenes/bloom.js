<!-- include:scenes/_points.js -->
// 빛꽃 장면: 빛 점으로 된 꽃 한 송이. 꽃잎 네 겹이 봉오리에서 천천히 벌어지고(모핑), 꽃가루가 떠오른다.
// 클릭하면 꽃 가운데서 빛이 번지고 꽃잎이 한 번 더 숨 쉬듯 열린다.
(function () {
  Deck.formStyle = 7; // 모이는 궤적: 피어남 (core.js Deck.formPath)
  var W = Deck.W, H = Deck.H, ctx = Deck.ctx, hero = Deck.hero, rng = Deck.rng, gauss = Deck.gauss, i, j;
  var bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  var cols = (hero.colors || ['pink', 'lime', 'cyan']).map(Deck.rgb), gold = Deck.rgb('yellow'), white = [255, 244, 240];
  var R = rng(hero.seed || 5), R0 = rng(55), h = hero.h, STEM = h * .42;
  var stars = []; for (i = 0; i < 200; i++) stars.push({ x: R0() * W, y: R0() * H, r: R0() * 1.4 + .2, p: R0() * 6 });

  // 꽃잎 점: aP(꽃잎 방향 θ, 길이 위치 u, 폭 위치 v) aL(겹, 피는 때, 다 핀 각도, 끝 말림) aC aM(크기, 밝기, 위상, 종류)
  var data = [], layers = 4, per = Math.max(6, Math.round((hero.leaves || 110) * 3.2));
  function push(p, l, c, m) { data.push(p[0], p[1], p[2], l[0], l[1], l[2], l[3], c[0], c[1], c[2], m[0], m[1], m[2], m[3]); }
  for (var L = 0; L < layers; L++) {
    var np = 5 + L, off = L * .5, open = .35 + L * .33, curl = .15 + L * .22, col = cols[(layers - 1 - L) % cols.length];
    for (j = 0; j < np; j++) {
      var th = off + j / np * Math.PI * 2 + gauss(R) * .06;
      for (i = 0; i < per; i++) {
        var edge = R() < .45, u = edge ? R() : Math.sqrt(R()), v = edge ? (R() < .5 ? -1 : 1) : (R() * 2 - 1);
        var c = R() < .08 ? white : (u < .2 ? gold : col);
        push([th, u, v], [L, L * .5, open, curl], c, [edge ? 2.2 + R() * 2 : 1.6 + R() * 2.6, edge ? .4 + R() * .3 : .14 + R() * .22, R() * 6.28, 0]);
      }
    }
  }
  for (i = 0; i < 700; i++) push([R() * 6.28, Math.abs(gauss(R)), R() * 6.28], [0, 0, 0, 0], R() < .6 ? gold : white, [2 + R() * 3, .3 + R() * .4, R() * 6.28, 1]);
  for (i = 0; i < 320; i++) push([gauss(R) * h * .9, R() * h * 1.3, gauss(R) * h * .7 - (R() < .25 ? h * .8 : 0)], [0, 0, 0, 0],
    R() < .5 ? gold : cols[i % cols.length], [2 + R() * 4, .3 + R() * .45, R() * 6.28, 2]);

  var vs = [
    'attribute vec3 aP; attribute vec4 aL; attribute vec3 aC; attribute vec4 aM;',
    'uniform float uT, uG, uRot, uScale, uH, uFocus, uPulse, uStem, uTilt; uniform vec2 uO;',
    'varying vec3 vC; varying float vA; varying float vBlur;',
    'void main(){',
    '  vec3 p; float k = 1.;',
    '  if (aM.w > 1.5) { p = aP; p.y = mod(aP.y + uT * (14. + aM.x * 5.), uH * 1.3); p.x += sin(uT * .5 + aM.z) * 26.; }',
    '  else if (aM.w > .5) { float r = aP.y * uH * .05; p = vec3(cos(aP.x) * sin(aP.z) * r, uStem + uH * .05 + cos(aP.z) * r * .6, sin(aP.x) * sin(aP.z) * r); }',
    '  else {',
    '    float o = clamp((uG - aL.y) / 3., 0., 1.); o = 1. - pow(1. - o, 3.);',
    '    float breathe = sin(uT * .6 + aL.x) * .04 + uPulse * .12;',
    '    float phi = mix(.08, aL.z, o) + breathe, u = aP.y;',
    '    float len = uH * (.24 + aL.x * .06), wid = uH * (.12 + aL.x * .02) * mix(.45, 1., o);',
    '    float pu = phi + aL.w * o * u * u;',
    '    float rad = sin(pu) * len * u, hgt = cos(pu) * len * u;',
    '    float w = pow(sin(u * 3.1416), .8) * wid * aP.z;',
    '    float c = cos(aP.x), s = sin(aP.x);',
    '    p = vec3(c * rad - s * w, uStem + hgt + abs(aP.z) * wid * .25 * o, s * rad + c * w);',
    '    k = clamp((uG - aL.y) / 1.2, 0., 1.);',
    '  }',
    '  float cr = cos(uRot), sr = sin(uRot);',
    '  float x = p.x * cr - p.z * sr, z = p.x * sr + p.z * cr;',
    // 카메라 기울기: 꽃 머리를 중심으로 앞뒤로 숙인다
    '  float ct = cos(uTilt), st = sin(uTilt), yy = p.y - uStem; p.y = uStem + yy * ct - z * st; z = yy * st + z * ct;',
    '  float persp = 2200. / (2200. + z) * uScale;',
    '  vec2 sc = vec2(uO.x + x * persp, uO.y - p.y * persp);',
    // 꽃잎·꽃가루가 슬라이드가 정한 모양으로 흩날려 모인다 (떠오르는 꽃가루는 제자리)
    '  float el = step(aM.w, 1.5), fa = formAmt(aM.z, el);',
    '  sc = formPos(sc, aM.z, el, uT);',
    '  gl_Position = vec4(sc.x / 960. - 1., 1. - sc.y / 540., 0., 1.);',
    '  float blur = clamp(abs(z - uFocus) / 520., 0., 1.6) * (1. - fa);',
    '  float tw = .65 + .35 * sin(uT * 2.2 + aM.z * 3.);',
    '  gl_PointSize = mix(aM.x * persp * (1. + blur * 3.), 2.4 + aM.x * .4, fa);',
    '  vA = mix(aM.y * k * tw / (1. + blur * blur * 5.) * (1. + uPulse * .7), (.3 + aM.y) * tw, fa);',
    '  if (aM.w > 1.5) vA *= sin(clamp(p.y / (uH * 1.3), 0., 1.) * 3.1416);',
    '  vBlur = blur; vC = formCol(aC / 255., aM.z, el);',
    '}'].join('\n');
  var pts = Deck.glPoints(vs, [['aP', 3], ['aL', 4], ['aC', 3], ['aM', 4]], data);

  function frame(t, cam, pulse) {
    var s = cam.scale, bx = cam.x, by = cam.y, g = hero.grow === false ? 99 : t * (hero.speed || 1);
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#ffe9ef';
    stars.forEach(function (st) { ctx.globalAlpha = .1 + .35 * (.5 + .5 * Math.sin(t * 1.1 + st.p)); ctx.fillRect(st.x, st.y, st.r, st.r); });
    ctx.globalAlpha = 1;
    // 꽃 뒤의 따뜻한 빛
    var hy = by - (STEM + h * .1) * s, gr = ctx.createRadialGradient(bx, hy, 0, bx, hy, h * .9 * s);
    gr.addColorStop(0, 'rgba(' + cols[0] + ',' + (.22 + pulse * .25) + ')'); gr.addColorStop(.5, 'rgba(' + cols[0] + ',.05)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    // 줄기: 아래에서 위로 자라는 빛의 선과 잎 두 장
    var sg = Math.min(1, g / 1.2), sway = Math.sin(t * .7) * 12 * s;
    ctx.strokeStyle = 'rgba(' + gold + ',.55)'; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(' + gold + ',.8)'; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx + 40 * s, by - STEM * .5 * s, bx + sway * sg, by - STEM * s * sg); ctx.stroke();
    [[-1, .35], [1, .55]].forEach(function (lf) {
      var ly = by - STEM * lf[1] * s, lx = bx + 22 * s * lf[1], k = Math.min(1, Math.max(0, g - .6 - lf[1]));
      if (k <= 0) return;
      ctx.save(); ctx.translate(lx, ly); ctx.scale(lf[0] * k, k); ctx.rotate(-.55 + Math.sin(t * .8 + lf[1] * 5) * .06);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(60 * s, -34 * s, 120 * s, 0); ctx.quadraticCurveTo(60 * s, 34 * s, 0, 0);
      ctx.fillStyle = 'rgba(' + cols[cols.length - 1] + ',.12)'; ctx.fill(); ctx.stroke(); ctx.restore();
    });
    ctx.shadowBlur = 0;
    // 바닥에 비친 빛 고리 (클릭하면 퍼진다)
    var pt = t - Deck.pulseAt;
    ctx.lineWidth = 2;
    for (i = 0; i < 4; i++) {
      var u = ((i / 4) + t * .04) % 1, r = u * h * .9 * s;
      ctx.strokeStyle = 'rgba(' + cols[0] + ',' + Math.pow(1 - u, 2) * .3 + ')';
      ctx.beginPath(); ctx.ellipse(bx, by, r, r * .14, 0, 0, 7); ctx.stroke();
    }
    if (pt >= 0 && pt < 2.4) {
      var q = pt / 2.4, rr = (1 - Math.pow(1 - q, 2)) * h * 1.2 * s;
      ctx.strokeStyle = 'rgba(' + white + ',' + (1 - q) * .7 + ')';
      ctx.beginPath(); ctx.ellipse(bx, by, rr, rr * .14, 0, 0, 7); ctx.stroke();
    }
    if (pts) pts.draw({ uT: t, uG: g, uTilt: cam.tilt, uRot: (hero.rot || 0) + cam.rot + t * (hero.spin == null ? .06 : hero.spin), uScale: s, uH: h, uFocus: cam.focus,
      uPulse: pulse, uStem: STEM, uO: [bx + sway, by] });
  }
  Deck.scene = { frame: frame };
})();
