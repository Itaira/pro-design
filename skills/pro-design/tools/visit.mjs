// Visitor test: can someone starting at the top reach each answer within one scroll or one click, and use the main action?
// usage: node visit.mjs <url> "<question>=<css selector>" [...] --do "<selector of the main action>"   (about 20 seconds)
// Clicks only same-site links and menu openers. Submits a form only on a local address.
import { createRequire } from 'node:module';
const mod = createRequire(import.meta.url)('puppeteer-core');
const args = process.argv.slice(2), url = args.shift(), at = args.indexOf('--do');
const action = at >= 0 ? args.splice(at, 2)[1] : null;
const asks = args.map((a) => { const i = a.indexOf('='); return { q: a.slice(0, i).trim(), sel: a.slice(i + 1).trim() }; });
if (!/^https?:\/\//.test(url || '') || !action || asks.some((a) => !a.q || !a.sel)) { console.error('usage: node visit.mjs <http(s) url> "<question>=<selector>" [...] --do "<selector>"'); process.exit(2); }
const local = /^(localhost|127\.0\.0\.1|\[::1\]|.+\.(localhost|test))$/.test(new URL(url).hostname);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await (mod.default ?? mod).launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, protocolTimeout: 20000 });
const stop = setTimeout(() => { console.error('FAIL gave up after 75s'); browser.process()?.kill('SIGKILL'); process.exit(1); }, 75000);
let fails = 0;

