// ---------- walking on the square (merge build, 2026-12-10; docs/merge-brief_2026-12-10.md) ----------
// Jonatan: "all the elements we had in v3 + option to walk, decide where and what to do, discover". After the lux meter (p1.measure) the square becomes
// a place to walk: Ingrid (the open version's cut-out and walk loops, rjukan-light src/open/walk.js + figure.js) walks the Atlas plaza, and the doors
// and people round it start parts 1-3 in any order. The cable car to the mountain (part 4) opens after all three.
// The square is the Atlas panorama baked for one camera point (src/atlas.js): a camera that walked behind her would drag the houses along. So the camera
// stays on its point and only turns and zooms to follow her; she stands in front of the panorama (it writes its depth 45 m out).
// The experiments themselves are untouched: a door hands over to v3's own scene (go(), cellar, square3) and the square comes back where she stood.
// ?linear keeps the old fixed order (for comparisons).
const HUBON = !/[?&]linear\b/.test(location.search);
// square + world (2026-12-10, flow/sw.js): the east road leaves the square into the open world; only where the world is served beside v3 (/rjukan/v3/ + /rjukan/world/)
const SWON = HUBON && /\/v3\//.test(location.pathname) && !/[?&]nosw\b/.test(location.search);
const WK = C.walk;
// round 12 (qa-fixes/sw/round12/BUILD-1.md): the cable car door and the map pin of part 4 take her out to the valley's own cable car, up to the mirror ledge.
// The safety gate: only when the valley build has the ride (RJ.open.sq.ride, rjukan-light src/open/sqride.js) and has said it is ready; an older valley build, ?p4old=1 or no valley (?nosw, ?linear): the old way, v3's part 4 screen.
const P4OLD = /[?&]p4old=1\b/.test(location.search);
const swRide = () => SWON && !P4OLD && !st.partsDone.p4 && !!SW.ready && !!swW()?.ride;
const cableUp = () => swRide() && !partsLeft().length; // the task line names the cable car until she reaches the ledge (flow/sw.js __swAt). Part B: behind the same gate as the door (an older valley build: the old line; flow/sw.js changes it when the valley says ready)
// the map pin of part 4 (flow/run.js): in the square she goes out and rides; out in the valley the ride starts there. false: not the ride's case, the pin does what it did
function swRideNow() { if (!swRide()) return false; if (SW.phase === 'sq' && WALK.on) { swOut('cable'); return true; } if (SW.phase === 'out') { swW().ride(); return true; } return false; }
const um = m => m / 10; // metres → world units
// where she may walk, in metres (x east, z south; docs/merge-square-plan_2026-12-10.svg): the open plaza in front of the houses, the bench and lamp of the panorama left out
// playtest 1 (Jonatan 2026-12-10, "she is not coming to all places"): widened to each tag up to where she still stands on open snow (qa-fixes/merge/reach/sheet-*.jpg):
// the cable-car road east to the red house, the restaurant to its steps, the grocery past the café tables, the red house's corner, the street alley to -27
const POLY = [[-6, 13], ...(SWON ? [[10.5, 13], [16.5, 17], [20.5, 16.2], [20.5, 14], [14, 11.4], [12.4, 11.2]] /* the road east, out of the square (qa-fixes/sw/road/sheet.jpg) */ : [[9, 13], [12.4, 12.6]]), [12.4, 10.2], [9, 9.4], [8.5, 7], [9.6, 5.6], [9.6, 2.2], [8.5, 1], [8.5, -6], [11, -9.5], [12.3, -11.2], [11.2, -12.6], [6.5, -15], [5.6, -27], [2.6, -27], [1, -20], [-11.5, -19.5], [-12, -23], [-13.3, -22.6], [-12.8, -18.6], [-12, -17], [-7, -9], [-6, -2]].map(([x, z]) => [um(x), um(z)]);
const inPoly = (x, z) => { let c = false; for (let i = 0, j = POLY.length - 1; i < POLY.length; j = i++) { const [xi, zi] = POLY[i], [xj, zj] = POLY[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
// a step into a wall slides along it (2026-12-10: on the slightly sloping south edge, one arrow key froze her, as the x-only / z-only tries both left the plaza)
const slide = (x, z, sx, sz) => { let e = null, bd = 1e9;
  for (let i = 0, j = POLY.length - 1; i < POLY.length; j = i++) { const [ax, az] = POLY[j], ex = POLY[i][0] - ax, ez = POLY[i][1] - az, L2 = ex * ex + ez * ez, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / L2)), d = Math.hypot(x - ax - t * ex, z - az - t * ez); if (d < bd) { bd = d; e = [ex, ez, Math.sqrt(L2), ax + ex / 2, az + ez / 2]; } }
  const [ex, ez, L, mx, mz] = e, ux = ex / L, uz = ez / L, p = sx * ux + sz * uz, eps = um(.02); let nX = -uz, nZ = ux; if (!inPoly(mx + nX * eps * 5, mz + nZ * eps * 5)) { nX = -nX; nZ = -nZ; }
  for (const [qx, qz] of [[x + ux * p, z + uz * p], [x + ux * p + nX * eps, z + uz * p + nZ * eps]]) if (inPoly(qx, qz)) return [qx, qz]; return null; };
// the nearest walkable point to a tap: a tap outside the plaza aims at the nearest wall, moved 0.3 m inward
const inside = (x, z) => { if (inPoly(x, z)) return [x, z]; let e = null, bd = 1e9;
  for (let i = 0, j = POLY.length - 1; i < POLY.length; j = i++) { const [ax, az] = POLY[j], ex = POLY[i][0] - ax, ez = POLY[i][1] - az, L2 = ex * ex + ez * ez, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / L2)), px = ax + t * ex, pz = az + t * ez, d = Math.hypot(x - px, z - pz); if (d < bd) { bd = d; e = [px, pz, ex, ez, Math.sqrt(L2)]; } }
  const [px, pz, ex, ez, L] = e, nX = -ez / L, nZ = ex / L, k = um(.3), a = [px + nX * k, pz + nZ * k], b = [px - nX * k, pz - nZ * k]; return inPoly(...a) ? a : inPoly(...b) ? b : [px, pz]; };
