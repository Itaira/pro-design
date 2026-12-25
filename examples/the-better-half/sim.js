// The rules of the saw. No drawing, no clock, no DOM: bots play it in Node.
// A thing is a bottom with an optional top. The saw parts them. Bottoms can be ridden, tops can be carried or set on any free bottom.
import { random } from './core.js';

export const TUNE = { g: 18, coyote: 0.09, reach: 1.5, sawTime: 1.15, breath: 6.5, thinks: 0.8 };
// What each bottom does under you. The gentleman takes requests, after a moment.
export const RIDE = {
  crawl: { seat: 0, max: 1.25, acc: 9, stop: 12, jump: 0 },
  horse: { seat: 2.16, max: 4.6, acc: 9, stop: 9, jump: 4.6 },
  spring: { seat: 0.98, max: 3.1, acc: 14, stop: 12, jump: 10.7 },
  wheels: { seat: 0.62, max: 7.6, acc: 5.5, stop: 1.6, jump: 3.1 },
  legs: { seat: 1.18, max: 2.2, acc: 12, stop: 12, jump: 0 },
  feet: { seat: 1.5, max: 5.4, acc: 20, stop: 20, jump: 6.6 }, // her own, before
  dog: { seat: 1.5, max: 8.4, acc: 9, stop: 11, jump: 8.4 },
};
// seat: where a top sits on it. tops: what the hand or a bottom gains.
export const KIND = { horse: { bottom: 'horse' }, chair: { bottom: 'spring', top: 'back' }, lamp: { bottom: 'wheels', top: 'light' }, cage: { bottom: 'stand', top: 'flutter' }, gent: { bottom: 'legs', top: 'plant' }, door: {}, slip: { top: 'words' }, biscuit: { bottom: 'dog' }, own: { bottom: 'feet' } };

// Rooms. ground: [from, to, height]. zones: where one landing ends and the next begins, for putting things back.
export const STORE = {
  name: 'store', ground: [[-3, 21, 0], [21, 28.3, 2.6], [30.1, 37.5, 2.6], [37.5, 42.4, 0], [47.8, 64, 0]], start: 1.2, saw: 6.4, exit: 60.6, dark: [25.2, 32], zones: [21, 29.2, 37.5, 45],
  things: [{ kind: 'horse', x: 3.6 }, { kind: 'door', x: 11.2 }, { kind: 'gent', x: 14 }, { kind: 'chair', x: 17.8 }, { kind: 'lamp', x: 23.4 }, { kind: 'cage', x: 33 }, { kind: 'chair', x: 39.6 }],
};
export const HOME = { name: 'home', ground: [[-3, 80, 0]], start: 5, wall: 12.6, zones: [], things: [] };
export const CLOAK = { name: 'cloak', ground: [[-3, 38, 0]], start: 0.5, exit: 35.4, wall: 33.6, zones: [], things: [{ kind: 'lamp', x: 17.6 }, { kind: 'chair', x: 21.6 }, { kind: 'gent', x: 25.4 }, { kind: 'horse', x: 28.6 }] };
export const KNOCK = { name: 'knock', ground: [[-3, 46, 0]], start: 0.5, exit: 42, wall: 36.4, zones: [], things: [] };
export const HOOKS = { name: 'hooks', ground: [[-3, 30, 0], [30, 37, 2.6], [39.4, 46, 2.6], [46, 52, 5.2], [52, 82, 0]], start: 0.5, exit: 79, dark: [18, 56], zones: [30, 38.4, 46, 52], things: [{ kind: 'lamp', x: 8 }, { kind: 'chair', x: 25.6 }] };
export const STREET = { name: 'street', ground: [[-3, 24, 0], [27.6, 44, 0], [44, 56, 1.6], [60, 78, 0], [82.4, 96, 0], [96, 128, 0], [128, 190, 0]], start: 1, wall: 112, exit: 170, zones: [], things: [] };
export const zone = (L, x) => L.zones.reduce((n, z) => n + (x >= z ? 1 : 0), 0);
export const height = (L, x) => { for (const [a, b, h] of L.ground) if (x >= a && x < b) return h; return -7; };

