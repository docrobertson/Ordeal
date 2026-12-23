/* ---------- small helpers ---------- */
const TILE = 24, TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const irnd = (a, b) => Math.floor(rnd(a, b + 1)), chance = p => Math.random() < p, pick = a => a[Math.floor(Math.random() * a.length)];
const DIR8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([x, y]) => { const l = Math.hypot(x, y); return [x / l, y / l]; });
const dirOf = (x, y) => (Math.round(Math.atan2(y, x) / (Math.PI / 4)) + 8) & 7;
const cap = s => s[0].toUpperCase() + s.slice(1);
// Seeded generator so a floor can be rebuilt from its number.
function Rng(seed) {
  let s = seed >>> 0 || 1;
  const f = () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { f, i: (a, b) => a + Math.floor(f() * (b - a + 1)), p: x => f() < x, pick: a => a[Math.floor(f() * a.length)], shuffle: a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } };
}
