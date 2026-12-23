// Renders every model into one indexed-colour sprite sheet plus a small lookup table.
import { render, paint, png } from './sdf.mjs';
import * as M from './models.mjs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import os from 'node:os';
const AW = 1024;

// One job = one render, painted with one or more colour tables.
function run([group, key, frame, opts, mats]) {
  const prims = group === 'ITEMS' ? M.ITEMS[key] : group === 'PROCTOR' ? M.PROCTOR(frame) : M[group][key](frame);
  const img = render(prims, opts);
  return mats.map(m => paint(img, m));
}
if (!isMainThread && workerData?.bakeJobs) parentPort.postMessage(workerData.bakeJobs.map(([i, j]) => [i, run(j)]));
function runAll(jobs) {
  const n = Math.max(1, Math.min(os.cpus().length, 16)), lots = Array.from({ length: n }, () => []);
  jobs.forEach((j, i) => lots[i % n].push([i, j]));
  const out = [];
  return Promise.all(lots.map(l => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { bakeJobs: l } }); w.on('message', r => { for (const [i, v] of r) out[i] = v; ok(); }); w.on('error', no); }))).then(() => out);
}

export async function bake() {
  const cells = { 32: [], 64: [], 16: [] }, map = {}, jobs = [], sheets = [];
  // names: one sprite name per colour table
  const add = (names, size, list) => { const first = jobs.length; jobs.push(...list); names.forEach((n, t) => sheets.push([n, size, first, list.length, t])); };
  const walk = [0, 1, 2, 3].map(i => i * Math.PI / 2 + .001), small = { w: 32, ax: 16, ay: 23 };
  for (const h in M.HEROES) { // 8 directions x (4 walk, wind-up, release)
    const fr = [];
    for (let d = 0; d < 8; d++) for (const f of [...walk.map(p => ({ p, a: 0 })), { p: 1, a: 1 }, { p: 1, a: 2 }]) fr.push(['HEROES', h, f, { ...small, dir: d, scale: .86 }, [M.HERO_MATS[h]]]);
    add([h], 32, fr);
    add([h + '_big'], 64, [2, 1, 0, 7, 6, 5, 4, 3].map(d => ['HEROES', h, { p: .5, a: 0 }, { w: 64, ax: 32, ay: 55, dir: d, scale: 1.72, elev: 28 }, [M.HERO_MATS[h]]]));
  }
  const FS = { skitter: .82, gulper: .85, magpie: .82, auditor: .9 };
  for (const k in M.FOES) {
    const fr = []; for (let d = 0; d < 8; d++) for (const p of walk) fr.push(['FOES', k, { p, a: 0 }, { ...small, dir: d, scale: FS[k] || .84 }, M.FOE_MATS[k]]);
    add(M.FOE_MATS[k].map((_, t) => k + (t + 1)), 32, fr);
  }
  for (const b in M.BOSSES) { const fr = []; for (let d = 0; d < 8; d++) for (const p of walk) fr.push(['BOSSES', b, { p, a: 0 }, { w: 64, ax: 32, ay: 42, dir: d, scale: b === 'chief' ? 1.42 : 1.6 }, [M.BOSS_MATS[b]]]); add(['boss_' + b], 64, fr); }
  for (const k in M.DENS) add(['den_' + k], 32, [0, 1, 2].map(t => ['DENS', k, t + 1, { w: 32, ax: 16, ay: 22, scale: k === 'glint' ? .74 : .98 }, [M.DEN_MATS(t)]]));
  const FL = { w: 32, ax: 16, ay: 20, scale: .92 };
  for (const k in M.ITEMS) add([k], 32, [['ITEMS', k, 0, FL, [M.ITEM_MATS]]]);
  for (const k of ['pie', 'cheese', 'soup', 'roast']) add(['bad_' + k], 32, [['ITEMS', k, 0, FL, [{ ...M.ITEM_MATS, ...M.POISON }]]]);
  for (const k in M.SHOTS) add(['s_' + k], 16, [0, 1, 2, 3].map(i => ['SHOTS', k, i, { w: 16, ax: 8, ay: 10, scale: 1.05 }, [M.ITEM_MATS]]));
  add(['proctor'], 64, [{ m: 0 }, { m: 1 }, { m: 2 }, { m: 0, blink: 1 }].map(f => ['PROCTOR', '', f, { w: 64, ax: 32, ay: 66, scale: 1.72, elev: 16 }, [M.PROCTOR_MATS]]));

  const done = await runAll(jobs);
  for (const [n, size, first, len, t] of sheets) { map[n] = [size, cells[size].length, len]; for (let i = 0; i < len; i++) cells[size].push(done[first + i][t]); }

  const y0 = {}; let y = 0; for (const s of [64, 32, 16]) { y0[s] = y; y += Math.ceil(cells[s].length / (AW / s)) * s; }
  const out = new Uint8Array(AW * y * 4);
  for (const s of [64, 32, 16]) cells[s].forEach((c, i) => { const X = i % (AW / s) * s, Y = y0[s] + (i / (AW / s) | 0) * s; for (let r = 0; r < s; r++) out.set(c.subarray(r * s * 4, (r + 1) * s * 4), ((Y + r) * AW + X) * 4); });
  const img = png(out, AW, y);
  return { png: img.data, colours: img.colours, w: AW, h: y, y0, map, raw: out };
}
