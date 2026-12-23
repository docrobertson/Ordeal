/* ---------- the simulation. Distances are in tiles, times in seconds, fixed 60 Hz steps ---------- */
const G = { mode: 'title', floor: 0, L: null, players: [], foes: [], dens: [], shots: [], drops: [], parts: [], texts: [], booms: [], bolts: [], barrels: [], t: 0, rule: null, shake: 0, flash: 0, fade: 0, combo: 0, comboT: 0, comboBest: 0, frenzy: 0, seen: {}, pleas: 0, over: false, itemAt: new Map(), objAt: new Map(), kills: 0, quiet: 0 };
const RT = .42; // how far a figure reaches for pickups, plus its own radius
const small = () => Math.min(innerWidth, innerHeight) < 600, portrait = () => innerHeight > innerWidth;
const mayhem = () => G.mode === 'mayhem', rule = r => G.rule === r, live = () => G.players.filter(p => !p.dead && !p.out), hname = p => HEROES[p.hero].name;
const code = (x, y) => (x < 0 || y < 0 || x >= G.L.W || y >= G.L.H ? WALL : G.L.grid[y * G.L.W + x]), tkey = (x, y) => y * G.L.W + x;
const solid = (x, y) => code(x, y) !== FLOOR || G.objAt.has(tkey(x, y));

function newPlayer(hero, devs, i) { return { id: i, hero, devs, x: 0, y: 0, vx: 0, vy: 0, r: .33, dir: 2, hp: 800, max: 800, score: 0, keys: 0, jars: 0, up: { spd: 0, dmg: 0, armour: 0, shotSpd: 0, magic: 0, melee: 0 }, perks: {}, ball: 0, cloak: 0, egg: 0, cd: 0, mcd: 0, walk: 0, atk: 0, stun: 0, inv: 0, dash: 0, dashCd: 0, flash: 0, warn: 0, inflight: 0, throws: 0, killN: 0, loot: 0, gateT: 0, teleT: 0 }; }
function startRun(mode, picks) {
  Object.assign(G, { mode, floor: 0, players: picks.map((p, i) => newPlayer(p.hero, p.devs, i)), seen: {}, pleas: 0, over: false, rule: null, combo: 0, comboBest: 0, kills: 0, frenzy: 0 });
  for (const p of G.players) if (mode === 'mayhem') { p.jars = 1; p.hp = p.max = 700; }
  startFloor(1);
}
function startFloor(n) {
  const view = { portrait: portrait(), small: small() }, L = makeLevel(n, view, G.mode); G.floor = n; G.L = L; G.quiet = 0; G.idleSaid = 0; G.time = 0; G.lingerT = 100; G.boss = null; G.birdT = rnd(35, 70); G.over = false; G.denN = L.dens.length; G.clock = L.kind === 'recess' ? 30 : 0; G.combo = 0;
  G.rule = mayhem() && L.kind === 'normal' && n > 1 && (n % 5 !== 1 || n > 6) && chance(.72) ? pick(Object.keys(RULES).filter(r => r !== G.lastRule)) : null; if (G.rule) G.lastRule = G.rule;
  // Mayhem will not let you simply run for it: break half the dens and the way out opens.
  G.need = mayhem() && L.kind === 'normal' ? Math.min(L.dens.length, Math.max(2, Math.ceil(L.dens.length * .5))) : 0; if (G.need) for (const e of L.exits) e.sealed = true; G.sealT = 0;
  populate(L); const [sx, sy] = L.start; let k = 0;
  for (const p of G.players) { p.out = false; if (p.dead && mayhem()) { p.dead = false; p.hp = p.max * .4; } if (p.dead) continue; const o = [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [0, -1]].filter(([a, b]) => !solid(sx + a, sy + b)), [a, b] = o[k++ % o.length]; Object.assign(p, { x: sx + a + .5, y: sy + b + .5, vx: 0, vy: 0, inv: 1.5, stun: 0, dash: 0, inflight: 0, loot: 0, teleT: 1 }); }
  if (n > 1 || G.mode === 'title') setView(); else setView(); camSnap(); G.fade = 1;
  if (G.mode === 'title') return;
  UI.banner(L.kind === 'recess' ? 'Recess' : `Floor ${n}`, G.rule ? RULES[G.rule].name : L.title, G.rule ? RULES[G.rule].what : '');
  const h = hname(pick(live()) || G.players[0]);
  if (L.kind === 'boss') { Proctor.say('boss.' + L.boss, { h }, { p: 5, gap: 0 }); Snd.music('boss'); Snd.sfx('roar'); }
  else { Snd.music(L.kind === 'recess' ? 'recess' : G.mode); if (L.kind === 'recess') Proctor.say('recess', {}, { p: 5, gap: 0 }); else if (n === 1) Proctor.say(mayhem() ? 'startMayhem' : 'startClassic', { h }, { p: 5, gap: 0 }); else if (G.rule) Proctor.say('rule.' + G.rule, { h }, { p: 5, gap: 0 }); else if (L.quip) Proctor.speak(L.quip.replace('{h}', h), 5); else Proctor.say('floor', { n, h }, { p: 5, gap: 0 }); }
}
function setView() { const s = small(), base = portrait() ? (s ? 268 : 300) : s ? 262 : 292; R3.want = Math.round(base * (mayhem() ? 1.12 : 1) * (G.players.length > 1 ? 1.12 : 1)); UI.layout(); }
function populate(L) {
  G.foes = []; G.shots = []; G.drops = []; G.parts = []; G.texts = []; G.booms = []; G.bolts = []; G.itemAt = new Map(); G.objAt = new Map(); G.dens = []; G.barrels = []; L.decals = [];
  for (const e of L.exits) L.decals.push({ t: e.sealed ? 'sealed' : e.by > 1 ? 'skip' : 'exit', x: e.x, y: e.y }); for (const [x, y] of L.plates) L.decals.push({ t: 'plate', x, y }); for (const [x, y] of L.stuns) L.decals.push({ t: 'stun', x, y }); for (const [x, y] of L.tele) L.decals.push({ t: 'tele', x, y });
  for (let i = 0; i < L.W * L.H * .004; i++) { const x = irnd(1, L.W - 2), y = irnd(1, L.H - 2); if (!L.grid[y * L.W + x] && !L.decals.some(d => d.x === x && d.y === y)) L.decals.push({ t: 'bones', x, y }); }
  if (rule('sale')) for (let i = 0, t = 0; i < 26 && t < 400; t++) { const x = irnd(2, L.W - 3), y = irnd(2, L.H - 3); let ok = Math.hypot(x - L.start[0], y - L.start[1]) > 4 && !L.exits.some(e => Math.hypot(e.x - x, e.y - y) < 2) && !L.items.some(o => o.x === x && o.y === y); for (let b = -1; b < 2 && ok; b++) for (let a = -1; a < 2; a++) if (L.grid[(y + b) * L.W + x + a] || L.barrels.some(q => q[0] === x + a && q[1] === y + b) || L.dens.some(q => q.x === x + a && q.y === y + b)) ok = false; if (ok) { L.barrels.push([x, y]); i++; } }
  for (const i of L.items) G.itemAt.set(i.y * L.W + i.x, { t: i.t, x: i.x + .5, y: i.y + .5 });
  for (const d of L.dens) { const k = rule('moult') ? 'skitter' : d.k, o = { k, tier: d.tier, hp: d.tier * (mayhem() ? 5 : 4), x: d.x + .5, y: d.y + .5, cd: rnd(.5, 2.5), flash: 0, den: 1 }; G.dens.push(o); G.objAt.set(d.y * L.W + d.x, o); }
  for (const [x, y] of L.barrels) { const o = { barrel: 1, x: x + .5, y: y + .5, live: chance(.8) }; G.barrels.push(o); G.objAt.set(y * L.W + x, o); }
  let n = 0; for (const f of L.foes) { if (rule('giant') && n++ % 3) continue; const k = rule('moult') && f.k !== 'auditor' ? 'skitter' : f.k; addFoe(k, f.tier, f.x + .5, f.y + .5, { elite: rule('giant') || (mayhem() && f.k !== 'auditor' && chance(.03 + G.floor * .003)) }); if (rule('moult') && k === 'skitter' && !solid(f.x + 1, f.y)) addFoe(k, f.tier, f.x + 1.5, f.y + .5); }
  if (L.boss) G.boss = addFoe(L.boss, 1, L.bossAt[0] + .5, L.bossAt[1] + .5);
  L.torches = []; for (let y = 1; y < L.H - 1; y++) for (let x = 1; x < L.W - 1; x++) if (L.grid[y * L.W + x] === WALL && L.grid[(y + 1) * L.W + x] === FLOOR && hash(x * 7 + G.floor, y * 13) > .9 && !L.torches.some(t => Math.hypot(t[0] - x, t[1] - y) < 4)) L.torches.push([x, y]);
  hashFoes(); R3.level(L); field(true);
}

