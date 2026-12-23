// Plumbing for a live scene: copy it into the project, write only the shader. Never reuse another project's shader.
//   const s = scene(canvas, FRAG, { heat: 0 }, { frame(dt, set) {}, texts: { T: (ctx, w, h) => {} } })
//   s.set({ heat: 1 }); s.redraw() after the text or its size changes
// FRAG gets: vec2 R (pixels), float t (seconds), vec3 P (pointer 0..1, y up; z = 1 while it is over the page), your floats, and each text as a sampler2D.
// The page must also open as a plain file? Drop the two `export` words and load it as a classic script.
// Returns null without WebGL, so the plain page stays. Adds class "live" to <html> once it draws.
export function scene(cv, FRAG, values = {}, { frame, texts = {}, maxPixels = 2.2e6 } = {}) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, names = Object.keys(texts);
  const head = `#version 300 es\nprecision highp float;out vec4 o;uniform vec2 R;uniform float t;uniform vec3 P;\n` +
    Object.keys(values).map(k => `uniform float ${k};`).join('') + names.map(k => `uniform sampler2D ${k};`).join('') + '\n';
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const p = gl.createProgram(), fs = make(gl.FRAGMENT_SHADER, head + FRAG);
  gl.attachShader(p, make(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(p, fs); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(p)); return null; }
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const at = {}, loc = n => at[n] ??= gl.getUniformLocation(p, n);
  names.forEach((n, i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.uniform1i(loc(n), i);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  });
  const now = { ...values }, ptr = { x: .5, y: .5, on: 0, tx: .5, ty: .5, over: 0 };
  let W = 0, H = 0, raf = 0, last = 0, time = 0, seen = true, dirty = true;
  const set = v => { Object.assign(now, v); wake(); };
  const draw = ms => {
    raf = 0; const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms; if (!still) time += dt;
    if (dirty) { dirty = false; gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      names.forEach((n, i) => { const c = document.createElement('canvas'), k = Math.min(1.5, 1800 / W); c.width = Math.round(W * k); c.height = Math.round(H * k); texts[n](c.getContext('2d'), c.width, c.height, k);
        gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); }); }
    const e = still ? 1 : 1 - Math.exp(-dt * 7); ptr.x += (ptr.tx - ptr.x) * e; ptr.y += (ptr.ty - ptr.y) * e; ptr.on += (ptr.over - ptr.on) * e;
    frame?.(dt, v => Object.assign(now, v));
    gl.uniform2f(loc('R'), cv.width, cv.height); gl.uniform1f(loc('t'), time); gl.uniform3f(loc('P'), ptr.x, ptr.y, ptr.on);
    for (const k in now) gl.uniform1f(loc(k), now[k]);
    gl.drawArrays(gl.TRIANGLES, 0, 3); if (seen && !still) wake();
  };
  const wake = () => { if (W && !document.hidden) raf ||= requestAnimationFrame(draw); };
  const size = () => { const b = cv.getBoundingClientRect(); if (!b.width || !b.height || (Math.abs(b.width - W) < 1 && Math.abs(b.height - H) < 1)) return;
    W = b.width; H = b.height; const s = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(maxPixels / (W * H)));
    cv.width = Math.round(W * s); cv.height = Math.round(H * s); gl.viewport(0, 0, cv.width, cv.height); dirty = true; wake(); };
  addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); ptr.tx = (e.clientX - b.left) / b.width; ptr.ty = 1 - (e.clientY - b.top) / b.height; ptr.over = 1; wake(); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { ptr.over = 0; wake(); });
  document.addEventListener('visibilitychange', wake);
  new ResizeObserver(size).observe(cv);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }).observe(cv);
  cv.addEventListener('webglcontextlost', () => document.documentElement.classList.remove('live'));
  document.fonts.ready.then(() => { dirty = true; size(); wake(); document.documentElement.classList.add('live'); });
  return { set, redraw() { dirty = true; wake(); }, still };
}
// Text at several softnesses in one texture, for glow, relief or depth: put(ctx, '#f00', 0, draw), then '#0f0' and '#00f' with blur in pixels.
// Uses a shadow, because Safari has no canvas filter. draw(ctx) must not set fillStyle.
export function put(ctx, color, blur, draw) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = color;
  if (blur) { const far = ctx.canvas.width * 3; ctx.shadowColor = color; ctx.shadowBlur = blur * 2; ctx.shadowOffsetX = far; ctx.translate(-far, 0); }
  draw(ctx); ctx.restore();
}
