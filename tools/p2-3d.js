function cellar(mode) {
  setTitle(P2.title, P2.sub); NAV.back = null; const s0 = { lit: null, boost: 1, reads: {} }, C3 = W3.rooms.cellar;
  const R3P = { jars: C3.jarsAt, apples: C3.applesAt, ice: C3.iceAt, window: C3.windowAt };
  const hots = [...P2.roam.map(r => ({ id: r.id, label: r.label, lab: false, p3: R3P[r.id], r: r.id === 'ice' ? .45 : .32, on: b => pop(`<h3>${esc(r.label)}</h3><p>${esc(r.text)}</p>`, { at: b }) })),
    ...PIDS.map(id => ({ id: 'p-' + id, measure: true, label: PP[id].label, p3: C3.pipes[id].hot, r: .28, on: (b, S, e) => mode === 'pipes' && pipeClick(id, b, S, e) })),
    ...PIDS.map(id => ({ id: 'end-' + id, measure: true, lab: false, label: P2.where.end, p3: C3.pipes[id].endAt, r: .13, min: 30, show: () => SC?.s.lit === id, on: () => {} })),
    { id: 'crack', measure: true, lab: false, label: P2.where.crack, p3: () => C3.pipes.crack.crackAt.clone().add(V3(0, .08, 0)), r: .12, min: 30, show: () => SC?.s.lit === 'crack', on: () => {} }];
  const where3 = (p, h) => h?.id?.startsWith('end-') ? 'end' : h?.id === 'crack' ? 'crack' : (W3.pick(p.x, p.y, stage) ? C3.where(W3.pick(p.x, p.y, stage).point) : null);
  const S = scene({ id: 'cellar', place: 'cellar', go: { via: [[7.55, -4.25, Math.PI / 2 + .3, -.15]] }, hots,
    lux: (S, x, y) => { const h = W3.pick(x, y, stage); return h ? C3.luxAt(h.point) : .05; },
    onTool: (k, p, S, e, h) => {
      if (k === 'torch') { const id = (h && h.id.startsWith('p-') && h.id.slice(2)) || (() => { const q = W3.pick(p.x, p.y, stage)?.point; return q && PIDS.find(id => q.distanceTo(C3.pipes[id].mouth) < .45); })(); if (id) { shine(id, S); return true; } return false; }
      if (k === 'meter') { const id = S.s.lit; if (!id) { measure('במרתף', S.luxAt(p.x, p.y)); return true; } const w = where3(p, h), atEnd = w === 'end', atCrack = w === 'crack';
        const P0 = C3.pipes[id], lux = atEnd ? C3.luxAt(P0.endAt) : atCrack && P0.crackAt ? C3.luxAt(P0.crackAt) : S.luxAt(p.x, p.y);
        measure(`${PP[id].label}: ${atEnd ? P2.where.end : atCrack ? P2.where.crack : 'ליד הצינור'}${id === 'bent' && S.s.boost > 1 ? ` (פנס ×${S.s.boost})` : ''}`, lux, 'pipe-' + id);
        if (atEnd) S.s.reads[id + 'End'] = 1; if (atCrack) S.s.reads[id + 'Crack'] = 1; S.s.check?.(); return true; }
      return false; },
    enter: S => { S.s = s0; C3.s = s0; C3.setLit(null); C3.xray(null); } });
  return S;
}
// the torch goes into the pipe's mouth: a real torch at the opening, aimed in; light comes out only where a straight line can get out
function shine(id, S) { if (!st.drawings['pipe-' + id]) { thor(PP[id].draw); return; }
  const C3 = W3.rooms.cellar; S.s.lit = id; C3.setLit(id, S.s.boost); holster();
  if (id === 'bent') { const p = pop(`<p class="q">${esc(PP.bent.boost)}</p><input type="range" min="1" max="5" step="1" value="${S.s.boost}" id="boost" aria-label="${esc(PP.bent.boost)}" style="width:100%"><p>${esc(PP.bent.boostHint)}</p>`, { at: S.hot('p-bent') });
    $('#boost', p).oninput = e => { S.s.boost = +e.target.value; S.s.boosted = S.s.boost > 1; C3.setLit('bent', S.s.boost); }; }
  const t = tpl(P2.measureHint, { crack: id === 'crack' ? P2.crackAlso : '' }); thor(t); chipTell(t); S.s.check?.();
}
//==SPLIT==
beat('p2.show', 'p2', async () => {
  const S = cellar('show'); trayShow(null); chrome(true); thorHide(); await S.arrived; await wait(700); const C3 = W3.rooms.cellar;
  for (const [i, s] of P2.show.entries()) { const q = W3.project(C3.pipes[i ? 'crack' : 'straight'].hot.clone().add(V3(0, .25, 0)), stage), [x, y] = Object.values(toScreen(q.x, q.y)); const t = document.createElement('div'); t.className = 'say-tag'; t.style.cssText = `left:${x}px;top:${y}px;font-size:20px;white-space:normal;width:min(520px,80vw);text-align:center;transform:translate(-50%,-100%)`; t.textContent = s.t; app.append(t);
    if (!RM) gsap.from(t, { y: 16, autoAlpha: 0, duration: .6 }); await wait(3800); t.remove(); }
  const crk = C3.pipes.crack.g; if (!RM) gsap.fromTo(crk.position, { x: -.03 }, { x: 0, duration: .8, ease: 'elastic.out(1,.15)' });
});
//==SPLIT==
// the result: the pipe turns see-through and the real way of the light shows inside it, beside our drawing
async function cutaway(id) { const D = P2.pad, C3 = W3.rooms.cellar; C3.xray(id);
  const p = pop(`<h3><img src="${A(PP[id].icon)}" alt="">${esc(PP[id].label)}</h3><span class="tag">${esc(D.real)}</span><span class="tag" style="background:#7fd3ff">${esc(D.mine)}</span>${st.drawings['pipe-' + id] || ''}<p>${esc(PP[id].result)}</p><div class="row"><button class="btn primary" id="cGo">${esc(U.saveJournal)}</button></div>`, { noX: true, pos: [-24, 70] });
  await clickOn(p, '#cGo'); p.close(); C3.xray(null); }
