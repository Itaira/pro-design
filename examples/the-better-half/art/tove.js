// Tove Upper. Big head, blunt hair, tired eyes, a mustard coat. Each piece is drawn around its own joint at 0,0.
import { smooth, oval, rect, PAL } from '../ink.js';
// Hair: base, strand, dark strand, shine, brow
const HAIRS = { black: ['#26222b', '#5b5566', '#0d0b10', '#8c8aa0', '#26222b'], straw: ['#c2ae84', '#eadcb6', '#6d5434', '#fff1c9', '#6b5033'], rust: ['#8a4327', '#c67a4a', '#3a170f', '#e0a070', '#54261a'], ash: ['#7d7468', '#b0a695', '#36302c', '#d3c9b6', '#3d3530'] };

export const torso = { box: [-110, -160, 110, 24], draw(p) {
  const g = p.g, body = [[-40, -122], [-60, -92], [-66, -45], [-74, 2, 1], [-30, 7], [30, 7], [74, 2, 1], [66, -45], [60, -92], [40, -122], [0, -130]];
  const c = p.thing(body, PAL.mustard, { dir: 1.45, streak: 0.34, shade: [-15, -3], shadeBy: 0.34, wear: 0, line: false });
  p.hatch(c, { angle: 1.25, gap: 6, w: 1.2, alpha: 0.55, where: (x, y) => x * 1.1 - 0.25 + y * 0.12 });
  p.curve([[2, -112], [5, -60], [1, 5]], { w: 2.6 }); p.curve([[-52, -30], [-48, -18], [-30, -16], [-26, -30]], { w: 2 }); p.curve([[-55, -31], [-40, -34], [-24, -31]], { w: 2.6 }); // front edge, pocket
  for (const y of [-84, -54, -24]) { p.curve([[-14, y - 1], [0, y + 2], [16, y - 1]], { w: 1.8, color: '#3b2618' }); p.thing([[-9, y - 5], [-3, y - 7], [8, y - 4], [9, y + 2], [1, y + 5], [-8, y + 3]], PAL.wood, { w: 1.8, streak: 0.4 }); }
  p.line([...c.slice(0, -6)], { w: 3.6, taper: 0.03 });
  p.glow(smooth([[-73, 1], [-32, 7], [0, 8], [32, 7], [73, 1]], false), { w: 3.4 }); // the cut
  // a stock tag on a string, 212
  p.curve([[30, -96], [40, -84], [43, -72]], { w: 1.4, color: '#cdbb94' }); g.save(); g.translate(44, -56); g.rotate(0.13); const t = [[-13, -14, 1], [0, -19], [13, -14, 1], [13, 17, 1], [-13, 17, 1]]; p.thing(t, '#d9c69c', { w: 2 }); p.dot(0, -12, 1.8);
  p.curve([[-9, -2], [-7, -5], [-4, -2], [-9, 6], [-3, 6]], { w: 1.7 }); p.curve([[1, -4], [1, 6]], { w: 1.7 }); p.curve([[5, -2], [7, -5], [10, -2], [5, 6], [11, 6]], { w: 1.7 }); g.restore();
  // scarf
  const s = p.thing([[-46, -128], [-54, -114], [-46, -98], [-16, -91], [22, -92], [48, -101], [53, -117], [44, -131], [0, -138]], PAL.bottle, { dir: 0.1, streak: 0.4, w: 3 });
  p.hatch(s, { angle: 1.4, gap: 6.5, w: 1.3, alpha: 0.5, where: (x, y) => 0.35 + y * 0.4 }); p.curve([[-50, -112], [-14, -104], [26, -105], [51, -116]], { w: 1.8 });
  const e = p.thing([[-32, -98], [-14, -96], [-12, -60], [-16, -42, 1], [-38, -44, 1], [-37, -70]], PAL.bottle, { dir: 1.5, streak: 0.4, w: 2.8, shade: [-5, -2] }); p.hatch(e, { angle: 0.1, gap: 6, w: 1.2, alpha: 0.45, where: () => 0.7 });
  for (let i = 0; i < 6; i++) p.curve([[-36 + i * 4, -43], [-37 + i * 4.2, -36], [-36 + i * 4 + (i % 2) * 2, -30]], { w: 1.6, color: '#1d3029' });
} };