/* ----- crowds ----- */
let cellHead = new Int16Array(1), cellNext = new Int16Array(2048);
function hashFoes() { const n = G.L.W * G.L.H; if (cellHead.length !== n) cellHead = new Int16Array(n); cellHead.fill(-1); G.foes.forEach((m, i) => { const c = tkey(m.x | 0, m.y | 0); cellNext[i] = cellHead[c]; cellHead[c] = i; }); }
function near(x, y, R, f) { const x0 = Math.max(0, Math.floor(x - R)), x1 = Math.min(G.L.W - 1, Math.floor(x + R)), y0 = Math.max(0, Math.floor(y - R)), y1 = Math.min(G.L.H - 1, Math.floor(y + R)); for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) for (let k = cellHead[tkey(i, j)]; k >= 0; k = cellNext[k]) { const m = G.foes[k]; if (m && !m.gone && f(m)) return m; } return null; }
function addFoe(k, tier, x, y, o = {}) {
  if (G.foes.length > 1900) return null; const D = FOES[k], np = Math.max(1, G.players.length); let hp = D.hp * (D.boss || k === 'auditor' || k === 'magpie' ? 1 : tier); if (D.boss) hp *= 1.35 * (1 + (G.floor / 5 - 1) * .7) * (.7 + np * .3); if (o.elite) hp *= rule('giant') ? 3 : 6;
  const m = { k, D, tier: D.boss || k === 'auditor' || k === 'magpie' ? 1 : tier, x, y, r: D.r * (o.elite ? 1.25 : 1), hp, max: hp, dir: irnd(0, 7), ph: rnd(4), cd: rnd(.6, 2.4), flash: 0, jit: 0, jx: 0, jy: 0, kx: 0, ky: 0, slow: 0, born: o.born ? .28 : 0, elite: !!o.elite, seeT: rnd(.3), see: false, drained: 0, st: 0, stT: 2, blinkT: rnd(3), tick: 0 };
  G.foes.push(m); return m;
}
// Breadth-first distance to the nearest player: lets Mayhem monsters find their way round corners.
let ff = null, ffT = 0;
function field(force) { if (!force && (ffT -= 1 / 60) > 0) return; ffT = .25; const { W, H } = G.L; if (!ff || ff.length !== W * H) ff = new Int16Array(W * H); ff.fill(-1); const q = []; for (const p of live()) if (!p.cloak) { const i = tkey(p.x | 0, p.y | 0); if (ff[i] < 0) { ff[i] = 0; q.push(i); } } for (let i = 0; i < q.length; i++) { const c = q[i], x = c % W, y = c / W | 0; for (const [a, b] of ADJ4) { const n = c + a + b * W; if (ff[n] < 0 && !solid(x + a, y + b)) { ff[n] = ff[c] + 1; q.push(n); } } } }
function los(ax, ay, bx, by) { const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d * 2.5); for (let i = 1; i < n; i++) if (code(Math.floor(lerp(ax, bx, i / n)), Math.floor(lerp(ay, by, i / n)))) return false; return true; }

/* ----- moving about ----- */
function slide(e, dx, dy, r = e.r) { // axis by axis against walls; returns 1 = blocked in x, 2 = in y
  let hit = 0; const pts = r > .5 ? [-1, 0, 1] : [-1, 1], q = r - .01;
  if (dx) { const nx = e.x + dx, tx = Math.floor(nx + Math.sign(dx) * r); if (pts.some(s => solid(tx, Math.floor(e.y + s * q)))) { hit |= 1; e.x = dx > 0 ? Math.min(nx, Math.max(e.x, tx - r - .001)) : Math.max(nx, Math.min(e.x, tx + 1 + r + .001)); } else e.x = nx; }
  if (dy) { const ny = e.y + dy, ty = Math.floor(ny + Math.sign(dy) * r); if (pts.some(s => solid(Math.floor(e.x + s * q), ty))) { hit |= 2; e.y = dy > 0 ? Math.min(ny, Math.max(e.y, ty - r - .001)) : Math.max(ny, Math.min(e.y, ty + 1 + r + .001)); } else e.y = ny; }
  return hit;
}
const touching = (a, b, pad = 0) => Math.abs(a.x - b.x) < a.r + b.r + pad && Math.abs(a.y - b.y) < a.r + b.r + pad;
function foeStep(m, dx, dy) { // refuses to walk into another monster or a player, so crowds queue up
  const go = (ax, ay) => { const X = m.x + ax, Y = m.y + ay, blocker = near(X, Y, m.r + .9, o => o !== m && !o.D.boss && Math.abs(o.x - X) < (o.r + m.r) * .86 && Math.abs(o.y - Y) < (o.r + m.r) * .86 && Math.hypot(o.x - X, o.y - Y) < Math.hypot(o.x - m.x, o.y - m.y)); if (blocker && !m.D.boss) return 1; for (const p of G.players) if (!p.dead && !p.out && Math.abs(p.x - X) < p.r + m.r && Math.abs(p.y - Y) < p.r + m.r && Math.hypot(p.x - X, p.y - Y) < Math.hypot(p.x - m.x, p.y - m.y)) return 1; return slide(m, ax, ay) ? 1 : 0; };
  return (dx ? go(dx, 0) : 0) + (dy ? go(0, dy) * 2 : 0);
}

/* ----- effects ----- */
function burst(x, y, c, n = 10, o = {}) { for (let i = 0; i < n && G.parts.length < 700; i++) { const a = rnd(TAU), s = rnd(.4, o.s || 3.4); G.parts.push({ x, y, z: o.z || 8, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .8, vz: rnd(20, o.vz || 95), t: rnd(.25, o.t || .6), T: .6, size: o.size || pick([1, 2, 2, 3]), c, glow: o.glow || 0, g: o.g === undefined ? 260 : o.g }); } }
function text(x, y, s, c = [255, 240, 200]) { if (G.texts.length < 26) G.texts.push({ x, y, s: String(s), c, t: .9 }); }
const quake = v => { G.shake = Math.min(9, Math.max(G.shake, v)); };
function boom(x, y, r, dmg, p, hurtP = 1, delay = 0) { G.booms.push({ x, y, r, dmg, p, hurtP, t: delay }); }
function blast(b) {
  Snd.sfx('boom'); quake(b.r * 2.2); burst(b.x, b.y, [255, 170, 60], 16, { s: b.r * 5, glow: 1, size: 3, vz: 60 }); burst(b.x, b.y, [255, 90, 40], 10, { s: b.r * 4, glow: 1, size: 2 }); burst(b.x, b.y, [90, 70, 80], 8, { s: b.r * 2, size: 3, g: -20, t: .9 }); G.bolts.push({ ring: 1, x: b.x, y: b.y, r: b.r, t: .22, T: .22, c: [255, 210, 120] });
  for (const m of G.foes) if (!m.gone && Math.hypot(m.x - b.x, m.y - b.y) < b.r + m.r) hitFoe(m, b.dmg, b.p, Math.atan2(m.y - b.y, m.x - b.x), 7);
  for (const d of G.dens.slice()) if (Math.hypot(d.x - b.x, d.y - b.y) < b.r + .5) hitDen(d, b.dmg, b.p); for (const q of G.barrels.slice()) if (Math.hypot(q.x - b.x, q.y - b.y) < b.r + .4) popBarrel(q, b.p);
  for (let y = Math.floor(b.y - b.r); y <= b.y + b.r; y++) for (let x = Math.floor(b.x - b.r); x <= b.x + b.r; x++) if (code(x, y) === CRACK) breakWall(x, y);
  if (b.hurtP) for (const p of live()) if (Math.hypot(p.x - b.x, p.y - b.y) < b.r) hurt(p, b.hurtP * 22);
}
function popBarrel(q, p) { const i = G.barrels.indexOf(q); if (i < 0) return; G.barrels.splice(i, 1); G.objAt.delete(tkey(q.x | 0, q.y | 0)); if (q.live) boom(q.x, q.y, 2.1, 10, p, 1, .07); else { Snd.sfx('crack'); burst(q.x, q.y, [160, 100, 60], 12); G.drops.push(drop(chance(.4) ? 'cookie' : 'coin', q.x, q.y)); } }
const drop = (t, x, y) => ({ t, x, y, z: 6, vz: 70, vx: rnd(-1.4, 1.4), vy: rnd(-1.4, 1.4), age: 0 });
function clearTiles(list) { let a = 99, b = 99, c = 0, d = 0; for (const i of list) { G.L.grid[i] = FLOOR; const x = i % G.L.W, y = i / G.L.W | 0; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); burst(x + .5, y + .5, [170, 150, 140], 5); } R3.patch(a, b, c, d); field(true); }
function breakWall(x, y) { clearTiles([tkey(x, y)]); Snd.sfx('crack'); quake(2); Proctor.say('secret', {}, { gap: 25, chance: .7 }); }
function openAll() { const g = []; G.L.grid.forEach((c, i) => c === GATE && g.push(i)); if (g.length) clearTiles(g); }
function openGate(p, i) { const g = gateGroups(G.L).find(q => q.includes(i)); if (!g) return; clearTiles(g); Snd.sfx('gate'); if (p) { p.keys--; Proctor.say('gate', { h: hname(p) }, { gap: 20, chance: .45 }); } }

