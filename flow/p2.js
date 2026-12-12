// ---------- part 2: the burst pipes in the grocery cellar ----------
// What happened (two captions) → 10 s free look → Thor → the torch from the toolbox → each pipe: draw the guess, shine into the mouth,
// measure, see the cut-away → short conclusions → practice right away → a joke → stamp → the plumber and the ice for the lanterns (round 20: the valley moved to the start of part 4).
const P2 = C.p2, PP = P2.pipes; for (const [id, x] of Object.entries(PP)) CHAL['pipe-' + id] = x;
for (const [id, it] of Object.entries(PP)) ITEMS['pipe-' + id] = { id: 'pipe-' + id, label: it.label, icon: it.icon };
const PIDS = ['straight', 'bent', 'crack'];
// pipes on the back wall (stage %): the sprite box, the mouth where the torch goes, the far end, the crack
const p2Tray = () => trayShow(PIDS.map(id => ITEMS['pipe-' + id]));
function cellar(mode) {
  setTitle(P2.title, P2.sub); NAV.back = null; const s0 = { lit: null, boost: 1, reads: {} }, C3 = W3.rooms.cellar;
  const R3P = { jars: C3.jarsAt, apples: C3.applesAt, ice: C3.iceAt, window: C3.windowAt };
  const hots = [...P2.roam.filter(r => r.id === 'ice' || r.id === 'window').map(r => ({ /* only cards with value: the ice explains the burst pipes, the window why it is dark; jam jars and apples taken out (Jonatan 2026-11-19) */ id: r.id, label: r.label, lab: false, p3: R3P[r.id], r: r.id === 'ice' ? .45 : .32, rest: () => PIDS.some(i => st.drawings['pipe-' + i]), on: b => pop(`<h3>${esc(r.label)}</h3><p>${esc(r.text)}</p>`, { at: b }) })),
    ...PIDS.map(id => ({ id: 'p-' + id, item: 'pipe-' + id, tool: 'torch', measure: true, noTarget: true, label: PP[id].label, p3: C3.pipes[id].hot, r: .28, on: (b, S, e) => mode === 'pipes' && pipeClick(id, b, S, e) })),
    ...PIDS.map(id => ({ id: 'end-' + id, measure: true, lab: false, label: P2.where.end, p3: C3.pipes[id].endAt, r: .13, min: 30, show: () => SC?.s.lit === id, on: () => {} })),
    { id: 'crack', measure: true, lab: false, label: P2.where.crack, p3: () => C3.pipes.crack.crackAt.clone().add(V3(0, .08, 0)), r: .12, min: 30, show: () => SC?.s.lit === 'crack', on: () => {} }];
  const where3 = (p, h) => h?.id?.startsWith('end-') ? 'end' : h?.id === 'crack' ? 'crack' : (W3.pick(p.x, p.y, stage) ? C3.where(W3.pick(p.x, p.y, stage).point) : null);
  const S = scene({ id: 'cellar', place: 'cellar', next: 3, go: { via: [[7.55, -4.25, Math.PI / 2 + .3, -.15]] }, hots,
    lux: (S, x, y) => { const id = S.s.lit; if (id) { const R = S.s.vals || {}, P0 = C3.pipes[id]; return C3.luxAt(id === 'crack' && R.crackEnd != null && R.crackCrack == null ? P0.crackAt : P0.endAt); } const h = W3.pick(x, y, stage); return h ? C3.luxAt(h.point) : .05; }, // a lit pipe: the meter shows the reading still missing, at its one spot
    onTool: (k, p, S, e, h) => {
      if (k === 'torch') { const id = (h && h.id.startsWith('p-') && h.id.slice(2)) || (() => { const q = W3.pick(p.x, p.y, stage)?.point; return q && PIDS.find(id => q.distanceTo(C3.pipes[id].mouth) < .45); })(); if (id) { shine(id, S); return true; }
        if (mode === 'pipes') { /* round 22 (Jonatan 2026-12-10: thor ready for every situation): the torch clicked off a pipe mouth: the task line says what fits the state (a lit pipe waits for the meter; else the next pipe's drawing; else the torch line) */
          const lit = S.s.lit && !st.done['pipe-' + S.s.lit] ? S.s.lit : null, nx = PIDS.find(i => !st.done['pipe-' + i]);
          const t = lit ? tpl(P2.measureHint, { crack: lit === 'crack' ? P2.crackAlso : '' }) : nx ? (st.drawings['pipe-' + nx] ? P2.pipeHint : PP[nx].draw) : ''; if (t) chipTell(t); }
        return false; }
      if (k === 'meter') { const id = S.s.lit; if (!id) { measure('במרתף', S.luxAt(p.x, p.y)); if (mode === 'pipes' && PIDS.some(i => !st.done['pipe-' + i])) chipTell(P2.pipeHint); return true; } // no pipe lit yet: the task line says to light one first
        const R0 = S.s.vals || {}, w0 = where3(p, h), w = w0 === 'end' || w0 === 'crack' ? w0 : id === 'crack' && R0.crackEnd != null && R0.crackCrack == null ? 'crack' : 'end', atEnd = w === 'end', atCrack = w === 'crack'; // a click anywhere while a pipe is lit is the reading still missing (its end, or the crack)
        const P0 = C3.pipes[id], lux = atEnd ? C3.luxAt(P0.endAt) : atCrack && P0.crackAt ? C3.luxAt(P0.crackAt) : S.luxAt(p.x, p.y);
        measure(`${PP[id].label}: ${atEnd ? P2.where.end : atCrack ? P2.where.crack : 'ליד הצינור'}${id === 'bent' && S.s.boost > 1 ? ` (פנס ×${S.s.boost})` : ''}`, lux, 'pipe-' + id);
        { const R = S.s.vals ||= {}; if (atEnd) R[id + (id === 'bent' && S.s.boost > 1 ? 'Boost' : 'End')] = lux; if (atCrack) R[id + 'Crack'] = lux; pipeRead(id, S); }
        if (atEnd && !(id === 'bent' && S.s.boost > 1)) S.s.reads[id + 'End'] = 1; if (atEnd && id === 'bent' && S.s.boost > 1) S.s.reads.bentBoost = 1; if (atEnd && id === 'bent' && S.s.boost <= 1 && !S.s.saidBoost && !S.s.asking) setTimeout(() => SC === S && S.s.lit === 'bent' && boostAsk(S), 700); if (atCrack) S.s.reads[id + 'Crack'] = 1; S.s.check?.(); if (SC === S && S.s.lit === id) readFly(atCrack ? P0.crackAt : P0.endAt, atCrack || (id === 'bent' && S.s.boost > 1) ? 1 : 0); return true; }
      return false; },
    enter: S => { S.s = s0; C3.s = s0; C3.setLit(null); C3.xray(null); } });
  return S;
}
// round 19 (Jonatan 2026-11-22: "Keep, only at the bend"): the slider tests one idea, "a stronger light will get through the bend". It is offered only at the
// bent pipe, after its first dark reading, and only after a guess about it; the other pipes have one torch power
async function boostAsk(S) { if (S.s.saidBoost || S.s.asking) return; S.s.asking = true; const key = 'pipe-bent-boost'; ITEMS[key] ||= { id: key, label: PP.bent.boost, icon: PP.bent.icon };
  const g = st.guesses[key] ? 0 : await guessWith({ ...ITEMS[key], story: '', guess: { q: PP.bent.boostQ, options: PP.bent.boostOpts, match: [1] } }, S.hot('p-bent')); S.s.asking = false;
  if (g == null || SC !== S || S.s.lit !== 'bent') return; S.s.saidBoost = 1; chipTell(PP.bent.boostHint); boostPop(S); }
