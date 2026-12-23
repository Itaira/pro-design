// The Marvelous Ormond. Always seen from his right: he faces right, enters from the left, and leaves by walking backward.
import { smooth, oval, PAL } from '../ink.js';
const COAT = '#26332f', GLOVE = '#cfc5b0', FACE = '#b7a998';

export const legs = { box: [-90, -370, 120, 20], draw(p) { // feet at 0,0
  for (const [dx, c] of [[34, '#1c1a20'], [0, '#25222a']]) { // far leg, near leg
    const l = p.thing([[-42 + dx, -330], [-46 + dx, -200], [-34 + dx, -100], [-30 + dx, -16, 1], [2 + dx, -16, 1], [2 + dx, -110], [12 + dx, -210], [18 + dx, -330]], c, { dir: 1.55, streak: 0.4, w: 3.4 }); p.hatch(l, { angle: 1.4, gap: 6, color: '#0b0a0d', alpha: 0.8, where: (x) => 0.9 - x });
    p.thing([[-32 + dx, -22], [-34 + dx, -2, 1], [30 + dx, 0], [72 + dx, 0, 1], [66 + dx, -8], [30 + dx, -20], [4 + dx, -28]], '#15131a', { w: 3.2, light: 0.4 }); p.curve([[24 + dx, -15], [44 + dx, -9], [58 + dx, -5]], { w: 2.4, color: '#7e7f92', taper: 0.4 }); p.thing([[-32 + dx, -30], [-31 + dx, -14], [2 + dx, -14], [10 + dx, -22], [3 + dx, -32]], '#c9bfa8', { w: 2.2 });
  }
} };
// Tailcoat, drawn standing, hip joint at 0,-345. A question mark in evening dress.
export const tails = { box: [-150, -390, 20, -100], pivot: [-34, -352], draw(p) {
  // tails
  const t = p.thing([[-60, -372], [-86, -300], [-118, -196], [-132, -120, 1], [-96, -138], [-64, -190], [-20, -300], [-6, -360]], COAT, { dir: 1.8, streak: 0.4, shade: [12, -6] }); p.hatch(t, { angle: 1.9, gap: 6, where: (x, y) => x * 0.9 }); p.curve([[-104, -170], [-70, -240], [-44, -330]], { w: 2.2 });
} };
export const body = { box: [-150, -650, 110, -100], pivot: [0, -345], draw(p) {
  // back and chest
  const b = p.thing([[-64, -350], [-92, -430], [-94, -520], [-62, -596], [-4, -630], [58, -624], [84, -596], [70, -548], [44, -500], [34, -440], [34, -350, 1], [-14, -338]], COAT, { dir: 1.2, streak: 0.42, shade: [16, -8], shadeBy: 0.5 });
  p.hatch(b, { angle: 1.0, gap: 6.5, w: 1.4, where: (x, y) => 0.95 - x * 1.1 + (y > 0.75 ? 0.2 : 0) });
  p.thing([[78, -598], [68, -548], [44, -500], [35, -440], [37, -366, 1], [18, -352, 1], [10, -430], [20, -500], [44, -560], [58, -600]], PAL.rose, { dir: 1.3, streak: 0.5, w: 3 }); // waistcoat
  for (const [x, y] of [[52, -536], [36, -494], [27, -450], [25, -408]]) { p.dot(x, y, 4.6); p.dot(x - 1, y - 1, 3, '#d8a84e'); }
  p.curve([[58, -600], [40, -556], [14, -504], [4, -430], [12, -352]], { w: 3.2 }); p.curve([[62, -604], [30, -590], [14, -560], [30, -548], [6, -500]], { w: 2.6 }); // lapel
  p.curve([[27, -450], [2, -436], [-6, -420], [4, -408]], { w: 1.8, color: '#d8a84e' }); // watch chain
} };