// the doors: where she stands to go in (metres), and where she faces
const DOOR = { restaurant: { at: [9, 3.7], face: [12.2, 4.2] }, house: { at: [-12.2, -21], face: [-13.5, -23.5] }, street: { at: [4.1, -25], face: [4.2, -32] },
  grocery: { at: [11.2, -10.6], face: [15.2, -12.5] }, kids: { at: [-2.5, -1.5], face: [-2.5, -4] }, cable: { at: [11.3, 11.4], face: [14, 11.5] } };
if (SWON) DOOR.out = { at: [18.5, 15], face: [24, 16.5] }; // the road out to the valley (flow/sw.js)
const NEAR = um(1.8), SPEED = .42, HEIGHT = .145; // units/s (4 m/s), Ingrid 1.45 m
const WALK = { on: false, S: null, res: null, keys: new Set(), way: null, wayGo: null, door: 'start', near: null, pause: 0, tags: [], iv: 0, focusN: 0 };
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a)), clampN = (v, a, b) => Math.max(a, Math.min(b, v));
const partTitle = id => C.map.stops.find(s => s.id === id)?.title || id;
const partsLeft = () => ['p1', 'p2', 'p3'].filter(p => !st.partsDone[p]);
const lockText = () => tpl(WK.lock, { left: partsLeft().map(partTitle).join(', ') });

// ---- Ingrid ----
let WKR = null;
function walker() {
  if (WKR) return WKR; const T = W3.THREE, k = HEIGHT;
  // [width, height, figureHeight, feetX, feetY] in pixels (rjukan-light public/img/open/ingrid2c/manifest.json, as walk.js uses them)
  const FIG = { 'turn-front': [157, 430, 419, 78, 424], 'turn-front-right': [143, 430, 420, 71, 424], 'turn-right': [109, 430, 419, 54, 424], 'turn-back-right': [139, 430, 420, 69, 424], 'turn-back': [159, 430, 419, 79, 424], 'turn-back-left': [131, 430, 422, 65, 424], 'turn-left': [109, 430, 419, 54, 424], 'turn-front-left': [147, 430, 421, 73, 424] };
  for (const [v, w, fx] of [['side', 301, 150], ['back', 181, 90], ['front', 187, 93]]) for (let i = 1; i <= 8; i++) FIG[`walk-${v}-${i}`] = [w, 463, 457, fx, 459];
  const SECT = ['turn-back', 'turn-back-left', 'turn-left', 'turn-front-left', 'turn-front', 'turn-front-right', 'turn-right', 'turn-back-right'];
  const RUN = { back: [1, 2, 3, 4, 5, 6, 7, 8].map(i => 'walk-back-' + i), side: [1, 2, 3, 4].map(i => 'walk-side-' + i), front: [1, 2, 3, 4, 5, 6, 7, 8].map(i => 'walk-front-' + i) };
  const geo = new T.PlaneGeometry(1, 1).translate(0, .5, 0); { const n = geo.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); n.needsUpdate = true; } // lit like the snow she stands on (figure.js)
  const loader = new T.TextureLoader(), mats = {};
  const pic = name => mats[name] ||= (() => { const [w, hh, fh, fx, fy] = FIG[name], m = new T.MeshStandardMaterial({ alphaTest: .5, roughness: .9, side: T.DoubleSide, emissive: 0xffffff, emissiveIntensity: .62, color: 0xd9d9d9 });
    m.userData = { name, w: w / fh, h: hh / fh, dx: (w / 2 - fx) / fh, dy: -(hh - fy) / fh };
    loader.load('img/ingrid/' + name + '.webp', t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; m.map = m.emissiveMap = t; m.needsUpdate = true; }, undefined, () => {}); return m; })();
  for (const n of SECT.concat(RUN.side, RUN.front, RUN.back)) pic(n);
  const root = new T.Group(), pivot = new T.Group(), fig = new T.Mesh(geo, pic('turn-back')); root.add(pivot); pivot.add(fig); root.visible = false; root.userData.noPick = true; fig.userData.noPick = true;
  // a soft contact shadow under her feet (figure.js contact())
  const bc = document.createElement('canvas'); bc.width = bc.height = 128; { const g = bc.getContext('2d'), r = g.createRadialGradient(64, 64, 2, 64, 64, 63); r.addColorStop(0, 'rgba(2,6,16,.8)'); r.addColorStop(.3, 'rgba(2,6,16,.58)'); r.addColorStop(.62, 'rgba(2,6,16,.22)'); r.addColorStop(1, 'rgba(2,6,16,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }
  const bt = new T.CanvasTexture(bc); bt.colorSpace = T.SRGBColorSpace;
  const blob = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: bt, transparent: true, opacity: .7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 })); blob.scale.set(k * .64, 1, k * .55); blob.position.y = .002; blob.userData.noPick = true; root.add(blob);
  W3.world.scene.add(root); // the valley scene (made while the square is on screen)
  const P = { x: um(2), z: um(5), heading: Math.PI }; let gait = 0, still = 1, sect = 0, flip = 1, moving = false;
  WKR = { root, P, get moving() { return moving; }, view: 'back',
    place(x, z, heading) { P.x = x; P.z = z; if (heading != null) P.heading = heading; },
    // one frame: move by (vx, vz) units/s for dt, pushed back inside the plaza; then the picture for the view from the camera
    step(vx, vz, dt) {
      const x0 = P.x, z0 = P.z; moving = !!(vx || vz);
      if (moving) { const L = Math.hypot(vx, vz) * dt, n = Math.max(1, Math.ceil(L / .01)); for (let i = 0; i < n; i++) { const nx = P.x + vx * dt / n, nz = P.z + vz * dt / n;
          let s; if (inPoly(nx, nz)) { P.x = nx; P.z = nz; } else if (s = slide(P.x, P.z, nx - P.x, nz - P.z)) { P.x = s[0]; P.z = s[1]; } else if (nx !== P.x && inPoly(nx, P.z)) P.x = nx; else if (nz !== P.z && inPoly(P.x, nz)) P.z = nz; }
        P.heading = Math.atan2(vx, vz); }
      const moved = Math.hypot(P.x - x0, P.z - z0); gait += moved / (k * .62);
      const cp = W3.world.camera.position, y = W3.H(P.x, P.z) + .006; root.position.set(P.x, y, P.z);
      const toHer = Math.atan2(P.x - cp.x, P.z - cp.z), rel = wrapA(P.heading - toHer), a = Math.abs(rel), v = a < .8 ? 'back' : a > 2.35 ? 'front' : 'side';
      still = moved > 1e-5 ? 0 : still + dt; const running = still < .14 && !RM;
      { const xs = ((rel / (Math.PI / 4)) % 8 + 8) % 8, c = Math.round(xs) % 8, d = Math.abs(((xs - sect) % 8 + 12) % 8 - 4); if (c !== sect && d > .62) sect = c; }
      const frame = Math.floor((gait % 1) * RUN[v].length) % RUN[v].length, name = running ? RUN[v][frame] : SECT[sect];
      flip = running && v === 'side' && rel > 0 ? -1 : 1; this.view = running ? v + '-walk' : SECT[sect].slice(5);
      const m = pic(name); if (fig.material !== m) fig.material = m; const u = m.userData;
      fig.scale.set(k * u.w * flip, k * u.h, 1); fig.position.set(k * u.dx * flip, k * u.dy, 0); pivot.rotation.y = Math.atan2(cp.x - P.x, cp.z - P.z);
      return moved;
    } };
  return WKR;
}