function boostPop(S) { if (!st.guesses['pipe-bent-boost']) return; S.s.boostP?.close?.(); const C3 = W3.rooms.cellar; const p = S.s.boostP = pop(`<p class="q">${esc(PP.bent.boost)}</p><input type="range" min="1" max="5" step="1" value="${S.s.boost}" id="boost" aria-label="${esc(PP.bent.boost)}" style="width:100%">`, { at: S.hot('p-bent') });
  $('#boost', p).oninput = e => { S.s.boost = +e.target.value; S.s.boosted = S.s.boost > 1; C3.setLit('bent', S.s.boost); }; return p; }
// the torch goes into the pipe's mouth: a real torch at the opening, aimed in; light comes out only where a straight line can get out
function shine(id, S) { if (!st.drawings['pipe-' + id]) { holster(); const key = 'pipe-' + id; found(key); trayMark(ITEMS[key]); drawGuess(id, S.hot('p-' + id)).then(ok => { if (ok) { S.s.after?.(); if (st.tools.torch) swapTool('torch'); chipTell(P2.pipeHint); } }); return; } /* round 21: the torch comes to hand by itself */ /* once the torch is out again, the line says where to shine it */ // the guess (a drawing) always comes first
  const C3 = W3.rooms.cellar; if (id !== 'bent') { S.s.boost = 1; S.s.boostP?.close?.(); S.s.boostP = null; } S.s.lit = id; C3.setLit(id, S.s.boost); holster(); // round 19: one torch power outside the bent pipe
  if (id === 'bent' && S.s.vals?.bentEnd != null) boostPop(S); // the light-strength slider comes after the first reading at the end (Jonatan 2026-11-17: boosting first left the first box empty for ever)
  if (st.tools.meter) setTimeout(() => SC === S && S.s.lit === id && !held && draw('meter'), RM ? 0 : 450); // the torch now sits in the pipe, so the free hand takes the light meter by itself (Jonatan 2026-11-19: "torch + lux measurement, not easy to handle both")
  const t = tpl(P2.measureHint, { crack: id === 'crack' ? P2.crackAlso : '' }); thor(t); chipTell(t); S.s.check?.(); pipeRead(id, S);
}
// the pipe's readings, filling in as they are taken (labels: the doc's own "בקצה הצינור" / "ליד הסדק")
function pipeRead(id, S) { if (!id) { readout(false); return; } const R = S.s.vals || {};
  if (id === 'crack') readout(true, R.crackEnd, R.crackCrack, [P2.where.end, P2.where.crack]);
  else if (id === 'bent') readout(true, R.bentEnd, R.bentBoost, [P2.where.end, `${P2.where.end} · ${PP.bent.boost}`]);
  else readout(true, R.straightEnd, null, [P2.where.end, '']); }
