/* ---------- WebGL2 renderer: everything is drawn at arcade resolution, lit, then scaled up in whole pixels ---------- */
const R3 = (() => {
  let gl, cv, S = 4, vw = 320, vh = 240, prog = {}, sheet, fbo, fboTex, wallVao, wallBuf, wallN = 0, dynVao, dynBuf, floorTex, topTex, white, L, cam = { x: 0, y: 0 }, crt = 1, want = 300, fit = 0;
  const MAX = 9000, ST = 7, arr = new Float32Array(MAX * 6 * ST), u32 = new Uint32Array(arr.buffer), lists = { flat: [], main: [], glow: [] }, lights = [], MAXL = 24; let amb = [1, 1, 1];
  const TILT = 11, PERSP = .045;
  const V_COMMON = `#version 300 es
precision highp float; uniform vec2 uView; `;
  const F_LIGHT = `
uniform vec3 uAmb; uniform int uN; uniform vec4 uL[${MAXL}]; uniform vec3 uC[${MAXL}]; uniform float uH;
vec3 light(){ vec2 p=vec2(gl_FragCoord.x,uH-gl_FragCoord.y); vec3 l=uAmb; for(int i=0;i<uN;i++){ vec2 d=p-uL[i].xy; float k=max(0.,1.-dot(d,d)/(uL[i].z*uL[i].z)); l+=uC[i]*k*k; }
  int bx=int(gl_FragCoord.x)&3, by=int(gl_FragCoord.y)&3; float b=float(((bx^by)&1)*8+((by)&1)*4+(((bx>>1)^(by>>1))&1)*2+((by>>1)&1))/16.-.47; return floor(l*9.+b+.5)/9.; }`;
  const SRC = {
    wall: [V_COMMON + `layout(location=0) in vec4 a; layout(location=1) in vec3 b; uniform vec2 uCam; uniform vec2 uTex; uniform float uRows; out vec2 vT; out float vS;
void main(){ vec2 p=a.xy*24.-uCam; p*=1.+a.z*${PERSP}; p.y-=a.z*${TILT.toFixed(1)}; p=floor(p+.5)+uView*.5; gl_Position=vec4(p/uView*2.-1.,1.-2.*clamp((a.w+2.)/(uRows+4.),0.,1.),1.); gl_Position.y*=-1.; vT=b.xy/uTex; vS=b.z; }`,
      `#version 300 es
precision highp float; in vec2 vT; in float vS; out vec4 o; uniform sampler2D uT;` + F_LIGHT + `void main(){ vec4 c=texture(uT,vT); if(c.a<.5) discard; o=vec4(c.rgb*vS*light(),1.); }`],
    spr: [V_COMMON + `layout(location=0) in vec3 a; layout(location=1) in vec2 t; layout(location=2) in vec4 c; layout(location=3) in vec4 f; uniform vec2 uTex; out vec2 vT; out vec4 vC; out vec4 vF;
void main(){ gl_Position=vec4(a.xy/uView*2.-1.,1.-2.*a.z,1.); gl_Position.y*=-1.; vT=t/uTex; vC=c; vF=f; }`,
      `#version 300 es
precision highp float; in vec2 vT; in vec4 vC; in vec4 vF; out vec4 o; uniform sampler2D uT;` + F_LIGHT + `
void main(){ vec4 c=texture(uT,vT); if(c.a<.5) discard; float a=vF.z; if(a<.99){ int bx=int(gl_FragCoord.x)&1, by=int(gl_FragCoord.y)&1; if(vF.w<.5 && a<float((bx^by)*2+by)/4.+.2) discard; }
 vec3 k=mix(c.rgb*mix(light(),vec3(1.),vF.y),vec3(1.),vF.x)*vC.rgb; o=vF.w>.5?vec4(k*a,vC.a*a):vec4(k,1.); }`],
    up: [`#version 300 es
precision highp float; const vec2 P[3]=vec2[3](vec2(-1.,-1.),vec2(3.,-1.),vec2(-1.,3.)); void main(){ gl_Position=vec4(P[gl_VertexID],0.,1.); }`,
      `#version 300 es
precision highp float; uniform sampler2D uT; uniform vec2 uOut; uniform float uS, uCrt; uniform vec2 uView; uniform vec3 uFlash; uniform float uFade; out vec4 o;
void main(){ vec2 p=vec2(gl_FragCoord.x,gl_FragCoord.y+uS*uView.y-uOut.y)/uS; vec3 c=texelFetch(uT,ivec2(clamp(p,vec2(0.),uView-1.)),0).rgb;
 vec2 f=fract(p); float e=uS>2.5?(step(f.y,1./uS)*.11+step(f.x,1./uS)*.05):0.; vec2 q=gl_FragCoord.xy/uOut-.5; c*=1.-uCrt*(e+dot(q,q)*.32); o=vec4(mix(c+uFlash,vec3(.07,.04,.1),uFade),1.); }`]
  };
  function make(name) {
    const p = gl.createProgram(); SRC[name].forEach((s, i) => { const h = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(name + ': ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } prog[name] = { p, u };
  }
  function tex(w, h, data) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); if (data instanceof Uint32Array) data = new Uint8Array(data.buffer); if (data === null || data instanceof Uint8Array) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, data); return { t, w, h }; }
  let sheetSrc;
  function setup() {
    gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('WebGL2 is not available');
    for (const n in SRC) make(n); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    sheet = tex(0, 0, sheetSrc); sheet.w = sheetSrc.width; sheet.h = sheetSrc.height; white = tex(1, 1, new Uint8Array([255, 255, 255, 255]));
    wallVao = gl.createVertexArray(); wallBuf = gl.createBuffer(); gl.bindVertexArray(wallVao); gl.bindBuffer(gl.ARRAY_BUFFER, wallBuf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16);
    dynVao = gl.createVertexArray(); dynBuf = gl.createBuffer(); gl.bindVertexArray(dynVao); gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferData(gl.ARRAY_BUFFER, arr.byteLength, gl.DYNAMIC_DRAW);
    [[0, 3, gl.FLOAT, false, 0], [1, 2, gl.FLOAT, false, 12], [2, 4, gl.UNSIGNED_BYTE, true, 20], [3, 4, gl.UNSIGNED_BYTE, true, 24]].forEach(([i, n, t, z, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, z, ST * 4, o); });
    fbo = null; resize();
  }
  function resize() {
    const d = Math.min(window.devicePixelRatio || 1, 3), w = Math.max(1, Math.round(cv.clientWidth * d)), h = Math.max(1, Math.round(cv.clientHeight * d)); S = Math.max(1, fit ? Math.floor(w / fit) : Math.round(Math.min(w, h) / want)); cv.width = w; cv.height = h; vw = Math.ceil(w / S); vh = Math.ceil(h / S); if (!gl) return;
    if (fbo) { gl.deleteFramebuffer(fbo); gl.deleteTexture(fboTex.t); gl.deleteRenderbuffer(fbo.rb); }
    fboTex = tex(vw, vh, null); fbo = gl.createFramebuffer(); const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, vw, vh); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fboTex.t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); fbo.rb = rb;
  }
  function mesh() {
    const { W, H, grid } = L, v = [], PH = H * TILE, ht = c => (c === 0 ? 0 : c === GATE ? .55 : 1), g = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? WALL : grid[y * W + x]);
    const quad = (pts, s, row) => { for (const i of [0, 1, 2, 0, 2, 3]) v.push(pts[i][0], pts[i][1], pts[i][2], row, pts[i][3], pts[i][4], s); };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = g(x, y); if (!c) continue; const z = ht(c), X = x * TILE, Y = y * TILE, T = TILE, sy = PH + (c === GATE ? T : 0);
      quad([[x, y, z, X, Y], [x + 1, y, z, X + T, Y], [x + 1, y + 1, z, X + T, Y + T], [x, y + 1, z, X, Y + T]], 1, y + .02);
      const E = .02, u = Math.min(X, W * T - T); // sides, only where something lower is next door
      if (ht(g(x, y + 1)) < z) quad([[x, y + 1, z, u, sy], [x + 1, y + 1, z, u + T, sy], [x + 1, y + 1, 0, u + T, sy + 20], [x, y + 1, 0, u, sy + 20]], .92, y);
      if (ht(g(x + 1, y)) < z) quad([[x + 1, y, z, u, sy], [x + 1, y + 1, z, u + T, sy], [x + 1, y + 1, 0, u + T, sy + 16], [x + 1, y, 0, u, sy + 16]], .66, y - E);
      if (ht(g(x - 1, y)) < z) quad([[x, y, z, u, sy], [x, y + 1, z, u + T, sy], [x, y + 1, 0, u + T, sy + 16], [x, y, 0, u, sy + 16]], .82, y - E);
    }
    wallN = v.length / 7; gl.bindBuffer(gl.ARRAY_BUFFER, wallBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  }
  function upload() { for (const t of [floorTex, topTex]) if (t) gl.deleteTexture(t.t); floorTex = tex(L.W * TILE, L.H * TILE, L.fpx); topTex = tex(L.W * TILE, (L.H + 2) * TILE, L.tpx); mesh(); }
  const pack = (r, g, b, a) => ((clamp(a, 0, 1) * 255) << 24 | (clamp(b, 0, 1) * 255) << 16 | (clamp(g, 0, 1) * 255) << 8 | (clamp(r, 0, 1) * 255)) >>> 0;
  function draw(list, texture) {
    if (!list.length) return; const { p, u } = prog.spr; gl.useProgram(p); common(u); gl.uniform2f(u.uTex, texture.w, texture.h); gl.bindTexture(gl.TEXTURE_2D, texture.t); gl.bindVertexArray(dynVao); gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
    for (let a = 0; a < list.length; a += MAX) { const n = Math.min(MAX, list.length - a); let o = 0;
      for (let i = 0; i < n; i++) { const s = list[a + i], x1 = s.x + s.w, y1 = s.y + s.h; for (let k = 0; k < 6; k++) { const r = k === 1 || k === 2 || k === 4, b = k === 2 || k === 4 || k === 5; arr[o] = r ? x1 : s.x; arr[o + 1] = b ? y1 : s.y; arr[o + 2] = s.z; arr[o + 3] = r ? s.u + s.uw : s.u; arr[o + 4] = b ? s.v + s.vh : s.v; u32[o + 5] = s.c; u32[o + 6] = s.f; o += ST; } }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, arr, 0, o); gl.drawArrays(gl.TRIANGLES, 0, n * 6); }
  }
  function common(u) { gl.uniform2f(u.uView, vw, vh); gl.uniform1f(u.uH, vh); gl.uniform3fv(u.uAmb, amb); const n = Math.min(lights.length, MAXL); gl.uniform1i(u.uN, n); if (n) { gl.uniform4fv(u.uL, lights.slice(0, n).flatMap(l => [l.x, l.y, l.r, 0])); gl.uniform3fv(u.uC, lights.slice(0, n).flatMap(l => l.c)); } }
  const depth = row => clamp((row + 2) / (L.H + 4), 0, 1), sx = x => Math.round(x * TILE - cam.x + vw / 2), sy = y => Math.round(y * TILE - cam.y + vh / 2);
  const api = {
    get vw() { return vw; }, get vh() { return vh; }, get scale() { return S; }, cam, sx, sy, get sheet() { return sheetSrc; },
    init(canvas, img) { cv = canvas; sheetSrc = img; setup(); cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => { floorTex = topTex = null; setup(); if (L) upload(); }); },
    resize, set want(v) { if (v !== want || fit) { want = v; fit = 0; resize(); } }, set fit(v) { fit = v; }, get want() { return want; }, set crt(v) { crt = v; },
    level(l) { L = l; Paint.level(L); upload(); },
    patch(x0, y0, x1, y1, flat) { // repaint a few tiles after a wall goes, or (flat) after a new stain
      Paint.level(L, [x0 - 1, y0 - 1, x1 + 1, y1 + 1]); const T = TILE, PW = L.W * T, a = Math.max(0, y0 - 1) * T, b = Math.min(L.H, y1 + 2) * T;
      for (const [t, px] of [[floorTex, L.fpx], [topTex, L.tpx]]) { gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, a, PW, b - a, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(px.buffer, a * PW * 4, (b - a) * PW * 4)); if (flat) return; } mesh();
    },
    begin(ambient) { lists.flat.length = lists.main.length = lists.glow.length = lights.length = 0; amb = ambient; },
    rect(name, i = 0) { const [s, b] = SHEET.map[name], per = SHEET.w / s, k = b + i; return [k % per * s, SHEET.y0[s] + Math.floor(k / per) * s, s]; },
    // Sprite standing at tile position x,y. o: z height in px, scale, flash, glow, alpha, tint, row (sort override)
    spr(name, i, x, y, o = {}) {
      const [u, v, s] = api.rect(name, i), k = o.scale || 1, ay = s === 64 ? 42 : s === 16 ? 10 : name[1] === '_' ? 10 : o.ay || 23, X = sx(x), Y = sy(y) - Math.round(o.z || 0); if (X < -70 || Y < -80 || X > vw + 70 || Y > vh + 80) return;
      const t = o.tint; lists.main.push({ x: X - Math.round(s / 2 * k), y: Y - Math.round(ay * k), w: s * k, h: s * k, u, v, uw: s, vh: s, z: depth(o.row === undefined ? y : o.row), c: t ? pack(t[0], t[1], t[2], 1) : 0xffffffff, f: pack(o.flash || 0, o.glow || 0, o.alpha === undefined ? 1 : o.alpha, 0) });
    },
    shadow(x, y, r) { const X = sx(x), Y = sy(y), w = Math.round(r * TILE), rows = Math.max(2, Math.round(w * .5)); for (let j = 0; j < rows; j++) { const q = (j + .5) / rows * 2 - 1, k = Math.round(w * Math.sqrt(1 - q * q)); lists.flat.push({ x: X - k + 1, y: Y - (rows >> 1) + j + 1, w: k * 2, h: 1, u: 0, v: 0, uw: 1, vh: 1, z: .999, c: pack(.08, .03, .12, .42), f: pack(0, 1, 1, 1) }); } },
    // Coloured square; glow draws additively on top of everything.
    dot(x, y, z, size, c, a = 1, glow = 0) { const X = sx(x), Y = sy(y) - Math.round(z), s = Math.max(1, Math.round(size)); if (X < -9 || Y < -9 || X > vw + 9 || Y > vh + 9) return; lists.glow.push({ x: X - (s >> 1), y: Y - (s >> 1), w: s, h: s, u: 0, v: 0, uw: 1, vh: 1, z: 0, c: pack(c[0] / 255, c[1] / 255, c[2] / 255, glow ? 0 : 1), f: pack(0, 1, a, 1) }); },
    ring(x, y, r, c, a = 1, n = 28) { for (let i = 0; i < n; i++) api.dot(x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r * .8, 4, 2, c, a, 1); },
    bar(x, y, z, w, h, c, a = 1) { lists.glow.push({ x: sx(x) - (w >> 1), y: sy(y) - Math.round(z), w, h, u: 0, v: 0, uw: 1, vh: 1, z: 0, c: pack(c[0] / 255, c[1] / 255, c[2] / 255, 1), f: pack(0, 1, a, 1), left: 1 }); return lists.glow[lists.glow.length - 1]; },
    light(x, y, r, c) { const X = sx(x), Y = sy(y) - 6, q = r * TILE; if (X > -q && Y > -q && X < vw + q && Y < vh + q) lights.push({ x: X, y: Y, r: q, c }); },
    end(flash = [0, 0, 0], fade = 0) {
      if (lights.length > MAXL) lights.sort((a, b) => b.r * (b.c[0] + b.c[1] + b.c[2]) - a.r * (a.c[0] + a.c[1] + a.c[2]));
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, vw, vh); gl.clearColor(.07, .04, .1, 1); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE0);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      draw([{ x: Math.round(vw / 2 - cam.x), y: Math.round(vh / 2 - cam.y), w: floorTex.w, h: floorTex.h, u: 0, v: 0, uw: floorTex.w, vh: floorTex.h, z: 0, c: 0xffffffff, f: pack(0, 0, 1, 0) }], floorTex);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); draw(lists.flat, white); gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      const { p, u } = prog.wall; gl.useProgram(p); common(u); gl.uniform2f(u.uCam, Math.round(cam.x), Math.round(cam.y)); gl.uniform2f(u.uTex, topTex.w, topTex.h); gl.uniform1f(u.uRows, L.H); gl.bindTexture(gl.TEXTURE_2D, topTex.t); gl.bindVertexArray(wallVao); gl.drawArrays(gl.TRIANGLES, 0, wallN);
      draw(lists.main, sheet); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); draw(lists.glow, white); gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); const q = prog.up; gl.useProgram(q.p); gl.bindTexture(gl.TEXTURE_2D, fboTex.t); gl.uniform2f(q.u.uOut, cv.width, cv.height); gl.uniform2f(q.u.uView, vw, vh); gl.uniform1f(q.u.uS, S); gl.uniform1f(q.u.uCrt, crt); gl.uniform3fv(q.u.uFlash, flash); gl.uniform1f(q.u.uFade, fade); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
  return api;
})();
