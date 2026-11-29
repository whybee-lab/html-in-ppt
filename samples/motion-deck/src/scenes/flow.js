// 흐르는 물결 장면: WebGL로 번지는 그라데이션 바탕 + 위에 겹친 선 다발 리본이 물결친다
(function () {
  Deck.formStyle = 3; // 모이는 궤적: 물결 (core.js Deck.formPath)
  var W = Deck.W, H = Deck.H, ctx = Deck.ctx, hero = Deck.hero, gcv = Deck.glCanvas, i;
  var css = getComputedStyle(document.documentElement);
  function rgb(name) { var c = document.createElement('canvas').getContext('2d'); c.fillStyle = css.getPropertyValue('--' + name).trim(); var h = c.fillStyle; return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  var cols = (hero.colors || ['pink', 'lime', 'cyan']).map(rgb), bgc = rgb('bg');
  while (cols.length < 3) cols.push(cols[0]);

  // 선 다발은 2D 캔버스에 그리고, 그라데이션(WebGL) 위로 올린다
  ctx.canvas.style.zIndex = 1;

  var gl = gcv.getContext('webgl', { antialias: false }), U = {};
  if (gl) {
    var vs = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';
    var fs = [
      'precision mediump float;',
      'uniform vec2 uC; uniform float uT, uP, uS; uniform vec3 c1, c2, c3, bg;',
      'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
      'float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);',
      '  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }',
      'float fbm(vec2 p){ float v = 0., a = .5; for (int k = 0; k < 5; k++) { v += a * n(p); p *= 2.02; a *= .5; } return v; }',
      'void main(){',
      '  vec2 uv = vec2(gl_FragCoord.x / 1920., 1. - gl_FragCoord.y / 1080.);',
      '  vec2 p = (uv - uC) * vec2(1.78, 1.) / uS;',
      '  float t = uT * .06;',
      '  float a = fbm(p * 1.4 + vec2(t, -t * .7));',
      '  float b = fbm(p * 1.8 + a * 1.6 + vec2(-t * .8, t * .5));',
      '  float c = fbm(p * 2.2 - b * 1.2 + t * .6);',
      '  float near = smoothstep(1.35, .05, length(p * vec2(.8, 1.1)));',
      '  vec3 col = bg;',
      '  col = mix(col, c1, smoothstep(.42, .85, b) * .9 * near);',
      '  col = mix(col, c3, smoothstep(.45, .9, c) * .8 * near);',
      '  col = mix(col, c2, smoothstep(.55, .95, a) * .55 * near);',
      '  col += (b - .5) * .06 + uP * .08 * near;',
      '  col *= 1. - .35 * length(uv - .5);',
      '  col += (h(gl_FragCoord.xy + uT) - .5) * .025;',
      '  gl_FragColor = vec4(col, 1.);',
      '}'].join('\n');
    var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    var prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['uC', 'uT', 'uP', 'uS', 'c1', 'c2', 'c3', 'bg'].forEach(function (u) { U[u] = gl.getUniformLocation(prog, u); });
    [['c1', cols[0]], ['c2', cols[1]], ['c3', cols[2]], ['bg', bgc]].forEach(function (c) { gl.uniform3f(U[c[0]], c[1][0] / 255, c[1][1] / 255, c[1][2] / 255); });
    gl.viewport(0, 0, W, H);
  }

  var N = 56, R = Deck.rng(hero.seed || 3), lines = [];
  for (i = 0; i < N; i++) lines.push({ o: (i / (N - 1) - .5), ph: R() * 6.28, f: .8 + R() * .5 });

  // 선 다발 위의 점들: 모양을 만들 때 선에서 떨어져 나와 슬라이드가 정한 모양으로 흐른다
  var NP = 7000, dots = [], form = Deck.formTrack(NP);
  for (i = 0; i < NP; i++) dots.push({ k: Math.floor(R() * N), u: R() * 1.5 - .75, sd: R() });
  function lineY(l, k, u, t, h, cy, pulse) {
    var env = Math.exp(-u * u * 1.4) * (1 + pulse * .5);
    return cy + l.o * h * .55 * (.35 + env) + Math.sin(u * 2.4 * l.f + t * .7 + l.ph * .15) * h * .16 * env + Math.sin(u * 5.1 - t * 1.1 + k * .12) * h * .035 * env;
  }

  function frame(t, cam, pulse) {
    var h = hero.h * cam.scale, cy = cam.y - hero.h * .55 * cam.scale;
    if (gl) {
      gl.uniform2f(U.uC, cam.x / W, cy / H); gl.uniform1f(U.uT, t); gl.uniform1f(U.uP, pulse); gl.uniform1f(U.uS, cam.scale);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    ctx.clearRect(0, 0, W, H);
    var grow = hero.grow === false ? 1 : Math.min(1, t * (hero.speed || 1) / 2.2);
    ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 1.3;
    var x0 = cam.x - W * .75, x1 = x0 + W * 1.5 * (1 - Math.pow(1 - grow, 3));
    form.update();
    var fk = Math.max(0, Math.min(1, (t - form.t0) / 2)), famt = form.a0 + (form.a1 - form.a0) * fk;
    ctx.globalAlpha = 1 - famt * .75;
    lines.forEach(function (l, k) {
      var g = ctx.createLinearGradient(x0, 0, x0 + W * 1.5, 0), mix = k / N;
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(.35, 'rgba(' + cols[0] + ',' + (.5 - mix * .3) + ')');
      g.addColorStop(.6, 'rgba(' + cols[2] + ',' + (.25 + mix * .35) + ')');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = g; ctx.beginPath();
      for (var x = x0; x <= x1; x += 12) {
        var u = (x - cam.x) / (h * 1.1), env = Math.exp(-u * u * 1.4) * (1 + pulse * .5);
        var y = cy + l.o * h * .55 * (.35 + env)
          + Math.sin(u * 2.4 * l.f + t * .7 + l.ph * .15) * h * .16 * env
          + Math.sin(u * 5.1 - t * 1.1 + k * .12) * h * .035 * env;
        if (x === x0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    if (form.a0 + form.a1 > 0) dots.forEach(function (d, i) {
      var x = cam.x + d.u * hero.h * 1.1 * cam.scale, y = lineY(lines[d.k], d.k, d.u, t, h, cy, pulse);
      var f = form.at(i, x, y, d.sd, t); if (f[2] < .01) return;
      ctx.fillStyle = 'rgba(' + (f[3] * 255 | 0) + ',' + (f[4] * 255 | 0) + ',' + (f[5] * 255 | 0) + ',' + (.35 + .5 * f[2]) + ')';
      ctx.fillRect(f[0] - 1.3, f[1] - 1.3, 2.6, 2.6);
    });
    ctx.globalCompositeOperation = 'source-over';
  }
  Deck.scene = { frame: frame };
})();