/* ----- hurting things ----- */
const mult = () => (rule('double') ? 2 : 1) * (mayhem() ? 1 + Math.min(4, Math.floor(G.combo / 15) * .5) : 1);
function award(p, n) { if (p) p.score += Math.round(n * mult()); }
function hitFoe(m, dmg, p, ang, kb = 2.5) {
  if (m.gone || m.born > .1) return false; if (m.D.immune) { m.flash = .5; Snd.sfx('wall'); if (mayhem()) m.slow = .4; m.kx = Math.cos(ang) * 1.5; m.ky = Math.sin(ang) * 1.5; if (dmg < 20) return true; }
  m.hp -= dmg; m.flash = 1; if (!m.D.boss) { m.kx += Math.cos(ang) * kb / (m.elite ? 3 : 1); m.ky += Math.sin(ang) * kb / (m.elite ? 3 : 1); }
  if (p && p.perks.chill) m.slow = 1.6; if (m.hp <= 0) killFoe(m, p); else { Snd.sfx('hit'); burst(m.x, m.y, m.D.goo, 3); } return true;
}
function killFoe(m, p) {
  if (m.gone) return; m.gone = true; G.kills++; const big = m.D.boss || m.elite; Snd.sfx(FXN(m.k)); burst(m.x, m.y, m.D.goo, big ? 34 : G.parts.length > 350 ? 4 : 9, { s: big ? 6 : 3.4 }); award(p, m.D.score * (m.D.boss ? 1 : m.tier) * (m.elite ? 5 : 1)); G.quiet = 0;
  if (chance(.1) && !m.D.boss && G.L.decals.length < 160) { const x = m.x | 0, y = m.y | 0; if (!code(x, y) && !G.L.decals.some(d => d.x === x && d.y === y)) { const [r, g, b] = m.D.goo.map(v => v * .5 | 0), d = { t: 'splat', x, y, c: (255 << 24 | b << 16 | g << 8 | r) >>> 0 }; G.L.decals.push(d); G.dirty = (G.dirty || []); G.dirty.push(d); } }
  if (m.k === 'magpie' && m.loot) { G.drops.push(Object.assign(drop(m.loot, m.x, m.y), { real: 1 })); Proctor.say('stealBack', {}, { gap: 5 }); } if (m.k === 'auditor') { award(p, 1000); text(m.x, m.y, 2000, [255, 210, 80]); Proctor.say('auditorDead', {}, { p: 3, gap: 10 }); }
  if (m.D.boss) { G.boss = null; G.combo += 20; quake(9); G.flash = .8; Snd.sfx('den'); for (let i = 0; i < 6; i++) boom(m.x + rnd(-1.5, 1.5), m.y + rnd(-1.5, 1.5), 1.2, 6, null, 0, i * .13); for (let i = 0; i < 16; i++) G.drops.push(drop(i % 3 ? 'coin' : 'cookie', m.x, m.y)); unseal(); for (const f of G.foes) if (!f.gone) boom(f.x, f.y, .5, 40, null, 0, rnd(.2, .9)); Proctor.say('bossDead', {}, { p: 5, gap: 0 }); Snd.music('mayhem'); }
  if (!mayhem()) return;
  if (p) { G.combo++; G.comboT = 2.8; G.comboBest = Math.max(G.comboBest, G.combo); if ([25, 60, 100, 150, 200, 300].includes(G.combo)) Proctor.say('combo', { n: G.combo }, { p: 2, gap: 6 }); if (G.combo % 75 === 0) { G.frenzy = 7; Snd.sfx('frenzy'); G.flash = .3; UI.toast('Frenzy!'); Proctor.say('frenzy', { h: hname(p) }, { p: 3, gap: 10 }); }
    p.killN++; if (p.perks.leech && p.killN % 10 === 0) heal(p, 12 * p.perks.leech); if (p.perks.boom && chance(.12 * p.perks.boom)) boom(m.x, m.y, 1.5, 4, p, 0, .05); }
  if (rule('volatile') && !m.D.boss) boom(m.x, m.y, 1.25, 3, p, .5, .14);
  if (m.elite) { for (let i = 0; i < 5; i++) G.drops.push(drop(i < 2 ? 'cookie' : 'coin', m.x, m.y)); quake(3); } else if (G.drops.length < 90) { const r = Math.random(); if (r < .045) G.drops.push(drop('cookie', m.x, m.y)); else if (r < .19) G.drops.push(drop('coin', m.x, m.y)); }
}
function unseal() { for (const e of G.L.exits) e.sealed = false; for (const d of G.L.decals) if (d.t === 'sealed') { d.t = G.L.exits.some(e => e.x === d.x && e.y === d.y && e.by > 1) ? 'skip' : 'exit'; (G.dirty ||= []).push(d); } }
const FXN = k => (k === 'auditor' ? 'storm' : FOES[k].boss ? 'boom' : k);
function hitDen(d, dmg, p) {
  if (d.gone) return; d.hp -= dmg; d.flash = 1; G.quiet = 0; const per = mayhem() ? 5 : 4; burst(d.x, d.y, [170, 130, 100], 4); if (d.hp > 0) { d.tier = Math.ceil(d.hp / per); Snd.sfx('denhit'); return; }
  d.gone = true; G.dens.splice(G.dens.indexOf(d), 1); G.objAt.delete(tkey(d.x | 0, d.y | 0)); Snd.sfx('den'); quake(3.5); burst(d.x, d.y, [150, 110, 80], 26, { s: 5 }); burst(d.x, d.y, FOES[d.k].goo, 12); award(p, 100); text(d.x, d.y, 100 * mult()); field(true);
  if (mayhem()) for (let i = 0; i < 4; i++) G.drops.push(drop(i ? 'coin' : 'cookie', d.x, d.y));
  if (G.need > 0 && --G.need === 0) { unseal(); openAll(); Snd.sfx('gate'); UI.toast('The way out is open'); Proctor.say('unsealed', {}, { p: 4, gap: 0 }); return; }
  if (!G.dens.length && G.denN > 2) { Proctor.say('densClear', {}, { p: 3, gap: 0 }); if (mayhem()) for (const q of live()) { award(q, 500); text(q.x, q.y, 500, [255, 210, 80]); heal(q, 60); } } else Proctor.say('denDead', {}, { gap: 26, chance: .35 });
}
function heal(p, n) { const b = p.hp; p.hp = mayhem() ? Math.min(p.max, p.hp + n) : p.hp + n; if (p.hp > 250) p.warn = 0; if (p.hp - b >= 1) text(p.x, p.y - .6, '+' + Math.round(p.hp - b), [120, 255, 150]); }
function hurt(p, n, raw) {
  if (p.dead || p.out || p.inv > 0 || p.egg > 0 || p.dash > 0 || G.mode === 'title') return; const H = HEROES[p.hero]; if (!raw) n *= 1 - Math.min(.75, H.armour + p.up.armour * .1 + (p.perks.coat || 0) * .13); if (mayhem()) n *= .95 + G.floor * .04;
  p.hp -= n; p.flash = 1; G.quiet = 0; Snd.sfx('hurt'); if (mayhem()) { quake(1.6); p.inv = .12; } burst(p.x, p.y, [220, 50, 50], 3); p.took = (p.took || 0) + n; if (p.took > 130) { p.took = 0; Proctor.say('hurt', { h: hname(p) }, { gap: 28, chance: .6 }); } if (p.hp <= 0) die(p);
}
function die(p) {
  if (p.dead) return; if (p.perks.spare) { p.perks.spare--; p.hp = 300; p.inv = 2; G.flash = .7; boom(p.x, p.y, 3.4, 14, p, 0); Proctor.say('spare', { h: hname(p) }, { p: 5, gap: 0 }); return; }
  p.hp = 0; p.dead = true; Snd.sfx('dead'); quake(5); burst(p.x, p.y, [230, 60, 60], 30, { s: 5 }); burst(p.x, p.y, [255, 255, 255], 12, { g: -40, t: 1.2, glow: 1 }); if (p.keys && !mayhem()) G.drops.push(Object.assign(drop('key', p.x, p.y), { real: 1 }));
  const left = G.players.some(q => !q.dead); Proctor.say(left ? 'dead' : 'over', { h: hname(p) }, { p: 6, gap: 0 }); if (!left) { G.over = true; Snd.music('over'); setTimeout(() => { if (G.over && UI.screen === 'play') UI.gameOver(); }, 1500); }
}
function plea() { // Classic's extra coin: everyone back on their feet for half the score
  G.pleas++; G.over = false; for (const p of G.players) { p.dead = false; p.hp = 800; p.score = Math.floor(p.score / 2); p.inv = 2.5; p.warn = 0; p.inflight = 0; } boomAll(G.players[0], 8); Snd.music(G.L.kind === 'recess' ? 'recess' : G.L.boss ? 'boss' : G.mode); Proctor.say('plea', {}, { p: 6, gap: 0 });
}

