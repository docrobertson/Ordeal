// Every figure and object in Ordeal, described as solids. x = its right, y = forward, z = up.
import { sph, ell, box, cap, cone, tor } from './sdf.mjs';
const { sin, cos, PI, abs, max } = Math;
const both = f => [f(1), f(-1)].flat();

/* ---------- heroes: four tradespeople conscripted into the Ordeal ----------
   f.p walk phase (radians), f.a 0 = walking, 1 = wind-up, 2 = release */
const arms = (mat, hand, f, x, z, r, reach = 7) => { // left arm swings; right arm throws
  const s = sin(f.p) * 3.2, R = f.a === 1 ? [x + 2, -4, z + 6] : f.a === 2 ? [x - 2, reach + 3, z + 1] : [x + 1.5, s + 2.5, z - 6];
  return [cap(mat, x, 0, z, ...R, r, r * .85), sph(hand, R[0], R[1], R[2], r * 1.05), cap(mat, -x, 0, z, -x - 1.5, -s + 1.5, z - 6, r, r * .85), sph(hand, -x - 1.5, -s + 1.5, z - 6.4, r * 1.05), { at: R }];
};
const legs = (mat, boot, f, x, top, r) => both(k => { const s = sin(f.p) * k; return [cap(mat, k * x, s * 3, 3 + max(0, s) * 1.5, k * x * .85, 0, top, r, r), ell(boot, k * x, s * 3.4 + 1, 1.8 + max(0, s) * 1.8, r * 1.05, r * 1.6, r * .9)]; });
const split = a => { const at = a.pop().at; return [a, at]; };

export const HEROES = {
  bellringer(f) {
    const [A, h] = split(arms('coat', 'skin', f, 7.6, 16, 2.6));
    const bell = f.a === 2 ? [] : [cap('wood', h[0], h[1], h[2], h[0], h[1] + 1, h[2] + 3, .9), cone('brass', h[0], h[1] + .5, h[2] - 5.5, h[2] - .5, 3.6, 1.7), tor('brassd', h[0], h[1] + .5, h[2] - 5.3, 3.4, .7)];
    return [...legs('boot', 'boot', f, 3.4, 8, 2.5), cone('coat', 0, 0, 5.5, 18, 8.4, 6), tor('brass', 0, 0, 10, 7.4, 1.1), ell('brass', 0, 2.6, 14, 5.4, 4.2, 4.2),
      ...both(k => [sph('brass', k * 7.2, 0, 17, 3.3)]), ...A, ...bell, sph('skin', 0, 1.4, 21.6, 4.5), ell('beard', 0, 4.2, 18.8, 3.8, 2.6, 3.2),
      ...both(k => [sph('ink', k * 1.8, 5.6, 21.8, .85)]), cone('brass', 0, .6, 23, 28.5, 5.7, 2.6), tor('brassd', 0, .6, 23.2, 5.5, .9), sph('brassd', 0, .6, 29.4, 1.5)];
  },
  beekeeper(f) {
    const [A, h] = split(arms('smock', 'glove', f, 6, 15.5, 2.2));
    const can = f.a === 2 ? [] : [cone('tin', h[0], h[1] + .5, h[2] - 5, h[2] - .4, 2.6, 2.2), cap('tin', h[0], h[1] + 1, h[2], h[0], h[1] + 4, h[2] + 2, 1, .7)];
    return [...legs('smock', 'boot', f, 2.8, 8, 2.1), cone('smock', 0, 0, 5, 18, 7, 4.8), tor('stripe', 0, 0, 9.4, 6.4, 1), tor('honey', 0, 0, 11.4, 6.1, 1), tor('stripe', 0, 0, 13.4, 5.8, 1), ...A, ...can,
      cone('veil', 0, .8, 16.5, 23.5, 5.2, 5), ...both(k => [sph('*eye', k * 2, 5.4, 21, .8)]), ell('straw', 0, .6, 24, 9.6, 9.6, 1.3), ell('straw', 0, .6, 25.6, 5, 5, 3.2), tor('stripe', 0, .6, 25.2, 4.9, .7)];
  },
  lamplighter(f) {
    const [A, h] = split(arms('frock', 'skin', f, 5, 16, 1.9));
    const p = f.a === 2 ? 3 : 0, pole = [cap('wood', h[0], h[1] - 2, h[2] - 7, h[0] + .5, h[1] + 3 + p, h[2] + 10 - p, .85), tor('brassd', h[0] + .5, h[1] + 4 + p, h[2] + 12 - p, 1.9, .5), sph('*flame', h[0] + .5, h[1] + 4 + p, h[2] + 12 - p, 2.5), cone('brassd', h[0] + .5, h[1] + 4 + p, h[2] + 14 - p, h[2] + 16 - p, 2.2, .5)];
    return [...legs('boot', 'boot', f, 2.4, 8, 1.8), cone('frock', 0, 0, 4, 18, 7, 3.9), box('lining', 0, 5, 9.5, .8, 1.3, 5, .4), tor('scarf', 0, .3, 18, 3.8, 1.5), cap('scarf', -2, -3, 17, -3, -6.5 - abs(sin(f.p)) * 1.5, 12, 1.5, 1),
      ...A, ...pole, sph('skin', 0, 1, 21.3, 3.9), ...both(k => [sph('ink', k * 1.6, 4.5, 21.4, .8)]), cone('frock', 0, .3, 24, 33, 3.7, 4.2), ell('frock', 0, .3, 24, 6.2, 6.2, .9), tor('*flame', 0, .3, 25.6, 3.8, .6)];
  },
  courier(f) {
    const [A, h] = split(arms('shirt', 'skin', f, 4.8, 15, 1.8, 8)), s = sin(f.p);
    const post = f.a === 2 ? [] : [box('paper', h[0] + .5, h[1] + 1.5, h[2], .6, 2.6, 1.8, .2, [20, 0, 0]), sph('scarf', h[0] + 1.2, h[1] + 1.5, h[2], .8)];
    return [...legs('trews', 'boot', f, 2.6, 9, 1.8), cone('shirt', 0, 0, 7.5, 17.5, 5, 4.2), tor('strap', 0, 0, 9, 4.8, .8), box('bag', -4.5, -4.2, 11, 4, 3, 3.6, .8), box('strap', -4.5, -4.4, 13, 4.2, 3.2, 1.2, .6), cap('strap', -3.5, 2, 9.5, 3, 3.6, 16.5, .8),
      ...A, ...post, tor('scarf', 0, 0, 17.6, 3.6, 1.5), cap('scarf', 1.5, -3, 17, 2.5 + s, -9, 16 + s, 1.6, .9), sph('skin', 0, 1, 20.8, 4.1), ell('hair', 0, -1.2, 21.2, 4.4, 3.6, 3.8), ...both(k => [sph('ink', k * 1.7, 4.7, 21, .8)]),
      ell('shirt', 0, .3, 24, 5, 5.2, 2), ell('strap', 0, 5, 23.3, 3.4, 2.6, .8), cap('paper', 3.8, -1, 24, 5.5, -5.5, 29, 1, .4)];
  }
};
export const HERO_MATS = {
  bellringer: { coat: '#c03328', boot: '#5a3a2a', brass: '#e0a13a', brassd: '#a86a22', skin: '#dba27c', beard: '#cfc7bd', ink: '#201018', wood: '#7a4a28' },
  beekeeper: { smock: '#e9dfbf', glove: '#9a6432', boot: '#6b4a30', stripe: '#2e2630', honey: '#f2b21e', tin: '#9fb0b8', veil: '#4c4a5c', '*eye': '#fff1b0', straw: '#eac04a' },
  lamplighter: { frock: '#6a45b8', lining: '#b99be8', boot: '#33263f', scarf: '#ef7a2f', skin: '#c98f6b', ink: '#201018', wood: '#8a5a34', brassd: '#c08a3a', '*flame': '#ffc42e' },
  courier: { shirt: '#1fa28c', trews: '#4f5d74', boot: '#7b4524', bag: '#a8662f', strap: '#6f3f1f', scarf: '#f25c54', skin: '#f0bd94', hair: '#8a3f1c', ink: '#201018', paper: '#f7f1dd' }
};

