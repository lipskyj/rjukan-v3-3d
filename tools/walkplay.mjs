// node tools/play3d.mjs [w h] [upto] : plays v3-in-3D with real clicks (mouse on the 3D canvas and the pinned hot spots), headless and muted.
// Screenshots (jpg, half size) to raw/play/<w>/. Exits 1 on a page error or a stuck step. URL0=... to play a deployed copy.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = (() => { for (const base of ['C:/Dev/rjukan-v3-3d/package.json', 'C:/Dev/rjukan-light/package.json']) { try { return createRequire(base)('playwright'); } catch {} } throw new Error('playwright not found'); })();
const W = +(process.argv[2] || 1366), H = +(process.argv[3] || 768), UPTO = 'all', ORDER = (process.env.ORDER || 'R,S,H,2,3').split(',');
const URL0 = (process.env.URL0 || 'http://127.0.0.1:5287/') + (process.env.QS || '?muted'); // QS='?muted&rec' records the play (batches saved to <out>/plays.jsonl, never sent anywhere)
const out = `raw/walkplay/${W}x${H}-${ORDER.join('')}`; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const pg = await b.newPage({ viewport: { width: W, height: H } });
await pg.context().route('**/api/plays**', async r => { try { if (r.request().method() === 'POST' && /op=batch/.test(r.request().url())) fs.appendFileSync(`${out}/plays.jsonl`, r.request().postData() + String.fromCharCode(10)); } catch {} await r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); });
// round 22: the guess-vs-experiment card (#gvGo) opens after each experiment; the test reads it and goes on
let gvN = 0; const gvT = setInterval(async () => { try { const g = pg.locator('#gvGo'); if (await g.count()) { const v = await pg.locator('.gvV').first().textContent().catch(() => ''); await g.first().click({ timeout: 500 }); gvN++; console.log('GUESS CARD', gvN, String(v).trim().slice(0, 40)); } } catch {} }, 900);
// level popups (2026-11-19): the challenge / support popups come at the student's level, so the test answers them whenever they open.
// LV=strong or LV=weak pins the level so each path is played for sure; window.__lvl counts what opened.
await pg.addInitScript(lv => { window.__lvl = { support: 0, after: 0, before: 0, resolve: 0 }; const seen = new WeakSet();
  setInterval(() => { const g = window.__g; if (lv && g?.st) { g.st.lv = { h: lv === 'strong' ? [1, 1] : [0, 0] }; }
    const rc = document.querySelector('#rcGo'); if (rc) { rc.closest('.pop')?.querySelector('.rcB')?.click(); (window.__rcN = (window.__rcN || 0) + 1); rc.click(); return; } /* ?rec: the end-of-part reflection card (thumbs + Continue) */ const cr = document.querySelector('#crGo'); if (cr) { if (!seen.has(cr)) { seen.add(cr); __lvl.resolve++; } cr.click(); return; }
    const cb = document.querySelector('#cbGo'); if (cb) { const p = cb.closest('.pop'); if (!seen.has(p)) { seen.add(p); __lvl.before++; } if (cb.disabled) p.querySelector('.opt')?.click(); else cb.click(); return; }
    const qr = document.querySelector('#qkRow'); if (qr) { const p = qr.closest('.pop'); if (!seen.has(p)) { seen.add(p); __lvl[p.querySelector('.tag')?.textContent === 'שאלת אתגר' ? 'after' : 'support']++; } const go = p.querySelector('#qkGo'); if (go) go.click(); else p.querySelector('.opt:not(.bad):not(.good)')?.click(); } }, 300); }, process.env.LV || '');
// shuffle check (2026-11-17): the screen place of each right answer in the "why" and practice questions, and the fill-in word banks
await pg.addInitScript(() => { window.__pos = []; new MutationObserver(ms => { for (const m of ms) { const o = m.target; if (m.attributeName === 'class' && o.classList?.contains('good') && o.parentElement?.classList.contains('opts') && !o.dataset.seen) { o.dataset.seen = 1; const q = o.closest('.pop,.full')?.querySelector('.q')?.textContent || ''; window.__pos.push({ q: q.slice(0, 40), at: [...o.parentElement.children].indexOf(o), of: o.parentElement.children.length }); } } }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] }); });
// evidence cards (2026-11-20): each card is a sentence with gaps; the bot taps the first free option until right (2026-12-07) (the first card waits 2.5 s for its screenshot); a proof question takes the first card. Counts in window.__ev
await pg.addInitScript(() => { window.__ev = { cards: 0, proofs: 0 }; const seen = new WeakSet(), t0 = new WeakMap();
  setInterval(() => { const go = document.querySelector('#evGo'); if (go) { const p = go.closest('.pop'); if (!seen.has(p)) { seen.add(p); __ev.cards++; t0.set(p, Date.now()); } if (Date.now() - t0.get(p) > 600) __ev.low = Math.max(__ev.low || 0, Math.round(go.getBoundingClientRect().bottom)); if (__ev.cards === 1 && Date.now() - t0.get(p) < 2500) return;
      if (go.disabled) { const o = p.querySelector('#evO .opt:not(.bad):not(.good):not(:disabled)'); if (o) { __ev.taps = (__ev.taps || 0) + 1; o.click(); } } else go.click(); return; }
    const pf = document.querySelector('#pfGo'); if (pf) { pf.click(); return; }
    const o = document.querySelector('.pop .evo:not(:disabled)'); if (o) { const p = o.closest('.pop'); if (!seen.has(p)) { seen.add(p); __ev.proofs++; o.click(); } } }, 300); });
// round 21 (item 8): a part with under 60% right answers shows its topic video by itself before the stamp. The bot answers with the first option, which would trigger it and cover the offer checks below,
// so the play counts every answer as right (the adaptive video is checked by qa-fixes/r21-probe.mjs section 8, with real seeded scores). AUTOVIDEO=1 leaves the real score.
if (!process.env.AUTOVIDEO) await pg.addInitScript(() => { setInterval(() => { const sc = window.__g?.st?.score; if (sc) for (const k in sc) sc[k].ok = sc[k].n; }, 100); });
const bankOrder = async tag => log('bank', tag, JSON.stringify(await pg.evaluate(() => [...document.querySelectorAll('.pop #bank .opt')].map(x => x.textContent))));
const errs = []; pg.on('pageerror', e => errs.push('PAGE ' + e.message)); let glBad = 0; pg.on('console', m => { if (/GL_INVALID_OPERATION/.test(m.text()) && glBad++ === 0) errs.push('GL draw error (things not drawn): ' + m.text().slice(0, 160)); }); /* round 20: the bench table was not drawn (shadow sampler mismatch) and no check saw it */ pg.on('console', m => m.type() === 'error' && !/favicon/.test(m.text()) && errs.push('CONSOLE ' + m.text())); pg.on('response', r => r.status() >= 400 && errs.push('HTTP ' + r.status() + ' ' + r.url()));
let n = 0; const T0 = Date.now(); const log = (...a) => console.log(`[${((Date.now() - T0) / 1000).toFixed(0)}s]`, ...a);
const shot = async name => { await pg.waitForTimeout(400); await pg.screenshot({ path: `${out}/${String(++n).padStart(2, '0')}-${name}.jpg`, type: 'jpeg', quality: 70, scale: 'css' }); };
const waitBeat = async (id, ms = 40000) => { await pg.waitForFunction(i => document.body.dataset.beat === i, id, { timeout: ms }); log('beat', id); };
const click = async (sel, o = {}) => { await pg.locator(sel).first().click({ timeout: o.t || 15000, force: o.force }); await pg.waitForTimeout(o.after ?? 350); };
const hot = async (id, o = {}) => { await pg.locator(`.hot[data-id="${id}"]:not([hidden])`).first().waitFor({ timeout: 15000 }); await pg.waitForTimeout(o.settle ?? 200); await click(`.hot[data-id="${id}"]`, o); };
// a meter click on empty scenery, away from the experiment's spot: the reading must still fill box <slot> (Jonatan 2026-11-17: "new record not saves")
const offSpot = async (label, slot) => { const pt = await pg.evaluate(() => { for (const [fx, fy] of [[.22, .62], [.3, .72], [.15, .5], [.38, .58], [.25, .42], [.12, .7], [.45, .7]]) { const x = innerWidth * fx, y = innerHeight * fy, el = document.elementFromPoint(x, y); if (el && (el.id === 'gl' || el.classList.contains('stage') || el.classList.contains('layer')) && !el.closest('.hot,.pop,.hud,.tbx,.thor')) return [x, y]; } return null; });
  if (!pt) throw new Error('off-spot ' + label + ': no empty scenery to click'); const before = await pg.evaluate(s => document.querySelectorAll('.readBox span b')[s]?.textContent, slot);
  await pg.mouse.move(pt[0], pt[1]); await pg.waitForTimeout(150); await pg.mouse.click(pt[0], pt[1]); await pg.waitForTimeout(250);
  const v = await pg.evaluate(s => document.querySelectorAll('.readBox span b')[s]?.textContent, slot); if (!v || v === '—') throw new Error('off-spot ' + label + ': box ' + slot + ' still empty (' + before + ')'); log('off-spot reading', label, 'box', slot, '=', v, 'at', pt.map(Math.round).join(',')); };
