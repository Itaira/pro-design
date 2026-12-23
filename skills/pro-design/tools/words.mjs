// Words test: prints a page's text in reading order, without the design, and flags the habits that make copy sound generated.
// usage: node words.mjs <url> [--read]   (--read prints the text only; use it on a competitor to learn how the field really talks)
// It can't tell good writing from bad. It finds patterns; a person still reads the text out loud.
import { createRequire } from 'node:module';
const mod = createRequire(import.meta.url)('puppeteer-core');
const args = process.argv.slice(2), read = args.includes('--read'), url = args.find((a) => /^https?:\/\//.test(a));
if (!url) { console.error('usage: node words.mjs <http(s) url> [--read]'); process.exit(2); }
const browser = await (mod.default ?? mod).launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, protocolTimeout: 20000 });
const stop = setTimeout(() => { console.error('FAIL gave up after 45s'); browser.process()?.kill('SIGKILL'); process.exit(1); }, 45000);
let blocks = [];
try {
  const page = await browser.newPage(); await page.setViewport({ width: 1440, height: 900 });
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 }); await new Promise((r) => setTimeout(r, 2500));
  // One entry per visible block of text, with what it is and which list it sits in.
  blocks = await page.evaluate(() => {
    const out = new Map(), parents = new Map(), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      const e = n.parentElement; if (!n.data.trim()) { for (let b = e; b; b = b.parentElement) if (out.has(b)) { out.get(b).text += ' '; break; } continue; }
      if (e.closest('script,style,noscript,svg,[aria-hidden=true],option') || !e.checkVisibility({ visibilityProperty: true })) continue;
      let b = e; while (b !== document.body && /^(inline|contents)/.test(getComputedStyle(b).display) && !b.matches('a,button')) b = b.parentElement;
      const kind = e.closest('h1,h2,h3,h4,button,a,label,legend,li,p'), item = e.closest('li,article,dd,[role=listitem]');
      if (item && !parents.has(item.parentElement)) parents.set(item.parentElement, parents.size);
      if (!out.has(b)) out.set(b, { kind: kind ? kind.tagName.toLowerCase() : 'text', list: item ? parents.get(item.parentElement) : -1, text: '' });
      out.get(b).text += n.data;
    }
    return [...out.values()].map((b) => ({ ...b, text: b.text.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim() })).filter((b) => /\p{L}/u.test(b.text));
  });
} catch (e) { console.log(`FAIL ${e.message.split('\n')[0]}`); process.exitCode = 1; }
clearTimeout(stop);
await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 4000)).then(() => browser.process()?.kill('SIGKILL'))]).catch(() => {});
if (process.exitCode) process.exit(1);
if (!blocks.length) { console.log('FAIL no text found'); process.exit(1); }
const seen = new Set(); blocks = blocks.filter((b) => { const k = b.kind + b.text; if (seen.has(k)) return false; seen.add(k); return true; });
for (const b of blocks.slice(0, 160)) console.log(`[${b.kind}] ${b.text.slice(0, 400)}`);
if (read) process.exit(0);

let fails = 0; const show = (l) => l.slice(0, 5).map((t) => `\n       "${t.slice(0, 110)}"`).join('');
const fail = (m, l = []) => { fails++; console.log(`  FAIL ${m}${show(l)}`); }, look = (m, l = []) => console.log(`  LOOK ${m}${show(l)}`);
const all = blocks.map((b) => b.text), text = all.join('\n'), he = (text.match(/[א-ת]/g) || []).length > 80;
const split = (t) => t.replace(/\[[^\]]*\]/g, '').split(/(?<=[.!?…])\s+/).map((s) => s.trim()).filter((s) => /\p{L}/u.test(s)), size = (s) => (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’׳״"־:.,-]*/gu) || []).length;
// Hebrew packs "and to the house" into one word, so its short sentence is shorter.
const tiny = he ? 4 : 5;
console.log('');

const prose = blocks.filter((b) => !/^(h\d|a|button|label|legend)$/.test(b.kind)).map((b) => ({ ...b, s: split(b.text) })).filter((b) => /[.!?…]$/.test(b.text.replace(/\s*\[[^\]]*\]$/, '')) && b.s.length);
const lines = prose.flatMap((b) => b.s), short = lines.filter((s) => size(s) <= tiny);
if (lines.length >= 6 && short.length / lines.length > 0.34) fail(`choppy: ${short.length} of ${lines.length} sentences have ${tiny} words or fewer. Join them with the word that links them`, short);