/* ---------- monsters ---------- */
export const FOES = {
  skitter(f) { // beetle that bursts on contact
    const s = sin(f.p), w = abs(cos(f.p)) * .9;
    return [...[0, 1, 2].flatMap(i => both(k => { const q = (i % 2 ? 1 : -1) * k * s * 2.4, y = 4.5 - i * 4; return [cap('leg', k * 4, y, 4.5, k * 8.6, y + q + (1 - i) * 1.5, 5.4, .9), cap('leg', k * 8.6, y + q + (1 - i) * 1.5, 5.4, k * 10.6, y + q + (1 - i) * 3, .6, .8)]; })),
      ell('belly', 0, 0, 5, 5.4, 7.4, 3.4), ...both(k => [ell('shell', k * (2.7 + w), -1.6, 7, 4, 7.4, 4.4, [0, k * 14, k * -5])]), box('leg', 0, -2, 10.6, .5, 6, .7, .3), ...both(k => [sph('spot', k * 4.6, -3.5, 10, 1.5), sph('spot', k * 4.4, 1.2, 10, 1.2)]),
      ell('head', 0, 7, 6, 4, 3.2, 3), ...both(k => [sph('*eye', k * 2.3, 9.2, 7.4, 1.15), cap('leg', k * 1.6, 9.6, 5, k * .8, 12.6, 4.4, .9, .4), cap('leg', k * 2, 8, 8, k * 4.5, 12, 11, .5)])];
  },
  mudjack(f) { // lump of clay with opinions
    const s = sin(f.p) * 3;
    return [...both(k => [cap('clay', k * 4, s * k, 2.4, k * 3.6, 0, 8, 3.1), ell('dark', k * 4, s * k + 1, 1.8, 3.3, 4, 1.8)]), ell('clay', 0, 0, 13, 8.2, 6.2, 7.2), ell('clay', 0, -2, 18, 7.4, 5, 4), sph('dark', 3.5, 5.4, 13, 1.6), sph('dark', -4, 5, 10, 1.3), sph('moss', -3, -4, 21.4, 2.4), sph('moss', 2, -5, 20.6, 1.8),
      ...both(k => [cap('clay', k * 8, 0, 17.5, k * 10.6, -s * k + 3, 9, 2.8, 3), sph('stone', k * 10.8, -s * k + 4, 6.4, 3.9)]), ell('clay', 0, 4.4, 19.4, 4.4, 3.8, 3.8), ...both(k => [sph('*eye', k * 1.9, 7.6, 20, 1.15)]), box('dark', 0, 7.9, 17.4, 2.2, .7, .6, .2)];
  },
  kilnhead(f) { // walking oven, spits embers
    const s = sin(f.p) * 2.6, b = abs(cos(f.p)) * .8;
    return [...both(k => [cap('dark', k * 3.6, s * k, 2, k * 3.4, 0, 7, 2), ell('dark', k * 3.6, s * k + 1, 1.4, 2.5, 3.4, 1.4)]), cone('pot', 0, 0, 5, 12, 5, 8.2), cone('pot', 0, 0, 12, 20, 8.2, 5.6), tor('band', 0, 0, 12, 8, 1), tor('band', 0, 0, 20, 5.4, 1.4), sph('dark', 0, 0, 19, 4.6), sph('*fire', 0, 0, 19.6, 4.2),
      cap('*fire', 0, 0, 20, s * .5, -1, 28 + b * 2, 2.6, .5), cap('*fire', -2, 1, 21, -3 + s * .3, 0, 24.5 - b, 1.7, .4), ...both(k => [ell('*fire', k * 3, 7, 14.6, 1.6, 1.4, 1.5, [0, k * 20, 0])]), ell('*fire', 0, 8, 9.4, 3.3, 1.2, 1.2), ...both(k => [cap('dark', k * 8, 0, 12.5, k * 11, 2 - s * k * .5, 9.5, 1.3, 1.5)])];
  },
  gulper(f) { // toad that lobs slime over walls
    const s = sin(f.p), g = f.a ? 1.5 : 0, z = max(0, s) * 2;
    return [ell('skin', 0, -1, 7 + z, 9, 8, 5.6), ell('gut', 0, 4.5, 5 + z, 7 + g, 5 + g, 4 + g), ell('skin', 0, 4, 10 + z, 7.6, 5.6, 3.8), box('dark', 0, 9, 8.6 + z, 5.6, .9, g ? 1.6 : .5, .3), ...both(k => [sph('skin', k * 4.6, 4, 13.4 + z, 2.9), sph('*eye', k * 4.9, 5.6, 14 + z, 2), sph('ink', k * 5, 7.2, 14.2 + z, .9),
      ell('skin', k * 8.6, -4, 4 + z * .4, 3.4, 5.4, 3.6), cap('skin', k * 7, 5, 4 + z, k * 9, 7.4 + s, 1.2, 1.9, 1.5), sph('wart', k * 3, -5, 12 + z, 1.4)]), sph('wart', 0, -1.5, 12.9 + z, 1.3)];
  },
  glint(f) { // mirror jester, there and then not
    const s = sin(f.p) * 3, t = cos(f.p) * .8;
    return [...both(k => [cap(k > 0 ? 'a' : 'b', k * 2.4, s * k, 1.8, k * 2, 0, 9, 1.6), cap(k > 0 ? 'b' : 'a', k * 2.4, s * k, 1.6, k * 2.6, s * k + 3.6, 2.4, 1.4, .6)]), cone('a', -1.4, 0, 8, 17, 4, 3.4), cone('b', 1.4, 0, 8, 17, 4, 3.4), ...[0, 1, 2, 3, 4, 5].map(i => sph('bell', cos(i * PI / 3) * 5, sin(i * PI / 3) * 5, 8, 1.2)),
      ...both(k => [cap(k > 0 ? 'b' : 'a', k * 4.4, 0, 16, k * 9, 3 - s * k * .6, 13, 1.5), box('glass', k * 10, 5 - s * k * .6, 13.5, .7, 2.6, 3.6, .3, [0, 0, k * 25])]), ell('glass', 0, 1.6, 20.6, 4.1, 3.6, 4.6), ...both(k => [box('ink', k * 1.7, 5, 21, .8, .7, 1.3, .2, [0, k * 25, 0])]), box('ink', 0, 5, 18.2, 1.8, .6, .4, .1),
      ...both(k => [cap(k > 0 ? 'a' : 'b', k * 2, -.4, 23.4, k * 7, -1 + t, 28, 2.8, 1.2), sph('bell', k * 8, -1 + t, 26.6, 1.6)]), cap('a', 0, -1, 24, 0, -6, 28 + t, 2.6, 1.1), sph('bell', 0, -7, 27, 1.5)];
  },
  auditor(f) { // cannot be fought, only refunded
    const b = sin(f.p) * .8, h = 1 + b;
    return [cone('robe', 0, 0, h, 19 + b, 8.2, 5), ...[0, 1, 2, 3, 4, 5, 6].map(i => sph('robe', cos(i * .898) * 7.4, sin(i * .898) * 7.4, h + .6 + sin(f.p + i) * .8, 2.2)), cone('collar', 0, -1.4, 17 + b, 25 + b, 4.6, 7.6), box('sash', 0, 5.4, 13 + b, 1.1, 1.6, 5, .4), ell('mask', 0, 3.4, 23.4 + b, 4.3, 3.8, 5.4),
      ...both(k => [ell('ink', k * 1.8, 6.6, 23.8 + b, 1.3, 1, 1.5), sph('*eye', k * 1.8, 7.5, 23.8 + b, .8)]), box('ink', 0, 6.6, 20.4 + b, 1.9, .7, .45, .1), ell('robe', 0, .4, 28.2 + b, 5.2, 4.8, .9), cone('robe', 0, 0, 28 + b, 33 + b, 3.7, 4), tor('sash', 0, 0, 29.4 + b, 3.7, .7),
      ...both(k => [cap('robe', k * 5.6, 0, 18 + b, k * 7, 6, 14 + b, 2.3, 2.9)]), box('book', -5.4, 9, 14 + b, 3.6, 1, 4.4, .4, [-20, 0, 12]), box('page', -5.1, 10, 14.2 + b, 2.9, .6, 3.6, .2, [-20, 0, 12]), cap('page', 7, 9, 13 + b, 9.4, 8, 20 + b, .9, .5), sph('mask', 7, 8.6, 13.4 + b, 1.8)];
  },
  magpie(f) { // thief
    const s = sin(f.p), u = abs(s) * 2.4;
    return [...both(k => [cap('leg', k * 2, s * k * 2, 1, k * 1.8, 0, 6 + u, .8), ell('leg', k * 2, s * k * 2 + 1.4, .7, 1.5, 2.2, .6)]), ell('black', 0, -.5, 9.4 + u, 5, 7, 4.8), ell('white', 0, 2.2, 8 + u, 4.4, 5, 4), ...both(k => [ell('white', k * 4.8, 0, 11.4 + u, 1.6, 4, 2, [0, k * 20, 0]), ell('blue', k * (6.4 + u), -2.5, 10.4 + u * 1.8, 2.6 + u, 6.4, 1.2, [0, k * (-24 + u * 14), k * 10])]),
      cap('blue', 0, -6, 9.4 + u, 0, -14, 8 + u * 2, 2, 1.4), sph('black', 0, 5, 15 + u, 3.9), ...both(k => [sph('*eye', k * 2.2, 7.4, 16.2 + u, 1.1)]), cap('beak', 0, 8.4, 14.6 + u, 0, 12.4, 13.8 + u, 1.6, .5)];
  }
};
const T3 = (...r) => r;
export const FOE_MATS = {
  skitter: T3({ shell: '#6f9e34', spot: '#d8e27a', head: '#3f5a2c', belly: '#39452a', leg: '#33301f', '*eye': '#ff5a3c' }, { shell: '#d6762a', spot: '#ffd98a', head: '#7a3a1c', belly: '#5a2f1c', leg: '#3a2018', '*eye': '#fff06a' }, { shell: '#c22e78', spot: '#ffb1e0', head: '#5e1c56', belly: '#46173f', leg: '#2c1430', '*eye': '#8cf6ff' }),
  mudjack: T3({ clay: '#a9764a', dark: '#5f3d2a', stone: '#8d8a86', moss: '#6d9340', '*eye': '#ffd84a' }, { clay: '#7f8fa3', dark: '#414c60', stone: '#c9b98f', moss: '#4aa38c', '*eye': '#ff7a3a' }, { clay: '#b0463e', dark: '#5c1f2a', stone: '#4a4350', moss: '#e8a23a', '*eye': '#b6ff6a' }),
  kilnhead: T3({ pot: '#cc7440', band: '#f0d3a0', dark: '#4a3230', '*fire': '#ff8a1c' }, { pot: '#4778b8', band: '#e8eef2', dark: '#2c3450', '*fire': '#ff5a2a' }, { pot: '#4b3d5e', band: '#d94c8a', dark: '#241c30', '*fire': '#b45cff' }),
  gulper: T3({ skin: '#3f9c80', gut: '#d6dc9a', wart: '#23604f', dark: '#5a1f35', '*eye': '#ffe46a', ink: '#1a1018' }, { skin: '#c79a2c', gut: '#f4ead0', wart: '#7d5a18', dark: '#5a1f35', '*eye': '#ff8a5a', ink: '#1a1018' }, { skin: '#8950b4', gut: '#f0b8cc', wart: '#4d2a72', dark: '#3a1030', '*eye': '#a6ff8a', ink: '#1a1018' }),
  glint: T3({ a: '#4fb3d8', b: '#e6eef4', glass: '#c8f0f6', bell: '#f0c04a', ink: '#1c1830' }, { a: '#e0508a', b: '#f7e3c0', glass: '#ffd6e6', bell: '#f0c04a', ink: '#2a1028' }, { a: '#e8a81e', b: '#3a3050', glass: '#fff0b0', bell: '#e8f0f4', ink: '#2a1a18' }),
  auditor: T3({ robe: '#3a3350', collar: '#7c2236', sash: '#c23a3a', mask: '#f2ead8', ink: '#140c18', '*eye': '#ff4a3a', book: '#b52a36', page: '#f7f0dc' }),
  magpie: T3({ black: '#34324a', white: '#f2f0ea', blue: '#3f6fd0', leg: '#54484c', '*eye': '#ffe04a', beak: '#e8a23a' })
};