// carry: what she brings from the last room: { base: 'spring', saw: true }
export function newToy({ seed = 1, level = STORE, carry = {}, spots = [] } = {}) {
  let id = 1; const L = { ...level }, things = L.things.map((t) => ({ id: id++, kind: t.kind, part: t.kind === 'door' ? 'door' : 'bottom', trait: KIND[t.kind].bottom, joined: !KIND[t.kind].top ? null : `${t.kind}`, sealed: !!KIND[t.kind].top && t.kind !== 'gent', x: t.x, y: height(L, t.x), vx: 0, vy: 0, cut: 0, dir: 1, open: 0, flap: 0 }));
  const base = carry.base && { id: id++, kind: { spring: 'chair', wheels: 'lamp', legs: 'gent', horse: 'horse', dog: 'biscuit', feet: 'own' }[carry.base], part: 'bottom', trait: carry.base, joined: null, sealed: false, x: L.start, y: 0, vx: 0, vy: 0, cut: 0, dir: 1, open: 0, flap: 0 }; if (base) things.push(base);
  return { L, spots, seed, r: random(seed, 3), t: 0, phase: 'play', things, nextId: id, saw: !!carry.saw, still: false, falls: 0, cuts: 0, joins: 0, caught: 0,
    me: { x: L.start, y: height(L, L.start), vx: 0, vy: 0, face: 1, base: base?.id ?? null, hold: null, ground: true, air: 0, safe: L.start, want: 0, wantFor: 0, sawing: null, act: false }, count: { state: 'none', t: 0, x: 0, breath: 0, holding: false, wait: 20, from: 1.7, to: 9.5 } };
}
const HUSH = ['walk', 'lean', 'leave', 'caught'];
export const startCount = (s, bus, wait = 20) => { Object.assign(s.count, { state: 'bell', t: 0, wait }); bus.emit('count', { state: 'bell' }); };
export const thing = (s, id) => s.things.find((t) => t.id === id);
export const ride = (s) => RIDE[s.me.base ? thing(s, s.me.base).trait : 'crawl'];
const fluttering = (s) => s.me.hold && thing(s, s.me.hold).trait === 'flutter';

// What the one button would do now, and to what. The picture shows this, so there is never a surprise about the button itself.
export function offer(s) {
  const m = s.me, near = (t, k = 0) => Math.abs(t.x - m.x) < TUNE.reach + k && Math.abs(t.y - m.y) < 1.6, far = (q) => Math.abs(q.x - m.x) + ((q.x - m.x) * m.face < -0.3 ? 0.7 : 0) + ((thing(s, q.id)?.later ?? 0) > s.t ? 1.5 : 0), by = (l) => l.sort((a, b) => far(a) - far(b))[0]; // what she faces comes first, what she just put down comes last, so pressing again goes through a pile
  if (s.phase !== 'play' || ['walk', 'lean', 'leave', 'caught'].includes(s.count.state)) return null;
  const busy = m.sawing && thing(s, m.sawing); if (busy && near(busy, 1.2)) return { act: 'cut', id: busy.id, x: busy.x, y: busy.y, also: null }; // nobody interrupts a cut
  if (!s.saw && s.L.saw && Math.abs(s.L.saw - m.x) < 1.9 && m.base) return { act: 'saw', x: s.L.saw, y: 2.7 };
  if (s.still) return null;
  const spot0 = by(s.spots.filter((q) => q.on !== false && Math.abs(q.x - m.x) < (q.reach ?? 1.5) && Math.abs((q.y ?? 0) - m.y) < 2)); if (spot0) return { act: spot0.saw ? 'sawspot' : 'use', spot: spot0.id, verb: spot0.verb, x: spot0.x, y: spot0.y ?? 0, h: spot0.h };
  const free = s.things.filter((t) => t.id !== m.base && t.id !== m.hold && near(t, t.part === 'door' ? 1.2 : 0));
  const seat = by(free.filter((t) => t.part === 'bottom' && !t.joined && t.trait !== 'stand')), spot = m.hold && thing(s, m.hold).trait !== 'words' && by(free.filter((t) => t.part === 'bottom' && !t.joined)); 
  const whole = s.saw && by(free.filter((t) => (t.part === 'bottom' && t.joined && t.sealed) || (t.part === 'door' && !t.open))), loose = by(free.filter((t) => t.part === 'top' || (t.part === 'bottom' && t.joined && !t.sealed)));
  const list = [whole && { act: 'cut', id: whole.id, x: whole.x, y: whole.y }, seat && { act: 'ride', id: seat.id, x: seat.x, y: seat.y }, loose && { act: 'take', id: loose.id, x: loose.x, y: loose.y }].filter(Boolean).sort((a, b) => far(a) - far(b));
  return list[0] ? { ...list[0], also: spot ? { act: 'join', id: spot.id } : null } : spot ? { act: 'join', id: spot.id, x: spot.x, y: spot.y } : null;
}
function split(s, t, bus) { const top = { id: s.nextId++, kind: t.joined, part: 'top', trait: KIND[t.joined].top, x: t.x + 0.75 * (s.me.x > t.x ? -1 : 1), y: t.y + 1.2, vx: 1.4 * (s.me.x > t.x ? -1 : 1), vy: 3.4, dir: 1, flap: 0 }; t.joined = null; t.sealed = false; s.things.push(top); s.cuts++; bus.emit('cut', { x: t.x, y: t.y, kind: t.kind }); return top; }

