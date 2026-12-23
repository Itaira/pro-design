// Plays a browser game like a stranger and measures what a player would feel.
// usage: node play.mjs <url> [--keys "ArrowLeft,ArrowRight,Space"] [--seconds 20] [--out dir]     (about a minute)
// FAIL is broken. LOOK is a question for you. Pictures of real play are saved in normal, gray and tiny size.
// A game can answer more questions with core.js: expose({ phase, start, step, hash, ticks, end }) — see the end of this file.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const need = createRequire(import.meta.url), mod = need('puppeteer-core');
const args = process.argv.slice(2), take = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args.splice(i, 2)[1]; };
const keys = take('--keys', 'ArrowLeft,ArrowRight,ArrowUp,ArrowDown,KeyW,KeyA,KeyS,KeyD,Space').split(',').map((k) => k.trim()).filter(Boolean), seconds = Math.min(120, Math.max(6, +take('--seconds', 20) || 20)), out = resolve(take('--out', join(tmpdir(), `play-${Date.now()}`))), url = args[0];
if (!/^https?:\/\//.test(url || '')) { console.error('usage: node play.mjs <http(s) url> [--keys "ArrowLeft,Space"] [--seconds 20] [--out dir]'); process.exit(2); }
mkdirSync(out, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), test = new URL(url); test.searchParams.set('test', '');
const browser = await (mod.default ?? mod).launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, protocolTimeout: 30000, args: process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu'] : ['--enable-gpu'] });
const stop = setTimeout(() => { console.error('FAIL gave up: the game stopped answering'); browser.process()?.kill('SIGKILL'); process.exit(1); }, (seconds + 100) * 1000);
let fails = 0, looks = 0; const say = (k, m) => { if (k === 'FAIL') fails++; if (k === 'LOOK') looks++; console.log(`  ${k.padEnd(4)} ${m}`); };

async function open(size) {
  const page = await browser.newPage(), errors = new Set(); await page.setViewport(size);
  page.on('pageerror', (e) => errors.add(`error: ${e.message?.split('\n')[0]}`)); page.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.location()?.url ?? '')) errors.add(`console: ${m.text().slice(0, 160)}`); });
  page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errors.add(`${r.status()} ${r.url()}`); });
  const cdp = await page.createCDPSession(); await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await page.evaluateOnNewDocument(() => { // count sound, frames and the delay from a press to the next picture
    const P = window.__play = { ac: [], early: false, media: 0, frames: [], delays: [], pressed: false };
    for (const k of ['AudioContext', 'webkitAudioContext']) if (window[k]) window[k] = class extends window[k] { constructor(...a) { super(...a); P.ac.push(this); } };
    const pl = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function (...a) { P.media++; if (!P.pressed && !this.muted) P.early = true; return pl.apply(this, a); };
    let last = 0; const f = (t) => { if (last) P.frames.push(t - last); last = t; requestAnimationFrame(f); }; requestAnimationFrame(f);
    const hit = (e) => { if (e.isTrusted) P.pressed = true; const t = e.timeStamp; requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => P.delays.push(performance.now() - t); c.port2.postMessage(0); }); }; for (const n of ['keydown', 'pointerdown']) addEventListener(n, hit, true); });
  const t0 = Date.now(); await page.goto(test.href, { waitUntil: 'domcontentloaded', timeout: 20000 });
  return { page, cdp, errors, t0, phase: () => page.evaluate(() => window.__game?.phase?.() ?? null), shot: (o = {}) => page.screenshot({ type: 'jpeg', quality: 82, ...o }) };
}
const probe = await browser.newPage(); // a blank page to compare pictures and build sheets in
const stats = (buf) => probe.evaluate(async (b) => { const i = await createImageBitmap(await (await fetch(b)).blob()), c = new OffscreenCanvas(64, 40), x = c.getContext('2d'); x.drawImage(i, 0, 0, 64, 40); const d = x.getImageData(0, 0, 64, 40).data, v = []; for (let k = 0; k < d.length; k += 4) v.push(d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11); const m = v.reduce((a, b) => a + b) / v.length; return { m, sd: Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length), v }; }, `data:image/jpeg;base64,${Buffer.from(buf).toString('base64')}`);
const differ = (a, b) => a.v.reduce((s, x, i) => s + Math.abs(x - b.v[i]), 0) / a.v.length;

