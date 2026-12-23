// Launch check for a finished client site: broken pages and links, leftovers, accessibility, search basics, data sharing, legal links, speed.
// usage: node launch.mjs <url> [--need "<link text>"]...   (about a minute; up to 25 pages of the same site)
// STOP = can't go live. FIX = costs visitors. LOOK = your call. It never sends a form and never judges the design.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const need = createRequire(import.meta.url), mod = need('puppeteer-core');
const args = process.argv.slice(2), start = args.find((a) => /^https?:\/\//.test(a)), wants = args.flatMap((a, i) => (args[i - 1] === '--need' ? [a] : []));
if (!start) { console.error('usage: node launch.mjs <http(s) url> [--need "<link text>"]...'); process.exit(2); }
let axe = ''; try { axe = readFileSync(need.resolve('axe-core/axe.min.js'), 'utf8'); } catch {}
const root = new URL(start), local = /^(localhost|127\.0\.0\.1|\[::1\]|.+\.(localhost|test))$/.test(root.hostname), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await (mod.default ?? mod).launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, protocolTimeout: 30000 });
const giveUp = setTimeout(() => { console.error('STOP the check gave up after 150s; results are incomplete'); browser.process()?.kill('SIGKILL'); process.exit(1); }, 150000);
const found = { STOP: new Map(), FIX: new Map(), LOOK: new Map() };
const say = (level, what, where) => { const m = found[level]; if (!m.has(what)) m.set(what, new Set()); if (where) m.get(what).add(where); };
const clean = (u) => { const x = new URL(u, start); x.hash = ''; return x.href.replace(/\/index\.html$/, '/'); }, short = (u) => { const x = new URL(u); return x.pathname + x.search; };
const get = async (u, method = 'GET') => { try { const r = await fetch(u, { method, redirect: 'follow', signal: AbortSignal.timeout(9000), headers: { 'user-agent': 'Mozilla/5.0 launch-check' } }); return { status: r.status, type: r.headers.get('content-type') || '', text: method === 'GET' ? await r.text() : '' }; } catch { return { status: 0, type: '', text: '' }; } };
const pages = new Map(), queue = [clean(start)], seen = new Set(queue), outside = new Map(), others = new Set(), files = new Map();
const LEFT = /\[(CLIENT|לקוח|TODO|PLACEHOLDER)[^\]]*\]|lorem ipsum|example@|name@domain/gi;