/* ---------- bosses reuse the figures with regalia ---------- */
export const BOSSES = {
  queen: f => [...FOES.skitter(f), cone('gold', 0, 6.4, 8.6, 10.6, 3.6, 3.9), ...[0, 1, 2, 3, 4].map(i => cap('gold', cos(i * 1.257 + .3) * 3.6, 6.4 + sin(i * 1.257 + .3) * 3.6, 10.4, cos(i * 1.257 + .3) * 4.2, 6.4 + sin(i * 1.257 + .3) * 4.2, 13, .9, .4)), ...both(k => [sph('egg', k * 3, -9, 4, 2.6), cap('gold', k * 6.5, -2, 9, k * 9, -4, 12, 1, .3), cap('gold', k * 6, 2, 9, k * 8.6, 2, 12, 1, .3)]), sph('egg', 0, -10.4, 4.4, 2.8)],
  kiln: f => [...FOES.kilnhead(f), ...both(k => [cone('band', k * 7, -2, 16, 24, 2.4, 2), sph('*fire', k * 7, -2, 24, 2), cap('*fire', k * 7, -2, 24, k * 7.4, -2.6, 28 + sin(f.p + k), 1.5, .4), sph('dark', k * 11.6, 2, 9, 2.6)]), tor('dark', 0, 0, 8, 7.2, 1), box('dark', 0, 8.4, 9.4, .5, .8, 1.6, .2), ...both(k => [box('dark', k * 2, 8.2, 9.4, .4, .8, 1.5, .2)])],
  chief: f => [...FOES.auditor(f), ...both(k => [cap('robe', k * 6, -2, 19, k * 11, 3, 21 + sin(f.p + k), 2, 2.4), sph('mask', k * 12, 4.4, 21.6 + sin(f.p + k), 1.8), box('book', k * 12.4, 6, 24 + sin(f.p + k), 2.6, .9, 3.2, .3, [-15, 0, k * -14])]), ...[0, 1, 2].map(i => box(i % 2 ? 'page' : 'book', 0, 0, 34 + i * 1.7, 4 - i * .4, 3.4 - i * .3, .8, .2, [0, 0, i * 17 - 10]))]
};
export const BOSS_MATS = {
  queen: { shell: '#a82454', spot: '#ffd98a', head: '#4a1840', belly: '#46173f', leg: '#2c1430', '*eye': '#8cf6ff', gold: '#f0b832', egg: '#f2e6cc' },
  kiln: { pot: '#8a3226', band: '#e8c890', dark: '#2a1c24', '*fire': '#ff8a1c' },
  chief: { ...FOE_MATS.auditor[0], robe: '#2c2440', collar: '#c29a3a' }
};

