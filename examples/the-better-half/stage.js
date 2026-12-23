// The toy theater: flat painted pieces standing in a deep box, lit by real lamps that throw real shadows.
// 100 drawing units are 1 unit here. Pieces face the audience, so light is judged a little more softly than on real walls.
import * as T from './lib/three.js';
import { Pen } from './ink.js';

let seed = 1;
// A cut-out: its painting becomes a card with the drawing's own 0,0 as the joint it turns around.
export function card(def, { res = 2, x = 0, y = 0, z = 0, s = 1, rot = 0, flip = 1, cast = true, glow = 0, flat = false, seed: sd = seed++ } = {}) {
  const [x0, y0, x1, y1] = def.box, [px, py] = def.pivot ?? [0, 0], c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) * res); c.height = Math.ceil((y1 - y0) * res);
  const paint = (d) => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(res, 0, 0, res, -x0 * res, -y0 * res); d.draw(new Pen(g, sd)); }; paint(def);
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; map.generateMipmaps = true; map.minFilter = T.LinearMipmapLinearFilter;
  const geo = new T.PlaneGeometry((x1 - x0) / 100, (y1 - y0) / 100); geo.translate(((x0 + x1) / 2 - px) / 100, -((y0 + y1) / 2 - py) / 100, 0);
  const mat = new T.MeshLambertMaterial({ map, alphaTest: 0.42, side: T.DoubleSide }); mat.alphaToCoverage = true; if (glow) { mat.emissive = new T.Color(glow, glow, glow); mat.emissiveMap = map; }
  if (!flat) mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(normal + vec3(0., .34, .0));'); }; // cards lean a little toward the lamps
  const m = new T.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; m.position.set(x, y, z); m.rotation.z = rot; m.scale.set(s * flip, s, 1); m.repaint = (d) => { paint(d); map.needsUpdate = true; }; m.canvas = c; return m;
}
export const joint = (x = 0, y = 0, z = 0, ...kids) => { const g = new T.Group(); g.position.set(x, y, z); if (kids.length) g.add(...kids); return g; };

export function room(sets, scene) { // back wall and floor
  const wall = card(sets.wall, { res: 1, flat: true, cast: false }); wall.position.set(0, 0, -3.4); const floor = card(sets.floor, { res: 1, flat: true, cast: false }); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 5.2); scene.add(wall, floor); return { wall, floor };
}

