// The hand that draws everything: a dip pen with uneven pressure, and gouache that pools, streaks and wears off.
// Units are drawing units, y down. Every shape is a list of [x, y] points; smooth() turns it into a curve.
import { random } from './core.js';

export const PAL = { ink: '#1a1418', night: '#17141c', tobacco: '#5b4030', umber: '#38281f', wood: '#8b6843', raw: '#c39c6b', bottle: '#2f4a3f', moss: '#5c6b4a', rose: '#a8625c', wine: '#6c2f34', bone: '#e3d5b8', skin: '#e2c3a4', mustard: '#bb8a30', gold: '#ffc65c', slate: '#4b5560', ash: '#8c857a' };

const lerp = (a, b, t) => a + (b - a) * t;
const noise1 = (r) => { const v = Array.from({ length: 64 }, () => r() * 2 - 1); return (x) => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return lerp(v[((i % 64) + 64) % 64], v[(((i + 1) % 64) + 64) % 64], s); }; };

// A curve through the points. A point written [x, y, 1] stays a sharp corner.
export function smooth(p, closed = true, step = 5) {
  const out = [], n = p.length, at = (i) => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), L = Math.hypot(c[0] - b[0], c[1] - b[1]), m = Math.max(2, Math.ceil(L / step));
    const t1 = b[2] ? [(c[0] - b[0]) * 0.5, (c[1] - b[1]) * 0.5] : [(c[0] - a[0]) / 2, (c[1] - a[1]) / 2], t2 = c[2] ? [(c[0] - b[0]) * 0.5, (c[1] - b[1]) * 0.5] : [(d[0] - b[0]) / 2, (d[1] - b[1]) / 2];
    for (let k = 0; k < m; k++) { const t = k / m, t2_ = t * t, t3 = t2_ * t, h1 = 2 * t3 - 3 * t2_ + 1, h2 = t3 - 2 * t2_ + t, h3 = -2 * t3 + 3 * t2_, h4 = t3 - t2_; out.push([h1 * b[0] + h2 * t1[0] + h3 * c[0] + h4 * t2[0], h1 * b[1] + h2 * t1[1] + h3 * c[1] + h4 * t2[1]]); }
  }
  if (!closed) out.push(p[n - 1].slice(0, 2)); return out;
}
export const oval = (x, y, rx, ry = rx, turn = 0, n = 14) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, c = Math.cos(turn), s = Math.sin(turn), u = Math.cos(a) * rx, v = Math.sin(a) * ry; return [x + u * c - v * s, y + u * s + v * c]; });
export const rect = (x, y, w, h) => [[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]];

let grainTile;
function grain() {
  if (grainTile) return grainTile; const c = grainTile = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), im = g.createImageData(512, 512), r = random(77);
  const row = new Float32Array(512); for (let y = 0; y < 512; y++) { let v = 0; for (let x = 0; x < 512; x++) { v = v * 0.55 + (r() - 0.5); row[x] = row[x] * 0.45 + v; const q = 128 + row[x] * 62, i = (y * 512 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = q; im.data[i + 3] = 255; } } g.putImageData(im, 0, 0); return c;
}