export const arm = (side) => ({ box: [-40, -20, 40, 112], draw(p) { // hangs from the shoulder
  const x = side;
  const c = p.thing([[-13, -12], [12, -12], [18, 16], [17 + x * 2, 52], [15 + x * 3, 74, 1], [-15 + x * 3, 74, 1], [-17 + x * 2, 50], [-18, 14]], PAL.mustard, { dir: 1.5, streak: 0.34, shade: [-7, -2], w: 3.2 });
  p.hatch(c, { angle: 1.1, gap: 6, w: 1.2, alpha: 0.5, where: (a) => a * 1.2 - 0.3 }); p.curve([[-15 + x * 3, 66], [x * 3, 69], [15 + x * 3, 65]], { w: 1.8 });
  const m = side > 0 ? [[-12, 74], [-14, 88], [-6, 100], [6, 100], [14, 90], [13, 74]] : [[-11, 74], [-13, 86], [-8, 97], [0, 100], [8, 97], [12, 86], [10, 74]];
  p.thing(m.map(([a, b]) => [a + x * 3, b]), side > 0 ? PAL.rose : PAL.skin, { w: 2.6, streak: 0.3 }); // one mitten. The left one is gone.
  if (side > 0) { p.curve([[-13 + 3, 80], [3, 82], [13 + 3, 79]], { w: 1.6 }); p.thing([[14, 78], [22, 80], [23, 89], [14, 90]], PAL.rose, { w: 2.2 }); } else { p.curve([[-6, 88], [-6, 97]], { w: 1.3 }); p.curve([[0, 89], [0, 99]], { w: 1.3 }); p.curve([[5, 88], [5, 97]], { w: 1.3 }); }
} });

