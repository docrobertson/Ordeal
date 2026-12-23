/* ---------- floors: hand-drawn for Classic, generated for everything after ----------
   # wall  . floor  % cracked wall  = gate  ~ wall that vanishes when a _ plate is stepped on
   S start  X exit  Z short cut  k key  f food  b bad food  j jar  $ treasure  P kit  C charm  T teleporter  ! stun tile
   1-6 skitter mudjack kilnhead gulper glint auditor      A B D G M = their dens                              */
const FLOOR = 0, WALL = 1, GATE = 2, CRACK = 3, TRAP = 4;
const MONS = ['skitter', 'mudjack', 'kilnhead', 'gulper', 'glint', 'auditor'], DEN_CH = { A: 'skitter', B: 'mudjack', D: 'kilnhead', G: 'gulper', M: 'glint' };
const HAND = [
  { title: 'Orientation', quip: 'Floor 1. Orientation. Throw things at the things. Eat the food. Do not throw things at the food.', theme: 0, map: `
##################################
#........#...........#...........#
#........#...........#...........#
#..S.....=.....A.....=....f......#
#........#...........#...........#
#........#...........#.......$$..#
####..####...###..####....#####..#
#........#...#.......#....#......#
#..k.....#...#..$....#....#..A...#
#........#...#.......#....#......#
#....#####...#####...#....####..##
#....#...............#...........#
#....#...............#...........#
#....#....1.1.1......###..########
#..f.#....1.1.1..........#.......#
#....#....1.1.1..........#.......#
#.k..#.............k.....=...X...#
#........................#.......#
#........j...............#.......#
##################################` },
  { title: 'The Pantry', quip: 'Floor 2. The Pantry. There is a great deal of food, and it is a great deal of trap.', theme: 1, map: `
##################################
#.......#..f..#..f..#..f..#......#
#.......#.....#.....#.....#......#
#..S....###..####..####..##..B...#
#.......#........................#
#.......#..2..................2..#
#....####........................#
#................####..####......#
#................#........#......#
#..1.1.1.1.......#..A..A..#..k...#
#..1.1.1.1.......#........#......#
#................####..####......#
#.......#........................#
#..$$$..#..2..................2..#
#..$$$..#........................#
#.......###..####..####..##..B...#
#...j...#.....#.....#.....#......#
#.......#..b..#..P..#..f..=...X..#
#.......#.....#.....#.....#......#
##################################` },
  { title: 'Two Wrong Turns', quip: 'Floor 3. There are two ways out. I have hidden the good one behind my feelings.', theme: 2, map: `
####################################
#S....#..........#........#........#
#.....#..........#........#...$$...#
#.....#..####....%....D...%...$$...#
#.....#..#..#....#........#........#
#........#..#....#........####..####
#........#k.#....###..#####........#
#.....#..#..#......................#
#.....#..#..#..............1.1.1...#
#######..####...######.....1.1.1...#
#...............#....#.....1.1.1...#
#...............#..f.#.............#
#....A..........#....#..#######..###
#...............##..##..#..........#
#.......####............#....B.....#
####....#..#............#..........#
#.......#Z.#....2.2.....#..........#
#..f....#..#....2.2.....####..######
#.......#==#............#..........#
#...j....................=.....X...#
#........................=.........#
####################################` },
  { title: 'The Long Gallery', quip: 'Floor 4. The Long Gallery. They can lob over the walls. You cannot. Lovely, is it not?', theme: 3, map: `
######################################
#......#.......#.......#.......#.....#
#..S...#...G...#...f...#...G...#..k..#
#......#.......#.......#.......#.....#
#......#.......#.......#.......#.....#
#..##..###...#####...#####...###.....#
#...#................................#
#...#..........3.........3...........#
#...#................................#
#...####..######..######..######..####
#......................................
#....1.1.1.1.1.1.1.1.1.1.1.1.........#
#....1.1.1.1.1.1.1.1.1.1.1.1.........#
#....................................#
####..######..######..######..####...#
#....................................#
#..........3.........3...............#
#....................................#
#....####...#####...#####...######...#
#....#.......#.......#.......#...=...#
#.f..#...A...#...P...#...A...#...#.X.#
#....#.......#.......#.......#.j.#...#
######################################` },
  { title: 'Penned In', quip: 'Floor 5. I keep things in pens. Some of the pens are locked. That is for your sake, not theirs.', theme: 4, map: `
####################################
#......=.........=.........=.......#
#......#.1.1.1.1.#.2.2.2.2.#.$$$$..#
#..S...#.1.1.1.1.#.2.2.2.2.#.$$$$..#
#......#.1.1.1.1.#.2.2.2.2.#...P...#
#..k...#.........#.........#.......#
#......#####..#########..###########
#..................................#
#..k...............................#
#...........D...........D..........#
#..................................#
#......####....######....####......#
#......#..#....#....#....#..#......#
#..f...#k.=....#.C..%....=.f#......#
#......#..#....#....#....#..#......#
#......####....######....####......#
#..................................#
#...B..........1.1.1..........B....#
#..............1.1.1...............#
#########..###############..########
#........................=.........#
#..j......................=....X...#
#........................=.........#
####################################` },
  { title: 'The Click Room', quip: 'Floor 6. Some of these tiles click. I shall not say which. It would ruin the click.', theme: 5, map: `
####################################
#.......#..........#...............#
#..S....#..1.1.1...~....$$$........#
#.......#..1.1.1...~....$$$...A....#
#.......#..1.1.1...~...............#
#.......#..........#...............#
#....####~~~~####..#####..####..####
#..................................#
#......_...........!...........4...#
#..................................#
####..#####..########..#####..######
#........#............#............#
#...G....#.....5.5....#....M.......#
#........#............#............#
#........#..f.........#.........k..#
#........##..######..##............#
#..................................#
#......!......4........._......!...#
#..................................#
####..#####..####..####~~~##########
#........#............#............#
#...j....#.....T......#..T.....X...#
#........#............#............#
####################################` },
  { title: 'The Reading Room', quip: 'Floor 7. The Reading Room. Quiet, please. The Auditor is doing his sums.', theme: 6, map: `
####################################
#......#.....#.....#.....#.........#
#..S...#..$..#..f..#..$..#....M....#
#......#.....#.....#.....#.........#
#......##...###...###...##.........#
#..................................#
#..................................#
#....##...###...###...###...##.....#
#....#.....#.....#.....#.....#.....#
#....#..5..#..5..#..5..#..5..#.....#
#....#.....#.....#.....#.....#.....#
#....##...###...###...###...##.....#
#..................................#
#..............6...................#
#....##...###...###...###...##.....#
#....#.....#.....#.....#.....#.....#
#....#..3..#..D..#..3..#..k..#..j..#
#....#.....#.....#.....#.....#.....#
#....##########################....#
#...........................=......#
#..B......1.1.1.1.1.1.......=...X..#
#.........1.1.1.1.1.1.......=......#
####################################` },
  { title: 'A Snail, Drawn From Memory', quip: 'Floor 8. A spiral. I drew it from a snail. The snail did not make it either.', theme: 7, map: `
##################################
#S...............................#
#................1.1.1...........#
#...##########################...#
#...#........................#...#
#...#....2..........2........#...#
#...#...##################...#...#
#...#...#................#...#.2.#
#...#.f.#.....3..........#...#...#
#...#...#...##########...#...#.2.#
#...#...#...#........#...#.f.#...#
#...#...#...#...X....=...#...#...#
#...#...#...#........#...#...#...#
#.1.#.3.#...##########.k.#...#...#
#...#...#................#...#...#
#.1.#...#...G............#...#...#
#...#...#######..#########...#...#
#...#.........................5..#
#.1.#....B.......D.........#..A..#
#...########################.....#
#................................#
#....j.......2.2.2.2.............#
##################################` },
  { title: 'Everyone At Once', quip: 'Floor 9. I invited everyone. I told them there would be a {h}.', theme: 1, map: `
######################################
#........#.......#........#..........#
#..S.....#...A...#...B....#....$$$...#
#........#.......#........#....$$$...#
#........#.......#........=....$P$...#
#........###...#####...####..........#
#....................................#
#..k........1.1.1.1.1.1.1.........k..#
#...........1.1.1.1.1.1.1............#
#####..###..1.1.1.1.1.1.1..###..######
#.......#...1.1.1.1.1.1.1..#.........#
#...M...#..................#....G....#
#.......#....2.2.2.2.2.2...#.........#
#.......#....2.2.2.2.2.2...#.........#
#####..###...2.2.2.2.2.2...###..######
#....................................#
#..f........3....3....3...........j..#
#....................................#
#........###...#####...####==#########
#........#.......#........#..........#
#...C....#...D...#...B....#.....X....#
#........#.......#........#..........#
######################################` }
];
const ADJ4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function blank(W, H, fill = WALL) { return { W, H, grid: new Uint8Array(W * H).fill(fill), items: [], dens: [], foes: [], exits: [], tele: [], plates: [], stuns: [], barrels: [], start: [2, 2], theme: 0, title: '', kind: 'normal' }; }
// Breadth-first distances; pass(code) says which tiles can be walked.
function flood(L, sx, sy, pass = c => c === FLOOR) {
  const { W, H, grid } = L, d = new Int16Array(W * H).fill(-1), q = [sy * W + sx]; d[q[0]] = 0;
  for (let i = 0; i < q.length; i++) { const c = q[i], x = c % W, y = c / W | 0; for (const [a, b] of ADJ4) { const nx = x + a, ny = y + b, n = ny * W + nx; if (nx >= 0 && ny >= 0 && nx < W && ny < H && d[n] < 0 && pass(grid[n])) { d[n] = d[c] + 1; q.push(n); } } }
  return d;
}