// Words don't stay where you put them down.
export function lose(s) { const h = s.me.hold && thing(s, s.me.hold); if (h) { s.things.splice(s.things.indexOf(h), 1); s.me.hold = null; } }
export function give(s, kind, extra = {}) { lose(s); const t = { id: s.nextId++, kind, part: 'top', trait: KIND[kind].top, x: s.me.x, y: s.me.y, vx: 0, vy: 0, dir: 1, flap: 0, ...extra }; s.things.push(t); s.me.hold = t.id; return t; }
export function drop(s, bus) { const m = s.me; if (!m.hold) return; const h = thing(s, m.hold); if (h.trait === 'words') { lose(s); bus.emit('drop', { x: m.x }); return; } const spot = s.things.find((t) => t.part === 'bottom' && !t.joined && t.id !== m.base && Math.abs(t.x - m.x) < TUNE.reach && Math.abs(t.y - m.y) < 1.6);
  if (spot) { spot.joined = h.kind; spot.sealed = false; s.things.splice(s.things.indexOf(h), 1); s.joins++; bus.emit('join', { x: spot.x, y: spot.y, a: spot.trait, b: h.trait }); } else { h.x = m.x + m.face * 0.9; h.y = m.y + 1; h.vx = m.face * 1.5; h.vy = 1.5; h.later = s.t + 3; bus.emit('drop', { x: h.x }); } m.hold = null; }

