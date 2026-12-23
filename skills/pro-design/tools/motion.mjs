// Records what a page does on load and on scroll, and checks that the motion is safe.
// usage: node motion.mjs <url>   (about 20 seconds)
import { createRequire } from 'node:module';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const mod = createRequire(import.meta.url)('puppeteer-core');
const url = process.argv[2];
if (!/^https?:\/\//.test(url || '')) { console.error('usage: node motion.mjs <http(s) url>'); process.exit(2); }
const executablePath = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out = mkdtempSync('/tmp/pro-design-motion.');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await (mod.default ?? mod).launch({ executablePath, headless: true, protocolTimeout: 30000 });
const stop = setTimeout(() => { console.error('gave up after 60s'); browser.process()?.kill('SIGKILL'); process.exit(1); }, 60000);
const fails = [];

async function open({ reduced = false, script = true } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }]);
  if (!script) await page.setJavaScriptEnabled(false);
  return page;
}
async function sheet(frames, name, cols) {
  const page = await browser.newPage();
  const rows = Math.ceil(frames.length / cols);
  await page.setViewport({ width: 1680, height: Math.round(rows * (1680 / cols) * 0.625 + rows * 26) });
  await page.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},1fr);gap:4px;background:#777;font:13px system-ui;color:#fff">${frames.map((f) => `<div><div style="height:20px;padding:0 4px">${f.label}</div><img style="width:100%;display:block" src="data:image/jpeg;base64,${f.data}"></div>`).join('')}`);
  const file = join(out, name);
  writeFileSync(file, await page.screenshot({ type: 'jpeg', quality: 78 }));
  await page.close();
  return file;
}
// Text a visitor can't see: hidden by opacity, visibility or a clip on it or any parent.
const hiddenText = (page) => page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,p,li,a,button')].filter((e) => {
  if (!e.innerText?.trim() || /^skip to /i.test(e.innerText.trim()) || e.closest('[aria-hidden=true],[hidden],dialog:not([open])') || e.getBoundingClientRect().width < 2) return false;
  for (let n = e; n && n !== document.body; n = n.parentElement) {
    const s = getComputedStyle(n);
    if (+s.opacity < 0.1 || s.visibility === 'hidden' || /inset\((100%|.* 100%)/.test(s.clipPath)) return true;
  }
  return false;
}).map((e) => e.innerText.trim().slice(0, 50)));

try {
  // 1. Load: frames from the first second and a half.
  const page = await open();
  await page.evaluateOnNewDocument(() => {
    window.__cls = 0; window.__lcp = 0;
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__lcp = e.startTime; })).observe({ type: 'largest-contentful-paint', buffered: true });
  });
  const cdp = await page.createCDPSession(); const cast = [];
  cdp.on('Page.screencastFrame', (f) => { cast.push({ t: f.metadata.timestamp * 1000, data: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: 1000, maxHeight: 625 });
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await wait(3000);
  // Count from the first paint with content, which can come well after the HTML.
  const zero = await page.evaluate(() => performance.timeOrigin + (performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0));
  await cdp.send('Page.stopScreencast');
  const load = [0, 150, 300, 450, 650, 900, 1300, 2000].map((at) => {
    const f = cast.filter((c) => c.t <= zero + at + 20).pop() ?? cast.find((c) => c.t > zero) ?? cast[0];
    return f && { label: `${at}ms`, data: f.data };
  }).filter(Boolean);
  if (load.length) console.log('load sheet:  ', await sheet(load, 'load.jpg', 4));

  // 2. Scroll with a real wheel, timing every frame.
  await page.mouse.move(720, 450);
  await page.evaluate(() => { window.__f = []; let p = performance.now(); const t = (n) => { window.__f.push(n - p); p = n; window.__r = requestAnimationFrame(t); }; requestAnimationFrame(t); });
  const height = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const steps = Math.min(90, Math.ceil(height / 90));
  for (let i = 0; i < steps; i++) { await page.mouse.wheel({ deltaY: height / steps }); await wait(28); }
  await wait(500);
  const m = await page.evaluate(() => { cancelAnimationFrame(window.__r); const f = window.__f.slice(5); return { n: f.length, slow: f.filter((x) => x > 34).length, worst: Math.max(...f), cls: window.__cls, lcp: window.__lcp }; });
  const slow = (100 * m.slow) / Math.max(1, m.n);
  console.log(`scroll: ${slow.toFixed(1)}% slow frames, worst ${m.worst.toFixed(0)}ms | layout shift ${m.cls.toFixed(3)} | main content at ${(m.lcp / 1000).toFixed(2)}s`);
  if (slow > 5) fails.push(`${slow.toFixed(0)}% of frames are slow while scrolling (limit 5%)`);
  if (m.cls > 0.1) fails.push(`layout shift ${m.cls.toFixed(2)} (limit 0.1)`);
  if (m.lcp > 2500) fails.push('main content takes over 2.5s');

  // 3. Eight frames down the page.
  // A fresh page, because smooth-scroll libraries ignore a jump back to the top.
  await page.close();
  const down = await open(); const shots = [];
  await down.goto(url, { waitUntil: 'load', timeout: 15000 }); await down.mouse.move(720, 450); await wait(1500);
  for (let i = 0; i < 8; i++) {
    if (i) { await down.mouse.wheel({ deltaY: height / 7 }); await wait(1100); }
    const at = await down.evaluate(() => Math.round((100 * scrollY) / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
    shots.push({ label: `${at}% down`, data: await down.screenshot({ type: 'jpeg', quality: 70, encoding: 'base64' }) });
  }
  console.log('scroll sheet:', await sheet(shots, 'scroll.jpg', 4));
  await down.close();

  // 4. Reduced motion and no script: everything readable, nothing looping.
  const calm = await open({ reduced: true });
  await calm.goto(url, { waitUntil: 'load', timeout: 15000 }); await wait(900);
  const h1 = await hiddenText(calm);
  const loops = await calm.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity).length);
  if (h1.length) fails.push(`hidden with reduced motion: ${h1.slice(0, 4).join(' | ')}`);
  if (loops) fails.push(`${loops} endless animation(s) still run with reduced motion`);
  await calm.close();
  const bare = await open({ script: false });
  await bare.goto(url, { waitUntil: 'load', timeout: 15000 }); await wait(1500);
  const h2 = await hiddenText(bare);
  if (h2.length) fails.push(`hidden without JavaScript: ${h2.slice(0, 4).join(' | ')}`);
} catch (e) { fails.push(`check stopped: ${e.message.split('\n')[0]}`); }
fails.forEach((f) => console.log('FAIL', f));
console.log(`motion FAILs to fix: ${fails.length}`);
clearTimeout(stop);
await Promise.race([browser.close(), wait(4000).then(() => browser.process()?.kill('SIGKILL'))]).catch(() => {});
process.exit(fails.length ? 1 : 0);
