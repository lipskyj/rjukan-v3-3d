// node tools/learn-shot.mjs → raw/play/learn-chart.jpg: the "what we learned" page scrolled to its lux chart (2026-11-20, journal evidence cards).
// Seeds a played journey (readings across parts 1-4, a few cards) into localStorage, jumps to end.final, where the page opens by itself. Muted, headless.
import { chromium } from 'playwright';
const URL0 = (process.env.URL0 || 'http://127.0.0.1:5288/') + '?muted#s=end.final';
const reads = [['ליד הנר', 143, 'candle', 'p1'], ['ליד הנר (נורות כבויות)', 11, 'candle', 'p1'], ['ליד השלט', 0.3, 'sign', 'p1'], ['ליד הירח (וילון פתוח)', 0.6, 'moon', 'p1'], ['צינור ישר: בקצה', 420, 'pipe-straight', 'p2'], ['צינור מכופף: בקצה', 0.3, 'pipe-bent', 'p2'],
  ['צינור עם סדק: בסדק', 130, 'pipe-crack', 'p2'], ['שביל: קרח צלול', 26, 'cover-clear', 'p3'], ['שביל: קרח עכור', 11, 'cover-cloudy', 'p3'], ['שביל: אבן', 0.5, 'cover-stone', 'p3'], ['בכיכר, לפני המראות', 2, null, 'p4'], ['בכיכר, עם המראות', 3002, null, 'p4'], ['על ההר, בשמש', 52000, null, 'p4']]
  .map(([where, lux, item, part]) => ({ where, lux, item, part }));
const cards = { candle: { n: 1, d: 0, line: 'גילינו שהנר מאיר גם בחושך' }, 'pipe-bent': { n: 2, d: 1, line: 'גילינו שהאור לא יצא בצינור המכופף' }, 'cover-stone': { n: 3, d: 2, line: 'גילינו שהאור לא עובר דרך האבן' } };
const st = { idea: 'נשים מראות גדולות על ההר', now: 'הרעיון שלנו… השתנה.', finished: false, found: {}, done: {}, guesses: {}, results: {}, concl: {}, reads, tools: { meter: 1, torch: 1 }, stars: 20, starFor: {}, stamps: [], partsDone: { p1: 1, p2: 1, p3: 1, p4: 1 }, quiz: { res: [1, 1, 0, 1] }, drawings: {}, flags: {}, order: Object.keys(cards), cards, proofs: { p1sort: { good: true } } };
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.addInitScript(s => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('rjukan-v2-r2-1', s); sessionStorage.setItem('seeded', 1); } }, JSON.stringify(st));
await pg.goto(URL0); await pg.locator('#lnX').first().waitFor({ timeout: 60000 }); await pg.waitForTimeout(2000);
const R = await pg.evaluate(() => { const c = document.querySelector('.card.learn'); c.scrollTop = c.scrollHeight; const bars = [...c.querySelectorAll('.lnr:not(.lnax)')].map(r => ({ w: r.querySelector('.lnw').textContent, pct: Math.round(r.querySelector('.lnbar b').getBoundingClientRect().width / r.querySelector('.lnbar').getBoundingClientRect().width * 100) })); return { bars, rows: bars.length }; });
await pg.waitForTimeout(800); await pg.screenshot({ path: 'raw/play/learn-chart.jpg', type: 'jpeg', quality: 70, scale: 'css' });
console.log(JSON.stringify(R)); console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no page errors'); await b.close();
