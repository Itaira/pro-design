// Reference sites, one sheet each: four desktop frames from top to bottom of the page.
// usage: node look.mjs <url> [url...]   (up to 5, about 20 seconds for all)
import { createRequire } from 'node:module';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const mod = createRequire(import.meta.url)('puppeteer-core');
const urls = process.argv.slice(2);
if (!urls.length || urls.length > 5 || urls.some((u) => !/^https?:\/\//.test(u))) { console.error('usage: node look.mjs <http(s) url> [up to 5]'); process.exit(2); }
const executablePath = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out = mkdtempSync('/tmp/pro-design-look.');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const limit = (p, ms) => Promise.race([p, wait(ms).then(() => { throw new Error(`no result in ${ms / 1000}s`); })]);
const browser = await (mod.default ?? mod).launch({ executablePath, headless: true, protocolTimeout: 25000 });

async function sheet(url, i) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 12000 });
  if (res && res.status() >= 400) throw new Error(`HTTP ${res.status()}`);
  await wait(1500);
  // Scroll through once so sections that fade in on scroll are visible.
  await page.evaluate(async () => {
    const step = Math.max(600, document.documentElement.scrollHeight / 14);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) { window.scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 220)); }
  });
  // Hide cookie popups and their backdrops without answering them.
  const hidePopups = () => page.evaluate(() => {
    const word = /cookie|consent|privacy|gdpr|onetrust|didomi|usercentrics/i;
    let hid = false;
    const pinned = [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).position === 'fixed');
    for (const e of pinned) {
      if (e.matches('header, nav') || e.querySelector('nav')) continue;
      if (word.test(`${e.id} ${e.className} ${e.tagName}`) || word.test((e.innerText || '').slice(0, 600))) { e.style.setProperty('display', 'none', 'important'); hid = true; }
    }
    if (hid) for (const e of pinned) {
      const r = e.getBoundingClientRect();
      if (r.width >= innerWidth && r.height >= innerHeight && !(e.innerText || '').trim()) e.style.setProperty('display', 'none', 'important');
    }
  });
  const shots = [];
  for (const at of [0, 0.25, 0.55, 0.85]) {
    await page.evaluate((f) => window.scrollTo({ top: f * (document.documentElement.scrollHeight - innerHeight), behavior: 'instant' }), at);
    await wait(at ? 900 : 100);
    await hidePopups();
    shots.push(await page.screenshot({ type: 'jpeg', quality: 70, encoding: 'base64' }));
  }
  const text = await page.evaluate(() => document.body.innerText.trim().length);
  await page.setViewport({ width: 1600, height: 1010 });
  await page.goto('about:blank');
  await page.setContent(`<body style="margin:0;display:grid;grid-template-columns:1fr 1fr;gap:10px;background:#888">${shots.map((s) => `<img style="width:100%;display:block" src="data:image/jpeg;base64,${s}">`).join('')}`);
  const file = join(out, `site${i + 1}.jpg`);
  writeFileSync(file, await page.screenshot({ type: 'jpeg', quality: 75 }));
  return file + (text < 200 ? '  (little text: may be blocked or blank, check it)' : '');
}
const done = await Promise.allSettled(urls.map((u, i) => limit(sheet(u, i), 30000)));
done.forEach((r, i) => console.log(`${urls[i]} -> ${r.status === 'fulfilled' ? r.value : 'FAILED: ' + r.reason.message.split('\n')[0]}`));
await limit(browser.close(), 5000).catch(() => browser.process()?.kill('SIGKILL'));
process.exit(done.every((r) => r.status === 'fulfilled') ? 0 : 1);
