// ---------- part 4: mirrors on the mountain, on the main valley view ----------
// The idea from the opening → measure the square at noon → which mountain? → a free build: drag mirrors, straight pipes and bent pipes onto
// the mountains, turn them, and see the light's path (a real reflection model). Goal: sun in the square, then keep it there as the sun moves.
// Real events (a cloud, snow on a mirror, a dazzled driver, a budget of 3 mirrors). Then the table, the path sentence, savings and costs,
// what Rjukan really did, practice, stamp.
const P4 = C.p4, K4 = P4.kit, N4 = P4.notes, MT4 = P4.mountain;
// round 20: line icons for the motor switch and the "on the mountain" caption (no emoji)
const GEAR4 = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><circle cx="12" cy="12" r="6.5"/></svg>';
const MTN4 = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 20l7-12 4 6 3-4 6 10z"/><circle cx="18" cy="5" r="2"/></svg>';
// the motor switch shows (and pulses) once the spot has run off the square
function motorShow() { const l = $('#motL'); if (!l) return; const was = l.hidden; l.hidden = false; const b = $('#motB'); if (b && !RM) gsap.fromTo(b, { scale: 1.18 }, { scale: 1, duration: .9, ease: 'elastic.out(1,.35)', repeat: was ? 2 : 0, repeatDelay: .4 }); }
// v3 in 3D: the puzzle runs on the real valley cut (seen square-on from the east, so angles on the screen are true angles).
// The ground line and the square come from the real terrain, projected each time the view settles. The sun is a "game sun" in the plane of the cut:
// 20° at noon down to 12° at 14:00 (the real one is 6.6°, which leaves almost nothing lit), below the south ridge (27.5° from the square), so the square stays dark;
// the 3D world gets the same sun, so its shadows agree with the rays.
let TERR = [], SOUTH = [], FLOOR = [[-2, 99], [102, 99]], SQ = { x: 50, y: 90, r: 3.6 }, ROAD = [66, 86], KY = .5625;
const SUNANG = h => 20 - (h - 12) * 5;
const u = ([x, y]) => [x, y * KY], v = ([x, y]) => [x, y / KY]; // stage % ↔ a square space for angles
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, k) => [a[0] * k, a[1] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1], nrm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l]; };
const dirOf = deg => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)];
const SUNPIC = h => { const d = dirOf(SUNANG(h)), c = u([SQ.x, SQ.y]), t = (c[0] - 9) / d[0], p = v(sub(c, mul(d, t))); let y = p[1];
  if (SOUTH.length) { const top = SOUTH.reduce((a, b) => b[1] < a[1] ? b : a), tu = u(top), g = v(sub(tu, mul(d, (tu[0] - 9) / d[0]))); y = Math.min(y, g[1] - 8); } // the sun in the sky above the south ridge, never painted on the mountain (Jonatan 2026-11-17)
  return [9, Math.max(13, y)]; };
// the mountain surface under a point of the cut (stage %): placed mirrors stand on it instead of floating in the sky
const groundY = x => { let best = null; for (let i = 0; i < TERR.length - 1; i++) { const [a, b] = [TERR[i], TERR[i + 1]]; if ((x - a[0]) * (x - b[0]) > 0 || a[0] === b[0]) continue; const y = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); if (best == null || y < best) best = y; } return best; };
const onGround = o => { if (o.type !== 'mirror') return; const g = groundY(o.x); if (g != null) o.y = Math.max(4, g - 2.2); };
function geo4() { const st0 = stage.getBoundingClientRect(); KY = st0.height / st0.width; const P = p => { const q = W3.project(p, stage); return [q.x, q.y]; };
  TERR = []; SOUTH = []; for (let z = 230; z >= -170; z -= 2.5) { const q = P(V3(W3.CUTX, W3.H(W3.CUTX, z), z)); TERR.push(q); if (z >= -2) SOUTH.push(q); }
  const q = P(W3.square); SQ = { x: q[0], y: q[1], r: 2.6 }; ROAD = [SQ.x + 14, SQ.x + 34]; }
function segHit(o, d, a, b) { // ray o + t d against segment a-b → t or null
  const e = sub(b, a), den = d[0] * e[1] - d[1] * e[0]; if (Math.abs(den) < 1e-9) return null; const w = sub(a, o);
  const t = (w[0] * e[1] - w[1] * e[0]) / den, s = (w[0] * d[1] - w[1] * d[0]) / den; return t > 1e-4 && s >= 0 && s <= 1 ? t : null; }
// every placed thing as segments in the square space
function parts(o) { const c = u([o.x, o.y]);
  if (o.type === 'mirror') { const d = dirOf(o.a); return { mirror: [add(c, mul(d, -2.1)), add(c, mul(d, 2.1))] }; }
  if (o.type === 'pipe') { const d = dirOf(o.a), n = [-d[1], d[0]], L = 6, w = .55; const A0 = add(c, mul(d, -L)), A1 = add(c, mul(d, L));
    return { tips: [{ p: A0, inward: d }, { p: A1, inward: mul(d, -1) }], walls: [[add(A0, mul(n, w)), add(A1, mul(n, w))], [add(A0, mul(n, -w)), add(A1, mul(n, -w))]], half: w, d }; }
  const d1 = dirOf(o.a + 180), d2 = dirOf(o.a + 90), L = 7.3, L2 = 4.2, w = .55; // bent: the elbow at (x,y); arm 1 goes back along a, arm 2 turns 90°
  const T1 = add(c, mul(d1, L)), T2 = add(c, mul(d2, L2)), n1 = [-d1[1], d1[0]], n2 = [-d2[1], d2[0]];
  return { elbow: c, tips: [{ p: T1, inward: mul(d1, -1), out: d2, tip2: T2 }, { p: T2, inward: mul(d2, -1), out: d1, tip2: T1 }],
    walls: [[add(T1, mul(n1, w)), add(c, mul(n1, w))], [add(T1, mul(n1, -w)), add(c, mul(n1, -w))], [add(T2, mul(n2, w)), add(c, mul(n2, w))], [add(T2, mul(n2, -w)), add(c, mul(n2, -w))]], half: w }; }
