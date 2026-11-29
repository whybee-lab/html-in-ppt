<!-- include:scenes/_points.js -->
// 은하 장면: 기울어진 원반 위로 빛 점 수천 개가 나선팔을 이루며 돈다(안쪽이 더 빨리).
// 처음엔 가운데에서 바깥으로 팔이 풀려 나오고, 클릭하면 빛의 고리가 원반을 따라 퍼진다.
(function () {
  Deck.formStyle = 2; // 모이는 궤적: 소용돌이 (core.js Deck.formPath)
  var W = Deck.W, H = Deck.H, ctx = Deck.ctx, hero = Deck.hero, rng = Deck.rng, gauss = Deck.gauss, i;
  var bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  var cols = (hero.colors || ['pink', 'lime', 'cyan']).map(Deck.rgb), gold = Deck.rgb('yellow'), white = [255, 246, 232];
  var R = rng(hero.seed || 5), R0 = rng(77), h = hero.h, TILT = hero.tilt || .5;
  var stars = []; for (i = 0; i < 300; i++) stars.push({ x: R0() * W, y: R0() * H, r: R0() * 1.6 + .2, p: R0() * 6 });

  // 점: aP(반지름, 각도, 높이 | 먼지는 x,y,z) aC(색) aM(나타나는 때, 크기, 밝기, 위상) aK(0 팔, 1 중심, 2 먼지)
  var data = [], arms = cols.length, n = Math.round((hero.leaves || 110) * 55);
  function push(p, c, m, k) { data.push(p[0], p[1], p[2], c[0], c[1], c[2], m[0], m[1], m[2], m[3], k); }
  for (i = 0; i < n; i++) {
    var arm = i % arms, u = Math.pow(R(), 1.25), r = h * (.06 + .84 * u);
    var a = arm / arms * Math.PI * 2 + u * 4.4 + gauss(R) * (.18 + .3 * (1 - u));
    var spark = R() < .015, c = spark ? white : (u < .18 || R() < .12 ? gold : cols[arm]);
    push([r, a, gauss(R) * h * .03 * (1.3 - u)], c, [u * 2.2 + R() * .4, spark ? 7 + R() * 6 : 2 + R() * 3.4, spark ? 1 : .18 + R() * .35, R() * 6.28], 0);
  }
  for (i = 0; i < 900; i++) {
    var rr = Math.abs(gauss(R)) * h * .14;
    push([rr, R() * 6.28, gauss(R) * h * .05], R() < .5 ? white : gold, [0, 2 + R() * 3, .25 + R() * .3, R() * 6.28], 1);
  }
  for (i = 0; i < 260; i++) {
    var dz = (R() < .3 ? -h * 1.2 : 0) + gauss(R) * h;
    push([gauss(R) * h * 1.6, gauss(R) * h * .6, dz], R() < .6 ? gold : cols[i % arms], [0, 2 + R() * 4, .25 + R() * .4, R() * 6.28], 2);
  }

  var vs = [
    'attribute vec3 aP; attribute vec3 aC; attribute vec4 aM; attribute float aK;',
    'uniform float uT, uG, uScale, uH, uFocus, uPulse, uWave, uTilt, uSpin, uRot; uniform vec2 uO;',
    'varying vec3 vC; varying float vA; varying float vBlur;',
    'void main(){',
    '  float k = clamp((uG - aM.x) / 1.8, 0., 1.); k = 1. - pow(1. - k, 3.);',
    '  vec3 p; float r = aP.x;',
    '  if (aK > 1.5) { p = aP + vec3(sin(uT * .2 + aM.w) * 30., cos(uT * .17 + aM.w) * 20., 0.); k = 1.; r = 9999.; }',
    '  else { float ang = aP.y + uRot + uT * uSpin * 300. / (r + 150.) - (1. - k) * 2.5;',
    '         float rr = r * mix(.1, 1., k); p = vec3(cos(ang) * rr, aP.z, sin(ang) * rr); if (aK > .5) k = 1.; }',
    '  float ct = cos(uTilt), st = sin(uTilt);',
    '  float y = p.y * ct - p.z * st, z = p.y * st + p.z * ct;',
    '  float persp = 2200. / (2200. + z) * uScale;',
    '  vec2 sc = vec2(uO.x + p.x * persp, uO.y - y * persp);',
    // 별빛이 슬라이드가 정한 모양(차트·숫자)으로 날아가 모인다 (먼지는 제자리)
    '  float el = step(aK, 1.5), fa = formAmt(aM.w, el);',
    '  sc = formPos(sc, aM.w, el, uT);',
    '  gl_Position = vec4(sc.x / 960. - 1., 1. - sc.y / 540., 0., 1.);',
    '  float blur = clamp(abs(z - uFocus) / 520., 0., 1.6) * (1. - fa);',
    '  float lit = max(0., 1. - abs(r - uWave) / 90.) * uPulse;',
    '  float tw = .7 + .3 * sin(uT * 2. + aM.w * 3.);',
    '  gl_PointSize = mix(aM.y * persp * (1. + blur * 3.) * (1. + lit * .8), 2.6 + aM.y * .5, fa);',
    '  vA = mix(aM.z * k * tw / (1. + blur * blur * 5.) * (1. + lit * 2.), (.35 + aM.z) * tw, fa);',
    '  vBlur = blur; vC = formCol(aC / 255., aM.w, el);',
    '}'].join('\n');
  var pts = Deck.glPoints(vs, [['aP', 3], ['aC', 3], ['aM', 4], ['aK', 1]], data);

  function frame(t, cam, pulse) {
    var cx = cam.x, cy = cam.y - h * .55 * cam.scale, wave = (t - Deck.pulseAt) * h * .9;
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#fff3e6';
    stars.forEach(function (s) { ctx.globalAlpha = .12 + .4 * (.5 + .5 * Math.sin(t * 1.2 + s.p)); ctx.fillRect(s.x, s.y, s.r, s.r); });
    ctx.globalAlpha = 1;
    // 은하 중심의 빛무리와 원반 전체의 옅은 빛
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, h * .5 * cam.scale);
    g.addColorStop(0, 'rgba(' + gold + ',.42)'); g.addColorStop(.3, 'rgba(' + gold + ',.1)'); g.addColorStop(1, 'rgba(' + gold + ',0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(cx, cy); var tl = Math.max(.08, TILT + cam.tilt); ctx.scale(1, Math.sin(tl));
    var g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, h * cam.scale);
    g2.addColorStop(0, 'rgba(' + cols[0] + ',.12)'); g2.addColorStop(.6, 'rgba(' + cols[cols.length - 1] + ',.05)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(0, 0, h * cam.scale, 0, 7); ctx.fill();
    // 클릭할 때 원반을 따라 퍼지는 빛의 고리
    if (pulse > 0) {
      ctx.strokeStyle = 'rgba(' + white + ',' + pulse * .55 + ')'; ctx.lineWidth = 3 / Math.sin(tl);
      ctx.beginPath(); ctx.arc(0, 0, Math.max(1, wave * cam.scale), 0, 7); ctx.stroke();
    }
    ctx.restore();
    if (pts) pts.draw({ uT: t, uG: hero.grow === false ? 99 : t * (hero.speed || 1), uScale: cam.scale, uH: h, uFocus: cam.focus, uPulse: pulse,
      uWave: wave, uTilt: TILT + cam.tilt, uRot: cam.rot, uSpin: hero.spin == null ? .06 : hero.spin, uO: [cx, cy] });
  }
  Deck.scene = { frame: frame };
})();