/* ----- things players do ----- */
function boomAll(p, power) { let n = 0; G.flash = 1; quake(7); Snd.sfx('storm'); const X = R3.vw / 2 / TILE + 1, Y = R3.vh / 2 / TILE + 1, cx = R3.cam.x / TILE, cy = R3.cam.y / TILE, on = o => Math.abs(o.x - cx) < X && Math.abs(o.y - cy) < Y; for (const m of G.foes.slice()) if (!m.gone && on(m)) { if (n < 14) G.bolts.push({ x: p.x, y: p.y, x2: m.x, y2: m.y, t: .3, T: .3, c: [190, 220, 255] }); const im = m.D.immune; if (im) { m.gone = true; m.gone = false; killFoe(m, p); n++; } else { hitFoe(m, power, p, Math.atan2(m.y - p.y, m.x - p.x)); if (m.gone) n++; } } for (const d of G.dens.slice()) if (on(d)) hitDen(d, Math.ceil(power / 2), p); return n; }
function useJar(p) {
  if (p.jars < 1 || p.dead || p.out) { if (p.jars < 1) Snd.sfx('back'); return; } p.jars--; p.atk = .3; G.quiet = 0; const pow = HEROES[p.hero].magic + p.up.magic * 1.5 + (p.perks.hoard || 0) * 3 + (mayhem() ? 3 + G.floor * .4 : 0), n = boomAll(p, pow); if (n < 4) Proctor.say('jarBad', { n: n || 'nothing', h: hname(p) }, { p: 2, gap: 12, chance: .8 }); else if (n > 11) Proctor.say('jarGood', { n, h: hname(p) }, { p: 2, gap: 15, chance: .8 });
}
function pickup(p, t, x, y) { // returns false to leave it where it is
  const h = hname(p), bad = t.startsWith('bad_'), f = bad ? t.slice(4) : t; G.quiet = 0;
  if (t === 'key') { if (p.keys >= 9) return false; p.keys++; Snd.sfx('key'); Proctor.say('key', { h }, { gap: 45, chance: .35 }); }
  else if (t === 'jar') { p.jars++; Snd.sfx('jar'); } else if (bad) { p.hp -= 50; p.flash = 1; Snd.sfx('bad'); text(x, y, -50, [160, 220, 70]); Proctor.say('foodBad', { h, f }, { p: 3, gap: 3 }); if (p.hp <= 0) die(p); }
  else if (FOOD.includes(t)) { const full = p.hp > (mayhem() ? p.max - 60 : 780); heal(p, mayhem() ? 160 : 100); Snd.sfx('food'); Proctor.say(full ? 'foodFull' : 'foodEat', { h, f }, { gap: 16, chance: full ? .8 : .5 }); }
  else if (t === 'cookie') { heal(p, 14); Snd.sfx('coin'); } else if (t === 'coin') { award(p, 25); p.loot += 25; Snd.sfx('coin'); }
  else if (POWERS[t]) { p.up[POWERS[t].stat]++; Snd.sfx('power'); UI.toast(`${POWERS[t].name}: ${POWERS[t].what}`); Proctor.say('power', { f: POWERS[t].name, h }, { p: 2, gap: 6, chance: .8 }); } else if (CHARMS[t]) { p[t] = CHARMS[t].t; Snd.sfx('power'); UI.toast(`${CHARMS[t].name}: ${CHARMS[t].what}`); Proctor.say('power', { f: CHARMS[t].name, h }, { p: 2, gap: 6, chance: .8 }); }
  else { const v = { coins: 100, goblet: 200, gem: 250, chest: 500 }[t] || 100; award(p, v); p.loot += v; text(x, y, v * mult(), [255, 214, 90]); Snd.sfx(t === 'coins' ? 'coin' : 'gem'); if (G.L.kind !== 'recess') Proctor.say('treasure', { h }, { gap: 50, chance: .25 }); }
  burst(x, y, [255, 230, 140], 5, { glow: 1, g: 0, size: 1 }); return true;
}
function shoot(p, a, o = {}) { const H = HEROES[p.hero], s = (H.shotSpd + p.up.shotSpd * 2.5) * (o.k || 1); G.shots.push({ x: p.x + Math.cos(a) * .3, y: p.y + Math.sin(a) * .3, vx: Math.cos(a) * s, vy: Math.sin(a) * s, p, spr: H.shot, ph: rnd(4), dmg: o.dmg, t: 2.2, bounce: o.bounce || 0, pierce: o.pierce || 0, hits: null }); p.inflight++; }
function fire(p, a) {
  const H = HEROES[p.hero], base = H.dmg + p.up.dmg; G.quiet = 0; p.atk = .2; p.dir = dirOf(Math.cos(a), Math.sin(a)); Snd.sfx(H.snd);
  const bounce = (p.ball > 0 ? 3 : 0) + (rule('rubber') ? 2 : 0) + (p.perks.bounce || 0);
  if (!mayhem()) { shoot(p, a, { dmg: base, bounce }); p.cd = .13; return; }
  const n = 1 + (p.perks.twin || 0), dmg = base * (1 + .35 * (p.perks.heavy || 0)), pierce = p.perks.pierce || 0; for (let i = 0; i < n; i++) shoot(p, a + (i - (n - 1) / 2) * .15, { dmg, bounce, pierce }); if (p.perks.back) shoot(p, a + Math.PI, { dmg, bounce, pierce }); p.cd = (H.dmg > 2 ? .34 : H.shotSpd > 14 ? .23 : .27) / (1 + .22 * (p.perks.quick || 0)) / (G.frenzy > 0 ? 2 : 1);
}
function aimNearest(p, range, cone, ang) { let best = null, bd = range; for (const m of [...G.foes, ...G.dens]) { if (m.gone || m.hid || m.D?.immune) continue; const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) + (m.den ? 1.5 : 0); if (d > bd || Math.abs(dx * TILE) > R3.vw / 2 || Math.abs(dy * TILE) > R3.vh / 2) continue; if (cone && Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - ang), Math.cos(Math.atan2(dy, dx) - ang))) > cone) continue; if (!los(p.x, p.y, m.x, m.y)) continue; bd = d; best = m; } return best && Math.atan2(best.y - p.y, best.x - p.x); }