export const head = ({ smile = 1 } = {}) => ({ box: [-110, -210, 150, 40], draw(p) { // neck joint at 0,0, in profile, facing right
  const g = p.g; // powdered white, like the stage
  p.thing([[-36, 6], [-38, -34], [-8, -44], [26, -30], [30, 8], [0, 20]], '#f0e7d3', { w: 3, dir: 0.1 }); p.curve([[14, 14], [18, -8], [14, -30]], { w: 1.6 }); // collar
  p.thing([[22, 4], [46, -10], [50, 6], [44, 18], [24, 12], [30, 24], [12, 26], [14, 10]], PAL.wine, { w: 2.6 }); // bow tie
  const f = p.thing([[18, -14], [38, -18], [58, -24], [70, -34], [68, -44], [61, -49], [68, -55, 1], [62, -59, 1], [70, -66, 1], [64, -73], [82, -78], [104, -86], [108, -95], [96, -103], [80, -110], [70, -124], [70, -140], [66, -168], [48, -190], [10, -196], [-36, -184], [-62, -150], [-62, -104], [-44, -60], [-34, -24]], FACE, { dir: 1.0, streak: 0.24, pool: 0.16, edge: 0.3, w: 3.6 });
  p.hatch(f, { angle: 1.0, gap: 5.5, w: 1.1, color: '#6d3f3c', alpha: 0.55, where: (x, y) => (y > 0.72 ? 0.75 - Math.abs(x - 0.45) : 0) + (x > 0.38 && x < 0.62 && y > 0.5 && y < 0.72 ? 0.42 : 0) });
  // rouge, painted on in a perfect circle
  const q = g.createRadialGradient(34, -76, 0, 34, -76, 19); q.addColorStop(0, 'rgba(190,60,58,.62)'); q.addColorStop(0.8, 'rgba(190,60,58,.5)'); q.addColorStop(1, 'rgba(190,60,58,0)'); g.fillStyle = q; g.fillRect(10, -100, 48, 48);
  // eye: half shut and very kind
  const e = smooth([[36, -122], [46, -131], [58, -131], [66, -124], [60, -116], [46, -115]]); p.paint(e, '#efe6d0', { edge: 0.3, streak: 0.05 }); g.save(); p.trace(e); g.clip(); p.dot(58, -122, 8.6, '#7d93a0'); p.dot(59, -122, 4.8); p.dot(61, -125, 1.9, '#fff'); g.restore();
  const lid = smooth([[33, -122], [44, -136], [59, -137], [69, -126], [60, -125], [46, -123]]); p.paint(lid, '#bb8d80', { edge: 0.2 }); p.curve([[32, -121], [46, -125], [60, -127], [70, -124]], { w: 4.6, taper: 0.2 }); p.curve([[37, -119], [46, -113], [60, -114]], { w: 2, taper: 0.4 }); p.curve([[36, -107], [48, -103], [60, -106]], { w: 1.5, alpha: 0.7 });
  for (const k of [0, 1, 2]) p.curve([[30, -120 + k * 5], [20 - k, -122 + k * 9], [13, -124 + k * 13]], { w: 1.5, taper: 0.45, alpha: 0.85 }); // he smiles a lot
  p.curve([[30, -142], [46, -157], [62, -156], [72, -146]], { w: 4, taper: 0.4 });
  // the smile goes back a little further than a mouth should
  p.curve([[66, -57], [48, -53], [28, -56], [10, -68], [4, -78]].slice(0, 3 + Math.round(smile * 2)), { w: 3.2, taper: 0.2 }); p.curve([[0, -72], [5, -80], [10, -84]], { w: 1.8 }); p.curve([[58, -48], [44, -44]], { w: 1.6, taper: 0.4 });
  p.curve([[68, -68], [52, -63], [36, -66], [26, -76], [28, -87], [36, -88], [37, -81]], { w: 5, taper: 0.35 }); // moustache
  p.curve([[92, -86], [84, -84], [82, -90]], { w: 2.4 }); p.curve([[72, -72], [58, -78], [52, -88]], { w: 1.4, alpha: 0.6, taper: 0.45 });
  p.thing([[-14, -118], [-2, -128], [8, -120], [6, -100], [-4, -84], [-12, -92]], FACE, { w: 3 }); p.curve([[-6, -118], [2, -120], [1, -104], [-6, -98]], { w: 1.7 });
  // hair like a lacquered box
  const h = p.thing([[70, -150, 1], [66, -170], [48, -193], [8, -201], [-40, -190], [-70, -154], [-70, -104], [-52, -58], [-40, -62, 1], [-30, -96], [-14, -120, 1], [-12, -134], [4, -140], [12, -126, 1], [18, -148], [40, -166]], '#1b1920', { dir: 0.4, streak: 0.4, light: 0.3, w: 3.6 });
  for (const s of [[[58, -170], [10, -178], [-36, -164], [-56, -120]], [[50, -178], [6, -188], [-40, -176], [-62, -132]], [[40, -166], [2, -164], [-28, -146], [-46, -96]]]) p.curve(s, { w: 1.8, color: '#73748a', taper: 0.45 }); p.curve([[30, -186], [4, -190], [-20, -186]], { w: 4.5, color: '#a9adc4', alpha: 0.65, taper: 0.5 });
  p.curve([[-38, -66], [-30, -92], [-18, -116]], { w: 4, color: '#b9b2ab', taper: 0.4 });
} });