// Hand-drawn maps are landscape; portrait screens get them turned on their side so corridors run the long way.
function fromHand(def, n, portrait, rng) {
  let rows = def.map.trim().split('\n'); const w = Math.max(...rows.map(r => r.length)); rows = rows.map(r => r.padEnd(w, '#'));
  if (portrait) rows = Array.from({ length: w }, (_, x) => rows.map(r => r[x]).join(''));
  const L = blank(rows[0].length, rows.length, FLOOR), tier = () => clamp(1 + Math.floor((n - 1) / 4 + rng.f() * .9), 1, 3); L.title = def.title; L.quip = def.quip; L.theme = def.theme;
  rows.forEach((r, y) => [...r].forEach((c, x) => {
    const i = y * L.W + x, edge = !x || !y || x === L.W - 1 || y === L.H - 1;
    if (edge || c === '#') L.grid[i] = WALL; else if (c === '=') L.grid[i] = GATE; else if (c === '%') L.grid[i] = CRACK; else if (c === '~') L.grid[i] = TRAP;
    if (edge) return;
    const item = t => L.items.push({ t, x, y });
    if (c === 'S') L.start = [x, y]; else if (c === 'X') L.exits.push({ x, y, by: 1 }); else if (c === 'Z') L.exits.push({ x, y, by: 3 });
    else if (c === 'k') item('key'); else if (c === 'f') item(rng.pick(FOOD)); else if (c === 'b') item('bad_' + rng.pick(FOOD)); else if (c === 'j') item('jar'); else if (c === '$') item(rng.pick(['coins', 'coins', 'goblet', 'gem']));
    else if (c === 'P') item(rng.pick(Object.keys(POWERS))); else if (c === 'C') item(rng.pick(Object.keys(CHARMS))); else if (c === 'T') L.tele.push([x, y]); else if (c === '!') L.stuns.push([x, y]); else if (c === '_') L.plates.push([x, y]);
    else if (c >= '1' && c <= '6') { const f = { k: MONS[c - 1], tier: tier() }; L.foes.push({ ...f, x, y }); if (c < '3') for (const [a, b] of [[1, 0], [0, 1], [1, 1]]) if (rows[y + b]?.[x + a] === '.' && !L.foes.some(q => q.x === x + a && q.y === y + b)) L.foes.push({ ...f, x: x + a, y: y + b }); } // the maps show one in four else if (DEN_CH[c]) L.dens.push({ k: DEN_CH[c], tier: clamp(tier() + 1, 1, 3), x, y });
  }));
  return L;
}