const quad = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export function theater(canvas, { fov = 27 } = {}) {
  const gl = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.toneMapping = T.NoToneMapping; gl.outputColorSpace = T.LinearSRGBColorSpace; gl.autoClear = true;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(fov, 16 / 9, 0.5, 60); scene.background = new T.Color(0x030204);
  const ambient = new T.HemisphereLight(0x56648c, 0x3a2430, 0.5); scene.add(ambient);
  const lamp = new T.SpotLight(0xffd0a0, 118, 26, 0.86, 0.7, 1.7); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.bias = -0.0006; lamp.shadow.normalBias = 0.02; lamp.shadow.radius = 2.6; lamp.shadow.camera.near = 1; lamp.shadow.camera.far = 24; scene.add(lamp, lamp.target);
  const cold = new T.PointLight(0x8ba0bd, 7, 14, 1.8); scene.add(cold);
  const opts = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter }, A = new T.WebGLRenderTarget(4, 4, { ...opts, samples: 4 }), B = new T.WebGLRenderTarget(4, 4, { ...opts, depthBuffer: false }), C = new T.WebGLRenderTarget(4, 4, { ...opts, depthBuffer: false });
  const pass = (frag, uniforms) => { const m = new T.ShaderMaterial({ vertexShader: quad, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false }), s = new T.Scene(); const q = new T.Mesh(new T.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); return { s, u: uniforms }; }, flatCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const bright = pass('varying vec2 v; uniform sampler2D t; void main(){ vec3 c = texture2D(t, v).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(min(c, vec3(6.)) * smoothstep(.75, 1.7, l), 1.); }', { t: { value: null } });
  const blur = pass('varying vec2 v; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = vec3(0.); float w = 0.; for (int i = -9; i <= 9; i++) { float k = exp(-float(i * i) / 30.); c += texture2D(t, v + d * float(i)).rgb * k; w += k; } gl_FragColor = vec4(c / w, 1.); }', { t: { value: null }, d: { value: new T.Vector2() } });
  const last = pass(`varying vec2 v; uniform sampler2D t, b; uniform float time, aspect, fade, iris; uniform vec2 eye;
    float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    vec3 film(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
    void main(){ vec3 c = texture2D(t, v).rgb + texture2D(b, v).rgb * .55; vec2 q = (v - .5) * vec2(aspect, 1.); float vig = 1. - smoothstep(.42, 1.12, length(q * vec2(.82, 1.05)));
      c *= mix(.22, 1., vig) * fade; c = film(c * .92); c = pow(c, vec3(1. / 2.2)); float l = dot(c, vec3(.3, .59, .11)); c = mix(c, c * vec3(.94, .97, 1.12) + vec3(.007, .004, .013), (1. - smoothstep(0., .4, l)) * .8);
      c += (h(v * 913. + fract(time) * 7.) - .5) * .034; float r = length((v - eye) * vec2(aspect, 1.)); c *= 1. - smoothstep(iris, iris + .012, r); gl_FragColor = vec4(c, 1.); }`, { t: { value: null }, b: { value: null }, time: { value: 0 }, aspect: { value: 1.7 }, fade: { value: 1 }, iris: { value: 9 }, eye: { value: new T.Vector2(0.5, 0.5) } });
  const me = { gl, scene, cam, lamp, cold, ambient, post: last.u, T,
    size() { const w = canvas.clientWidth, h = canvas.clientHeight, r = Math.min(2, devicePixelRatio || 1) * (me.scale ?? 1), W = Math.round(w * r), H = Math.round(h * r); if (canvas.width !== W || canvas.height !== H || !me.ready) { me.ready = true; gl.setPixelRatio(1); gl.setSize(W, H, false); A.setSize(W, H); B.setSize(W >> 2, H >> 2); C.setSize(W >> 2, H >> 2); cam.aspect = w / h; cam.fov = w / h < 16 / 9 ? 2 * Math.atan(Math.tan(fov * Math.PI / 360) * Math.min(1.7, 16 / 9 / (w / h))) * 180 / Math.PI : fov; cam.updateProjectionMatrix(); last.u.aspect.value = w / h; } },
    draw(t = 0) { me.size(); gl.setRenderTarget(A); gl.render(scene, cam); const p = (q, to) => { gl.setRenderTarget(to); gl.render(q.s, flatCam); }; bright.u.t.value = A.texture; p(bright, B); for (const k of [1, 2.4]) { blur.u.t.value = B.texture; blur.u.d.value.set(k / B.width, 0); p(blur, C); blur.u.t.value = C.texture; blur.u.d.value.set(0, k / B.height); p(blur, B); } last.u.t.value = A.texture; last.u.b.value = B.texture; last.u.time.value = t; p(last, null); } };
  return me;
}
// Lamp light you can see in the dusty air, and the dust.
export function air(at, { h = 6, r = 3.4, power = 0.16 } = {}) {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { time: { value: 0 }, power: { value: power } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 v; uniform float time, power; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); } void main(){ float d = 1. - v.y, w = mix(.05, .5, d), x = abs(v.x - .5) / w; float a = smoothstep(1., .25, x) * pow(1. - d, 1.3) * (.72 + .5 * n(vec2(v.x * 5. + time * .05, v.y * 4. - time * .04))); gl_FragColor = vec4(vec3(1., .74, .46) * a * power, 1.); }' });
  const cone = new T.Mesh(new T.PlaneGeometry(r * 2, h), m); cone.position.set(at[0], at[1] - h / 2, at[2]);
  const N = 240, P = new Float32Array(N * 3), K = new Float32Array(N); for (let i = 0; i < N; i++) { P[i * 3] = (Math.random() - 0.5) * 9; P[i * 3 + 1] = Math.random() * 7; P[i * 3 + 2] = Math.random() * 6 - 2.5; K[i] = Math.random(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('k', new T.BufferAttribute(K, 1));
  const dm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { time: { value: 0 } }, vertexShader: 'attribute float k; uniform float time; varying float a; void main(){ vec3 p = position; p.x += sin(time * .13 + k * 40.) * .5; p.y = mod(p.y - time * (.03 + k * .05), 7.); p.z += cos(time * .11 + k * 70.) * .3; a = smoothstep(4.2, .6, abs(p.x)) * (.25 + .75 * pow(.5 + .5 * sin(time * .6 + k * 90.), 3.)); vec4 q = modelViewMatrix * vec4(p, 1.); gl_PointSize = (1.4 + k * 2.6) * 26. / -q.z; gl_Position = projectionMatrix * q; }', fragmentShader: 'varying float a; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1., .74, .42) * smoothstep(.5, .1, d) * a * .5, 1.); }' });
  const dust = new T.Points(g, dm); dust.position.set(at[0], 0, 0); dust.frustumCulled = false; const all = new T.Group(); all.add(cone, dust); all.tick = (t) => { m.uniforms.time.value = dm.uniforms.time.value = t; }; all.power = m.uniforms.power; return all;
}
// Two bones that reach for a point. Returns the two turns, for pieces that hang down from their joint.
export function reach(from, to, a, b, side = 1) { const dx = to[0] - from[0], dy = to[1] - from[1], d = Math.min(a + b - 0.001, Math.max(Math.abs(a - b) + 0.001, Math.hypot(dx, dy))), base = Math.atan2(dx, -dy), A = Math.acos((a * a + d * d - b * b) / (2 * a * d)), B = Math.acos((a * a + b * b - d * d) / (2 * a * b)); return [base + side * A, -side * (Math.PI - B)]; }
