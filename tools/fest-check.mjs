// round 20g: the Sun Festival film at the start of part 3 (Jonatan 2026-11-22: "Start of part 3").
// Fresh player, ?demo: the file is not loaded before part 3; a map jump to part 3 plays it (moving, own skip); after the skip the guide speaks at once
// and part 3's header video is offered; going back to part 2 and into part 3 again does not replay it. node tools/fest-check.mjs (URL0=... for a deployed copy)
import { chromium } from 'playwright';
const BASE = process.env.URL0 || 'http://127.0.0.1:5287/';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const errs = [], reqs = [], reqs2 = []; let pg;
async function fresh() { if (pg) await pg.close(); pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); pg.on('pageerror', e => errs.push('PAGE ' + e.message)); pg.on('request', r => { if (r.url().includes('c4-sun-festival')) reqs.push(r.url()); if (r.url().includes('p2-bridge')) reqs2.push(r.url()); }); } // each film is checked with a fresh player
await fresh();
const T0 = Date.now(); const log = (...a) => console.log(`[${((Date.now() - T0) / 1000).toFixed(0)}s]`, ...a);
const ready = () => pg.waitForFunction(() => document.body.classList.contains('ready3d') && document.body.dataset.beat, null, { timeout: 180000 });
const beat = () => pg.evaluate(() => document.body.dataset.beat || '');
const fest = () => pg.evaluate(() => !!document.querySelector('.film video[src*="c4-sun-festival"]'));
async function mapTo(id) { await pg.click('#mapBtn'); await pg.waitForSelector(`.pin[data-go="${id}"]`, { timeout: 10000 }); await pg.click(`.pin[data-go="${id}"]`); await pg.waitForFunction(w => document.body.dataset.beat === w, id, { timeout: 60000 }); await ready(); }
try { // the TV-show bridge (part 1 to part 2) through the map: the real path through the boom is in play3d
  await pg.goto(BASE + '?demo&muted#s=p1.concept'); await ready(); await pg.waitForTimeout(4000); log('in part 1 at', await beat());
  if (reqs2.length) errs.push('the bridge film loaded during part 1'); else log('bridge film not loaded in part 1');
  await mapTo('p2.show'); const ok = await pg.waitForFunction(() => document.querySelector('.film video[src*="p2-bridge"]'), null, { timeout: 20000 }).then(() => 1, () => 0);
  if (!ok) errs.push('no bridge film on a map jump into part 2'); else { await pg.waitForTimeout(3000);
    const v = await pg.evaluate(() => { const v = document.querySelector('.film video'); return { t: +v.currentTime.toFixed(1), dur: +v.duration.toFixed(1), w: v.videoWidth, skip: document.getElementById('fSkip')?.textContent }; });
    log('bridge film', JSON.stringify(v)); if (!(v.t > .5)) errs.push('the bridge film is not playing'); if (Math.abs(v.dur - 36.2) > 1) errs.push('unexpected bridge duration ' + v.dur);
    await pg.screenshot({ path: 'raw/r20g-bridge.png', scale: 'css' }); await pg.click('#fSkip'); await pg.waitForFunction(() => !document.querySelector('.film'), null, { timeout: 5000 });
    const go = await pg.waitForFunction(() => document.body.dataset.beat === 'p2.pipes', null, { timeout: 30000 }).then(() => 1, () => 0); log('after skip, part 2 runs on:', await beat()); if (!go) errs.push('part 2 did not go on after the bridge skip');
    if (!await pg.evaluate(() => __g.st.flags.bridge2)) errs.push('bridge flag not saved'); }
  await mapTo('p1.roam'); await mapTo('p2.show'); await pg.waitForTimeout(6000);
  if (await pg.evaluate(() => !!document.querySelector('.film video[src*="p2-bridge"]'))) errs.push('the bridge film played again on the second entry'); else log('second entry to part 2: no film, beat', await beat());
} catch (e) { errs.push('BRIDGE STUCK ' + e.message.split(String.fromCharCode(10))[0]); }
await fresh();
try {
  await pg.goto(BASE + '?demo&muted#s=p2.show'); await ready(); if (await pg.waitForSelector('.film video[src*="p2-bridge"]', { timeout: 15000 }).then(() => 1, () => 0)) { log('fresh player opening part 2: bridge film shows, skipping it'); await pg.click('#fSkip'); } await pg.waitForTimeout(5000); log('in part 2 at', await beat());
  if (reqs.length) errs.push('the festival film loaded before part 3'); else log('festival film not loaded in part 2');
  await mapTo('p3.kids'); log('map jump to part 3', await beat());
  const ok = await pg.waitForFunction(() => document.querySelector('.film video[src*="c4-sun-festival"]'), null, { timeout: 20000 }).then(() => 1, () => 0);
  if (!ok) errs.push('no festival film on the first entry to part 3'); else {
    log('festival film shows, requested', reqs.length, 'time(s)'); await pg.waitForTimeout(3000);
    const v = await pg.evaluate(() => { const f = document.querySelector('.film'), v = f.querySelector('video'); return { t: +v.currentTime.toFixed(1), dur: +v.duration.toFixed(1), w: v.videoWidth, op: +getComputedStyle(f).opacity, skip: document.getElementById('fSkip')?.textContent, hudHidden: document.getElementById('hud')?.hidden ?? null }; });
    log('film', JSON.stringify(v)); if (!(v.t > .5)) errs.push('the festival film is not playing ' + JSON.stringify(v)); if (Math.abs(v.dur - 59) > 1) errs.push('unexpected duration ' + v.dur);
    await pg.screenshot({ path: 'raw/r20g-fest.png', scale: 'css' });
    const t1 = Date.now(); await pg.click('#fSkip');
    await pg.waitForFunction(() => !document.querySelector('.film'), null, { timeout: 5000 }); const gone = Date.now() - t1;
    const spoke = await pg.waitForSelector('#act-0', { state: 'visible', timeout: 8000 }).then(() => Date.now() - t1, () => -1);
    log('after skip: film gone in', gone, 'ms; guide speaks in', spoke, 'ms; beat', await beat());
    if (spoke < 0 || spoke > 3000) errs.push('the guide did not speak at once after the skip: ' + spoke);
    const cv = await pg.evaluate(() => ({ k: __g.st.flags.cvOffer, vis: !document.getElementById('cvBtn').hidden, fest: __g.st.flags.fest }));
    log('part 3 header video', JSON.stringify(cv)); if (cv.k !== 'p3' || !cv.vis) errs.push('part 3 header video not offered ' + JSON.stringify(cv)); if (!cv.fest) errs.push('festival flag not saved');
    await pg.screenshot({ path: 'raw/r20g-after.png', scale: 'css' });
  }
  await pg.click('#act-0').catch(() => {}); await mapTo('p2.show'); log('back to part 2', await beat());
  await mapTo('p3.kids'); await pg.waitForTimeout(6000);
  if (await fest()) errs.push('the festival film played again on the second entry'); else log('second entry: no film, beat', await beat());
  if (!await pg.locator('#act-0').isVisible()) errs.push('second entry: the guide is not speaking');
} catch (e) { errs.push('STUCK ' + e.message.split('\n')[0]); }
console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'FEST PASS, no page errors'); await b.close(); process.exit(errs.length ? 1 : 0);
