/* ---------- puts the simulation on screen ---------- */
const Glyph = (() => { // popup numbers: the pixel font turned into lists of dots
  const c = document.createElement('canvas'); c.width = 90; c.height = 12; const x = c.getContext('2d', { willReadFrequently: true }), memo = new Map();
  return s => { let g = memo.get(s); if (g) return g; x.clearRect(0, 0, 90, 12); x.font = '10px "Ordeal Pixel"'; x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; x.fillText(s, 0, 9); const d = x.getImageData(0, 0, 90, 12).data, w = Math.ceil(x.measureText(s).width); g = []; for (let i = 0; i < 1080; i++) if (d[i * 4 + 3] > 120) g.push([i % 90 - w / 2, (i / 90 | 0) - 6]); if (memo.size > 300) memo.clear(); memo.set(s, g); return g; };
})();
// Bracket, bowl and a flame built from a few flickering squares.
function torch(x, y, t, fl) {
  const P = 1 / TILE, d = (a, b, s, c, g = 0) => R3.dot(x + a * P, y, b, s, c, 1, g), sway = Math.round(Math.sin(t * 7 + x) * 1.2);
  for (let i = 0; i < 5; i++) d(0, 4 + i, 2, [74, 44, 40]); for (let i = -2; i < 3; i++) { d(i, 9, 1, [26, 12, 24]); d(i, 10, 1, [201, 149, 47]); }
  const h = 6 + Math.round(fl * 1.5); for (let i = 0; i < h; i++) { const w = i < 2 ? 2 : i < h - 2 ? 1 : 0; for (let k = -w; k <= w; k++) d(k + (i > 2 ? sway : 0), 11 + i, 1, i < 2 && !k ? [255, 246, 190] : Math.abs(k) === w && w ? [232, 84, 34] : i > h - 3 ? [240, 110, 40] : [255, 190, 60]); }
  const q = (t * 1.3 + x * .37) % 1; R3.dot(x + (sway + 1) * P, y, 17 + q * 10, 1, [255, 150, 60], 1 - q, 1);
}
function draw() {
  const L = G.L, th = THEMES[L.theme], dark = rule('dark'), t = G.t, title = G.mode === 'title', a = th.amb * (dark ? .2 : title ? .62 : .9), cam = R3.cam, ox = cam.x, oy = cam.y;
  if (G.dirty && G.dirty.length) { const d = G.dirty.pop(); R3.patch(d.x, d.y, d.x, d.y, 1); }
  if (G.shake > .2 && !Opt.calm) { cam.x += rnd(-1, 1) * G.shake; cam.y += rnd(-1, 1) * G.shake; } cam.x = Math.round(cam.x); cam.y = Math.round(cam.y);
  R3.begin(dark ? [a * .95, a * .85, a * 1.35] : [a, a * .97, a * 1.03]);
  const warm = dark ? .9 : title ? .5 : .24;
  for (const [x, y] of L.torches) { const fl = Math.sin(t * 11 + x) * .5 + Math.sin(t * 17 + y * 3) * .5; R3.light(x + .5, y + 1.5, 3.4 + fl * .16, [warm * 1.3, warm * .75, warm * .28]); torch(x + .5, y + 1, t, fl); }
  for (const e of L.exits) { const c = e.sealed ? [.4, .1, .1] : e.by > 1 ? [.2, .35, .8] : [.2, .75, .4]; R3.light(e.x + .5, e.y + .5, 2.6 + Math.sin(t * 3) * .2, c); if (!e.sealed) for (let i = 0; i < 3; i++) { const q = (t * .7 + i / 3) % 1; R3.dot(e.x + .2 + hash(i, Math.floor(t * .7 + i / 3)) * .6, e.y + .9, q * 24, 1, e.by > 1 ? [140, 190, 255] : [150, 255, 190], 1 - q, 1); } }
  for (const [x, y] of L.tele) { R3.light(x + .5, y + .5, 2, [.5, .2, .6]); for (let i = 0; i < 4; i++) { const q = t * 2.4 + i * TAU / 4; R3.dot(x + .5 + Math.cos(q) * .4, y + .5 + Math.sin(q) * .34, 5 + Math.sin(t * 3 + i) * 3, 2, [240, 140, 250], .9, 1); } }
  for (const it of G.itemAt.values()) { const g = !FOOD.includes(it.t.replace('bad_', '')); R3.shadow(it.x, it.y + .08, .3); R3.spr(it.t, 0, it.x, it.y, { ay: 20, glow: dark ? .25 : .1 }); if (it.t === 'jar') R3.light(it.x, it.y, 1.6, [.15, .25, .45]); if (g && Math.sin(t * 2.2 + it.x * 3 + it.y * 5) > .985) R3.dot(it.x + .12, it.y - .2, 7, 2, [255, 255, 255], 1, 1); }
  for (const d of G.dens) { R3.shadow(d.x, d.y + .15, .56); const k = d.cd < .3 ? 1.06 : 1; R3.spr('den_' + d.k, d.tier - 1, d.x, d.y + .14, { ay: 22, scale: k, flash: d.flash * .8, row: d.y + .3 }); if (d.k === 'kilnhead') R3.light(d.x, d.y + .6, 2.4, [.5, .25, .06]); else if (d.k === 'gulper' || d.k === 'glint') R3.light(d.x, d.y, 1.8, d.k === 'glint' ? [.15, .3, .35] : [.12, .3, .08]); }
  for (const b of G.barrels) { R3.shadow(b.x, b.y + .1, .38); R3.spr(b.live ? 'barrel' : 'keg', 0, b.x, b.y + .1, { ay: 20, row: b.y + .3 }); }
  for (const d of G.drops) { if (d.age > 18 && !d.real && (t * 8 & 1)) continue; R3.shadow(d.x, d.y + .05, .2); R3.spr(d.t, 0, d.x, d.y, { ay: 20, z: d.z, glow: .2 }); }
  for (const m of G.foes) {
    const D = m.D, al = m.hid ? .3 : 1, born = m.born > 0 ? 1 - m.born / .28 * .6 : 1, f = m.dir * 4 + ((m.ph | 0) & 3); R3.shadow(m.x, m.y + .1, m.r * (m.k === 'magpie' ? .8 : 1.02) * born);
    if (D.boss) R3.spr('boss_' + m.k, f, m.x, m.y + .5, { flash: m.flash * .6, row: m.y + .3 }); else R3.spr(m.k + m.tier, f, m.x, m.y + .1, { scale: (m.elite ? 1.45 : 1) * born, flash: m.flash * .8, alpha: al, z: m.k === 'magpie' ? 7 : 0, tint: m.slow > .5 ? [.65, .85, 1.25] : undefined, row: m.y, glow: D.immune ? .15 : 0 });
    if ((m.elite || D.boss) && m.hp < m.max && m.elite) { R3.bar(m.x, m.y, 40, 24, 3, [30, 14, 34]); const w = Math.max(1, Math.round(22 * m.hp / m.max)), q = R3.bar(m.x, m.y, 39, 22, 1, [255, 90, 80]); q.w = w; }
    if (m.k === 'kilnhead' && dark) R3.light(m.x, m.y, 1.8, [.5, .25, .05]);
  }
  for (const p of G.players) {
    if (p.dead || p.out) continue; const blink = p.inv > .15 && (t * 14 & 1), f = p.dir * 6 + (p.atk > .16 ? 4 : p.atk > 0 ? 5 : (p.walk | 0) & 3); R3.shadow(p.x, p.y + .1, .4);
    if (!blink) R3.spr(p.hero, f, p.x, p.y + .1, { flash: Math.max(p.flash * .7, p.stun > 0 && (t * 10 & 1) ? .4 : 0), alpha: p.cloak > 0 ? .45 : 1, row: p.y + .02, tint: p.egg > 0 ? [1.35, 1.2, .6] : undefined, glow: dark ? .35 : .08 });
    R3.light(p.x, p.y, dark ? 6.2 : p.hero === 'lamplighter' ? 4.4 : 3.6, dark ? [1, .85, .6] : p.hero === 'lamplighter' ? [.34, .25, .1] : [.16, .13, .09]); if (p.dash > 0) burst(p.x, p.y, [200, 210, 230], 1, { g: 0, s: .5, size: 3, t: .3 });
    if (p.stun > 0) for (let i = 0; i < 3; i++) R3.dot(p.x + Math.cos(t * 6 + i * 2.1) * .4, p.y + Math.sin(t * 6 + i * 2.1) * .2, 28, 2, [255, 240, 120], 1, 1);
    if (G.players.length > 1) { const c = HEROES[p.hero].colour, n = parseInt(c.slice(1), 16); for (let i = -2; i <= 2; i++) R3.dot(p.x + i / TILE, p.y, 33 + Math.sin(t * 5) - Math.abs(i) * -1, 1, [n >> 16, n >> 8 & 255, n & 255]); }
    for (let i = 0; i < (p.perks.orbit || 0); i++) { const q = t * 3.6 + i / p.perks.orbit * TAU; R3.spr('s_letter', (t * 16) & 3, p.x + Math.cos(q) * 1.75, p.y + Math.sin(q) * 1.75, { z: 9, glow: .5 }); R3.dot(p.x + Math.cos(q - .2) * 1.75, p.y + Math.sin(q - .2) * 1.75, 9, 2, [255, 255, 255], .5, 1); }
    for (const q of p.pets || []) { R3.shadow(q.x, q.y + .1, .3); R3.spr('skitter1', q.dir * 4 + ((q.ph | 0) & 3), q.x, q.y + .1, { tint: [.8, 1.15, 1.5], scale: .9 }); }
  }
  if (mayhem() && !title && L.kind !== 'boss') for (const p of G.players) { // a small arrow towards the next job
    if (p.dead || p.out) continue; const goals = G.need > 0 ? G.dens : L.exits.map(e => ({ x: e.x + .5, y: e.y + .5 })); let g = null, bd = 1e9; for (const q of goals) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; g = q; } } if (!g || bd < 4.5) continue;
    const an = Math.atan2(g.y - p.y, g.x - p.x), c = G.need > 0 ? [255, 120, 80] : [120, 255, 170], r = 1.35 + Math.sin(t * 5) * .06; for (let i = 0; i < 4; i++) for (const s of i ? [-1, 1] : [0]) R3.dot(p.x + Math.cos(an) * (r - i * .07) + Math.cos(an + 1.57) * s * i * .07, p.y + Math.sin(an) * (r - i * .07) + Math.sin(an + 1.57) * s * i * .07, 8, 2, c, .95);
  }
  for (const s of G.shots) { const z = s.lob ? s.z : 10; R3.shadow(s.x, s.y, s.lob ? .24 : .16); R3.spr(s.spr, (s.ph | 0) & 3, s.x, s.y, { z, glow: s.spr === 's_spark' || s.spr === 's_ember' ? 1 : .25, row: s.y + .1 }); if (s.lob) R3.ring(s.tx, s.ty, .5 + s.t * .3, [255, 90, 80], .7, 12); if (s.spr === 's_spark') R3.light(s.x, s.y, 2.4, [.5, .42, .2]); else if (s.spr === 's_ember') R3.light(s.x, s.y, 1.9, [.5, .22, .05]); }
  for (const q of G.parts) R3.dot(q.x, q.y, q.z, q.t < .12 ? 1 : q.size, q.c, Math.min(1, q.t * 5), q.glow);
  for (const b of G.bolts) { const k = b.t / b.T; if (b.ring) { R3.ring(b.x, b.y, b.r * (1 - k * .6), b.c, k, 36); R3.light(b.x, b.y, b.r * 2, [k, k * .6, k * .2]); continue; } const n = Math.ceil(Math.hypot(b.x2 - b.x, b.y2 - b.y) * 5); let jx = 0, jy = 0; for (let i = 0; i <= n; i++) { if (i % 3 === 0) { jx = rnd(-.16, .16); jy = rnd(-.16, .16); } const e = i / n, w = Math.sin(e * Math.PI); R3.dot(lerp(b.x, b.x2, e) + jx * w * 1.6, lerp(b.y, b.y2, e) + jy * w * 1.6, 12, k > .5 ? 3 : 2, b.c, k, 1); } R3.light(b.x2, b.y2, 1.6, [.3 * k, .4 * k, .7 * k]); }
  for (const x of G.texts) { const g = Glyph(x.s), X = x.x, Y = x.y; for (const [a1, b1] of g) { R3.dot(X + (a1 + 1) / TILE, Y + (b1 + 1) / TILE, 30, 1, [24, 12, 30], Math.min(1, x.t * 3)); } for (const [a1, b1] of g) R3.dot(X + a1 / TILE, Y + b1 / TILE, 30, 1, x.c, Math.min(1, x.t * 3)); }
  if (rule('ice') && chance(.1)) G.parts.push({ x: cam.x / TILE + rnd(-8, 8), y: cam.y / TILE + rnd(-6, 6), z: 2, vx: 0, vy: 0, vz: 4, t: .5, size: 1, c: [220, 245, 255], glow: 1, g: 0 });
  const f = Opt.calm ? .12 : .4; R3.end([G.flash * f, G.flash * f, G.flash * f * 1.15], G.fade); cam.x = ox; cam.y = oy;
}