const toSquare = async label => { await pg.waitForFunction(() => __g.SC?.def.id === 'hub', null, { timeout: 20000 }); await arrived(); log('auto back to the square after', label); }; // 2026-11-19: a finished place sends the student back
const center = async sel => { const r = await pg.locator(sel).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
const tool = async k => { if (await pg.evaluate(k => __g.held === k, k)) return; /* already in hand: a tap would put it away */ if (await pg.locator('#tbxRow').isHidden()) await click('#tbxBtn', { force: true, after: 700 }); /* the tiles animate in; a click too early misses */ await click(`.tool[data-k="${k}"]`, { force: true }); };
const guessPick = async (i = 0) => { await click(`.pop .opt[data-i="${i}"]`); await click('#gSave'); };
const whyRight = async () => { await pg.locator('#wRow').first().waitFor({ state: 'attached', timeout: 30000 }); // the "why" card itself (a support step may come first)
  for (let i = 0; i < 6; i++) { if (await pg.locator('.pop:has(#wRow) .opt.good').count()) break; const o = pg.locator('.pop:has(#wRow) .opt:not(.bad):not(.good)').first(); await o.click(); await pg.waitForTimeout(250); }
  await click('#wGo'); };
const thorBtn = async () => click('#act-0');
async function onceFilm(name, label, need) { const f = await pg.waitForFunction(n => document.querySelector(`.film video[src*="${n}"]`), name, { timeout: need ? 20000 : 4000 }).then(() => 1, () => 0); if (!f) { if (need) errs.push('no ' + label); return; } await pg.waitForTimeout(2500); const r = await pg.evaluate(() => ({ t: +document.querySelector('.film video').currentTime.toFixed(1), beat: document.body.dataset.beat, smoke: document.querySelectorAll('.boom').length })); log(label, JSON.stringify(r)); if (!(r.t > .5)) errs.push(label + ' is not playing: t=' + r.t); await click('#fSkip', { after: 600 }); await pg.waitForFunction(() => !document.querySelector('.film'), null, { timeout: 8000 }); } // round 20g
// header concept video offer (round 18): hidden when its part's end starts, then blinks; a real click plays its MP4 over the step, skip, the step goes on
const CVP = { p2: 'c1-straight-line', p3: 'c2-transparent-opaque', p4: 'c3-mirror' };
const cvHidden = async (where, want = null) => { const r = await pg.evaluate(() => ({ k: window.__g.st.flags.cvOffer || null, vis: !document.getElementById('cvBtn')?.hidden })); if (r.k !== want || r.vis !== !!want) errs.push('video offer at ' + where + ': ' + JSON.stringify(r) + ' want ' + want); else log('video offer at', where, want || 'none'); }; /* round 20e: the offer stays from its concept until the next one */
const cvCheck = async (part, noPlay) => {
  await pg.locator('#cvBtn:not([hidden])').waitFor({ timeout: 25000 });
  const a = await pg.evaluate(() => { const b = document.getElementById('cvBtn'); return { blink: b.classList.contains('blink'), label: b.getAttribute('aria-label'), anim: getComputedStyle(b).animationName, rect: b.getBoundingClientRect().toJSON() }; });
  log('video offer', part, JSON.stringify(a)); await shot('offer-' + part); if (!a.blink || a.anim !== 'cvBlink') errs.push('offer not blinking ' + part);
  if (noPlay) return; /* p4: the stamp and the reflection card (clicked by the bot under ?rec) lead straight into the end film, so the offer is checked, not played */
  await pg.waitForTimeout(4000); if (await pg.locator('.film').count()) errs.push('a film opened by itself after ' + part); // an offer only, never a forced play
  await click('#cvBtn', { after: 2500 });
  const v = await pg.evaluate(() => { const x = document.querySelector('.film video'); return x && { src: x.getAttribute('src'), t: +x.currentTime.toFixed(1), d: +(x.duration || 0).toFixed(1), w: x.videoWidth }; });
  log('video plays', JSON.stringify(v)); await shot('video-' + part);
  if (!v || !v.src.includes(CVP[part]) || v.t < 0.5 || v.w < 640) errs.push('offer video did not play ' + part + ' ' + JSON.stringify(v));
  await click('#fSkip', { after: 1200 }); await pg.waitForFunction(() => !document.querySelector('.film'), null, { timeout: 8000 });
  const after = await pg.evaluate(() => ({ blink: document.getElementById('cvBtn').classList.contains('blink'), hud: !document.querySelector('.hud').hidden }));
  log('after the video', JSON.stringify(after)); if (after.blink || !after.hud) errs.push('after video ' + part + ' ' + JSON.stringify(after)); };
const arrived = async () => { await pg.waitForFunction(() => W3.cam.mode === 'look' && !window.gsap.isTweening(window.W3.cam.pos) && !window.gsap.isTweening(window.W3.cam) && getComputedStyle(document.querySelector('.fade3d')).opacity < .05, null, { timeout: 20000 }); await pg.waitForTimeout(700); };
const screenOf = async expr => pg.evaluate(e => { const p = (0, eval)(e); const q = p.clone().project(W3.world.camera), c = document.getElementById('gl').getBoundingClientRect(); return [c.left + (q.x * .5 + .5) * c.width, c.top + (-q.y * .5 + .5) * c.height]; }, expr);
const done = async (ok = true) => { try { console.log('LEVEL POPUPS', JSON.stringify(await pg.evaluate(() => ({ opened: window.__lvl, chal: window.__g?.st?.chal, now: window.__g?.st?.now })))); } catch {} console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no page errors'); await b.close(); process.exit(errs.length || !ok ? 1 : 0); };

// ---- walking (merge build): Ingrid is steered with the keys like a child would, from door to door ----
const um = m => m / 10, ST = { moves: 0, doors: [] };
// a heartbeat: every minute, where the game is (or FROZEN when the page does not answer in 5 s)
setInterval(async () => { const r = await Promise.race([pg.evaluate(() => document.body.dataset.beat + ' ' + (__g.SC?.def.id || '') + (window.__walk?.on ? ' walking' : '')).catch(e => 'ERR ' + e.message.slice(0, 60)), new Promise(r => setTimeout(() => r('FROZEN'), 5000))]); log('heartbeat', r); }, 60000).unref();
const waitWalk = async (why, ms = 40000) => { await pg.waitForFunction(() => window.__walk?.on && __g.SC?.landed, null, { timeout: ms }); await pg.waitForTimeout(600); log('walking square', why || ''); };
const wstate = () => pg.evaluate(() => ({ P: { ...__walk.P }, yaw: W3.cam.yaw, near: __walk.near, on: __walk.on, busy: !!document.querySelector('.pop,.full,.film') || !document.querySelector('.thor')?.hidden && !!document.querySelector('#act-0') }));
let held = new Set();
const press = async want => { for (const k of [...held]) if (!want.has(k)) { await pg.keyboard.up(k); held.delete(k); } for (const k of want) if (!held.has(k)) { await pg.keyboard.down(k); held.add(k); } };
// steer to a point (metres); fails the run when she makes no progress for 3 s while keys are held
async function steer(tx, tz, r = .9, cap = 40000) { const t0 = Date.now(); let last = null, lastT = Date.now();
  for (;;) { const s = await wstate(); if (s.busy) { await press(new Set()); const a = pg.locator('#act-0'); if (await a.count()) await a.first().click().catch(() => {}); else await pg.keyboard.press('Escape').catch(() => {}); await pg.waitForTimeout(400); lastT = Date.now(); continue; }
    const dx = um(tx) - s.P.x, dz = um(tz) - s.P.z, d = Math.hypot(dx, dz); if (d < um(r)) { await press(new Set()); return; }
    const fx = Math.sin(s.yaw), fz = Math.cos(s.yaw), iz = (dx * fx + dz * fz) / d, ix = (dx * -fz + dz * fx) / d, want = new Set();
    if (iz > .38) want.add('KeyW'); if (iz < -.38) want.add('KeyS'); if (ix > .38) want.add('KeyD'); if (ix < -.38) want.add('KeyA'); await press(want); ST.moves++;
    if (!last || Math.hypot(s.P.x - last.x, s.P.z - last.z) > .02) { last = s.P; lastT = Date.now(); } else if (Date.now() - lastT > 3000) { await press(new Set()); throw new Error(`STUCK walking: no move for 3 s with keys held, at ${(s.P.x * 10).toFixed(1)},${(s.P.z * 10).toFixed(1)} m toward ${tx},${tz}`); }
    if (Date.now() - t0 > cap) { await press(new Set()); throw new Error(`walking to ${tx},${tz} took over ${cap / 1000} s`); }
    await pg.waitForTimeout(110); } }
const DOORS = { restaurant: [7.5, 3.5], house: [-11, -18.5], street: [4.1, -25], grocery: [10, -9.5], kids: [-2.5, -1.5], cable: [7.5, 11] };
// walk to a door through the middle of the plaza, check that its pin is lit, and go in with Enter
async function walkDoor(id) { await waitWalk('before ' + id); const s = await wstate(), [x, z] = await pg.evaluate(i => __walk.DOOR[i].at, id); // the game's own door points (moved in playtest 1)
  if (Math.hypot(s.P.x * 10 - x, s.P.z * 10 - z) > 12) await steer(0, -4, 1.5);
  await steer(x, z, 1.1); await pg.waitForTimeout(300); const n = await pg.evaluate(() => __walk.near);
  if (n !== id) throw new Error(`at the ${id} door but the lit door is ${n}`);
  await shot('door-' + id); await pg.keyboard.press('Enter'); ST.doors.push(id); log('ENTER', id); }
// out again at once (part 1's places): Thor's leave question, "leave anyway"; back on the square: the square, its pins, the task line, the camera, Ingrid at that door
async function inOut(id) { await walkDoor(id); await pg.waitForFunction(() => __g.SC?.def.id !== 'hub' && __g.SC?.landed, null, { timeout: 20000 }); await arrived(); await pg.waitForTimeout(800);
  await click('#backBtn'); await pg.waitForTimeout(900); const q = await pg.locator('#act-1').count(); if (q) await click('#act-1'); else errs.push('no leave question leaving ' + id + ' at once');
  await waitWalk('after leaving ' + id); const r = await pg.evaluate(() => ({ sc: __g.SC?.def.id, pins: Object.keys(__g.SC?.hotEls || {}).length, task: document.querySelector('.task3d')?.textContent || '', mode: W3.cam.mode, place: W3.place, P: { ...__walk.P }, near: __walk.near, back: !!document.querySelector('#backBtn') }));
  log('OUT of', id, JSON.stringify(r)); if (r.sc !== 'hub' || r.pins < 8 || !r.task.trim() || r.mode !== 'look' || r.place !== 'square' || r.near !== id) errs.push('back from ' + id + ': ' + JSON.stringify(r)); await shot('out-' + id); }
// the plaza's edge (premortem 3): round its corners, a metre inside
async function edgeWalk() { for (const [x, z] of [[-5, 11], [7.5, 11], [7.5, -5], [9.5, -9.5], [5, -15], [4, -24], [0, -19], [-10, -18.5], [-6, -8], [-5, 0], [0, 5]]) await steer(x, z, 1.4, 30000);
  const out = await pg.evaluate(() => __walk.inPoly(__walk.P.x, __walk.P.z)); if (!out) errs.push('Ingrid outside the plaza after the edge walk'); log('edge walk done, moves', ST.moves, 'hops', await pg.evaluate(() => __walk.hops)); }
const allSeven = () => pg.evaluate(() => ['candle', 'bulbs', 'cat', 'car', 'sign', 'moon', 'plankton'].every(i => __g.st.done[i]));

try {
  await pg.goto(URL0 + (process.env.FROM ? '#s=' + process.env.FROM : ''), { timeout: 90000 });
  await pg.waitForFunction(() => document.body.classList.contains('ready3d'), null, { timeout: 120000 }); log('3D ready', JSON.stringify(await pg.evaluate(() => window.W3BOOT?.log)));
  if (await pg.evaluate(() => !!document.getElementById('watchBar'))) errs.push('the watch bar shows without ?demo'); // round 19: team link only
  if (process.env.IDEA) await pg.evaluate(t => { if (window.__g?.st) window.__g.st.idea ||= t; }, process.env.IDEA); // a mid-game start has no first idea: IDEA=... seeds one (end-screen check)
    await waitBeat('p0.film').catch(() => {}); const introGone = await pg.evaluate(() => !!window.__intro || !document.querySelector('.film video')); if (!introGone) { await pg.locator('.film video').waitFor({ timeout: 20000 }); await pg.waitForTimeout(2500); } { const v = await pg.evaluate(() => { const x = document.querySelector('.film video'); return x && { src: x.getAttribute('src'), t: +x.currentTime.toFixed(1), d: +(x.duration || 0).toFixed(1), w: x.videoWidth }; }); log('first film', JSON.stringify(v)); if (introGone || !v) log('intro already over when the 3D was ready (slow load):', JSON.stringify(await pg.evaluate(() => window.__intro))); else if (!/intro.mp4/.test(v.src) || !(v.t > .5)) errs.push('the intro did not play first: ' + JSON.stringify(v)); } await shot('film');
    // round 20: the game-show intro, then its last frame holds and the game appears in the studio screen and the camera pushes in (INTRO_FULL=1 plays the whole video)
    if (!process.env.INTRO_FULL && await pg.locator('#fSkip').count()) await click('#fSkip', { after: 300 }); else await pg.waitForFunction(() => window.__intro, null, { timeout: 70000 });
    await pg.waitForFunction(() => window.__intro && (!document.querySelector('.intro3') || document.getElementById('gl').style.transform), null, { timeout: 30000 }); await pg.waitForTimeout(process.env.INTRO_FULL ? 1900 : 900); await shot('intro-screen');
    await pg.waitForFunction(() => !document.querySelector('.intro3') || document.querySelector('.intro3').style.transform, null, { timeout: 15000 }); await pg.waitForTimeout(process.env.INTRO_FULL ? 1100 : 450); await shot('intro-push');
    await pg.waitForFunction(() => !document.querySelector('.intro3'), null, { timeout: 20000 }); { const r = await pg.evaluate(() => ({ intro: window.__intro, glT: document.getElementById('gl').style.transform, film: !!document.querySelector('.film'), beat: document.body.dataset.beat })); log('intro', JSON.stringify(r)); if (r.glT) errs.push('after the intro: ' + JSON.stringify(r)); }
    // round 20f (Jonatan 2026-11-22 'After the fly-in'): the problem film 'העיר בצל' follows the fly-in, fades in over the game (no black flash), has its own skip
    { const ok = await pg.waitForFunction(() => document.querySelector('.film video[src*="prologue"]') || document.body.dataset.beat !== 'p0.film', null, { timeout: 20000 }).then(() => 1, () => 0); const p = await pg.evaluate(() => { const f = document.querySelector('.film'), v = f?.querySelector('video'); return v ? { src: v.getAttribute('src'), op: +getComputedStyle(f).opacity } : null; }); log('problem film after the fly-in', JSON.stringify(p)); if (!p && !introGone) errs.push('the problem film did not follow the fly-in'); if (p) { await pg.waitForTimeout(2500); await shot('problem-film'); const t = await pg.evaluate(() => +document.querySelector('.film video').currentTime.toFixed(1)); if (!(t > .5)) errs.push('the problem film is not playing: t=' + t); await click('#fSkip', { after: 600 }); } if (!ok) errs.push('no problem film and still on p0.film'); }
    await waitBeat('p0.idea'); await pg.waitForTimeout(1200); await shot('question'); await click('#bqGo', { after: 900 });
    await pg.fill('#ideaT', 'נשים מראות גדולות על ההר'); await shot('idea'); await click('#ideaGo'); await thorBtn();
    await waitBeat('p1.roam'); { const t0 = Date.now(); await pg.waitForFunction(() => !document.querySelector('.thor')?.hidden, null, { timeout: 15000 }).catch(() => {}); const ms = Date.now() - t0; log('Thor comes in', ms, 'ms after the step starts'); if (ms > 1800) errs.push('Thor came late on the square: ' + ms + ' ms'); await pg.locator('#act-0').waitFor({ timeout: 15000 }); log('his first button after', Date.now() - t0, 'ms'); } // round 19: about 1 s (Jonatan 2026-11-22), the bubble's button shows after his 0.9 s jump
    await shot('thor'); await thorBtn(); await thorBtn(); await thorBtn();
    await waitBeat('p1.lux'); await pg.waitForTimeout(1500); await shot('lux');
    const t = await pg.locator('#trk').boundingBox(); const p = await pg.locator('#prb').boundingBox(); await pg.mouse.move(p.x + p.width / 2, p.y + p.height / 2); await pg.mouse.down();
    for (let i = 0; i <= 20; i++) { await pg.mouse.move(t.x + t.width * i / 20, t.y + t.height / 2); await pg.waitForTimeout(60); } await pg.mouse.up(); await click('#lmGo');
    await waitBeat('p1.measure'); await thorBtn(); await pg.mouse.move(W * .5, H * .78); await pg.waitForTimeout(300); await pg.mouse.click(W * .5, H * .78); await pg.waitForTimeout(600); await shot('measured'); await thorBtn();
  const PR = async () => {
    await arrived(); await shot('restaurant');
    if (!(await pg.evaluate(() => __g.st.found.sign))) { await click('#tray .slot[data-id="sign"]', { after: 500 }); { const t = await pg.evaluate(() => document.querySelector('.pop')?.innerText || ''); if (!/רמז/.test(t)) throw new Error('a ? in the tray gave no clue: ' + t); log('tray ? clue:', t.replace(/s+/g, ' ').slice(-40)); } await click('.pop .x', { after: 400 }); // 2026-11-19: a ? gives a clue

    }
    // round 21 (item 3): the lights come only from the generator. A bulb tap finds the bulbs and points to the generator (the bulb stays on); the candle has its story card and no guess;
    // the generator: the bulbs guess, the close-up with the plug, unplug (the room goes dark, the candle burns), plug back, the why card and the finding card; the candle is saved with the bulbs
    await hot('bulb0'); await pg.waitForTimeout(700); { const r = await pg.evaluate(() => ({ off: __g.SC.s.bulbs?.some(v => !v), found: !!__g.st.found.bulbs, pulse: !!document.querySelector('.hot[data-id="gen"].pulse'), cards: document.querySelectorAll('.pop').length })); if (r.off || !r.found || !r.pulse || r.cards) throw new Error('bulb tap: ' + JSON.stringify(r)); log('bulb tap: found, the generator pulses, the bulb stays on'); }
    await click('#tray .slot[data-id="bulbs"]', { after: 500 }); { const t = await pg.evaluate(() => document.querySelector('.pop')?.innerText || ''); if (!t.trim()) throw new Error('tray picture opened no card'); log('tray card:', t.replace(/s+/g, ' ').slice(0, 80)); } await click('.pop .x', { after: 400 }); // 2026-11-19: tap a tray picture to see what is missing
    await hot('candle'); { const r = await pg.evaluate(() => ({ opts: document.querySelectorAll('.pop .opt').length, found: !!__g.st.found.candle, xw: document.querySelector('.pop .x')?.getBoundingClientRect().width || 0 })); if (r.opts || !r.found) throw new Error('the candle opened a guess or was not found: ' + JSON.stringify(r)); if (r.xw < 50) throw new Error('card X is small: ' + r.xw); log('candle: found with its story, no guess; card X', r.xw, 'px'); } await click('.pop .x', { after: 400 });
    await hot('gen'); await guessPick(0); await pg.locator('#plug').waitFor({ timeout: 20000 }); await pg.waitForTimeout(1200); await shot('gen-closeup'); await click('#plug'); await pg.waitForTimeout(4200); await shot('dark-room');
    await click('#plug', { after: 1200 }); await whyRight(); await shot('bulbs-why');
    await pg.waitForFunction(() => __g.st.done.bulbs && __g.st.done.candle, null, { timeout: 40000 }); log('bulbs and candle done together');
    await hot('torch', { after: 1600 }); await hot('corner'); await arrived(); { const g = await pg.locator('.pop #gSave').first().waitFor({ timeout: 6000 }).then(() => true, () => false); if (!g) throw new Error('the cat guess did not open on arriving in the nook'); log('cat: the guess opens on arrival, before the torch'); } await guessPick(1); if (!(await pg.locator('#cornerOut').isVisible())) throw new Error('no way out of the nook'); log('corner: own back button shown'); await tool('torch'); { await pg.waitForTimeout(600); const r = await pg.evaluate(() => ({ hand: document.querySelector('.hand')?.hidden, cur: [...document.querySelectorAll('head style')].some(x => x.textContent.includes('held-torch') && x.textContent.includes('cursor:url(data:image/png')) })); if (!r.hand || !r.cur) throw new Error('torch: hand/cursor rule broken ' + JSON.stringify(r)); log('torch: no big hand, the pointer is the torch'); }
    await hot('cat'); await pg.waitForTimeout(300); await shot('cat-eyes'); log('torch click on the cat'); // round 3: a torch click on the cat lights its eyes (no beam sweep needed)
    await pg.mouse.move(W * .1, H * .2); await pg.waitForTimeout(2300); await whyRight(); await shot('cat-done');
    await toSquare('the restaurant + the cat (last task in the nook)');
    await arrived();
  };
  const PS = async () => {
    await arrived(); await shot('street'); await hot('car'); await click('.pop .x').catch(() => {}); await pg.waitForTimeout(300);
    if (!(await pg.locator('#gSave').count())) { await hot('sign'); await click('.pop .x').catch(() => {}); await pg.waitForTimeout(300); }
    if (await pg.locator('#gSave').count()) await guessPick(1); else { await hot('car'); await guessPick(1); }
    await tool('meter'); await offSpot('sign', 0); await shot('sign-before-offspot'); await hot('car'); await pg.waitForTimeout(500); await shot('lights-off'); { const r = await pg.evaluate(() => ({ held: __g.held, say: document.querySelector('.thor')?.hidden ? '' : (document.querySelector('#say')?.textContent || ''), line: document.querySelector('.task3d')?.textContent || '' })); if (r.held === 'meter' && /נשלוף/.test(r.say + r.line)) throw new Error('stale meter hint with the meter in hand: ' + JSON.stringify(r)); log('no stale meter hint (held: ' + r.held + ')'); } await offSpot('sign', 1); await pg.waitForTimeout(500); await whyRight(); await shot('street-done');
    await toSquare('the street');
  };
  const PH = async () => {
    await arrived(); await shot('room'); { await pg.waitForTimeout(800); const p = await pg.evaluate(() => document.querySelector('.hot[data-id="moon"]')?.classList.contains('pulse')); if (!p) throw new Error('the moon does not pulse in the room before it is found'); log('room: the moon marker pulses (not found yet)'); } // round 19: Jonatan never found the moon
    await hot('mirror'); await click('#tkY'); await pg.waitForTimeout(1800); if (!(await pg.evaluate(() => __g.st.flags.kit?.mirror))) throw new Error('the mirror in the room was not collected'); log('kit: mirror from the room'); if (!(await pg.evaluate(() => !!document.querySelector('#tbxRow .tool[data-kit="mirror"]')))) throw new Error('the mirror is not in the toolbox'); log('mirror shows in the toolbox'); // the mirror for part 4's box (2026-11-17)
    await hot('patch'); await guessPick(1);
    await tool('meter'); await offSpot('moon', 0); await pg.waitForTimeout(400); await click('#backBtn');
    { const [x, y] = await center('.hot[data-id="curtain"]'); await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x - 420, y, { steps: 14 }); await pg.mouse.up(); }
    await pg.waitForTimeout(500); await shot('curtain'); await tool('meter'); await hot('patch'); await pg.waitForTimeout(400);
    { const [x, y] = await center('.hot[data-id="curtain"]'); await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + 600, y, { steps: 14 }); await pg.mouse.up(); }
    await hot('binoc'); await click('#tkY', { after: 1600 }); await tool('binoc'); await hot('moon'); await pg.waitForTimeout(4500); await shot('binoc-moon'); await pg.locator('.b3x').waitFor({ timeout: 15000 }); await pg.waitForTimeout(1400); await shot('binoc-peaks'); await click('.b3x', { after: 1200 }); await whyRight(); await shot('moon-done');
    if (await pg.evaluate(() => document.body.classList.contains('held-binoc'))) await click('#backBtn');
    // the plankton, as Jonatan played it (round 19: "got 6/7"): last, after the cat; the microscope taken first (it sparkles on the table); a slow hand;
    // the shake leaves us in the close-up. Before round 19 the second jar was hidden there and the 7th light never ticked. The comparison is now in the microscope.
    await hot('micro'); await click('#tkY', { after: 1600 });
    await hot('jar'); await guessPick(0); await pg.waitForTimeout(800); if (await pg.evaluate(() => !!__g.SC.s.close)) throw new Error('the jar zoomed in by itself'); log('jar: no automatic zoom'); await hot('jar'); await pg.waitForTimeout(1700);
    await pg.locator('.closeOut').waitFor({ state: 'visible', timeout: 6000 }); log('jar close-up');
    { const [x, y] = await center('.hot[data-id="jar"]'); await pg.mouse.move(x, y, { steps: 10 }); await pg.mouse.down(); for (let i = 0; i < 10; i++) await pg.mouse.move(x + (i % 2 ? 50 : -50), y + (i % 3 ? 6 : -6), { steps: 20 }); await shot('jar-glow'); await pg.mouse.up(); }
    await pg.waitForTimeout(2500); log('after the slow shake: ' + JSON.stringify(await pg.evaluate(() => ({ close: !!__g.SC.s.close, shaken: !!__g.SC.s.shaken, line: document.querySelector('.task3d')?.textContent || '' }))));
    await tool('micro'); if (!(await pg.locator('#mv').count())) await hot('jar'); /* round 21 (item 2): after the shake the microscope comes to hand by itself and the comparison opens */
    { await pg.locator('#mv').waitFor({ timeout: 8000 }); await pg.waitForTimeout(600); const m = await pg.locator('#mv').boundingBox(), cx = m.x + m.width / 2, cy = m.y + m.height / 2, r = m.width * .28;
      for (let i = 0, t0 = Date.now(); !(await pg.locator('#mcGo').isVisible()) && Date.now() - t0 < 25000; i++) await pg.mouse.move(cx + r * Math.cos(i / 5), cy + r * Math.sin(i / 5), { steps: 6 });
      const rd = await pg.evaluate(() => ({ move: document.querySelector('#mRd')?.textContent, still: document.querySelector('#mRd2')?.textContent, moveL: document.querySelector('#mv')?.closest('figure')?.querySelector('figcaption')?.textContent, stillL: document.querySelector('#mv2')?.closest('figure')?.querySelector('figcaption')?.textContent }));
      log('microscope comparison: ' + JSON.stringify(rd)); if (!(parseFloat(rd.move) > 0) || parseFloat(rd.still) !== 0) throw new Error('microscope readings wrong: ' + JSON.stringify(rd)); await shot('micro-compare'); }
    await click('#mcGo'); await whyRight(); await pg.waitForFunction(() => __g.st.done.plankton, null, { timeout: 30000 }); log('plankton done: 7/7'); await shot('plankton-done');
  };
  const P1TAIL = async () => {
    await pg.locator('#afGo').waitFor({ timeout: 30000 }); log('7/7 card: ' + await pg.evaluate(() => document.querySelector('#afT')?.textContent)); await shot('all-found'); await click('#afGo');
    await waitBeat('p1.sort'); await shot('sort');
    for (const id of ['candle', 'bulbs', 'car', 'plankton', 'sign', 'cat', 'moon']) { const col = ['sign', 'cat', 'moon'].includes(id) ? 'ref' : 'src'; await click(`.sc[data-id="${id}"]`); await click(`.col[data-col="${col}"]`); }
    await pg.waitForTimeout(1200); await click('#sGo');
    await waitBeat('p1.concept'); await shot('concept'); await click('#kGo');
    await waitBeat('p1.practice'); await thorBtn(); for (let q = 0; q < 2; q++) { await click('.pop .opt[data-i="0"]'); await click('#pGo'); }
    await waitBeat('p1.stamp'); await pg.waitForTimeout(1200); await shot('stamp');
  };
  const BOOM = async () => {
    await waitBeat('p1.boom'); await onceFilm('p2-bridge', 'TV-show bridge film before the burst', true); await arrived(); await pg.waitForTimeout(2500); await shot('boom'); await hot('grocery'); await thorBtn();
  };
  const P2 = async () => {
  await waitBeat('p2.show', 60000); await onceFilm('p2-bridge', 'TV-show bridge film at part 2 (map entry)', false); await cvHidden('p2.show (part 2 starts)', 'p2'); await arrived(); await pg.waitForTimeout(1500); await shot('p2-show'); await waitBeat('p2.pipes', 25000); await shot('p2-cellar');
  const pad = async strokes => { const bx = await pg.locator('#pad').boundingBox(); for (const st of strokes) { await pg.mouse.move(bx.x + bx.width * st[0][0] / 400, bx.y + bx.height * st[0][1] / 170); await pg.mouse.down(); for (const q of st.slice(1)) await pg.mouse.move(bx.x + bx.width * q[0] / 400, bx.y + bx.height * q[1] / 170, { steps: 8 }); await pg.mouse.up(); } await click('#pSave'); };
  const DRAW = { straight: [[[60, 85], [390, 85]]], bent: [[[60, 50], [330, 50]]], crack: [[[60, 85], [390, 85]], [[60, 85], [206, 40]]] };
  for (const id of ['straight', 'bent', 'crack']) {
    if (await pg.evaluate(() => !!__g.held)) await click('#backBtn');
    await hot('p-' + id); await pad(DRAW[id]); await pg.waitForTimeout(400);
    await tool('torch'); /* round 21 (item 2): the torch comes to hand by itself after the drawing; give the hint line a moment */ await pg.waitForFunction(() => /הפתח/.test((document.querySelector('.task3d')?.textContent || '') + (document.querySelector('.thor .bub')?.textContent || '')), null, { timeout: 4000 }).catch(() => {}); { const r = await pg.evaluate(() => ({ line: document.querySelector('.task3d')?.textContent || '', say: document.querySelector('.thor .bub')?.textContent || '', bubble: !document.querySelector('.thor')?.hidden && /נשלוף/.test(document.querySelector('.thor .bub')?.textContent || '') })); if (!/הפתח/.test(r.line + r.say) || r.bubble) throw new Error('after taking the torch out: ' + JSON.stringify(r)); if (id === 'straight') log('torch out: hint gone, task line says', r.line.slice(0, 30)); }
    await hot('p-' + id); await pg.waitForTimeout(600);
    await shot('p2-lit-' + id); await pg.waitForFunction(() => __g.held === 'meter', null, { timeout: 6000 }).catch(() => { throw new Error('the meter did not come to hand after lighting ' + id); }); if (id === 'straight') log('torch in the pipe: the meter came to hand by itself'); await tool('meter'); if (id === 'straight') await offSpot('pipe-straight', 0); else await hot('end-' + id); if (id === 'crack') await hot('crack');
    if (id === 'bent') { await pg.locator('.pop #gSave').waitFor({ timeout: 6000 }); log('bent: the boost guess comes before the slider'); await guessPick(1); await pg.locator('#boost').waitFor({ timeout: 5000 }); await pg.locator('#boost').fill('5'); await pg.waitForTimeout(300); await offSpot('pipe-bent-boost', 1); } // the slider comes only after the first reading; the boosted reading fills the second box
    await pg.locator('#cGo').waitFor({ timeout: 10000 }); await shot('p2-cut-' + id); await click('#cGo'); await whyRight(); await pg.waitForTimeout(600); }
  await waitBeat('p2.concl', 25000); await shot('p2-concl'); await click('#kGo');
  await waitBeat('p2.practice'); for (let q = 0; q < 2; q++) { await click('.pop .opt[data-i="0"]'); await click('#pGo'); } await thorBtn();
  // round 20: the valley from the side moved to the start of part 4; part 2 ends with the plumber and the children's ice line
  { await pg.waitForFunction(() => document.body.dataset.beat !== 'p2.practice', null, { timeout: 20000 }); const nx = await pg.evaluate(() => document.body.dataset.beat); if (nx !== 'p2.end') errs.push('after p2.practice comes ' + nx + ', not p2.end'); else log('p2.practice → p2.end (valley moved out)'); }
  await waitBeat('p2.end'); await cvHidden('p2.end start', 'p2'); await cvCheck('p2'); await pg.waitForTimeout(500); await thorBtn(); await thorBtn(); await shot('p2-end');
  };
  const P3 = async () => {
  const CT = JSON.parse(fs.readFileSync('flow/content/p3.json', 'utf8'));
  await waitBeat('p3.kids', 30000); await onceFilm('c4-sun-festival', 'Sun Festival film at the start of part 3', true); /* round 20g */ await arrived(); await thorBtn(); await shot('p3-kids'); for (const k of ['clear', 'cloudy', 'stone']) { await hot('kid-' + k); await shot('p3-kid-' + k); await thorBtn(); } await thorBtn();
  await waitBeat('p3.bench'); await cvHidden('p3.bench', 'p3'); await arrived(); await pg.waitForTimeout(2500); await shot('p3-bench'); /* round 20: the table must be drawn on arrival (it vanished once the surround loaded) and the pointer must show the kids */ { const t0 = Date.now(); const ok = await pg.waitForFunction(() => !document.querySelector('.call3.up')?.hidden && document.querySelector('.kids3')?.style.visibility !== 'hidden', null, { timeout: 8000 }).then(() => 1, () => 0); log('bench: kids shelf + pointer', ok ? 'shown ' + (Date.now() - t0) + ' ms after the shot' : 'NOT shown'); if (!ok) errs.push('bench first view: no kids shelf / pointer'); if (glBad) errs.push('bench: GL draw errors on arrival ' + glBad); }
  // part 3 since 2026-11-17: tap a kid in the corner, guess, his lantern is on the table; one reading on the path (a click anywhere counts there)
  for (const [i, c] of ['clear', 'cloudy', 'stone'].entries()) { await click(`.kids3 .tool[data-c="${c}"]`); await guessPick(i); await pg.waitForTimeout(500);
    if (i === 0) { const k = await pg.locator(`.kids3 .tool[data-c="${c}"]`).boundingBox(), [tx, ty] = await screenOf('W3.rooms.bench.candleAt'); await pg.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await pg.mouse.down(); await pg.mouse.move(tx, ty, { steps: 14 }); await pg.mouse.up(); } else if (i === 1) { await pg.waitForTimeout(600); const [tx, ty] = await screenOf('W3.rooms.bench.candleAt.clone().add(new W3.THREE.Vector3(.35,-.02,.1))'); await pg.mouse.click(tx, ty); log('lantern placed by a tap on the table top (person path, round 20)'); } else await hot('table'); // round 4: the student puts the lantern on the table
    await pg.waitForTimeout(900); if (await pg.evaluate(c => __g.SC.s.on !== c, c)) throw new Error('lantern not on the table: ' + c); log('lantern placed', c, i === 0 ? 'by drag' : 'by tap'); await shot('p3-on-' + c);
    if (!(await pg.evaluate(() => document.body.classList.contains('held-meter')))) await tool('meter');
    { const lx = await pg.evaluate(() => { const a = W3.rooms.bench.luxAt(W3.rooms.bench.pathAt), v = []; for (const [fx, fy] of [[.2, .5], [.5, .8], [.7, .4]]) v.push(__g.SC.luxAt(innerWidth * fx, innerHeight * fy)); return { a, v }; }); if (lx.v.some(x => x !== lx.a)) throw new Error('p3 meter shows more than one number: ' + JSON.stringify(lx)); log('p3 one number', c, lx.a); }
    await pg.mouse.click(W * .22, H * .62); await pg.locator('.pop .opt').first().waitFor({ timeout: 10000 }); await click(`.pop .opt[data-i="${i}"]`); await pg.locator('#dGo').waitFor({ timeout: 10000 }); await shot('p3-disc-' + c); await click('#dGo'); await pg.waitForTimeout(600);
    // the evidence card comes after the discovery (2026-11-20): wait for it to be made; after the last lantern the game puts the meter away itself (a "back" then opens the map)
    await pg.waitForFunction(() => !document.querySelector('#evGo, #crGo, #qkRow'), null, { timeout: 20000 }); await pg.waitForTimeout(500); if (i < 2 && await pg.evaluate(() => document.body.classList.contains('held-meter'))) await click('#backBtn'); }
  await pg.locator('#rkGo').waitFor({ timeout: 8000 }); await shot('p3-rank'); await click('#rkGo');
  await waitBeat('p3.fill'); await pg.locator('.pop #bank .opt').first().waitFor(); await bankOrder('p3.fill');await click('.pop #bank .opt:text-is("יותר")'); await click('.slot[data-k="0"]'); await click('.pop #bank .opt:text-is("ברור יותר")'); await click('.slot[data-k="1"]'); await click('#fChk', { after: 1400 });
  await waitBeat('p3.concl'); await click('#kGo');
  await waitBeat('p3.practice'); for (let q = 0; q < 2; q++) { await click('.pop .opt[data-i="0"]'); await click('#pGo'); }
  // round 19: the falling-materials game is out of the flow (Jonatan 2026-11-22); part 3 goes from the practice straight to its end
  await waitBeat('p3.end', 25000); await cvHidden('p3.end start', 'p3'); await cvCheck('p3'); await pg.waitForTimeout(500); await thorBtn(); await pg.waitForTimeout(3200); await shot('p3-peaks'); await thorBtn();
  };
  const P4END = async () => {
  // ---- part 4: mirrors on the mountain (the real valley cut)
  const CE = JSON.parse(fs.readFileSync('flow/content/end.json', 'utf8')), C4 = JSON.parse(fs.readFileSync('flow/content/p4.json', 'utf8'));
  // round 20: part 4 opens with the valley seen from the side (was the end of part 2): why the low winter sun never reaches the square → mirrors
  if (!/^p4\.(open|build)/.test(process.env.FROM || '')) {
  await waitBeat('p4.valley', 40000); await arrived(); await pg.waitForTimeout(1200); await shot('p4-valley');
  { const t = await pg.evaluate(() => document.getElementById('ptitle')?.textContent || ''); if (!/חלק 4/.test(t)) errs.push('p4.valley title is not part 4: ' + t); else log('p4.valley title:', t.slice(-30)); }
  await thorBtn(); await thorBtn(); await tool('meter'); await hot('square'); await pg.waitForTimeout(500);
  const sunDrag = async (x, y) => { const s0 = await center('.spr[data-id="sun"]'); await pg.mouse.move(...s0); await pg.mouse.down(); await pg.mouse.move(W * x / 100, H * y / 100, { steps: 15 }); await pg.mouse.up(); await pg.waitForTimeout(600); };
  await sunDrag(28, 13); await shot('p4-sun-high'); await thorBtn(); await sunDrag(8, 52); await click('.spr[data-id="sun"]'); await pg.locator('#pw').fill('5'); await pg.waitForTimeout(800); await shot('p4-sun-boost'); await thorBtn();
  await pg.waitForTimeout(600); await shot('p4-bridge'); await thorBtn(); log('valley done (part 4 opening), summary', JSON.stringify(await pg.evaluate(() => Object.keys(__g.st.flags.summary || {}))));
  }
  await waitBeat('p4.open', 40000); await cvHidden('p4.open', 'p4'); await arrived(); await pg.waitForTimeout(1200); await shot('p4-open'); await thorBtn(); await tool('meter'); await hot('square'); await thorBtn();
  await click('.pop .opts >> nth=0 >> .opt >> nth=0'); await click('#rs .opt[data-i="0"]'); await click('#gSave');
  await waitBeat('p4.build'); log('kit before part 4:', JSON.stringify(await pg.evaluate(() => __g.st.flags.kit || {}))); await arrived(); await pg.waitForTimeout(1200); await guessPick(2); await pg.waitForTimeout(500); await shot('p4-build');
  // part 4, rebuilt (concept A, 2026-11-19): place a mirror on a sunny ledge, aim it with the arrows, move the hour, the motor holds the light
  await hot('pad3'); await pg.waitForTimeout(600); log('dark ledge tried');
  await hot('ledge'); await pg.locator('#tr').waitFor({ timeout: 10000 }); await shot('p4-mirror');
  const sp = () => pg.evaluate(() => { const M = W3.world.mirrors[__g.SC.s.sel], q = W3.square; return M.hit ? { dx: M.hit.x - q.x, dz: M.hit.z - q.z, hits: __g.SC.s.hits } : { dx: 99, dz: 99, hits: 0 }; });
  let s4 = await sp(); for (let i = 0; i < 80 && !s4.hits; i++) { const id = Math.abs(s4.dx) > 1 ? (s4.dx > 0 ? '#tl' : '#tr') : (s4.dz > 0 ? '#tu' : '#td'); await click(id, { after: 90 }); s4 = await sp(); }
  log('square lit:', s4.hits); await click('.pop .x').catch(() => {}); await pg.waitForTimeout(800); await shot('p4-lit');
  await pg.locator('#hour').waitFor({ state: 'visible', timeout: 15000 }); { /* round 21: no cloud, no snow; the slider ends at 13:45; step the hour on until the spot leaves the square (the lost state) */ for (const h of ['12.5', '12.75', '13', '13.25', '13.5', '13.75']) { await pg.locator('#hour').fill(h); await pg.waitForTimeout(500); if (!(await pg.evaluate(() => __g.SC.s.hits))) break; } } await pg.waitForTimeout(1000); await shot('p4-lost');
  // round 20: the motor is an explicit student step: the spot ran off → the caption says why → press the big switch → the clock runs, the mirror turns, the spot stays
  await pg.locator('#motB').waitFor({ state: 'visible', timeout: 12000 });
  { const c = await pg.evaluate(() => ({ k: document.getElementById('mtn4')?.dataset.k, t: document.getElementById('mtn4')?.textContent || '', hits: __g.SC.s.hits, motor: __g.SC.s.motor })); log('before the motor:', JSON.stringify(c)); if (c.hits || c.motor || !/lost/.test(c.k || '')) errs.push('p4 before the motor: ' + JSON.stringify(c)); }
  { const t0 = await pg.evaluate(() => W3.world.mirrors.map(M => +M.turn.toFixed(2)));
    await pg.locator('#motB').click(); const samples = [];
    for (let i = 0; i < 24; i++) { await pg.waitForTimeout(500); const r = await pg.evaluate(() => ({ h: __g.SC.s.hour, hits: __g.SC.s.hits, run: !!__g.SC.s.running, done: !!__g.SC.s.ranMotor, k: document.getElementById('mtn4')?.dataset.k, beat: document.body.dataset.beat, snow: __g.SC.s.snow, cloud: __g.SC.s.cloud, held: !!document.querySelector('#act-0') })); samples.push(r); if (r.done || r.beat !== 'p4.build') break; }
    const t1 = await pg.evaluate(() => W3.world.mirrors.map(M => +M.turn.toFixed(2))); const runS = samples.filter(s => s.run); if (samples.some(s => s.cloud || s.snow >= 0)) errs.push('p4: a cloud or snow came (they are out since round 21)');
    log('motor run:', samples.map(s => `${s.h?.toFixed?.(2)}:${s.hits}${s.k?.[0] || ''}`).join(' '), '| turn', JSON.stringify(t0), '→', JSON.stringify(t1), '| label', await pg.evaluate(() => document.querySelector('#motB span')?.textContent));
    if (samples.some(s => s.run && s.cloud)) errs.push('p4 motor: a cloud came during the motor run'); if (!runS.length || runS.some(s => !s.hits)) errs.push('p4 motor run: spot left the square ' + JSON.stringify(samples.slice(0, 6)));
    if (!samples.some(s => s.k === 'motor')) errs.push('p4 motor: the mountain caption never said what the motor does');
    if (JSON.stringify(t0) === JSON.stringify(t1)) errs.push('p4 motor: the mirrors did not turn'); }
  await shot('p4-motor'); log('motor on, mirrors lit:', await pg.evaluate(() => W3.world.mirrors.map(M => M.on + '/' + !!M.hit).join(' ')), 'hits', await pg.evaluate(() => __g.SC?.s?.hits));
  for (let i = 0; i < 20 && await pg.evaluate(() => document.body.dataset.beat) === 'p4.build'; i++) { const sn = await pg.evaluate(() => __g.SC.s.snow); if (sn >= 0) await hot('ledge', { force: true }); if (await pg.locator('#act-0').count()) { await thorBtn(); break; } await pg.waitForTimeout(1200); }
  await shot('p4-held');
  await waitBeat('p4.mirror'); await shot('p4-mirror-concept'); await click('#kGo');
  await waitBeat('p4.table'); await shot('p4-table'); await click('#tGo');
  await waitBeat('p4.path'); await pg.locator('.pop #bank .opt').first().waitFor(); await bankOrder('p4.path');for (const [w, k] of [['ישר', 0], ['המראה', 1], ['הכיכר', 2]]) { await click(`.pop #bank .opt:text-is("${w}")`); await click(`.slot[data-k="${k}"]`); } await click('#fChk', { after: 1400 });
  await waitBeat('p4.sustain'); for (const c of C4.p4.sustain.cards) { await click(`.sc[data-id="${c.id}"]`); await click(`.col[data-col="${c.col}"]`); } await pg.waitForTimeout(900); await click('#sGo');
  await waitBeat('p4.real'); await pg.waitForTimeout(1500); await shot('p4-real'); await click('.pop .opt[data-i="0"]', { after: 1600 });
  await waitBeat('p4.practice'); for (let q = 0; q < 2; q++) { await click('.pop .opt[data-i="0"]'); await click('#pGo'); }
  await waitBeat('p4.stamp'); await cvHidden('p4.stamp start', 'p4'); await cvCheck('p4', true); await pg.waitForTimeout(500); log('PART 4 DONE');
  // ---- the closing
  // round 21 (item 13): the closing comparison (end.compare) is out of the flow; the stamp is followed by the film
  if (await pg.evaluate(() => __g.beats().some(b => b.id === 'end.compare'))) errs.push('end.compare is still in the flow');
  await waitBeat('end.film'); await cvHidden('end.film', 'p4'); await pg.waitForTimeout(2500); await shot('end-film'); await click('#fSkip');
  await waitBeat('end.quiz'); await pg.locator('#qGo').first().waitFor({ state: 'attached', timeout: 20000 }); await pg.waitForTimeout(4500); await click('#qGo', { force: true, t: 30000 });
  for (const [n, q] of CE.end.quiz.entries()) { for (const r of q.right) await click(`.full .opt[data-i="${r}"]`, { after: 150 }); if (n === 1 || n === 4 || n === 6) await shot('quiz-' + (n + 1)); await click('#qChk'); await click('#qNext'); }
  await waitBeat('end.final'); await pg.locator('#lnX').first().waitFor({ timeout: 25000 }); await pg.waitForTimeout(1800);
  { const LN = await pg.evaluate(() => { const c = document.querySelector('.card.learn'); return { cards: c.querySelectorAll('.lnd .evc').length, perDiscovery: [...c.querySelectorAll('.lnd')].map(s => s.querySelectorAll('.evc,.lnp4').length), photos: c.querySelectorAll('.lnd .evp img:not(.ic)').length, bars: c.querySelectorAll('.lnr:not(.lnax)').length, tiles: [...c.querySelectorAll('.lnt')].map(t => t.innerText.replace(/\s+/g, ' ')), ideas: [...c.querySelectorAll('.lnideas .y')].map(x => x.textContent.length), scroll: [c.scrollHeight, c.clientHeight] }; });
    log('LEARN PAGE', JSON.stringify(LN)); await shot('learn-page'); if (LN.cards < 12 || LN.bars < 10 || LN.tiles.length < 4 || LN.perDiscovery.some(n => !n)) errs.push('learn page: ' + JSON.stringify(LN)); }
  await click('#lnX'); await pg.waitForTimeout(1500); await click('.pop .opt[data-i="0"]'); await shot('end-final');
  const fin = await pg.evaluate(() => ({ stars: __g.st.stars, stamps: __g.st.stamps.length, quiz: __g.st.quiz.res, finished: __g.st.finished }));
  log('END', JSON.stringify(fin)); log('STARS', JSON.stringify(await pg.evaluate(() => Object.keys(__g.st.starFor || {}).sort()))); if (!fin.finished) errs.push('not finished'); { const O = await pg.evaluate(() => [...document.querySelectorAll('.offer')].map(a => ({ id: a.id, href: a.getAttribute('href'), tgt: a.target, img: a.querySelector('img')?.naturalWidth || 0, vis: a.getBoundingClientRect().width > 0 }))); log('END offers', JSON.stringify(O)); if (O.length !== 2 || O.some(o => o.tgt !== '_blank' || !o.img || !o.vis)) errs.push('end offers: ' + JSON.stringify(O)); await shot('end-offers'); } /* round 20d */
  // every text that reached the read-aloud engine (collected under ?muted) → raw/voice/spoken.json, the input of tools/voice-lines.mjs
  { const sp = await pg.evaluate(() => [...(window.__spoken || new Map()).entries()].map(([scene, v]) => ({ scene, ...v }))); fs.mkdirSync('raw/voice', { recursive: true }); fs.writeFileSync('raw/voice/spoken.json', JSON.stringify(sp, null, 1)); log('SPOKEN', sp.length); }
  // the journal's conclusions tab: the 3 pipe drawings and the pictures of part 2 (valley) and part 4 (mirrors), as saved during this play (round 9)
  { await pg.evaluate(() => document.querySelector('.jr') || document.getElementById('jBtn').click()); await pg.waitForTimeout(500); await pg.evaluate(() => document.querySelector('.jr [data-t="concl"]').click()); await pg.waitForTimeout(500); const J = await pg.evaluate(() => ({ drawings: document.querySelectorAll('.jr .jdraw svg').length, shots: [...document.querySelectorAll('.jr img.jshot')].map(i => Math.round(i.src.length * 3 / 4 / 1024) + 'KB ' + i.naturalWidth + 'x' + i.naturalHeight) }));
    log('JOURNAL CONCL', JSON.stringify(J)); await shot('journal-concl'); if (J.drawings < 3 || J.shots.length < 2) errs.push('journal conclusions: ' + JSON.stringify(J)); }
  // the evidence cards (2026-11-20): 12 cards in parts 1-3, the proofs at the sort / end screen / quiz review, the journal's results tab, the amit-journey record
  { await pg.evaluate(() => document.querySelector('.jr [data-t="result"]').click()); await pg.waitForTimeout(600);
    const EVC = await pg.evaluate(() => ({ made: window.__ev, cards: Object.keys(__g.st.cards || {}), lines: Object.values(__g.st.cards || {}).map(c => c.line), photos: document.querySelectorAll('.jr .evc .evp img:not(.ic)').length, inJournal: document.querySelectorAll('.jr .evc').length, proofs: __g.st.proofs, nowCard: __g.st.nowCard || null, hasNow: !!__g.st.now, record: window.amitJourney?.() }));
    log('CARDS', JSON.stringify(EVC)); await shot('journal-cards');
    if (EVC.cards.length < 12) errs.push('cards: only ' + EVC.cards.length); if ((EVC.made?.low || 0) > H) errs.push('a card save button below the screen: ' + EVC.made.low); if (EVC.inJournal < 12) errs.push('journal results tab shows ' + EVC.inJournal + ' cards');
    if (!EVC.proofs?.p1sort) errs.push('no proof at the sort'); if (!Object.keys(EVC.proofs || {}).some(k => k.startsWith('quiz'))) errs.push('no proof at the quiz review'); if (EVC.hasNow && !EVC.nowCard) errs.push('no card at the end screen');
    const R = EVC.record?.games?.['rjukan-light']; if (!R || !R.tools?.length || !R.stars) errs.push('amit-journey record: ' + JSON.stringify(EVC.record)); }
  { const P = await pg.evaluate(() => window.__pos); log('RIGHT AT PLACE 1:', P.filter(p => p.at === 0).length, 'of', P.length, '·', JSON.stringify(P.map(p => p.at + 1 + '/' + p.of))); }
  await done();
  };
  // ---- the free order (merge build): the mission card, the square, its edge, every part-1 door in and out once, then the parts in ORDER, then the cable car
  await waitBeat('p1.explore'); await click('#mGo'); await waitWalk('first'); await shot('hub');
  if (!(await pg.evaluate(() => document.querySelector('.hot[data-id="cable"]') && document.querySelector('.hot[data-id="kids"]')))) errs.push('no cable car or kids door on the square');
  await edgeWalk(); await shot('after-edge');
  for (const id of ['restaurant', 'street', 'house']) await inOut(id);
  { await steer(...(await pg.evaluate(() => __walk.DOOR.cable.at)), 1.1); await pg.waitForTimeout(500); const r = await pg.evaluate(() => ({ t: document.querySelector('.thor .bub')?.textContent || '', beat: document.body.dataset.beat })); log('cable car while locked:', r.t.slice(0, 80)); if (!/הרכבל/.test(r.t)) errs.push('the locked cable car said nothing: ' + JSON.stringify(r)); await shot('cable-locked'); await pg.keyboard.press('Enter'); await pg.waitForTimeout(800); if ((await pg.evaluate(() => document.body.dataset.beat)) !== 'p1.explore') errs.push('the locked cable car let her through'); }
  const P1BLOCK = { R: ['restaurant', PR], S: ['street', PS], H: ['house', PH] };
  for (const t of ORDER) {
    log('==== ORDER STEP', t);
    if (P1BLOCK[t]) { const [door, play] = P1BLOCK[t]; await walkDoor(door); await play();
      if (await allSeven()) { await P1TAIL(); log('PART 1 DONE'); } else { await pg.waitForFunction(() => __g.SC?.def.id === 'hub', null, { timeout: 20000 }); } }
    else if (t === '2') { await walkDoor('grocery'); await BOOM(); await P2(); }
    else if (t === '3') { await walkDoor('kids'); await P3(); }
    await waitWalk('after ' + t, 60000);
  }
  { const r = await pg.evaluate(() => ({ parts: __g.st.partsDone, line: document.querySelector('.task3d')?.textContent || '' })); log('all three done:', JSON.stringify(r)); if (!r.parts.p1 || !r.parts.p2 || !r.parts.p3) errs.push('parts not done: ' + JSON.stringify(r)); }
  await walkDoor('cable'); log('to the mountain; doors', ST.doors.join(' '));
  await P4END();
} catch (e) { log('STUCK', e.message.split('\n').slice(0, 12).join(' | ')); log('AT', JSON.stringify(await pg.evaluate(() => { const a = document.querySelector('#act-0'); if (!a) return 'no #act-0'; const r = a.getBoundingClientRect(), x = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); const chain = []; for (let e = a; e && e !== document.body; e = e.parentElement) { const c = getComputedStyle(e); chain.push(`${e.tagName}.${e.className}#${e.id} vis=${c.visibility} op=${c.opacity} disp=${c.display} z=${c.zIndex}${e.hidden ? ' HIDDEN' : ''}`); } return { r: [r.left, r.top, r.width, r.height].map(Math.round), top: x && (x.tagName + '.' + x.className + '#' + x.id), chain, body: document.body.className }; }))); log('STATE', JSON.stringify(await pg.evaluate(() => ({ s: Object.fromEntries(Object.entries(globalThis.__g?.SC?.s || {}).filter(([, v]) => typeof v !== 'object' || v === null)), held: document.body.className, cards: [...document.querySelectorAll('.pop, .full, .thor, .toast, .chip')].filter(e => e.offsetParent !== null).map(e => e.className + ': ' + e.textContent.trim().slice(0, 70)) })).catch(e => 'no state: ' + e.message)).slice(0, 1500)); await shot('stuck'); await pg.screenshot({ path: 'raw/r13/stuck-last.png' }).catch(() => {}); console.log('beat:', await pg.evaluate(() => document.body.dataset.beat)); await done(false); }