async function begin(g, tap) { // like a stranger: the most obvious button, then the middle of the picture, then the usual keys
  const { page } = g, before = await stats(await g.shot()), playing = async () => { await wait(350); const p = await g.phase(); return p ? p === 'play' : differ(before, await stats(await g.shot())) > 5; };
  if (await g.phase() === 'play') return 'by itself';
  const b = await page.evaluate(() => { const l = [...document.querySelectorAll('button, a[href], [role=button]')].map((e) => ({ e, r: e.getBoundingClientRect() })).filter(({ e, r }) => r.width > 8 && r.height > 8 && r.top < innerHeight && r.bottom > 0 && getComputedStyle(e).visibility !== 'hidden' && e.checkVisibility?.({ opacityProperty: true }) !== false).map(({ e, r }) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2, t: (e.innerText || e.ariaLabel || '').trim().slice(0, 40), s: parseFloat(getComputedStyle(e).fontSize) * 4 + Math.sqrt(r.width * r.height) + (/play|start|begin|new|התחל|שחק/i.test(e.innerText) ? 200 : 0) })).sort((a, b) => b.s - a.s); return l[0]; });
  const press = (x, y) => tap ? page.touchscreen.tap(x, y) : page.mouse.click(x, y), v = page.viewport();
  if (b) { await press(b.x, b.y); if (await playing()) return `with "${b.t}"`; }
  await press(v.width / 2, v.height / 2); if (await playing()) return 'by pressing the middle';
  if (!tap) for (const k of ['Enter', 'Space']) { await page.keyboard.press(k); if (await playing()) return `with ${k}`; }
  return null;
}
async function monkey(g, ms, touch) { // presses like someone who hasn't read anything
  const { page } = g, v = page.viewport(), end = Date.now() + ms; let x = v.width / 2, y = v.height / 2, s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  if (touch) { let t = await page.touchscreen.touchStart(x, y); while (Date.now() < end) { x += (R() - 0.5) * 160; y += (R() - 0.5) * 200; x = Math.min(v.width - 20, Math.max(20, x)); y = Math.min(v.height * 0.8, Math.max(v.height * 0.2, y)); await t.move(x, y); await wait(60); if (R() < 0.08) { await t.end(); t = await page.touchscreen.touchStart(x, y); } } await t.end(); return; }
  while (Date.now() < end) { const k = keys[Math.floor(R() * keys.length)]; await page.keyboard.down(k); if (R() < 0.6) { x = v.width * (0.15 + 0.7 * R()); y = v.height * (0.2 + 0.6 * R()); await page.mouse.move(x, y, { steps: 6 }); } if (R() < 0.35) { await page.mouse.down(); await wait(40); await page.mouse.up(); } await wait(60 + R() * 260); await page.keyboard.up(k); }
}
const shots = [], keep = async (g, name) => { const b = await g.shot(); writeFileSync(join(out, `${name}.jpg`), b); shots.push({ name, wide: g.page.viewport().width > g.page.viewport().height, src: `data:image/jpeg;base64,${Buffer.from(b).toString('base64')}` }); return b; };