/* ---------- monster dens; n = how intact, 1..3 ---------- */
export const DENS = {
  skitter: n => [cone('dirt', 0, 0, 0, 4 + n * 2.4, 11, 5.6), ell('dirt', -7, 3, 1.5, 4, 3.4, 3), ell('dirt', 7.4, 1, 1.6, 3.4, 4, 2.8), tor('trim', 0, 0, 4.4 + n * 2.4, 4.8, 1.5), ell('ink', 0, 0, 5 + n * 2.4, 4, 4, 1.4), ...both(k => [sph('*eye', k * 1.7, 1.4, 6 + n * 2.4, .9)]), ...(n > 1 ? both(k => [cap('leaf', k * 8, 6, 2, k * 10, 8, 6, 1.4, .6), sph('trim', k * 5.5, 6.6, 5.5, 1.5)]) : []), ...(n > 2 ? [cap('leaf', 3, -4, 12, 6, -6, 17, 1.4, .5), cap('leaf', -2, -4, 12, -5, -5, 18, 1.5, .5)] : [])],
  mudjack: n => [cone('wood', 0, 0, 0, 5 + n * 2.4, 9, 10.6), tor('iron', 0, 0, 2.4, 9.6, .8), tor('iron', 0, 0, 3.6 + n * 2.4, 10.4, .9), ell('mud', 0, 0, 5.4 + n * 2.4, 9.3, 9.3, 1.8), sph('mud', -3, 2, 7 + n * 2.4, 2.2), sph('mud', 4, -2, 7 + n * 2.4, 1.6), ...(n > 1 ? [cap('mud', 2, 3, 6 + n * 2.4, 3, 4, 11 + n * 2.4, 2.4, 1.9)] : []), ...both(k => [cap('trim', k * 9, 4, 1, k * 10.4, 5, 5 + n * 2.4, 1.2)])],
  kilnhead: n => [cone('brick', 0, 0, 0, 5 + n * 2, 11, 10), ell('brick', 0, 0, 5 + n * 2, 10, 10, 3 + n * 1.5), tor('trim', 0, 0, 4 + n * 2, 10.2, 1), box('dark', 0, 9.4, 4.4, 4.8, 2.6, 4, 1), ell('*fire', 0, 11, 3.8, 3.6, 1.6, 3), ...(n > 1 ? [cone('brick', 0, -3, 6, 13 + n * 3, 3.6, 3), tor('trim', 0, -3, 13 + n * 3, 3, 1), sph('*fire', 0, -3, 13 + n * 3, 2)] : [])],
  gulper: n => [ell('mud', 0, 0, 0, 12, 11, 2), ...Array.from({ length: 6 + n }, (_, i) => { const a = i / (6 + n) * 2 * PI; return ell(i % 3 ? 'stone' : 'trim', cos(a) * 10, sin(a) * 9, 2, 3, 2.8, 2.6 + (i % 2)); }), ell('slime', 0, 0, 2.4, 8.6, 7.6, 1.4), sph('slime', -2, 1.5, 3.6, 2), sph('slime', 3, -2, 3.6, 1.4), ...(n > 1 ? both(k => [cap('leaf', k * 7, -7, 2, k * 8, -8, 9 + n * 2, .9), ell('trim', k * 8, -8, 11 + n * 2, 1.4, 1.4, 2.6)]) : [])],
  glint: n => [box('gold', 0, 0, 1.5, 8, 4, 1.6, .6), box('gold', 0, -.5, 6 + n * 3.6, 7.4, 1.5, 5 + n * 3.4, 1.4), box('*glass', 0, 1, 6 + n * 3.6, 5.4, .8, 3.4 + n * 3.2, 1), cap('shine', -3, 2.1, 4 + n * 3, 2, 2.1, 8 + n * 4, .6), sph('trim', 0, -.4, 12 + n * 7, 2.2), ...both(k => [sph('trim', k * 7, -.4, 10 + n * 7, 1.7)]), ...(n < 3 ? [cap('ink', 3, 2, 10 + n * 3, -1, 2, 5 + n * 3, .4)] : [])]
};
const denTier = [{ trim: '#93b84a', '*eye': '#ff5a3c' }, { trim: '#e8892f', '*eye': '#fff06a' }, { trim: '#d63a86', '*eye': '#8cf6ff' }];
export const DEN_MATS = t => ({ dirt: '#8a6242', ink: '#150c14', leaf: '#6f9440', wood: '#8f5a34', iron: '#767f8c', mud: '#6b4632', brick: '#a85a44', dark: '#2a1a20', '*fire': '#ff8a1c', stone: '#8f94a0', slime: '#7fc94a', gold: '#d9a03a', '*glass': '#8fe0ee', shine: '#f4ffff', ...denTier[t] });

