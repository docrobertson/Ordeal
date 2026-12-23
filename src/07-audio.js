/* ---------- sound: every effect and tune is synthesised; the Proctor uses the device's own speech voice ---------- */
const Snd = (() => {
  let ac, master, sfxG, musG, noiseB, song = null, step = 0, next = 0, timer, duck = 1; const last = {};
  const on = () => ac && ac.state === 'running';
  function unlock() {
    if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } ac = new C(); master = ac.createDynamicsCompressor(); master.threshold.value = -14; master.connect(ac.destination); sfxG = ac.createGain(); musG = ac.createGain(); sfxG.connect(master); musG.connect(master);
      noiseB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; levels(); timer = setInterval(tick, 60); }
    if (ac.state !== 'running') ac.resume().catch(() => { });
  }
  function levels() { if (!ac) return; sfxG.gain.setTargetAtTime(Opt.sfx / 10 * .5, ac.currentTime, .02); musG.gain.setTargetAtTime(Opt.music / 10 * .3 * duck, ac.currentTime, .12); }
  const env = (g, t, a, v, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + a + d); };
  function tone(type, f0, f1, d, v, o = {}) { const t = (o.t || ac.currentTime) + (o.at || 0), n = ac.createOscillator(), g = ac.createGain(); n.type = type; n.frequency.setValueAtTime(f0, t); if (f1 !== f0) n.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); env(g, t, o.a || .004, v, d); n.connect(g); g.connect(o.out || sfxG); n.start(t); n.stop(t + d + .1); }
  function hiss(type, f0, f1, d, v, o = {}) { const t = (o.t || ac.currentTime) + (o.at || 0), n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = noiseB; n.loop = true; f.type = type; f.Q.value = o.q || 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d); env(g, t, o.a || .003, v, d); n.connect(f); f.connect(g); g.connect(o.out || sfxG); n.start(t, Math.random()); n.stop(t + d + .1); }
  const arp = (type, notes, gap, d, v) => notes.forEach((n, i) => tone(type, n, n, d, v, { at: i * gap }));
  const FX = {
    bell: () => { tone('triangle', 620, 600, .3, .22); tone('sine', 1670, 1650, .22, .09); }, comb: () => hiss('bandpass', 900, 2200, .12, .5, { q: 2 }), spark: () => { tone('sawtooth', 1300, 300, .12, .12); hiss('highpass', 3000, 6000, .08, .15); }, letter: () => hiss('highpass', 2500, 6500, .08, .35),
    hit: () => { tone('square', 240, 120, .06, .16); hiss('lowpass', 1800, 500, .05, .3); }, wall: () => hiss('bandpass', 700, 300, .05, .22, { q: 3 }), crack: () => { hiss('lowpass', 900, 200, .18, .6); tone('square', 110, 60, .12, .15); },
    skitter: () => { tone('square', 700, 180, .08, .12); hiss('bandpass', 2600, 900, .09, .4); }, mudjack: () => { tone('sine', 190, 60, .16, .45); hiss('lowpass', 700, 150, .13, .4); }, kilnhead: () => { hiss('highpass', 1500, 4000, .14, .3); tone('triangle', 500, 140, .12, .2); }, gulper: () => tone('sine', 420, 90, .16, .35), glint: () => arp('triangle', [2100, 1700, 2600], .025, .09, .12), magpie: () => arp('sawtooth', [900, 700, 500], .05, .07, .15),
    burst: () => { hiss('bandpass', 1200, 300, .12, .55); tone('square', 300, 80, .1, .18); }, bite: () => { hiss('lowpass', 1500, 300, .08, .5); tone('sawtooth', 160, 90, .1, .22); }, ember: () => { hiss('bandpass', 500, 1400, .14, .25); }, lob: () => tone('sine', 180, 520, .2, .2), splat: () => { hiss('lowpass', 1400, 200, .15, .5); tone('sine', 200, 60, .1, .3); },
    den: () => { hiss('lowpass', 2400, 120, .45, .8); tone('square', 130, 40, .35, .3); arp('triangle', [330, 247, 165], .07, .12, .2); }, denhit: () => { hiss('lowpass', 1200, 300, .07, .4); tone('triangle', 170, 110, .08, .3); },
    food: () => { for (let i = 0; i < 3; i++) hiss('bandpass', 1000, 500, .05, .5, { at: i * .09, q: 2 }); arp('triangle', [392, 523, 659], .08, .14, .2); }, bad: () => { tone('sawtooth', 220, 80, .5, .2); tone('sawtooth', 233, 84, .5, .2); }, ruin: () => { hiss('lowpass', 1600, 200, .2, .6); arp('square', [330, 262, 196], .09, .12, .13); },
    key: () => arp('square', [988, 1319], .06, .13, .13), gate: () => { hiss('lowpass', 500, 90, .5, .6); tone('sawtooth', 70, 45, .45, .25); tone('square', 880, 880, .05, .1); }, coin: () => arp('square', [1175, 1568], .045, .1, .1), gem: () => arp('triangle', [784, 988, 1319, 1568], .045, .14, .16), power: () => arp('square', [392, 494, 587, 784, 988], .06, .16, .13), jar: () => arp('triangle', [660, 880], .06, .14, .2),
    storm: () => { hiss('highpass', 800, 5000, .1, .7); hiss('lowpass', 4000, 60, 1.1, 1.1, { at: .04 }); tone('sawtooth', 90, 28, .9, .5, { at: .04 }); for (let i = 0; i < 5; i++) tone('sawtooth', 2000 + Math.random() * 1500, 200, .07, .12, { at: i * .06 }); }, boom: () => { hiss('lowpass', 1800, 50, .5, .9); tone('sine', 110, 30, .4, .6); },
    hurt: () => tone('sawtooth', 300, 130, .14, .25), beat: () => { tone('sine', 62, 45, .12, .6); tone('sine', 58, 42, .12, .45, { at: .2 }); }, stun: () => arp('square', [200, 420, 200, 420, 200], .05, .06, .15), tele: () => { tone('sine', 300, 1500, .25, .25); tone('sine', 1500, 300, .25, .2, { at: .12 }); }, plate: () => { tone('square', 90, 70, .08, .4); hiss('lowpass', 400, 80, .7, .6, { at: .12 }); },
    exit: () => arp('triangle', [523, 440, 349, 262, 196], .09, .2, .25), dead: () => { arp('sawtooth', [330, 311, 294, 220, 147], .16, .26, .2); hiss('lowpass', 800, 60, .8, .5); }, dash: () => hiss('bandpass', 600, 3000, .16, .5, { q: 1.5 }), zap: () => { tone('sawtooth', 2400, 400, .09, .13); hiss('highpass', 4000, 7000, .06, .2); }, drain: () => tone('sawtooth', 130, 95, .1, .3), caw: () => { tone('sawtooth', 820, 560, .13, .22); tone('sawtooth', 780, 480, .16, .22, { at: .17 }); },
    move: () => tone('square', 520, 520, .03, .08), ok: () => arp('square', [523, 784], .05, .09, .12), back: () => tone('square', 330, 220, .08, .1), tickk: () => tone('square', 1400, 1400, .03, .14), frenzy: () => arp('sawtooth', [392, 523, 659, 784, 1047], .05, .15, .16), perk: () => arp('triangle', [523, 659, 784, 1047, 1319], .07, .25, .2), roar: () => { tone('sawtooth', 120, 48, .9, .5); tone('sawtooth', 127, 44, .9, .5); hiss('lowpass', 900, 120, .8, .6); }
  };
  const GAP = { hit: 40, wall: 50, bite: 90, hurt: 110, ember: 70, drain: 110, coin: 50, zap: 60, burst: 50, boom: 70, skitter: 45, mudjack: 45, kilnhead: 45, gulper: 45, glint: 45 };
  function sfx(n) { if (!on() || !FX[n] || !Opt.sfx) return; const t = performance.now(); if (t - (last[n] || 0) < (GAP[n] || 30)) return; last[n] = t; FX[n](); }

  /* Tunes: bars follow a chord list (scale degrees); bass and arp are relative to the chord, the lead is absolute.
     0-9 then a,b,c... are scale steps, '.' rests. */
  const HM = [0, 2, 3, 5, 7, 8, 11], PH = [0, 1, 4, 5, 7, 8, 10], MA = [0, 2, 4, 5, 7, 9, 11];
  const SONGS = {
    title: { bpm: 96, root: 38, sc: HM, ch: [0, 5, 3, 4], bass: '0.....0.4...2...', arp: '..2.4.7...4.2...', lead: 'b...9...8.9.7.......9...7...8.7.5.......7...5...6.5.3.......4...6...8.7.6...', drum: 'k...h...s...h.h.', lv: .13 },
    classic: { bpm: 104, root: 33, sc: HM, ch: [0, 0, 3, 0, 5, 3, 4, 4], bass: '0.......0..0....', arp: '....4.......7...', lead: '................................................................7...8...9.......b...9...8.......7.......9...8...6...............', drum: 'k.......t...t...', lv: .07 },
    mayhem: { bpm: 142, root: 33, sc: HM, ch: [0, 0, 5, 4], bass: '0.0.7.0.0.0.7.6.', arp: '0.4.7.4.9.7.4.7.', lead: '7...7.9.b...9.8.7.......b.c.b...c...c.b.9...7.5.6...8...b...d...', drum: 'k.h.s.h.k.k.s.hh', lv: .1 },
    boss: { bpm: 154, root: 31, sc: PH, ch: [0, 1, 0, 6], bass: '0.00..0.0.00.1.0', arp: '7.8.7.4.7.8.b.8.', lead: 'e.......d...b...c.......b...8...e...e...d.e.d.b.a...9...8...6...', drum: 'k.hks.h.k.hks.ss', lv: .1 },
    recess: { bpm: 172, root: 36, sc: MA, ch: [0, 5, 3, 4], bass: '0...4...0...4...', arp: '..7.9...7.9.b...', lead: 'b.b.9.b.e...c...a.a.9.a.c...9...8.8.7.8.a...c...b.d.b.8.6.8.b...', drum: 'k.h.s.h.k.h.s.h.', lv: .1 },
    over: { bpm: 66, root: 38, sc: HM, ch: [0, 3, 4, 0], bass: '0.......4.......', arp: '....2.......4...', lead: 'b.......9.......a.......7.......8.......6.......7...............', drum: '................', lv: .13 }
  };
  const hz = m => 440 * 2 ** ((m - 69) / 12), deg = c => parseInt(c, 36), note = (s, d) => hz(s.root + s.sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7));
  function tick() {
    if (!on() || !song) return; const s = SONGS[song], dt = 60 / s.bpm / 4; if (next < ac.currentTime - .3) next = ac.currentTime + .05;
    while (next < ac.currentTime + .2) { const b = Math.floor(step / 16), c = s.ch[b % s.ch.length], i = step % 16, o = { t: next, out: musG }; let q;
      if (Opt.music) {
        if ((q = s.bass[i]) !== '.') { tone('triangle', note(s, deg(q) + c), note(s, deg(q) + c), dt * 2.2, .75, o); tone('square', note(s, deg(q) + c), note(s, deg(q) + c), dt * 1.2, .1, o); }
        if ((q = s.arp[i]) !== '.') tone('square', note(s, deg(q) + c + 14), note(s, deg(q) + c + 14), dt * 1.3, .1, o);
        const L = s.lead; if ((q = L[step % L.length]) !== '.') { tone('sawtooth', note(s, deg(q) + 14), note(s, deg(q) + 14), dt * 3.4, s.lv * 1.3, { ...o, a: .012 }); tone('square', note(s, deg(q) + 14) * 1.004, note(s, deg(q) + 14) * 1.004, dt * 3, s.lv, o); }
        q = s.drum[i]; if (q === 'k') tone('sine', 130, 42, .13, .9, o); else if (q === 's') { hiss('highpass', 1400, 2600, .1, .35, o); tone('triangle', 210, 130, .08, .3, o); } else if (q === 'h') hiss('highpass', 7000, 8000, .03, .16, o); else if (q === 't') tone('square', 900, 880, .015, .1, o);
      } next += dt; step++; }
  }
  return { unlock, levels, sfx, names: Object.keys(FX), songs: Object.keys(SONGS), music(n) { if (song === n) return; song = n; step = 0; next = ac ? ac.currentTime + .08 : 0; }, duck(v) { duck = v; levels(); }, get ready() { return on(); }, blip(p) { if (on() && Opt.sfx) tone('triangle', p, p * .8, .045, .16); } };
})();

