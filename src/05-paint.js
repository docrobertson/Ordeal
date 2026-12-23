/* ---------- paints a whole floor's stone, planks and shadows into two textures ---------- */
const linc = v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), gamc = v => (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055);
function lch(hex) {
  const n = parseInt(hex.slice(1), 16), r = linc((n >> 16) / 255), g = linc((n >> 8 & 255) / 255), b = linc((n & 255) / 255), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s; return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)];
}
function unlch(L, C, h) {
  for (let i = 0; ; i++, C *= .92) { const A = C * Math.cos(h), B = C * Math.sin(h), l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, s = (L - .0894841775 * A - 1.291485548 * B) ** 3, c = [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
    if (i > 18 || c.every(v => v > -.002 && v < 1.002)) { const [r, g, b] = c.map(v => Math.round(gamc(clamp(v, 0, 1)) * 255)); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; } }
}
// Eight tones, dark (0) to bright (7); 4 is the named colour. Shadows drift violet, lights drift warm.
function tones(hex) { const [L, C, h] = lch(hex), bend = (to, k) => h + Math.atan2(Math.sin(to - h), Math.cos(to - h)) * k; return [-.26, -.17, -.09, -.04, 0, .045, .1, .17].map((d, i) => unlch(clamp(L + d * (.5 + L * .7), .05, .98), C * (i > 5 ? .85 : 1), i < 4 ? bend(5.1, (4 - i) * .06) : bend(1.75, (i - 4) * .05))); }
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const mod = (a, n) => ((a % n) + n) % n;

const FLOORS = { // each returns [colour set 0|1, tone]
  flag(x, y) { const r = Math.floor(y / 16), ox = x + (r & 1) * 13, c = Math.floor(ox / 26), lx = mod(ox, 26), ly = mod(y, 16), h = hash(c, r); return [h > .5 ? 1 : 0, lx === 0 || ly === 0 ? 1 : lx === 1 || ly === 1 ? 5 : hash(x, y) > .965 ? 2 : h > .82 ? 3 : 4]; },
  check(x, y) { const a = Math.floor(x / 24), b = Math.floor(y / 24), lx = mod(x, 24), ly = mod(y, 24); return [(a + b) & 1, lx === 0 || ly === 0 ? 2 : lx === 1 || ly === 1 ? 5 : (lx + ly * 2 + a * 7) % 19 === 0 && hash(a, ly) > .6 ? 3 : 4]; },
  dirt(x, y) { const h = hash(x, y), p = hash(x >> 2, y >> 2), q = hash(x >> 4, y >> 4); return [q > .5 ? 1 : 0, p > .95 ? ((x & 3) === 0 || (y & 3) === 3 ? 2 : 6) : h > .93 ? 3 : h < .05 ? 5 : 4]; },
  plank(x, y) { const r = Math.floor(y / 8), ly = mod(y, 8), o = Math.floor(hash(r, 3) * 40), c = Math.floor((x + o) / 48), lx = mod(x + o, 48), h = hash(c, r); return [h > .5 ? 1 : 0, ly === 0 ? 1 : lx === 0 ? 1 : (lx === 2 || lx === 46) && (ly === 2 || ly === 6) ? 1 : ly === 1 ? 5 : hash((x + o) >> 3, y) > .8 ? 3 : 4]; },
  plate(x, y) { const lx = mod(x, 24), ly = mod(y, 24), a = Math.floor(x / 24), b = Math.floor(y / 24); if (!lx || !ly) return [0, 1]; if (lx === 1 || ly === 1) return [0, 6]; if ((lx === 4 || lx === 20) && (ly === 4 || ly === 20)) return [0, 7]; return [(a + b) & 1, hash(a, b) > .6 && lx > 6 && lx < 19 && ly > 6 && ly < 19 ? ((lx + ((ly >> 1) & 1) * 3) % 6 < 2 ? 5 : 3) : 4]; },
  hex(x, y) { const w = 16, h = 14; let r = Math.floor(y / h), ly = mod(y, h), ox = x + (r & 1) * 8, lx = mod(ox, w), c = Math.floor(ox / w); const cut = 4 - (lx < 8 ? lx : 15 - lx) / 2; if (ly < cut) { r--; ox = x + (r & 1) * 8; c = Math.floor(ox / w); } const v = hash(c, r); return [v > .5 ? 1 : 0, lx === 0 && ly >= 4 ? 2 : Math.abs(ly - cut) < .8 ? 2 : ly - cut < 1.9 ? 5 : v > .85 ? 5 : v < .12 ? 3 : 4]; },
  herring(x, y) { const u = mod(x + y, 32), v = mod(x - y, 32), a = Math.floor((x + y) / 32), b = Math.floor((x - y) / 32), s = (Math.floor(mod(x + y, 32) / 8) + Math.floor(mod(x - y, 32) / 8)) & 1; const l = s ? mod(u, 8) : mod(v, 8), k = s ? mod(v, 16) : mod(u, 16); return [hash(a * 5 + (u >> 3), b * 3 + (v >> 3)) > .5 ? 1 : 0, l === 0 || k === 0 ? 2 : l === 1 ? 5 : 4]; }
};
const WALLS = {
  brick(x, y) { const r = Math.floor(y / 8), ly = mod(y, 8), ox = x + (r & 1) * 8, lx = mod(ox, 16), h = hash(Math.floor(ox / 16), r); return ly === 0 || lx === 0 ? 1 : ly === 1 || lx === 1 ? 6 : ly === 7 || lx === 15 ? 3 : h > .85 ? 5 : h < .2 ? 3 : 4; },
  cobble(x, y) { const cx = x / 9, cy = y / 9; let a = 9, b = 9, ax = 0, ay = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X = Math.floor(cx) + i, Y = Math.floor(cy) + j, d = Math.hypot(X + .2 + hash(X, Y) * .6 - cx, Y + .2 + hash(Y, X + 9) * .6 - cy); if (d < a) { b = a; a = d; ax = X + .2 + hash(X, Y) * .6 - cx; ay = Y + .2 + hash(Y, X + 9) * .6 - cy; } else if (d < b) b = d; } return b - a < .13 ? 1 : ax + ay > .22 ? 6 : ax + ay < -.34 ? 3 : 4; },
  hedge(x, y) { const X = x >> 1, Y = y >> 1, h = hash(X, Y), q = hash(X >> 2, Y >> 2); return h > .86 ? 7 : h > .6 ? 5 : h < .2 ? 1 : h < .4 + q * .1 ? 3 : 4; },
  slab(x, y) { const lx = mod(x, 24), ly = mod(y, 24), d = Math.min(lx, ly, 23 - lx, 23 - ly), up = lx + ly < 23; return d === 0 ? 1 : d === 1 ? (up ? 6 : 3) : d === 5 ? (up ? 2 : 6) : d === 6 ? (up ? 3 : 5) : d > 8 && Math.abs(lx - 11.5) + Math.abs(ly - 11.5) < 4 ? 6 : 4; },
  crystal(x, y) { const u = mod(x + y, 16), v = mod(x - y, 24), h = hash(Math.floor((x + y) / 16), Math.floor((x - y) / 24)); return u === 0 || v === 0 ? 1 : u < 4 ? 7 : h > .66 ? 5 : h > .33 ? 4 : 3; }
};