/* ---------- things on the floor ---------- */
const lie = (...p) => p;
export const ITEMS = {
  key: lie(tor('gold', -4.5, 0, 3, 3.6, 1.4), cap('gold', -1, 0, 3, 8, 0, 3, 1.3), box('gold', 5, 2.4, 3, .9, 2, 1.2), box('gold', 8, 2, 3, .9, 1.7, 1.2)),
  pie: lie(cone('tin', 0, 0, 0, 4, 6.4, 8.4), ell('crust', 0, 0, 4.4, 8.2, 8.2, 3), ...Array.from({ length: 9 }, (_, i) => sph('crust', cos(i * .698) * 7.4, sin(i * .698) * 7.4, 4.6, 1.6)), box('jam', 0, 0, 7.3, 3.4, .7, .6, .2, [0, 0, 45]), box('jam', 0, 0, 7.3, .7, 3.4, .6, .2, [0, 0, 45])),
  cheese: lie(cone('cheese', 0, 0, 0, 7, 8.6, 8.2), box('cut', 6, 6, 4, 6, 6, 5, 0), sph('hole', -3, 6.6, 3.6, 1.7), sph('hole', -6.5, 3.4, 5, 1.2), sph('hole', -2, -1, 7.4, 1.6), sph('hole', -5, -4, 7.4, 1.2)),
  soup: lie(cone('bowl', 0, 0, 0, 6, 4, 8.6), tor('bowl', 0, 0, 6, 8.2, 1), ell('broth', 0, 0, 5.8, 7.6, 7.6, .9), sph('carrot', -3, 1, 6.6, 1.6), sph('carrot', 3, 3, 6.4, 1.3), sph('pea', 1, -3, 6.5, 1.2), cap('wood', 3, -2, 6, 8, -7, 13, 1, 1.3)),
  roast: lie(ell('plate', 0, 0, 1, 10, 9, 1.2), ell('meat', -.5, 0, 5.4, 6.8, 5.6, 5), cap('bone', 5, 1, 5, 10, 2, 7, 1.1), sph('bone', 10.6, 1.4, 7.8, 1.5), sph('bone', 10.6, 3, 7, 1.5), sph('pea', -7.6, 4, 2.6, 1.4), sph('pea', -5.6, 6, 2.6, 1.4)),
  jar: lie(cone('glass', 0, 0, 0, 9, 6, 6.2), ell('glass', 0, 0, 9, 6.2, 6.2, 3), cap('*bolt', -2, 5, 11, 1.6, 6, 7.4, 1.1), cap('*bolt', 1.6, 6, 7.4, -1.8, 6, 6.2, 1.1), cap('*bolt', -1.8, 6, 6.2, 1.4, 5.8, 1.8, 1, .5), cone('lid', 0, 0, 11, 14, 4.4, 4.4), tor('lid', 0, 0, 11.4, 4.2, .8)),
  coins: lie(...[[-5, 2, 0], [4, 3, 0], [0, -4, 0], [-1, 5, 0], [0, 0, 2.2], [-3, 0, 2.2], [1, 1, 4.4]].map(([x, y, z]) => cone('gold', x, y, z, z + 1.8, 4, 4)), sph('ruby', 5, -2, 3, 1.9)),
  goblet: lie(cone('gold', 0, 0, 0, 1.6, 5, 4.4), cap('gold', 0, 0, 1, 0, 0, 6, 1.4), cone('gold', 0, 0, 6, 14, 3.4, 6), ell('ruby', 0, 0, 14, 5, 5, .7), sph('ruby', 0, 5, 10, 1.4), tor('gold', 6, 0, 10, 2.6, .8, [90, 0, 0]), tor('gold', -6, 0, 10, 2.6, .8, [90, 0, 0])),
  gem: lie(cone('gemc', 0, 0, 0, 7, .6, 7.4), cone('gemc', 0, 0, 7, 10.4, 7.4, 4.4), sph('shine', -3, 2, 10, 1)),
  chest: lie(box('wood', 0, 0, 4, 9, 6, 4, .6), ell('wood', 0, 0, 8, 9, 6, 4.4), ...[-7, 0, 7].map(x => box('gold', x, 0, 6, 1, 6.7, 6, .5)), box('gold', 0, 6.4, 7.6, 2, .9, 2.2, .3), box('ink', 0, 7.2, 7.2, .6, .5, 1, .1)),
  boots: lie(...both(k => [cap('boot', k * 4, -2, 9, k * 4, -1.6, 3, 2.8), ell('boot', k * 4, 2.4, 2.4, 2.9, 5, 2.4), tor('gold', k * 4, -2, 10, 2.5, .8), cap('wing', k * 6.4, -3, 6, k * 10, -6, 12, 1.6, .6)])),
  mitt: lie(ell('red', 0, 1, 6.6, 5.6, 4.6, 5.4), ...[-3.6, -1.2, 1.2, 3.6].map(x => sph('red', x, 3.4, 10.4, 2)), sph('red', 5.6, 3, 6, 2.2), cone('gold', 0, 0, 0, 3.4, 5, 4.6)),
  plate: lie(ell('steel', 0, 0, 7.4, 7.6, 4, 7), ...both(k => [sph('steel', k * 7, 0, 11.4, 3)]), tor('gold', 0, 0, 13, 3.6, 1), box('gold', 0, 4, 7, .8, .9, 5, .3)),
  whistle: lie(sph('gold', -2, 0, 5, 4.8), box('gold', 4.6, 0, 7.2, 5, 2.2, 1.9, .5), sph('ink', -2, 1, 9.4, 1.5), cap('red', -6, -2, 6, -11, -4, 1, .9)),
  book: lie(box('violet', 0, 0, 3.4, 7.4, 6, 3.2, .5), box('page', .8, .5, 3.4, 7, 6, 2.2, .2), cone('*bolt', 0, 0, 6.4, 7.4, 2.8, 2.6)),
  knuckle: lie(...[-6, -2, 2, 6].map(x => tor('gold', x, 1, 4, 2.2, 1.3)), box('gold', 0, -3, 4, 6.4, 1.5, 1.5, .8), ...[-6, -2, 2, 6].map(x => sph('steel', x, 4.6, 4.4, 1.3))),
  ball: lie(sph('red', 0, 0, 7, 6.6), tor('page', 0, 0, 7, 6.2, .9, [30, 20, 0])),
  cloak: lie(cone('violet', 0, 0, 0, 13, 7.6, 3), sph('violet', 0, 0, 13, 3.6), ell('ink', 0, 2.4, 12.6, 2.2, 2, 2.4), sph('gold', 0, 3.4, 9.6, 1.2)),
  egg: lie(ell('gold', 0, 0, 8, 5.8, 5.8, 7.6), tor('page', 0, 0, 6, 5.6, .9), tor('page', 0, 0, 10, 5.2, .8)),
  barrel: lie(cone('red', 0, 0, 0, 8, 6.6, 8.2), cone('red', 0, 0, 8, 16, 8.2, 6.6), tor('ink', 0, 0, 3, 7.4, .8), tor('ink', 0, 0, 13, 7.4, .8), ell('dark', 0, 0, 16, 5.8, 5.8, .7), ell('*fire', 0, 7.6, 8, 2.6, 1.4, 3), cap('page', 0, 0, 16, 2, 0, 20, .7), sph('*fire', 2.4, 0, 20.6, 1.4)),
  keg: lie(cone('wood', 0, 0, 0, 8, 6.4, 7.8), cone('wood', 0, 0, 8, 15, 7.8, 6.4), tor('steel', 0, 0, 3, 7.1, .8), tor('steel', 0, 0, 12.4, 7, .8), ell('crust', 0, 0, 15, 5.6, 5.6, .7)),
  cookie: lie(ell('crust', 0, 0, 2.4, 6, 6, 2.2), ...[[-2, 1], [2, 2.4], [1, -2.4], [-2.6, -2.6], [3.6, -.6]].map(([x, y]) => sph('ink', x, y, 4, 1))),
  coin: lie(cone('gold', 0, 0, 1, 3, 4.6, 4.6), cone('goldd', 0, 0, 3, 3.4, 2.4, 2.4))
};
export const ITEM_MATS = {
  gold: '#f0b832', goldd: '#a8701c', tin: '#9fb0b8', crust: '#d99a4c', jam: '#b8243c', cheese: '#f5cb42', cut: '#f8dc7a', hole: '#c48a1c', bowl: '#4f86b8', broth: '#d9702a', carrot: '#ff9a3a', pea: '#8fc33e', wood: '#96603a', plate: '#e6e2d6', meat: '#b0603a', bone: '#f6eedc',
  glass: '#4a9ad8', '*bolt': '#f6fbff', lid: '#7d5a9c', ruby: '#e0344e', gemc: '#2fcf9a', shine: '#ffffff', ink: '#241420', boot: '#a5562a', wing: '#eef4f8', red: '#d8402f', steel: '#a9b8c6', violet: '#7a48c0', page: '#f7f0dc', dark: '#3a2424', '*fire': '#ff9a26'
};
export const POISON = { crust: '#9bb04c', cheese: '#a9c44a', cut: '#c3d87a', broth: '#7fae3a', meat: '#7c8a3a', jam: '#5c2c7c', plate: '#d8dcc0' };

