// A bot plays the built page at high speed and reports crashes, stuck floors and difficulty.
// node test/play.mjs [classic|mayhem] [desktop|phone] [floors] [runs]
import { createRequire } from 'node:module'; const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [mode = 'mayhem', dev = 'desktop', floors = 12, runs = 2] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), { defaultBrowserType, ...ph } = devices['iPhone 13'];
const c = await b.newContext(dev === 'phone' ? { ...ph, deviceScaleFactor: 1 } : { viewport: { width: 1280, height: 800 } }), p = await c.newPage(); let errs = 0; p.on('pageerror', e => { errs++; console.log('ERROR', e.message, e.stack.split('\n').slice(1, 4).join(' | ')); });
await p.goto(new URL('../index.html', import.meta.url).href); await p.waitForFunction(() => window.__ordeal);
for (let r = 0; r < +runs; r++) console.log(await p.evaluate(async ([mode, floors, r]) => {
  const { G, UI, startRun, solid, code } = __ordeal, hero = ['courier', 'bellringer', 'lamplighter', 'beekeeper'][r % 4]; UI.screen = 'test'; const log = []; let cost = 0, n = 0, peak = 0, worst = 0;
  startRun(mode, [{ hero, devs: [] }]); const P = G.players[0]; let dist = null, dT = 0;
  // Walks to food when hurt, otherwise the way out, throwing at anything close.
  P.bot = p => {
    const { W, H, grid } = G.L, o = { x: 0, y: 0, ax: 0, ay: 0, fire: false, jar: false, dash: false }; if ((dT -= 1) < 0) { dT = 20; dist = new Int16Array(W * H).fill(-1); const q = [], add = (x, y) => { dist[y * W + x] = 0; q.push(y * W + x); }, boss = G.boss;
      let goal = [...G.itemAt.values()].filter(i => (p.hp < 450 && /^(pie|cheese|soup|roast)$/.test(i.t)) || (i.t === 'key' && !p.keys)); if (boss) add(boss.x | 0, boss.y | 0); else { for (const g of goal) add(g.x | 0, g.y | 0); for (const e of G.L.exits) if (!e.sealed) add(e.x, e.y); if (G.need > 0) for (const d of G.dens) add(d.x | 0, d.y | 0); }
      for (let i = 0; i < q.length; i++) { const c2 = q[i], x = c2 % W, y = c2 / W | 0; for (const [a, b2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (y + b2) * W + x + a, g = grid[k]; if (dist[k] < 0 && (g === 0 || (g === 2) || g === 3) && !(G.objAt.get(k)?.den)) { dist[k] = dist[c2] + 1; q.push(k); } } } }
    const tx = p.x | 0, ty = p.y | 0; let best = dist[ty * W + tx] < 0 ? 1e4 : dist[ty * W + tx], go = null; for (const [a, b2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = dist[(ty + b2) * W + tx + a]; if (v >= 0 && v < best) { best = v; go = [a, b2]; } }
    let near = null, nd = mode === 'mayhem' ? 6 : 4.5; for (const m of [...G.foes, ...G.dens]) { if (m.D?.immune) continue; const d = Math.hypot(m.x - p.x, m.y - p.y); if (d < nd) { nd = d; near = m; } }
    if (go) { o.x = tx + .5 + go[0] - p.x; o.y = ty + .5 + go[1] - p.y; const l = Math.hypot(o.x, o.y); o.x /= l; o.y /= l; const c3 = code(tx + go[0], ty + go[1]); if (c3 === 3 || G.objAt.has((ty + go[1]) * W + tx + go[0])) { o.ax = go[0]; o.ay = go[1]; if (mode !== 'mayhem') { o.fire = G.t % .5 > .1; } } }
    if (near) { const dx = near.x - p.x, dy = near.y - p.y; if (mode === 'mayhem') { o.ax = dx / nd; o.ay = dy / nd; if (nd < 1.6) { o.x = -dx; o.y = -dy; o.dash = Math.random() < .05; } } else if (G.t % 1.4 < .9) { o.x = dx; o.y = dy; o.fire = true; } }
    if (p.jars && G.foes.filter(m => Math.hypot(m.x - p.x, m.y - p.y) < 4).length > 9) o.jar = Math.random() < .1; return o;
  };
  const choose = UI.perks; UI.perks = done => { const k = ['twin', 'quick', 'heavy', 'lunch', 'coat', 'boom', 'orbit', 'pet', 'zap', 'pierce', 'bounce', 'slick', 'leech', 'chill', 'back', 'spare'][Math.floor(Math.random() * 16)]; P.perks[k] = (P.perks[k] || 0) + 1; if (k === 'lunch') { P.max += 100; P.hp = Math.min(P.max, P.hp + 300); } done(); }; UI.fadeTo = f => { UI.skip = f; };
  let hp0 = P.hp, t0 = 0, f = G.floor, sim = 0, foes0 = G.foes.length; const end = performance.now() + 9000;
  while (G.floor <= floors && performance.now() < end) {
    const a = performance.now(); __ordeal.step(1 / 60); __ordeal.camMove(1 / 60); const d = performance.now() - a; cost += d; n++; worst = Math.max(worst, d); sim += 1 / 60; peak = Math.max(peak, G.foes.length); if (UI.skip) { const s = UI.skip; UI.skip = null; s(); }
    if (G.floor !== f) { log.push(`${f}${G.rule ? '' : ''}:${Math.round(sim - t0)}s hp${Math.round(hp0)}→${Math.round(P.hp)} foes${foes0}`); f = G.floor; t0 = sim; hp0 = P.hp; foes0 = G.foes.length; }
    if (G.over) { log.push(`DIED on ${G.floor} (${G.L.plan || G.L.title}${G.rule ? ', ' + G.rule : ''}) after ${Math.round(sim - t0)}s`); break; } if (sim - t0 > 240) { { const m = []; for (let y = (P.y | 0) - 4; y < (P.y | 0) + 5; y++) { let s = ''; for (let x = (P.x | 0) - 8; x < (P.x | 0) + 9; x++) { const k = y * G.L.W + x; s += x === (P.x | 0) && y === (P.y | 0) ? '@' : G.objAt.has(k) ? 'D' : G.foes.some(q => (q.x | 0) === x && (q.y | 0) === y) ? 'm' : G.L.exits.some(e => e.x === x && e.y === y) ? 'X' : '.#=%~'[code(x, y)]; } m.push(s); } log.push(`STUCK on ${G.floor} ${G.L.plan || G.L.title} at ${P.x.toFixed(2)},${P.y.toFixed(2)} dist ${dist[(P.y | 0) * G.L.W + (P.x | 0)]}\n   ` + m.join('\n   ')); }; break; } if (n % 3000 === 0) await new Promise(r2 => setTimeout(r2));
  }
  UI.perks = choose; G.over = false; return `${hero} ${mode} score ${P.score} | step avg ${(cost / n).toFixed(2)}ms worst ${worst.toFixed(0)}ms peak ${peak} monsters\n   ` + log.join('\n   ');
}, [mode, +floors, r]));
await b.close(); console.log('page errors:', errs); process.exit(errs ? 1 : 0);
