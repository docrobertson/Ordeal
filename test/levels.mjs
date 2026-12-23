// Checks that every floor can be finished: node test/levels.mjs
import fs from 'node:fs';
const src = ['01-util', '02-data', '04-levels'].map(f => fs.readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8')).join('\n');
const A = new Function(src + '; return { HAND, fromHand, genLevel, flood, gateGroups, Rng, FLOOR, WALL, GATE, CRACK, TRAP };')();
let bad = 0, n = 0; const plans = {};
function check(L, label) {
  n++; const { W, H } = L, key = (x, y) => y * W + x, fail = m => { bad++; console.log('FAIL', label, m); }, g = L.grid;
  for (const o of [...L.items, ...L.dens, ...L.foes, ...L.exits]) if (g[key(o.x, o.y)] !== A.FLOOR) fail(`${o.t || o.k || 'exit'} inside a wall at ${o.x},${o.y}`);
  if (g[key(...L.start)] !== A.FLOOR) fail('start in wall'); if (!L.exits.length) fail('no exit');
  // Worst case player: opens gates in the least helpful order, never breaks cracks. Plates, keys and teleporters count once reached.
  const M = { ...L, grid: g.slice() }; for (const d of L.dens) M.grid[key(d.x, d.y)] = 9; let keys = 0; const got = new Set(); let traps = false, starts = [L.start], at;
  for (let guard = 0; guard < 60; guard++) {
    at = starts.map(s => A.flood(M, ...s)); const seen = (x, y) => at.some(d => d[key(x, y)] >= 0); let more = false;
    for (const i of L.items) if (i.t === 'key' && seen(i.x, i.y) && !got.has(i)) { got.add(i); keys++; }
    if (!traps && L.plates.some(p => seen(...p))) { traps = more = true; M.grid = M.grid.map(c => (c === A.TRAP ? 0 : c)); }
    if (L.tele.some(t => seen(...t))) for (const t of L.tele) if (!seen(...t)) { starts.push(t); more = true; }
    if (more) continue; if (L.exits.some(e => e.by === 1 && seen(e.x, e.y))) return;
    const gate = A.gateGroups(M).find(G => G.some(i => [1, -1, W, -W].some(o => seen((i + o) % W, (i + o) / W | 0)))); if (!gate || !keys) return fail(`stuck: ${gate ? 'no key left' : 'exit walled off'}`); keys--; for (const i of gate) M.grid[i] = 0;
  }
}
A.HAND.forEach((h, i) => { for (const p of [false, true]) check(A.fromHand(h, i + 1, p, A.Rng(5)), `hand ${i + 1} ${p ? 'tall' : 'wide'}`); });
for (let s = 1; s <= 1500; s++) { const f = 1 + s % 24, v = { portrait: s % 2 === 0, small: s % 3 === 0 }, mode = s % 5 < 2 ? 'classic' : 'mayhem', L = A.genLevel(f, v, mode, s * 991); check(L, `gen seed ${s} floor ${f} ${L.plan} ${mode}`); const k = L.plan || L.kind, q = plans[k] ||= { n: 0, dens: 0, foes: 0, items: 0, W: 0, H: 0 }; q.n++; q.dens += L.dens.length; q.foes += L.foes.length; q.items += L.items.length; }
for (const k in plans) { const q = plans[k]; console.log(k.padEnd(8), 'floors', q.n, 'dens', (q.dens / q.n).toFixed(1), 'monsters', (q.foes / q.n).toFixed(0), 'items', (q.items / q.n).toFixed(0)); }
console.log(`${n} floors checked, ${bad} unfinishable`); process.exit(bad ? 1 : 0);