/* ---------- things in the air; f.i = spin frame 0..3 ---------- */
export const SHOTS = {
  bell: i => [cone('gold', 0, 0, 0, 6, 4.2, 2, [i * 90, 0, 0]), sph('goldd', 0, 0, 3, 1.4)],
  comb: i => [cone('gold', 0, 0, 1, 4.4, 3.8, 3.8, [0, i * 45, 0]), sph('goldd', 1, 1, 4, 1.2), sph('page', -1.4, 1.4, 4, .9)],
  spark: i => [sph('*bolt', 0, 0, 3, 2.4), ...[0, 1, 2, 3].map(k => cap('*fire', 0, 0, 3, cos(k * PI / 2 + i * .4) * 5, sin(k * PI / 2 + i * .4) * 5, 3, 1.5, .4))],
  letter: i => [box('page', 0, 0, 3, 4.6, 3, .8, .2, [0, 0, i * 45]), sph('ruby', 0, 0, 4, 1.3)],
  ember: i => [sph('*fire', 0, 0, 3, 3 + (i % 2) * .5), sph('*bolt', 0, .5, 4, 1.6)],
  slime: i => [ell('pea', 0, 0, 3, 3.4 + (i % 2), 3.4 - (i % 2) * .6, 3.4), sph('shine', -1, 1, 5.6, .8)],
  page: i => [box('page', 0, 0, 3, 3.6, 4.4, .7, .2, [0, 0, i * 45]), box('ruby', 0, 0, 3.8, 2, .5, .4, .1, [0, 0, i * 45])]
};