// trace one ray; returns the drawn segments and what it met
function trace(o, d, objs, from, depth = 0, out = { segs: [], square: false, road: false, notes: new Set() }) {
  if (depth > 6) return out; let best = { t: 1e9 };
  for (const L of [TERR, FLOOR]) for (let i = 0; i < L.length - 1; i++) { const t = segHit(o, d, u(L[i]), u(L[i + 1])); if (t != null && t < best.t) best = { t, kind: 'ground' }; }
  for (const ob of objs) { if (ob === from || ob.snow) continue; const P = parts(ob);
    if (P.mirror) { const t = segHit(o, d, ...P.mirror); if (t != null && t < best.t) best = { t, kind: 'mirror', ob, P }; continue; }
    for (const tip of P.tips) { const n = [-tip.inward[1], tip.inward[0]], a = add(tip.p, mul(n, P.half)), b = add(tip.p, mul(n, -P.half)), t = segHit(o, d, a, b);
      if (t != null && t < best.t) best = { t, kind: dot(d, tip.inward) > Math.cos(14 * Math.PI / 180) ? 'enter' : 'wall', ob, P, tip }; }
    for (const w of P.walls) { const t = segHit(o, d, ...w); if (t != null && t < best.t) best = { t, kind: 'wall', ob }; } }
  const qc = u([SQ.x, SQ.y]), f = sub(o, qc), b2 = dot(f, d), c2 = dot(f, f) - SQ.r ** 2, disc = b2 * b2 - c2; // the square: a circle
  if (disc >= 0) { const t = -b2 - Math.sqrt(disc); if (t > 1e-4 && t < best.t) best = { t, kind: 'square' }; }
  if (best.t > 1e8) best = { t: 200, kind: 'sky' };
  const hit = add(o, mul(d, best.t)); out.segs.push([o, hit]);
  if (best.kind === 'square') out.square = true;
  if (best.kind === 'ground') { const x = hit[0]; if (x > ROAD[0] && x < ROAD[1] && depth > 0) out.road = true; }
  if (best.kind === 'mirror') { const m = nrm(sub(best.P.mirror[1], best.P.mirror[0])), n = [-m[1], m[0]], r = sub(d, mul(n, 2 * dot(d, n))); if (best.ob.lit) out.notes.add('chain'); trace(hit, nrm(r), objs, best.ob, depth + 1, out); }
  if (best.kind === 'enter') { const ob = best.ob;
    if (ob.type === 'pipe') { const other = best.P.tips.find(t => t !== best.tip); out.segs.push([hit, other.p]); out.notes.add('straightIn'); trace(other.p, d, objs, ob, depth + 1, out); }
    else { out.segs.push([hit, best.P.elbow]); if (ob.bendMirror) { out.notes.add('bentMirror'); out.segs.push([best.P.elbow, best.tip.tip2]); trace(best.tip.tip2, best.tip.out, objs, ob, depth + 1, out); } else out.notes.add('bentStop'); } }
  return out;
}
function world(objs, hour, cloud) { // parallel sun rays light what the south ridge does not hide; each lit mirror (and each pipe mouth that faces the sun) sends a ray on
  const d = dirOf(SUNANG(hour)), res = { segs: [], squareHits: 0, road: false, notes: new Set(), lit: [], sun: SUNPIC(hour) }; let sunU = null;
  if (cloud) return res;
  const sees = p => { const back = mul(d, -1); for (let i = 0; i < SOUTH.length - 1; i++) if (segHit(p, back, u(SOUTH[i]), u(SOUTH[i + 1]))) return false; return true; };
  for (const ob of objs) { ob.lit = false; if (ob.snow || ob.type !== 'mirror') continue; const c = u([ob.x, ob.y]); if (!sees(c)) continue; ob.lit = true; res.lit.push(ob);
    if (ob.motor) { const want = nrm(sub(u([SQ.x, SQ.y]), c)), n = nrm(sub(want, d)); ob.a = Math.atan2(n[0], -n[1]) * 180 / Math.PI; } }
  const from = c => { const o = add(c, mul(d, -0.3)); return o; };
  for (const ob of objs) { if (ob.snow) continue;
    if (ob.type === 'mirror' && ob.lit) { const c = u([ob.x, ob.y]); res.segs.push([inFrom(c), c]); const r = trace(from(c), d, objs, null); r.segs.shift(); collect(r); }
    if (ob.type !== 'mirror') for (const tip of parts(ob).tips) if (dot(d, tip.inward) > Math.cos(14 * Math.PI / 180) && sees(tip.p)) { res.segs.push([inFrom(tip.p), tip.p]); collect(trace(add(tip.p, mul(d, -0.3)), d, objs, null)); } }
  function collect(r) { res.segs.push(...r.segs); if (r.square) res.squareHits++; if (r.road) res.road = true; r.notes.forEach(n => res.notes.add(n)); }
  function inFrom(c) { if (sunU) return add(c, mul(d, -150)); sunU = sub(c, mul(d, (c[0] - 9) / d[0])); if (v(sunU)[1] < 13) sunU = sub(c, mul(d, (c[1] - 13 * KY) / d[1])); return sunU; } // the first lit thing's ray starts at the sun picture (Jonatan 2026-11-18: "the sun is not where the light comes from")
  if (sunU) res.sun = v(sunU);
  return res;
}
const DAYEND4 = 13.75; // round 21: the motor runs the day to its end (13:45, as before): after about 14:10 the south ridge shades the mirrors, so 15:00 (asked) cannot keep the spot on the square
const hourTxt = h => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
function valley4() {
  setTitle(P4.title, P4.sub); trayShow(null); NAV.back = null;
  const S = scene({ id: 'valley4', place: 'valleySide', thorTop: false, hots: [{ id: 'square', measure: true, lab: true, label: P4.valley.square, p3: () => W3.square, r: 3, min: 34, on: () => {} }],
    glows: S => [{ x: S.w.sun?.[0] ?? 9, y: S.w.sun?.[1] ?? 12, r: 7, c: 'rgba(255,214,110,.9)', a: S.s.cloud ? .2 : 1 }, ...(S.w.squareHits ? [{ x: SQ.x, y: SQ.y, r: 9 + S.w.squareHits * 3, c: 'rgba(255,222,130,.85)', a: 1 }] : [])],
    after: S => { const g = fx.getContext('2d'), W = fx.width, H = fx.height, P = q => { const s = v(q); return [s[0] / 100 * W, s[1] / 100 * H]; };
      g.save(); g.lineCap = 'round'; for (const [a, b] of S.w.segs || []) { g.strokeStyle = 'rgba(255,216,110,.95)'; g.lineWidth = 4; g.shadowColor = 'rgba(255,200,80,.9)'; g.shadowBlur = 12; g.beginPath(); g.moveTo(...P(a)); g.lineTo(...P(b)); g.stroke(); }
      g.shadowBlur = 0; g.font = '700 17px Assistant, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.shadowColor = '#000'; g.shadowBlur = 5; /* the square is named by its hot spot label (one name only, 2026-11-17) */ g.restore(); },
    lux: S => S.s.cloud ? 1 : 2 + (S.w.squareHits || 0) * 9000,
    onTool: (k, p, S, e, h) => { if (k === 'meter') { S.s.placed = true; holster(); hudLux(S.luxAt()); readFly(W3.square, $('#hlux')); S.s.step?.(); return true; } return false; }, // the meter goes on the square wherever the click lands: there is only one spot to measure here
    enter: S => { S.s = { hour: 12, objs: [], cloud: false }; S.w = {}; W3.valleyCut(true); },
    leave: S => { W3.valleyCut(false); for (const o of S.s.objs) obj3d(o, true); W3.morning(); } });
  S.update = () => { if (!S.ready) return; const el = SUNANG(S.s.hour) * Math.PI / 180; W3.setSunDir(V3(0, Math.sin(el), Math.cos(el)));
    S.w = world(S.s.objs, S.s.hour, S.s.cloud); S.sprite('sunPic', A('sun-icon'), ...S.w.sun, 6, { opacity: S.s.cloud ? .25 : 1 }); for (const o of S.s.objs) drawObj(S, o); if (S.s.placed) hudLux(S.luxAt()); S.draw(); S.s.step?.(); };
  S.arrived.then(() => requestAnimationFrame(() => requestAnimationFrame(() => { if (S.gone) return; geo4(); S.ready = true; S.update(); })));
  return S;
}
const SPR = { mirror: { pic: 'mirror', w: 6 }, pipe: { pic: 'pipe-straight', w: 13 }, bent: { pic: 'pipe-bent', w: 8.5 } };
// each placed thing is a real 3D object on the mountain (a mirror panel, a copper pipe); the picture stays as an invisible handle to drag and turn
const M4 = {}; const m4 = () => { if (M4.mirror) return M4; const T = W3.THREE;
  M4.mirror = new T.MeshStandardMaterial({ color: 0xe8eef5, metalness: 1, roughness: .06, emissive: 0x000000 }); M4.lit = new T.MeshStandardMaterial({ color: 0xfff4d8, metalness: .6, roughness: .1, emissive: 0xffc860, emissiveIntensity: .9 });
  M4.snow = new T.MeshStandardMaterial({ color: 0xf4f7fb, roughness: .95 }); M4.frame = new T.MeshStandardMaterial({ color: 0x3a3f46, metalness: .7, roughness: .5 }); M4.copper = new T.MeshStandardMaterial({ color: 0xc27a48, metalness: .85, roughness: .35, emissive: 0x2a1004, emissiveIntensity: .4 }); return M4; };
function obj3d(o, remove) { const T = W3.THREE, sc = W3.overlay; if (o.m) { sc.remove(o.m); o.m.traverse(n => n.geometry?.dispose()); o.m = null; } if (remove) return; m4();
  const at = q => { const s = v(q); return W3.planePoint(s[0], s[1], stage); }, g = new T.Group(); const P = parts(o);
  const bar = (a, b, r, mat, depth) => { const d = b.clone().sub(a), L = d.length(); const m = depth ? new T.Mesh(new T.BoxGeometry(depth, L, r), mat) : new T.Mesh(new T.CylinderGeometry(r, r, L, 16), mat); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); m.castShadow = true; g.add(m); return m; };
  if (P.mirror) { const a = at(P.mirror[0]), b = at(P.mirror[1]); const face = bar(a, b, .12, o.snow ? M4.snow : o.lit ? M4.lit : M4.mirror, 1.6); const n = V3(0, 0, 0);
    // a frame and a post into the mountain
    const c = a.clone().lerp(b, .5); const post = new T.Mesh(new T.CylinderGeometry(.08, .1, 2.2, 8), M4.frame); post.position.copy(c).add(V3(0, -1.1, 0)); g.add(post); }
  else { const r = at(add(u([o.x, o.y]), mul([0, 1], P.half))).distanceTo(at(u([o.x, o.y])));
    if (o.type === 'pipe') bar(at(P.tips[0].p), at(P.tips[1].p), r, M4.copper);
    else { const e = at(P.elbow); bar(at(P.tips[0].p), e, r, M4.copper); bar(e, at(P.tips[1].p), r, M4.copper); const j = new T.Mesh(new T.SphereGeometry(r * 1.05, 16, 12), o.bendMirror ? M4.mirror : M4.copper); j.position.copy(e); g.add(j); } }
  g.userData.placed = true; sc.add(g); o.m = g; }
