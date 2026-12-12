// the square in 3D: the hot spots sit on the real houses (café = the restaurant, white house = the grocery, red house, the lane to the street), the moon and the sunlit tops
const V3 = (x, y, z) => new W3.THREE.Vector3(x, y, z);
const HUB3 = () => { const O = W3.outdoor; return { restaurant: { p3: O.cafe, r: .75 }, grocery: { p3: O.grocery, r: .7 }, house: { p3: O.red, r: .7 }, street: { p3: V3(0, W3.H(0, -8.2) + .2, -8.2), r: .38 },
  moon: { p3: () => W3.world.moon.position, px: 30 }, peaks: { p3: V3(-6, W3.H(-6, -66) + 4, -66), r: 9 } }; };
let hintShown = false;
function dragHint() { if (hintShown) return; hintShown = true; const h = document.createElement('div'); h.className = 'hint3d'; h.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" style="vertical-align:-4px;margin-inline-end:6px" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 12h10M7 12l3-3M7 12l3 3M17 12l-3-3M17 12l-3 3"/></svg>גוררים כדי להסתכל מסביב`; document.body.append(h); setTimeout(() => { h.style.opacity = 0; setTimeout(() => h.remove(), 700); }, 7000); }
function hubScene(mode) { // mode: 'roam' (small popups only) | 'explore' (doors into the scenes) | 'boom'
  NAV.back = null; setTitle(P1.title, P1.sub); const HB = HUB3();
  const hots = P1.hub.roam.map(r => ({ id: r.id, label: r.label, ...HB[r.id], on: (b, S) => hubClick(r, b, S, mode) }));
  const lux = (S, x, y) => { const h = W3.pick(x, y, stage); if (!h) return 0.4; const d = h.point.distanceTo(W3.outdoor.cafe); return 1.6 + (d < 1.6 ? 6 * (1 - d / 1.6) : 0); };
  const S = scene({ id: 'hub', place: mode === 'boom' ? 'squareBoom' : 'square', hots, lux,
    onTool: (k, p, S) => { if (k === 'meter' && S.s.measuring) { S.s.measuring(p); return true; } return false; } });
  W3.outdoor.smoke(mode === 'boom'); dragHint();
  return S;
}
function hubClick(r, b, S, mode) {
  if (S.s.roamSeen) S.s.roamSeen.add(r.id);
  if (mode === 'explore' && ['restaurant', 'street', 'house', 'moon'].includes(r.id)) return go({ restaurant: restaurant, street: street, house: room, moon: room }[r.id]);
  if (mode === 'boom' && r.id === 'grocery') return S.s.boomFound?.();
  pop(`<h3>${esc(r.label)}</h3><p>${esc(r.text)}</p>` + (mode === 'explore' && r.id === 'grocery' ? `<p class="hint">${esc(P1.hub.enter.grocery)}</p>` : ''), { at: b });
}
//==SPLIT==
// ---------- the restaurant (the café): candle, bulbs + generator, the torch, the dark nook with the cat — a real 3D room ----------
function restaurant() {
  const RT = P1.restaurant, R3 = W3.rooms.restaurant, s0 = { bulbs: [1, 1, 1], candle: 1, gen: 1, unplugged: false, measured: {} };
  const lit = s => s.gen ? s.bulbs.reduce((a, b) => a + b, 0) / 3 : 0;
  const pop1 = (h, b) => pop(`<h3>${esc(h.label)}</h3><p>${esc(h.text)}</p>`, { at: b });
  const hots = [
    ...R3.bulbAt.map((p, i) => ({ id: 'bulb' + i, label: IT.bulbs.label, p3: p, r: .17, round: true, on: (b, S) => bulbClick(i, b, S) })),
    { id: 'candle', measure: true, label: IT.candle.label, p3: () => R3.candleAt, r: .13, on: (b, S) => candleClick(b, S) },
    { id: 'gen', label: RT.gen.label, p3: () => R3.genAt, r: .42, on: (b, S) => genClick(b, S) },
    ...(st.tools.torch ? [] : [{ id: 'torch', label: RT.torch.label, p3: R3.torchAt, r: .15, on: async (b, S) => { S.dropHot('torch'); if (R3.torchModel) R3.torchModel.visible = false; const p = pop(`<h3><img src="${A('t-torch')}" alt="">${esc(RT.torch.label)}</h3><p>${esc(RT.torch.text)}</p>`, { at: b }); await giveTool('torch', b); setTimeout(() => p.close(), 1400); } }]),
    { id: 'corner', label: RT.corner.label, p3: R3.cornerAt, r: .55, on: () => { closePops(); corner(); NAV.back = () => { closePops(); go(restaurant); }; } },
    { id: 'plates', label: RT.decor[0].label, p3: R3.platesAt, r: .45, on: b => pop1(RT.decor[0], b) },
    { id: 'window', label: RT.decor[1].label, p3: R3.windowAt, r: .8, on: b => pop1(RT.decor[1], b) },
    { id: 'kitchen', label: RT.decor[2].label, p3: R3.kitchen, r: .55, on: b => pop1(RT.decor[2], b) }
  ];
  if (st.tools.torch && R3.torchModel) R3.torchModel.visible = false;
  const where3 = p => { const nC = p.distanceTo(R3.candleAt) < .45, nB = !nC && R3.bulbAt.some(b => Math.hypot(p.x - b.x, p.z - b.z) < .9 && p.y < 1.3); return { nC, nB }; };
  const S = scene({ id: 'restaurant', place: 'restaurant', go: { via: [[3.9, -6.75, Math.PI + .1, .02]] }, hots,
    lux: (S, x, y) => { const h = W3.pick(x, y, stage); return h ? R3.luxAt(h.point) : .2; },
    onTool: (k, p, S) => { if (k !== 'meter') return false; const h = W3.pick(p.x, p.y, stage), pt3 = h ? h.point : R3.windowAt, { nC, nB } = where3(pt3); const lux = R3.luxAt(pt3);
      const where = nC ? IT.candle.where : nB ? IT.bulbs.where : RT.window ? P1.restaurant.decor[1].label : '';
      measure(`${where || 'במסעדה'}${S.s.gen && lit(S.s) > 0 ? '' : ' (נורות כבויות)'}`, lux, nC ? 'candle' : nB ? 'bulbs' : null);
      if (nC && lit(S.s) === 0 && S.s.candle) S.s.measured.candleDark = true; S.s.check?.(); return true; },
    enter: S => { S.s = s0; R3.s = s0; R3.dimNook = false; R3.setLights(); } });
  const upd = () => { R3.setLights(); S.s.check?.(); };
  function bulbClick(i, b, S) { if (!st.found.bulbs) { findAndGuess('bulbs', b); return; } S.s.bulbs[i] ^= 1; candleHint?.reset(); upd(); }
  let candleHint = null;
  async function candleClick(b, S) { if (!st.found.candle || !st.guesses.candle) { const g = await findAndGuess('candle', b); if (g == null || st.done.candle) return; candleHint = idleHint(10000, () => !st.done.candle && thor(IT.candle.hint)); return; }
    S.s.candle ^= 1; upd(); }
  async function genClick(b, S) { const G = RT.gen;
    if (!st.found.bulbs) { await findAndGuess('bulbs', b); if (!st.guesses.bulbs) return; }
    if (!st.guesses.bulbs) { await guessWith(ITEMS.bulbs, b); if (!st.guesses.bulbs) return; }
    const p = pop(`<h3><img src="${A('generator')}" alt="">${esc(G.title)}</h3>${G.lines.map(l => `<p style="font-size:17px">${md(l)}</p>`).join('')}<div class="row"><button class="btn sun" id="plug">${esc(S.s.gen ? IT.bulbs.unplug : IT.bulbs.plug)}</button></div>`, { at: b, wide: true });
    $('#plug', p).onclick = () => { S.s.gen ^= 1; if (!S.s.gen) S.s.unplugged = true; $('#plug', p).textContent = S.s.gen ? IT.bulbs.unplug : IT.bulbs.plug; upd(); }; }
  S.s.check = async () => {
    // the candle: all bulbs off (or the generator off) while it burns, and a reading by the candle in that dark
    if (st.guesses.candle && !st.done.candle && !S.s.busyC && lit(S.s) === 0 && S.s.candle) {
      if (!S.s.measured.candleDark) { if (!S.s.saidC) { S.s.saidC = 1; candleHint?.cancel(); needTool('meter', IT.candle.measureHint) && thor(IT.candle.measureHint); } return; }
      S.s.busyC = 1; candleHint?.cancel(); closePops(); await closeItem('candle', IT.candle.result, S.hot('candle')); thorHide(); }
    // the bulbs: unplugged once, then plugged back in
    if (st.guesses.bulbs && !st.done.bulbs && !S.s.busyB && S.s.unplugged && S.s.gen && lit(S.s) > 0) { S.s.busyB = 1; await wait(700); closePops(); await closeItem('bulbs', IT.bulbs.result, S.hot('gen')); thorHide(); }
  };
}
// the dark nook, close up: only the torch shows anything, and then only the cat's eyes (they send its light back)
function corner() {
  const CT = IT.cat, R3 = W3.rooms.restaurant; let lastLit = 0, everLit = false, busy = false, hint = null;
  const S = scene({ id: 'corner', place: 'corner', hots: [{ id: 'cat', quiet: true, tip: false, label: P1.restaurant.corner.label, p3: () => R3.catAt.clone().add(V3(0, .22, 0)), r: .42, on: async b => { if (!st.found.cat || !st.guesses.cat) { await findAndGuess('cat', b); if (st.guesses.cat) startHint(); } } }],
    enter: S => { R3.dimNook = true; R3.setLights(); }, leave: () => { R3.dimNook = false; R3.setLights(); R3.eyes?.forEach(e => e.material.opacity = 0); } });
  const eyeTick = () => { if (S.gone || !R3.eyes) return; const ew = R3.eyeWorld(), hit = held === 'torch' ? Math.max(...ew.map(p => W3.torchHits(p, 6))) : 0;
    R3.eyes.forEach(e => { e.material.opacity = Math.min(1, hit * 2.2); e.scale.setScalar(.05 + hit * .05); });
    if (hit > .05) { lastLit = Date.now(); everLit = true; }
    if (!st.done.cat && st.guesses.cat && everLit && !busy && Date.now() - lastLit > 1500) done(); };
  W3.frame.push(eyeTick); const off = S.leave; S.leave = () => { const i = W3.frame.indexOf(eyeTick); if (i >= 0) W3.frame.splice(i, 1); off(); };
  function startHint() { hint = idleHint(12000, () => { if (st.done.cat) return; st.tools.torch ? needTool('torch') : thor(CT.hintTorch); }); toolHooks.push(k => k === 'draw' && hint?.cancel()); }
  if (st.guesses.cat && !st.done.cat) startHint();
  async function done() { busy = true; await wait(400); closePops(); await closeItem('cat', CT.result, S.hot('cat')); thorHide(); }
}

// ---------- the end of the street (a walk up the lane and along the north street): the car's headlights and the road sign ----------
function street() {
  const SI = IT.sign, O = W3.outdoor; let hint = null;
  const S = scene({ id: 'street', place: 'street', go: { via: [[0, -6.6, Math.PI, .02], [.2, -9.45, Math.PI / 2, .02]] }, hots: [
      { id: 'car', label: P1.street.car, p3: O.carHit, r: .2, on: b => carClick(b) },
      { id: 'sign', measure: true, label: P1.street.sign, p3: O.signPos, r: .075, min: 34, on: b => signClick(b) }],
    lux: (S, x, y) => { const h = W3.pick(x, y, stage); if (!h) return .3; const atSign = h.point.distanceTo(O.signPos) < .25; return (atSign ? O.carLux(O.signPos) : O.carLux(h.point) * .6) + .3; },
    onTool: (k, p, S) => { if (k !== 'meter') return false; const h = W3.pick(p.x, p.y, stage), atSign = !!h && h.point.distanceTo(O.signPos) < .3; const lux = S.luxAt(p.x, p.y);
      measure(atSign ? SI.where + (S.s.lights ? '' : ' (פנסים כבויים)') : 'ברחוב', lux, atSign ? 'sign' : null); if (atSign && !S.s.lights) S.s.readDark = true; check(); return true; },
    enter: S => { S.s.lights = 1; O.setLights(true); } });
  async function carClick(b) {
    if (!st.found.car) { found('car'); const p = pop(head(ITEMS.car), { at: b }); await p.closed; return ask(b); }
    if (!st.guesses.sign) return ask(b);
    S.s.lights ^= 1; O.setLights(!!S.s.lights); hint?.cancel(); check(); }
  async function signClick(b) { if (!st.found.sign) { found('sign'); const p = pop(`${head(ITEMS.sign)}<img src="${A('i-sign')}" alt="" style="width:160px;align-self:center">`, { at: b }); await p.closed; } ask(b); }
  async function ask(b) { if (!(st.found.car && st.found.sign) || st.guesses.sign) return; await guessWith(ITEMS.sign, b); if (st.guesses.sign) hint = idleHint(10000, () => !st.done.sign && thor(SI.hint)); }
  let busy = false;
  async function check() { if (busy || st.done.sign || !st.guesses.sign || S.s.lights) return;
    if (!S.s.readDark) { if (!S.s.said) { S.s.said = 1; needTool('meter', SI.measureHint) && thor(SI.measureHint); } return; }
    busy = true; closePops(); result(ITEMS.car, SI.carResult, true); st.concl.car = SI.carWhy; jWrite('concl', 'car'); finish('car');
    await closeItem('sign', SI.result, S.hot('sign')); thorHide(); }
}

// ---------- the girl's room upstairs in the red house: the moon, the curtain, the binoculars; the plankton jar and the microscope ----------
function room() {
  const MO = IT.moon, PL = IT.plankton, RO = P1.room, R3 = W3.rooms.room; let mHint = null, pHint = null;
  const S = scene({ id: 'room', place: 'room', go: { via: [[-7.55, -4.62, -Math.PI / 2, .08]] }, hots: [
      { id: 'moon', label: IT.moon.label, p3: () => R3.moonAt, r: .12, min: 30, round: true, on: b => moonClick(b) },
      { id: 'patch', measure: true, tip: false, label: IT.moon.label, p3: () => R3.patchAt, r: .42, on: b => moonClick(b) },
      ...(st.tools.binoc ? [] : [{ id: 'binoc', label: RO.binoc.label, p3: () => R3.sillAt, r: .12, on: async b => { S.dropHot('binoc'); S.s.binoc = 1; if (R3.binocModel) R3.binocModel.visible = false; await giveTool('binoc', b); } }]),
      ...(st.tools.micro ? [] : [{ id: 'micro', label: RO.micro.label, p3: () => R3.microAt, r: .15, on: async b => { S.dropHot('micro'); if (R3.microModel) R3.microModel.visible = false; await giveTool('micro', b); } }]),
      { id: 'jar', label: IT.plankton.label, p3: () => R3.jarAt, r: .13, on: (b, S, e) => jarClick(b, e) },
      { id: 'curtain', label: RO.curtain, tip: false, quiet: true, p3: () => R3.curtainAt(), r: .3, ay: 2.2 },
      { id: 'drawings', label: RO.drawings.label, p3: () => R3.drawAt, r: .45, on: b => pop(`<h3>${esc(RO.drawings.label)}</h3><p>${esc(RO.drawings.text)}</p>`, { at: b }) }],
    lux: (S, x, y) => { const h = W3.pick(x, y, stage); return h ? R3.luxAt(h.point) : .03; },
    onTool: (k, p, S, e, h) => {
      const hit = W3.pick(p.x, p.y, stage), q = hit?.point, onP = !!q && q.y < .3 && Math.hypot(q.x - R3.patchAt.x, q.z - R3.patchAt.z) < .6, atJar = !!q && q.distanceTo(R3.jarAt) < .3;
      if (k === 'meter') { const lux = q ? R3.luxAt(q) : .03; measure(onP ? MO.where + (S.s.cur > .8 ? ' (וילון סגור)' : ' (וילון פתוח)') : atJar ? 'ליד הצנצנת' : 'בחדר', lux, onP ? 'moon' : atJar ? 'plankton' : null); if (onP && S.s.cur > .8) S.s.readClosed = true; check(); return true; }
      if (k === 'binoc') { const m = W3.project(R3.moonAt, stage); if (h?.id === 'moon' || Math.hypot(p.x - m.x, (p.y - m.y) * .56) < 9) { moonLook(); return true; } }
      if (k === 'micro' && (h?.id === 'jar' || atJar)) { microLook(); return true; }
      return false; },
    enter: S => { S.s = { cur: 0, glow: 0 }; R3.s = S.s; R3.setCur(0); if (st.tools.binoc && R3.binocModel) R3.binocModel.visible = false; if (st.tools.micro && R3.microModel) R3.microModel.visible = false; } });
  // the curtain: drag it across the window (a real cloth in the 3D room; it really blocks the moonlight)
  const cur = S.hot('curtain'); cur.style.touchAction = 'none'; cur.style.cursor = 'ew-resize';
  const setCur = v => { S.s.cur = Math.max(0, Math.min(1, v)); R3.setCur(S.s.cur); };
  cur.onpointerdown = e => { if (!st.guesses.moon) { e.preventDefault(); moonClick(S.hot('patch')); return; } cur.setPointerCapture(e.pointerId); mHint?.cancel(); const x0 = e.clientX, c0 = S.s.cur, w = stage.getBoundingClientRect().width;
    cur.onpointermove = ev => setCur(c0 + (x0 - ev.clientX) / (w * .22)); cur.onpointerup = () => { cur.onpointermove = null; check(); }; };
  async function moonClick(b) { if (!st.guesses.moon) { await findAndGuess('moon', b); if (st.guesses.moon) mHint = idleHint(10000, () => !st.done.moon && thor(MO.hint)); return; }
    if (held === 'binoc' && b === S.hot('moon')) return moonLook(); }
  // the binoculars: we really look out of the red house's window, at the moon and then at the sunlit mountain tops
  async function moonLook() { if (!st.guesses.moon) return moonClick(S.hot('moon')); if (S.s.cur > .5) { thor(MO.hint.replace('נגרור', 'נפתח')); return; }
    if (S.s.looking) return; S.s.looking = true; closePops();
    await W3.binoculars(R3.from, MO.look.map(l => l.t), U.close);
    S.s.looking = false; S.s.looked = true; check(); }
  // the jar: drag it from side to side to shake it; the glow follows the shaking and fades
  let lastX = null; const decay = setInterval(() => { if (S.gone) return clearInterval(decay); if (S.s.glow > 0) { S.s.glow = Math.max(0, S.s.glow - .04); } R3.sway = (R3.sway || 0) * .85; }, 80);
  async function jarClick(b, e) { if (!st.guesses.plankton) { await findAndGuess('plankton', b); if (st.guesses.plankton) pHint = idleHint(10000, () => !st.done.plankton && !S.s.shaken && thor(PL.hint)); } }
  const jarB = S.hot('jar'); jarB.style.touchAction = 'none';
  jarB.addEventListener('pointerdown', e => { if (!st.guesses.plankton || held === 'micro') return; jarB.setPointerCapture(e.pointerId); lastX = e.clientX;
    jarB.onpointermove = ev => { const dx = ev.clientX - lastX, d = Math.abs(dx); lastX = ev.clientX; R3.sway = Math.max(-.35, Math.min(.35, (R3.sway || 0) + dx * .004)); S.s.glow = Math.min(1, S.s.glow + d / 120); if (S.s.glow > .6 && !S.s.shaken) { S.s.shaken = true; pHint?.cancel(); setTimeout(() => !st.done.plankton && !S.s.microed && (st.tools.micro ? needTool('micro') && 0 : thor(PL.microHint)), 1500); } };
    jarB.onpointerup = () => { jarB.onpointermove = null; }; });
  function microLook() { if (!st.guesses.plankton) return;
    const f = full(`<button class="x" id="mX" aria-label="${esc(U.close)}">X</button><h2>${esc(PL.microT)}</h2><p>${esc(PL.microDo)}</p><div id="mv" style="position:relative;border-radius:50%;overflow:hidden;touch-action:none;cursor:grab;aspect-ratio:1;max-width:min(58vh,520px);margin:0 auto;box-shadow:0 0 0 10px #10141c,0 0 0 12px #3a4252"><img src="${A('micro')}" alt="פלנקטון זוהר במיקרוסקופ" style="width:100%;height:100%;object-fit:cover;display:block;filter:brightness(.18) saturate(.2)" id="mImg"></div><p id="mSay" hidden><b>${esc(PL.microSay)}</b></p>`, 'wide');
    const im = $('#mImg', f), mv = $('#mv', f); let g = 0, lx = null, said = false;
    const paint = () => im.style.filter = `brightness(${.18 + g * 1.0}) saturate(${.2 + g * .9})`;
    const t = setInterval(() => { g = Math.max(0, g - .03); paint(); }, 80);
    mv.onpointermove = e => { if (lx != null) { g = Math.min(1, g + Math.abs(e.clientX - lx) / 160 + Math.abs(e.movementY || 0) / 300); paint(); if (g > .6 && !said) { said = true; $('#mSay', f).hidden = false; S.s.microed = true; } } lx = e.clientX; };
    $('#mX', f).onclick = () => { clearInterval(t); f.close(); check(); }; }
  let busy = false;
  async function check() {
    if (st.guesses.moon && !st.done.moon && !busy) {
      if (S.s.cur > .8 && !S.s.readClosed && !S.s.saidM) { S.s.saidM = 1; mHint?.cancel(); needTool('meter', IT.candle.measureHint.replace('ליד הנר', 'על הרצפה')) && thor(IT.candle.measureHint.replace('ליד הנר', 'על הרצפה')); }
      else if (S.s.readClosed && !S.s.looked && !S.s.saidB) { S.s.saidB = 1; st.tools.binoc ? (needTool('binoc') && thor(MO.binocUse)) : thor(MO.binocHint); }
      else if (S.s.readClosed && S.s.looked) { busy = true; closePops(); await closeItem('moon', MO.result, S.hot('moon')); thorHide(); busy = false; }
    }
    if (st.guesses.plankton && !st.done.plankton && !busy && S.s.shaken && S.s.microed) { busy = true; closePops(); holster(); await closeItem('plankton', PL.result, S.hot('jar')); thorHide(); busy = false; }
  }
}

