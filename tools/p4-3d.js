// v3 in 3D: the puzzle runs on the real valley cut (seen square-on from the east, so angles on the screen are true angles).
// The ground line and the square come from the real terrain, projected each time the view settles. The sun is a "game sun" in the plane of the cut:
// 20° at noon down to 12° at 14:00 (the real one is 6.6°, which leaves almost nothing lit), below the south ridge (27.5° from the square), so the square stays dark;
// the 3D world gets the same sun, so its shadows agree with the rays.
let TERR = [], SOUTH = [], FLOOR = [[-2, 99], [102, 99]], SQ = { x: 50, y: 90, r: 3.6 }, ROAD = [66, 86], KY = .5625;
const SUNANG = h => 20 - (h - 12) * 4;
const u = ([x, y]) => [x, y * KY], v = ([x, y]) => [x, y / KY]; // stage % ↔ a square space for angles
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, k) => [a[0] * k, a[1] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1], nrm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l]; };
const dirOf = deg => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)];
const SUNPIC = h => { const d = dirOf(SUNANG(h)), c = u([SQ.x, SQ.y]), t = (c[0] - 9) / d[0], p = v(sub(c, mul(d, t))); return [9, Math.max(9, p[1])]; };
function geo4() { const st0 = stage.getBoundingClientRect(); KY = st0.height / st0.width; const P = p => { const q = W3.project(p, stage); return [q.x, q.y]; };
  TERR = []; SOUTH = []; for (let z = 230; z >= -170; z -= 2.5) { const q = P(V3(W3.CUTX, W3.H(W3.CUTX, z), z)); TERR.push(q); if (z >= -2) SOUTH.push(q); }
  const q = P(W3.square); SQ = { x: q[0], y: q[1], r: 3.6 }; ROAD = [SQ.x + 14, SQ.x + 34]; }
//==SPLIT==
  const sees = p => { const back = mul(d, -1); for (let i = 0; i < SOUTH.length - 1; i++) if (segHit(p, back, u(SOUTH[i]), u(SOUTH[i + 1]))) return false; return true; };