/* ----- generator: six floor plans ----- */
const PLANS = {
  rooms(L, R) { // split into rooms, knock doorways through, lock a few
    const { W, H } = L; L.grid.fill(FLOOR); const doors = [];
    const cut = (x0, y0, x1, y1, d) => { // interior bounds inclusive
      const w = x1 - x0 + 1, h = y1 - y0 + 1; if (d > 5 || (w < 13 && h < 13) || (w < 9 && h < 9)) return;
      const vert = w === h ? R.p(.5) : w > h, span = vert ? w : h; if (span < 11) return;
      const c = (vert ? x0 : y0) + R.i(5, span - 6); const line = [];
      for (let k = vert ? y0 : x0; k <= (vert ? y1 : x1); k++) { const i = vert ? k * W + c : c * W + k; L.grid[i] = WALL; line.push(i); }
      const len = line.length, spots = len > 13 ? [R.i(1, (len >> 1) - 3), R.i((len >> 1) + 1, len - 3)] : [R.i(1, len - 3)];
      for (const s of spots) doors.push([line[s], line[s + 1]]);
      if (vert) { cut(x0, y0, c - 1, y1, d + 1); cut(c + 1, y0, x1, y1, d + 1); } else { cut(x0, y0, x1, c - 1, d + 1); cut(x0, c + 1, x1, y1, d + 1); }
    };
    cut(1, 1, W - 2, H - 2, 0);
    for (const d of doors) for (const i of d) { // open the doorway and clear anything butting up against it
      L.grid[i] = FLOOR; const x = i % W, y = i / W | 0; for (const [a, b] of ADJ4) { const nx = x + a, ny = y + b; if (nx > 0 && ny > 0 && nx < W - 1 && ny < H - 1 && L.grid[ny * W + nx] === WALL) { const across = d[1] - d[0] === 1 ? b : a; if (across) L.grid[ny * W + nx] = FLOOR; } }
    }
    L.doors = doors;
  },
  maze(L, R) { // two-wide corridors, most dead ends opened up
    const { W, H } = L, cw = Math.floor((W - 1) / 3), ch = Math.floor((H - 1) / 3), seen = new Uint8Array(cw * ch), st = [[0, 0]]; seen[0] = 1;
    const carve = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) L.grid[y * W + x] = FLOOR; };
    const join = (x, y, a, b) => carve(Math.min(x, x + a) * 3 + 1, Math.min(y, y + b) * 3 + 1, Math.max(x, x + a) * 3 + 2, Math.max(y, y + b) * 3 + 2);
    while (st.length) { const [x, y] = st[st.length - 1], o = ADJ4.filter(([a, b]) => x + a >= 0 && y + b >= 0 && x + a < cw && y + b < ch && !seen[(y + b) * cw + x + a]); if (!o.length) { st.pop(); continue; } const [a, b] = R.pick(o); join(x, y, a, b); seen[(y + b) * cw + x + a] = 1; st.push([x + a, y + b]); }
    for (let i = 0; i < cw * ch * .34; i++) { const x = R.i(0, cw - 1), y = R.i(0, ch - 1), [a, b] = R.pick(ADJ4); if (x + a >= 0 && y + b >= 0 && x + a < cw && y + b < ch) join(x, y, a, b); }
    for (let i = 0; i < Math.max(3, cw * ch / 11); i++) { const x = R.i(0, cw - 2), y = R.i(0, ch - 2); carve(x * 3 + 1, y * 3 + 1, x * 3 + 5, y * 3 + 5); }
  },
  pillars(L, R) { // open hall, broken up by blocks
    const { W, H } = L; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) L.grid[y * W + x] = FLOOR;
    for (let y = 4; y < H - 4; y += 5) for (let x = 4; x < W - 4; x += 5) { const s = R.i(0, 5); if (s === 5) continue; const put = (a, b) => { const X = x + a, Y = y + b; if (X > 1 && Y > 1 && X < W - 2 && Y < H - 2) L.grid[Y * W + X] = WALL; };
      if (s === 0) { put(0, 0); put(1, 0); put(0, 1); put(1, 1); } else if (s === 1) { put(-1, 0); put(0, 0); put(1, 0); put(2, 0); } else if (s === 2) { put(0, -1); put(0, 0); put(0, 1); put(0, 2); } else if (s === 3) { put(0, 0); put(1, 0); put(0, 1); } else put(0, 0); }
  },
  rings(L, R) { // nested boxes with offset openings; the way out sits in the middle
    const { W, H } = L; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) L.grid[y * W + x] = FLOOR;
    let k = 0; for (let o = 4; W - 2 * o >= 7 && H - 2 * o >= 7; o += 4, k++) {
      for (let x = o; x < W - o; x++) L.grid[o * W + x] = L.grid[(H - 1 - o) * W + x] = WALL; for (let y = o; y < H - o; y++) L.grid[y * W + o] = L.grid[y * W + W - 1 - o] = WALL;
      const gap = side => { const len = side % 2 ? H : W, p = R.i(o + 1, len - o - 4); for (let i = 0; i < 2; i++) { const [x, y] = side === 0 ? [p + i, o] : side === 1 ? [W - 1 - o, p + i] : side === 2 ? [p + i, H - 1 - o] : [o, p + i]; L.grid[y * W + x] = FLOOR; } };
      const s = k * 2 + R.i(0, 1); gap((s + 2) % 4); if (R.p(.7)) gap((s + 1) % 4);
    }
    L.centre = true;
  },
  cells(L, R) { // a grid of vaults off wide corridors
    const { W, H } = L; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) L.grid[y * W + x] = FLOOR; L.vaults = [];
    const nx = Math.floor((W - 5) / 8), ny = Math.floor((H - 5) / 8), ox = Math.floor((W - (nx * 8 - 3)) / 2), oy = Math.floor((H - (ny * 8 - 3)) / 2);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (R.p(.12)) continue; const x = ox + i * 8, y = oy + j * 8; for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) if (!a || !b || a === 4 || b === 4) L.grid[(y + b) * W + x + a] = WALL;
      const [a, b] = R.pick([[2, 0], [2, 4], [0, 2], [4, 2]]), g = R.f(); L.grid[(y + b) * W + x + a] = g < .5 ? GATE : g < .72 ? CRACK : FLOOR; L.vaults.push([x + 2, y + 2, g < .5]); }
  },
  caves(L, R) { // something dug this
    const { W, H } = L; let g = L.grid; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) g[y * W + x] = R.p(.41) ? WALL : FLOOR;
    for (let k = 0; k < 4; k++) { const n = g.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { let c = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) c += g[(y + b) * W + x + a] === WALL; n[y * W + x] = c >= 5 ? WALL : FLOOR; } g = n; }
    L.grid = g;
  }
};
const PLAN_NAMES = Object.keys(PLANS);

