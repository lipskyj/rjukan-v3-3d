// rounds 20-20f: the opening. node tools/intro-check.mjs [skip|full]  (URL0=... for a served copy)
// skip = skip the intro and the problem film; full = watch both. Shots of the hand-over, the push-in, the problem film; checks the problem film fades in
// over the game (no black flash) with no loading bar on top; times from page load to the first playable moment (the question's button).
import { chromium } from 'playwright'; import fs from 'node:fs';
const MODE = process.argv[2] || 'skip', BASE = process.env.URL0 || 'http://127.0.0.1:5326/', OUT = 'raw/intro/check'; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push('PAGE ' + e.message));
const T0 = Date.now(), log = (...a) => console.log(`[${((Date.now() - T0) / 1000).toFixed(1)}s]`, ...a);
const shot = async n => pg.screenshot({ path: `${OUT}/${MODE}-${n}.jpg`, type: 'jpeg', quality: 70, scale: 'css' });
try {
  await pg.goto(BASE + '?muted', { timeout: 90000 }); const tLoad = Date.now(); await pg.locator('.film video').waitFor({ timeout: 60000 });
  log('first video', JSON.stringify(await pg.evaluate(() => { const v = document.querySelector('.film video'); return { src: v.getAttribute('src'), muted: v.muted }; })));
  if (MODE === 'skip') { await pg.waitForTimeout(2000); await pg.click('#fSkip'); }
  await pg.waitForFunction(() => window.__intro, null, { timeout: 90000 }); log('intro', JSON.stringify(await pg.evaluate(() => window.__intro)));
  // watch the hand-over: the overlay leaves, the problem film fades in; sample its opacity and any loading veil each frame
  await pg.evaluate(() => { window.__ho = []; const t0 = performance.now(); const f = () => { const fl = document.querySelector('.film video[src*="prologue"]')?.parentElement, boot = document.querySelector('.boot'); window.__ho.push({ t: Math.round(performance.now() - t0), ov: !!document.querySelector('.intro3'), gl: !!document.getElementById('gl').style.transform, film: fl ? +getComputedStyle(fl).opacity : -1, veil: !!boot && getComputedStyle(boot).display !== 'none' && +getComputedStyle(boot).opacity > .05 && !document.body.classList.contains('ready3d') }); if (window.__ho.length < 900 && document.body.dataset.beat === 'p0.film') requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await pg.waitForFunction(() => document.getElementById('gl').style.transform || !document.querySelector('.intro3'), null, { timeout: 60000 }); await pg.waitForTimeout(MODE === 'skip' ? 700 : 1500); await shot('2-in-screen');
  await pg.waitForFunction(() => document.querySelector('.film video[src*="prologue"]'), null, { timeout: 30000 }); await pg.waitForTimeout(300); await shot('3-handover');
  const ho = await pg.evaluate(() => window.__ho); const gap = ho.filter(h => !h.ov && h.film < 0).length, first = ho.find(h => h.film >= 0), veil = ho.some(h => h.veil && (h.gl || h.film >= 0)), veilWait = ho.filter(h => h.veil && !h.gl && h.film < 0).length;
  log('hand-over', JSON.stringify({ framesWithNeither: gap, filmFirstOpacity: first?.film, loadingBar: veil, loadingBarWhileWaitingForTheValley_frames: veilWait }));
  if (first && first.film > .5) errs.push('the problem film appeared at once (black flash): opacity ' + first.film); if (veil) errs.push('a loading bar showed during the hand-over');
  await pg.waitForTimeout(2500); await shot('4-problem-film'); if (MODE === 'skip') await pg.click('#fSkip');
  await pg.locator('#bqGo').waitFor({ timeout: MODE === 'skip' ? 30000 : 120000 }); const tPlay = Date.now(); await pg.waitForTimeout(800); await shot('5-question');
  log(`FIRST PLAYABLE (${MODE === 'skip' ? 'both films skipped' : 'neither skipped'}): ${((tPlay - tLoad) / 1000).toFixed(1)} s from page load to the question's button`);
} catch (e) { errs.push('STUCK ' + e.message.split('\n')[0]); await shot('stuck').catch(() => {}); }
console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'INTRO PASS, no page errors'); await b.close(); process.exit(errs.length ? 1 : 0);
