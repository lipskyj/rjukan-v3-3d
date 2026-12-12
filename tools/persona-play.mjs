// A pupil-like player for the next-version study (Jonatan 2026-12-08: "play in background as Duzz is doing ... using ?rec").
// node tools/persona-play.mjs <guesser|careful|explorer|lost> [minutes] [run number]     (URL0=http://127.0.0.1:5391/ is qa-fixes/serve.mjs)
// It does NOT know the solutions: it sees only what is on screen and acts like the persona would. Headless, MUTED, 1280x631 (a real window, see memory rjukan-qa-real-windows).
// ?rec is on, so the game's own recorder runs; its batches are saved to raw/persona/<name>/plays.jsonl and never sent anywhere.
// Also measured here: every pointer-down (x, y, target, interactive or not, did anything change in 0.9 s), fast repeated clicks, idle time, what was on screen at
// each beat, a screenshot at each new beat and when stuck for 60 s. Output: raw/persona/<name>/summary.json + clicks.json + states.json + shots.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = (() => { for (const base of ['C:/Dev/rjukan-v3-3d/package.json', 'C:/Dev/rjukan-light/package.json']) { try { return createRequire(base)('playwright'); } catch {} } throw new Error('playwright not found'); })();
const P = process.argv[2] || 'guesser', MIN = +(process.argv[3] || 6), W = 1280, H = 631;
const URL0 = (process.env.URL0 || 'http://127.0.0.1:5391/') + '?muted&rec&src=bot' + (process.env.START ? '#s=' + process.env.START : ''), out = `${process.env.OUT || 'raw/persona'}/${P}${process.argv[4] ? '-' + process.argv[4] : ''}`; // START=<beat>: begin at a later step; OUT=<folder>: where the runs go (A/B study 2026-12-08) // argv[4]: run number, so repeated plays keep their own folders
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await b.newContext({ viewport: { width: W, height: H } }); const pg = await ctx.newPage();
await ctx.route('**/api/plays**', async r => { try { if (r.request().method() === 'POST' && /op=batch/.test(r.request().url())) fs.appendFileSync(`${out}/plays.jsonl`, r.request().postData() + '\n'); } catch {} await r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); });
const errs = []; pg.on('pageerror', e => errs.push(e.message.slice(0, 160))); pg.on('console', m => { if (m.type() === 'error' && !/GL_INVALID|favicon|fonts/.test(m.text())) errs.push('console: ' + m.text().slice(0, 140)); });
await pg.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
await pg.addInitScript(() => {
  window.__ux = { clicks: [], mut: 0 };
  const sig = () => `${window.__g?.st?.at}|${document.querySelectorAll('.pop').length}|${document.querySelector('.task3d')?.textContent || ''}|${window.__g?.st?.stars}|${document.querySelectorAll('.hot:not([hidden])').length}`;
  document.addEventListener('DOMContentLoaded', () => new MutationObserver(ms => { for (const m of ms) if (m.type === 'childList' ? (m.addedNodes.length || m.removedNodes.length) : true) __ux.mut++; }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden', 'disabled', 'aria-pressed'] }));
  document.addEventListener('pointerdown', e => { const t = e.target, el = t.closest('button,[role=button],.hot,.opt,.pin,.tool,a,input,textarea,select,video,.chipw');
    const r = { t: Date.now(), x: Math.round(e.clientX), y: Math.round(e.clientY), tag: t.tagName, id: (el || t).id || '', cls: String((el || t).className || '').slice(0, 40), txt: ((el || t).textContent || '').trim().slice(0, 30), inter: !!el, at: window.__g?.st?.at || '', m0: __ux.mut, s0: sig() };
    __ux.clicks.push(r); setTimeout(() => { r.changed = __ux.mut !== r.m0 || sig() !== r.s0; }, 900); }, true);
});
const T0 = Date.now(), end = T0 + MIN * 60e3, sec = () => Math.round((Date.now() - T0) / 1000);
const S = () => pg.evaluate(() => { const q = s => document.querySelector(s), vis = e => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'; const pops = [...document.querySelectorAll('.pop')].filter(vis), top = pops.at(-1), tk = q('.task3d');
  return { beat: document.body.dataset.beat || '', ready: document.body.classList.contains('ready3d'), film: !!q('.film video'), skip: !!vis(q('#fSkip')), task: tk && !tk.hidden ? tk.textContent.trim() : '', pops: pops.length,
    title: top ? (top.querySelector('h3,.q')?.textContent || '').trim().slice(0, 70) : '', opts: top ? [...top.querySelectorAll('.opt:not(.bad):not(.good):not(:disabled)')].length : 0,
    btns: top ? [...top.querySelectorAll('button:not(.x):not(.opt):not(.chipw):not(:disabled)')].map(x => x.id || x.textContent.trim().slice(0, 14)) : [], text: !!(top && top.querySelector('textarea,input[type=text]')),
    hots: [...document.querySelectorAll('.hot:not([hidden])')].filter(vis).map(h => h.dataset.id), page: [...document.querySelectorAll('#bqGo,#mGo,#kGo,#nGo,#lmGo,[id^=act-]')].filter(x => vis(x) && !x.disabled).map(x => x.id), lux: !!vis(q('#prb')), stars: window.__g?.st?.stars ?? null, fin: !!window.__g?.st?.finished }; }).catch(() => null);
const sh = async n => pg.screenshot({ path: `${out}/${String(++shots).padStart(2, '0')}-${n}.jpg`, type: 'jpeg', quality: 60, scale: 'css' }).catch(() => {}); let shots = 0;
const click = (sel, t = 2500) => pg.locator(sel).first().click({ timeout: t }).then(() => true, () => false);
const rnd = (a, b2) => a + Math.random() * (b2 - a), pick = a => a[Math.floor(Math.random() * a.length)];
const canvasClick = async () => { const x = rnd(120, W - 120), y = rnd(110, H - 110); await pg.mouse.click(x, y).catch(() => {}); };
const visited = new Set(), seenAt = {}, timeline = [], states = []; let luxSince = 0, prev = '', beatT = Date.now(), lastProg = Date.now(), lastBeat = '', lastAct = 0, popSince = 0, popKey = '', stuckShot = 0, idleLog = [], lastStarState = '';
await pg.goto(URL0); log('start ' + P);
function log(...a) { console.log(`[${sec()}s]`, ...a); }
while (Date.now() < end) {
  const s = await S(); if (!s) { await pg.waitForTimeout(500); continue; }
  const key = `${s.beat}|${s.film}|${s.pops}|${s.title}|${s.task}|${s.hots.join(',')}`; if (key !== prev) { states.push({ t: sec(), ...s }); prev = key; }
  if (s.beat !== lastBeat) { if (lastBeat) timeline.push({ beat: lastBeat, sec: Math.round((Date.now() - beatT) / 1000) }); lastBeat = s.beat; beatT = Date.now(); lastProg = Date.now(); log('beat', s.beat); await pg.waitForTimeout(700); await sh('beat-' + s.beat); }
  const st = `${s.stars}|${s.pops && s.title}`; if (s.stars !== lastStarState) { lastStarState = s.stars; lastProg = Date.now(); }
  if (s.fin) { log('finished'); break; }
  const pk = s.pops ? s.title + s.opts : ''; if (pk !== popKey) { popKey = pk; popSince = Date.now(); } const popAge = Date.now() - popSince;
  if (Date.now() - lastProg > 60e3 && Date.now() - stuckShot > 60e3) { stuckShot = Date.now(); log('STUCK 60s at', s.beat, '| task:', s.task, '| pop:', s.title); await sh('stuck-' + s.beat); idleLog.push({ t: sec(), beat: s.beat, task: s.task, title: s.title, hots: s.hots, pops: s.pops }); }
  const idleFor = Date.now() - lastAct, act = async () => { lastAct = Date.now(); };
  // ---- the persona's moves ----
  if (s.film) { const wait = { guesser: 1500, careful: 8000, explorer: 3000, lost: 25000 }[P]; if (s.skip && Date.now() - beatT > wait) { await click('#fSkip'); await act(); } await pg.waitForTimeout(500); continue; }
  if (s.lux) { // the light-meter card: the meter must be dragged along the scale to the sun (nothing says "drag" on the meter itself)
    if (P === 'lost') { await pg.waitForTimeout(700); continue; }
    luxSince ||= Date.now(); if (Date.now() - luxSince < { guesser: 800, careful: 7000, explorer: 3000 }[P]) { await pg.waitForTimeout(300); continue; }
    const pb = await pg.locator('#prb').boundingBox().catch(() => null), tb = await pg.locator('#trk').boundingBox().catch(() => null);
    if (pb && tb) { const y = pb.y + pb.height / 2, x0 = pb.x + pb.width / 2, x1 = tb.x + tb.width + 20; await pg.mouse.move(x0, y); await pg.mouse.down(); const steps = P === 'careful' ? 40 : P === 'guesser' ? 1 : 12; for (let k = 1; k <= steps; k++) { await pg.mouse.move(x0 + (x1 - x0) * k / steps, y); await pg.waitForTimeout(P === 'careful' ? 60 : 30); } await pg.mouse.up(); await act(); }
    await pg.waitForTimeout(900); if (await pg.locator('#lmGo:not(:disabled)').count()) { await click('#lmGo'); await act(); } continue;
  } else luxSince = 0;
  if (s.pops) {
    if (s.text) { const ta = pg.locator('.pop textarea, .pop input[type=text]').first(); const v = { guesser: 'א', careful: 'מראות מחזירות אור', explorer: 'אור', lost: 'לא יודע' }[P]; if (!(await ta.inputValue().catch(() => v))) { await ta.fill(v).catch(() => {}); await act(); }
      else if (popAge > 6000 && !s.btns.length && (await ta.inputValue().catch(() => '')) === v) { log('text refused, a second try'); await ta.fill('אולי מראה גדולה').catch(() => {}); await act(); } } // A/B 2026-12-08: the first-idea gate refuses a one-letter answer; a pupil then writes a little more
    const reading = { guesser: 300, careful: 4500, explorer: 1500, lost: 6000 }[P]; if (popAge < reading) { await pg.waitForTimeout(250); continue; }
    if (s.opts && (await pg.locator('.pop .opt[aria-pressed=true]').count()) && (await pg.locator('.pop .btn.primary:not(:disabled)').count())) { await click('.pop .btn.primary:not(:disabled)'); await act(); await pg.waitForTimeout(700); continue; } // A/B 2026-12-08: an option is picked and Save is live: press Save (the old bot clicked the option forever)
    if (s.opts) { const o = pg.locator('.pop .opt:not(.bad):not(.good):not(:disabled)'); const n = await o.count(); const i = P === 'guesser' ? 0 : Math.floor(Math.random() * n); await o.nth(i).click({ timeout: 2500 }).catch(() => {}); await act(); await pg.waitForTimeout(P === 'guesser' ? 350 : P === 'careful' ? 5500 : 1500); continue; }
    if (s.btns.length) { const pri = '.pop .btn.primary:not(:disabled)'; await click((await pg.locator(pri).count()) ? pri : '.pop button:not(.x):not(.opt):not(.chipw):not(.rcB):not(.recB):not(:disabled)'); await act(); await pg.waitForTimeout(700); continue; } // the primary button first (the first enabled button in the first-idea card is the mic)
    if (P !== 'lost' || idleFor > 15000) { await click('.pop .x'); await act(); } // a card with nothing to answer: read it, then close it (a pupil does)
    await pg.waitForTimeout(500); continue;
  }
  if (s.page.length && P !== 'lost') { await click('#' + s.page[0]); await act(); await pg.waitForTimeout(800); continue; }
  if (s.page.length && P === 'lost' && idleFor > 20000) { await click('#' + s.page[0]); await act(); continue; }
  const fresh = s.hots.filter(h => !visited.has(s.beat + ':' + h)); // per step: a pin tried in one step is new again in the next
  if (P !== 'lost' && fresh.length) { const h = P === 'careful' ? fresh[0] : pick(fresh); if (P === 'careful' && idleFor < 3500) { await pg.waitForTimeout(300); continue; } visited.add(s.beat + ':' + h); await click(`.hot[data-id="${h}"]:not([hidden])`); await act(); await pg.waitForTimeout(P === 'guesser' ? 600 : 2500); continue; }
  if (P === 'explorer') { const r = Math.random(); if (r < .15) { await click('#tbxBtn'); await pg.waitForTimeout(500); await click('.tool'); } else if (r < .25) { await click('#mapBtn'); await pg.waitForTimeout(800); await click('#mpX'); } else if (r < .32) { await click('#jBtn'); await pg.waitForTimeout(900); await click('.jr .x, #jX'); } else await canvasClick(); await act(); await pg.waitForTimeout(900); continue; }
  if (P === 'guesser') { for (let k = 0; k < 4; k++) { await canvasClick(); await pg.waitForTimeout(150); } await act(); await pg.waitForTimeout(1200); continue; } // nothing obvious to click: taps around fast
  if (P === 'careful') { if (idleFor > 6000) { await canvasClick(); await act(); } await pg.waitForTimeout(500); continue; }
  if (P === 'lost') { if (idleFor > 15000) { await canvasClick(); await act(); } await pg.waitForTimeout(700); continue; }
}
timeline.push({ beat: lastBeat, sec: Math.round((Date.now() - beatT) / 1000), open: true });
await pg.waitForTimeout(1500); await sh('end');
const ux = await pg.evaluate(() => window.__ux.clicks).catch(() => []); const last = await S();
const real = ux.filter(c => c.inter), canv = ux.filter(c => !c.inter);
const dead = real.filter(c => c.changed === false), deadC = canv.filter(c => c.changed === false);
const rage = []; for (let i = 0; i < ux.length; i++) { const g = ux.filter(c => c.t >= ux[i].t && c.t - ux[i].t <= 1000 && Math.hypot(c.x - ux[i].x, c.y - ux[i].y) < 50); if (g.length >= 3 && !rage.some(r => Math.abs(r.t - ux[i].t) < 1500)) rage.push({ sec: Math.round((ux[i].t - T0) / 1000), n: g.length, at: ux[i].at, el: ux[i].txt || ux[i].cls || ux[i].tag, changed: g.some(c => c.changed) }); }
fs.writeFileSync(`${out}/clicks.json`, JSON.stringify(ux.map(c => ({ ...c, t: Math.round((c.t - T0) / 100) / 10 })), null, 0)); fs.writeFileSync(`${out}/states.json`, JSON.stringify(states, null, 0));
const sum = { persona: P, minutes: MIN, ranSec: sec(), lastBeat, finished: !!last?.fin, stars: last?.stars, beats: timeline, clicks: ux.length, onInteractive: real.length, onScenery: canv.length, deadOnInteractive: dead.map(c => ({ at: c.at, el: c.txt || c.id || c.cls, x: c.x, y: c.y })).slice(0, 25), deadOnScenery: deadC.length, rageClusters: rage, stuck: idleLog, errors: errs.slice(0, 8) };
fs.writeFileSync(`${out}/summary.json`, JSON.stringify(sum, null, 1)); log('done', JSON.stringify({ lastBeat, clicks: ux.length, dead: dead.length, rage: rage.length, stuck: idleLog.length, errs: errs.length }));
await b.close(); process.exit(0);