// look: [-1..1, -1..1]; lids 0 open .. 1 shut; mood: 'still' | 'glad' | 'sad' | 'fright'; tucked: which side of her hair is behind the ear
export const head = ({ look = [0, 0], lids = 0.3, mood = 'still', tucked = 0, hair = 'straw' } = {}) => ({ box: [-150, -250, 150, 50], draw(p) {
  const [HAIR, STRAND, DEEP, SHINE, BROW] = HAIRS[hair], g = p.g, strands = (list, w = 1.6) => list.forEach((q) => p.curve(q, { w, color: STRAND, again: 0, alpha: 0.75, taper: 0.45 }));
  // hair behind
  const L = tucked < 0 ? [[-88, -20], [-74, -2, 1]] : [[-112, -22], [-106, 4, 1]];
  const back = p.thing([[-104, -130], [-113, -80], ...L, [0, 4], [106, 5, 1], [113, -24], [114, -80], [104, -130], [70, -178], [0, -196], [-70, -178]], HAIR, { dir: 1.5, streak: 0.5, light: 0.1, w: 4 });
  p.hatch(back, { angle: 1.5, gap: 6, color: DEEP, alpha: 0.9, where: (x, y) => y * 1.2 - 0.2 });
  // neck, ears, face
  p.thing([[-16, -14], [-15, 14], [15, 14], [16, -14]], '#c9a88c', { w: 2 });
  for (const s of [-1, 1]) if (s < 0 || tucked > 0) { p.thing([[s * 82, -84], [s * 98, -92], [s * 107, -78], [s * 101, -56], [s * 86, -48], [s * 78, -58]], PAL.skin, { w: 3, dir: 1 }); p.curve([[s * 88, -78], [s * 99, -79], [s * 97, -64], [s * 89, -58]], { w: 1.8 }); }
  const f = p.thing([[-80, -112], [-90, -78], [-85, -42], [-62, -10], [-28, 9], [0, 14], [28, 9], [62, -10], [85, -42], [90, -78], [80, -112], [48, -156], [0, -164], [-48, -156]], PAL.skin, { dir: 0.9, streak: 0.2, pool: 0.13, light: 0.2, edge: 0.25, line: false });
  p.hatch(f, { angle: 0.95, gap: 5.5, w: 1.1, color: '#6d3f3c', alpha: 0.5, where: (x, y) => (x > 0.5 ? (x - 0.5) * 2.3 - 0.35 : 0) + (y > 0.86 ? 0.4 : 0) + (y < 0.4 ? 0.62 - y : 0) });
  const blush = (x, y, R, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); };
  blush(-58, -28, 26, '186,72,66', 0.42); blush(58, -28, 26, '186,72,66', 0.42); blush(0, -28, 13, '186,72,66', 0.3);
  p.line(f.slice(Math.round(f.length * 0.02), Math.round(f.length * 0.66)), { w: 3.6, taper: 0.1 });
  // eyes
  for (const s of [-1, 1]) {
    const x = s * 40, y = -62, open = 1 - lids, eye = smooth([[x - 29, y + 2], [x - 20, y - 17], [x, y - 25], [x + 20, y - 17], [x + 29, y + 2], [x + 19, y + 18], [x, y + 23], [x - 19, y + 18]]);
    blush(x, y + 14, 37, '92,50,84', 0.42); blush(x, y - 14, 34, '92,50,70', 0.34);
    if (lids < 0.95) {
      p.paint(eye, '#efe6d0', { streak: 0.06, pool: 0.05, edge: 0.3 }); g.save(); p.trace(eye); g.clip();
      const ix = x + look[0] * 13, iy = y + 1 + look[1] * 9, big = mood === 'fright' ? 0.78 : 1; p.trace(p.shake(smooth(oval(ix, iy, 15.5 * big, 16.5 * big)), 0.8, 9)); g.fillStyle = '#59654a'; g.fill();
      for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; p.line([[ix + Math.cos(a) * 7, iy + Math.sin(a) * 7], [ix + Math.cos(a) * 14 * big, iy + Math.sin(a) * 15 * big]], { w: 1.1, color: i % 3 ? '#2c3527' : '#9aa577', again: 0, taper: 0.4, amp: 0.4 }); }
      p.line(smooth(oval(ix, iy, 15.5 * big, 16.5 * big)), { w: 2.6, taper: 0, amp: 0.5 }); p.dot(ix, iy, mood === 'fright' ? 5.4 : 8.2); g.fillStyle = 'rgba(20,10,24,.34)'; g.fillRect(x - 32, y - 28, 64, 17 + 30 * lids); p.dot(ix + 5.5, iy - 6, 3.3, '#fff6e0'); p.dot(ix - 4.5, iy + 6, 1.5, '#d8dcb8'); g.restore();
    }
    // upper lid comes down over the eye, heavier on the outside
    const ly = y - 25 + lids * 42, cn = 8 - 12 * Math.max(0, lids - 0.7) / 0.3, lid = smooth([[x - 31, y + 3], [x - 21, y - 19], [x, y - 28], [x + 21, y - 19], [x + 31, y + 3], [x + 20, ly + cn + (s > 0 ? 3 : -1)], [x, ly], [x - 20, ly + cn + (s < 0 ? 3 : -1)]]);
    p.paint(lid, '#c79f8c', { streak: 0.16, pool: 0.16, edge: 0.2 }); p.curve([[x - 31, y + 4], [x - 20, ly + cn - 1 + (s < 0 ? 3 : -1)], [x, ly - 1], [x + 20, ly + cn - 1 + (s > 0 ? 3 : -1)], [x + 32, y + 5]], { w: 5.6, taper: 0.16 });
    p.curve([[x - 25, y - 19], [x, y - 32], [x + 25, y - 19]], { w: 1.7, alpha: 0.75 }); p.curve([[x - 23, y + 16], [x, y + 24], [x + 22, y + 16]], { w: 2, taper: 0.4 });
    p.curve([[x - 18, y + 28], [x + 1, y + 32.5], [x + 17, y + 27]], { w: 1.5, alpha: 0.7, taper: 0.45 }); p.curve([[x - 9, y + 36], [x + 3, y + 38], [x + 12, y + 35]], { w: 1.1, alpha: 0.5, taper: 0.45 }); // no sleep
    for (const k of [0, 1, 2]) p.curve([[x + s * (24 + k * 3.5), y - 9 + k * 6], [x + s * (31 + k * 4), y - 14 + k * 6.5]], { w: 2.4, taper: 0.5 });
    const b = mood === 'glad' ? -4 : mood === 'fright' ? -10 : mood === 'sad' ? -5 : 0; p.curve([[x - s * 19, y - 45 + b - (mood === 'still' ? 1 : 5)], [x, y - 47 + b], [x + s * 21, y - 40 + b]], { w: 4.6, color: BROW, taper: 0.4 });
  }
  p.curve([[-5, -37], [-8, -28], [0, -25], [6, -28]], { w: 2.2, taper: 0.4 });
  const M = { still: [[-13, -7], [-4, -8.5], [5, -7.5], [13, -6]], glad: [[-17, -12], [-6, -5], [7, -5], [18, -13]], sad: [[-13, -4], [-3, -9], [6, -8], [13, -3]], fright: [[-8, -6], [0, -9], [8, -6]] }[mood];
  p.curve(M, { w: 3, taper: 0.3 }); if (mood === 'still') { p.curve([[-17, -8], [-14, -5]], { w: 1.6 }); p.curve([[16, -8], [15, -4]], { w: 1.6 }); } p.curve([[-6, 2], [1, 3.5], [7, 2]], { w: 1.3, alpha: 0.6 });
  for (const [x, y] of [[-66, -40], [-54, -36], [-60, -30], [55, -37], [66, -41], [62, -31], [-3, -33]]) p.dot(x, y, 1.15, '#9b5f4a');
  // fringe, cut by somebody in a hurry
  const F = p.thing([[-108, -96], [-112, -60], ...(tucked < 0 ? [[-103, -84], [-91, -98]] : [[-111, -22], [-100, 2, 1], [-84, -4, 1], [-80, -52]]), [-79, -92], [-72, -101, 1], [-52, -97, 1], [-46, -103, 1], [-22, -99, 1], [-14, -106, 1], [6, -100, 1], [28, -103, 1], [35, -96, 1], [60, -99, 1], [68, -93, 1], [79, -88], [81, -46], [86, -2, 1], [103, 3, 1], [112, -26], [113, -80], [103, -132], [68, -178], [0, -197], [-68, -178], [-102, -132]], HAIR, { dir: 1.45, streak: 0.5, light: 0.12, w: 4 });
  p.hatch(F, { angle: 1.52, gap: 5, w: 1.5, color: DEEP, alpha: 0.85, where: (x, y) => 0.2 + Math.abs(x - 0.42) * 0.9 });
  strands([[[-60, -166], [-74, -136], [-78, -108]], [[-44, -174], [-54, -140], [-56, -106]], [[-22, -183], [-27, -145], [-28, -110]], [[2, -186], [3, -150], [0, -112]], [[26, -182], [31, -145], [30, -110]], [[50, -172], [60, -140], [62, -106]], [[74, -158], [92, -118], [96, -60], [94, -14]], [[66, -164], [84, -122], [90, -72], [89, -30]]]);
  g.save(); g.globalAlpha = 0.5; for (const q of [[[-50, -150], [-30, -161], [-6, -164]], [[-46, -143], [-24, -153], [0, -156]], [[14, -163], [34, -158], [52, -147]]]) p.curve(q, { w: 3.4, color: SHINE, taper: 0.5 }); g.restore();
  p.curve([[-4, -196], [-10, -210], [-4, -219]], { w: 2.2, color: BROW }); p.curve([[5, -196], [12, -207], [22, -210]], { w: 2, color: BROW }); // two hairs that never obey
  if (tucked < 0) { p.curve([[-91, -98], [-106, -78], [-104, -52], [-92, -34], [-84, -8]], { w: 10, taper: 0.3 }); p.curve([[-91, -98], [-106, -78], [-104, -52], [-92, -34], [-84, -8]], { w: 6, color: HAIR, taper: 0.3, again: 0 }); p.curve([[-94, -96], [-110, -72], [-103, -44]], { w: 2, color: STRAND, taper: 0.4 }); }
} });