// Every pocket of floor must be reachable: tunnel to the nearest connected tile, two wide.
function connect(L, R) {
  const { W, H } = L, open = c => c !== WALL;
  for (let guard = 0; guard < 80; guard++) {
    let s = -1; for (let i = 0; i < W * H; i++) if (L.grid[i] === FLOOR) { s = i; break; } if (s < 0) return;
    const d = flood(L, s % W, s / W | 0, open); let lost = -1, best = 1e9, to = -1; for (let i = 0; i < W * H; i++) if (L.grid[i] === FLOOR && d[i] < 0) { lost = i; break; } if (lost < 0) return;
    const lx = lost % W, ly = lost / W | 0; for (let i = 0; i < W * H; i++) if (d[i] >= 0) { const q = Math.abs(i % W - lx) + Math.abs((i / W | 0) - ly); if (q < best) { best = q; to = i; } }
    let x = lx, y = ly; const tx = to % W, ty = to / W | 0, dig = (a, b) => { if (a > 0 && b > 0 && a < W - 1 && b < H - 1 && L.grid[b * W + a] === WALL) L.grid[b * W + a] = FLOOR; };
    while (x !== tx || y !== ty) { if (x !== tx && (y === ty || R.p(.5))) x += Math.sign(tx - x); else y += Math.sign(ty - y); dig(x, y); dig(x + 1, y); dig(x, y + 1); }
  }
}