// ---- input: keys by position (a Hebrew layout works too); the camera's own arrow turning is held back while she walks ----
const WKEY = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };
const walkBusy = () => !WALK.on || SC !== WALK.S || !WALK.S?.landed || pops.length > 0 || !!document.querySelector('.full,.film') || !!jr || thorWait || W3._flying || WALK.out;
addEventListener('keydown', e => {
  if (!WALK.on || e.ctrlKey || e.metaKey || e.altKey || e.target?.closest?.('input,textarea,select')) return;
  if (WKEY[e.code] && !walkBusy()) { WALK.keys.add(e.code); e.preventDefault(); e.stopPropagation(); if (WALK.way) walkCancel(); return; }
  if ((e.code === 'Enter' || e.code === 'KeyE') && WALK.near && !walkBusy() && !e.repeat) { e.preventDefault(); e.stopPropagation(); WALK.S.hot(WALK.near)?.click(); }
}, true);
addEventListener('keyup', e => { WALK.keys.delete(e.code); }, true);
addEventListener('blur', () => WALK.keys.clear());

// ---- the auto-walk (a pin clicked from afar, a tap on the snow): straight there, or through the middle of the plaza when the straight way leaves it ----
function walkRoute(x, z) { const W = walker().P, ok = (ax, az, bx, bz) => { for (let i = 1; i <= 20; i++) { const t = i / 20; if (!inPoly(ax + (bx - ax) * t, az + (bz - az) * t)) return false; } return true; };
  if (ok(W.x, W.z, x, z)) return [[x, z]]; const V = [[0, -4], [-9, -16], [5, -12], [4, 9], [12, 12]].map(([a, b]) => [um(a), um(b)]);
  for (const m of V) if (ok(W.x, W.z, ...m) && ok(...m, x, z)) return [m, [x, z]];
  for (const m of V) for (const n of V) if (m !== n && ok(W.x, W.z, ...m) && ok(...m, ...n) && ok(...n, x, z)) return [m, n, [x, z]]; // via the middle, or a corner of the plaza (the red house's corner since playtest 1)
  return [[x, z]]; }