/* ---------- the Proctor: your host. f.m = mouth 0..2, f.blink ---------- */
export const PROCTOR = f => [
  cone('gown', 0, 0, 0, 14, 17, 7), cone('collar', 0, 1.5, 11, 16.5, 9, 6), box('sash', 0, 9, 6, 2, 3, 7, .6, [-24, 0, 0]), ell('mask', 0, 1, 23.5, 8, 6.4, 9.4), ell('mask', 0, 6.6, 21.6, 1.3, 2, 3.4, [18, 0, 0]),
  ...both(k => [f.blink ? cap('ink', k * 1.8, 7.4, 25, k * 5, 6.4, 25, .6) : ell('ink', k * 3.5, 6.2, 25, 2.1, 1.5, 1.9), ...(f.blink ? [] : [sph('*eye', k * 3.3, 7.5, 24.9, .85)]), cap('brow', k * 1.6, 7.6, 27.6 + (k > 0 ? 1 : 0), k * 6, 5.8, 28.6 + (k > 0 ? 1.4 : -.6), .7), sph('rouge', k * 5.4, 5.2, 20.6, 1.4)]),
  tor('gold', 3.5, 7.4, 25, 2.7, .5, [90, 0, 0]), cap('gold', 6, 6, 23.6, 8, 3, 15, .35), f.m ? ell('ink', 0, 6.6, 17.6 - f.m * .3, 3 - f.m * .4, 1.4, .6 + f.m * .8) : cap('ink', -2.8, 6.5, 17.8, 3, 6.4, 18.8, .6),
  box('hat', 0, .4, 32.4, 11, 9.6, .9, .3, [0, 0, 45]), cone('hat', 0, .6, 29.5, 33, 6.8, 6), sph('gold', 0, .4, 33.6, 1), cap('gold', 0, .4, 33.6, -10, 5, 33.4, .5), cap('gold', -10, 5, 33.4, -10.6, 5.4, 25.5, .6, 1.4),
  sph('glove', 11.5, 11, 8, 2.8), cap('pencil', 9, 13.5, 4, 14, 9.6, 16, 1), sph('ink', 8.7, 13.8, 3.2, .8)];
export const PROCTOR_MATS = { gown: '#4a2a63', collar: '#efe4cf', sash: '#c23a3a', mask: '#f4ead6', ink: '#1c1022', '*eye': '#ff5a42', brow: '#5a3448', rouge: '#e59a8c', gold: '#e8b23a', hat: '#3a2250', glove: '#f7f1e2', pencil: '#d8362f' };