//==SPLIT==
// ---------- the valley cut across, seen from the side: the real terrain sliced at the square; place the meter, drag the sun, make it stronger ----------
function valley(mode) {
  const V = P2.valley; setTitle(P2.title, P2.sub); trayShow(null);
  const S = scene({ id: 'valley', place: 'valleySide', thorTop: true, hots: [{ id: 'square', measure: true, label: V.square, p3: () => W3.square, r: 3, min: 34, on: () => {} }],
    after: S => rayDraw(S),
    lux: S => S.s.sunLit ? Math.round(20000 * S.s.power) : 2 * S.s.power,
    onTool: (k, p, S, e, h) => { const q = W3.project(W3.square, stage); if (k === 'meter' && (h?.id === 'square' || Math.hypot(p.x - q.x, (p.y - q.y) * .56) < 8)) { S.s.placed = true; holster(); hudLux(S.luxAt()); S.s.step?.(); S.draw(); return true; } return false; },
    enter: S => { S.s = { sun: [84, 42], power: 1, placed: false, sunLit: false }; W3.valleyCut(true); }, leave: () => { W3.valleyCut(false); W3.morning(); } });
  // the sun: a picture you drag across the sky; a click opens its strength. Where it is on the screen is where the real sun is, seen from the square
  const sun = S.sprite('sun', A('sun-icon'), ...S.s.sun, 7, { pointerEvents: 'auto', cursor: 'grab', touchAction: 'none' }); sun.setAttribute('aria-label', V.sunLabel); sun.setAttribute('role', 'slider'); sun.tabIndex = 0;
  let moved = false;
  sun.onpointerdown = e => { sun.setPointerCapture(e.pointerId); moved = false; sun.onpointermove = ev => { moved = true; const q = pt(ev); S.s.sun = [Math.max(52, Math.min(97, q.x)), Math.max(12, Math.min(60, q.y))]; place(); }; sun.onpointerup = () => { sun.onpointermove = null; if (!moved) powerPop(); S.s.step?.(); }; };
  sun.onkeydown = e => { const d = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key]; if (d) { S.s.sun = [Math.max(52, Math.min(97, S.s.sun[0] + d[0])), Math.max(12, Math.min(60, S.s.sun[1] + d[1]))]; place(); S.s.step?.(); } if (e.key === 'Enter') powerPop(); };
  const place = () => { sun.style.left = S.s.sun[0] + '%'; sun.style.top = S.s.sun[1] + '%'; const d = W3.sunFromScreen(S.s.sun[0], S.s.sun[1], stage); S.s.dir = d; W3.setSunDir(d); S.s.sunLit = W3.squareLit(d); if (S.s.placed) hudLux(S.luxAt()); S.draw(); };
  function powerPop() { const p = pop(`<p class="q">${esc(V.boost)}</p><input type="range" min="1" max="5" step="1" value="${S.s.power}" id="pw" style="width:100%" aria-label="${esc(V.boost)}">`, { at: sun });
    $('#pw', p).oninput = e => { S.s.power = +e.target.value; if (!S.s.sunLit && S.s.power > 2) S.s.boostedLow = true; place(); S.s.step?.(); }; }
  S.place = place; W3.frame.push(S.redraw = () => !S.gone && S.draw()); const off = S.leave; S.leave = () => { W3.frame.splice(W3.frame.indexOf(S.redraw), 1); off(); };
  S.arrived.then(place); return S;
}
// the straight line from the sun to the square, stopped where it meets the ridge (the real terrain)
function rayDraw(S) { if (!S.s.dir) return; const g = fx.getContext('2d'), W = fx.width, H = fx.height, sp = S.s.sun, q = W3.project(W3.square, stage), [sx, sy] = [sp[0] / 100 * W, sp[1] / 100 * H], [qx, qy] = [q.x / 100 * W, q.y / 100 * H];
  let ex = qx, ey = qy; if (!S.s.sunLit) { const hit = W3.blockAt(S.s.dir); if (hit) { const b = W3.project(hit, stage); ex = b.x / 100 * W; ey = b.y / 100 * H; } }
  g.save(); g.strokeStyle = 'rgba(255,214,110,.95)'; g.lineWidth = 3 + S.s.power; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke();
  if (!S.s.sunLit) { g.setLineDash([8, 10]); g.strokeStyle = 'rgba(255,214,110,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(ex, ey); g.lineTo(qx, qy); g.stroke();
    g.setLineDash([]); g.fillStyle = '#c0502e'; g.beginPath(); g.arc(ex, ey, 13, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(ex - 6, ey - 6); g.lineTo(ex + 6, ey + 6); g.moveTo(ex + 6, ey - 6); g.lineTo(ex - 6, ey + 6); g.stroke(); }
  if (S.s.placed) { g.fillStyle = S.s.sunLit ? 'rgba(255,214,110,.9)' : 'rgba(180,200,230,.85)'; g.beginPath(); g.arc(qx, qy, 9, 0, 7); g.fill(); }
  g.font = '700 18px Assistant, sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.shadowColor = '#000'; g.shadowBlur = 6; g.fillText(sp[1] > 30 ? P2.valley.winter : P2.valley.summer, sx, sy + 58); g.fillText(P2.valley.square, qx, qy - 30); g.restore(); }