/* The Proctor. Lines are always shown; they are also spoken when the device has a voice. */
const Proctor = (() => {
  const S = window.speechSynthesis, bag = {}, cool = {}; let voice = null, until = 0, cur = null, prio = 0, typed = 0, heard = false, primed = false;
  function choose() { if (!S) return; const v = S.getVoices().filter(x => /^en/i.test(x.lang)); const rank = [/Daniel.*(Enhanced|Premium)/i, /Oliver|Arthur/i, /Daniel/i, /Google UK English Male/i, /(Ryan|George|Thomas).*Natural|Microsoft (George|Ryan)/i, /en.GB/i, /Alex|Fred|Aaron/i]; for (const r of rank) { const f = v.find(x => r.test(x.name) || r.test(x.lang)); if (f) { voice = f; return; } } voice = v[0] || null; }
  if (S) { choose(); try { S.addEventListener('voiceschanged', choose); } catch { S.onvoiceschanged = choose; } }
  const fill = (s, v) => s.replace(/\{(\w)\}/g, (_, k) => (v[k] === undefined ? '' : v[k]));
  function next(cat, list) { let b = bag[cat]; if (!b || !b.length) { b = bag[cat] = list.slice().sort(() => Math.random() - .5); } return b.pop(); }
  return {
    // force > 0 interrupts less important lines; gap = seconds before this category may speak again
    say(path, vars = {}, { p = 1, gap = 9, chance: ch = 1 } = {}) {
      const now = performance.now() / 1000; if (Math.random() > ch || (cool[path] || 0) > now || (now < until && p <= prio)) return false;
      const list = path.split('.').reduce((o, k) => o && o[k], LINES); if (!list) return false; cool[path] = now + gap; this.speak(fill(next(path, list), vars), p); return true;
    },
    speak(text, p = 1) {
      const now = performance.now() / 1000, long = 1.5 + text.length * .062; cur = text; typed = 0; prio = p; until = now + long; UI.say(text); heard = false;
      if (S && Opt.voice) { try { S.cancel(); const u = new SpeechSynthesisUtterance(text); if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-GB'; u.pitch = .55; u.rate = 1.02; u.volume = Opt.voice / 10; u.onstart = () => { heard = true; Snd.duck(.4); }; u.onerror = () => Snd.duck(1); u.onend = () => { Snd.duck(1); if (heard && cur === text) until = Math.min(until, performance.now() / 1000 + .8); }; S.speak(u); } catch { } }
    },
    prime() { if (S && !primed) { primed = true; choose(); try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; S.speak(u); } catch { } } }, // iOS wants the first utterance to come from a tap
    hush() { try { S && S.cancel(); } catch { } until = 0; cur = null; Snd.duck(1); UI.say(null); },
    tick(dt) { if (!cur) return; const n = performance.now() / 1000; const before = typed | 0; typed = Math.min(cur.length, typed + dt * 34); if ((typed | 0) !== before) { UI.sayUpTo(typed | 0, (typed | 0) % 6 < 3); if (!heard && Opt.voice && (typed | 0) % 3 === 0 && /\w/.test(cur[typed | 0] || '')) Snd.blip(110 + (cur.charCodeAt(typed | 0) % 9) * 9); } if (n > until) { cur = null; prio = 0; UI.say(null); Snd.duck(1); } },
    get busy() { return !!cur; }
  };
})();