function updPlayer(p, dt) {
  for (const k of ['cd', 'mcd', 'stun', 'inv', 'dash', 'dashCd', 'ball', 'cloak', 'egg', 'gateT', 'teleT', 'atk']) if (p[k] > 0) p[k] = Math.max(0, p[k] - dt); p.flash = Math.max(0, p.flash - dt * 6);
  if (!mayhem() && G.L.kind !== 'recess' && G.mode !== 'title') { p.hp -= dt; if (p.hp <= 0) return die(p); }
  if (p.hp < 200 && p.warn < 1) { p.warn = 1; Proctor.say('low', { h: hname(p) }, { p: 3, gap: 14 }); } if (p.hp < 90 && p.warn < 2) { p.warn = 2; Proctor.say('vlow', { h: hname(p) }, { p: 3, gap: 14 }); } if (p.hp < 200 && (p.beat = (p.beat || 0) - dt) < 0) { p.beat = p.hp < 90 ? .8 : 1.3; Snd.sfx('beat'); }
  const I = p.bot ? p.bot(p) : Input.for(p), H = HEROES[p.hero]; if (p.stun > 0) return; if (I.jar || (!mayhem() && I.dash)) useJar(p);
  let mx = I.x, my = I.y, m = Math.hypot(mx, my), aim = null; if (m < .25) mx = my = m = 0;
  if (mayhem()) { if (m > 1) { mx /= m; my /= m; } if (I.ax || I.ay) aim = Math.atan2(I.ay, I.ax); else if (Input.mouse.down && p.devs.includes('kb1')) aim = mouseAim(p); else if (I.fire) aim = p.devs.includes('kb1') && Input.mouseFresh() && !Input.T.used ? mouseAim(p) : aimNearest(p, 9, .5, p.dir * Math.PI / 4) ?? p.dir * Math.PI / 4; else if (Opt.auto !== false && p.devs.includes('touch') && Input.T.used) aim = aimNearest(p, 6.5); }
  else { if (m) { const d = dirOf(mx, my); [mx, my] = DIR8[d]; m = 1; p.dir = d; } if (I.fire) { aim = p.dir * Math.PI / 4; mx = my = m = 0; } else if (Opt.auto && p.devs.includes('touch') && Input.T.used && !p.inflight) { const a = aimNearest(p, 5, .4, p.dir * Math.PI / 4); if (a !== null) aim = p.dir * Math.PI / 4; } }
  if (m && aim === null) p.dir = dirOf(mx, my);
  if (aim !== null && p.cd <= 0 && (mayhem() || p.inflight < 1)) fire(p, aim); else if (aim !== null) p.dir = dirOf(Math.cos(aim), Math.sin(aim));
  if (mayhem() && I.dash && p.dashCd <= 0) { const a = m ? Math.atan2(my, mx) : p.dir * Math.PI / 4; p.dash = .17; p.dashCd = 1.15 / (1 + .35 * (p.perks.slick || 0)); p.da = a; p.dashHit = new Set(); Snd.sfx('dash'); burst(p.x, p.y, [230, 230, 240], 8, { g: 0, s: 2 }); }
  let sp = (H.spd + p.up.spd * .5) * (1 + .1 * (p.perks.brisk || 0)) * (rule('rush') ? 1.3 : 1) * (G.frenzy > 0 ? 1.15 : 1), vx = mx * sp, vy = my * sp;
  if (rule('ice')) { const k = 1 - Math.exp(-dt * 2.6); p.vx += (vx - p.vx) * k; p.vy += (vy - p.vy) * k; vx = p.vx; vy = p.vy; }
  if (p.dash > 0) { vx = Math.cos(p.da) * 21; vy = Math.sin(p.da) * 21; if (p.perks.slick) near(p.x, p.y, 1.4, f => { if (!p.dashHit.has(f) && Math.hypot(f.x - p.x, f.y - p.y) < 1.1) { p.dashHit.add(f); hitFoe(f, 4 * p.perks.slick, p, p.da, 5); } }); }
  if (vx || vy) { p.walk += Math.hypot(vx, vy) * dt * 1.9; walk(p, vx * dt, vy * dt); }
  const tx = p.x | 0, ty = p.y | 0, L = G.L;
  for (let y = ty - 1; y <= ty + 1; y++) for (let x = tx - 1; x <= tx + 1; x++) { const it = G.itemAt.get(tkey(x, y)); if (it && Math.abs(it.x - p.x) < RT + .3 && Math.abs(it.y - p.y) < RT + .3 && pickup(p, it.t, it.x, it.y)) G.itemAt.delete(tkey(x, y)); }
  for (const [x, y] of L.plates) if (x === tx && y === ty && !G.plated) { const g = []; for (let i = 0; i < L.grid.length; i++) if (L.grid[i] === TRAP) g.push(i); if (g.length) { clearTiles(g); Snd.sfx('plate'); quake(4); Proctor.say('plate', {}, { p: 2, gap: 5 }); } }
  for (const s of L.stuns) if (s[0] === tx && s[1] === ty && (s[2] || 0) < G.t && !p.dash) { s[2] = G.t + 6; p.stun = 1.6; Snd.sfx('stun'); burst(p.x, p.y, [120, 170, 255], 14, { glow: 1, g: 0 }); Proctor.say('stun', { h: hname(p) }, { p: 2, gap: 12 }); }
  if (L.tele.length > 1 && p.teleT <= 0) { const i = L.tele.findIndex(s => s[0] === tx && s[1] === ty); if (i >= 0) { const [a, b] = L.tele[(i + 1) % L.tele.length]; burst(p.x, p.y, [220, 110, 230], 18, { glow: 1, g: -60 }); p.x = a + .5; p.y = b + .5; p.teleT = 1.6; p.inv = Math.max(p.inv, .8); burst(p.x, p.y, [220, 110, 230], 18, { glow: 1, g: -60 }); Snd.sfx('tele'); near(p.x, p.y, 1.5, f => { if (touching(p, f)) killFoe(f, p); }); Proctor.say('tele', {}, { gap: 40, chance: .5 }); } }
  for (const e of L.exits) if (e.sealed && G.need > 0 && e.x === tx && e.y === ty && (G.sealT || 0) < G.t) { G.sealT = G.t + 12; Snd.sfx('wall'); Proctor.say('sealed', {}, { p: 3, gap: 0 }); }
  for (const e of L.exits) if (!e.sealed && Math.abs(e.x + .5 - p.x) < .62 && Math.abs(e.y + .5 - p.y) < .62) { p.out = true; G.by = e.by; Snd.sfx('exit'); burst(p.x, p.y, [120, 255, 170], 20, { glow: 1, g: -80 }); }
  if (mayhem()) { for (let i = 0; i < (p.perks.orbit || 0); i++) { const a = G.t * 3.6 + i / p.perks.orbit * TAU, x = p.x + Math.cos(a) * 1.75, y = p.y + Math.sin(a) * 1.75; if ((p.orbT = (p.orbT || 0) - dt / p.perks.orbit) < 0) near(x, y, 1, f => { if (Math.hypot(f.x - x, f.y - y) < f.r + .32 && (f.orb || 0) < G.t) { f.orb = G.t + .35; hitFoe(f, 2.5, p, a + 1.5, 3); } }); } }
}
const mouseAim = p => Math.atan2(Input.mouse.y * R3.vh / innerHeight - (p.y * TILE - R3.cam.y + R3.vh / 2 - 8), Input.mouse.x * R3.vw / innerWidth - (p.x * TILE - R3.cam.x + R3.vw / 2));
function walk(p, dx, dy) {
  const go = (ax, ay) => { const X = p.x + ax, Y = p.y + ay; if (G.players.length > 1 && live().length > 1) { const mx = R3.vw / 2 / TILE - .8, my = R3.vh / 2 / TILE - 1; if ((Math.abs(X - R3.cam.x / TILE) > mx && Math.abs(X - R3.cam.x / TILE) > Math.abs(p.x - R3.cam.x / TILE)) || (Math.abs(Y - R3.cam.y / TILE) > my && Math.abs(Y - R3.cam.y / TILE) > Math.abs(p.y - R3.cam.y / TILE))) return; }
    const f = p.dash > 0 || p.cloak > 0 && false ? null : near(X, Y, 1.6, o => Math.abs(o.x - X) < o.r + p.r && Math.abs(o.y - Y) < o.r + p.r && Math.hypot(o.x - X, o.y - Y) < Math.hypot(o.x - p.x, o.y - p.y));
    if (f) { if (p.mcd <= 0) { p.mcd = .2; p.atk = .14; G.quiet = 0; hitFoe(f, (HEROES[p.hero].melee + p.up.melee * 1.5) * (mayhem() ? 1.2 : .8), p, Math.atan2(f.y - p.y, f.x - p.x), 3); } if (mayhem() && !f.D.boss) slide(p, ax * .35, ay * .35); return; }
    const b = slide(p, ax, ay); if (!b) return;
    const tx = Math.floor(p.x + Math.sign(ax) * (p.r + .1)), ty = Math.floor(p.y + Math.sign(ay) * (p.r + .1)); let gate = -1; for (const s of [0, -.3, .3]) { const gx = ax ? tx : Math.floor(p.x + s), gy = ay ? ty : Math.floor(p.y + s); if (code(gx, gy) === GATE) { gate = tkey(gx, gy); break; } }
    if (gate >= 0) { if (p.keys > 0) return openGate(p, gate); if (p.gateT <= 0) { p.gateT = 3; Snd.sfx('wall'); Proctor.say('noKey', { h: hname(p) }, { gap: 14, chance: .8 }); } }
    // Round off corners so thumbs do not have to be exact.
    if (ax && !dy) { const t = Math.floor(p.y), c = t + .5; for (const s of [0, -1, 1]) if (!solid(tx, t + s) && Math.abs(c + s - p.y) < .72) { slide(p, 0, clamp(c + s - p.y, -Math.abs(ax), Math.abs(ax))); break; } } else if (ay && !dx) { const t = Math.floor(p.x), c = t + .5; for (const s of [0, -1, 1]) if (!solid(t + s, ty) && Math.abs(c + s - p.x) < .72) { slide(p, clamp(c + s - p.x, -Math.abs(ay), Math.abs(ay)), 0); break; } }
  };
  if (dx) go(dx, 0); if (dy) go(0, dy);
}