function walkTo(x, z, then) { [x, z] = inside(x, z); tapMarkClear(); WALK.way = walkRoute(x, z); WALK.wayGo = then || null; WALK.stuck = 0; WALK.pause = 0; }
function walkCancel() { WALK.way = null; WALK.wayGo = null; tapMarkClear(); }
// the marker on the snow where a tap sends her (one at a time; gone when she arrives, when a key moves her, or when the square pauses)
function tapMarkClear() { if (WALK.mark) { WALK.mark.el.remove(); WALK.mark = null; } }
function tapMarkSet(x, z) { tapMarkClear(); const S = WALK.S; if (!S?.spr) return; const el = document.createElement('div'); el.className = 'tapMark3'; S.spr.append(el); WALK.mark = { p: new W3.THREE.Vector3(x, W3.H(x, z) + .006, z), el }; }
// a door's pin: walk there first, then step in
function doorGo(id, fn) { if (!WALK.on) return fn(); const D = DOOR[id], [x, z] = D.at.map(um), W = walker().P;
  const go = () => { W.heading = Math.atan2(um(D.face[0]) - W.x, um(D.face[1]) - W.z); WALK.door = id; REC.ev('door', { id }); fn(); };
  if (Math.hypot(W.x - x, W.z - z) <= NEAR) return go(); walkTo(x, z, go); }

// round 6 (A1): on the road east the keys walk along the road. Before, the arrow that means "right of the camera" pointed into the road's
// south edge once the camera looked east, and she stopped in a corner 2 m short of the way out. Any key with a share along the road
// (east or west) walks her that way at full pace, eased towards the road's middle; a key straight across the road goes east (out).
// A key already within 45 degrees of the road is left as it is.
const EROAD = { x0: 12.4, z0: 10.5, ox: 12, oz: 12.5, ux: .956, uz: .293 }; // metres: where the road starts, a point on its middle line, its direction
function roadKeys(x, z, vx, vz) { const R = EROAD; if (x < um(R.x0) || z < um(R.z0)) return [vx, vz];
  const sp = Math.hypot(vx, vz), a = vx * R.ux + vz * R.uz; if (Math.abs(a) >= .7 * sp) return [vx, vz]; /* a key already along the road (within 45 degrees) is left alone: she keeps her own facing, also across the hand-over back in */ const s = a < -.15 * sp ? -1 : 1, nx = -R.uz, nz = R.ux, off = (x - um(R.ox)) * nx + (z - um(R.oz)) * nz;
  return [s * R.ux * sp - nx * off * 1.5, s * R.uz * sp - nz * off * 1.5]; }
// round 6 (A1, B): a tag that has left the screen shows at the screen's edge on its side, with an arrow; a click on it is a click on the tag.
// Two at most: the way out to the valley, and the door the task line names.
const EDGE = {};
function edgeTags(S) { const want = []; if (S.hot('out') && !S.hot('out').classList.contains('swWait')) want.push('out'); if (WALK.target && WALK.target !== 'out') want.push(WALK.target);
  for (const id of Object.keys(EDGE)) if (!want.includes(id) || !WALK.on || WALK.out) { EDGE[id].remove(); delete EDGE[id]; }
  if (!WALK.on || WALK.out) return;
  for (const id of want) { const h = S.hot(id), p = h?._h?.p3 && (typeof h._h.p3 === 'function' ? h._h.p3() : h._h.p3); let e = EDGE[id];
    if (!p || !h.hidden || !S.landed) { if (e) e.hidden = true; continue; }
    if (!e) { e = EDGE[id] = document.createElement('button'); e.className = 'edgeTag' + (id === 'out' ? ' way' : ''); e.dataset.id = id; e.setAttribute('dir', 'ltr'); e.onclick = ev => { ev.stopPropagation(); S.hot(id)?.click(); }; document.body.append(e); }
    const lab = h.querySelector('.tip')?.textContent || h.getAttribute('aria-label') || id, d = wrapA(Math.atan2(p.x - W3.cam.pos.x, p.z - W3.cam.pos.z) - W3.cam.yaw), left = d > 0;
    const html = left ? `<i>◀</i><span dir="rtl">${esc(lab)}</span>` : `<span dir="rtl">${esc(lab)}</span><i>▶</i>`; if (e._html !== html) { e._html = html; e.innerHTML = html; }
    e.classList.toggle('left', left); e.classList.toggle('right', !left); e.classList.toggle('pulse', WALK.edgePulse > 0 && id === WALK.target); e.hidden = false; } }
// the task line: the mission, the lights counter (as chipDraw shows it) and the nearest open door, or the mission alone
function walkLine(id) { const S = WALK.S, lab = id && S?.hot(id)?.querySelector('.tip')?.textContent, sl = [...document.querySelectorAll('#tray .slot')].map(x => x.dataset.id), cnt = sl.length ? ` · ${sl.filter(i => st.done[i]).length}/${sl.length}` : '', want = lab && chipBase ? chipBase + cnt + ' → ' + lab : null;
  if (want) { if (chipHint !== want) { chipHint = want; WALK.hintTxt = want; chipDraw(); } } else if (WALK.hintTxt) { if (chipHint === WALK.hintTxt) { chipHint = ''; chipDraw(); } WALK.hintTxt = null; } }
// round 6 (B): a side of the compass (its own four words) for a way from her: dx east, dz south, in units
function dirWord(dx, dz) { const K = WK.compass || {}, a = Math.atan2(dx, dz), q = Math.round(a / (Math.PI / 2)); return [K.s, K.e, K.n, K.w][((q % 4) + 4) % 4] || ''; }
// round 6 (B): Thor's hint on the square names the side the door is on, and its tag at the screen's edge and on the map pulses
const HINT_DOOR = { restaurant: 'restaurant', street: 'street', house: 'house', moon: 'house' };
function walkHint(t, where) { const id = HINT_DOOR[where], D = DOOR[id], P = WKR?.P; if (!D || !P || !WALK.on) return t; WALK.target = id; WALK.edgePulse = 3; walkLine(id);
  return t + ' · ' + dirWord(um(D.at[0]) - P.x, um(D.at[1]) - P.z); }
