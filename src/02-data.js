/* ---------- who, what and how much ---------- */
const HEROES = {
  bellringer: { name: 'Bellringer', colour: '#ff6a4d', shot: 's_bell', snd: 'bell', spd: 4.5, armour: .3, dmg: 3, shotSpd: 10, melee: 4, magic: 2, bars: [5, 4, 2, 1], blurb: 'Throws bells. Hits like one, too.' },
  beekeeper: { name: 'Beekeeper', colour: '#ffd23f', shot: 's_comb', snd: 'comb', spd: 5, armour: .42, dmg: 2, shotSpd: 11.5, melee: 3, magic: 3, bars: [3, 5, 3, 2], blurb: 'Padded suit. Has been stung by worse.' },
  lamplighter: { name: 'Lamplighter', colour: '#b98cff', shot: 's_spark', snd: 'spark', spd: 5.1, armour: .08, dmg: 2, shotSpd: 13, melee: 1, magic: 6, bars: [3, 1, 3, 5], blurb: 'Thin coat. Alarming with a storm jar.' },
  courier: { name: 'Courier', colour: '#3fe0b8', shot: 's_letter', snd: 'letter', spd: 6.1, armour: .16, dmg: 2, shotSpd: 16, melee: 2, magic: 4, bars: [2, 2, 5, 4], blurb: 'Fast. The post has never been late.' }
};
const HKEYS = Object.keys(HEROES), BAR_NAMES = ['Throw', 'Armour', 'Speed', 'Jars'];

// hp is per tier; dmg is before armour
const FOES = {
  skitter: { spd: 3.3, r: .33, hp: 2, dmg: 12, score: 10, goo: [150, 190, 60], burst: 1 },
  mudjack: { spd: 2.6, r: .4, hp: 2, dmg: 9, score: 15, goo: [150, 105, 65] },
  kilnhead: { spd: 2.35, r: .37, hp: 2, dmg: 7, score: 20, goo: [255, 140, 40], range: 7.5, shot: 's_ember' },
  gulper: { spd: 2.3, r: .4, hp: 2, dmg: 9, score: 20, goo: [80, 190, 130], lob: 1 },
  glint: { spd: 3.1, r: .35, hp: 2, dmg: 10, score: 25, goo: [190, 235, 250], blink: 1 },
  auditor: { spd: 2.7, r: .38, hp: 60, dmg: 5, score: 1000, goo: [90, 70, 120], immune: 1 },
  magpie: { spd: 6, r: .33, hp: 3, dmg: 0, score: 300, goo: [70, 110, 210] },
  queen: { spd: 2.4, r: .85, hp: 190, dmg: 26, score: 3000, goo: [190, 60, 110], boss: 1, name: 'The Queen Skitter' },
  kiln: { spd: 1.5, r: .85, hp: 230, dmg: 24, score: 3500, goo: [255, 140, 40], boss: 1, name: 'The Grand Kiln' },
  chief: { spd: 2.6, r: .75, hp: 230, dmg: 22, score: 4000, goo: [90, 70, 120], boss: 1, name: 'The Chief Auditor' }
};
const FOOD = ['pie', 'cheese', 'soup', 'roast'];
const POWERS = { // permanent kit found on the floor
  boots: { stat: 'spd', name: 'Winged boots', what: 'move faster' }, mitt: { stat: 'dmg', name: 'Pitching mitt', what: 'throw harder' }, plate: { stat: 'armour', name: 'Second-hand plate', what: 'take less damage' },
  whistle: { stat: 'shotSpd', name: 'Brass whistle', what: 'throw faster' }, book: { stat: 'magic', name: 'Banned book', what: 'stronger jars' }, knuckle: { stat: 'melee', name: 'Rude knuckles', what: 'hit harder up close' }
};
const CHARMS = { ball: { name: 'Rubber ball', what: 'shots bounce', t: 22 }, cloak: { name: 'Borrowed cloak', what: 'nobody can see you', t: 14 }, egg: { name: 'Golden egg', what: 'nothing can hurt you', t: 10 } };