async function visit(url) {
  const box = await browser.createBrowserContext(), page = await box.newPage(), at = short(url), hosts = new Set();
  try {
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    page.on('pageerror', (e) => say('STOP', `script error: ${e.message.split('\n')[0].slice(0, 110)}`, at));
    page.on('response', (r) => { try { const u = new URL(r.url()); if (/^http/.test(u.protocol) && u.hostname !== root.hostname) hosts.add(u.hostname); else if (r.status() >= 400 && !/favicon/.test(u.pathname) && r.url() !== url) say('STOP', `missing file ${u.pathname}`, at); } catch {} });
    const res = await page.goto(url, { waitUntil: 'load', timeout: 20000 }); await wait(1200);
    if (!res || res.status() >= 400) { say('STOP', `page answers ${res ? res.status() : 'nothing'}`, at); return; }
    const d = await page.evaluate(() => {
      const m = (s) => document.querySelector(s)?.content?.trim() || '', text = document.body.innerText;
      return { title: document.title.trim(), desc: m('meta[name=description]'), og: m('meta[property="og:image"]'), lang: document.documentElement.lang, dir: getComputedStyle(document.documentElement).direction, view: m('meta[name=viewport]'), robots: m('meta[name=robots]'), canon: document.querySelector('link[rel=canonical]')?.href || '', icon: !!document.querySelector('link[rel~=icon]'), data: !!document.querySelector('script[type="application/ld+json"]'), h1: document.querySelectorAll('h1').length, text, hebrew: (text.match(/[א-ת]/g) || []).length > text.length * 0.3,
        links: [...document.querySelectorAll('a[href]')].map((a) => ({ href: a.href, raw: a.getAttribute('href'), text: (a.innerText || a.getAttribute('aria-label') || '').trim() })), nowhere: [...document.forms].filter((f) => /^#?$/.test(f.getAttribute('action') ?? '#')).length, forms: document.forms.length, heavy: [...document.images].filter((i) => i.naturalWidth > 2600).map((i) => i.currentSrc.split('/').pop().slice(0, 40)) };
    });
    pages.set(url, d);
    [...new Set(d.text.match(LEFT) || [])].forEach((t) => say('STOP', `leftover text ${t.slice(0, 90)}`, at));
    if (!d.title) say('FIX', 'no page title', at); if (!d.desc) say('FIX', 'no description for search results', at); if (!d.view) say('STOP', 'no viewport tag, so phones show a tiny page', at);
    if (!d.lang) say('FIX', 'no language set on <html>', at); if (d.hebrew && d.dir !== 'rtl') say('STOP', 'Hebrew page is not set right to left', at);
    if (d.h1 !== 1) say('LOOK', `${d.h1} main headings (h1); search engines and screen readers expect one`, at);
    if (/noindex/i.test(d.robots)) say('LOOK', 'hidden from search engines (noindex). Right for a preview, wrong at launch', at);
    if (d.nowhere) say('LOOK', 'a form has no address in its HTML. Send it for real and find the message', at);
    d.heavy.forEach((n) => say('FIX', `image much larger than any screen needs: ${n}`, at));
    for (const l of d.links) {
      if (/^(#|javascript:)?$/.test(l.raw.trim()) || /^javascript:/i.test(l.raw)) { say('STOP', `link "${l.text.slice(0, 40)}" goes nowhere`, at); continue; }
      if (!/^http/.test(l.href)) continue; const u = clean(l.href), x = new URL(u);
      if (x.origin !== root.origin) { if (!outside.has(u)) outside.set(u, at); } else if (/\.(pdf|zip|jpe?g|png|webp|svg|mp4|ics|vcf)$/i.test(x.pathname)) files.set(u, at);
      else if (!seen.has(u)) { seen.add(u); if (seen.size <= 25) queue.push(u); else say('LOOK', 'more than 25 pages; the rest were not checked'); }
      const id = new URL(l.href).hash.slice(1); if (id && u === url && !(await page.evaluate((i) => !!(document.getElementById(i) || document.getElementsByName(i)[0]), decodeURIComponent(id)))) say('STOP', `link "${l.text.slice(0, 40)}" points to a part that doesn't exist`, at);
    }
    // Before anyone agrees to anything: what is stored, and who else hears about the visit.
    const cookies = await box.cookies(); if (cookies.length) say('LOOK', `cookies before consent: ${cookies.map((c) => c.name).slice(0, 5).join(', ')}`, at);
    hosts.forEach((h) => others.add(h));
    if (axe) for (const [w, h] of [[390, 844], [1440, 900]]) {
      await page.setViewport({ width: w, height: h, isMobile: w < 700, hasTouch: w < 700 }); await wait(500); await page.evaluate(axe);
      const bad = await page.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'], runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map((v) => ({ id: v.id, help: v.help, impact: v.impact, node: v.nodes[0]?.target.join(' ').slice(0, 60), n: v.nodes.length })));
      for (const v of bad) say(/critical|serious/.test(v.impact) ? 'STOP' : 'FIX', `accessibility: ${v.help} (${v.node}${v.n > 1 ? `, ${v.n} places` : ''})`, at);
    }
    await page.setViewport({ width: 320, height: 640, isMobile: false }); await wait(300);
    const over = await page.evaluate(() => { scrollTo(200, 0); const x = scrollX; scrollTo(0, 0); return x; }); if (over > 1) say('FIX', 'scrolls sideways at 320px', at);
  } catch (e) { say('STOP', `could not be checked: ${e.message.split('\n')[0].slice(0, 100)}`, at); } finally { await box.close().catch(() => {}); }
}
// A mid-range phone on a slow connection, alone so nothing else affects the numbers.
async function speed() {
  const box = await browser.createBrowserContext(), page = await box.newPage(), c = await page.createCDPSession(); let bytes = 0;
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await c.send('Network.enable'); c.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; });
  await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 90000 }); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.evaluateOnNewDocument(() => { window.__l = 0; window.__s = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__l = e.startTime; })).observe({ type: 'largest-contentful-paint', buffered: true }); new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__s += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
  try {
    await page.goto(start, { waitUntil: 'load', timeout: 30000 }); await wait(2500); const [l, s] = await page.evaluate(() => [window.__l / 1000, window.__s]);
    console.log(`speed on a slow phone: main content ${l.toFixed(1)}s | layout shift ${s.toFixed(3)} | ${(bytes / 1e6).toFixed(1)} MB${local ? ' | measured locally, so measure again once it is online' : ''}`);
    if (l > 4) say('FIX', `main content takes ${l.toFixed(1)}s on a slow phone. Show text and a still first, then load the scene`); else if (l > 2.5) say('LOOK', `main content takes ${l.toFixed(1)}s on a slow phone; 2.5s is the usual goal`); if (s > 0.1) say('FIX', `the page jumps while loading (${s.toFixed(2)})`);
  } catch (e) { say('LOOK', `speed not measured: ${e.message.split('\n')[0]}`); } finally { await box.close().catch(() => {}); }
}

