/* ---------- boot and the frame loop ---------- */
(async () => {
  const fail = m => { const d = $('boot'); d.hidden = false; d.textContent = m; };
  try {
    await document.fonts.load('20px "Ordeal Pixel"').catch(() => { }); const img = new Image(); img.src = SHEET.png; await img.decode();
    if (!Opt.autoSet) Opt.auto = undefined; // unset: on in Mayhem, off in Classic
    R3.init($('c'), img); R3.crt = Opt.crt ? 1 : 0; Input.bind($('c')); UI.wire(); paintIcons(document.body); icon($('procF'), 'proctor', 0); UI.title(); $('boot').hidden = true;
  } catch (e) { console.error(e); return fail(/WebGL/.test(e.message) ? 'This device will not start WebGL 2, which the Ordeal needs. Try an up-to-date Safari or Chrome.' : 'The Ordeal could not start: ' + e.message); }
  let rs; const onSize = () => { clearTimeout(rs); rs = setTimeout(() => { R3.resize(); if (G.mode === 'title') { titleScreen(); } else setView(); UI.layout(); camSnap(); }, 120); }; addEventListener('resize', onSize); addEventListener('orientationchange', onSize);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (UI.screen === 'play' && G.mode !== 'title') UI.pause(); Proctor.hush(); } });
  let last = performance.now(), acc = 0, spin = 0; const DT = 1 / 60;
  function frame(now) {
    requestAnimationFrame(frame); const el = Math.min(.1, (now - last) / 1000); last = now; acc = Math.min(acc + el, DT * 4); Input.poll(); UI.nav();
    const run = UI.screen === 'play' || G.mode === 'title';
    while (acc >= DT) { acc -= DT; if (run && !UI.fading) { step(DT); camMove(DT); Input.endFrame(); } }
    if (UI.fading) { UI.fading.t += el * 3.2; G.fade = Math.min(1, UI.fading.t); if (UI.fading.t >= 1.15) { const f = UI.fading.f; UI.fading = null; f(); } }
    draw(); Proctor.tick(el); if (UI.screen === 'play') UI.hudTick(); Input.endFrame();
    if (UI.screen === 'select' && (spin += el * 4) > 1) { spin = 0; UI.sp = ((UI.sp || 0) + 1) % 8; document.querySelectorAll('.hero .big').forEach((c, i) => icon(c, HKEYS[i] + '_big', document.querySelectorAll('.hero')[i].classList.contains('on') ? UI.sp : 0)); }
  }
  requestAnimationFrame(frame); window.__ordeal = { LINES, PERKS, RULES, step, camMove, draw, G, R3, UI, Input, Opt, startRun, startFloor, Proctor, Snd, FLOOR, solid, flood, code };
})();
