// Plumbing for a browser game: fixed-step loop, seeded random, events, input, tuning, sound buses, saves, test hook.
// Copy it into the project and write only the game. No library, works with canvas, WebGL, Three.js or PixiJS.
//
// The shape it expects, so each part can be built and tested alone:
//   sim.js    the rules. Pure: no DOM, no drawing, no clock, only the seeded random. Runs in Node, so bots can play it.
//   view.js   draws the state. Never changes it.   sound.js  hears events.   main.js  wires them.
// The rules say what happened (bus.emit('land', { speed })); picture, camera and sound each decide what that looks like.

// Same seed, same game. Give each use its own stream, so adding a particle never changes the level.
export function random(seed = 1, stream = 0) {
  let a = seed >>> 0, b = (stream * 0x9e3779b9) >>> 0, c = 0x243f6a88, d = 1;
  const next = () => { const t = (((a + b) | 0) + d) | 0; d = (d + 1) | 0; a = b ^ (b >>> 9); b = (c + (c << 3)) | 0; c = ((c << 21) | (c >>> 11)) + t | 0; return (t >>> 0) / 4294967296; };
  for (let i = 0; i < 15; i++) next();
  return Object.assign(next, { range: (lo, hi) => lo + (hi - lo) * next(), int: (n) => Math.floor(next() * n), pick: (l) => l[Math.floor(next() * l.length)],
    // Shuffled bag: every item once before any repeats. Feels fairer than pure chance.
    bag: (l) => { let q = []; return () => { if (!q.length) { q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } } return q.pop(); }; } });
}

export function events() {
  const map = new Map();
  return { on(name, fn) { (map.get(name) ?? map.set(name, new Set()).get(name)).add(fn); return () => map.get(name).delete(fn); },
    emit(name, data = {}) { map.get(name)?.forEach((f) => f(data)); map.get('*')?.forEach((f) => f(name, data)); } };
}

// tick(dt) runs the rules at a fixed rate; draw(alpha, dt) runs once per screen frame and blends the last two states by alpha.
// hold(ms) freezes the rules for a hit-stop; speed is slow motion. Both leave drawing smooth.
export function loop({ tick, draw, hz = 60, onpause = () => {} }) {
  const step = 1 / hz; let last = 0, acc = 0, frozen = 0, on = false, raf = 0;
  const me = { speed: 1, paused: false, ticks: 0, hold(ms) { frozen = Math.max(frozen, ms / 1000); },
    step(n = 1) { for (let i = 0; i < n; i++) { tick(step); me.ticks++; } },
    start() { if (!on) { on = true; last = performance.now(); raf = requestAnimationFrame(frame); } }, stop() { on = false; cancelAnimationFrame(raf); },
    pause(v = !me.paused) { if (v !== me.paused) { me.paused = v; onpause(v); } } };
  const frame = (now) => {
    if (!on) return; raf = requestAnimationFrame(frame);
    const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now; // a long stall never turns into a burst of catch-up, and a slow first load never runs time backward
    if (!me.paused) { if (frozen > 0) frozen -= dt; else for (acc += dt * me.speed; acc >= step; acc -= step) { tick(step); me.ticks++; } }
    draw(acc / step, dt);
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) me.pause(true); last = performance.now(); });
  return me;
}