// the guess is a drawing: drag from the torch to draw the way the light will go
async function drawGuess(id, at) {
  const it = ITEMS['pipe-' + id], D = P2.pad;
  // one drawing card at a time, and the task line asks what the card asks (audit 2026-11-18: cards stacked, the line asked for the torch)
  closePops(); chipTell(PP[id].draw);
  const p = pop(`<h3><img src="${A(it.icon)}" alt="">${esc(it.label)}</h3><span class="tag">${esc(D.drawn)}</span><p class="q">${esc(PP[id].draw)}</p>
    <svg id="pad" viewBox="0 0 400 170" style="width:100%;background:#0d2240;border-radius:12px;touch-action:none;cursor:crosshair">${pipeSvg(id)}<g id="ink"></g></svg>
    <p class="hint" id="pHint" hidden>${esc(D.need)}</p><div class="row"><button class="btn" id="clr">${esc(D.clear)}</button><button class="btn primary" id="pSave" disabled>${esc(D.save)}</button></div>`, { at, wide: true });
  const pad = $('#pad', p), ink = $('#ink', pad); let strokes = [], cur = null;
  const P = e => { const r = pad.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 400), Math.round((e.clientY - r.top) / r.height * 170)]; };
  const paint = () => { ink.innerHTML = strokes.map(s => `<polyline points="${s.join(' ')}" fill="none" stroke="#7fd3ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#arr)"/>`).join(''); $('#pSave', p).disabled = !strokes.some(s => s.length > 3); };
  pad.onpointerdown = e => { if (strokes.length >= 3) strokes.shift(); pad.setPointerCapture(e.pointerId); cur = [P(e)]; strokes.push(cur); paint(); };
  pad.onpointermove = e => { if (!cur) return; const q = P(e), l = cur[cur.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > 6) { cur.push(q); paint(); } };
  pad.onpointerup = () => { cur = null; };
  $('#clr', p).onclick = () => { strokes = []; paint(); };
  const r = await Promise.race([p.closed, clickOn(p, '#pSave').then(() => 'save')]); if (r !== 'save') return false;
  p.close(); const svg = `<svg viewBox="0 0 400 170" style="width:100%;background:#0d2240;border-radius:10px">${pipeSvg(id)}${ink.outerHTML}</svg>`;
  st.drawings[it.id] = svg; st.guesses[it.id] = { i: guessKind(id, strokes), q: PP[id].draw, text: P2.pad.drawn + ': ' + GUESS_TXT[guessKind(id, strokes)] }; note(it); save(); jWrite('guess', it.id); toast(U.savedJ); return true;
}
const GUESS_TXT = ['האור ייצא מהקצה השני', 'האור ייעצר בדרך', 'האור ייצא גם מהסדק'];
function guessKind(id, strokes) { // what the drawing says: out at the end (0), stopped inside (1), out through the crack as well (2)
  const ends = strokes.filter(s => s.length > 3).map(s => s[s.length - 1]); const E = id === 'bent' ? [346, 160] : [370, 85];
  const outEnd = ends.some(([x, y]) => Math.hypot(x - E[0], y - E[1]) < 50 || (id !== 'bent' && x > 350)); const outCrack = id === 'crack' && strokes.some(s => s.some(([x, y]) => x > 160 && x < 260 && y < 62));
  return outCrack ? 2 : outEnd ? 0 : 1; }