export class Pen {
  constructor(g, seed = 1) { this.g = g; this.r = random(seed); this.n = noise1(this.r); this.k = 0; }
  trace(p, close = true) { const g = this.g; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); if (close) g.closePath(); }
  shake(p, amp = 1.2, every = 26) { const o = this.k += 9.7, q = this.k += 5.3; let d = 0; return p.map((a, i) => { if (i) d += Math.hypot(a[0] - p[i - 1][0], a[1] - p[i - 1][1]); return [a[0] + this.n(o + d / every) * amp, a[1] + this.n(q + d / every) * amp]; }); }

  // Pen line. Presses harder in the middle, lifts at the ends, sometimes skips, and goes over itself once.
  line(p, { w = 3, color = PAL.ink, taper = 0.25, again = 0.35, skip = 0, amp = 0.9, alpha = 1, raw = false } = {}) {
    if (p.length < 2) return; const g = this.g, L = raw ? p : this.shake(p, amp), N = L.length, o = this.k += 3.1; g.save(); g.fillStyle = color; g.globalAlpha *= alpha;
    const pass = (dx, dy, ww) => { const A = [], B = []; const end = () => { if (A.length > 1) { g.beginPath(); A.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); for (let i = B.length; i--;) g.lineTo(...B[i]); g.closePath(); g.fill(); } A.length = B.length = 0; };
      for (let i = 0; i < N; i++) { const a = L[Math.max(0, i - 1)], b = L[Math.min(N - 1, i + 1)], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len, t = i / (N - 1), e = taper ? Math.min(1, Math.min(t, 1 - t) / taper) : 1;
        const press = (0.72 + 0.38 * this.n(o + i * 0.13) + 0.16 * nx) * (0.18 + 0.82 * Math.sqrt(e)); if (skip && this.n(o * 2 + i * 0.21) > 1 - skip) { end(); continue; }
        const h = Math.max(0.25, ww * press / 2); A.push([L[i][0] + dx + nx * h, L[i][1] + dy + ny * h]); B.push([L[i][0] + dx - nx * h, L[i][1] + dy - ny * h]); } end(); };
    pass(0, 0, w); if (again) { g.globalAlpha *= again; pass((this.r() - 0.5) * w * 1.1, (this.r() - 0.5) * w * 1.1, w * 0.6); } g.restore();
  }
  curve(p, o) { this.line(smooth(p, false), o); }

  // Gouache inside a shape: a flat color, pools of darker and lighter paint, brush streaks, a dark dried edge, wear.
  paint(p, color, { dir = 0.3, streak = 0.22, pool = 0.28, edge = 0.4, wear = 0, wearTo = PAL.raw, shade = null, shadeBy = 0.4, light = 0.18 } = {}) {
    const g = this.g, r = this.r; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } const W = x1 - x0, H = y1 - y0, S = Math.max(W, H);
    g.save(); this.trace(p); g.fillStyle = color; g.fill(); g.clip();
    for (let i = 0; i < 16; i++) { const x = x0 + r() * W, y = y0 + r() * H, R = S * r.range(0.1, 0.34), b = r() < 0.62, q = g.createRadialGradient(x, y, 0, x, y, R); const c = b ? '20,10,20' : '255,226,170', a = (b ? pool : light) * r.range(0.3, 1) * 0.55; q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.75, `rgba(${c},${a * 0.6})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x0, y0, W, H); }
    const n = Math.min(260, Math.round(S * 0.9)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, D = Math.hypot(W, H) / 2 + 4, ca = Math.cos(dir), sa = Math.sin(dir); g.lineCap = 'round';
    for (let i = 0; i < n; i++) { const v = r.range(-D, D), u = r.range(-D, D), l = r.range(S * 0.08, S * 0.4), bend = r.range(-5, 5); g.strokeStyle = r() < 0.55 ? `rgba(24,12,20,${streak * r() * 0.5})` : `rgba(255,232,190,${streak * r() * 0.4})`; g.lineWidth = r.range(0.6, 3.4); g.beginPath(); const X = cx + u * ca - v * sa, Y = cy + u * sa + v * ca; g.moveTo(X, Y); g.quadraticCurveTo(X + ca * l / 2 - sa * bend, Y + sa * l / 2 + ca * bend, X + ca * l, Y + sa * l); g.stroke(); }
    if (shade) { const [dx, dy] = shade; g.save(); g.shadowColor = `rgba(20,8,22,${shadeBy})`; g.shadowBlur = 0; g.fillStyle = `rgba(28,12,26,${shadeBy})`; g.beginPath(); g.rect(x0 - S, y0 - S, W + 2 * S, H + 2 * S); this.shake(p, 2.4, 40).forEach((q, i) => i ? g.lineTo(q[0] + dx, q[1] + dy) : g.moveTo(q[0] + dx, q[1] + dy)); g.closePath(); g.fill('evenodd'); g.restore(); }
    if (edge) { this.trace(p); g.strokeStyle = `rgba(26,10,20,${edge * 0.5})`; g.lineWidth = 7; g.stroke(); g.lineWidth = 3; g.stroke(); }
    for (let i = 0; i < wear; i++) { const q = p[r.int(p.length)], R = r.range(2, 9), s = smooth(oval(q[0] + r.range(-6, 6), q[1] + r.range(-6, 6), R * r.range(1, 2.4), R, r() * 3, 7).map(([x, y]) => [x + r.range(-2, 2), y + r.range(-2, 2)])); this.trace(s); g.fillStyle = wearTo; g.fill(); g.strokeStyle = 'rgba(30,16,16,.55)'; g.lineWidth = 0.8; g.stroke(); }
    g.globalCompositeOperation = 'soft-light'; g.globalAlpha = 0.5; g.fillStyle = this.tile ??= g.createPattern(grain(), 'repeat'); g.fillRect(x0, y0, W, H); g.restore();
  }
  // Hatching clipped to a shape. where: a function (x, y) => 0..1 for how dark it should be there.
  hatch(p, { angle = 0.9, gap = 7, w = 1.3, color = PAL.ink, alpha = 0.6, where = () => 1, cross = false } = {}) {
    const g = this.g; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    g.save(); this.trace(p); g.clip(); const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, D = Math.hypot(x1 - x0, y1 - y0) / 2, ca = Math.cos(angle), sa = Math.sin(angle);
    for (let v = -D; v < D; v += gap * this.r.range(0.7, 1.3)) { let run = []; const flush = () => { if (run.length > 2) this.line(run, { w, color, alpha, taper: 0.4, again: 0, amp: 0.7 }); run = []; };
      for (let u = -D; u <= D; u += 5) { const x = cx + u * ca - v * sa, y = cy + u * sa + v * ca, k = where((x - x0) / (x1 - x0), (y - y0) / (y1 - y0)); if (k > 0.5 + this.n(v * 0.37 + u * 0.02) * 0.34) run.push([x, y]); else flush(); } flush(); }
    g.restore(); if (cross) this.hatch(p, { angle: angle + 1.1, gap: gap * 1.3, w: w * 0.8, color, alpha: alpha * 0.8, where: (x, y) => where(x, y) - 0.25 });
  }
  // The usual way to make a thing: paint, hatch, outline. The outline never quite agrees with the paint.
  thing(p, color, { w = 3.4, sharp = false, line = true, amp, hatch, ...o } = {}) { const c = sharp ? smooth(p, true, 6) : smooth(p); this.paint(c, color, o); if (hatch) this.hatch(c, hatch); if (line) this.line([...c, c[0], c[1]], { w, taper: 0.06, amp }); return c; }
  dot(x, y, R, color = PAL.ink) { this.trace(this.shake(smooth(oval(x, y, R, R, 0, 8), true, 2), R * 0.12, 6)); this.g.fillStyle = color; this.g.fill(); }
  glow(p, { color = PAL.gold, w = 4 } = {}) { this.line(p, { w: w * 1.7, color: '#7a4a12', taper: 0.05, again: 0 }); this.line(p, { w, color, taper: 0.05, again: 0, amp: 0.5 }); }
}
