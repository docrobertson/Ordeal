// Tiny signed-distance-field renderer: turns models made of simple solids into pixel-art sprites.
// Model space: x = the figure's right, y = forward, z = up. Units are sprite pixels at scale 1.
import zlib from 'node:zlib';

const { sin, cos, sqrt, abs, min, max, hypot, PI } = Math;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

function euler(rx = 0, ry = 0, rz = 0) {
  const d = PI / 180, [a, b, c] = [rx * d, ry * d, rz * d];
  const [sa, ca, sb, cb, sc, cc] = [sin(a), cos(a), sin(b), cos(b), sin(c), cos(c)];
  return [cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa, sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa, -sb, cb * sa, cb * ca];
}
// Wrap a local-space distance function with a position and a rotation.
function place(mat, x, y, z, R, rot, f) {
  if (!rot) return { mat, c: [x, y, z], R, d: (a, b, c) => f(a - x, b - y, c - z) };
  const m = euler(...rot);
  return { mat, c: [x, y, z], R, d: (a, b, c) => { a -= x; b -= y; c -= z; return f(m[0] * a + m[3] * b + m[6] * c, m[1] * a + m[4] * b + m[7] * c, m[2] * a + m[5] * b + m[8] * c); } };
}
export const sph = (m, x, y, z, r) => place(m, x, y, z, r, null, (a, b, c) => hypot(a, b, c) - r);
export const ell = (m, x, y, z, rx, ry, rz, rot) => place(m, x, y, z, max(rx, ry, rz), rot, (a, b, c) => {
  const k0 = hypot(a / rx, b / ry, c / rz), k1 = hypot(a / rx / rx, b / ry / ry, c / rz / rz);
  return k1 < 1e-6 ? -min(rx, ry, rz) : k0 * (k0 - 1) / k1;
});
export const box = (m, x, y, z, hx, hy, hz, r = 0.4, rot) => place(m, x, y, z, hypot(hx, hy, hz), rot, (a, b, c) => {
  const qx = abs(a) - hx + r, qy = abs(b) - hy + r, qz = abs(c) - hz + r;
  return hypot(max(qx, 0), max(qy, 0), max(qz, 0)) + min(max(qx, qy, qz), 0) - r;
});
export const cap = (m, ax, ay, az, bx, by, bz, ra, rb = ra) => {
  const cx = (ax + bx) / 2, cy = (ay + by) / 2, cz = (az + bz) / 2, dx = bx - ax, dy = by - ay, dz = bz - az, l2 = dx * dx + dy * dy + dz * dz || 1;
  return { mat: m, c: [cx, cy, cz], R: sqrt(l2) / 2 + max(ra, rb), d: (a, b, c) => {
    const px = a - ax, py = b - ay, pz = c - az, h = clamp((px * dx + py * dy + pz * dz) / l2, 0, 1);
    return hypot(px - dx * h, py - dy * h, pz - dz * h) - (ra + (rb - ra) * h);
  } };
};
// Vertical frustum from z0 (radius r0) to z1 (radius r1).
export const cone = (m, x, y, z0, z1, r0, r1, rot) => {
  const h = (z1 - z0) / 2;
  return place(m, x, y, (z0 + z1) / 2, hypot(h, max(r0, r1)), rot, (a, b, c) => {
    const q = hypot(a, b), k2x = r1 - r0, k2y = 2 * h;
    const cax = q - min(q, c < 0 ? r0 : r1), cay = abs(c) - h;
    const t = clamp(((r1 - q) * k2x + (h - c) * k2y) / (k2x * k2x + k2y * k2y), 0, 1);
    const cbx = q - r1 + k2x * t, cby = c - h + k2y * t, s = cbx < 0 && cay < 0 ? -1 : 1;
    return s * sqrt(min(cax * cax + cay * cay, cbx * cbx + cby * cby));
  });
};
export const tor = (m, x, y, z, R, r, rot) => place(m, x, y, z, R + r, rot, (a, b, c) => hypot(hypot(a, b) - R, c) - r);