export const upper = { box: [-40, -30, 40, 190], draw(p) { const c = p.thing([[-24, -14], [0, -26], [24, -12], [24, 60], [19, 150], [0, 162], [-19, 150], [-25, 60]], COAT, { dir: 1.5, streak: 0.42, shade: [-8, -2], shadeBy: 0.5 }); p.hatch(c, { angle: 1.1, gap: 6, where: (x) => x * 1.2 - 0.2 }); } };
// Forearm and glove, elbow at 0,0, pointing down. The fingers are arranged with great care.
export const fore = { box: [-60, -30, 70, 290], draw(p) {
  const c = p.thing([[-19, -10], [0, -20], [19, -8], [17, 70], [15, 132, 1], [-15, 132, 1], [-18, 70]], COAT, { dir: 1.5, streak: 0.42, shade: [-7, -2], shadeBy: 0.5 }); p.hatch(c, { angle: 1.1, gap: 6, where: (x) => x * 1.2 - 0.2 });
  p.thing([[-17, 126, 1], [17, 126, 1], [16, 146, 1], [-16, 146, 1]], '#f0e7d3', { w: 2.6 }); p.dot(9, 137, 3, '#d8a84e');
  const finger = (pts, w) => { const s = smooth(pts, false, 3), n = s.length, A = [], B = []; s.forEach((q, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / (n - 1), k = w * (1 - 0.3 * t) * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.9) / 0.1) ** 2)); A.push([q[0] - (b[1] - a[1]) / l * k, q[1] + (b[0] - a[0]) / l * k]); B.unshift([q[0] + (b[1] - a[1]) / l * k, q[1] - (b[0] - a[0]) / l * k]); }); const o = [...A, ...B]; p.paint(o, GLOVE, { streak: 0.14, pool: 0.12, edge: 0.3 }); p.line(o, { w: 2.6, taper: 0.03 }); };
  finger([[14, 160], [28, 172], [32, 190], [26, 208]], 7);
  finger([[-12, 176], [-22, 204], [-26, 228], [-36, 244]], 6.4); finger([[-5, 180], [-10, 212], [-9, 240], [-16, 262]], 6.8); finger([[4, 180], [4, 214], [8, 244], [4, 268]], 6.8);
  const h = p.thing([[-14, 142], [14, 142], [19, 160], [16, 186], [2, 194], [-14, 188], [-18, 164]], GLOVE, { streak: 0.14, pool: 0.12, w: 2.8 }); finger([[10, 176], [18, 208], [26, 232], [25, 252]], 6.8);
  for (const x of [-7, 0, 7]) p.curve([[x, 152], [x * 1.15, 172]], { w: 1.8, taper: 0.4 });
} };
export const hat = { box: [-70, -110, 70, 30], draw(p) { const g = p.g; p.thing([[-64, 2], [-40, 12], [0, 16], [40, 12], [64, 2], [40, -6], [0, -9], [-40, -6]], '#17151b', { w: 3 }); const c = p.thing([[-42, 0], [-38, -50], [-46, -94, 1], [0, -101], [46, -94, 1], [38, -50], [42, 0], [0, 7]], '#1d1b22', { dir: 1.5, light: 0.35 }); p.thing([[-41, -4], [-40, -20], [0, -14], [40, -20], [41, -4], [0, 3]], PAL.wine, { w: 2.4 }); p.curve([[-28, -86], [-26, -50], [-29, -24]], { w: 5, color: '#767a92', alpha: 0.6, taper: 0.4 }); } };