/* n floor number, view {portrait, small}, mode */
function genLevel(n, view, mode, seed) {
  const R = Rng(seed), mayhem = mode === 'mayhem', boss = mayhem && n % 5 === 0, recess = !mayhem && n % 6 === 0;
  if (recess) return recessLevel(n, view, R);
  if (boss) return bossLevel(n, view, R);
  // The long side follows the long side of the screen; phones get tighter floors.
  const grow = Math.min(n, 16), long = (view.small ? 30 : 38) + Math.floor(grow * (view.small ? .5 : .8)), short = (view.small ? 19 : 25) + Math.floor(grow * .35);
  const L = blank(view.portrait ? short : long, view.portrait ? long : short), { W, H } = L;
  L.plan = R.pick(PLAN_NAMES); PLANS[L.plan](L, R);
  for (let i = 0; i < W * H; i++) { const x = i % W, y = i / W | 0; if (!x || !y || x === W - 1 || y === H - 1) L.grid[i] = WALL; }
  connect(L, R); L.theme = (n - 1) % THEMES.length;
  const at = (x, y) => L.grid[y * W + x], roomy = (x, y) => { for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (x + a < 0 || y + b < 0 || x + a >= W || y + b >= H || at(x + a, y + b) !== FLOOR) return false; return true; };
  const all = (f = () => true) => { const o = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (at(x, y) === FLOOR && f(x, y)) o.push([x, y]); return o; };
  const used = new Set(), key = (x, y) => y * W + x, take = (x, y, r = 0) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) used.add(key(x + a, y + b)); };
  // Start at one end, leave at the other.
  const corner = R.shuffle(all(roomy)), score = ([x, y]) => (view.portrait ? y : x) + R.f() * 5; corner.sort((a, b) => score(a) - score(b)); L.start = corner[0];
  const through = c => c !== WALL, dist = flood(L, ...L.start, through); let ex = corner.filter(([x, y]) => dist[key(x, y)] > 0).sort((a, b) => dist[key(...b)] - dist[key(...a)]);
  let out = L.centre ? ex.reduce((m, p) => (Math.hypot(p[0] - W / 2, p[1] - H / 2) < Math.hypot(m[0] - W / 2, m[1] - H / 2) ? p : m)) : ex[Math.floor(R.f() * Math.min(ex.length, 12))];
  L.exits.push({ x: out[0], y: out[1], by: 1 }); take(...L.start, 1); take(...out, 1);
  if (n > 2 && R.p(.3)) { const z = ex.find(([x, y]) => Math.hypot(x - out[0], y - out[1]) > 12 && dist[key(x, y)] > 14); if (z) { L.exits.push({ x: z[0], y: z[1], by: 3 }); take(...z, 1); } }
  // Lock some doorways, then put enough keys on this side of them.
  if (L.doors) for (const d of R.shuffle(L.doors).slice(0, R.i(1, 2 + Math.min(3, n / 3 | 0)))) if (d.every(i => at(i % W, i / W | 0) === FLOOR && !used.has(i))) { const [a, b] = d, o = b - a === 1 ? 1 : W; if (at((a - o) % W, (a - o) / W | 0) === WALL && at((b + o) % W, (b + o) / W | 0) === WALL) for (const i of d) L.grid[i] = GATE; }
  const groups = gateGroups(L).length, near = flood(L, ...L.start), freeNear = R.shuffle(all((x, y) => near[key(x, y)] > 4 && !used.has(key(x, y))));
  const put = (t, spots) => { const s = spots.find(([x, y]) => !used.has(key(x, y))); if (!s) return null; take(...s); L.items.push({ t, x: s[0], y: s[1] }); return s; };
  for (let i = 0; i < Math.min(groups, 7); i++) put('key', freeNear);
  const spots = R.shuffle(all((x, y) => dist[key(x, y)] > 5 && !used.has(key(x, y)))), far = spots.filter(([x, y]) => dist[key(x, y)] > 9 && Math.hypot(x - L.start[0], y - L.start[1]) > 6), size = all().length;
  if (L.vaults) for (const [x, y, locked] of L.vaults) { if (used.has(key(x, y)) || at(x, y) !== FLOOR) continue; const g = R.f(); if (locked || g < .5) { L.items.push({ t: R.pick([...FOOD, 'jar', 'coins', R.pick(Object.keys(POWERS)), R.pick(Object.keys(CHARMS))]), x, y }); take(x, y); for (const [a, b] of ADJ4) if (R.p(.7)) { L.items.push({ t: R.pick(['coins', 'coins', 'gem']), x: x + a, y: y + b }); take(x + a, y + b); } } }
  // Dens
  const kinds = ['skitter', 'mudjack', ...(n > 1 ? ['kilnhead'] : []), ...(n > 2 ? ['gulper'] : []), ...(n > 4 ? ['glint'] : [])], tier = () => clamp(1 + Math.floor((n - 1) / 5 + R.f() * .95), 1, 3), house = [R.pick(kinds), R.pick(kinds)];
  const want = Math.round((3 + Math.min(9, n * .55)) * (view.small ? .8 : 1) * (mayhem ? 1.25 : 1));
  for (const [x, y] of far) { if (L.dens.length >= want) break; if (roomy(x, y) && !used.has(key(x, y)) && L.dens.every(d => Math.hypot(d.x - x, d.y - y) > 4)) { L.dens.push({ k: R.p(.6) ? R.pick(house) : R.pick(kinds), tier: tier(), x, y }); take(x, y, 1); } }
  // Packs
  const mobs = Math.round(size * (mayhem ? .15 : .13) * (.6 + Math.min(n, 14) * .06)); let left = mobs, tries = 0;
  while (left > 0 && far.length && tries++ < 90) { const c = R.pick(far), k = R.p(.55) ? R.pick(house) : R.pick(kinds), t = tier(), d = flood(L, ...c), pack = all((x, y) => d[key(x, y)] >= 0 && d[key(x, y)] < 6 && dist[key(x, y)] > 7 && !used.has(key(x, y))).sort((a, b) => d[key(...a)] - d[key(...b)]).slice(0, k === 'gulper' || k === 'kilnhead' ? R.i(3, 7) : R.i(9, 24)); for (const [x, y] of pack) { L.foes.push({ k, tier: t, x, y }); take(x, y); left--; } }
  if (n > 5 && R.p(.45)) { const s = far.find(([x, y]) => !used.has(key(x, y))); if (s) { L.foes.push({ k: 'auditor', tier: 1, x: s[0], y: s[1] }); take(...s); } }
  // Supplies
  const many = (t, c) => { for (let i = 0; i < c; i++) put(typeof t === 'function' ? t() : t, spots); };
  many(() => R.pick(FOOD), (mayhem ? 2 : 3) + (size > 700 ? 1 : 0)); if (R.p(.35)) many(() => 'bad_' + R.pick(FOOD), 1); many('jar', R.i(1, 2) + (R.p(.4) ? 1 : 0)); many(() => R.pick(['coins', 'coins', 'goblet', 'gem', 'chest']), R.i(5, 9)); many('key', R.i(0, 1));
  if (R.p(mayhem ? .35 : .5)) many(() => R.pick(Object.keys(POWERS)), 1); if (R.p(.4)) many(() => R.pick(Object.keys(CHARMS)), 1);
  const tiles = (arr, c) => { for (let i = 0; i < c; i++) { const s = spots.find(([x, y]) => !used.has(key(x, y)) && roomy(x, y)); if (s) { arr.push(s); take(...s); } } };
  if (n > 2 && R.p(.45)) tiles(L.tele, 2); if (L.tele.length < 2) L.tele = []; if (n > 3 && R.p(.5)) tiles(L.stuns, R.i(2, 5));
  tiles(L.barrels, mayhem ? R.i(5, 9) : n > 3 ? R.i(0, 3) : 0);
  L.title = R.pick(['The {a} {b}', '{b} of {c}', 'The {b}', 'Mostly {c}']).replace('{a}', R.pick(['Lower', 'Regrettable', 'Second', 'Damp', 'Echoing', 'Unfinished', 'Borrowed', 'Other', 'Disputed'])).replace('{b}', R.pick(['Corridor', 'Annex', 'Scullery', 'Cloister', 'Waiting Room', 'Undercroft', 'Lost Property', 'Boiler Room', 'Staff Entrance'])).replace('{c}', R.pick(['Teeth', 'Paperwork', 'Regret', 'Soup', 'Echoes', 'Beetles', 'Poor Choices', 'Elbows']));
  return L;
}
function recessLevel(n, view, R) {
  const L = blank(view.portrait ? 17 : view.small ? 27 : 33, view.portrait ? 29 : view.small ? 17 : 21), { W, H } = L; PLANS[R.pick(['maze', 'pillars', 'rings'])](L, R);
  for (let i = 0; i < W * H; i++) { const x = i % W, y = i / W | 0; if (!x || !y || x === W - 1 || y === H - 1) L.grid[i] = WALL; }
  connect(L, R); L.kind = 'recess'; L.title = 'Recess'; L.theme = 6; const free = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (!L.grid[y * W + x]) free.push([x, y]);
  L.start = free[0]; const d = flood(L, ...L.start), far = free.slice().sort((a, b) => d[b[1] * W + b[0]] - d[a[1] * W + a[0]])[0]; L.exits.push({ x: far[0], y: far[1], by: 1 });
  for (const [x, y] of R.shuffle(free).slice(0, Math.floor(free.length * .2))) if (Math.hypot(x - far[0], y - far[1]) > 1.5 && Math.hypot(x - L.start[0], y - L.start[1]) > 2) L.items.push({ t: R.pick(['coins', 'coins', 'gem', 'goblet', 'chest']), x, y });
  return L;
}
function bossLevel(n, view, R) {
  const L = blank(view.portrait ? 17 : 27, view.portrait ? 27 : 17), { W, H } = L; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) L.grid[y * W + x] = FLOOR;
  for (const [x, y] of [[4, 4], [W - 5, 4], [4, H - 5], [W - 5, H - 5]]) L.grid[y * W + x] = L.grid[y * W + x + (x < W / 2 ? 1 : -1)] = L.grid[(y + (y < H / 2 ? 1 : -1)) * W + x] = WALL;
  L.kind = 'boss'; L.boss = ['queen', 'kiln', 'chief'][(n / 5 - 1) % 3]; L.title = FOES[L.boss].name; L.theme = [2, 4, 7][(n / 5 - 1) % 3];
  L.start = view.portrait ? [W >> 1, H - 4] : [3, H >> 1]; L.bossAt = view.portrait ? [W >> 1, 7] : [W - 8, H >> 1]; L.exits.push({ x: W >> 1, y: H >> 1, by: 1, sealed: true });
  L.items.push({ t: 'roast', x: 2, y: 2 }, { t: 'pie', x: W - 3, y: H - 3 }, { t: 'jar', x: W - 3, y: 2 }, { t: 'jar', x: 2, y: H - 3 }); L.barrels.push([W >> 1, 4], [W >> 1, H - 5], [6, H >> 1], [W - 7, H >> 1]);
  return L;
}
// Runs of touching gate tiles open together.
function gateGroups(L) {
  const { W, H, grid } = L, seen = new Set(), out = [];
  for (let i = 0; i < W * H; i++) if (grid[i] === GATE && !seen.has(i)) { const g = [i]; seen.add(i); for (let k = 0; k < g.length; k++) for (const o of [1, -1, W, -W]) if (grid[g[k] + o] === GATE && !seen.has(g[k] + o)) { seen.add(g[k] + o); g.push(g[k] + o); } out.push(g); }
  return out;
}
function makeLevel(n, view, mode) {
  const R = Rng(n * 7919 + 13); let L;
  if (mode === 'classic' && n <= HAND.length && n % 6) { L = fromHand(HAND[n - 1], n, view.portrait, R); }
  else L = genLevel(n, view, mode, mode === 'mayhem' ? (Math.random() * 1e9) | 0 : (n * 104729 + (Math.random() * 1e6)) | 0);
  L.n = n; return L;
}
