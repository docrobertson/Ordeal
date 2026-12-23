/* ---------- input: keyboard ×2, mouse, touch sticks, gamepads and arcade sticks ---------- */
const Input = (() => {
  const keys = new Set(), hit = new Set(), mouse = { x: 0, y: 0, down: false, t: -9 }, T = { L: null, R: null, lx: 0, ly: 0, rx: 0, ry: 0, fire: false, jar: 0, dash: 0, used: false }, padPrev = {}, padNow = {};
  const KB = { kb1: { l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'], fire: ['Space'], jar: ['KeyE', 'KeyQ'], dash: ['ShiftLeft', 'KeyC'] }, kb2: { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'], fire: ['Enter', 'ControlRight', 'Slash'], jar: ['Period', 'Backslash', 'AltRight'], dash: ['ShiftRight', 'Comma'] } };
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey && e.code !== 'ControlRight') return; if (!e.repeat) { hit.add(e.code); Snd.unlock(); Proctor.prime(); } keys.add(e.code); if (/^(Arrow|Space|Enter|Tab|Slash|Quote)/.test(e.code)) e.preventDefault(); });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); mouse.down = false; if (UI.screen === 'play' && G.mode !== 'title') UI.pause(); });
  const now = () => performance.now() / 1000, any = a => a.some(k => keys.has(k)), anyHit = a => a.some(k => hit.has(k));
  // D-pads on generic arcade sticks often arrive as one "hat" axis: eight steps clockwise from up.
  const hat = v => { if (v === undefined || v < -1.05 || v > 1.05) return [0, 0]; const a = Math.round((v + 1) * 3.5) * Math.PI / 4; return [Math.round(Math.sin(a)), -Math.round(Math.cos(a))]; };
  const dz = (x, y, z = .28) => { const m = Math.hypot(x, y); if (m < z) return [0, 0]; const k = Math.min(1, (m - z) / (.92 - z)) / m; return [x * k, y * k]; };
  function pads() { let l = []; try { l = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected); } catch { } return l; }
  function poll() {
    for (const k in padNow) padPrev[k] = padNow[k]; const seen = new Set();
    for (const p of pads()) {
      const id = 'pad' + p.index, b = i => { const q = p.buttons[i]; return !!q && (q.pressed || q.value > .4); }, std = p.mapping === 'standard'; seen.add(id);
      let [x, y] = dz(p.axes[0] || 0, p.axes[1] || 0), ax = 0, ay = 0; if (std) { if (b(14)) x = -1; if (b(15)) x = 1; if (b(12)) y = -1; if (b(13)) y = 1; [ax, ay] = dz(p.axes[2] || 0, p.axes[3] || 0, .35); } else if (!x && !y) for (const i of [9, 4, 6]) if (p.axes.length > i) { const [a, c] = i === 9 ? hat(p.axes[9]) : [Math.abs(p.axes[i]) > .6 ? Math.sign(p.axes[i]) : 0, Math.abs(p.axes[i + 1] || 0) > .6 ? Math.sign(p.axes[i + 1]) : 0]; if ((a || c) && (i === 9 || p.axes.length <= 8)) { x = a; y = c; break; } }
      padNow[id] = { x, y, ax, ay, fire: b(0) || (std && b(7)), dash: b(1) || (std && b(5)), jar: b(2) || b(3) || (std && (b(4) || b(6))), start: b(9) || (!std && b(8)), any: p.buttons.some((_, i) => b(i)) };
    }
    for (const k in padNow) if (!seen.has(k)) { delete padNow[k]; UI.toast?.('Controller disconnected'); if (UI.screen === 'play' && G.players.some(q => q.devs.includes(k))) UI.pause(); }
    for (const k of seen) if (!padPrev[k]) UI.toast?.('Controller connected');
  }
  const edge = (id, k) => padNow[id]?.[k] && !padPrev[id]?.[k];
  function read(dev) {
    if (KB[dev]) { const k = KB[dev]; return { x: any(k.r) - any(k.l), y: any(k.d) - any(k.u), ax: 0, ay: 0, fire: any(k.fire), jar: anyHit(k.jar), dash: anyHit(k.dash) }; }
    if (dev === 'touch') { const r = { x: T.lx, y: T.ly, ax: T.rx, ay: T.ry, fire: T.fire, jar: T.jar > 0, dash: T.dash > 0 }; T.jar = T.dash = 0; return r; }
    const p = padNow[dev]; return p ? { ...p, jar: edge(dev, 'jar'), dash: edge(dev, 'dash') } : null;
  }
  return {
    T, mouse, keys, poll, padIds: () => Object.keys(padNow), edge, hitKey: c => hit.has(c), endFrame: () => hit.clear(),
    // Merge every device a player holds.
    for(p) { const o = { x: 0, y: 0, ax: 0, ay: 0, fire: false, jar: false, dash: false }; for (const d of p.devs) { const r = read(d); if (!r) continue; if (Math.hypot(r.x, r.y) > Math.hypot(o.x, o.y)) { o.x = r.x; o.y = r.y; } if (r.ax || r.ay) { o.ax = r.ax; o.ay = r.ay; } o.fire ||= r.fire; o.jar ||= r.jar; o.dash ||= r.dash; } return o; },
    mouseFresh: () => now() - mouse.t < 4,
    // Menu navigation from any device: returns {x,y,ok,back,start,dev} edges.
    nav(dev) {
      if (dev === 'kb1' || dev === 'kb2') { const k = KB[dev]; return { x: anyHit(k.r) - anyHit(k.l), y: anyHit(k.d) - anyHit(k.u), ok: anyHit(dev === 'kb1' ? ['Space'] : ['Enter']), back: anyHit(dev === 'kb1' ? ['Escape'] : ['Backspace']), dev }; }
      const p = padNow[dev], q = padPrev[dev] || {}; if (!p) return { x: 0, y: 0, dev }; const s = v => (v > .5 ? 1 : v < -.5 ? -1 : 0), x = s(p.x), y = s(p.y); return { x: x !== s(q.x || 0) ? x : 0, y: y !== s(q.y || 0) ? y : 0, ok: edge(dev, 'fire') || edge(dev, 'start'), back: edge(dev, 'dash'), start: edge(dev, 'start'), dev };
    },
    // Touch and mouse on the playfield. Left half steers from wherever the thumb lands; right half aims or throws.
    bind(cv) {
      const RAD = 46, stick = (el, on, x, y, dx, dy) => { el.classList.toggle('on', on); if (on) { el.style.left = x + 'px'; el.style.top = y + 'px'; el.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; } else { el.style.left = el.style.top = ''; el.firstElementChild.style.transform = ''; } };
      const sl = document.getElementById('stickL'), sr = document.getElementById('stickR');
      const mv = (s, e, el, kx, ky) => { let dx = e.clientX - s.x, dy = e.clientY - s.y; const m = Math.hypot(dx, dy); if (m > RAD * 1.5) { s.x += dx * (1 - RAD * 1.5 / m); s.y += dy * (1 - RAD * 1.5 / m); dx = e.clientX - s.x; dy = e.clientY - s.y; } const k = Math.min(1, RAD / (m || 1)), q = m < 9 ? 0 : Math.min(1, m / (RAD * .7)) / (m || 1); T[kx] = dx * q; T[ky] = dy * q; stick(el, true, s.x, s.y, dx * k, dy * k); };
      cv.addEventListener('pointerdown', e => {
        Snd.unlock(); Proctor.prime(); if (UI.screen !== 'play') return; e.preventDefault(); if (e.pointerType === 'mouse') { mouse.down = e.button === 0; if (e.button === 2) T.dash = 1; mouse.t = now(); return; }
        T.used = true; UI.touch(true); try { cv.setPointerCapture(e.pointerId); } catch { } const left = e.clientX < innerWidth * .5;
        if (left && !T.L) { T.L = { id: e.pointerId, x: e.clientX, y: e.clientY }; stick(sl, true, e.clientX, e.clientY, 0, 0); } else if (!left && !T.R) { T.R = { id: e.pointerId, x: e.clientX, y: e.clientY }; if (G.mode === 'classic') { T.fire = true; sr.classList.add('on'); } else stick(sr, true, e.clientX, e.clientY, 0, 0); }
      });
      cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = now(); return; } if (T.L?.id === e.pointerId) mv(T.L, e, sl, 'lx', 'ly'); else if (T.R?.id === e.pointerId && G.mode !== 'classic') mv(T.R, e, sr, 'rx', 'ry'); });
      const up = e => { if (e.pointerType === 'mouse') { mouse.down = false; return; } if (T.L?.id === e.pointerId) { T.L = null; T.lx = T.ly = 0; stick(sl, false); } if (T.R?.id === e.pointerId) { T.R = null; T.rx = T.ry = 0; T.fire = false; stick(sr, false); } };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
      for (const [id, k] of [['bJar', 'jar'], ['bDash', 'dash']]) document.getElementById(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); T[k] = 1; });
      for (const n of ['gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('touchmove', e => { if (!e.target.closest?.('.scroll,.screen')) e.preventDefault(); }, { passive: false });
    },
    release() { T.L = T.R = null; T.lx = T.ly = T.rx = T.ry = 0; T.fire = false; keys.clear(); mouse.down = false; for (const i of ['stickL', 'stickR']) { const el = document.getElementById(i); el.classList.remove('on'); el.style.left = el.style.top = ''; el.firstElementChild.style.transform = ''; } }
  };
})();