/* ----- what monsters do ----- */
function foeShot(m, a, o = {}) { const s = o.s || 6.2; G.shots.push({ foe: 1, x: m.x + Math.cos(a) * m.r, y: m.y + Math.sin(a) * m.r, vx: Math.cos(a) * s, vy: Math.sin(a) * s, spr: o.spr || 's_ember', ph: rnd(4), dmg: o.dmg || 9 * m.tier, t: o.t || 2.6, bounce: rule('rubber') ? 1 : 0 }); Snd.sfx('ember'); }
function lob(m, x, y, dmg) { const d = Math.hypot(x - m.x, y - m.y), T = .55 + d * .09; G.shots.push({ foe: 1, lob: 1, x: m.x, y: m.y, sx: m.x, sy: m.y, tx: x, ty: y, T, t: T, ph: rnd(4), spr: 's_slime', dmg }); Snd.sfx('lob'); }
function updFoe(m, dt) {
  m.flash = Math.max(0, m.flash - dt * 7); if (m.slow > 0) m.slow -= dt; if (m.born > 0) { m.born -= dt; return; } const D = m.D; m.cd -= dt;
  if (m.kx || m.ky) { slide(m, m.kx * dt, m.ky * dt); const f = Math.exp(-dt * 9); m.kx *= f; m.ky *= f; if (Math.abs(m.kx) + Math.abs(m.ky) < .1) m.kx = m.ky = 0; }
  let t = null, bd = 1e9; for (const p of G.players) if (!p.dead && !p.out && !p.cloak) { const d = Math.hypot(p.x - m.x, p.y - m.y); if (d < bd) { bd = d; t = p; } }
  if (!t) { if (m.jit <= 0) { m.jit = rnd(.5, 1.5); const a = rnd(TAU); m.jx = Math.cos(a); m.jy = Math.sin(a); } m.jit -= dt; foeStep(m, m.jx * dt, m.jy * dt); m.ph += dt * 4; return; }
  if ((m.seeT -= dt) < 0) { m.seeT = .22 + rnd(.1); m.see = bd < 12 && los(m.x, m.y, t.x, t.y); if (m.see && bd < 7 && !G.seen[m.k] && LINES.intro[m.k] && G.mode !== 'title') { if (Proctor.say('intro.' + m.k, { h: hname(t) }, { p: 2, gap: 0 })) G.seen[m.k] = 1; } }
  if (D.boss) return bossMind(m, t, bd, dt);
  let dx = t.x - m.x, dy = t.y - m.y, sp = D.spd * (1 + (m.tier - 1) * .08) * (rule('rush') ? 1.35 : 1) * (m.slow > 0 ? .5 : 1) * (m.elite ? .9 : 1) * (mayhem() ? 1.06 : 1), stop = false;
  if (D.blink) { m.blinkT -= dt; m.hid = m.blinkT < 1.1 && bd > 1.6 && m.flash <= 0; if (m.blinkT < 0) m.blinkT = rnd(2, 3.4); }
  if (D.range && m.see && bd < D.range) { const ax = Math.abs(dx), ay = Math.abs(dy), lined = mayhem() || ax < .4 || ay < .4 || Math.abs(ax - ay) < .5; if (lined && m.cd <= 0) { const a = Math.atan2(dy, dx); if (m.elite) for (const s of [-.25, 0, .25]) foeShot(m, a + s); else foeShot(m, a); m.cd = rnd(1.7, 3.1) - m.tier * .25; m.hold = .3; } if (bd < 2.6 && m.cd > .2) stop = true; }
  if (D.lob) { if (bd < 8.5 && bd > 1.4 && m.cd <= 0) { lob(m, t.x + rnd(-.4, .4), t.y + rnd(-.4, .4), 13 * m.tier); m.cd = rnd(2.2, 3.8) - m.tier * .25; m.hold = .35; } if (bd < 4) { dx = -dx; dy = -dy; } else if (bd < 6.5) stop = true; }
  if (m.k === 'magpie') { if (m.loot || m.st) { dx = -dx; dy = -dy; if (bd > 13 || (m.stT -= dt) < -9) { m.gone = true; return; } } else if (bd < .95) { const has = t.jars > 0 ? 'jar' : t.keys > 0 ? 'key' : t.score > 400 ? 'gem' : null; m.st = 1; if (has) { m.loot = has; if (has === 'jar') t.jars--; else if (has === 'key') t.keys--; else t.score -= 250; Snd.sfx('caw'); Proctor.say('steal', { h: hname(t), f: { jar: 'storm jar', key: 'key', gem: 'gem' }[has] }, { p: 4, gap: 0 }); } } }
  if (m.hold > 0) { m.hold -= dt; stop = true; }
  // Contact
  if (touching(m, t, .09) && m.k !== 'magpie') {
    if (D.burst) { m.gone = true; hurt(t, D.dmg * m.tier * (m.elite ? 2.5 : 1)); Snd.sfx('burst'); burst(m.x, m.y, D.goo, 12); if (rule('volatile')) boom(m.x, m.y, 1.25, 3, null, .5, .1); return; }
    if (m.k === 'auditor') { m.stop = 1; if (m.cd <= 0) { m.cd = .1; hurt(t, D.dmg, 1); m.drained += D.dmg; Snd.sfx('drain'); G.parts.push({ x: t.x, y: t.y, z: 14, vx: (m.x - t.x) * 2, vy: (m.y - t.y) * 2, vz: 20, t: .5, size: 2, c: [255, 80, 80], glow: 1, g: 0 }); if (m.drained >= 200) { m.gone = true; burst(m.x, m.y, [120, 90, 160], 30, { g: -50, t: 1 }); Proctor.say('audited', {}, { p: 3, gap: 3 }); } } return; }
    if (m.cd <= 0 || (D.range && m.cd < 1) || (D.lob && m.cd < 1)) { m.cd = .5; hurt(t, D.dmg * m.tier * (m.elite ? 1.8 : 1)); Snd.sfx('bite'); m.kx = -dx * 1.5; m.ky = -dy * 1.5; } m.dir = dirOf(t.x - m.x, t.y - m.y); return;
  }
  if (stop) { m.dir = dirOf(t.x - m.x, t.y - m.y); m.ph += dt * 1.5; return; }
  if (m.jit > 0) { m.jit -= dt; dx = m.jx; dy = m.jy; }
  else if (mayhem() && !m.see && !m.st && ff) { const c = tkey(m.x | 0, m.y | 0); let b = ff[c] < 0 ? 1e4 : ff[c], go = null; for (const [a, e] of ADJ4) { const v = ff[c + a + e * G.L.W]; if (v >= 0 && v < b) { b = v; go = [a, e]; } } if (go) { dx = (m.x | 0) + .5 + go[0] - m.x; dy = (m.y | 0) + .5 + go[1] - m.y; } }
  let ux, uy; if (mayhem()) { const l = Math.hypot(dx, dy) || 1; ux = dx / l; uy = dy / l; } else { [ux, uy] = DIR8[dirOf(dx, dy)]; } // Classic monsters only know eight directions, and it shows
  m.dir = dirOf(ux, uy); m.ph += sp * dt * 2.1; const b = foeStep(m, ux * sp * dt, uy * sp * dt), stuck = (b === 3) || (b === 1 && Math.abs(uy) < .2) || (b === 2 && Math.abs(ux) < .2);
  if (stuck && m.jit <= 0 && chance(m.see ? .06 : .02)) { const a = Math.atan2(uy, ux) + pick([-1.57, 1.57, -.8, .8]); m.jx = Math.cos(a); m.jy = Math.sin(a); m.jit = rnd(.25, m.see ? .5 : 1.2); }
}
function bossMind(m, t, bd, dt) {
  const D = m.D, rage = m.hp < m.max * .45 ? 1.45 : 1, a = Math.atan2(t.y - m.y, t.x - m.x), go = (ang, s) => { m.ph += s * dt * 1.4; m.dir = dirOf(Math.cos(ang), Math.sin(ang)); return slide(m, Math.cos(ang) * s * dt, Math.sin(ang) * s * dt); }; m.stT -= dt * rage;
  if (touching(m, t, .05) && m.cd <= 0) { m.cd = .55; hurt(t, D.dmg); Snd.sfx('bite'); t.vx += Math.cos(a) * 4; }
  if (m.k === 'queen') { // chase, brace, charge, lay
    if (m.st === 0) { go(a, D.spd * rage); if (m.stT < 0) { m.st = 1; m.stT = .7; Snd.sfx('roar'); } } else if (m.st === 1) { m.flash = .3 + .3 * Math.sin(G.t * 40); m.ba = a; m.dir = dirOf(Math.cos(a), Math.sin(a)); if (m.stT < 0) { m.st = 2; m.stT = 1; } } else if (m.st === 2) { m.ph += dt * 20; if (slide(m, Math.cos(m.ba) * 10.5 * dt, Math.sin(m.ba) * 10.5 * dt) === 3 || m.stT < 0) { m.st = 3; m.stT = .8; quake(4); for (let i = 0; i < 6 + (rage > 1 ? 4 : 0); i++) { const q = rnd(TAU), x = m.x + Math.cos(q) * 1.5, y = m.y + Math.sin(q) * 1.5; if (!solid(x | 0, y | 0)) addFoe('skitter', clamp(irnd(1, 1 + G.floor / 7), 1, 3), x, y, { born: 1 }); } } } else if (m.stT < 0) { m.st = 0; m.stT = rnd(2, 3.4); }
  } else if (m.k === 'kiln') { go(a, D.spd * rage); if (m.stT < 0) { m.st = (m.st + 1) % 3; m.stT = 1.7; quake(2); if (m.st === 0) { const n = rage > 1 ? 20 : 14; for (let i = 0; i < n; i++) foeShot(m, i / n * TAU + m.ph, { s: 4.4, dmg: 13, t: 4 }); } else if (m.st === 1) for (let i = -2; i <= 2; i++) foeShot(m, a + i * .17, { s: 6.5, dmg: 13, t: 3 }); else { for (let i = 0; i < 3; i++) lob(m, t.x + rnd(-2, 2), t.y + rnd(-2, 2), 18); if (G.foes.length < 30) for (let i = 0; i < 2; i++) { const q = rnd(TAU), x = m.x + Math.cos(q) * 1.7, y = m.y + Math.sin(q) * 1.7; if (!solid(x | 0, y | 0)) addFoe('kilnhead', 1, x, y, { born: 1 }); } } } }
  else { if (m.st < 5) { go(a, D.spd * .8 * rage); if ((m.tick -= dt) < 0) { m.tick = .16 / rage; m.sp = (m.sp || 0) + .47; foeShot(m, m.sp, { s: 4.6, dmg: 11, t: 3.4, spr: 's_page' }); m.st += .25; } if (m.stT < -3) m.st = 5; } else { m.st = 0; m.stT = 2.4; burst(m.x, m.y, [120, 90, 160], 24, { g: -40, t: 1 }); for (let k = 0; k < 40; k++) { const x = irnd(3, G.L.W - 4), y = irnd(3, G.L.H - 4), d = Math.hypot(x - t.x, y - t.y); if (d > 4 && d < 9 && !solid(x, y) && !solid(x + 1, y) && !solid(x, y + 1) && !solid(x - 1, y) && !solid(x, y - 1)) { m.x = x + .5; m.y = y + .5; break; } } Snd.sfx('tele'); if (G.foes.length < 34) for (let i = 0; i < 4; i++) { const q = rnd(TAU), x = m.x + Math.cos(q) * 1.6, y = m.y + Math.sin(q) * 1.6; if (!solid(x | 0, y | 0)) addFoe(pick(['mudjack', 'glint']), 1, x, y, { born: 1 }); } } }
}
function updDen(d, dt) {
  d.flash = Math.max(0, d.flash - dt * 7); const X = R3.vw / 2 / TILE + 2.5, Y = R3.vh / 2 / TILE + 2.5; if (Math.abs(d.x - R3.cam.x / TILE) > X || Math.abs(d.y - R3.cam.y / TILE) > Y) return; d.cd -= dt * (rule('double') ? 2 : 1); if (d.cd > 0) return;
  d.cd = (mayhem() ? rnd(.6, 1.3) : rnd(.9, 2)) - Math.min(.4, G.floor * .03); if (G.foes.length > (small() ? 240 : 380) * (mayhem() ? 1.4 : 1)) return; const o = [-1, 0, 1].flatMap(a => [-1, 0, 1].map(b => [a, b])).filter(([a, b]) => (a || b) && !solid((d.x | 0) + a, (d.y | 0) + b) && !near(d.x + a, d.y + b, .9, m => Math.abs(m.x - d.x - a) < .7 && Math.abs(m.y - d.y - b) < .7) && !live().some(p => Math.hypot(p.x - d.x - a, p.y - d.y - b) < .8)); if (!o.length) return; const [a, b] = pick(o); addFoe(d.k, d.tier, d.x + a, d.y + b, { born: 1, elite: mayhem() && chance(.015) });
}

