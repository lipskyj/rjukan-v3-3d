// round 19: the watch mode on the team link (?demo). From a fresh start: "to the end of the part" for the opening, one "this step" on the square,
// then "to the end of the part" for part 1, until part 2 starts. Logs the steps, checks the pointer shows, fails on a page error or a stall.
// node tools/watch-check.mjs   (URL0=... for a deployed copy)
import { chromium } from 'playwright';
import fs from 'node:fs';
const URL0 = (process.env.URL0 || 'http://127.0.0.1:5287/') + '?demo&muted';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const pg = await b.newPage({ viewport: { width: 1366, height: 768 } });
const errs = []; pg.on('pageerror', e => errs.push('PAGE ' + e.message)); pg.on('console', m => /\[watch\]/.test(m.text()) && log(m.text())); pg.on('response', r => r.status() >= 400 && errs.push('HTTP ' + r.status() + ' ' + r.url()));
const T0 = Date.now(); const log = (...a) => console.log(`[${((Date.now() - T0) / 1000).toFixed(0)}s]`, ...a);
fs.mkdirSync('raw/watch', { recursive: true }); let n = 0; const shot = async k => pg.screenshot({ path: `raw/watch/${String(++n).padStart(2, '0')}-${k}.jpg`, type: 'jpeg', quality: 60, scale: 'css' });
const beat = () => pg.evaluate(() => document.body.dataset.beat || '');
const lights = () => pg.evaluate(() => ['candle', 'bulbs', 'cat', 'car', 'sign', 'moon', 'plankton'].filter(k => __g.st.done[k]).join(','));
async function press(id, until, ms) { await pg.locator(`#${id}:not([disabled])`).waitFor({ timeout: 30000 }); await pg.click('#' + id); log('pressed', id);
  let last = '', lastT = Date.now(), seenPtr = false;
  for (const t0 = Date.now(); Date.now() - t0 < ms;) { await pg.waitForTimeout(3000); const s = `${await beat()} | ${await lights()}`; seenPtr ||= await pg.evaluate(() => !!document.querySelector('.wPtr.on'));
    if (s !== last) { log(s); last = s; lastT = Date.now(); await shot(s.split(' ')[0]); }
    if (await until()) return seenPtr; if (Date.now() - lastT > (+process.env.STALL || 150000)) throw new Error('stalled at ' + s); }
  throw new Error('time out at ' + last); }
try {
  await pg.goto(URL0);
  await pg.waitForFunction(() => document.body.dataset.beat === 'p0.film', null, { timeout: 120000 }); log('film beat', JSON.stringify(await pg.evaluate(() => ({ ready: document.body.classList.contains('ready3d'), boot: window.W3BOOT?.p }))));
  await pg.locator('#watchBar:not([hidden])').waitFor({ timeout: 10000 }); log('watch bar shown on ?demo');
  await pg.waitForFunction(() => document.body.classList.contains('ready3d'), null, { timeout: 180000 }); log('3D ready', JSON.stringify(await pg.evaluate(() => window.W3BOOT?.log)));
  let ptr = await press('wPart', async () => (await beat()).startsWith('p1.'), 120000);
  ptr = (await press('wStep', async () => (await beat()) !== 'p1.roam', 90000)) || ptr;
  ptr = (await press('wPart', async () => (await beat()).startsWith('p2.'), 1200000)) || ptr;
  log('reached', await beat(), 'pointer seen', ptr); if (!ptr) errs.push('the pointer never showed');
} catch (e) { errs.push('STUCK ' + e.message.split('\n')[0]); log(JSON.stringify(await pg.evaluate(() => ({ beat: document.body.dataset.beat, pops: [...document.querySelectorAll('.pop,.full')].map(p => p.innerText.slice(0, 100)), sc: __g.SC?.def.id, held: __g.held, s: __g.SC?.s && Object.keys(__g.SC.s) })).catch(() => 'no page'))); await shot('stuck'); }
console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'WATCH PASS, no page errors'); await b.close(); process.exit(errs.length ? 1 : 0);