// map: { jump: ['Space', 'KeyW', 'pad0'], left: ['ArrowLeft', 'KeyA', 'pad14'] }. Codes are key positions, so any keyboard layout works.
// pressed(name, ms) is true if it was pressed in the last ms and not used yet: that is input buffering. Call use(name) when it is spent.
export function input(el, map) {
  const down = new Set(), at = {}, fake = new Set(), of = (code) => Object.keys(map).filter((n) => map[n].includes(code));
  const me = { device: 'keys', pointer: { x: 0, y: 0, down: false, seen: false }, onpress: () => {},
    held: (n) => fake.has(n) || map[n].some((c) => down.has(c)), pressed: (n, ms = 90) => performance.now() - (at[n] ?? -1e9) <= ms, use: (n) => { at[n] = -1e9; },
    axis(neg, pos, stick) { const v = me.held(pos) - me.held(neg); if (v) return v; const p = navigator.getGamepads?.()[0], s = stick === undefined ? 0 : p?.axes[stick] ?? 0; return Math.abs(s) < 0.18 ? 0 : Math.sign(s) * (Math.abs(s) - 0.18) / 0.82; },
    poll() { const p = navigator.getGamepads?.()[0]; p?.buttons.forEach((b, i) => press(`pad${i}`, b.pressed, 'pad')); },
    press(n, on = true) { if (on) { fake.add(n); at[n] = performance.now(); me.onpress(n); } else fake.delete(n); } };
  const press = (code, on, device) => { if (on === down.has(code)) return; on ? down.add(code) : down.delete(code); if (on) { me.device = device; of(code).forEach((n) => { at[n] = performance.now(); me.onpress(n); }); } };
  addEventListener('keydown', (e) => { if (/^(INPUT|SELECT|TEXTAREA|BUTTON|A)$/.test(e.target.tagName) || e.metaKey || e.ctrlKey) return; if (of(e.code).length) e.preventDefault(); if (!e.repeat) press(e.code, true, 'keys'); });
  addEventListener('keyup', (e) => press(e.code, false)); addEventListener('blur', () => down.clear());
  const move = (e) => { const r = el.getBoundingClientRect(); Object.assign(me.pointer, { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, seen: true }); me.device = e.pointerType === 'mouse' ? 'mouse' : 'touch'; };
  el.addEventListener('pointerdown', (e) => { move(e); me.pointer.down = true; el.setPointerCapture?.(e.pointerId); press('pointer', true, me.device); });
  addEventListener('pointermove', (e) => { if (e.target === el || me.pointer.down) move(e); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { me.pointer.down = false; press('pointer', false); });
  el.style.touchAction = 'none';
  return me;
}

// Every number that shapes the feel lives in one object. Open the game with ?tune to change them while playing, then copy them back.
export function tuning(values, key = 'tune') {
  if (typeof document === 'undefined' || !new URLSearchParams(location.search).has('tune')) return values;
  Object.assign(values, JSON.parse(localStorage.getItem(key) || '{}'));
  const box = Object.assign(document.createElement('div'), { innerHTML: '<button>Copy</button> <button>Reset</button>' });
  box.style.cssText = 'position:fixed;right:8px;top:8px;z-index:999;max-height:94vh;overflow:auto;padding:10px;background:#111d;color:#fff;font:12px/1.5 ui-monospace,monospace';
  for (const k in values) { if (typeof values[k] !== 'number') continue; const v = values[k], row = document.createElement('label'), r = Object.assign(document.createElement('input'), { type: 'range', min: Math.min(0, v * 3), max: v ? Math.max(0, v * 3) : 1, step: 'any', value: v }), n = document.createElement('b');
    row.style.cssText = 'display:grid;grid-template-columns:130px 130px 54px;gap:8px'; n.textContent = +v.toFixed(3); row.append(k, r, n); r.oninput = () => { values[k] = +r.value; n.textContent = +values[k].toFixed(3); localStorage.setItem(key, JSON.stringify(values)); }; box.append(row); }
  const [copy, reset] = box.querySelectorAll('button'); copy.onclick = () => navigator.clipboard.writeText(JSON.stringify(values, null, 2)); reset.onclick = () => { localStorage.removeItem(key); location.reload(); };
  document.body.append(box); return values;
}

// Buses with their own volume, a room to put sounds in, a limiter so nothing clips. Browsers stay silent until the first press: call unlock() from it.
export function audio({ room = 2.2, damp = 2600 } = {}) {
  let ac, out, wet; const bus = {}, last = {}, vol = { music: 0.8, sfx: 1, ui: 0.8, ...JSON.parse(localStorage.getItem('volume') || '{}') };
  const me = { get ac() { return ac; }, bus, vol, muted: localStorage.getItem('muted') === '1',
    unlock() {
      if (ac) { ac.resume(); return false; }
      ac = new AudioContext(); const lim = new DynamicsCompressorNode(ac, { threshold: -8, knee: 6, ratio: 12, attack: 0.003, release: 0.2 });
      out = new GainNode(ac, { gain: me.muted ? 0 : 1 }); out.connect(lim).connect(ac.destination);
      const n = Math.round(ac.sampleRate * room), ir = ac.createBuffer(2, n, ac.sampleRate); // a room made from noise that dies away and loses its brightness
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let y = 0; for (let i = 0; i < n; i++) { const t = i / n, k = Math.exp(-2 * Math.PI * damp * (1 - t) ** 2 / ac.sampleRate); y = y * k + (Math.random() * 2 - 1) * (1 - k); d[i] = y * (1 - t) ** 3; } }
      wet = new ConvolverNode(ac, { buffer: ir }); wet.connect(new GainNode(ac, { gain: 2.4 })).connect(out);
      for (const k in vol) { bus[k] = new GainNode(ac, { gain: vol[k] }); bus[k].connect(out); }
      return true; },
    // A voice is a gain and a pan on a bus with some of it sent to the room. Connect sources to it. Repeats inside gap ms are dropped.
    voice(name, { on = 'sfx', gain = 1, pan = 0, send = 0.2, gap = 0 } = {}) {
      if (!ac || ac.currentTime * 1000 - (last[name] ?? -1e9) < gap) return null; last[name] = ac.currentTime * 1000;
      const g = new GainNode(ac, { gain }), p = new StereoPannerNode(ac, { pan: Math.max(-1, Math.min(1, pan)) }); g.connect(p).connect(bus[on]); if (send) p.connect(new GainNode(ac, { gain: send })).connect(wet); return g; },
    duck(to = 0.4, ms = 500) { if (!ac) return; const g = bus.music.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(vol.music * to, t, 0.03); g.setTargetAtTime(vol.music, t + ms / 1000, 0.4); },
    set(k, v) { vol[k] = v; localStorage.setItem('volume', JSON.stringify(vol)); if (ac) bus[k].gain.setTargetAtTime(v, ac.currentTime, 0.05); },
    mute(v = !me.muted) { me.muted = v; localStorage.setItem('muted', v ? '1' : '0'); if (ac) out.gain.setTargetAtTime(v ? 0 : 1, ac.currentTime, 0.05); return v; } };
  return me;
}

