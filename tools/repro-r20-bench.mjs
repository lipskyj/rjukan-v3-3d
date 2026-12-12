// round 20: Jonatan "KIDS EXPERIMENT NOT RUNNING" + "NO TABLE, NO INDICATIONS". Opens the festival bench as a player arrives there, screenshots the
// first view (half scale), lists what guides the player, then plays it the way a person does: tap a kid, answer the guess, tap the TABLE itself
// (the wooden top, not the hot ring), then the candle, then measure. node tools/repro-r20-bench.mjs [tag]   (URL0=... for a served copy)
import { chromium } from 'playwright'; import fs from 'node:fs';
const BASE = process.env.URL0 || 'http://127.0.0.1:5320/', TAG = process.argv[2] || 'x', OUT = 'raw/repro-r20'; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push('PAGE ' + e.message));
const T0 = Date.now(), log = (...a) => console.log(`[${((Date.now() - T0) / 1000).toFixed(0)}s]`, ...a);
const shot = async n => { await pg.waitForTimeout(400); await pg.screenshot({ path: `${OUT}/${TAG}-${n}.jpg`, type: 'jpeg', quality: 70, scale: 'css', clip: undefined }); };
const look = () => pg.evaluate(() => { const B = W3.rooms.bench, sc = B.scene || W3.world.scene; let table = null; (B.root || sc)?.traverse?.(o => { if (/table/i.test(o.name || '') && !table) table = { name: o.name, vis: o.visible }; });
  const vis = el => el && !el.hidden && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;
  return { beat: document.body.dataset.beat, task: document.querySelector('.task3d')?.textContent || '', thor: !document.querySelector('.thor')?.hidden ? document.querySelector('.thor .bub')?.textContent || '' : '(hidden)', shelf: vis(document.querySelector('.kids3')), hots: [...document.querySelectorAll('.hot')].filter(vis).map(h => h.dataset.id), table, benchReady: !!B.readyDone, on: __g.SC?.s?.on, sel: __g.SC?.s?.sel, held: __g.held }; });
const scr = async expr => pg.evaluate(e => { const p = (0, eval)(e); const q = p.clone().project(W3.world.camera), c = document.getElementById('gl').getBoundingClientRect(); return [c.left + (q.x * .5 + .5) * c.width, c.top + (-q.y * .5 + .5) * c.height]; }, expr);
try {
  await pg.goto(BASE + '?muted#s=p3.bench', { timeout: 90000 }); await pg.waitForFunction(() => document.body.classList.contains('ready3d') && document.body.dataset.beat === 'p3.bench', null, { timeout: 180000 });
  await pg.waitForTimeout(4000); await shot('1-first'); log('FIRST VIEW', JSON.stringify(await look()));
  // a person: tap the first kid on the shelf
  await pg.locator('.kids3 .tool[data-c="clear"]').click(); await pg.waitForTimeout(900); await shot('2-kid'); log('after kid tap', JSON.stringify(await look()));
  await pg.locator('.pop .opt[data-i="0"]').first().click(); await pg.locator('#gSave').click(); await pg.waitForTimeout(900); await shot('3-guessed'); log('after guess', JSON.stringify(await look()));
  // a person taps the wooden table top, a little off the candle
  const [tx, ty] = await scr('W3.rooms.bench.candleAt.clone().add(new W3.THREE.Vector3(.35,-.02,.1))'); await pg.mouse.click(tx, ty); await pg.waitForTimeout(900); log('after table-top tap at', Math.round(tx), Math.round(ty), JSON.stringify(await look()));
  if (!(await look()).on) { const [cx, cy] = await scr('W3.rooms.bench.candleAt'); await pg.mouse.click(cx, cy); await pg.waitForTimeout(900); log('after candle tap', JSON.stringify(await look())); }
  await shot('4-placed');
  // measure on the path: take the meter, click the path
  if ((await look()).held !== 'meter') { if (await pg.locator('#tbxRow').isHidden()) { await pg.locator('#tbxBtn').click({ force: true }); await pg.waitForTimeout(700); } await pg.locator('.tool[data-k="meter"]').click({ force: true }); }
  const [px, py] = await scr('W3.rooms.bench.pathAt'); await pg.mouse.click(px, py); await pg.waitForTimeout(1500); await shot('5-measured'); log('after measure', JSON.stringify(await look()), 'pop:', await pg.evaluate(() => [...document.querySelectorAll('.pop')].map(p => p.textContent.slice(0, 60))));
} catch (e) { errs.push('STUCK ' + e.message.split('\n')[0]); log(JSON.stringify(await look().catch(() => 'no page'))); await shot('stuck').catch(() => {}); }
console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no page errors'); await b.close();