const RIGHT = { straight: [0], bent: [1], crack: [2] };
// a side drawing of each pipe for the pad and the cut-away (400 × 170)
function pipeSvg(id, ray) {
  const tube = 'fill="#b8733e" stroke="#7a4421" stroke-width="3"', torch = `<g transform="translate(6,${id === 'bent' ? 40 : 72})"><rect width="34" height="22" rx="5" fill="#222"/><rect x="30" y="-3" width="10" height="28" rx="3" fill="#444"/></g>`;
  const defs = '<defs><marker id="arr" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#7fd3ff"/></marker><marker id="arrY" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ffd34d"/></marker></defs>';
  let body = '', r = '';
  if (id === 'bent') { body = `<path d="M48 36 H330 Q360 36 360 66 V166 H332 V70 Q332 64 326 64 H48 Z" ${tube}/>`; if (ray) r = `<line x1="52" y1="50" x2="345" y2="50" stroke="#ffd34d" stroke-width="6" marker-end="url(#arrY)"/><circle cx="352" cy="50" r="9" fill="#ff5a3c" opacity=".8"/>`; }
  else { body = `<rect x="48" y="70" width="330" height="30" ${tube}/>` + (id === 'crack' ? '<path d="M180 70 L196 54 L204 66 L220 50 L232 70 Z" fill="#0d2240" stroke="#7a4421" stroke-width="2"/>' : '');
    if (ray) r = `<line x1="52" y1="85" x2="392" y2="85" stroke="#ffd34d" stroke-width="6" marker-end="url(#arrY)"/>` + (id === 'crack' ? `<line x1="60" y1="85" x2="206" y2="30" stroke="#ffd34d" stroke-width="4" marker-end="url(#arrY)"/><line x1="60" y1="85" x2="226" y2="24" stroke="#ffd34d" stroke-width="4" marker-end="url(#arrY)"/>` : ''); }
  return defs + body + torch + r;
}
async function pipeClick(id, b, S, e) { const key = 'pipe-' + id;
  if (held === 'torch') return shine(id, S);
  if (!st.drawings[key]) { found(key); trayMark(ITEMS[key]); const ok = await drawGuess(id, b); if (ok) { S.s.after?.(); needTool('torch', P2.torchHint); /* round 22 (Jonatan 2026-12-10: thor ready for every situation): the where-hint is passed everywhere */ } return; }
  if (!st.done[key]) { needTool('torch', P2.torchHint); } }