// Saves carry a version. Give an upgrade for each old one, and a broken save never stops the game.
export function save(key, version, fresh, upgrades = {}) {
  let data; try { const s = JSON.parse(localStorage.getItem(key)); let v = s?.v; data = s?.data; while (data && v < version) data = upgrades[v++]?.(data); } catch { data = null; }
  data = { ...fresh, ...data }; return { data, write() { try { localStorage.setItem(key, JSON.stringify({ v: version, data })); } catch { /* full or private: play on without it */ } } };
}

// Movement that feels alive. spring: a value that chases its target with weight. trauma: camera shake that grows with the square and always dies.
export const spring = (x = 0, { stiff = 120, damp = 0.7 } = {}) => ({ x, v: 0, to: x, tick(dt) { for (let n = Math.ceil(dt / 0.008), h = dt / n; n--;) { this.v += ((this.to - this.x) * stiff - this.v * 2 * damp * Math.sqrt(stiff)) * h; this.x += this.v * h; } return this.x; }, kick(v) { this.v += v; } });
export const trauma = (fade = 1.4) => ({ n: 0, t: 0, add(v) { this.n = Math.min(1, this.n + v); }, tick(dt) { this.n = Math.max(0, this.n - fade * dt); this.t += dt; const k = this.n ** 2, w = (f, p) => Math.sin(this.t * f + p) * 0.6 + Math.sin(this.t * f * 1.73 + p * 2.1) * 0.4; return { x: w(31, 1) * k, y: w(37, 4) * k, roll: w(23, 7) * k }; } });
export const ease = { out: (t) => 1 - (1 - t) ** 3, in: (t) => t ** 3, both: (t) => t * t * (3 - 2 * t), back: (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2 };
export const near = (a, b, rate, dt) => b + (a - b) * Math.exp(-rate * dt); // smoothing that is the same at any frame rate

// For tools/game/play.mjs and your own bots. Only exists with ?test in the address.
export function expose(hooks) { if (new URLSearchParams(location.search).has('test')) window.__game = hooks; }
