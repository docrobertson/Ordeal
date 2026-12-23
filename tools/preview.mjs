// node tools/preview.mjs out.png name[:from:count] ...  -> enlarged contact sheet for eyeballing art
import fs from 'node:fs'; import { bake } from './bake.mjs'; import { png } from './sdf.mjs';
const cache = process.env.SHEET || new URL('../.sheet.json', import.meta.url).pathname; let b;
if (process.env.FRESH || !fs.existsSync(cache)) { console.time('bake'); b = await bake(); console.timeEnd('bake'); fs.writeFileSync(cache, JSON.stringify({ ...b, png: 0, raw: Buffer.from(b.raw).toString('base64') })); console.log('sheet', b.w, b.h, 'png', b.png.length, 'colours', b.colours); b.raw = Buffer.from(b.raw); }
else { b = JSON.parse(fs.readFileSync(cache)); b.raw = Buffer.from(b.raw, 'base64'); }
const Z = +process.env.Z || 3, [out, ...rows] = process.argv.slice(2), W = 1000;
const lines = rows.map(r => { const [n, f = 0, c] = r.split(':'), [s, base, cnt] = b.map[n]; return { s, base: base + +f, n: Math.min(+c || cnt, Math.floor(W / Z / s)) }; });
const H = lines.reduce((a, l) => a + l.s * Z, 0), o = new Uint8Array(W * H * 4); let y = 0;
for (const l of lines) { for (let i = 0; i < l.n; i++) { const k = l.base + i, sx = k % (b.w / l.s) * l.s, sy = b.y0[l.s] + (k / (b.w / l.s) | 0) * l.s; for (let py = 0; py < l.s * Z; py++) for (let px = 0; px < l.s * Z; px++) { const q = ((sy + (py / Z | 0)) * b.w + sx + (px / Z | 0)) * 4, t = ((y + py) * W + i * l.s * Z + px) * 4; o.set(b.raw[q + 3] ? b.raw.subarray(q, q + 4) : [118, 104, 96, 255], t); } } y += l.s * Z; }
fs.writeFileSync(out, png(o, W, H).data);