/* ---------- the title screen is a real floor whose walls spell the name ---------- */
const LETTERS = { O: '####,#..#,#..#,#..#,####', R: '###.,#..#,###.,#.#.,#..#', D: '###.,#..#,#..#,#..#,###.', E: '####,#...,###.,#...,####', A: '.##.,#..#,####,#..#,#..#', L: '#...,#...,#...,#...,####' };
function titleScreen() {
  const tall = innerHeight > innerWidth * .95, words = tall ? ['ORD', 'EAL'] : ['ORDEAL'], w = words[0].length * 5 - 1, h = words.length * 6 - 1, W = w + 46, H = h + 60, L = blank(W, H, FLOOR), x0 = 23, y0 = 22;
  words.forEach((s, r) => [...s].forEach((c, i) => LETTERS[c].split(',').forEach((row, y) => [...row].forEach((q, x) => { if (q === '#') L.grid[(y0 + r * 6 + y) * W + x0 + i * 5 + x] = WALL; }))));
  Object.assign(G, { mode: 'title', L, floor: 0, rule: null, over: false, boss: null, shake: 0, flash: 0, leaving: 0, combo: 0 }); L.theme = 1; L.kind = 'title'; const R = Math.random;
  const span = [x0 - 11, x0 + w + 11, y0 - 8, y0 + h + (tall ? 26 : 12)]; for (let i = 0; i < 150; i++) { const x = irnd(span[0], span[1]), y = irnd(span[2], span[3]); if (!L.grid[y * W + x]) L.foes.push({ k: pick(['skitter', 'skitter', 'mudjack', 'kilnhead', 'glint', 'gulper']), tier: irnd(1, 3), x, y }); }
  L.start = [x0 + (w >> 1), y0 + h + 2]; G.players = HKEYS.map((k, i) => { const p = newPlayer(k, [], i); p.bot = titleBot; p.hp = 1e9; p.warn = 9; return p; }); populate(L);
  G.players.forEach((p, i) => { p.x = x0 + (i + .5) * w / 4; p.y = y0 + h + 1.5 + (i & 1); }); G.players.forEach(p => { p.dead = p.out = false; }); L.span = span;
  L.look = [0, 0]; UI.titleLook = () => { R3.fit = (w + (tall ? 1.4 : 3)) * TILE; R3.resize(); const top = R3.vh * (tall ? .2 : .27); L.look = [(x0 + w / 2) * TILE, (y0 + h / 2) * TILE + R3.vh / 2 - top]; camSnap(); }; UI.titleLook(); G.fade = 1;
}
function titleBot(p) { // potters about throwing things at whatever is nearest
  const L = G.L, a = aimNearest(p, 7); p.botT = (p.botT || 0) - 1 / 60; if (p.botT < 0) { p.botT = rnd(.6, 1.8); const h = [L.span[0] + 10 + rnd(L.span[1] - L.span[0] - 20), L.span[2] + 6 + rnd(L.span[3] - L.span[2] - 10)]; p.go = Math.atan2(h[1] - p.y, h[0] - p.x); }
  if (a !== null && p.inflight < 1 && chance(.2)) { p.dir = dirOf(Math.cos(a), Math.sin(a)); const s = HEROES[p.hero]; if (p.cd <= 0) { shoot(p, a, { dmg: 6 }); p.atk = .2; p.cd = .35; } }
  if (G.foes.length < 150 && chance(.5)) { const e = irnd(0, 3), s = L.span, x = e === 0 ? s[0] : e === 1 ? s[1] : irnd(s[0], s[1]), y = e === 2 ? s[2] : e === 3 ? s[3] : irnd(s[2], s[3]); if (!solid(x, y)) addFoe(pick(['skitter', 'mudjack', 'kilnhead', 'glint', 'gulper']), irnd(1, 3), x + .5, y + .5, { born: 1 }); }
  return { x: Math.cos(p.go) * .8, y: Math.sin(p.go) * .8, ax: 0, ay: 0 };
}