try {
  await speed();
  const busy = new Set();
  while (queue.length || busy.size) { while (queue.length && busy.size < 3) { const p = visit(queue.shift()).finally(() => busy.delete(p)); busy.add(p); } await Promise.race(busy); }
  const home = pages.get(clean(start)), titles = new Map();
  for (const [u, d] of pages) { if (d.title) titles.set(d.title, [...(titles.get(d.title) || []), short(u)]); }
  for (const [t, u] of titles) if (u.length > 1) say('FIX', `same title "${t.slice(0, 50)}" on ${u.length} pages`, u.join(' '));
  if (home) {
    if (!home.og) say('FIX', 'no picture for shared links (og:image)'); else if ((await get(home.og, 'HEAD')).status >= 400) say('FIX', 'the picture for shared links is missing (og:image)');
    if (!home.icon) say('FIX', 'no icon for the browser tab'); if (!home.canon) say('LOOK', 'no canonical address'); if (!home.data) say('LOOK', 'no structured data, so search engines have to guess the name, address and opening hours');
    for (const w of wants) {
      const link = home.links.find((l) => l.text.toLowerCase().includes(w.toLowerCase())); if (!link) { say('STOP', `no "${w}" link on the home page`); continue; }
      const p = pages.get(clean(link.href)); if (!/^(mailto|tel):/.test(link.href) && !p && new URL(link.href).origin === root.origin) say('STOP', `"${w}" leads to a page that doesn't open`); else if (p && clean(link.href) !== clean(start) && p.text.length < 250) say('STOP', `"${w}" page is almost empty`);
    }
    if (!wants.length) say('LOOK', 'legal links not checked. Pass each one with --need "<link text>"');
  }
  if (others.size) say('LOOK', `other companies contacted before consent: ${[...others].join(', ')}. Host it yourself, load it on click, or ask first where the law requires it`);
  const [bots, map, lost] = await Promise.all([get(new URL('/robots.txt', root)), get(new URL('/sitemap.xml', root)), get(new URL('/no-such-page-4471', root))]);
  if (bots.status !== 200) say('LOOK', 'no robots.txt'); else if (/^\s*Disallow:\s*\/\s*$/im.test(bots.text)) say('LOOK', 'robots.txt blocks the whole site'); if (map.status !== 200 && pages.size > 1) say('FIX', 'no sitemap.xml');
  if (lost.status === 200) say('FIX', 'a wrong address answers as if it were a real page; it should answer 404'); else if (!/<a[\s>]/i.test(lost.text)) say('FIX', 'the 404 page has no link back');
  await Promise.all([...[...files].map(async ([u, at]) => { if ((await get(u, 'HEAD')).status !== 200) say('STOP', `missing file ${short(u)}`, at); }), ...[...outside].slice(0, 40).map(async ([u, at]) => { let r = await get(u, 'HEAD'); if (r.status === 404 || r.status === 405 || !r.status) r = await get(u); if (r.status === 404 || r.status === 410) say('STOP', `dead link ${u.slice(0, 80)}`, at); else if (!r.status) say('LOOK', `could not reach ${u.slice(0, 80)}`, at); })]);
  if (!local && root.protocol !== 'https:') say('STOP', 'not on https'); if (!axe) say('STOP', 'accessibility not checked: run "npm ci" in the tools folder');
} catch (e) { say('STOP', `the check itself failed: ${e.message.split('\n')[0]}`); }
clearTimeout(giveUp);
await Promise.race([browser.close(), wait(4000).then(() => browser.process()?.kill('SIGKILL'))]).catch(() => {});
console.log(`pages checked: ${pages.size}`);
for (const k of ['STOP', 'FIX', 'LOOK']) for (const [what, where] of found[k]) { const w = [...where]; console.log(`  ${k} ${what}${w.length ? `  [${w.slice(0, 4).join(' ')}${w.length > 4 ? ` +${w.length - 4}` : ''}]` : ''}`); }
console.log(`launch: ${found.STOP.size} STOP, ${found.FIX.size} FIX, ${found.LOOK.size} LOOK`);
process.exit(found.STOP.size ? 1 : 0);