// ---- every frame ----
// the camera's view of her from its point: turned to her, and zoomed so she keeps her size on screen right across the square
// (2026-12-10, Jonatan: "in square camera doesn't follow Ingrid": the zoom stopped at 30 degrees, so she shrank to a third on the far side)
const FOVMIN = 18;
function camPose(x, z) { const c = W3.cam, dx = x - c.pos.x, dz = z - c.pos.z, d = Math.max(.3, Math.hypot(dx, dz)), y = W3.H(x, z);
  return { pos: [c.pos.x, c.pos.y, c.pos.z], yaw: Math.atan2(dx, dz), pitch: Math.atan2(y + HEIGHT * .45 - c.pos.y, d) + .02, fov: clampN(2 * Math.atan(um(4.5) / d) * 180 / Math.PI, FOVMIN, 62) }; }
let lastYaw = null, lastFov = null;
W3.frame.push(dt => {
  if (!WALK.on) return; const S = WALK.S; if (SC !== S || S.gone) { walkPause(); return; }
  const Wk = walker(); Wk.root.visible = true; if (!S.landed) { Wk.step(0, 0, dt); return; }
  dt = Math.min(.1, dt || .016); let vx = 0, vz = 0;
  if (!walkBusy()) {
    let ix = 0, iz = 0; for (const c of WALK.keys) { const d = WKEY[c]; if (d === 'f') iz += 1; if (d === 'b') iz -= 1; if (d === 'r') ix += 1; if (d === 'l') ix -= 1; }
    if (ix || iz) { const L = Math.hypot(ix, iz), cy = WALK.keyYaw ?? W3.cam.yaw /* keys held across the hand-over from the world keep their direction until let go (flow/sw.js) */, sy = Math.sin(cy), cc = Math.cos(cy); ix /= L; iz /= L; vx = (-cc * ix + sy * iz) * SPEED; vz = (sy * ix + cc * iz) * SPEED; WALK.pause = 0; }
    else WALK.keyYaw = null;
    if ((ix || iz) && SWON) [vx, vz] = roadKeys(Wk.P.x, Wk.P.z, vx, vz); // round 6: on the road east the keys walk along it (Jonatan 11 Dec: "I couldn't move outside the square")
    if (ix || iz) { /* walking by keys */ }
    else if (WALK.way) { const [tx, tz] = WALK.way[0], dx = tx - Wk.P.x, dz = tz - Wk.P.z, L = Math.hypot(dx, dz);
      if (L < .03) { WALK.way.shift(); if (!WALK.way.length) { const f = WALK.wayGo; walkCancel(); f?.(); } }
      else { vx = dx / L * SPEED * 1.15; vz = dz / L * SPEED * 1.15; } }
  }
  const moved = Wk.step(vx, vz, dt); WALK.walked = (WALK.walked || 0) + moved; // round 6 (A3): how far she walked since the square came
  // never stuck on an auto-walk: hardly any progress for a second, and she hops to the next point
  if (WALK.way && (vx || vz)) { WALK.stuck = moved < SPEED * dt * .2 ? (WALK.stuck || 0) + dt : 0; if (WALK.stuck > 1) { const [tx, tz] = WALK.way[0]; Wk.place(tx, tz); WALK.stuck = 0; WALK.hops = (WALK.hops || 0) + 1; } }
  // the camera: on its point, turning and zooming to keep her in the picture; a drag or the wheel takes it over until she moves again
  const c = W3.cam; if (c.mode === 'look' && !W3._flying) {
    if (lastYaw != null && (Math.abs(wrapA(c.yaw - lastYaw)) > 1e-4 || Math.abs(c.fov - lastFov) > .01)) WALK.pause = 1;
    if (!WALK.pause) { const dx = Wk.P.x - c.pos.x, dz = Wk.P.z - c.pos.z, d = Math.max(.3, Math.hypot(dx, dz)), y = W3.H(Wk.P.x, Wk.P.z);
      const p = camPose(Wk.P.x, Wk.P.z), a = 1 - Math.pow(.05, dt / .45); // follows faster than before (.7 s)
      c.yaw += wrapA(p.yaw - c.yaw) * a; c.pitch += (p.pitch - c.pitch) * a; c.fov += (p.fov - c.fov) * a; }
    lastYaw = c.yaw; lastFov = c.fov; }
  // the door she stands at: its pin lights and Enter (or a click) takes her in
  let best = null, bd = NEAR; for (const id of Object.keys(DOOR)) { if (!S.hot(id) || S.hot(id).hidden) continue; const [x, z] = DOOR[id].at.map(um), d = Math.hypot(Wk.P.x - x, Wk.P.z - z); if (d < bd) { bd = d; best = id; } }
  if (best !== WALK.near) { if (WALK.near) S.hot(WALK.near)?.classList.remove('atDoor'); WALK.near = best; WALK.nearT = 0; if (best) S.hot(best)?.classList.add('atDoor'); else WALK.saidLock = false; }
  // round 6 (B): the cable car says it is locked only when she stops at it (the road out to the valley passes right beside it)
  if (WALK.near === 'cable' && partsLeft().length && !WALK.saidLock && !WALK.way && !Wk.moving && !walkBusy()) { WALK.nearT = (WALK.nearT || 0) + dt; if (WALK.nearT > .8) { WALK.saidLock = true; thor(lockText(), { pose: 'point' }); } }
  // the readings she measured on the square stay where she measured them
  if (WALK.mark) { const q = W3.project(WALK.mark.p, stage); WALK.mark.el.hidden = q.behind; WALK.mark.el.style.left = q.x + '%'; WALK.mark.el.style.top = q.y + '%'; }
  // the task line names the nearest open door (at most twice a second, never while she stands at a door)
  WALK.hintT = (WALK.hintT || 0) - dt; if (WALK.hintT <= 0) { WALK.hintT = .5; let id = null, hd = 1e9;
    if (!WALK.near) for (const k of Object.keys(DOOR)) { const h = S.hot(k); if (!h || h.classList.contains('swWait') || !h.classList.contains('todo') || (k === 'cable' && partsLeft().length)) continue; const [x, z] = DOOR[k].at.map(um), d = Math.hypot(Wk.P.x - x, Wk.P.z - z); if (d < hd) { hd = d; id = k; } }
    { const t = WALK.target, h = t && t !== id && S.hot(t); if (id && h && h.classList.contains('todo')) { const [x, z] = DOOR[t].at.map(um); if (Math.hypot(Wk.P.x - x, Wk.P.z - z) < hd * 1.4) id = t; } } // round 6 (B): the named door stays named unless another is clearly nearer; a door off screen is named too (before, the line lost it as soon as its tag left the screen)
    walkLine(id);
    if (id) WALK.target = id; else if (!WALK.near) WALK.target = null; } // round 6 (B): the door the task line names (kept while she stands at a door)
  WALK.edgePulse = Math.max(0, (WALK.edgePulse || 0) - dt); edgeTags(S);
  for (const t of WALK.tags) { const q = W3.project(t.p, stage); t.el.hidden = q.behind; t.el.style.left = q.x + '%'; t.el.style.top = q.y + '%'; }
});