const Paint = {
  // Rebuilds the textures. area = [x0,y0,x1,y1] in tiles repaints just that patch.
  level(L, area) {
    const { W, H, grid } = L, th = THEMES[L.theme], T = TILE, PW = W * T, PH = H * T;
    if (!L.fpx) { L.fpx = new Uint32Array(PW * PH); L.tpx = new Uint32Array(PW * (PH + T * 2)); L.pal = { f: th.fc.map(tones), w: tones(th.wc), gold: tones('#c9952f'), iron: tones('#7b6a5c') }; }
    const { fpx, tpx, pal } = L, FP = FLOORS[th.floor], WP = WALLS[th.wall], solid = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 1 : grid[y * W + x] && grid[y * W + x] !== GATE ? 1 : 0;
    const [x0, y0, x1, y1] = area || [0, 0, W - 1, H - 1];
    for (let ty = Math.max(0, y0); ty <= Math.min(H - 1, y1); ty++) for (let tx = Math.max(0, x0); tx <= Math.min(W - 1, x1); tx++) {
      const g = grid[ty * W + tx], n = solid(tx, ty - 1), s = solid(tx, ty + 1), w = solid(tx - 1, ty), e = solid(tx + 1, ty), nw = solid(tx - 1, ty - 1);
      for (let ly = 0; ly < T; ly++) for (let lx = 0; lx < T; lx++) {
        const x = tx * T + lx, y = ty * T + ly, i = y * PW + x;
        if (!g || g === GATE) { // walls throw a short shadow down and to the right
          let [c, t] = FP(x, y); const dit = (x + y) & 1, sw = w && (nw || ly > 5) ? lx : 99, sn = n ? ly : !w && nw && lx < 6 ? ly : 99, k = Math.min(sw, sn); if (k < 6 || (k === 6 && dit)) t = Math.max(0, t - 2);
          fpx[i] = pal.f[c][t];
        } else fpx[i] = pal.w[0];
        if (g && g !== GATE) {
          let t = WP(x, y); if (!n && ly < 2) t = 7; else if (!w && lx < 2) t = 6; if (!s && ly > T - 3) t = Math.min(t, 2); if (!e && lx > T - 3) t = Math.min(t, 2); if ((!s && ly === T - 1) || (!e && lx === T - 1)) t = 0;
          if (g === CRACK) { const a = Math.abs(lx - 12 - Math.round(3 * Math.sin(ly * .9 + tx))), b = Math.abs(ly - 11 - Math.round(3 * Math.sin(lx * .7 + ty))); if (a === 0 || (b === 0 && lx > 4 && lx < 20)) t = 0; else if (a === 1 || (b === 1 && lx > 5 && lx < 19)) t = Math.min(7, t + 1); }
          tpx[i] = pal.w[t];
        } else if (g === GATE) { // iron-bound timber
          const across = (tx > 0 && grid[ty * W + tx - 1] !== FLOOR) && (tx < W - 1 && grid[ty * W + tx + 1] !== FLOOR) || grid[ty * W + tx - 1] === GATE || grid[ty * W + tx + 1] === GATE, a = across ? lx : ly, b = across ? ly : lx;
          const band = a % 12 === 5 || a % 12 === 6; tpx[i] = b < 5 || b > 18 ? 0 : b === 5 ? pal.gold[7] : b === 18 ? pal.gold[1] : band ? pal.gold[b === 11 || b === 12 ? 7 : 4] : a % 12 === 0 ? pal.iron[0] : pal.iron[b === 6 ? 6 : b % 4 === 0 ? 3 : 4];
        } else tpx[i] = 0;
      }
    }
    if (!area) for (let y = 0; y < T * 2; y++) for (let x = 0; x < PW; x++) { // two strips of side faces: wall, gate
      const i = (PH + y) * PW + x, ly = y % T; if (y < T) { const t = WP(x, y + 3); tpx[i] = pal.w[clamp((ly < 1 ? 5 : ly > 16 ? t - 3 : t - 2), 0, 5)]; } else tpx[i] = x % 12 === 5 || x % 12 === 6 ? pal.gold[ly < 3 ? 6 : 3] : x % 12 === 0 ? pal.iron[0] : pal.iron[ly < 2 ? 5 : ly > 16 ? 1 : 2];
    }
    for (const d of L.decals || []) if (!area || (d.x >= x0 && d.x <= x1 && d.y >= y0 && d.y <= y1)) Paint.decal(L, d);
  },
  // Flat things painted straight onto the floor.
  decal(L, d) {
    const PW = L.W * TILE, T = TILE, set = (lx, ly, c) => { if (c && lx >= 0 && ly >= 0 && lx < T && ly < T) L.fpx[(d.y * T + ly) * PW + d.x * T + lx] = c; }, w = L.pal.w, go = L.pal.gold;
    const dark = 0xff1a0a12, bone = 0xffd6eaf4, green = tones('#3fae6a'), red = tones('#c8403a'), blue = tones('#5a8fe0');
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const b = Math.min(x, y, T - 1 - x, T - 1 - y), cx = x - 11.5, cy = y - 11.5, r = Math.hypot(cx, cy);
      if (d.t === 'exit' || d.t === 'skip' || d.t === 'sealed') { const c = d.t === 'exit' ? green : d.t === 'skip' ? blue : red, st = Math.floor((y - 3) / 4); set(x, y, b === 0 ? dark : b === 1 ? c[7] : b === 2 ? c[3] : d.t === 'sealed' ? ((x + y) % 6 < 2 ? c[4] : dark) : (y - 3) % 4 === 0 ? c[clamp(6 - st, 0, 7)] : x < 3 + st || x > 20 - st ? dark : c[clamp(4 - st, 0, 7)]); }
      else if (d.t === 'plate') { set(x, y, b < 4 ? 0 : b === 4 ? dark : b === 5 ? (x + y < 23 ? go[7] : go[1]) : b > 8 && b < 10 ? go[2] : go[4]); }
      else if (d.t === 'stun') { set(x, y, b < 2 ? 0 : b === 2 ? dark : Math.abs(Math.sin(Math.atan2(cy, cx) * 2 + r * .55)) > .6 ? blue[6] : blue[2]); }
      else if (d.t === 'tele') { set(x, y, r > 11 ? 0 : r > 10 ? dark : r > 8 ? w[7] : r > 7 ? dark : ((Math.atan2(cy, cx) + Math.PI) * 4 / Math.PI + r * .4) % 2 < 1 ? 0xffd86ae0 : 0xff6a2a80); }
      else if (d.t === 'splat') { const q = hash(d.x * 31 + (x >> 1), d.y * 17 + (y >> 1)); if (r < 5 + q * 6 && q > .3) set(x, y, d.c); }
      else if (d.t === 'bones') { const p = (Math.abs(cy - cx * .5) < 1 && Math.abs(cx) < 8) || (Math.abs(cy + cx * .6) < 1 && Math.abs(cx) < 7) || Math.hypot(cx - 1, cy + 5) < 3.2; if (p) set(x, y, Math.hypot(cx - 1, cy + 5) < 3.2 && y === 7 && (x === 11 || x === 14) ? dark : bone); }
    }
  }
};
