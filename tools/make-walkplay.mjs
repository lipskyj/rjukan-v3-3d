// node tools/make-walkplay.mjs → tools/walkplay.mjs: the walking bot of the merge build (2026-12-10), made from tools/play3d.mjs.
// play3d plays the old fixed order; walkplay keeps its part players word for word as functions and calls them in the order ORDER gives,
// walking Ingrid with the keys from door to door. Run it again when play3d.mjs changes.
import fs from 'node:fs';
const L = fs.readFileSync('tools/play3d.mjs', 'utf8').split('\n'), seg = (a, b) => L.slice(a - 1, b).join('\n');
const head = seg(1, 70).replace("UPTO = process.argv[4] || 'p1';", "UPTO = 'all', ORDER = (process.env.ORDER || 'R,S,H,2,3').split(',');")
  .replace("const out = `raw/play/${W}`;", "const out = `raw/walkplay/${W}x${H}-${ORDER.join('')}`;");
if (!head.includes('ORDER =') || !head.includes('raw/walkplay')) throw new Error('play3d header changed');
const R = seg(95, 109).replace("await hot('restaurant'); ", '').replace(/^(\s*)(await click\('#tray \.slot\[data-id="sign"\]'.*)$/m, '$1if (!(await pg.evaluate(() => __g.st.found.sign))) { $2\n$1}'); // the tray "?" clue needs the sign still unfound
const walk = `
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
    if (!last || Math.hypot(s.P.x - last.x, s.P.z - last.z) > .02) { last = s.P; lastT = Date.now(); } else if (Date.now() - lastT > 3000) { await press(new Set()); throw new Error(\`STUCK walking: no move for 3 s with keys held, at \${(s.P.x * 10).toFixed(1)},\${(s.P.z * 10).toFixed(1)} m toward \${tx},\${tz}\`); }
    if (Date.now() - t0 > cap) { await press(new Set()); throw new Error(\`walking to \${tx},\${tz} took over \${cap / 1000} s\`); }
    await pg.waitForTimeout(110); } }
const DOORS = { restaurant: [7.5, 3.5], house: [-11, -18.5], street: [4.1, -25], grocery: [10, -9.5], kids: [-2.5, -1.5], cable: [7.5, 11] };
// walk to a door through the middle of the plaza, check that its pin is lit, and go in with Enter
async function walkDoor(id) { await waitWalk('before ' + id); const s = await wstate(), [x, z] = await pg.evaluate(i => __walk.DOOR[i].at, id); // the game's own door points (moved in playtest 1)
  if (Math.hypot(s.P.x * 10 - x, s.P.z * 10 - z) > 12) await steer(0, -4, 1.5);
  await steer(x, z, 1.1); await pg.waitForTimeout(300); const n = await pg.evaluate(() => __walk.near);
  if (n !== id) throw new Error(\`at the \${id} door but the lit door is \${n}\`);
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
`;
const body = `
  ${seg(72, 75).trim()}
${seg(77, 91)}
${seg(92, 92)}
  const PR = async () => {
${R}
  };
  const PS = async () => {
${seg(111, 115).replace("await hot('street'); ", '')}
  };
  const PH = async () => {
${seg(117, 138).replace("await hot('house'); ", '')}
  };
  const P1TAIL = async () => {
${seg(139, 145)}
  };
  const BOOM = async () => {
${seg(146, 146)}
  };
  const P2 = async () => {
${seg(153, 168)}
  };
  const P3 = async () => {
${seg(173, 190)}
  };
  const P4END = async () => {
${seg(193, 260)}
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
`;
const tail = seg(261, L.length);
fs.writeFileSync('tools/walkplay.mjs', `${head}\n${walk}\ntry {${body}${tail}\n`);
// check the result parses (2026-12-10: a `}` appended after a line's // comment left the restaurant player open and the whole walk inside it, never called)
{ const { execFileSync } = await import('node:child_process'); execFileSync(process.execPath, ['--check', 'tools/walkplay.mjs'], { stdio: 'inherit' }); }
console.log('tools/walkplay.mjs written', fs.statSync('tools/walkplay.mjs').size, 'bytes');