// ---- the hub ----
// pause: she went through a door of part 1 (the square comes back through hubBack); off: the square is done with (a part was picked)
function walkPause() { for (const id of Object.keys(EDGE)) { EDGE[id].remove(); delete EDGE[id]; } WALK.on = false; WALK.keys.clear(); walkCancel(); if (WKR) WKR.root.visible = false; W3.outdoor.showKids?.(false); kidsHome(); $('#compass')?.remove(); lastYaw = lastFov = null; WALK.tags = []; WALK.near = null; document.body.classList.remove('walking', 'focusOn'); }
function walkOff() { walkPause(); clearInterval(WALK.iv); hubBack = null; WALK.S = null; }
// the square, walking: called by the runner (walkHub) and when she comes back out of a part-1 place (hubBack)
function enterHub() {
  hubMode = 'explore'; WALK.walked = 0; const S = hubScene('explore'); p1Tray(); thorHide(); WALK.S = S; WALK.on = true; document.body.classList.add('walking');
  taskChip(P1IDS.every(id => st.done[id]) ? (partsLeft().length ? lockText() : cableUp() ? WK.cableUp : WK.open) : (P1.mission.chip || P1.mission.title)); // round 12: with the valley's ride, the line names the cable car
  const Wk = walker(); S.arrived.then(() => { if (SC === S) { W3.cam.ylim = { yaw: [0, 2 * Math.PI], pitch: [-.4, .6] }; lastYaw = lastFov = null; } });
  // she stands at the door she came out of, facing the plaza; the first time, in the middle
  const D = DOOR[WALK.door]; if (D) { const [x, z] = D.at.map(um); Wk.place(x, z, Math.atan2(-x, um(2) - z)); } else Wk.place(um(2), um(5), Math.PI);
  // the doors of parts 2 and 3 and the cable car beside part 1's
  const V = (x, y, z) => new W3.THREE.Vector3(x, y, z);
  if (!st.partsDone.p3) { kidsOut(); W3.outdoor.showKids?.(true); S.addHot({ id: 'kids', label: partTitle('p3'), p3: () => W3.outdoor.kidAt('cloudy'), r: .12, todo: !!st.partsDone.p2, on: () => st.partsDone.p2 ? doorEnter('kids', () => hubPick('p3')) : doorSay('kids', WK.kidsLock) }); }
  S.addHot({ id: 'cable', label: WK.cable, p3: V(um(12), W3.H(um(12), um(11.5)) + um(1.4), um(11.5)), r: .05, todo: !partsLeft().length, on: () => { if (partsLeft().length) return doorGo('cable', () => (WALK.saidLock = true, thor(lockText(), { pose: 'point' }))); if (swRide()) return doorGo('cable', () => swOut('cable')); /* round 12: out to the valley's own cable car (the safety gate: swRide) */ return doorEnter('cable', () => hubPick('p4')); } });
  // part 1's doors walk first; the grocery is part 2's door now (its cellar), once part 2 is done it only tells about the shop
  for (const id of ['restaurant', 'street', 'house']) { const h = S.hot(id)?._h; if (h) { const on = h.on; h.on = (b, S2, e) => doorGo(id, () => on(b, S2, e)); } }
  { const h = S.hot('grocery')?._h; if (h) h.on = b => { if (!st.partsDone.p2) return st.partsDone.p1 ? doorEnter('grocery', () => hubPick('p2')) : doorSay('grocery', P1.hub.enter.grocery); const r = P1.hub.roam.find(x => x.id === 'grocery'); pop(`<h3>${esc(r.label)}</h3><p>${esc(r.text)}</p>`, { at: b }); }; h.todo = !!st.partsDone.p1 && !st.partsDone.p2; }
  // a tap on the snow: she walks there; the lux meter in hand: the reading stays where she measured
  S.def.tap = (p, S2, e) => { const hit = groundAt(e.clientX, e.clientY); if (!hit) return; if (SWON && hit.x > um(17.5) && hit.z > um(10) && hit.z < um(22)) return doorGo('out', () => swOut()); /* round 6 (A1): the road's snow past the last houses: out to the valley */ const [tx, tz] = inside(hit.x, hit.z); walkTo(tx, tz); tapMarkSet(tx, tz); };
  const ot = S.def.onTool; S.def.onTool = (k, p, S2, e, h) => ot?.(k, p, S2, e, h) || (k === 'meter' && readHere(p, S2, e));
  compass(); hubBack = () => { closePops(); enterHub(); }; if (SWON) swHub(S);
  if (!st.flags.walkTip) { st.flags.walkTip = 1; save(); S.arrived.then(() => SC === S && toast(WK.walkTip, { plain: true })); }
  if (!st.flags.focusTip) S.timer(() => { if (!st.flags.focusTip && SC === S && !WALK.focusN) { st.flags.focusTip = 1; save(); toast(WK.focusTip, { plain: true }); } }, 20000);
  if (!partsLeft().length && !st.flags.cableOpen) { st.flags.cableOpen = 1; save(); S.arrived.then(() => { if (SC === S) { thor(WK.open, { pose: 'cheer' }); S.hot('cable')?.classList.add('pulse'); } }); }
  return S;
}
// the three kids in a small group on the plaza (metres), facing the camera; their part-3 places come back when the square is left
let kidsAt = null;
function kidsLit(on) { for (const g of Object.values(W3.outdoor.kids || {})) g.children.slice(2).forEach(c => { c.visible = on; }); } // the lantern glow (src/outdoor.js: the picture, its shadow, then the glow)
function kidsOut() { const K = W3.outdoor.kids || {}; kidsAt ||= Object.fromEntries(Object.entries(K).map(([k, g]) => [k, g.position.clone()])); kidsLit(!!st.partsDone.p2); // round 6: no lit lanterns before the ice
  for (const [k, [x, z]] of Object.entries({ clear: [-4, -4.6], cloudy: [-2.5, -5.2], stone: [-1, -4.6] })) { const g = K[k]; if (g) g.position.set(um(x), W3.H(um(x), um(z)), um(z)); } }
