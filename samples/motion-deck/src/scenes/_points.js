// 공용 WebGL 점 렌더러 (은하·빛꽃·입자 바다 장면이 함께 쓴다).
// 장면은 정점 셰이더(vC 색, vA 밝기, vBlur 흐림을 넘긴다)와 점 데이터만 주면 된다.
// 정점 셰이더에서는 core.js 의 formPos·formAmt·formCol 로 점을 슬라이드가 정한 모양으로 보낼 수 있다.
// 점은 가산 혼합으로 겹쳐 빛나고, 초점에서 먼 점은 크고 흐린 빛망울이 된다.
Deck.rgb = function (name) {
  var c = document.createElement('canvas').getContext('2d');
  c.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--' + name).trim();
  var h = c.fillStyle; return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)];
};
Deck.glPoints = function (vs, attrs, data) {
  var gl = Deck.glCanvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return null;
  var fs = [
    'precision mediump float; varying vec3 vC; varying float vA; varying float vBlur;',
    'void main(){',
    '  float rd = length(gl_PointCoord * 2. - 1.);',
    '  float a = (1. - smoothstep(.45 - vBlur * .25, 1., rd)) * vA;',
    '  float core = (1. - smoothstep(0., .45, rd)) * .4 * (1. - min(vBlur, 1.));',
    '  gl_FragColor = vec4((vC + core) * a, a);',
    '}'].join('\n');
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  var prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, Deck.FORM_GLSL + '\n' + vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog); gl.useProgram(prog);
  var stride = attrs.reduce(function (s, a) { return s + a[1]; }, 0), off = 0;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  attrs.forEach(function (a) {
    var loc = gl.getAttribLocation(prog, a[0]);
    if (loc >= 0) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, a[1], gl.FLOAT, false, stride * 4, off * 4); }
    off += a[1];
  });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.viewport(0, 0, Deck.W, Deck.H);
  var count = data.length / stride, loc = {}, sync = Deck.formGL(gl, prog, count);
  return {
    draw: function (u) {
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      for (var k in u) {
        if (!(k in loc)) loc[k] = gl.getUniformLocation(prog, k);
        var v = u[k];
        if (typeof v === 'number') gl.uniform1f(loc[k], v);
        else if (v.length === 2) gl.uniform2f(loc[k], v[0], v[1]);
        else gl.uniform3f(loc[k], v[0], v[1], v[2]);
      }
      sync(u.uT);
      gl.drawArrays(gl.POINTS, 0, count);
    }
  };
};