// in: { move -1..1, jump (pressed now), jumpHeld, act (pressed now), actHeld, shake 0..1 extra sawing from the mouse, drop, breath }
export function tick(s, i, dt, bus) {
  s.t += dt; const m = s.me, R = ride(s), c = s.count; if (s.phase !== 'play') return;
  const frozen = s.still || c.state === 'lean' || c.state === 'caught', L = s.L, hush = HUSH.includes(c.state) || c.state === 'bell' && c.t > c.wait - 1.5; // even the gentleman stands still for the count. He's well brought up
  // the one button
  const o = offer(s); if (i.act && o) { m.act = true;
    if (o.act === 'saw') { s.saw = true; bus.emit('saw'); }
    if (o.act === 'join') drop(s, bus);
    if (o.act === 'use') bus.emit('use', { id: o.spot });
    if (o.act === 'ride') { const t = thing(s, o.id), old = m.base && thing(s, m.base); if (old) { old.x = m.x; old.y = m.y; old.vx = m.vx * 0.4; old.dir = m.face; old.later = s.t + 3; } m.base = t.id; m.x = t.x; m.vx = 0; m.vy = 2.2; m.ground = false; s.joins++; bus.emit('join', { x: m.x, y: m.y, a: t.trait, b: 'tove' }); }
    if (o.act === 'take') { let t = thing(s, o.id); if (t.part === 'bottom') { const k = t.joined; t.joined = null; t = { id: s.nextId++, kind: k, part: 'top', trait: KIND[k].top, x: t.x, y: t.y, vx: 0, vy: 0, dir: 1, flap: 0 }; s.things.push(t); } if (m.hold && thing(s, m.hold).trait === 'words') lose(s); if (m.hold) { const h = thing(s, m.hold); h.x = m.x - m.face * 0.8; h.y = m.y + 0.6; h.vx = -m.face; h.vy = 1; h.later = s.t + 3; } m.hold = t.id; bus.emit('take', { x: t.x, trait: t.trait }); } }
  if (i.drop) drop(s, bus);
  if (o?.act === 'sawspot' && i.actHeld) { const q = s.spots.find((z) => z.id === o.spot); m.sawing = q.id; q.cut = (q.cut ?? 0) + dt / (q.time ?? TUNE.sawTime) * (0.8 + 1.5 * (i.shake ?? 0)); bus.emit('sawing', { at: q.cut % 1, x: q.x }); if (q.cut >= 1) { m.sawing = null; q.on = false; bus.emit('spotcut', { id: q.id, x: q.x, y: q.y ?? 0 }); } }
  else if (o?.act === 'cut' && i.actHeld) { const t = thing(s, o.id); m.sawing = t.id; t.cut += dt / TUNE.sawTime * (0.8 + 1.5 * (i.shake ?? 0)); bus.emit('sawing', { at: t.cut, x: t.x }); if (t.cut >= 1) { m.sawing = null; if (t.part === 'door') { t.open = 1; s.cuts++; bus.emit('cut', { x: t.x, y: 0, kind: 'door' }); } else split(s, t, bus); } } else m.sawing = null;
  // moving. While sawing she keeps still.
  let want = m.sawing || frozen ? 0 : i.move; const legs = m.base && thing(s, m.base).trait === 'legs';
  if (legs) { if (Math.sign(want) !== m.want && want) { m.wantFor += dt; if (m.wantFor > TUNE.thinks) { m.want = Math.sign(want); m.wantFor = 0; bus.emit('agree'); } } else m.wantFor = 0; want = m.want || m.face; if (m.sawing || s.still || hush) want = 0; } else m.want = 0;
  if (want) { m.vx += Math.sign(want * R.max - m.vx) * Math.min(Math.abs(want * R.max - m.vx), R.acc * dt); m.face = Math.sign(want); } else m.vx -= Math.sign(m.vx) * Math.min(Math.abs(m.vx), Math.max(R.stop, hush || frozen ? 9 : 0) * dt * (frozen ? 4 : 1));
  if (m.ground) m.air = 0; else m.air += dt; if (i.jump && R.jump && m.air < TUNE.coyote && !frozen && !hush && !m.sawing) { m.vy = R.jump; m.ground = false; m.air = 1; bus.emit('jump', { by: m.base && thing(s, m.base).trait, x: m.x }); }
  const door = s.things.find((t) => t.part === 'door'), nx = m.x + m.vx * dt, edge = nx + Math.sign(m.vx) * 0.45;
  if (height(L, edge) > m.y + 0.12 || (L.wall && edge > L.wall) || (door && !door.open && Math.sign(m.vx) > 0 && nx > door.x - 2.1 && m.x < door.x) || nx < -1.5) { if (Math.abs(m.vx) > 0.8) bus.emit('bump', { v: Math.abs(m.vx), x: m.x, door: !!door && !door.open && Math.abs(door.x - m.x) < 2.6 }); if (legs) { m.want = -m.face; m.vx = 0; } else m.vx *= -0.18; } else m.x = nx;
  const slow = fluttering(s) && m.vy < 0 && (i.jumpHeld || legs), was = m.vy; m.vy -= TUNE.g * (slow ? 0.3 : m.vy > 0 && !i.jumpHeld && R.jump > 3 ? 1.7 : 1) * dt; if (slow) { m.vy = Math.max(m.vy, -1.6); if ((m.flap = (m.flap ?? 0) + dt) > 0.16) { m.flap = 0; bus.emit('flap'); } } m.y += m.vy * dt; const h = height(L, m.x);
  if (m.y <= h && m.y > h - 0.9 && m.vy <= 0) { if (!m.ground && was < -2) bus.emit('land', { v: -was, by: m.base && thing(s, m.base).trait, x: m.x }); m.y = h; m.vy = 0; m.ground = true; if (height(L, m.x - 2) === h && height(L, m.x + 2) === h) m.safe = m.x; } else if (m.y > h + 0.02) m.ground = false;
  if (m.y < -5.5) { s.falls++; m.x = m.safe; m.y = height(L, m.safe) + 1.2; m.vx = m.vy = 0; m.want = 0; bus.emit('fell', { n: s.falls }); }
  if (m.hold) { const t = thing(s, m.hold); t.x = m.x; t.y = m.y; } if (m.base) { const t = thing(s, m.base); t.x = m.x; t.y = m.y; }
  // things with a life of their own
  for (const t of s.things) { if (t.id === m.base || t.id === m.hold || t.part === 'door') continue; const top = t.joined && !t.sealed ? KIND[t.joined].top : null;
    if (t.trait === 'legs' && !t.joined || t.trait === 'legs' && top && top !== 'plant') { const e = t.x + t.dir * 0.5; if (height(L, e) > t.y + 0.12 || (height(L, e) < t.y - 0.12 && top !== 'flutter') || (door && !door.open && Math.abs(e - door.x) < 0.3) || (L.wall && e > L.wall) || t.x < 0) t.dir *= -1; t.vx = hush || s.still ? 0 : t.dir * 1.3; } else t.vx *= Math.exp(-(t.trait === 'wheels' && t.part === 'bottom' ? 0.5 : 5) * dt);
    if (t.trait === 'spring' && top && !hush && t.y <= height(L, t.x) + 0.01) { t.vy = top === 'flutter' ? 4.2 : 2.4; } // a joined spring can't sit still
    if (t.trait === 'wheels' && Math.abs(t.x - m.x) < 0.7 && Math.abs(t.y - m.y) < 0.5 && Math.abs(m.vx) > 1) t.vx = m.vx * 1.3;
    if (t.lowered) { t.y = Math.max(height(L, t.x), t.y - 2.6 * dt); t.vy = 0; if (t.y <= height(L, t.x)) { t.lowered = 0; bus.emit('land', { v: 5, x: t.x }); } continue; } const g = top === 'flutter' || t.trait === 'flutter' ? 0.25 : 1; t.vy -= TUNE.g * g * dt; const n = t.x + t.vx * dt; if (height(L, n) <= t.y + 0.12) t.x = Math.max(-1, Math.min((L.wall ?? 999) - 0.5, n)); else t.vx *= -0.3; t.y += t.vy * dt; const f = height(L, t.x); if (t.y <= f && t.y > f - 1.2) { t.y = f; t.vy = 0; } if (t.y < -6) { t.x = Math.max(1, t.x - 8); while (height(L, t.x) < -1) t.x -= 1; t.y = height(L, t.x) + 3; t.vy = 0; bus.emit('returned', { kind: t.kind }); } }
  // Everything has its place. What she needs here and left somewhere else is put back, by somebody.
  const Z = zone(L, m.x); s.homes ??= s.things.filter((t) => t.trait === 'spring' || t.joined === 'cage').map((t) => ({ id: t.id, x: t.x, cage: t.joined === 'cage', wait: 0 }));
  for (const h of s.homes) { const t = h.cage ? s.things.find((q) => q.trait === 'flutter') ?? s.things.find((q) => q.joined === 'cage') : thing(s, h.id), mine = t.id === m.base || t.id === m.hold; if (zone(L, h.x) !== Z || mine || zone(L, t.x) === Z || c.state !== 'none' || !h.cage && ride(s).jump > 8) { h.wait = 0; continue; }
    if ((h.wait += dt) < 2.5) continue; h.wait = 0; let q = t; if (h.cage && t.part === 'bottom') { t.joined = null; t.sealed = false; q = { id: s.nextId++, kind: 'cage', part: 'top', trait: 'flutter', dir: 1, flap: 0 }; s.things.push(q); } q.x = h.x; q.y = height(L, h.x) + 5.5; q.vx = 0; q.vy = 0; q.lowered = 1; bus.emit('putback', { id: q.id, x: q.x }); }
  c.t += dt; const go = (st) => { c.state = st; c.t = 0; bus.emit('count', { state: st }); }, moved = Math.abs(m.vx) > 0.22 || !m.ground;
  // He names what she is. Bare, or in one piece only, she's a girl. s.count.go('bell') is called by the scene.
  if (c.state === 'bell') { if (c.t > c.wait) { c.x = m.x - 15; go('walk'); } }
  else if (c.state === 'walk') { c.x += 2.5 * dt; if (moved && c.t > 1.1) go('caught'); else if (c.x > m.x - 5) go(m.base && m.hold ? 'lean' : 'caught'); }
  else if (c.state === 'lean') { c.holding = !!i.breath || s.caught >= 3; c.breath = c.holding ? c.breath + dt : 0; if (c.t > c.from && c.t < c.to && !c.holding) go('caught'); else if (c.t > c.to + 1.2) go('leave'); }
  else if (c.state === 'leave') { c.x -= 2.6 * dt; if (moved && c.x > m.x - 8) go('caught'); else if (c.x < m.x - 13) go('done'); }
  else if (c.state === 'caught' && c.t > 3.6) { s.caught++; c.wait = 9; go('bell'); }
  if (L.exit && m.x > L.exit && !s.still) { s.phase = 'end'; bus.emit('end', { t: s.t }); }
}