console.log('Desktop 1440x900');
{ const g = await open({ width: 1440, height: 900 }); let s, t; do { s = await stats(await g.shot()); t = Date.now() - g.t0; if (s.sd < 3) await wait(80); } while (s.sd < 3 && t < 12000);
  if (s.sd < 3) say('FAIL', 'nothing appears on screen in 12 seconds'); else say(t > 3000 ? 'LOOK' : 'ok', `first picture after ${(t / 1000).toFixed(1)} s${t > 3000 ? ', people leave after about 3' : ''}`);
  const gpu = await g.page.evaluate(() => { const c = document.createElement('canvas').getContext('webgl2'), e = c?.getExtension('WEBGL_debug_renderer_info'); return e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'none'; }), soft = /swiftshader|llvmpipe|none/i.test(gpu);
  await wait(900); await keep(g, '1-opening'); const early = await g.page.evaluate(() => window.__play.early || window.__play.ac.some((a) => a.state === 'running' && a.currentTime > 0)); if (early) say('LOOK', 'sound starts before the player pressed anything; browsers block that');
  const how = await begin(g, false); how ? say('ok', `starts ${how}`) : say('FAIL', "couldn't start: tried the main button, the middle of the screen, Enter and Space");
  await wait(600); await keep(g, '2-start'); const heap = async () => { await g.cdp.send('HeapProfiler.collectGarbage'); return (await g.page.metrics()).JSHeapUsedSize / 1e6; }; const m0 = await heap(); await g.page.evaluate(() => { window.__play.frames.length = 0; window.__play.delays.length = 0; });
  await monkey(g, seconds * 550, false); const { frames, delays, ac, media } = await g.page.evaluate(() => ({ frames: window.__play.frames, delays: window.__play.delays, ac: window.__play.ac.map((a) => a.state), media: window.__play.media }));
  const q = (l, p) => [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * p))] ?? 0, mid = q(frames, 0.5), p95 = q(frames, 0.95), worst = Math.max(0, ...frames), line = `${Math.round(1000 / mid)} frames a second, slowest 5% ${p95.toFixed(0)} ms, worst ${worst.toFixed(0)} ms`;
  if (soft) say('LOOK', `${line}, but drawn without a graphics card here, so measure speed in a normal window`); else say(p95 > 34 ? 'FAIL' : p95 > 21 || worst > 120 ? 'LOOK' : 'ok', line);
  if (delays.length) say(q(delays, 0.9) > 60 ? 'FAIL' : q(delays, 0.9) > 34 ? 'LOOK' : 'ok', `a press reaches the next picture in ${q(delays, 0.5).toFixed(0)} ms, ${q(delays, 0.9).toFixed(0)} at worst usually`);
  if (!ac.length && !media) say('LOOK', 'silent: no sound was ever started'); else if (ac.length && !ac.includes('running')) say('FAIL', 'sound exists but never starts after a press');
  for (let i = 0; i < 3; i++) { await monkey(g, seconds * 150, false); await keep(g, `${3 + i}-play`); }
  const m1 = await heap(); if (m1 - m0 > 8 && m1 > m0 * 1.3) say('LOOK', `memory grew from ${m0.toFixed(0)} to ${m1.toFixed(0)} MB while playing`); else say('ok', `memory steady at ${m1.toFixed(0)} MB`);
  const hook = await g.page.evaluate(() => Object.keys(window.__game ?? {})), has = (n) => hook.includes(n), call = (n, ...a) => g.page.evaluate((n, a) => window.__game[n](...a), n, a);
  if (has('ticks') && has('phase')) { if (await g.phase() !== 'play' && has('start')) { await call('start', 5); await wait(500); } const hide = (v) => g.page.evaluate((v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (v ? 'hidden' : 'visible') }); document.dispatchEvent(new Event('visibilitychange')); }, v); await hide(true); await wait(120); const a = await call('ticks'); await wait(500); const b = await call('ticks'); say(b > a + 2 ? 'FAIL' : 'ok', b > a + 2 ? 'keeps playing when the player switches away' : 'pauses when the player switches away'); await hide(false); await wait(200); await keep(g, '6-paused'); }
  for (const [w, h] of [[900, 620], [1920, 800]]) { await g.page.setViewport({ width: w, height: h }); await wait(450); const o = await g.page.evaluate(() => ({ x: document.documentElement.scrollWidth - innerWidth, c: [...document.querySelectorAll('canvas')].map((c) => c.getBoundingClientRect()).filter((r) => r.width > 200).map((r) => Math.abs(r.right) > innerWidth + 2) })); if (o.x > 1 || o.c.some(Boolean)) say('FAIL', `doesn't fit a ${w}x${h} window`); }
  await g.page.setViewport({ width: 1440, height: 900 });
  if (has('start') && has('step') && has('hash')) { const run = () => g.page.evaluate(() => { const p = window.__game; p.start(7); p.step(1800); return JSON.stringify(p.hash()); }); const a = await run(), b = await run(); say(a === b ? 'ok' : 'FAIL', a === b ? 'the same seed plays the same twice' : 'the same seed ends differently, so bugs can\'t be repeated'); }
  if (has('end') && has('phase')) { await call('start', 3); await wait(300); await call('end'); await wait(600); await keep(g, '7-ending'); const t1 = Date.now(); let ok = false; while (!ok && Date.now() - t1 < 9000) { ok = !!(await begin(g, false)); } const s = (Date.now() - t1) / 1000; say(!ok ? 'FAIL' : s > 3 ? 'LOOK' : 'ok', ok ? `playing again takes ${s.toFixed(1)} s after the end` : "can't play again after the end"); }
  const k = await open({ width: 1440, height: 900 }); await wait(1200); if (await k.phase()) { for (const key of ['Enter', 'Space']) if (await k.phase() !== 'play') { await k.page.keyboard.press(key); await wait(500); } if (await k.phase() !== 'play') { await k.page.keyboard.press('Tab'); await k.page.keyboard.press('Enter'); await wait(500); } say(await k.phase() === 'play' ? 'ok' : 'LOOK', await k.phase() === 'play' ? 'starts with the keyboard alone' : "doesn't start with the keyboard alone"); } await k.page.close();
  for (const e of g.errors) say('FAIL', e); await g.page.close(); }