/* ----- things in flight ----- */
function updShot(s, dt) {
  s.t -= dt; s.ph += dt * 16; const end = () => { s.gone = true; if (s.p) s.p.inflight = Math.max(0, s.p.inflight - 1); };
  if (s.lob) { const k = 1 - s.t / s.T; s.x = lerp(s.sx, s.tx, k); s.y = lerp(s.sy, s.ty, k); s.z = Math.sin(k * Math.PI) * 46 + 8; if (s.t <= 0) { end(); Snd.sfx('splat'); burst(s.x, s.y, [130, 210, 90], 12); for (const p of live()) if (Math.hypot(p.x - s.x, p.y - s.y) < .95) hurt(p, s.dmg); } return; }
  if (s.t <= 0) return end(); const n = Math.max(1, Math.ceil(Math.hypot(s.vx, s.vy) * dt / .2));
  for (let i = 0; i < n && !s.gone; i++) {
    const ox = s.x, oy = s.y; s.x += s.vx * dt / n; s.y += s.vy * dt / n; const tx = s.x | 0, ty = s.y | 0, c = code(tx, ty), ob = G.objAt.get(tkey(tx, ty));
    if (c || ob) {
      if (ob && !s.foe) { if (ob.den) hitDen(ob, s.dmg, s.p); else popBarrel(ob, s.p); return end(); } if (ob && s.foe) return end();
      if (c === CRACK && !s.foe) { const k = tkey(tx, ty), w = (G.L.cr ||= {}); w[k] = (w[k] || 0) + s.dmg; Snd.sfx('crack'); burst(ox, oy, [180, 160, 150], 6); if (w[k] >= 7) breakWall(tx, ty); return end(); }
      if (s.bounce > 0) { s.bounce--; const hx = code(tx, oy | 0) !== 0, hy = code(ox | 0, ty) !== 0; if (hx || !hy) s.vx = -s.vx; if (hy || !hx) s.vy = -s.vy; s.x = ox; s.y = oy; s.hits = null; Snd.sfx('wall'); continue; }
      burst(ox, oy, s.foe ? [255, 150, 60] : [255, 240, 200], 4, { s: 2, size: 1 }); Snd.sfx('wall'); return end();
    }
    if (s.foe) { for (const p of live()) if (Math.abs(p.x - s.x) < .42 && Math.abs(p.y - s.y) < .46) { if (p.dash > 0) continue; hurt(p, s.dmg); burst(s.x, s.y, [255, 150, 60], 6, { glow: 1 }); return end(); } continue; }
    const it = !mayhem() && G.itemAt.get(tkey(tx, ty)); if (it && Math.abs(it.x - s.x) < .4 && Math.abs(it.y - s.y) < .4) { const f = it.t.replace('bad_', ''); if (FOOD.includes(f)) { G.itemAt.delete(tkey(tx, ty)); Snd.sfx('ruin'); burst(it.x, it.y, [220, 160, 80], 16); Proctor.say('foodShot', { f, h: hname(s.p) }, { p: 3, gap: 2 }); return end(); } if (it.t === 'jar') { G.itemAt.delete(tkey(tx, ty)); boomAll({ x: it.x, y: it.y, perks: {} }, 2); Proctor.say('jarShot', {}, { p: 2, gap: 8 }); return end(); } }
    const m = near(s.x, s.y, 1.3, f => Math.hypot(f.x - s.x, f.y - s.y) < f.r + .2 && !(s.hits && s.hits.has(f)) && f.born <= .1);
    if (m) { const a = Math.atan2(s.vy, s.vx); hitFoe(m, s.dmg, s.p, a); if (s.p.perks.zap && chance(.3)) { let from = m, c2 = 0; const done = new Set([m]); while (c2++ < 2 + s.p.perks.zap) { const nx = near(from.x, from.y, 3.2, f => !done.has(f) && !f.D.immune && Math.hypot(f.x - from.x, f.y - from.y) < 3.2); if (!nx) break; done.add(nx); G.bolts.push({ x: from.x, y: from.y, x2: nx.x, y2: nx.y, t: .16, T: .16, c: [170, 210, 255] }); Snd.sfx('zap'); hitFoe(nx, 1 + s.p.perks.zap, s.p, a); from = nx; } } if (s.pierce > 0 && !m.D.boss) { s.pierce--; (s.hits ||= new Set()).add(m); } else return end(); }
  }
}
function updPet(p, dt) { const n = p.perks.pet || 0; p.pets ||= []; while (p.pets.length < n) p.pets.push({ x: p.x, y: p.y, r: .3, ph: 0, dir: 2, cd: 0 }); for (const [i, q] of p.pets.entries()) { if (Math.hypot(q.x - p.x, q.y - p.y) > 10) { q.x = p.x; q.y = p.y; } q.cd -= dt; const m = near(q.x, q.y, 4.5, f => !f.D.immune && Math.hypot(f.x - q.x, f.y - q.y) < 4.5), tx = m ? m.x : p.x + (i ? 1 : -1), ty = m ? m.y : p.y + .6, d = Math.hypot(tx - q.x, ty - q.y); if (m && d < m.r + .55) { if (q.cd <= 0) { q.cd = .3; hitFoe(m, 3 + G.floor * .3, p, Math.atan2(m.y - q.y, m.x - q.x)); } } else if (d > .3) { const a = Math.atan2(ty - q.y, tx - q.x); q.dir = dirOf(Math.cos(a), Math.sin(a)); q.ph += dt * 12; slide(q, Math.cos(a) * 6 * dt, Math.sin(a) * 6 * dt); } } }