async function visit(name, width, height) {
  const out = [], fail = (m) => { fails++; out.push(`  FAIL ${m}`); }, note = (m) => out.push(`  ${m}`);
  const open = async () => {
    const page = await browser.newPage();
    await page.setViewport({ width, height, isMobile: width < 700, hasTouch: width < 700 });
    // Both sizes run at once; without this, the page in the background draws no focus mark.
    await (await page.createCDPSession()).send('Emulation.setFocusEmulationEnabled', { enabled: true });
    await page.goto(url, { waitUntil: 'load', timeout: 15000 }); await wait(700);
    return page;
  };
  const settle = async (page) => { let last = -1; for (let i = 0; i < 20; i++) { await wait(150); const y = await page.evaluate(() => scrollY).catch(() => -2); if (y === last) return; last = y; } };
  // Really on screen: inside the window, not transparent, not under something else.
  const seen = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(s)].some((e) => {
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.top >= innerHeight - 8 || r.bottom <= 8) return false;
    for (let n = e; n; n = n.parentElement) { const c = getComputedStyle(n); if (+c.opacity < 0.1 || c.visibility === 'hidden') return false; }
    const x = Math.min(innerWidth - 2, Math.max(1, r.left + Math.min(r.width / 2, 40))), y = Math.min(innerHeight - 2, Math.max(1, Math.max(r.top, 0) + Math.min(r.height / 2, 20)));
    const hit = document.elementFromPoint(x, y); return !!hit && (e.contains(hit) || hit.contains(e));
  }), sel).catch(() => false);
  // What a visitor can press on the first screen. Marks each one so it can be found again.
  const pressable = (page) => page.evaluate(() => [...document.querySelectorAll('a[href],summary,button[aria-expanded],button[aria-controls]')].map((e, i) => {
    e.dataset.visit = i; const r = e.getBoundingClientRect(), c = getComputedStyle(e);
    const on = r.width > 2 && r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0 && c.visibility !== 'hidden' && +c.opacity > 0.1;
    const link = e.tagName === 'A', ok = !link || (e.origin === location.origin && /^https?:$/.test(e.protocol) && !e.hasAttribute('download'));
    return on && ok ? { i, link, text: (e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40) } : null;
  }).filter(Boolean).slice(0, 24));
  const press = async (page, i) => { await page.evaluate((n) => document.querySelector(`[data-visit="${n}"]`)?.click(), i).catch(() => {}); await wait(250); await settle(page); };

  const first = await open();
  const far = await first.evaluate((sels) => sels.map((s) => { const t = [...document.querySelectorAll(s)].map((e) => e.getBoundingClientRect()).filter((r) => r.height > 1).map((r) => r.top / innerHeight); return t.length ? Math.min(...t) : null; }), [...asks.map((a) => a.sel), action]);
  const goals = [...asks, { q: 'main action', sel: action }].map((g, i) => ({ ...g, far: far[i], via: null }));
  const lost = () => goals.filter((g) => !(g.far !== null && g.far < 2) && !g.via);
  if (lost().length) for (const p of await pressable(first)) {
    if (!lost().length) break;
    const page = await open(); await pressable(page); await press(page, p.i);
    for (const g of lost()) if (await seen(page, g.sel)) g.via = `1 click on "${p.text}"`;
    // A menu button on a phone gets a second tap.
    if (!p.link && width < 700 && lost().length) for (const q of (await pressable(page)).filter((x) => x.link)) {
      const two = await open(); await pressable(two); await press(two, p.i); await press(two, q.i);
      for (const g of lost()) if (await seen(two, g.sel)) g.via = `menu, then "${q.text}"`;
      await two.close(); if (!lost().length) break;
    }
    await page.close();
  }
  for (const g of goals) {
    if (g.far !== null && g.far < 1) note(`ok   ${g.q}: on the first screen`);
    else if (g.far !== null && g.far < 2) note(`ok   ${g.q}: one scroll down`);
    else if (g.via) note(`ok   ${g.q}: ${g.via}`);
    else fail(`${g.q}: ${g.far === null ? 'not on this page' : `${g.far.toFixed(1)} screens down`}, and nothing on the first screen leads to it`);
  }

  const slide = await first.evaluate(() => document.querySelectorAll('input[type=range],[role=slider],[aria-roledescription=carousel],.swiper,.slick-slider,.embla,.splide').length);
  if (slide) note(`LOOK ${slide} slider(s) or carousel(s). Keep one only if visitors came to set that value or browse that set`);

  // Phone only: small text lying on other small text. A note, never a FAIL: overlap can be the design, so big type and pinned bars are skipped.
  if (width < 700) {
    const found = new Set(), scan = async (page, when = '') => (await page.evaluate(() => {
      const lines = [], hits = [], pinned = (e) => { for (let n = e; n; n = n.parentElement) if (/fixed|sticky/.test(getComputedStyle(n).position) || n.tagName === 'DIALOG') return n; return null; };
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode());) {
        const e = n.parentElement; if (!n.data.trim() || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(e.tagName) || parseFloat(getComputedStyle(e).fontSize) >= 48 || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
        const range = document.createRange(); range.selectNodeContents(n); const pin = pinned(e);
        for (const r of range.getClientRects()) if (r.width > 4 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) lines.push({ e, r, pin, t: n.data.trim().slice(0, 24) });
      }
      lines.forEach((a, i) => lines.slice(i + 1).forEach((b) => {
        if (a.pin !== b.pin || a.e.contains(b.e) || b.e.contains(a.e)) return;
        const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (x > 4 && y > 0.3 * Math.min(a.r.height, b.r.height)) hits.push(`"${a.t}" and "${b.t}"`);
      }));
      return hits;
    }).catch(() => [])).forEach((h) => found.add(`${h}${when}`));
    const deep = await first.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < Math.min(deep, 8000); y += 700) { await first.evaluate((t) => scrollTo({ top: t, behavior: 'instant' }), y); await wait(250); await scan(first); }
    if (local && await first.evaluate((s) => { const e = document.querySelector(s); return !!e && e.tagName === 'BUTTON' && !(e.form && e.type === 'submit'); }, action)) {
      const after = await open(); await after.evaluate((s) => document.querySelector(s).click(), action); await wait(900);
      await scan(after, ' (after the main action)'); await after.close();
    }
    await first.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    if (found.size) note(`LOOK text overlaps on the phone, fine only if you meant it: ${[...found].slice(0, 4).join('; ')}${found.size > 4 ? `; ${found.size - 4} more` : ''}`);
  }

  // The main action: big enough, and usable from the keyboard with a visible focus mark.
  const size = await first.evaluate((s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && [Math.round(r.width), Math.round(r.height)]; }, action);
  if (size) {
    if (width < 700 && Math.min(...size) < 44) fail(`main action is ${size.join('x')}px; a thumb needs 44`);
    let state = null;
    for (let i = 0; i < 60 && !state; i++) { await first.keyboard.press('Tab'); state = await first.evaluate((s) => { const e = document.activeElement; if (!e?.matches(s)) return null; const c = getComputedStyle(e); return (c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0) || c.boxShadow !== 'none' ? 'ring' : 'bare'; }, action); }
    if (!state) fail('main action can\'t be reached with the Tab key'); else if (state === 'bare') fail('main action shows no focus mark');
  }

  // Forms: a label you can see, errors beside the field, nothing typed is lost.
  await first.close(); const page = await open();
  const fields = await page.evaluate(() => [...document.querySelectorAll('form input,form select,form textarea')].filter((e) => !/^(hidden|submit|button|reset)$/.test(e.type) && e.getBoundingClientRect().width > 2).map((e) => ({ name: e.name || e.id || e.type, label: [...(e.labels || [])].some((l) => l.innerText.trim() && l.getBoundingClientRect().width > 2), h: Math.round(e.getBoundingClientRect().height), font: parseFloat(getComputedStyle(e).fontSize), box: /checkbox|radio/.test(e.type) })));
  for (const f of fields) {
    if (!f.label) fail(`field "${f.name}" has no visible label`);
    if (width < 700 && !f.box && f.h < 44) fail(`field "${f.name}" is ${f.h}px tall; a thumb needs 44`);
    if (width < 700 && !f.box && f.font < 16) fail(`field "${f.name}" uses ${f.font}px text, so an iPhone zooms in when it's tapped`);
  }
  if (fields.length && !local) note('form not submitted: this isn\'t a local address');
  if (fields.length && local) {
    const typed = await page.$('form input[type=text],form input:not([type]),form textarea');
    if (typed) await typed.type('Visitor test');
    const here = page.url();
    await page.evaluate(() => { const b = document.querySelector('form [type=submit],form button:not([type])'); b?.click(); }); await wait(900);
    if (page.url() !== here) fail('a half-empty form was sent anyway');
    else {
      const r = await page.evaluate(() => {
        const bad = [...document.querySelectorAll('form :is(input,select,textarea)')].filter((e) => e.getAttribute('aria-invalid') === 'true' || !e.validity.valid);
        const silent = bad.filter((e) => { const a = e.getBoundingClientRect(); return !`${e.getAttribute('aria-describedby') || ''} ${e.getAttribute('aria-errormessage') || ''}`.trim().split(/\s+/).some((id) => { const n = id && document.getElementById(id); if (!n?.innerText?.trim()) return false; const b = n.getBoundingClientRect(); return b.height > 2 && b.top - a.bottom < 60 && a.top - b.bottom < 60; }); });
        return { bad: bad.length, silent: silent.map((e) => e.name || e.id) };
      });
      if (r.silent.length) fail(`no error text beside: ${r.silent.join(', ')}`); else note(`ok   half-empty form: ${r.bad} error(s), each beside its field`);
      if (typed && !(await typed.evaluate((e) => e.value).catch(() => '')).includes('Visitor test')) fail('the form lost what was typed');
    }
  }
  await page.close();
  return `${name} ${width}x${height}\n${out.join('\n')}`;
}
try { (await Promise.all([visit('phone', 390, 844), visit('desktop', 1440, 900)])).forEach((r) => console.log(r)); }
catch (e) { fails++; console.log(`FAIL test stopped: ${e.message.split('\n')[0]}`); }
console.log(`visitor FAILs to fix: ${fails}`);
clearTimeout(stop);
await Promise.race([browser.close(), wait(4000).then(() => browser.process()?.kill('SIGKILL'))]).catch(() => {});
process.exit(fails ? 1 : 0);