console.log('Phone 390x844, touch');
{ const g = await open({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await wait(2200); await keep(g, 'p1-opening'); let how = await begin(g, true); if (!how) { await g.page.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await wait(900); how = await begin(g, true); if (how) say('LOOK', 'starts only when the phone is sideways: does the upright screen say so?'); } how ? say('ok', `starts ${how}`) : say('FAIL', "couldn't start by touch");
  await monkey(g, 3500, true); await keep(g, 'p2-play'); const o = await g.page.evaluate(() => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.top < innerHeight && e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false; }; return { w: innerWidth, x: document.documentElement.scrollWidth - innerWidth, y: document.documentElement.scrollHeight - innerHeight, small: [...document.querySelectorAll('body *')].filter((e) => vis(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).length, tiny: [...document.querySelectorAll('button, a[href]')].filter((e) => vis(e) && Math.min(e.getBoundingClientRect().width, e.getBoundingClientRect().height) < 40).map((e) => (e.innerText || e.ariaLabel || '?').trim().slice(0, 20)) }; });
  if (o.w > g.page.viewport().width + 2) say('FAIL', `the phone shows it ${o.w} px wide and tiny: add <meta name="viewport" content="width=device-width">`); else if (o.x > 1 || o.y > 1) say('FAIL', 'the page scrolls under the finger'); if (o.small) say('LOOK', `${o.small} texts smaller than 12 px`); if (o.tiny.length) say('LOOK', `hard to hit with a finger: ${o.tiny.join(', ')}`);
  await g.page.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await wait(700); await keep(g, 'p3-sideways'); for (const e of g.errors) say('FAIL', e); await g.page.close(); }

for (const [name, wide] of [['sheet', true], ['sheet-phone', false]]) { const l = shots.filter((s) => s.wide === wide && (wide ? !s.name.startsWith('p3') : true)); if (!l.length) continue; const w = wide ? 620 : 250; await probe.setViewport({ width: w * 2 + 230, height: 800 }); await probe.setContent(`<body style="margin:16px;background:#777;font:13px system-ui;color:#fff">${l.map((s) => `<div style="display:flex;gap:12px;align-items:flex-start;margin-bottom:12px"><img src="${s.src}" width="${w}"><img src="${s.src}" width="${w}" style="filter:grayscale(1)"><div><img src="${s.src}" width="${wide ? 150 : 70}"><p>${s.name}</p></div></div>`).join('')}`); await wait(300); writeFileSync(join(out, `${name}.png`), await probe.screenshot({ fullPage: true })); }
clearTimeout(stop); await browser.close(); console.log(`${fails} FAIL, ${looks} LOOK. Pictures: ${out}/sheet.png (normal, gray, tiny) and sheet-phone.png`); process.exit(fails ? 1 : 0);
// What the hook means: phase() 'title' | 'play' | 'over'. start(seed) begins a fresh game. step(n) runs n rule ticks at once.
// hash() returns the numbers that describe the state. ticks() counts rule ticks. end() finishes the game so the ending can be tested.