/* ---------- colour ---------- */
const lin = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), gam = v => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
export function toLch(hex) {
  const n = parseInt(hex.slice(1), 16), r = lin((n >> 16) / 255), g = lin((n >> 8 & 255) / 255), b = lin((n & 255) / 255);
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const L = .2104542553 * l + .793617785 * m - .0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [L, hypot(A, B), Math.atan2(B, A)];
}
export function fromLch(L, C, h) {
  for (let i = 0; i < 20; i++, C *= 0.93) {
    const A = C * cos(h), B = C * sin(h), l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, s = (L - .0894841775 * A - 1.291485548 * B) ** 3;
    const c = [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
    if (i === 19 || c.every(v => v > -0.002 && v < 1.002)) return c.map(v => Math.round(gam(clamp(v, 0, 1)) * 255));
  }
}
const bend = (h, to, k) => h + Math.atan2(sin(to - h), cos(to - h)) * k;
// Six tones, dark to highlight. Shadows lean violet, lights lean warm.
export function ramp(hex) {
  const [L, C, h] = toLch(hex);
  return [[-.27, .8, .22], [-.18, .95, .14], [-.09, 1, .06], [0, 1, 0], [.075, .95, -.08], [.17, .7, -.16]].map(([dl, kc, kh]) =>
    fromLch(clamp(L + dl * (0.55 + L * 0.7), 0.06, 0.985), C * kc, kh >= 0 ? bend(h, 5.1, kh) : bend(h, 1.75, -kh)));
}

/* ---------- renderer ---------- */
const LIGHT = (() => { const v = [-.5, .28, .82], n = hypot(...v); return v.map(a => a / n); })();
const HALF = (() => { const v = [LIGHT[0], LIGHT[1] + .55, LIGHT[2] + .7], n = hypot(...v); return v.map(a => a / n); })();

// Render one frame to {w,h,mat:[name|null],tone:Uint8Array}; colours are applied later so tiers can share a render.
export function render(prims, { w, h = w, ax = w / 2, ay = h * .75, dir = 2, scale = 1, elev = 52, line = true }) {
  const a = dir * PI / 4, fx = cos(a), fy = sin(a), e = elev * PI / 180, se = sin(e), ce = cos(e);
  const N = 3, mat = new Array(w * h).fill(null), tone = new Uint8Array(w * h), dep = new Float32Array(w * h).fill(1e9);
  // world -> model: ym = w.f, xm = w.r where r = (-fy, fx)
  const toM = (x, y) => [-fy * x + fx * y, fx * x + fy * y];
  const [dx, dy] = toM(0, -ce), dz = -se;
  const [lx, ly] = toM(LIGHT[0], LIGHT[1]), lz = LIGHT[2], [hx, hy] = toM(HALF[0], HALF[1]), hz = HALF[2];
  const field = (l, x, y, z) => { let m = 1e9; for (const p of l) { const d = p.d(x, y, z); if (d < m) m = d; } return m; };
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const votes = new Map(); let hits = 0;
    for (let s = 0; s < N * N; s++) {
      const sx = (px + (s % N + .5) / N - ax) / scale, sy = (py + ((s / N | 0) + .5) / N - ay) / scale;
      const [ox, oy] = toM(sx, sy * se + ce * 70), oz = se * 70 - sy * ce; // start 70 units back from the image plane
      const near = prims.filter(p => { const qx = p.c[0] - ox, qy = p.c[1] - oy, qz = p.c[2] - oz, t = qx * dx + qy * dy + qz * dz; return qx * qx + qy * qy + qz * qz - t * t < (p.R + .3) ** 2; });
      if (!near.length) continue;
      let t = 0, hit = null;
      for (let i = 0; i < 90 && t < 150; i++) {
        let m = 1e9, who = null; const x = ox + dx * t, y = oy + dy * t, z = oz + dz * t;
        for (const p of near) { const d = p.d(x, y, z); if (d < m) { m = d; who = p; } }
        if (m < .04) { hit = who; break; } t += m * .85;
      }
      if (!hit) continue;
      hits++;
      const x = ox + dx * t, y = oy + dy * t, z = oz + dz * t, E = .08;
      let nx = hit.d(x + E, y, z) - hit.d(x - E, y, z), ny = hit.d(x, y + E, z) - hit.d(x, y - E, z), nz = hit.d(x, y, z + E) - hit.d(x, y, z - E);
      const nl = hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      const dif = max(0, nx * lx + ny * ly + nz * lz), spec = max(0, nx * hx + ny * hy + nz * hz);
      let sh = 1; if (dif > 0) for (let q = 1.2; q < 14;) { const d = field(prims, x + lx * q, y + ly * q, z + lz * q); if (d < .1) { sh = .45; break; } q += max(d, .5); }
      const ao = clamp(field(prims, x + nx * 2.2, y + ny * 2.2, z + nz * 2.2) / 2.2, 0, 1);
      const lum = (.24 + .76 * dif * sh) * (.62 + .38 * ao);
      const v = votes.get(hit.mat) || { n: 0, l: 0, s: 0, t: 0 }; v.n++; v.l += lum; v.s += spec ** 24; v.t += t; votes.set(hit.mat, v);
    }
    if (hits < 5) continue;
    let best = null, bn = 0; for (const [m, v] of votes) { const k = v.n * (m[0] === '*' || m === 'ink' ? 1.7 : 1); if (k > bn) { bn = k; best = m; } }
    const v = votes.get(best), i = py * w + px, l = v.l / v.n;
    mat[i] = best; dep[i] = v.t / v.n * scale;
    tone[i] = best[0] === '*' ? (l > .86 ? 5 : l > .6 ? 4 : 3) : l > .84 || (v.s / v.n > .55) ? 5 : l > .66 ? 4 : l > .46 ? 3 : l > .3 ? 2 : l > .2 ? 1 : 0;
  }
  if (line) { // inner contour lines where depth jumps
    const t0 = tone.slice();
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x; if (!mat[i] || mat[i][0] === '*') continue;
      for (const j of [i - 1, i + 1, i - w, i + w]) if (mat[j] && dep[i] - dep[j] > 2.6 * scale) { tone[i] = max(0, t0[i] - 2); break; }
    }
  }
  return { w, h, mat, tone };
}