const frames = he
  ? [/לא רק[^.!?\n]{2,60}(אלא|גם)/, /זה לא [^.!?\n]{2,50}[,.] ?(זה|אלא)/, /(^|[\s,])לא [^.,!?\n]{2,40},? אלא /, /, לא (ל|ב|ה|מ|כ|את |על |עם )[א-ת]/, /(^|[.!?] )(אין|בלי) [^.!?\n]{2,30}\. ?(יש|רק|פשוט|בלי) /]
  : [/\bnot (just|only|merely|about)\b/i, /\b(is|are|was|it)(n['’]t| not|['’]s not)\b[^.!?\n]{2,60}[,.;] ?(it|they|this|that)['’]?(s|re| is| are)\b/i, /, not (a|an|the|by|your|our|just|from|for|with|to|in|on)\b/i, /(^|[.!?] )No [^.!?\n]{2,40}\. ?(No|Just|Only|One) /];
const framed = [...new Set(all.filter((t) => frames.some((r) => r.test(t))))];
if (framed.length > 1) fail(`"not this, but that" used ${framed.length} times. Say what it is`, framed); else if (framed.length) look('"not this, but that". Keep it only if visitors really expect the other thing', framed);

for (const id of new Set(prose.map((b) => b.list).filter((i) => i >= 0))) {
  const items = prose.filter((b) => b.list === id), quips = items.filter((b) => b.s.length > 1 && size(b.s.at(-1)) <= tiny + 1);
  if (items.length >= 3 && quips.length >= items.length / 2) fail(`${quips.length} of ${items.length} list items end on a short quip`, quips.map((b) => b.text));
}

const stock = he
  ? /בעולם של היום|בעידן (הדיגיטלי|של)|חשוב לציין|ראוי לציין|במידה ו|על מנת|היות ו|הננו|אי לכך|יתרה מ[זכ]את|בסופו של יום|משנה משחק|כללי המשחק|פורצ?[ית]?[ם]? דרך|חסר תקדים|ברמה הבאה|לשדרג את (ה)?חווי|חווי[יה]ת? (ייחודית|חדשה|בלתי נשכחת)|פתרונות (מתקדמים|חכמים|מקיפים)|גלו את (העולם|הקסם|הסוד)|ללא מאמץ|נעים להכיר|מתחילים כאן|כל מה שצריך\.|באופן (משמעותי|אישי|מיידי)/g
  : /\b(unlock|elevate|seamless(ly)?|effortless(ly)?|empower(ing)?|transform your|reimagin(e|ed)|game.chang(er|ing)|cutting.edge|next.level|supercharge|delve|tapestry|testament to|crafted with (care|love)|curated|get started|learn more|in today['’]s|at the end of the day|let that sink in|here['’]s the thing|that['’]s it\.|the rest is)\b/gi;
const worn = [...new Set((text.match(stock) || []).map((s) => s.toLowerCase()))]; if (worn.length) fail('stock phrases', worn);
const dashes = (text.match(/ — |—/g) || []).length; if (dashes > 2) look(`${dashes} long dashes. A comma or a new sentence usually does it`);

if (he) {
  const glued = text.match(/(^|[\s(])[בלמהכוש]{1,2}\d[\d:.]*/gm); if (glued) fail('a prefix glued to a number needs a hyphen (ב-3:00)', [...new Set(glued.map((s) => s.trim()))]);
  const slash = text.match(/[א-ת]+\/(י|ה|ת|ות|ים|ית)(?![א-ת])/g); if (slash) fail('slash forms. Write to everyone in the plural, or use the infinitive', [...new Set(slash)]);
  const one = text.match(/(^|[\s"])(לחצי|הזמיני|השאירי|צור קשר|צרי|בחרי|הירשם|הירשמי|הצטרף|הצטרפי|שלך|אותך)(?=[\s.,!?"]|$)/gm), many = text.match(/(^|[\s"])(לחצו|הזמינו|השאירו|צרו|בחרו|הירשמו|גלו|קראו|שלחו|הצטרפו|שלכם|אתכם|לכם)(?=[\s.,!?"]|$)/gm);
  if (one && many) look('speaks to one person in some places and to many in others', [...new Set([...one.slice(0, 3), ...many.slice(0, 3)].map((s) => s.trim()))]);
}
console.log(`words FAILs to fix: ${fails}`);
process.exit(fails ? 1 : 0);
