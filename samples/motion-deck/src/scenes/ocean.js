<!-- include:scenes/_points.js -->
// 입자 바다 장면: 지평선까지 펼쳐진 빛 점의 바다가 겹친 물결로 출렁이고, 수평선 위로 달빛이 번진다.
// 클릭하면 주인공 위치에서 동그란 파문이 퍼져 나가고, 물 위로 빛 알갱이가 떠오른다.
(function () {
  Deck.formStyle = 5; // 모이는 궤적: 밀물 (core.js Deck.formPath)
  var W = Deck.W, H = Deck.H, ctx = Deck.ctx, hero = Deck.hero, cfg = Deck.cfg, rng = Deck.rng, gauss = Deck.gauss, i, j;
  var bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  var deep = Deck.rgb('cyan'), crest = Deck.rgb('lime'), warm = Deck.rgb('pink');
  var R = rng(hero.seed || 5), R0 = rng(66), F = 900, Z0 = 1500;
  var stars = []; for (i = 0; i < 220; i++) stars.push({ x: R0() * W, y: R0() * H * .45, r: R0() * 1.4 + .2, p: R0() * 6 });

  // 물 점: aP(가로 비율 u, 깊이 z, 0) aM(크기, 밝기, 위상, 종류) / 떠오르는 빛: aP(x, 높이, z)
  var data = [], NX = 170, NZ = 86;
  for (j = 0; j < NZ; j++) {
    var z = 260 * Math.pow(1.046, j);
    for (i = 0; i < NX; i++) data.push((i + (j % 2) * .5) / NX * 2 - 1, z, 0, 2 + R() * 1.6, .5 + R() * .35, R() * 6.28, 0);
  }
  for (i = 0; i < 260; i++) data.push(gauss(R) * 1200, R() * 600, 400 + R() * 2600, 3 + R() * 5, .4 + R() * .5, R() * 6.28, 1);

  var vs = [
    'attribute vec3 aP; attribute vec4 aM;',
    'uniform float uT, uG, uScale, uFocus, uPulse, uPT, uHor, uCamH, uF, uMx; uniform vec2 uO, uRip; uniform vec3 cDeep, cCrest, cWarm;',
    'varying vec3 vC; varying float vA; varying float vBlur;',
    'void main(){',
    '  float x, y, z = aP.y; vec3 col;',
    '  float amp = clamp(uG / 2.5, 0., 1.);',
    '  if (aM.w < .5) {',
    '    x = aP.x * z * 1.25;',
    '    y = (sin(x * .004 + uT * .8 + z * .002) * 50. + sin(z * .006 - uT * 1.1 + x * .001) * 40. + sin((x + z) * .0022 + uT * .5) * 80.) * amp;',
    '    float d = length(vec2(x - uRip.x, (z - uRip.y) * 1.)), rr = uPT * 700.;',
    '    float rip = exp(-pow((d - rr) / 90., 2.)) * 70. * max(0., 1. - uPT / 3.);',
    '    y += rip;',
    '    float glint = exp(-pow((x / z * uF * uScale + uO.x - uMx) / 170., 2.)) * smoothstep(-20., 60., y);',
    '    float hgt = clamp(y / 170. + .5, 0., 1.);',
    '    col = mix(cDeep, cCrest, hgt * hgt) + cWarm * rip / 140. + vec3(230., 255., 250.) * glint * .6;',
    '  } else {',
    '    x = aP.x + sin(uT * .4 + aM.z) * 30.; y = mod(aP.y + uT * (20. + aM.x * 6.), 700.); z = aP.z;',
    '    col = mix(cCrest, cWarm, step(.6, fract(aM.z)));',
    '  }',
    '  float persp = uF * uScale / z;',
    '  vec2 sc = vec2(uO.x + x * persp, uHor + (uCamH - y) * persp);',
    // 물결 점이 솟아올라 슬라이드가 정한 모양을 이룬다 (가까운 물결만, 빛 알갱이는 제자리)
    '  float el = (1. - step(.5, aM.w)) * step(z, 4500.), fa = formAmt(aM.z, el);',
    '  sc = formPos(sc, aM.z, el, uT);',
    '  col = formCol(col / 255., aM.z, el) * 255.;',
    '  gl_Position = vec4(sc.x / 960. - 1., 1. - sc.y / 540., 0., 1.);',
    '  float blur = clamp(abs(z - uFocus) / 1400., 0., 1.6) * (1. - fa);',
    '  if (aM.w < .5) blur = min(blur, .9);',
    '  float fog = clamp(1. - (z - 300.) / 14000., 0., 1.);',
    '  gl_PointSize = aM.x * clamp(persp * 2.6, .7, 6.) * (1. + blur * 2.5);',
    '  vA = aM.y * fog * (.55 + .45 * sin(uT * 1.5 + aM.z * 4.)) / (1. + blur * blur * 3.) * (1. + uPulse * .5);',
    '  if (aM.w > .5) vA *= sin(clamp(y / 700., 0., 1.) * 3.1416) * min(1., uG / 2.);',
    '  gl_PointSize = mix(gl_PointSize, 3.4, fa); vA = mix(vA, .8, fa);',
    '  vBlur = blur; vC = col / 255.;',
    '}'].join('\n');
  var pts = Deck.glPoints(vs, [['aP', 3], ['aM', 4]], data);

  function frame(t, cam, pulse) {
    var hor = H * (cfg.horizon || .5) - 60 - (cam.y - hero.y) * .4 - (cam.scale - 1) * 120;
    var mx = hero.x + (cam.x - hero.x) * -.3, my = hor - 150 - hero.h * .08;
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    var sky = ctx.createLinearGradient(0, 0, 0, hor + 40);
    sky.addColorStop(0, 'rgba(0,0,0,0)'); sky.addColorStop(1, 'rgba(' + deep + ',.16)');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, hor + 40);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#e6fbff';
    stars.forEach(function (s) { if (s.y > hor) return; ctx.globalAlpha = .12 + .35 * (.5 + .5 * Math.sin(t * 1.2 + s.p)); ctx.fillRect(s.x, s.y, s.r, s.r); });
    ctx.globalAlpha = 1;
    // 달과 그 빛, 물 위로 길게 비친 달빛 길
    var g = ctx.createRadialGradient(mx, my, 0, mx, my, 420 * cam.scale);
    g.addColorStop(0, 'rgba(' + crest + ',' + (.35 + pulse * .2) + ')'); g.addColorStop(.12, 'rgba(' + crest + ',.12)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(240,255,252,.85)'; ctx.beginPath(); ctx.arc(mx, my, 34 * cam.scale, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(mx, hor + 160); ctx.scale(1, 3.2);
    var road = ctx.createRadialGradient(0, 0, 0, 0, 0, 160);
    road.addColorStop(0, 'rgba(' + crest + ',.16)'); road.addColorStop(1, 'rgba(' + crest + ',0)');
    ctx.fillStyle = road; ctx.fillRect(-160, -160, 320, 320); ctx.restore();
    var hz = ctx.createLinearGradient(0, hor - 30, 0, hor + 30);
    hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(.5, 'rgba(' + deep + ',.18)'); hz.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hz; ctx.fillRect(0, hor - 30, W, 60);
    var gr = hero.grow === false ? 99 : t * (hero.speed || 1);
    if (pts) pts.draw({ uT: t, uG: gr, uScale: cam.scale, uFocus: Z0 + cam.focus * 3, uPulse: pulse, uPT: t - Deck.pulseAt, uHor: hor, uCamH: 320 + cam.tilt * 600, uF: F,
      uO: [W / 2 + (cam.x - hero.x) * -.3 + cam.rot * 600, 0], uMx: mx, uRip: [(hero.x - W / 2) * Z0 / F, Z0], cDeep: deep, cCrest: crest, cWarm: warm });
  }
  Deck.scene = { frame: frame };
})();