//==SPLIT==
function valley4() {
  setTitle(P4.title, P4.sub); trayShow(null); NAV.back = null;
  const S = scene({ id: 'valley4', place: 'valleySide', thorTop: true, hots: [{ id: 'square', measure: true, label: P2.valley.square, p3: () => W3.square, r: 3, min: 34, on: () => {} }],
    glows: S => [{ x: S.w.sun?.[0] ?? 9, y: S.w.sun?.[1] ?? 12, r: 7, c: 'rgba(255,214,110,.9)', a: S.s.cloud ? .2 : 1 }, ...(S.w.squareHits ? [{ x: SQ.x, y: SQ.y, r: 9 + S.w.squareHits * 3, c: 'rgba(255,222,130,.85)', a: 1 }] : [])],
    after: S => { const g = fx.getContext('2d'), W = fx.width, H = fx.height, P = q => { const s = v(q); return [s[0] / 100 * W, s[1] / 100 * H]; };
      g.save(); g.lineCap = 'round'; for (const [a, b] of S.w.segs || []) { g.strokeStyle = 'rgba(255,216,110,.95)'; g.lineWidth = 4; g.shadowColor = 'rgba(255,200,80,.9)'; g.shadowBlur = 12; g.beginPath(); g.moveTo(...P(a)); g.lineTo(...P(b)); g.stroke(); }
      g.shadowBlur = 0; g.font = '700 17px Assistant, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.shadowColor = '#000'; g.shadowBlur = 5; g.fillText(P2.valley.square, SQ.x / 100 * W, (SQ.y - 6) / 100 * H); g.restore(); },
    lux: S => S.s.cloud ? 1 : 2 + (S.w.squareHits || 0) * 9000,
    onTool: (k, p, S, e, h) => { if (k === 'meter' && (h?.id === 'square' || near(p, SQ.x, SQ.y, 10))) { S.s.placed = true; holster(); hudLux(S.luxAt()); S.s.step?.(); return true; } return false; },
    enter: S => { S.s = { hour: 12, objs: [], cloud: false }; S.w = {}; W3.valleyCut(true); },
    leave: S => { W3.valleyCut(false); for (const o of S.s.objs) obj3d(o, true); W3.morning(); } });
  S.update = () => { if (!S.ready) return; const el = SUNANG(S.s.hour) * Math.PI / 180; W3.setSunDir(V3(0, Math.sin(el), Math.cos(el)));
    S.w = world(S.s.objs, S.s.hour, S.s.cloud); S.sprite('sunPic', A('sun-icon'), ...SUNPIC(S.s.hour), 6, { opacity: S.s.cloud ? .25 : 1 }); for (const o of S.s.objs) drawObj(S, o); if (S.s.placed) hudLux(S.luxAt()); S.draw(); S.s.step?.(); };
  S.arrived.then(() => requestAnimationFrame(() => requestAnimationFrame(() => { if (S.gone) return; geo4(); S.ready = true; S.update(); })));
  return S;
}
const SPR = { mirror: { pic: 'mirror', w: 6 }, pipe: { pic: 'pipe-straight', w: 13 }, bent: { pic: 'pipe-bent', w: 8.5 } };
// each placed thing is a real 3D object on the mountain (a mirror panel, a copper pipe); the picture stays as an invisible handle to drag and turn
const M4 = {}; const m4 = () => { if (M4.mirror) return M4; const T = W3.THREE;
  M4.mirror = new T.MeshStandardMaterial({ color: 0xe8eef5, metalness: 1, roughness: .06, emissive: 0x000000 }); M4.lit = new T.MeshStandardMaterial({ color: 0xfff4d8, metalness: .6, roughness: .1, emissive: 0xffc860, emissiveIntensity: .9 });
  M4.snow = new T.MeshStandardMaterial({ color: 0xf4f7fb, roughness: .95 }); M4.frame = new T.MeshStandardMaterial({ color: 0x3a3f46, metalness: .7, roughness: .5 }); M4.copper = new T.MeshStandardMaterial({ color: 0xc27a48, metalness: .85, roughness: .35, emissive: 0x2a1004, emissiveIntensity: .4 }); return M4; };
function obj3d(o, remove) { const T = W3.THREE, sc = W3.world.scene; if (o.m) { sc.remove(o.m); o.m.traverse(n => n.geometry?.dispose()); o.m = null; } if (remove) return; m4();
  const at = q => { const s = v(q); return W3.planePoint(s[0], s[1], stage); }, g = new T.Group(); const P = parts(o);
  const bar = (a, b, r, mat, depth) => { const d = b.clone().sub(a), L = d.length(); const m = depth ? new T.Mesh(new T.BoxGeometry(depth, L, r), mat) : new T.Mesh(new T.CylinderGeometry(r, r, L, 16), mat); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); m.castShadow = true; g.add(m); return m; };
  if (P.mirror) { const a = at(P.mirror[0]), b = at(P.mirror[1]); const face = bar(a, b, .12, o.snow ? M4.snow : o.lit ? M4.lit : M4.mirror, 1.6); const n = V3(0, 0, 0);
    // a frame and a post into the mountain
    const c = a.clone().lerp(b, .5); const post = new T.Mesh(new T.CylinderGeometry(.08, .1, 2.2, 8), M4.frame); post.position.copy(c).add(V3(0, -1.1, 0)); g.add(post); }
  else { const r = at(add(u([o.x, o.y]), mul([0, 1], P.half))).distanceTo(at(u([o.x, o.y])));
    if (o.type === 'pipe') bar(at(P.tips[0].p), at(P.tips[1].p), r, M4.copper);
    else { const e = at(P.elbow); bar(at(P.tips[0].p), e, r, M4.copper); bar(e, at(P.tips[1].p), r, M4.copper); const j = new T.Mesh(new T.SphereGeometry(r * 1.05, 16, 12), o.bendMirror ? M4.mirror : M4.copper); j.position.copy(e); g.add(j); } }
  sc.add(g); o.m = g; }
function drawObj(S, o) { const s = SPR[o.type]; let e = S.spr.querySelector(`[data-id="${o.id}"]`);
  if (!e) { e = S.sprite(o.id, A(s.pic), o.x, o.y, s.w, { pointerEvents: 'auto', cursor: 'grab', touchAction: 'none', opacity: 0 }); e.setAttribute('role', 'button'); e.setAttribute('aria-label', K4[o.type === 'pipe' ? 'straight' : o.type]); e.tabIndex = 0; e.onpointerdown = ev => grab(S, o, ev); e.onkeydown = ev => keyTurn(S, o, ev); }
  e.style.left = o.x + '%'; e.style.top = o.y + '%';
  e.style.transform = o.type === 'bent' ? `translate(-88%,-14%) rotate(${o.a}deg)` : `translate(-50%,-50%) rotate(${o.a}deg)`; e.style.transformOrigin = o.type === 'bent' ? '88% 14%' : '50% 50%';
  e.style.outline = o.type === 'mirror' && o.motor ? '2px dashed var(--cyan)' : ''; obj3d(o); }