function kidsHome() { kidsLit(true); if (!kidsAt) return; for (const [k, p] of Object.entries(kidsAt)) W3.outdoor.kids?.[k]?.position.copy(p); kidsAt = null; }
// round 6 (A2), story order (decided 11 Dec for Jonatan, his words "YOU DECIDE ... WE BRING THE GAMING TO THE GAME"; docs/full-audit_2026-12-11.md
// section 7): walking stays free; a click on a far door of a part only walks her there, and the part starts only when she stands at it and
// enters (a click on it, or Enter); a part whose story moment has not come answers at its door and says what opens it.
function doorEnter(id, fn) { if (!WALK.on) return fn(); const [x, z] = DOOR[id].at.map(um), W = walker().P; if (Math.hypot(W.x - x, W.z - z) <= NEAR) return doorGo(id, fn); walkTo(x, z); }
function doorSay(id, t) { doorGo(id, () => { REC.ev('doorLocked', { id }); thor(t, { pose: 'point' }); }); }
function hubPick(what) { const r = WALK.res; if (!r) return; WALK.res = null; walkOff(); r(what); }
// the walking square until she picks a part (or finishes part 1's seven lights): resolves 'p1' | 'p2' | 'p3' | 'p4'
async function walkHub() {
  NAV.back = null; taskChip(''); readout(false); closePops(); for (const f of $$('.full')) f.remove(); $('#tbxRow').hidden = true; hudLux(null);
  st.at = 'p1.explore'; save(); document.body.dataset.beat = 'p1.explore'; st.flags.hub = 1;
  if (!st.flags.p1m && !P1IDS.some(id => st.found[id])) { await p1Mission(); st.flags.p1m = 1; save(); }
  return new Promise(res => { WALK.res = res; enterHub();
    WALK.iv = setInterval(() => { if (!st.partsDone.p1 && P1IDS.every(id => st.done[id]) && WALK.res && WALK.walked > um(1.5) && !walkBusy()) hubPick('p1'); }, 400); }); // round 6 (A3): with old progress she walks first, then the card (before: gone after 0.35 s)
}
// a point on the plaza under the pointer
function groundAt(cx, cy) { const T = W3.THREE, cv = W3.world.renderer.domElement.getBoundingClientRect(), rc = new T.Raycaster();
  rc.setFromCamera(new T.Vector2((cx - cv.left) / cv.width * 2 - 1, -(cy - cv.top) / cv.height * 2 + 1), W3.world.camera);
  const y0 = W3.H(0, 0) + .006, r = rc.ray; if (r.direction.y > -1e-4) return null; const t = (y0 - r.origin.y) / r.direction.y; return t > 0 ? r.origin.clone().addScaledVector(r.direction, t) : null; }