const THEMES = [
  { name: 'cellar', floor: 'flag', fc: ['#84776a', '#776b66'], wall: 'brick', wc: '#4d78a8', amb: 1 },
  { name: 'pantry', floor: 'check', fc: ['#8f9a78', '#6f7d6c'], wall: 'cobble', wc: '#b34a3c', amb: 1 },
  { name: 'garden', floor: 'dirt', fc: ['#94734c', '#7f5f3f'], wall: 'hedge', wc: '#3f8f4a', amb: 1 },
  { name: 'archive', floor: 'plank', fc: ['#8d6240', '#7d5437'], wall: 'slab', wc: '#7c56b4', amb: .96 },
  { name: 'foundry', floor: 'plate', fc: ['#5d6675', '#525a69'], wall: 'brick', wc: '#cf7a33', amb: .94 },
  { name: 'aquifer', floor: 'hex', fc: ['#3f7278', '#36646c'], wall: 'cobble', wc: '#9fb2b4', amb: .96 },
  { name: 'chapel', floor: 'herring', fc: ['#9a8b86', '#84757a'], wall: 'slab', wc: '#b89a3c', amb: 1 },
  { name: 'cabinet', floor: 'check', fc: ['#4e4668', '#403a58'], wall: 'crystal', wc: '#c9508f', amb: .92 }
];

/* ---------- Mayhem: perks chosen between floors, and the Proctor's house rules ---------- */
const PERKS = {
  twin: { name: 'Second Opinion', icon: 's_letter', max: 3, what: '+1 projectile per throw' },
  bounce: { name: 'Rubber Coating', icon: 'ball', max: 3, what: 'Throws bounce +1 time' },
  pierce: { name: 'Pointed Remark', icon: 'knuckle', max: 3, what: 'Throws pass through +1 monster' },
  quick: { name: 'Itchy Wrist', icon: 'whistle', max: 5, what: '+22% throwing speed' },
  heavy: { name: 'Heavier Things', icon: 'mitt', max: 5, what: '+35% damage' },
  brisk: { name: 'Sensible Shoes', icon: 'boots', max: 3, what: '+10% running speed' },
  coat: { name: 'Thick Skin', icon: 'plate', max: 4, what: '−15% damage taken' },
  lunch: { name: 'Packed Lunch', icon: 'roast', max: 9, what: 'Heal 300 and +100 maximum health' },
  zap: { name: 'Static Cling', icon: 's_spark', max: 3, what: 'Hits can arc lightning to 3 nearby monsters' },
  boom: { name: 'Combustible', icon: 'barrel', max: 3, what: '+12% chance that kills explode' },
  orbit: { name: 'Orbiting Cutlery', icon: 'gem', max: 4, what: '+1 blade circling you' },
  leech: { name: 'Finders Keepers', icon: 'cookie', max: 3, what: 'Heal 12 for every 10 kills' },
  hoard: { name: 'Jam Jars', icon: 'jar', max: 4, what: '+2 storm jars, and they hit harder' },
  slick: { name: 'Buttered Soles', icon: 'coin', max: 3, what: 'Dash recharges faster and hurts what it hits' },
  back: { name: 'Rude Gesture', icon: 's_bell', max: 1, what: 'Also throw behind you' },
  spare: { name: 'Spare Life', icon: 'egg', max: 2, what: 'Survive death once with 300 health' },
  chill: { name: 'Cold Shoulder', icon: 'plate', max: 1, what: 'Hits slow monsters down' },
  pet: { name: 'Pet Skitter', icon: 'skitter1', max: 2, what: 'A beetle that has decided it likes you' }
};
const RULES = {
  dark: { name: 'Lights Out', what: 'You brought a lamp. Probably.' },
  double: { name: 'Double Booking', what: 'Dens work twice as fast. Double score.' },
  volatile: { name: 'Volatile', what: 'Monsters explode. Mind the other monsters.' },
  giant: { name: 'Growth Spurt', what: 'Fewer monsters. More of each one.' },
  ice: { name: 'Freshly Mopped', what: 'The floor is slippery. There was no sign.' },
  sale: { name: 'Barrel Sale', what: 'Everything must go. Up.' },
  rush: { name: 'Rush Hour', what: 'Everyone moves faster. Yes, them too.' },
  moult: { name: 'Beetle Season', what: 'Only skitters. All of the skitters.' },
  rubber: { name: 'Rubber Walls', what: 'Everyone’s shots bounce.' }
};