// Apply a material->hex table; returns RGBA bytes with a dark outline.
export function paint(img, mats, outline = [18, 10, 26]) {
  const { w, h, mat, tone } = img, out = new Uint8Array(w * h * 4), cache = {};
  for (let i = 0; i < w * h; i++) {
    if (mat[i]) {
      const hex = mats[mat[i]]; if (!hex) throw new Error('no colour for material ' + mat[i]);
      const c = (cache[mat[i]] ||= ramp(hex))[tone[i]];
      out.set([...c, 255], i * 4);
    } else if (outline) {
      const x = i % w, y = i / w | 0;
      if ((x && mat[i - 1]) || (x < w - 1 && mat[i + 1]) || (y && mat[i - w]) || (y < h - 1 && mat[i + w])) out.set([...outline, 255], i * 4);
    }
  }
  return out;
}

/* ---------- PNG (indexed when it fits) ---------- */
const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; };
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length); b.copy(o, 4); o.writeUInt32BE(crc(b), b.length + 4); return o; };
export function png(rgba, w, h) {
  const count = new Map();
  for (let i = 0; i < w * h; i++) if (rgba[i * 4 + 3]) { const k = rgba[i * 4] << 16 | rgba[i * 4 + 1] << 8 | rgba[i * 4 + 2]; count.set(k, (count.get(k) || 0) + 1); }
  // Merge the rarest colours into their nearest neighbour until 255 remain.
  const cols = [...count].sort((a, b) => b[1] - a[1]).map(c => c[0]), keep = cols.slice(0, 255), map = new Map(keep.map((c, i) => [c, i + 1]));
  const near = c => { let b = 0, bd = 1e9; keep.forEach((k, i) => { const d = 2 * ((k >> 16) - (c >> 16)) ** 2 + 4 * ((k >> 8 & 255) - (c >> 8 & 255)) ** 2 + 3 * ((k & 255) - (c & 255)) ** 2; if (d < bd) { bd = d; b = i; } }); return b + 1; };
  for (const c of cols.slice(255)) map.set(c, near(c));
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; raw[y * (w + 1) + 1 + x] = rgba[i + 3] ? map.get(rgba[i] << 16 | rgba[i + 1] << 8 | rgba[i + 2]) : 0; }
  const head = Buffer.alloc(13); head.writeUInt32BE(w); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 3;
  return { colours: cols.length, data: Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('PLTE', Buffer.from([0, 0, 0, ...keep.flatMap(c => [c >> 16, c >> 8 & 255, c & 255])])), chunk('tRNS', Buffer.from([0])), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]) };
}