function drawObj(S, o) { const s = SPR[o.type]; let e = S.spr.querySelector(`[data-id="${o.id}"]`);
  if (!e) { e = S.sprite(o.id, A(s.pic), o.x, o.y, s.w, { pointerEvents: 'auto', cursor: 'grab', touchAction: 'none', opacity: 0 }); e.setAttribute('role', 'button'); e.setAttribute('aria-label', K4[o.type === 'pipe' ? 'straight' : o.type]); e.tabIndex = 0; e.onpointerdown = ev => grab(S, o, ev); e.onkeydown = ev => keyTurn(S, o, ev); }
  e.style.left = o.x + '%'; e.style.top = o.y + '%';
  e.style.transform = o.type === 'bent' ? `translate(-88%,-14%) rotate(${o.a}deg)` : `translate(-50%,-50%) rotate(${o.a}deg)`; e.style.transformOrigin = o.type === 'bent' ? '88% 14%' : '50% 50%';
  e.style.outline = o.type === 'mirror' && o.motor ? '2px dashed var(--cyan)' : ''; obj3d(o);
  { let rg = S.spr.querySelector(`[data-ring="${o.id}"]`); const want = !!S.s.fix && o.type === 'mirror' && !o.motor; // after the light left the square: each mirror to fix glows
    if (want && !rg) { rg = document.createElement('div'); rg.className = 'fixRing'; rg.dataset.ring = o.id; S.spr.append(rg); } if (!want && rg) rg.remove(); if (want) { rg.style.left = o.x + '%'; rg.style.top = o.y + '%'; } } }
function grab(S, o, ev) { const e = ev.currentTarget; e.setPointerCapture(ev.pointerId); const p0 = pt(ev), x0 = o.x, y0 = o.y; let moved = false;
  e.onpointermove = m => { const p = pt(m); if (!moved && Math.hypot(p.x - p0.x, p.y - p0.y) < .6) return; moved = true; o.x = Math.max(1, Math.min(99, x0 + p.x - p0.x)); o.y = Math.max(4, Math.min(96, y0 + p.y - p0.y)); onGround(o); S.update(); };
  e.onpointerup = () => { e.onpointermove = null; if (!moved) objPop(S, o, e); else S.s.step?.(); };
  e.onwheel = w => { w.preventDefault(); if (o.motor) return; o.a += w.deltaY > 0 ? 3 : -3; S.update(); }; }
function keyTurn(S, o, ev) { if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { if (!o.motor) o.a += ev.key === 'ArrowRight' ? 3 : -3; S.update(); } if (ev.key === 'Enter') objPop(S, o, ev.currentTarget); }
const TURN_L = '<svg class="i" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 3v6h6"/></svg>', TURN_R = '<svg class="i" viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/></svg>';
function objPop(S, o, el) { closePops(); if (o.snow) { o.snow = false; S.update(); toast(N4.cleaned); return; }
  const p = pop(`<p class="q">${esc(K4[o.type === 'pipe' ? 'straight' : o.type])}</p><div class="row"><button class="btn" id="tl" aria-label="${esc(K4.rotate)}">${TURN_L}</button><button class="btn" id="tr" aria-label="${esc(K4.rotate)}">${TURN_R}</button>
    ${o.type === 'mirror' ? `<label style="display:flex;gap:6px;align-items:center;font-weight:700${S.s.fix && !o.motor ? ';background:#ffd36b;color:#17365e;border-radius:8px;padding:4px 8px' : ''}"><input type="checkbox" id="mot" ${o.motor ? 'checked' : ''}>${esc(K4.motor)}</label>` : ''}
    ${o.type === 'bent' ? `<label style="display:flex;gap:6px;align-items:center;font-weight:700"><input type="checkbox" id="bm" ${o.bendMirror ? 'checked' : ''}>${esc(K4.bendMirror)}</label>` : ''}
    <button class="btn" id="rm">${esc(K4.remove)}</button></div>`, { at: el });
  let rep = null; const turn = k => { if (o.motor) return; o.a += k; S.update(); };
  for (const [id, k] of [['tl', -2], ['tr', 2]]) { const b = $('#' + id, p); b.onpointerdown = () => { turn(k); rep = setInterval(() => turn(k), 120); }; b.onpointerup = b.onpointerleave = () => clearInterval(rep); b.onclick = e => e.detail === 0 && turn(k); }
  $('#mot', p) && ($('#mot', p).onchange = e => { o.motor = e.target.checked; S.update(); });
  $('#bm', p) && ($('#bm', p).onchange = e => { o.bendMirror = e.target.checked; S.update(); });
  $('#rm', p).onclick = () => { S.s.objs = S.s.objs.filter(x => x !== o); S.spr.querySelector(`[data-ring="${o.id}"]`)?.remove(); S.spr.querySelector(`[data-id="${o.id}"]`)?.remove(); p.close(); S.update(); }; }
// the kit: drag a mirror or a pipe onto the mountains