/* ----- one step ----- */
function step(dt) {
  G.t += dt; G.time += dt; if (G.over) { fx(dt); return; } hashFoes();
  for (const p of G.players) if (!p.dead && !p.out) { updPlayer(p, dt); if (mayhem()) updPet(p, dt); }
  if (mayhem()) field();
  const X = R3.vw / 2 / TILE + (mayhem() ? 9 : 3.5), Y = R3.vh / 2 / TILE + (mayhem() ? 9 : 3.5), cx = R3.cam.x / TILE, cy = R3.cam.y / TILE; // distant monsters doze
  for (const m of G.foes.slice()) if (!m.gone && (G.mode === 'title' || m.D.boss || m.k === 'magpie' || (Math.abs(m.x - cx) < X && Math.abs(m.y - cy) < Y))) updFoe(m, dt);
  for (const d of G.dens) updDen(d, dt); for (const s of G.shots) if (!s.gone) updShot(s, dt);
  for (const b of G.booms) b.t -= dt; const go = G.booms.filter(b => b.t <= 0); G.booms = G.booms.filter(b => b.t > 0); go.slice(0, 10).forEach(blast); G.booms.push(...go.slice(10));
  for (const d of G.drops) { d.age += dt; if (d.z > 0 || d.vz > 0) { d.vz -= 260 * dt; d.z = Math.max(0, d.z + d.vz * dt); const nx = d.x + d.vx * dt, ny = d.y + d.vy * dt; if (!code(nx | 0, ny | 0)) { d.x = nx; d.y = ny; } } if (d.age < .35) continue; for (const p of live()) { const q = Math.hypot(p.x - d.x, p.y - d.y); if (q < .65) { if (pickup(p, d.t, d.x, d.y) !== false) d.gone = true; break; } if (mayhem() && q < 3.2) { const k = dt * (9 - q * 1.6) / q; d.x += (p.x - d.x) * k; d.y += (p.y - d.y) * k; } } if (d.age > 22 && !d.real) d.gone = true; }
  const keep = a => { let n = 0; for (const o of a) if (!o.gone) a[n++] = o; a.length = n; }; keep(G.foes); keep(G.shots); keep(G.drops); if (G.mode === 'title') { fx(dt); return; }
  G.comboT -= dt; if (G.comboT < 0) G.combo = 0; if (G.frenzy > 0) G.frenzy -= dt;
  G.quiet += dt; if (G.L.kind === 'normal') { if (G.quiet > 16 && !G.idleSaid) { G.idleSaid = 1; Proctor.say('idle', { h: hname(live()[0] || G.players[0]) }, { gap: 20 }); } if (G.quiet < 1) G.idleSaid = 0; if (G.quiet > 32 && G.L.grid.includes(GATE)) { openAll(); Snd.sfx('gate'); Proctor.say('idleOpen', {}, { p: 3, gap: 0 }); }
    if (G.floor > 1 && (G.birdT -= dt) < 0) { G.birdT = rnd(60, 110); const s = offscreen(); if (s && live().some(p => p.jars || p.keys)) { addFoe('magpie', 1, ...s); Snd.sfx('caw'); if (!G.seen.magpie) { G.seen.magpie = 1; Proctor.say('intro.magpie', {}, { p: 3, gap: 0 }); } } }
    if (mayhem() && (G.lingerT -= dt) < 0) { G.lingerT = 40; const s = offscreen(); if (s) { addFoe('auditor', 1, ...s); Proctor.say('linger', {}, { p: 3, gap: 0 }); } } }
  if (G.clock > 0) { const b = Math.ceil(G.clock); G.clock -= dt; if (Math.ceil(G.clock) !== b && b <= 11) Snd.sfx('tickk'); if (G.clock <= 0) { G.clock = 0; for (const p of G.players) if (!p.dead && !p.out) { p.score = Math.max(0, p.score - p.loot); p.out = true; } G.by = 1; Proctor.say('recessLose', {}, { p: 6, gap: 0 }); G.lost = 1; } }
  if (!live().length && G.players.some(p => p.out) && !G.over) leave(); fx(dt);
}
function offscreen() { const c = [], cx = R3.cam.x / TILE, cy = R3.cam.y / TILE, p = live()[0]; if (!p) return null; for (let i = 0; i < 300; i++) { const x = irnd(1, G.L.W - 2), y = irnd(1, G.L.H - 2); if (!solid(x, y) && (Math.abs(x - cx) > R3.vw / 2 / TILE + 1 || Math.abs(y - cy) > R3.vh / 2 / TILE + 1)) c.push([x + .5, y + .5]); } c.sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.y) - Math.hypot(b[0] - p.x, b[1] - p.y)); return c[0] || (code(1, 1) ? null : [1.5, 1.5]); }
function leave() {
  if (G.leaving) return; G.leaving = 1; const by = G.by || 1, won = G.L.kind === 'recess' && !G.lost; G.lost = 0; if (won) Proctor.say('recessWin', {}, { p: 5, gap: 0 }); else if (by > 1) Proctor.say('skip', {}, { p: 5, gap: 0 }); else if (G.L.kind !== 'recess') Proctor.say('exit', {}, { p: 4, gap: 0, chance: .8 });
  UI.fadeTo(() => { G.leaving = 0; if (mayhem()) { for (const p of G.players) if (!p.dead) p.hp = Math.min(p.max, p.hp + 40); UI.perks(() => startFloor(G.floor + by)); } else startFloor(G.floor + by); });
}
function fx(dt) { G.shake = Math.max(0, G.shake - dt * 14); G.flash = Math.max(0, G.flash - dt * 3.2); if (G.fade > 0 && !G.leaving) G.fade = Math.max(0, G.fade - dt * 2.4); let n = 0; for (const q of G.parts) { q.t -= dt; if (q.t <= 0) continue; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz -= q.g * dt; if (q.z < 0) { q.z = 0; q.vz *= -.35; q.vx *= .5; q.vy *= .5; } G.parts[n++] = q; } G.parts.length = n; for (const t of G.texts) { t.t -= dt; t.y -= dt * .9; } G.texts = G.texts.filter(t => t.t > 0); for (const b of G.bolts) b.t -= dt; G.bolts = G.bolts.filter(b => b.t > 0); }

/* ----- camera ----- */
const Pad = { t: 0, b: 0, l: 0, r: 0 };
function camGoal() {
  if (G.mode === 'title') return [G.L.look[0] + Math.sin(G.t * .25) * 5, G.L.look[1] + Math.cos(G.t * .2) * 4]; const l = live(), a = l.length ? l : G.players; let x = 0, y = 0; for (const p of a) { x += p.x; y += p.y; } x = x / a.length * TILE; y = y / a.length * TILE;
  const ax = (v, half, size, p0, p1) => { const lo = half - p0, hi = size - half + p1; return lo > hi ? (lo + hi) / 2 : clamp(v + (p1 - p0) / 2, lo, hi); }; return [ax(x, R3.vw / 2, G.L.W * TILE, Pad.l + 6, Pad.r + 6), ax(y, R3.vh / 2, G.L.H * TILE, Pad.t + 12, Pad.b + 6)];
}
function camSnap() { const [x, y] = camGoal(); R3.cam.x = x; R3.cam.y = y; }
function camMove(dt) { const [x, y] = camGoal(), k = 1 - Math.exp(-dt * 9); R3.cam.x += (x - R3.cam.x) * k; R3.cam.y += (y - R3.cam.y) * k; }