function readHere(p, S, e) { const pt3 = e ? groundAt(e.clientX, e.clientY) : null; if (!pt3) return false; const lux = S.luxAt(p.x, p.y);
  const el = document.createElement('div'); el.className = 'luxTag3'; el.textContent = fmtLux(lux) + ' lx'; S.spr.append(el); WALK.tags.push({ p: pt3.setY(pt3.y + um(.15)), el });
  while (WALK.tags.length > 5) WALK.tags.shift().el.remove(); hudLux(lux); REC.ev('sqRead', { lux }); return true; }

// ---- the compass: the far landmarks round the square (no mini-map) ----
function compass() { if (!WK.compass || $('#compass')) return; const K = WK.compass, cp = () => W3.cam.pos;
  const at = (x, z) => () => Math.atan2(x - cp().x, z - cp().z);
  const MARKS = [[K.n, () => Math.PI, 'cdir'], [K.e, () => Math.PI / 2, 'cdir'], [K.s, () => 0, 'cdir'], [K.w, () => -Math.PI / 2, 'cdir'],
    [K.northMtn, () => Math.PI, ''], [K.southMtn, () => 0, ''], [K.church, at(-30, -4), ''], [K.river, () => -.25, ''], [K.cable, at(W3.world.gA?.x ?? 40, W3.world.gA?.z ?? -24), '']];
  const el = document.createElement('div'); el.id = 'compass'; el.className = 'compass'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<i class="mid"></i>' + MARKS.map(([t, , c]) => `<span class="${c}">${esc(t)}</span>`).join(''); document.body.append(el);
  const spans = [...el.querySelectorAll('span')], F = () => { if (!document.body.contains(el)) return; const half = 1.15; // ±66° shown
    MARKS.forEach(([, b], i) => { const d = wrapA(b() - W3.cam.yaw), s = spans[i]; s.hidden = Math.abs(d) > half; s.style.left = (50 - d / half * 50) + '%'; }); requestAnimationFrame(F); }; F(); }

// ---- the focus key: hold Space and what can be measured or tried lights up; strong at first, softer each time it is used ----
{ const on = v => { if (v === document.body.classList.contains('focusOn')) return; if (v) { WALK.focusN = (st.flags.focusN = (st.flags.focusN || 0) + 1); save(); document.body.style.setProperty('--fk', Math.max(.35, 1 - (WALK.focusN - 1) * .1).toFixed(2)); REC.ev('focus', { n: WALK.focusN }); } document.body.classList.toggle('focusOn', v); };
  const free = e => !e.target?.closest?.('input,textarea,select,[contenteditable]') && !pops.length && !document.querySelector('.full,.film') && !!SC?.is3d;
  addEventListener('keydown', e => { if (e.code !== 'Space' || !free(e)) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) on(true); }, true);
  addEventListener('keyup', e => { if (e.code !== 'Space') return; if (document.body.classList.contains('focusOn')) { e.preventDefault(); e.stopPropagation(); } on(false); }, true);
  addEventListener('blur', () => on(false)); }

// for the tests (tools/walkplay.mjs): the doors, the plaza and where she is
window.__walk = { DOOR, POLY, NEAR, get on() { return WALK.on; }, get P() { return WKR?.P; }, get near() { return WALK.near; }, get target() { return WALK.target; }, get hops() { return WALK.hops || 0; }, inPoly };

// ---- the runner's side: parts 1-3 in any order from the square ----
const HUB = { get first() { return bIdx('p1.explore'); }, get end() { return BEATS.findIndex(b => b.part === 'p4'); } };
if (HUBON) { const b = BEATS.find(b => b.id === 'p1.boom'); if (b) b.part = 'p2'; } // the bang and the way down to the cellar open part 2 now, whatever came before
const SEG = { p1: () => BEATS.filter((b, i) => b.part === 'p1' && i > HUB.first).map(b => b.id), p2: () => BEATS.filter(b => b.part === 'p2').map(b => b.id), p3: () => BEATS.filter(b => b.part === 'p3').map(b => b.id) };
const segOf = id => ['p1', 'p2', 'p3'].find(k => SEG[k]().includes(id)) || null;
async function runSeg(k, from) { const ids = SEG[k](); for (const id of ids.slice(Math.max(0, from ? ids.indexOf(from) : 0))) await runBeat(bIdx(id)); }
// i: the beat the runner reached (p1.explore, or one inside parts 1-3 after a resume or a map jump); returns the index of part 4's first beat
async function hubRun(i) {
  const id = BEATS[i].id, seg = id === 'p1.explore' ? null : segOf(id);
  if (seg) await runSeg(seg, id);
  for (;;) {
    if (!partsLeft().length) { await walkHub(); return HUB.end; } // all three done: the square once more, to walk to the cable car
    const pick = await walkHub();
    if (pick === 'p4') return HUB.end;
    if (pick === 'p1') { await p1AllFound(); await runSeg('p1'); if (!st.partsDone.p2) { if (!st.tools.torch) { st.tools.torch = 1; save(); } await runSeg('p2'); } } // round 6, story order: the bang in the square and the cellar follow the seven lights
    else { if (pick === 'p2' && !st.tools.torch) { st.tools.torch = 1; save(); } /* the cellar needs the torch; a map jump into part 2 gives it the same way */ await runSeg(pick); }
  }
}
