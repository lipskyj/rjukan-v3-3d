// round 19: reproduce Jonatan's stuck part 1 the way a person plays the plankton: slow mouse, the microscope first, then a tap on the
// second jar with the microscope still in hand. Starts at p1.explore with the other six lights already done.
// node tools/repro-r19.mjs   (dev server on 5287; URL0=... for a deployed copy)
import { chromium } from 'playwright';
const URL0 = (process.env.URL0 || 'http://127.0.0.1:5287/') + '?muted#s=p1.explore';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1366, height: 768 } });
const errs = []; pg.on('pageerror', e => errs.push('PAGE ' + e.message));
const T0 = Date.now(); const log = (...a) => console.log(`[${((Date.now() - T0) / 1000).toFixed(0)}s]`, ...a);
const arrived = async () => { await pg.waitForFunction(() => W3.cam.mode === 'look' && !gsap.isTweening(W3.cam.pos) && getComputedStyle(document.querySelector('.fade3d')).opacity < .05, null, { timeout: 20000 }); await pg.waitForTimeout(700); };
const center = async sel => { const r = await pg.locator(sel).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
const slowClick = async sel => { await pg.locator(sel).first().waitFor({ timeout: 15000 }); const [x, y] = await center(sel); await pg.mouse.move(x, y, { steps: 25 }); await pg.waitForTimeout(300); const [x2, y2] = await center(sel); await pg.mouse.move(x2, y2, { steps: 5 }); await pg.mouse.click(x2, y2); await pg.waitForTimeout(600); };
const hot = id => slowClick(`.hot[data-id="${id}"]:not([hidden])`);
const tool = async k => { if (await pg.evaluate(k => __g.held === k, k)) return; if (await pg.locator('#tbxRow').isHidden()) { await slowClick('#tbxBtn'); await pg.waitForTimeout(700); } await slowClick(`.tool[data-k="${k}"]`); };
const state = () => pg.evaluate(() => ({ held: __g.held, s: Object.fromEntries(Object.entries(__g.SC?.s || {}).filter(([k]) => ['shaken', 'microed', 'compared', 'close'].includes(k))), done: __g.st.done.plankton || 0, chip: document.querySelector('.task3d')?.textContent || '', full: !!document.querySelector('.full') }));
try {
  await pg.goto(URL0); await pg.waitForFunction(() => document.body.classList.contains('ready3d'), null, { timeout: 120000 }); log('3D ready');
  await pg.waitForFunction(() => document.body.dataset.beat === 'p1.explore', null, { timeout: 40000 });
  await pg.evaluate(() => { for (const id of ['candle', 'bulbs', 'cat', 'car', 'sign', 'moon']) { __g.st.found[id] = 1; __g.st.done[id] = 1; } });
  if (await pg.locator('#mGo').count()) await slowClick('#mGo'); await arrived(); await pg.waitForTimeout(1500); log('6/7 on the square', JSON.stringify(await pg.evaluate(() => ({ line: document.querySelector('.task3d')?.textContent, thor: document.querySelector('#say')?.textContent, pulse: [...document.querySelectorAll('.pulse')].map(e => e.dataset.id) })))); await pg.screenshot({ path: 'raw/repro-r19-6of7.jpg', type: 'jpeg', quality: 60 }); if (await pg.locator('#act-0').count()) await slowClick('#act-0').catch(() => {});
  await hot('house'); await arrived(); await pg.waitForTimeout(3000); await arrived(); log('room');
  if (process.env.MICRO_FIRST) { await hot('micro'); await slowClick('#tkY'); await pg.waitForTimeout(1500); log('took the microscope first'); }
  log('jar probe', JSON.stringify(await pg.evaluate(() => { const h = document.querySelector('.hot[data-id="jar"]'), r = h.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, e = document.elementFromPoint(x, y); return { r: [r.x, r.y, r.width, r.height].map(Math.round), hidden: h.hidden, under: e && (e.tagName + '#' + e.id + '.' + e.className + ' ' + (e.dataset?.id || '')), cls: h.className, pe: getComputedStyle(h).pointerEvents }; })));
  await hot('jar'); await pg.waitForTimeout(800); log('after the first tap', JSON.stringify(await pg.evaluate(() => ({ pops: document.querySelectorAll('.pop').length, s: __g.SC.s, g: __g.st.guesses.plankton, f: __g.st.found.plankton }))));
  await slowClick('.pop .opt[data-i="0"]'); await slowClick('#gSave'); await pg.waitForTimeout(1500);
  await hot('jar'); await pg.locator('.closeOut').waitFor({ state: 'visible', timeout: 8000 }); log('close-up', JSON.stringify(await state()));
  { const [x, y] = await center('.hot[data-id="jar"]'); await pg.mouse.move(x, y, { steps: 10 }); await pg.mouse.down(); for (let i = 0; i < 10; i++) await pg.mouse.move(x + (i % 2 ? 50 : -50), y, { steps: 20 }); await pg.mouse.up(); }
  await pg.waitForTimeout(4000); log('after the shake', JSON.stringify(await state()));
  await pg.waitForFunction(() => !__g.SC.s.close && !__g.SC.s.moving, null, { timeout: 15000 }).catch(() => log('still close'));
  await pg.waitForTimeout(1000);
  if (!process.env.MICRO_FIRST) { await hot('micro'); await slowClick('#tkY'); await pg.waitForTimeout(1500); } await tool('micro'); await hot('jar'); await pg.waitForTimeout(800);
  { const m = await pg.locator('#mv').boundingBox(); for (let i = 0; i < 60 && !(await pg.locator('#mcGo').isVisible()); i++) await pg.mouse.move(m.x + m.width * (.3 + (i % 2) * .4), m.y + m.height / 2, { steps: 15 }); }
  log('microscope lit', await pg.locator('#mcGo').isVisible(), JSON.stringify(await pg.evaluate(() => [document.querySelector('#mRd')?.textContent, document.querySelector('#mRd2')?.textContent]))); await pg.screenshot({ path: 'raw/repro-r19-micro.jpg', type: 'jpeg', quality: 60 }); await slowClick('#mcGo'); await pg.waitForTimeout(1500);
  log('after the microscope', JSON.stringify(await state()));
  log('second jar on screen?', JSON.stringify(await pg.evaluate(() => { const h = document.querySelector('.hot[data-id="jar2"]'); return { exists: !!h, hidden: h?.hidden, vis: h && getComputedStyle(h).display }; })));
  await hot('jar2').catch(e => log('second jar: cannot click', e.message.split(String.fromCharCode(10))[0])); await pg.waitForTimeout(1500); log('after the tap on the second jar (microscope in hand)', JSON.stringify(await state()));
  if (await pg.locator('#mX').count()) await slowClick('#mX');
  await pg.waitForTimeout(6000); log('end', JSON.stringify(await state()));
  await pg.screenshot({ path: 'raw/repro-r19.jpg', type: 'jpeg', quality: 60, scale: 'css' });
} catch (e) { log('ERROR', e.message.split(String.fromCharCode(10))[0]); log(JSON.stringify(await pg.evaluate(() => ({ pops: [...document.querySelectorAll('.pop')].map(p => p.innerText.slice(0, 120)), sc: __g.SC?.def.id, beat: document.body.dataset.beat, held: __g.held })))); await pg.screenshot({ path: 'raw/repro-r19-err.jpg', type: 'jpeg', quality: 60 }); }
console.log(errs.length ? errs.join('\n') : 'no page errors'); await b.close();
