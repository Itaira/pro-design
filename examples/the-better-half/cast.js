// The puppets: painted cards on joints. Each has a few handles; the scenes move those and never touch the cards.
import { card, joint, reach } from './stage.js';
import * as tove from './art/tove.js'; import * as orm from './art/ormond.js'; import * as beasts from './art/beasts.js'; import * as props from './art/props.js';

export function makeTove({ look = [0, 0], lids = 0.3, mood = 'still', tucked = 0 } = {}) {
  const torso = card(tove.torso, { z: 0.02 }), head = card(tove.head({ look, lids, mood, tucked }), { z: 0.08, res: 2.4, seed: 7 }), aL = card(tove.arm(-1), { x: -0.5, y: 1.06, z: 0.05, rot: -0.12 }), aR = card(tove.arm(1), { x: 0.5, y: 1.06, z: 0.05, rot: 0.12 }), neck = joint(0, 1.24, 0, head), all = joint(0, 0, 0, torso, aL, aR, neck);
  let key = ''; return { all, torso, head, neck, aL, aR, face(f) { const k = JSON.stringify(f); if (k !== key) { key = k; head.repaint(tove.head(f)); } } };
}
export function makeOrmond() {
  const tails = card(orm.tails, { x: -0.3, y: 3.52, z: 0.015 }), legs = card(orm.legs), body = card(orm.body, { z: 0.03 }), head = card(orm.head(), { z: 0.09, res: 2.4 }), up = card(orm.upper, { z: 0.12 }), fore = card(orm.fore, { z: 0.15, res: 2.4 }), hat = card(orm.hat, { z: -0.05 });
  const elbow = joint(0, -1.5, 0, fore), arm = joint(0.02, 2.35, 0, up, elbow), neck = joint(0.3, 2.78, 0, head), waist = joint(0, 3.45, 0, body, neck, arm), all = joint(0, 0, 0, legs, tails, waist); waist.add(hat); hat.position.set(-0.95, 0.75, -0.06);
  const me = { all, tails, waist, neck, arm, elbow, hat, head, bend: 0, nod: 0,
    pose(bend, nod) { me.bend = bend; waist.rotation.z = -bend; neck.rotation.z = nod; hat.rotation.z = bend * 0.4 + 0.5; tails.position.set(-0.3 - bend * 0.1, 3.52 + bend * 0.12, 0.015); tails.rotation.z = -bend * 0.42; },
    // the glove goes to a place in the world
    hand(x, y, side = -1) { const s = all.scale.y, c = Math.cos(-me.bend), n = Math.sin(-me.bend), ax = 0.02 * c - 2.35 * n, ay = 3.45 + 0.02 * n + 2.35 * c, [u, f] = reach([ax, ay], [(x - all.position.x) / s, (y - all.position.y) / s], 1.5, 2.45, side); arm.rotation.z = u + me.bend; elbow.rotation.z = f; } };
  return me;
}
export const makeHorse = () => { const c = card(beasts.horse, { y: 2.1 }); return Object.assign(joint(0, 0, 0, c), { card: c }); };
export const makeBiscuit = (o) => card(beasts.biscuit(o), { res: 2.4 });
export { props };