beat('p2.show', 'p2', async () => {
  const S = cellar('show'); trayShow(null); await onceFilm('bridge2', BRIDGE2); /* round 20g: a map jump into part 2 that skipped the boom still sees the bridge once */ chrome(true); thorHide(); await S.arrived; await wait(700); const C3 = W3.rooms.cellar;
  for (const [i, s] of P2.show.entries()) { const q = W3.project(C3.pipes[i ? 'crack' : 'straight'].hot.clone().add(V3(0, .25, 0)), stage), [x, y] = Object.values(toScreen(q.x, q.y)); const t = document.createElement('div'); t.className = 'say-tag'; t.style.cssText = `left:${x}px;top:${y}px;font-size:20px;white-space:normal;width:min(520px,80vw);text-align:center;transform:translate(-50%,-100%)`; t.textContent = s.t; app.append(t);
    if (!RM) gsap.from(t, { y: 16, autoAlpha: 0, duration: .6 }); await wait(3800); t.remove(); }
  const crk = C3.pipes.crack.g; if (!RM) gsap.fromTo(crk.position, { x: -.03 }, { x: 0, duration: .8, ease: 'elastic.out(1,.15)' });
});
beat('p2.pipes', 'p2', async () => {
  const S = cellar('pipes'); p2Tray(); thorHide(); const seen = new Set(); let thorSaid = false;
  const roamDone = new Promise(r => { S.timer(r, 10000); S.s.after = r; }); // 10 seconds of free looking before Thor speaks
  let h = null; toolHooks.push((ev, k) => { if (ev === 'draw' && k === 'torch') { h?.cancel(); if (!S.gone && !S.s.lit) thor(P2.pipeHint); } }); /* round 21 (item 2): registered before Thor's opening line, because the torch can now come to hand by itself right after a drawing, while that line is still up */
  await roamDone; if (!PIDS.every(id => st.done['pipe-' + id])) { if (held !== 'torch') await thor(P2.thor, { pose: 'think' }); /* round 21 (item 2): if the first drawing already brought the torch to hand, its hint (shine it on the opening) is up and stays; the opening line would only cover it */ thorSaid = true; }
  const next = () => PIDS.find(id => !st.done['pipe-' + id]);
  h = idleHint(15000, () => { if (S.s.lit) { const t = tpl(P2.measureHint, { crack: S.s.lit === 'crack' ? P2.crackAlso : '' }); if (needTool('meter', t)) { thor(t); chipTell(t); } return; } // a lit pipe waits for the meter, not the torch (Jonatan 2026-11-19)
    const id = next(); if (!id) return; if (!st.drawings['pipe-' + id]) { thor(PP[id].draw); chipTell(PP[id].draw); return; } if (held !== 'torch') { needTool('torch', P2.torchHint); } });
  S.s.check = async () => { const id = S.s.lit; if (!id || S.s.busy) return; const key = 'pipe-' + id; if (st.done[key]) return;
    const need = S.s.reads[id + 'End'] && (id !== 'crack' || S.s.reads[id + 'Crack']) && (id !== 'bent' || S.s.reads.bentBoost); if (!need) return;
    S.s.busy = true; await wait(600); closePops(); await cutaway(id); result(ITEMS[key], PP[id].result, RIGHT[id].includes(st.guesses[key]?.i)); if (id === 'bent') await guessCard('pipe-bent-boost', null, '', [1]); /* round 22: guess vs experiment */ await why(ITEMS[key], PP[id].why); await evCard(key); finish(key);
    S.s.lit = null; S.s.boost = 1; S.s.boostP?.close?.(); S.s.boostP = null; W3.rooms.cellar.setLit(null); readout(false); S.s.busy = false; thorHide(); };
  await new Promise(r => { const iv = setInterval(() => { if (PIDS.every(id => st.done['pipe-' + id])) { clearInterval(iv); r(); } }, 400); });
  holster(); await wait(500);
});
// the result: the pipe turns see-through and the real way of the light shows inside it, beside our drawing
async function cutaway(id) { const D = P2.pad, C3 = W3.rooms.cellar; C3.xray(id);
  const p = pop(`<h3><img src="${A(PP[id].icon)}" alt="">${esc(PP[id].label)}</h3><span class="tag">${esc(D.real)}</span><span class="tag" style="background:#7fd3ff">${esc(D.mine)}</span>${st.drawings['pipe-' + id] || ''}<p>${esc(PP[id].result)}</p><div class="row"><button class="btn primary" id="cGo">${esc(U.saveJournal)}</button></div>`, { noX: true, pos: [-24, 70] });
  await clickOn(p, '#cGo'); p.close(); C3.xray(null); }
const PIPE_PRESET = () => { for (const id of PIDS) { st.done['pipe-' + id] = 1; } };
beat('p2.concl', 'p2', async () => { cellar('after'); p2Tray(); await conceptCard(P2.concl, 'p2'); });
beat('p2.practice', 'p2', async () => { cellar('after'); p2Tray(); await practice(P2.practice, 'p2'); await line(P2.joke, U.next, 'cheer'); thorHide(); });

beat('p2.end', 'p2', async () => { cellar('after'); p2Tray(); await cvAuto('p2'); await stampIt(P2.stamp.name, P2.stamp.sub); closeJournal(); st.partsDone.p2 = 1; save(); cvOffer('p2'); await REC.reflect('p2');
  for (const l of P2.end) await thor(l.t, { who: l.who, btns: [U.next] }); thorHide(); });