// ---------- part 4, rebuilt from scratch (Jonatan 2026-11-19, concept A on the choice page) ----------
// We stand on the south slope, opposite the sunny north slope, with the square below. The three real heliostats of world.js stand on
// ledges in the sun; two more ledges low on the slope are in the mountain's shadow. Place up to 3 mirrors, turn them with the arrows until the
// spot of sunlight lands on the square, then move the hour: the spot runs away, so re-aim, or switch on the motor that follows the sun.
const PADS = [[-3.2, -77.6], [0, -77.6], [3.2, -77.6], [-7, -38], [7, -40]];
const DAY4 = () => W3.world.day || 45;
const OFF4 = [[4, -.6], [-4, -.6], [3, .6]];
function mirrors4(mode) {
  const w = W3.world, Ms = w.mirrors, sq = () => W3.square;
  const padP = i => { const [x, z] = PADS[i]; return V3(x, W3.H(x, z) + 1.2, z); };
  const R4 = 2.6;
  const onSq = M => !!M.hit && Math.hypot(M.hit.x - sq().x, M.hit.z - sq().z) < R4;
  const view = mode === 'view';
  const S = scene({ id: 'mirrors4', place: 'mirrors4', thorTop: false,
    hots: view ? [] : [
      
      { id: 'ledge', lab: false, label: K4.mirror, p3: () => Ms[1].pos, r: 2.2, min: 40, on: b => ledge(b) },
      ...[3, 4].map(i => ({ id: 'pad' + i, lab: false, label: K4.mirror, p3: () => padP(i), r: .9, min: 30, on: () => placeAt(i) }))],
    after: S => { const g = fx.getContext('2d'), W = fx.width, Hh = fx.height, P = p => { const q = W3.project(p, stage); return [q.x / 100 * W, q.y / 100 * Hh]; };
      g.save(); g.lineCap = 'round';
      { const c0 = sq(), [cx, cy] = P(c0), rx = Math.max(10, Math.abs(P(c0.clone().add(V3(R4, 0, 0)))[0] - cx)), ry = Math.max(5, Math.abs(P(c0.clone().add(V3(0, 0, R4)))[1] - cy));
        /* 2026-12-09: the new engine draws the beams and the warm patch itself; only a thin, quiet target ring stays so the pupil can aim (no gradient, no stick lines) */
        g.strokeStyle = S.s.hits ? 'rgba(255,214,110,.7)' : 'rgba(0,174,239,.7)'; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.stroke();
        g.font = '700 17px Assistant, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.shadowColor = '#000'; g.shadowBlur = 6; g.fillText(P4.valley.square, cx, cy + ry + 22); g.shadowBlur = 0; }
      if (!view && S.s.motor) { const t = performance.now() / 500; g.shadowBlur = 0; g.strokeStyle = 'rgba(0,174,239,.95)'; g.lineWidth = 4; // round 20: the motor is on, a turning ring around each mirror
        Ms.forEach((M, i) => { if (!S.s.placed[i] || !M.g.visible) return; const [mx, my] = P(M.pos), R = 34, e = t + 4.4; g.beginPath(); g.arc(mx, my, R, t, e); g.stroke();
          g.beginPath(); g.moveTo(mx + R * Math.cos(e) - 8 * Math.cos(e - 1.2), my + R * Math.sin(e) - 8 * Math.sin(e - 1.2)); g.lineTo(mx + R * Math.cos(e), my + R * Math.sin(e)); g.lineTo(mx + R * Math.cos(e) - 8 * Math.cos(e + .4), my + R * Math.sin(e) - 8 * Math.sin(e + .4)); g.stroke(); }); }
      { const c = !view && $('#mtn4'); if (c && S.capM) { const [mx, my] = P(S.capM().pos), sr = stage.getBoundingClientRect(), cr = c.getBoundingClientRect(), kx = W / sr.width, ky = Hh / sr.height, ex = (cr.left + cr.right) / 2 < mx / kx + sr.left ? cr.right : cr.left;
        g.shadowBlur = 0; g.strokeStyle = 'rgba(0,174,239,.9)'; g.lineWidth = 2.5; g.setLineDash([6, 6]); g.beginPath(); g.moveTo((ex - sr.left) * kx, ((cr.top + cr.bottom) / 2 - sr.top) * ky); g.lineTo(mx, my); g.stroke(); g.setLineDash([]); } }
      g.restore(); S.capAt?.(); },
    lux: S => S.s.cloud ? 1 : 2 + (S.s.hits || 0) * 3000,
    onTool: (k, p, S) => { if (k !== 'meter') return false; measure(P4.valley.square, S.luxAt()); return true; },
    enter: S => { S.s = { placed: [false, false, false], sel: -1, hour: view ? 12.5 : 12, motor: view, cloud: false, snow: -1, hits: 0 }; },
    leave: S => { S.pop?.close(); for (const M of Ms) { M.on = false; M.g.visible = false; w.updateMirror(M); } snowOff(); S.big?.(false); S.inset?.dispose(); W3.morning(); } });
  const snowMat = new Map();
  S.snowOn = i => snowOn(i); function snowOn(i) { const m = Ms[i].glass.material; snowMat.set(i, [m.color.getHex(), m.metalness, m.roughness, m.emissiveIntensity]); m.color.setHex(0xf2f5f9); m.metalness = 0; m.roughness = .95; m.emissiveIntensity = 0; }
  function snowOff() { for (const [i, v] of snowMat) { const m = Ms[i].glass.material; m.color.setHex(v[0]); m.metalness = v[1]; m.roughness = v[2]; m.emissiveIntensity = v[3]; } snowMat.clear(); }
  const BIG = 4, pos0 = Ms.map(M => M.pos.clone());
  const big = S.big = on => Ms.forEach((M, i) => { M.g.scale.setScalar(on ? BIG : 1); M.pos.copy(pos0[i]); if (on) M.pos.y += 1.1 * (BIG - 1); M.spot.position.copy(M.pos); });
  S.update = () => { if (!S.ready) return; w.setSun(DAY4(), S.s.hour); big(true); let hits = 0;
    Ms.forEach((M, i) => { const on = S.s.placed[i]; M.g.visible = on; M.on = on && !S.s.cloud && S.s.snow !== i;
      if (on && S.s.motor) w.aimAt(M, sq().clone().add(V3((i - 1) * .7, 0, 0)));
      w.updateMirror(M); if (M.on && onSq(M)) hits++; });
    S.s.hits = hits; if (!view) S.cap(!S.s.placedAny ? 'place' : hits ? (S.s.motor ? 'motor' : 'lit') : S.s.cloud ? 'cloud' : S.s.snow >= 0 ? 'snow' : S.s.lostOnce && !S.s.motor ? 'lost' : 'aim'); hudLux(view ? null : S.luxAt()); { const hl = $('#handLux'); if (hl) hl.textContent = fmtLux(S.luxAt()); } S.inset?.draw(); w.moon.visible = false; S.draw(); S.s.step?.(); };
  function placeAt(i) { const n = S.s.placed.filter(Boolean).length;
    if (i > 2) { thor(n >= 3 ? N4.budget : N4.dark); S.s.triedDark = true; return; }
    if (n >= 3) { thor(N4.budget); return; }
    const M = Ms[i]; S.s.placed[i] = true; w.setSun(DAY4(), S.s.hour); w.aimAt(M, sq()); M.turn += OFF4[i][0]; M.tilt += OFF4[i][1];
    S.s.placedAny = true; S.update(); pick(i, S.hot('ledge')); }
  // the sunny ledge: clean snow first, place the first mirror, or open the aiming card
  function ledge(b) {
    const i = S.s.placed.findIndex(Boolean); if (i < 0) placeAt(S.s.placed.findIndex(x => !x)); else pick(S.s.sel >= 0 && S.s.placed[S.s.sel] ? S.s.sel : i, b); }
  function pick(i, b) {
    S.s.sel = i; S.pop?.close(); const M = Ms[i], n = S.s.placed.filter(Boolean).length;
    const tabs = S.s.placed.map((on, k) => on ? `<button class="btn light" id="tm${k}" aria-pressed="${k === i}" style="background:#e6edf5;color:#17365e;border:2px solid #17365e;min-width:48px;${k === i ? 'outline:3px solid var(--cyan,#00aeef)' : ''}">${k + 1}</button>` : '').join('') + (n < 3 ? `<button class="btn light" id="tAdd" style="background:#e6edf5;color:#17365e;border:2px solid #17365e;">+ ${esc(K4.mirror)}</button>` : '');
    const p = S.pop = pop(`<div class="row" style="justify-content:center;gap:6px;direction:ltr">${tabs}</div><p class="q">${esc(K4.aim)}</p><div class="row" style="justify-content:center;gap:8px;direction:ltr">
      <button class="btn primary" style="font-size:24px;min-width:56px" id="tl" aria-label="${esc(K4.rotate)} 1">&larr;</button><button class="btn primary" style="font-size:24px;min-width:56px" id="tu" aria-label="${esc(K4.rotate)} 2">&uarr;</button><button class="btn primary" style="font-size:24px;min-width:56px" id="td" aria-label="${esc(K4.rotate)} 3">&darr;</button><button class="btn primary" style="font-size:24px;min-width:56px" id="tr" aria-label="${esc(K4.rotate)} 4">&rarr;</button></div>
      <div class="row"><button class="btn light" id="tRm" style="background:#e6edf5;color:#17365e;border:2px solid #17365e;">${esc(K4.remove)}</button></div>`, { pos: [24, 150] });
    { const box = document.createElement('div'); box.style.cssText = 'margin:6px 0;display:flex;justify-content:center'; const I = inset(); if (I) { box.append(I.cv); $('.q', p).after(box); I.show(i); } }
    const step = (dt, dl) => { if (S.s.motor) return; S.s.aimed = true; M.turn += dt; M.tilt += dl; S.update(); };
    const hold = (id, dt, dl) => { const e = $('#' + id, p); let t = null; e.onclick = () => step(dt, dl); e.onpointerdown = () => { t = setInterval(() => step(dt, dl), 120); }; e.onpointerup = e.onpointerleave = () => clearInterval(t); };
    hold('tl', -.5, 0); hold('tr', .5, 0); hold('tu', 0, .2); hold('td', 0, -.2);
    S.s.placed.forEach((on, k) => { if (on) $('#tm' + k, p).onclick = () => pick(k, b); });
    if ($('#tAdd', p)) $('#tAdd', p).onclick = () => { const k = S.s.placed.findIndex(x => !x); if (k >= 0) placeAt(k); };
    $('#tRm', p).onclick = () => { S.s.placed[i] = false; S.s.sel = -1; p.close(); S.update(); }; }
  // a close 3D look at the mirror being aimed: the real heliostat model, the sunbeam coming in and going out; dragging on it turns the mirror
  function inset() { if (S.inset !== undefined) return S.inset; try { const T = W3.THREE, cv = document.createElement('canvas'); cv.width = 400; cv.height = 240;
      cv.style.cssText = 'width:300px;max-width:100%;border-radius:12px;cursor:grab;touch-action:none;background:#7fa3cf'; cv.setAttribute('aria-label', K4.mirror);
      const R = new T.WebGLRenderer({ canvas: cv, antialias: true }); R.setClearColor(0x7fa3cf); const sc = new T.Scene(), cam = new T.PerspectiveCamera(38, 400 / 240, .1, 60); cam.position.set(2.6, 1.9, 4.6); cam.lookAt(0, 1.0, 0);
      sc.add(new T.HemisphereLight(0xdfeaff, 0x556070, 1.5)); const dl = new T.DirectionalLight(0xfff0d0, 2.2); sc.add(dl);
      const g0 = new T.Group(); sc.add(g0); const { glass } = w.heliostat(g0), pivot = glass.parent, o = V3(0, 1.1, 0);
      const mk = c => { const m = new T.Mesh(new T.CylinderGeometry(.05, .05, 1, 8).translate(0, .5, 0), new T.MeshBasicMaterial({ color: c })); sc.add(m); return m; }, bIn = mk(0xffe08a), bOut = mk(0xffc23d), up = V3(0, 1, 0);
      const lay = (m, a, d, L) => { m.position.copy(a); m.quaternion.setFromUnitVectors(up, d.clone().normalize()); m.scale.set(1, L, 1); };
      let cur = 0; const draw = () => { const M = Ms[cur], n = w.mirrorNormal(M), s = w.sunV, d = s.clone().negate(), r = d.clone().sub(n.clone().multiplyScalar(2 * d.dot(n))).normalize();
        pivot.lookAt(o.clone().add(n)); dl.position.copy(s).multiplyScalar(10); lay(bIn, o.clone().addScaledVector(s, 3.4), d, 3.4); lay(bOut, o, r, 3.4); bOut.visible = d.dot(n) < 0; R.render(sc, cam); };
      let last = null; cv.onpointerdown = e => { last = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; };
      cv.onpointermove = e => { if (!last || S.s.motor) return; const M = Ms[cur]; S.s.aimed = true; M.turn += (e.clientX - last[0]) * .06; M.tilt -= (e.clientY - last[1]) * .03; last = [e.clientX, e.clientY]; S.update(); };
      cv.onpointerup = cv.onpointercancel = () => { last = null; cv.style.cursor = 'grab'; };
      S.inset = { cv, draw, show: i => { cur = i; draw(); }, dispose: () => { try { R.dispose(); R.forceContextLoss(); } catch (e) {} } };
    } catch (e) { S.inset = null; } return S.inset; }
  S.clock = () => { if ($('#clock4')) return; const c = document.createElement('div'); c.id = 'clock4';
    Object.assign(c.style, { position: 'absolute', zIndex: 18, right: '24px', bottom: '18px', background: '#fffaf0', color: '#17242f', borderRadius: '14px', padding: '10px 16px', display: 'grid', gap: '6px', minWidth: '280px', boxShadow: '0 6px 20px rgba(0,0,0,.25)' });
    c.innerHTML = `<b style="text-align:center">${esc(K4.time)}: <span id="hr">${hourTxt(S.s.hour)}</span></b><input type="range" id="hour" min="12" max="${DAYEND4}" step=".25" value="${S.s.hour}" aria-label="${esc(K4.time)}">
      <div id="motL" hidden style="display:grid;gap:6px;justify-items:center;border-top:2px solid #d9e2ec;padding-top:8px"><b style="font-size:15px">${esc(K4.motor)}</b><button class="btn primary" id="motB" aria-pressed="false" style="font-size:20px;min-height:54px;min-width:220px;display:flex;gap:10px;align-items:center;justify-content:center">${GEAR4}<span>${esc(K4.motorOn)}</span></button></div>`;
    app.append(c); const off = S.leave; S.leave = () => { S.s.runT?.kill?.(); c.remove(); off(); };
    $('#hour', c).oninput = e => { S.s.runT?.kill?.(); S.s.running = false; S.s.hour = +e.target.value; $('#hr', c).textContent = hourTxt(S.s.hour); S.s.movedTime = true; if (S.s.motor) S.s.ranMotor = true; S.update(); };
    $('#motB', c).onclick = () => S.motor(!S.s.motor); };
  // round 20 (Jonatan 2026-11-22: "not clear if students are using the motor to follow the sun"): the motor is one big switch the student presses.
  // On: the clock runs from 12:00 to 13:45 by itself, the mirrors turn with the sun (a spinning ring on each), and the spot stays on the square.
  S.motor = on => { const b = $('#motB'); S.s.motor = on; S.s.usedMotor ||= on; S.s.runT?.kill?.(); S.s.running = false;
    if (b) { b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? K4.motorRun : K4.motorOn; b.style.background = on ? '#2f8f4e' : ''; }
    if (on) { const o = { h: S.s.hour }; S.s.running = true; S.s.ranMotor = false; S.s.runT = gsap.to(o, { h: DAYEND4, duration: RM ? .8 : 6, ease: 'none', delay: RM ? 0 : .6, /* round 21: from where the clock stands to the end of the day, about 6 s */
      onUpdate: () => { S.s.hour = Math.round(o.h * 12) / 12; const r = $('#hour'), t = $('#hr'); if (r) r.value = S.s.hour; if (t) t.textContent = hourTxt(S.s.hour); S.update(); },
      onComplete: () => { S.s.running = false; S.s.ranMotor = true; S.update(); } }); }
    S.update(); };
  // what is happening up on the mountain, in words, next to the mirrors (Jonatan 2026-11-22: "what is going up there?")
  S.cap = k => { if (view) return; let c = $('#mtn4'); if (!c) { c = document.createElement('div'); c.id = 'mtn4'; c.className = 'mtn4'; c.setAttribute('role', 'status'); c.setAttribute('aria-live', 'polite'); app.append(c); const off = S.leave; S.leave = () => { c.remove(); off(); }; }
    const t = k === 'aim' ? K4.aim : k === 'cloud' ? N4.cloud : k === 'snow' ? N4.snow : MT4[k]; if (c.dataset.k === k) return; c.dataset.k = k;
    c.innerHTML = `<b>${MTN4}${esc(MT4.title)}</b><span>${esc(t)}</span>`; S.capAt(); if (!RM) gsap.fromTo(c, { scale: 1.08 }, { scale: 1, duration: .5, ease: 'back.out(2)' }); };
  // beside the mirror (never over it), with a dashed pointer line drawn to it in after()
  S.capM = () => { const i = S.s.placed.findIndex(Boolean); return Ms[i < 0 ? 1 : i]; };
  S.capAt = () => { const c = $('#mtn4'); if (!c) return; const q = W3.project(S.capM().pos, stage), p = toScreen(q.x, q.y), r = app.getBoundingClientRect(), w = c.offsetWidth || 360, h = c.offsetHeight || 80;
    let L = p.x - r.left - w - 70; if (L < 12) L = p.x - r.left + 70;
    c.style.left = Math.max(12, Math.min(r.width - w - 12, L)) + 'px'; c.style.top = Math.max(64, Math.min(r.height * .45, p.y - r.top - h / 2)) + 'px'; };
  if (view) S.s.placed = [true, true, true];
  W3.frame.push(S.redraw = () => !S.gone && S.draw()); const off = S.leave; S.leave = () => { W3.frame.splice(W3.frame.indexOf(S.redraw), 1); off(); };
  // the same place again (a later part 4 card, the ending) may not fly at all: start anyway after a moment
  const start = () => { if (S.gone || S.ready) return; S.ready = true; S.update(); };
  S.arrived.then(start); setTimeout(start, RM ? 50 : 700);
  return S;
}
// ---------- round 20 (Jonatan 2026-11-22: reorder): part 4 opens with the valley cut across, seen from the side. Why the low winter sun never reaches the square → so we need mirrors.
// (it was the end of part 2.) The valley cut across, seen from the side: the real terrain sliced at the square; place the meter, drag the sun, make it stronger ----------
function valley(mode) {
  const V = P4.valley; setTitle(P4.title, P4.sub); trayShow(null);
  const S = scene({ id: 'valley', place: 'valleySide', thorTop: false, hots: [{ id: 'square', measure: true, lab: true, label: V.square, p3: () => W3.square, r: 3, min: 34, on: () => {} }],
    after: S => rayDraw(S),
    lux: S => S.s.sunLit ? Math.round(20000 * S.s.power) : 2 * S.s.power,
    onTool: (k, p, S, e, h) => { if (k === 'meter') { S.s.placed = true; holster(); hudLux(S.luxAt()); readFly(W3.square, $('#hlux')); S.s.step?.(); S.draw(); return true; } return false; }, // the meter goes on the square wherever the click lands: there is only one spot to measure here
    enter: S => { S.s = { sun: [16, 42], power: 1, placed: false, sunLit: false }; W3.valleyCut(true); }, leave: () => { W3.valleyCut(false); W3.morning(); } });
  // the sun: a picture you drag across the sky; a click opens its strength. Where it is on the screen is where the real sun is, seen from the square
  const sun = S.sprite('sun', A('sun-icon'), ...S.s.sun, 7, { pointerEvents: 'auto', cursor: 'grab', touchAction: 'none' }); sun.setAttribute('aria-label', V.sunLabel); sun.setAttribute('role', 'slider'); sun.tabIndex = 0;
  // the sun moves only on its sky arc: low behind the south mountain (blocked) up to high over the valley (lit); never down inside the valley (audit 2026-11-18)
  // round 19 (Jonatan 2026-11-22: "we should see the sun behind the mountain... maybe we need zoom out"): the arc is built from the real mountain outline on
  // the screen, once the view has settled. Low: in the sky above the far (south) side of the south mountain; high: over the valley. Never below the outline.
  let ARC = null; const arcBuild = () => { const xs = W3.project(V3(W3.CUTX, W3.H(W3.CUTX, 300), 300), stage).x, x0 = Math.max(6, Math.min(12, xs)), r0 = ridgeAt(x0) ?? 40, lo = [x0, r0 - 5], hi = [46, 10];
    ARC = []; for (let i = 0; i <= 90; i++) { const t = i / 90, x = lo[0] + (hi[0] - lo[0]) * t, y0 = lo[1] + (hi[1] - lo[1]) * Math.sin(Math.PI / 2 * t), r = ridgeAt(x); ARC.push([x, r == null ? y0 : Math.min(y0, r - 7)]); } };
  const arc = t => ARC ? ARC[Math.max(0, Math.min(90, Math.round(t * 90)))] : [3 + 45 * t, 10 + 46 * (1 - Math.sin(Math.PI / 2 * t))];
  const onArc = (x, y) => { const W = stage.clientWidth || innerWidth, Hh = stage.clientHeight || innerHeight; let bt = 0, bd = 1e9; for (let i = 0; i <= 90; i++) { const a = arc(i / 90), d = ((a[0] - x) * W) ** 2 + ((a[1] - y) * Hh) ** 2; if (d < bd) { bd = d; bt = i / 90; } } S.s.t = bt; return arc(bt); };
  const inSky = onArc;
  let moved = false;
  sun.onpointerdown = e => { sun.setPointerCapture(e.pointerId); moved = false; gl?.kill(); gl = null; sun.onpointermove = ev => { if (!moved) { stopGhost(); sun.classList.remove('sunpulse'); } moved = true; S.s.lastDrag = Date.now(); const q = pt(ev); S.s.sun = inSky(q.x, q.y); place(); }; sun.onpointerup = () => { sun.onpointermove = null; if (!moved) powerPop(); S.s.lastDrag = Date.now(); S.s.step?.(); if (moved && S.s.boost && S.s.sunLit) glideLow(); /* round 21 (item 11): dragged up while the strength card is open: the sun glides back low once, so the wait can still end */ }; };
  sun.onkeydown = e => { const d = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key]; if (d) { S.s.t = Math.max(0, Math.min(1, (S.s.t ?? .08) + (d[0] || -d[1]) / 60)); S.s.sun = arc(S.s.t); place(); S.s.step?.(); } if (e.key === 'Enter') powerPop(); };
  const place = () => { sun.style.left = S.s.sun[0] + '%'; sun.style.top = S.s.sun[1] + '%'; const d = W3.sunFromScreen(S.s.sun[0], S.s.sun[1], stage); S.s.dir = d; W3.setSunDir(d); S.s.sunLit = W3.squareLit(d); if (S.s.placed) hudLux(S.luxAt()); S.draw(); behindRidge(); if (S.s.boost) pops.forEach(q => q.place?.()); };
  // a low winter sun sets BEHIND the mountain: the part of the sun below the ridge line is hidden, never drawn on the slope (sweep 2026-11-19)
  const ridgeAt = x => { let best = null, bd = 1e9; for (let z = 420; z >= -420; z -= 5) { const q = W3.project(V3(W3.CUTX, W3.H(W3.CUTX, z), z), stage); const dd = Math.abs(q.x - x); if (!q.behind && dd < bd) { bd = dd; best = q.y; } } return best; };
  const maskSun = m => { sun.style.maskImage = m; sun.style.webkitMaskImage = m; };
  function behindRidge() { const ry = ridgeAt(S.s.sun[0]); if (ry == null) { maskSun(''); return; } const r = sun.getBoundingClientRect(), s0 = stage.getBoundingClientRect(), py = s0.top + ry / 100 * s0.height;
    const hide = Math.max(0, Math.min(.6, (r.bottom - py) / (r.height || 1))), cut = Math.round((1 - hide) * 100); /* at most 60% hidden: the top always peeks over the ridge */
    maskSun(hide > 0 ? `linear-gradient(to bottom, #000 ${cut - 4}%, transparent ${cut}%)` : ''); } // a mask (not clip-path): the hidden part still takes the drag
  function powerPop(auto) { pops.filter(q => q.querySelector('#pw')).forEach(q => q.close()); const p = pop(`<p class="q">${esc(V.boost)}</p><input type="range" min="1" max="5" step="1" value="${S.s.power}" id="pw" style="width:100%" aria-label="${esc(V.boost)}">`, { at: sun });
    if (auto) $('#pw', p).classList.add('thumbhand'); /* round 21: the handle pulses until it is moved */ $('#pw', p).oninput = e => { $('#pw', p).classList.remove('thumbhand'); S.s.power = +e.target.value; if (!S.s.sunLit && S.s.power > 2) S.s.boostedLow = true; place(); S.s.step?.(); }; }
  // round 21 (item 11, Jonatan 2026-12-09: "game stuck there"): every wait shows what to do. The sun pulses and a ghost sun glides up the arc (after 5 s without a drag, again every 6 s);
  // at the strength step the sun glides back low by itself and the strength card opens at it, its handle pulsing.
  let gl = null, ghostT = 0, ghost = null, ghostTw = null; S.s.lastDrag = 0;
  const lowT = .04, setT = t => { S.s.t = t; S.s.sun = arc(t); place(); };
  function glideLow(then) { if (gl) return; const t0 = S.s.t ?? lowT; const done = () => { gl = null; if (S.gone) return; if (!S.s.sunLit && S.s.power > 2) { S.s.boostedLow = true; S.s.step?.(); } then?.(); }; if (t0 <= lowT + .01) { done(); return; } if (RM) { setT(lowT); done(); return; }
    const o = { t: t0 }; gl = gsap.to(o, { t: lowT, duration: 1.2, ease: 'power2.inOut', onUpdate: () => !S.gone && setT(o.t), onComplete: done }); }
  function stopGhost() { clearTimeout(ghostT); ghostT = 0; ghostTw?.kill(); ghostTw = null; ghost?.remove(); ghost = null; }
  function ghostRun() { if (S.gone || !ARC || S.s.sunLit || S.s.boost) return; if (Date.now() - S.s.lastDrag < 5000 || document.querySelector('.pop')) return;
    ghost?.remove(); ghost = sun.cloneNode(true); ghost.removeAttribute('role'); ghost.removeAttribute('tabindex'); ghost.removeAttribute('aria-label'); ghost.dataset.id = 'sunghost'; ghost.classList.add('sunghost'); ghost.classList.remove('sunpulse'); ghost.style.pointerEvents = 'none'; ghost.style.maskImage = ghost.style.webkitMaskImage = ''; S.spr.append(ghost);
    const o = { t: S.s.t ?? lowT }, t1 = Math.min(1, o.t + .5), at = () => { const a = arc(o.t); ghost.style.left = a[0] + '%'; ghost.style.top = a[1] + '%'; }; at();
    ghostTw = gsap.timeline({ onComplete: () => { ghost?.remove(); ghost = null; } }).fromTo(ghost, { autoAlpha: 0 }, { autoAlpha: .75, duration: .3 }).to(o, { t: t1, duration: 1.6, ease: 'power1.inOut', onUpdate: at }, '<').to(ghost, { autoAlpha: 0, duration: .4 }); }
  S.dragHelp = on => { stopGhost(); sun.classList.toggle('sunpulse', !!on && !S.s.lastDrag); if (!on || RM) return; ghostT = setTimeout(function again() { ghostRun(); ghostT = setTimeout(again, 6000); }, 5000); };
  S.boostHelp = () => { S.s.boost = true; stopGhost(); sun.classList.remove('sunpulse'); glideLow(() => { if (!S.gone && !pops.some(q => q.querySelector('#pw'))) powerPop(true); }); };
  S.place = place; W3.frame.push(S.redraw = () => !S.gone && S.draw()); const off = S.leave; S.leave = () => { stopGhost(); gl?.kill(); W3.frame.splice(W3.frame.indexOf(S.redraw), 1); off(); };
  sun.style.visibility = 'hidden'; S.arrived.then(() => setTimeout(() => { if (S.gone) return; arcBuild(); S.s.t = .04; S.s.sun = arc(.04); place(); sun.style.visibility = ''; }, RM ? 100 : 900)); return S; // the arc is measured once the cut view has settled (it opens under a short fade)
}
// the straight line from the sun to the square, stopped where it meets the ridge (the real terrain)
// the winter/summer label goes above the sun (under it, the south mountain name covered it: audit 2026-11-18); under it only at the top of the sky
function rayDraw(S) { if (!S.s.dir) return; const g = fx.getContext('2d'), W = fx.width, H = fx.height, sp = S.s.sun, q = W3.project(W3.square, stage), [sx, sy] = [sp[0] / 100 * W, sp[1] / 100 * H], [qx, qy] = [q.x / 100 * W, q.y / 100 * H];
  let ex = qx, ey = qy; if (!S.s.sunLit) { let hit = null; { const P = W3.planePoint(sp[0], sp[1], stage, W3.CUTX), Q = W3.square; for (let i = 1; i <= 400 && !hit; i++) { const k = i / 400, x = P.x + (Q.x - P.x) * k, y = P.y + (Q.y - P.y) * k, z = P.z + (Q.z - P.z) * k; if (y < W3.H(x, z)) hit = V3(x, y, z); } } // round 19: the X where the ray first meets the mountain, coming from the sun
    hit ||= W3.blockAt(S.s.dir); if (hit) { const b = W3.project(hit, stage); ex = b.x / 100 * W; ey = b.y / 100 * H; } }
  g.save(); g.strokeStyle = 'rgba(255,214,110,.95)'; g.lineWidth = 3 + S.s.power; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke();
  if (!S.s.sunLit) { g.setLineDash([8, 10]); g.strokeStyle = 'rgba(255,214,110,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(ex, ey); g.lineTo(qx, qy); g.stroke();
    g.setLineDash([]); g.fillStyle = '#c0502e'; g.beginPath(); g.arc(ex, ey, 13, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(ex - 6, ey - 6); g.lineTo(ex + 6, ey + 6); g.moveTo(ex + 6, ey - 6); g.lineTo(ex - 6, ey + 6); g.stroke(); }
  if (S.s.placed) { g.fillStyle = S.s.sunLit ? 'rgba(255,214,110,.9)' : 'rgba(180,200,230,.85)'; g.beginPath(); g.arc(qx, qy, 9, 0, 7); g.fill(); }
  g.font = '700 18px Assistant, sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.shadowColor = '#000'; g.shadowBlur = 6; const lb = S.s.sunLit ? P4.valley.summer : P4.valley.winter, lw = g.measureText(lb).width / 2 + 10; g.fillText(lb, Math.max(lw, Math.min(W - lw, sx)), sy - 58 > 80 ? sy - 56 : sy + 58); g.restore(); }
// 2026-12-08: the meter number, also on the square in the picture (where she looks): the same number as the top bar, anchored at the square, growing up to about 1.4x and turning from cool to warm as the value rises
function sqBadge(S) { const b = document.createElement('div'); b.id = 'sqLux'; b.className = 'sqlux'; b.hidden = true; b.setAttribute('aria-hidden', 'true'); S.hotL.append(b);
  const mix = (c1, c2, t) => c1.map((v, i) => Math.round(v + (c2[i] - v) * t)), fr = () => { if (S.gone || !b.isConnected) { b.remove(); const i = W3.frame.indexOf(fr); if (i >= 0) W3.frame.splice(i, 1); return; }
    const hl = $('#hlux'), v = S.luxAt(); b.hidden = !hl || hl.hidden || !S.s.placed; if (b.hidden) return; const q = W3.project(W3.square, stage); b.textContent = $('#hluxV').textContent; // the same text, so the same format and unit
    const t = Math.max(0, Math.min(1, Math.log10(Math.max(1, v)) / 4.3)), c = mix([126, 208, 255], [255, 170, 60], t); b.style.left = q.x + '%'; b.style.top = q.y + '%'; b.style.setProperty('--k', (1 + .4 * t).toFixed(3)); b.style.color = `rgb(${c})`; b.style.borderColor = `rgb(${c})`; };
  W3.frame.push(fr); fr(); }
beat('p4.valley', 'p4', async () => {
  const V = P4.valley, S = valley(); await S.arrived; sqBadge(S);
  chrome(true); await line(V.lead, U.next, 'think'); await line(V.intro); const hint = idleHint(9000, () => !S.s.placed && (st.tools.meter && held !== 'meter' ? needTool('meter') : thor(V.placeHint))); thor(V.placeHint); if (st.tools.meter && held !== 'meter') swapTool('meter'); /* round 21: the meter comes to hand by itself */
  await new Promise(r => S.s.step = () => S.s.placed && r()); hint.cancel(); thor(V.placed, { stay: true }); S.dragHelp(true); /* round 21: the line stays up until the light reaches the square */
  await new Promise(r => S.s.step = () => S.s.sunLit && r()); S.dragHelp(false); await wait(500); await line(V.reached, U.next, 'cheer'); thor(V.tryBoost, { stay: true }); S.boostHelp();
  await new Promise(r => S.s.step = () => S.s.boostedLow && r()); await wait(600); closePops();
  // the solved valley (the low sun, its ray stopped by the mountain, the block mark) goes into the journal with the part-4 conclusions
  await keepShot('p4valley'); await line(V.boosted, U.next, 'think');
  summary('p4valley', V.summary.title, V.summary.lines); hudLux(null); await line(V.bridge, U.next, 'think'); thorHide(); // round 20: the bridge to the mirrors
});

// the opening on the real square (3D): the meter goes on the snow of the square, in the mountain's shadow at noon
function square4() {
  const S = scene({ id: 'square4', place: 'square', hots: [{ id: 'square', measure: true, lab: true, label: P4.valley.square, p3: () => V3(0, W3.H(0, -2.5) + .02, -2.5), r: .6, min: 36, on: () => {} }],
    lux: () => 2,
    onTool: (k, p, S) => { if (k === 'meter') { S.s.placed = true; holster(); hudLux(S.luxAt()); readFly(V3(0, W3.H(0, -2.5) + .02, -2.5), $('#hlux')); S.s.step?.(); return true; } return false; },
    enter: S => { S.s = { placed: false }; }, leave: () => W3.morning() });
  S.arrived.then(() => { if (S.gone) return; W3.world.setSun(DAY4(), 12); W3.world.moon.visible = false; });
  S.update = () => {};
  return S;
}
beat('p4.open', 'p4', async () => {
  const S = square4(); chrome(true); S.update(); journal('idea'); await line(P4.open[0], U.next, 'think'); closeJournal(); thor(P4.open[1]);
  const h = idleHint(8000, () => !S.s.placed && (held !== 'meter' ? needTool('meter') : thor(P4.placeHint))); if (st.tools.meter && held !== 'meter') swapTool('meter'); await new Promise(r => S.s.step = () => S.s.placed && r()); h.cancel();
  const lux = S.luxAt(); measure(P4.table.before + ' · 12:00', lux); st.flags.luxBefore = lux; save(); await line(tpl(P4.before, { lux: fmtLux(lux) }));
  // which mountain, and why
  const it = ITEMS['p4-where'] = { id: 'p4-where', label: P4.title, icon: 'mirror' }; const G = P4.guess;
  const p = pop(`<span class="tag">${esc(U.guessTag)}</span><p class="q">${esc(G.q)}</p>${optsHtml(G.options)}<p class="q" id="rq">${esc(G.reasonQ)}</p><div id="rs">${optsHtml(G.reasons)}</div><div class="row"><button class="btn primary" id="gSave" disabled>${esc(U.saveJournal)}</button></div>`, { wide: true, noX: true });
  let a = -1, r = -1; $$('.opts', p)[0].querySelectorAll('.opt').forEach(b => b.onclick = () => { a = +b.dataset.i; $$('.opts', p)[0].querySelectorAll('.opt').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#rq', p).hidden = $('#rs', p).hidden = false; p.place(); });
  $('#rs', p).querySelectorAll('.opt').forEach(b => b.onclick = () => { r = +b.dataset.i; $('#rs', p).querySelectorAll('.opt').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#gSave', p).disabled = false; });
  await clickOn(p, '#gSave'); p.close(); st.guesses[it.id] = { i: a, q: G.q, text: G.options[a] + ' · ' + G.reasons[r] }; note(it); save(); jWrite('guess', it.id); thorHide();
});
beat('p4.build', 'p4', async () => {
  const S = mirrors4(); S.s.placed0 = true; await S.arrived;
  const itM = ITEMS['p4-mirror'] = { id: 'p4-mirror', label: P4.mirror.concl.title, icon: 'mirror' };
  while (!st.guesses[itM.id] && !S.gone) await guessWith({ ...itM, story: '', guess: P4.mirror.guess }, null); // round 19: closing the guess with X asks it again; the mirrors wait for the guess
  thor(K4.doMirrors); chipTell(K4.doMirrors);
  const said = new Set(); let lastNote = 0; const say = (k, force) => { if (said.has(k) && !force) return; said.add(k); thor(N4[k]); lastNote = Date.now(); };
  let phase = 'lit';
  // round 22 (Jonatan 2026-12-10: thor ready for every situation): after the first mirror too, 14 s with no click: the current step's own note (the line the step already uses), repeatable (it was a one-shot, only before the first mirror). Thor says it at most once per 20 s and only when nothing else is open.
  const curNote = () => !S.s.placedAny || phase === 'lit' ? K4.doMirrors : phase === 'time' ? N4.timeAsk : phase === 'lost' ? (S.s.motor ? MT4.motor : S.s.hour >= 13.5 ? MT4.hand : N4.lost.split('? ').pop()) : '';
  let hint = null; const touch = () => hint?.reset(14000); stage.addEventListener('pointerdown', touch);
  hint = idleHint(14000, () => { if (S.gone || phase === 'held') return; const t = S.s.running ? '' : curNote(); if (t) { chipTell(t); say22('p4idle', t); } hint.reset(14000); });
  await new Promise(res => S.s.step = () => {
    if (S.gone) return;
    const lit = S.s.hits > 0, off = w4hitsOff(S);
    if (off && phase === 'lit' && S.s.aimed) say('dazzle');
    if (phase === 'lit' && lit) { phase = 'time'; say('lit'); chipTell(''); { const it = ITEMS['p4-mirror']; if (it && st.guesses[it.id] && !st.results[it.id]) result(it, P4.mirror.concl.text[0], P4.mirror.guess.match.includes(st.guesses[it.id].i)); } star('p4.lit', $('#hlux'));
      guessCard('p4-mirror', null, '', P4.mirror.guess.match).then(() => setTimeout(() => { if (S.gone) return; thor(N4.timeAsk); chipTell(N4.timeAsk); S.clock(); }, RM ? 300 : 2600)); /* round 22: guess vs experiment first */
    } // round 21 (item 12, Jonatan 2026-12-09: "the clouds / the snow story is irrelevant"): no cloud and no snow event any more
    if (phase === 'time' && S.s.movedTime && !lit && !S.s.motor) { phase = 'lost'; S.s.lostOnce = true; say('lost'); chipTell(N4.lost.split('? ').pop()); motorShow(); S.update();
    }
    if (phase === 'lost' && lit && !S.s.motor && S.s.hour < 13.5) { phase = 'time'; S.s.movedTime = false; said.delete('lost'); thor(N4.timeAsk); chipTell(N4.timeAsk); }
    // round 20: re-aiming by hand still works, but the sun keeps moving, so the motor is the step that ends the task (Jonatan 2026-11-22: make the motor a clear student step)
    if (phase === 'lost' && lit && !S.s.motor && S.s.hour >= 13.5 && !said.has('hand')) { said.add('hand'); thor(MT4.hand); chipTell(MT4.hand); motorShow(); }
    if (S.s.lostOnce && phase !== 'held' && S.s.motor && S.s.ranMotor && !S.s.running) { /* round 21: the run itself ends the step, no hour drag needed */ phase = 'held'; say('held'); chipTell(''); star('p4.held', $('#hlux')); keepShot('p4mirror'); st.flags.motor = !!S.s.usedMotor; st.flags.luxAfter = S.luxAt(); save(); res(); }
    if (S.s.lostOnce && S.s.motor && S.s.running && !said.has('motorRun')) { said.add('motorRun'); thor(MT4.motor); chipTell(MT4.motor); /* Thor says it during the run */ }
  });
  hint.cancel(); stage.removeEventListener('pointerdown', touch);
  { const it = ITEMS['p4-where']; if (it && st.guesses[it.id]) result(it, P4.guess.options[0], (P4.guess.match || [0]).includes(st.guesses[it.id].i)); }
  await line(P4.done, U.next, 'cheer'); st.shots = { mirrors: S.s.placed.filter(Boolean).length }; thorHide(); hudLux(null);
});
// a spot of light that lands on the valley floor but not on the square: on a road or a house (the real Rjukan mirrors had to avoid dazzling drivers)
function w4hitsOff(S) { return W3.world.mirrors.some((M, i) => S.s.placed[i] && M.on && M.hit && M.hit.z > 4.5 && M.hit.z < 9); }
beat('p4.mirror', 'p4', async () => { mirrors4('view'); await conceptCard(P4.mirror.concl, 'p4mirror'); });
beat('p4.table', 'p4', async () => { mirrors4('view'); const T = P4.table, before = st.flags.luxBefore ?? 2, after = st.flags.luxAfter ?? 9000, h = st.flags.motor ? 2 : 1; /* the clock runs 12:00-14:00: with the motor the whole range */ const hoursTxt = h === 1 ? 'כשעה' : tpl(T.hoursAfter, { h }); /* 2026-12-08: one hour reads "כשעה", not "כ־1 שעות" */
  const p = pop(`<h3>${esc(T.title)}</h3><table style="border-collapse:collapse;font-size:19px;width:100%"><tr><th></th><th style="padding:6px">${esc(T.before)}</th><th style="padding:6px">${esc(T.after)}</th></tr>
    <tr><td style="padding:6px;font-weight:700">${esc(U.luxShort)}</td><td style="text-align:center;direction:ltr">${fmtLux(before)} lx</td><td style="text-align:center;direction:ltr;font-weight:800;color:var(--ok)">${fmtLux(after)} lx</td></tr>
    <tr><td style="padding:6px;font-weight:700">${esc(T.hours)}</td><td style="text-align:center">${esc(T.hoursBefore)}</td><td style="text-align:center;font-weight:800;color:var(--ok)">${esc(hoursTxt)}</td></tr></table><div class="row"><button class="btn primary" id="tGo">${esc(U.saveJournal)}</button></div>`, { wide: true, noX: true });
  await clickOn(p, '#tGo'); p.close(); summary('p4table', T.title, [`${T.before}: ${fmtLux(before)} לוקס · ${T.after}: ${fmtLux(after)} לוקס`, `${T.hours}: ${T.hoursBefore} → ${hoursTxt}`]); });
beat('p4.path', 'p4', async () => { mirrors4('view'); await fillGame(P4.path, 'p4path'); });
beat('p4.sustain', 'p4', async () => { mirrors4('view'); const T = P4.sustain; await sortGame(T, T.cards); summary('p4sustain', T.title, T.cols.map(c => `**${c.head}:** ${T.cards.filter(k => k.col === c.id).map(k => k.label).join(', ')}`)); });
beat('p4.real', 'p4', async () => { mirrors4('view'); const R4 = P4.real;
  const p = pop(`<h3>${esc(R4.title)}</h3>${R4.beats.map(b => `<div class="rb4" style="display:grid;grid-template-columns:70px 1fr;gap:10px;align-items:start"><b style="font:400 24px var(--f-title);color:var(--navy)">${b.y}</b><div><p>${esc(b.t)}</p>${b.pic ? `<img src="${A(b.pic)}" alt="" style="width:100%;max-height:150px;object-fit:cover;border-radius:10px;margin-top:6px">` : ''}</div></div>`).join('')}
    <p class="q">${esc(R4.q)}</p>${optsHtml(R4.options)}<p class="fb"></p>`, { wide: true, noX: true });
  if (!RM) gsap.from($$('.rb4', p), { x: 30, autoAlpha: 0, stagger: .5, duration: .5 });
  const i = await pickOpt(p); $('.fb', p).innerHTML = `<span class="okl">${esc(R4.ok)}</span>`; summary('p4real', R4.title, [...R4.beats.map(b => `${b.y}: ${b.t}`), `${R4.q} ${R4.options[i]}`]); await wait(1200); p.close(); });
const pickOpt = root => new Promise(r => $$('.opt', root).forEach(b => b.onclick = () => r(+b.dataset.i)));
beat('p4.practice', 'p4', async () => { mirrors4('view'); await practice(P4.practice, 'p4'); });
beat('p4.stamp', 'p4', async () => { mirrors4('view'); await cvAuto('p4'); await stampIt(P4.stamp.name, P4.stamp.sub); closeJournal(); st.partsDone.p4 = 1; save(); cvOffer('p4'); await REC.reflect('p4'); });
