// The picture: the frame the finished game has to match. Ormond has stopped counting.
import { theater, card, joint, room, air } from './stage.js'; import { makeTove, makeOrmond, makeHorse, makeBiscuit, props as P } from './cast.js'; import { strip, sheet } from './ui.js';
const th = theater(document.querySelector('canvas#c')), { scene, cam } = th;
export function storeroom(scene) {
  room(P, scene); const put = (d, x, y, z, o = {}) => { const m = card(d, { x, y, z, ...o }); scene.add(m); return m; };
  for (const y of [2.3, 4.75]) put(P.shelf({ w: 1500 }), 0, y, -2.4, { res: 1.4 });
  const top = 4.9, mid = 2.45, z = -2.7;
  put(P.hats, -6.1, top, z); put(P.sheeted({ w: 80, h: 130, seed: 1 }), -4.5, top, z); put(P.birdcage, -2.75, top, z); put(P.waxhands, -0.9, top, z); put(P.sheeted({ w: 62, h: 150, shoes: 2, bumps: [0.8, 0.5] }), 0.95, top, z); put(P.rabbit, 2.2, top, z); put(P.starbox, 3.9, top, z); put(P.sheeted({ w: 75, h: 120, seed: 3 }), 6.1, top, z);
  put(P.starbox, -6.2, mid, z, { flip: -1 }); put(P.lap, -4.3, mid, z); put(P.sheeted({ w: 95, h: 170, bumps: [0.4, 0.9], seed: 1 }), -2.4, mid, z); put(P.cases, -0.45, mid, z); put(P.sheeted({ w: 58, h: 176, shoes: 2, bumps: [0.9, 0.7] }), 3.05, mid, z); put(P.birdcage, 4.35, mid, z, { flip: -1 }); put(P.hats, 5.6, mid, z); put(P.lap, 6.9, mid, z, { flip: -1 });
  put(P.clock, -5.9, 0, z + 0.3); put(P.cases, -4.4, 0, z + 0.4, { s: 1.15 }); put(P.sheeted({ w: 110, h: 190, seed: 1 }), 5.9, 0, z + 0.6); put(P.sheeted({ w: 60, h: 185, shoes: 2 }), 3.3, 0, z + 0.3); put(P.rabbit, 4.5, 0, z + 0.7, { s: 1.1 });
}
storeroom(scene);
const lamp = card(P.lamp, { x: 1.12, y: 6.02, z: -0.9, glow: 0.3, cast: false }); scene.add(lamp); const a = air([1.12, 5.98, -1.0], { h: 6.2, r: 5.2, power: 0.15 }); scene.add(a);
const horse = makeHorse(), tove = makeTove({ look: [-0.95, -0.1], lids: 0.12, mood: 'still', tucked: -1 }), rider = joint(1.75, 0, 0, horse); tove.all.position.set(-0.05, 2.16, 0.06); rider.add(tove.all); rider.rotation.z = 0.015; tove.neck.rotation.z = -0.05; scene.add(rider);
const orm = makeOrmond(); orm.all.position.set(-3.5, 0, 0.35); orm.all.scale.set(0.98, 0.98, 1); orm.pose(1.0, 0.6); orm.hand(0.66, 4.02, -1); scene.add(orm.all);
const dog = makeBiscuit({ lamp: true }); dog.position.set(5.0, 0, 0.5); dog.scale.setScalar(1.15); scene.add(dog);
const ban = card(P.banister, { x: -4.35, y: -0.75, z: 3.0, s: 1.0, flip: -1 }); scene.add(ban); scene.add(card(P.curtain({ flip: -1 }), { x: 5.75, y: -0.8, z: 3.4, res: 1.4 }));
th.lamp.position.set(0.7, 7.6, 5.4); th.lamp.target.position.set(0.1, 2.3, -0.6); th.cold.position.set(-6.4, 3.6, 5.2); scene.add(card(P.lamp, { x: -4.9, y: 6.1, z: -0.9, cast: false }));
cam.position.set(0.1, 3.5, 15.9); cam.lookAt(0.1, 2.86, 0);
const ui = sheet(document.querySelector('canvas#ui')); const words = (who, text) => { ui.clear(); const c = strip(who, text, ui.s, ui.r, ui.W * 0.7); ui.put(c, ui.W / 2, ui.H - c.h / 2 - ui.s * 0.5); };
words('ORMOND', "And twelve. There's always somebody new who breathes."); a.tick(3); th.draw(3); th.draw(3); document.title = 'done';
if (new URLSearchParams(location.search).has('live')) { const f = (t) => { t /= 1000; a.tick(t); lamp.rotation.z = Math.sin(t * 0.8) * 0.008; th.draw(t); requestAnimationFrame(f); }; requestAnimationFrame(f); }
