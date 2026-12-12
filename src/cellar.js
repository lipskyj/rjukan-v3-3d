// Part 2: the grocery's cellar, in METRES, its own scene. Stone walls, an earth floor, a small dirty window, jam jars, apple crates,
// ice from the pipes on the floor, and three real copper pipes on the back wall: straight (top), cracked (middle), bent (bottom, turning down).
// The torch goes into a pipe's mouth; light comes out where a straight line can get out (the far end, the crack) and stops at the bend.
// The cut-away makes the copper see-through and shows the beam inside.
import * as THREE from 'three'; import { loadRelief } from './relief.js';

export function buildCellar(world, { pbr, put, wall, windowFrame, glow, torchLight, TL }) {
  const sc = new THREE.Scene(), W = 6.4, D = 4.6, HH = 2.4; sc.background = new THREE.Color(0x020304);
  const S = { scene: sc, exposure: 1.1, s: {}, envI: .5 }; S.torch = torchLight(sc);
  const stone = pbr('rustic_stone_wall', 1, 1, { color: 0x9aa0a8 }), earth = pbr('stone_floor', W / 2.4, D / 2.4, { color: 0x8c8478 }) /* round 9: old stone flags (Poly Haven stone_floor, CC0) instead of bare dirt */, woodBeam = pbr('dark_wooden_planks', .3, 2);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), earth); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), pbr('dark_wooden_planks', W / 2, D / 2, { color: 0x6a5a4a })); ceil.rotation.x = Math.PI / 2; ceil.position.y = HH; sc.add(ceil);
  for (const x of [-2, 0, 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.2, .22, D), woodBeam); b.position.set(x, HH - .11, 0); b.castShadow = true; sc.add(b); }
  const WX0 = -2.55, WX1 = -1.75, WY0 = 1.55, WY1 = 2.1; // the small window high on the back wall
  const back = wall(W, HH, [[WX0, WY0, WX1, WY1]], stone); back.position.set(0, 0, -D / 2); sc.add(back);
  const front = wall(W, HH, [], stone); front.rotation.y = Math.PI; front.position.set(0, 0, D / 2); sc.add(front);
  const left = wall(D, HH, [], stone); left.rotation.y = Math.PI / 2; left.position.set(-W / 2, 0, 0); sc.add(left);
  const right = wall(D, HH, [], stone); right.rotation.y = -Math.PI / 2; right.position.set(W / 2, 0, 0); sc.add(right);
  const dirty = new THREE.MeshBasicMaterial({ color: 0x3c4a5e }); // grimy glass: almost no light gets in
  const win = windowFrame(WX0, WY0, WX1, WY1, pbr('wood_table_worn', 1, 1, { color: 0x6a5240 }), dirty); win.position.z = -D / 2 + .04; sc.add(win);
  S.windowAt = new THREE.Vector3((WX0 + WX1) / 2, (WY0 + WY1) / 2, -D / 2);
  // light: a whisper of grey daylight from the window, and a cold blue room
  sc.add(new THREE.HemisphereLight(0x6c7c98, 0x2a221a, .45)); const fill = new THREE.PointLight(0x9aa8c8, .42, 0, 2); fill.position.set(0, 2.1, 1); sc.add(fill); // dim, but the pipes and shelves read
  const wl = new THREE.SpotLight(0x8ea4c8, 4, 7, .7, .9, 1.4); wl.position.set((WX0 + WX1) / 2, 1.9, -D / 2 - .2); wl.target.position.set(-1.6, 0, .8); sc.add(wl, wl.target);
  // ---- the three pipes (copper), mouths on the left at x = PX0, along the back wall ----
  const PX0 = -1.35, PX1 = 1.6, /* round 10b: 1.85 ran into the relief's right corner */ PZ = -D / 2 + .3, R = .055;
  const copper = new THREE.MeshStandardMaterial({ color: 0xc27a48, metalness: .85, roughness: .38, transparent: true, opacity: 1 });
  const frost = new THREE.MeshStandardMaterial({ color: 0xe8f2ff, roughness: .5, metalness: 0, transparent: true, opacity: .85, emissive: 0x6080a0, emissiveIntensity: .08 });
  // round 11: old copper, painted on a canvas (lengthwise wear, dark oxide patches, a little green verdigris); rough = the roughness map
  const tarnish = rough => { const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d'); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    x.fillStyle = rough ? '#7a7a7a' : '#a8643c'; x.fillRect(0, 0, 512, 64);
    for (let i = 0; i < 260; i++) { const w = 20 + rnd() * 120, h = 1 + rnd() * 3; x.fillStyle = rough ? `rgba(${rnd() > .5 ? 200 : 60},${rnd() > .5 ? 200 : 60},${rnd() > .5 ? 200 : 60},.25)` : `rgba(${rnd() > .5 ? '190,120,80' : '70,38,24'},${.12 + rnd() * .2})`; x.fillRect(rnd() * 512, rnd() * 64, w, h); }
    for (let i = 0; i < 26; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); const cx = rnd() * 512, cy = rnd() * 64, r = 6 + rnd() * 22; x.save(); x.translate(cx, cy); x.scale(r * 2.5, r);
      const green = !rough && rnd() < .3; g.addColorStop(0, rough ? 'rgba(235,235,235,.6)' : green ? 'rgba(70,110,90,.55)' : 'rgba(40,22,14,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1); if (!rough) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const shadowM = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.42, 'rgba(0,0,0,.62)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const h = x.createLinearGradient(0, 0, 64, 0); x.globalCompositeOperation = 'destination-in'; h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(.12, '#000'); h.addColorStop(.88, '#000'); h.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = h; x.fillRect(0, 0, 64, 64);
    return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false }); })(); // a soft contact shadow on the stones under each pipe
  const holeM = new THREE.MeshBasicMaterial({ color: 0x0a0605 }); // the open end of a pipe: dark inside
  const P = { straight: { y: 1.78 }, crack: { y: 1.3 }, bent: { y: .86 } };
  const tubeMesh = (curve, mat = copper) => { const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, R, 20, false), mat); m.castShadow = m.receiveShadow = true; return m; };
  const ring = (x, y, z, ax) => { const m = new THREE.Mesh(new THREE.TorusGeometry(R * 1.12, .012, 8, 24), new THREE.MeshStandardMaterial({ color: 0x9a5c30, metalness: .9, roughness: .3 })); m.position.set(x, y, z); if (ax === 'x') m.rotation.y = Math.PI / 2; else m.rotation.x = Math.PI / 2; return m; };
  // round 9 (Jonatan 2026-11-18 "improve graphics in the tube room"): pipes held by real iron clamps, soldered couplings, a feed riser with a valve
  const ironM = new THREE.MeshStandardMaterial({ color: 0x2e2c2a, metalness: .75, roughness: .55 }), solderM = new THREE.MeshStandardMaterial({ color: 0x8c6a48, metalness: .9, roughness: .35 });
  const bracket = (x, y) => { const g = new THREE.Group();
    const band = new THREE.Mesh(new THREE.TorusGeometry(R * 1.18, .011, 6, 20, Math.PI * 1.25), ironM); band.rotation.y = Math.PI / 2; band.rotation.x = -Math.PI * .125; g.add(band); // the strap around the pipe
    const arm = new THREE.Mesh(new THREE.BoxGeometry(.03, .022, PZ + D / 2 - R), ironM); arm.position.set(0, -R * .2, -(PZ + D / 2 - R) / 2 - R * .6); g.add(arm); // back to the wall
    const plate = new THREE.Mesh(new THREE.BoxGeometry(.09, .12, .012), ironM); plate.position.set(0, -R * .2, -(PZ + D / 2) + .006); g.add(plate);
    for (const by of [-.04, .04]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .014, 6), ironM); b.rotation.x = Math.PI / 2; b.position.set(0, -R * .2 + by, -(PZ + D / 2) + .015); g.add(b); }
    g.position.set(x, y, PZ); g.traverse(n => { if (n.isMesh) n.castShadow = true; }); return g; };
  const coupling = (x, y) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.16, R * 1.16, .06, 20), solderM); m.rotation.z = Math.PI / 2; m.position.set(x, y, PZ); return m; };
  S.pipes = {};
  for (const [id, p] of Object.entries(P)) {
    const g = new THREE.Group(); sc.add(g); const y = p.y, parts = [];
    let path, endAt, crackAt = null, bendAt = null;
    if (id === 'bent') { const ex = .55; bendAt = new THREE.Vector3(ex, y, PZ);
      path = new THREE.CurvePath(); path.add(new THREE.LineCurve3(new THREE.Vector3(PX0, y, PZ), new THREE.Vector3(ex - .18, y, PZ)));
      path.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(ex - .18, y, PZ), new THREE.Vector3(ex, y, PZ), new THREE.Vector3(ex, y - .18, PZ)));
      path.add(new THREE.LineCurve3(new THREE.Vector3(ex, y - .18, PZ), new THREE.Vector3(ex, .12, PZ))); parts.push(tubeMesh(path)); endAt = new THREE.Vector3(ex, .12, PZ); }
    else if (id === 'crack') { const cx = .2; crackAt = new THREE.Vector3(cx, y + R, PZ);
      parts.push(tubeMesh(new THREE.LineCurve3(new THREE.Vector3(PX0, y, PZ), new THREE.Vector3(cx - .09, y, PZ))), tubeMesh(new THREE.LineCurve3(new THREE.Vector3(cx + .09, y, PZ), new THREE.Vector3(PX1, y, PZ))));
      // the burst: the bottom of the pipe goes on, the top is torn open (jagged copper petals)
      const open = new THREE.Mesh(new THREE.CylinderGeometry(R, R, .18, 24, 4, true, Math.PI * .75, Math.PI * 1.5), copper); open.rotation.z = Math.PI / 2; open.position.set(cx, y, PZ); parts.push(open);
      for (const [dx, a] of [[-.06, .9], [-.01, 1.25], [.05, .7]]) { const petal = new THREE.Mesh(new THREE.PlaneGeometry(.05, .07), new THREE.MeshStandardMaterial({ color: 0xc27a48, metalness: .85, roughness: .4, side: THREE.DoubleSide, transparent: true }));
        petal.position.set(cx + dx, y + R + .02, PZ + (dx > 0 ? .02 : -.02)); petal.rotation.set(a * (dx > 0 ? 1 : -1) * .5, 0, dx * 6); parts.push(petal); }
      endAt = new THREE.Vector3(PX1, y, PZ); }
    else { parts.push(tubeMesh(new THREE.LineCurve3(new THREE.Vector3(PX0, y, PZ), new THREE.Vector3(PX1, y, PZ)))); endAt = new THREE.Vector3(PX1, y, PZ); }
    parts.forEach(m => g.add(m)); g.add(ring(PX0, y, PZ, 'x'));
    for (const bx of [-1.0, .9, 1.45]) if (!(id === 'bent' && bx > .6)) g.add(bracket(bx, y));
    if (id === 'bent') g.add(bracket(.55, .5)); // the downpipe is held too
    for (const cx of [-.45, 1.25]) if (!(id === 'bent' && cx > .4) && !(id === 'crack' && Math.abs(cx - .2) < .2)) g.add(coupling(cx, y));
    if (id === 'crack') { // the burst shows: frozen water sprayed out of the split and ran down the wall
      const iceM2 = new THREE.MeshStandardMaterial({ color: 0xdcecff, roughness: .1, metalness: .05, transparent: true, opacity: .82, emissive: 0x4a6a90, emissiveIntensity: .18 });
      for (let i = 0; i < 12; i++) { const l = .1 + Math.random() * .26; const ic = new THREE.Mesh(new THREE.ConeGeometry(.01 + Math.random() * .012, l, 7), iceM2); ic.rotation.x = Math.PI; ic.position.set(.2 + (Math.random() - .5) * .2, y - R - l / 2 + .01, PZ + (Math.random() - .5) * .05); g.add(ic); }
    }
    // frost and icicles on the pipes: the night's freeze
    for (let i = 0; i < 6; i++) { const x = PX0 + .15 + Math.random() * (((id === 'bent') ? .55 : PX1) - PX0 - .3); const ic = new THREE.Mesh(new THREE.ConeGeometry(.012 + Math.random() * .01, .06 + Math.random() * .1, 6), frost); ic.rotation.x = Math.PI; ic.position.set(x, y - R - .04, PZ + (Math.random() - .5) * .03); g.add(ic); }
    const mouth = new THREE.Vector3(PX0 - .01, y, PZ);
    S.pipes[id] = { g, parts, mouth, endAt, crackAt, bendAt, hot: new THREE.Vector3((PX0 + (id === 'bent' ? .55 : PX1)) / 2, y, PZ + .05) };
  }
  // ---- light from the torch in a pipe: glows where the light gets out, a real light on the wall there; the beam inside for the cut-away ----
  const out = (color = 0xfff0c8) => { const l = new THREE.PointLight(color, 0, 2.5, 2); sc.add(l); const s = glow(THREE, 0xffeec0, .35, 0); sc.add(s); return { l, s }; };
  const endL = out(), crackL = out(), bendL = out(0xffc890);
  const crackUp = new THREE.SpotLight(0xfff0c8, 0, 4, .5, .6, 1.4); sc.add(crackUp, crackUp.target);
  const beamM = new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const beam = (a, b, r = .022) => { const d = b.clone().sub(a), L = d.length(); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 10), beamM); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.userData.noPick = true; m.visible = false; sc.add(m); return m; };
  const torchIn = new THREE.Group(); sc.add(torchIn); torchIn.visible = false;
  const stopX = (() => { const m = new THREE.Group(); const red = new THREE.MeshBasicMaterial({ color: 0xc0502e, depthTest: false }); for (const r of [Math.PI / 4, -Math.PI / 4]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(.16, .035, .01), red); bar.rotation.z = r; m.add(bar); } m.renderOrder = 10; m.visible = false; sc.add(m); return m; })();
  let beams = [];
  S.setLit = (id, boost = 1) => { S.s.lit = id; S.s.boost = boost;
    for (const o of [endL, crackL, bendL]) { o.l.intensity = 0; o.s.material.opacity = 0; } crackUp.intensity = 0;
    torchIn.visible = !!id; if (!id) return; const P0 = S.pipes[id];
    torchIn.position.copy(P0.mouth).add(new THREE.Vector3(-.13, 0, 0));
    if (id === 'straight' || id === 'crack') { endL.l.position.copy(P0.endAt).add(new THREE.Vector3(.25, 0, .05)); endL.l.intensity = id === 'crack' ? 1.6 : 2.2; endL.s.position.copy(P0.endAt).add(new THREE.Vector3(.07, 0, 0)); endL.s.material.opacity = .95; }
    if (id === 'crack') { crackL.s.position.copy(P0.crackAt).add(new THREE.Vector3(0, .06, 0)); crackL.s.material.opacity = .8; crackL.l.position.copy(P0.crackAt).add(new THREE.Vector3(0, .15, .05)); crackL.l.intensity = .9;
      crackUp.position.copy(P0.crackAt); crackUp.target.position.copy(P0.crackAt).add(new THREE.Vector3(.35, 2, .15)); crackUp.intensity = 6; }
    if (id === 'bent') { bendL.l.position.copy(P0.bendAt).add(new THREE.Vector3(-.1, 0, .12)); bendL.l.intensity = .05 * boost; bendL.s.position.copy(P0.bendAt).add(new THREE.Vector3(-.09, 0, .07)); bendL.s.material.opacity = .08 * boost; } // only a faint warm leak at the elbow
    window.W3?.reshadow(); };
  // the cut-away: copper turns see-through and the real way of the light is drawn inside it
  S.xray = id => { beams.forEach(b => { sc.remove(b); b.geometry.dispose(); }); beams = []; stopX.visible = false; copper.opacity = id ? .28 : 1; copper.depthWrite = !id;
    if (!id) { beamM.opacity = 0; return; } const P0 = S.pipes[id]; beamM.opacity = .9;
    if (id === 'bent') { beams.push(beam(P0.mouth, P0.bendAt.clone().add(new THREE.Vector3(-.02, 0, 0)))); stopX.position.copy(P0.bendAt).add(new THREE.Vector3(0, 0, .1)); stopX.visible = true; }
    else { beams.push(beam(P0.mouth, P0.endAt.clone().add(new THREE.Vector3(.35, 0, 0)))); if (id === 'crack') { const c = P0.crackAt; beams.push(beam(P0.mouth.clone().add(new THREE.Vector3(.2, .01, 0)), c.clone().add(new THREE.Vector3(.18, .55, 0)), .014), beam(P0.mouth.clone().add(new THREE.Vector3(.2, .02, 0)), c.clone().add(new THREE.Vector3(.32, .5, 0)), .014)); } }
    beams.forEach(b => b.visible = true); };
  // lux (metres): at a pipe's end, at the crack, near the bend
  S.luxAt = p => { let v = .05; const id = S.s.lit; if (!id) return v; const P0 = S.pipes[id];
    if (id !== 'bent' && p.distanceTo(P0.endAt) < .45) v = id === 'crack' ? 310 : 420;
    if (id === 'bent' && p.distanceTo(P0.endAt) < .45) v = .2 + (S.s.boost || 1) * .02;
    if (P0.crackAt && p.distanceTo(P0.crackAt) < .4) v = 130; return v; };
  S.where = p => { const id = S.s.lit; if (!id) return null; const P0 = S.pipes[id]; return p.distanceTo(P0.endAt) < .45 ? 'end' : P0.crackAt && p.distanceTo(P0.crackAt) < .4 ? 'crack' : null; };
  // ---- round 10 (Jonatan 2026-11-18 "this is amazing - keep this line"): the room itself becomes an Atlas splat scan of his picked picture
  // (raw/atlas-cellar). The splat is the shell (walls, floor, beams, lamp, shelf, crates, ice); our own 3D pipes, torch, beams and lights stay.
  // S.useSplat(mesh, T) is called once the splat loader (src/splat.js, owned by the square's chat) has a SplatMesh for /splat/cellar.spz.
  S.useSplat = (mesh, T) => { mesh.quaternion.fromArray(T.q); mesh.position.fromArray(T.t); mesh.scale.setScalar(T.s); sc.add(mesh); S.splat = mesh;
    const keep = new Set([...Object.values(S.pipes).map(p => p.g), torchIn, stopX, endL.s, crackL.s, bendL.s, mesh]);
    const hide = () => sc.children.forEach(c => { if (!c.isLight && !keep.has(c) && !(c.isMesh && c.material === beamM)) c.visible = false; });
    hide(); S.ready.then(hide); // the props load async: hide them again when they arrive
    const pt = T.points || {}, V = a => new THREE.Vector3(...a);
    if (pt.jars) S.jarsAt.copy(V(pt.jars)); if (pt.ice) S.iceAt.copy(V(pt.ice)); if (pt.window) S.windowAt.copy(V(pt.window)); if (pt.crates) S.applesAt.copy(V(pt.crates)); // copy: the flow holds these vectors
    if (pt.lamp && S.lampL) S.lampL.position.copy(V(pt.lamp)).add(new THREE.Vector3(0, -.1, 0)); };
  // ---- round 10b (Jonatan 2026-11-18 picked the free route "3"): the room is a MoGe-2 RELIEF of his picture (src/relief.js, tools/relief-pack.mjs),
  // reusable for other rooms. Same idea as useSplat: the relief is the shell, our pipes / torch / beams / lights stay. Back wall lands at z = -2.3 (scale 1.09).
  S.reliefReady = loadRelief('relief/cellar', { scale: 1.09, at: new THREE.Vector3(-.1, 0, 2.15), tint: .92, jump: 1.18, fade: .03, skirt: .5, skirtShade: .5 /* round 11: smeared edges instead of a black frame */ }).then(R => { S.relief = R; sc.add(R.mesh);
    const keep = new Set([...Object.values(S.pipes).map(p => p.g), torchIn, stopX, endL.s, crackL.s, bendL.s, R.mesh, floor, ceil, back, left, right]);
    floor.position.y = -.03; ceil.position.y = HH + .04; back.position.z = -D / 2 - .08; // the old stone shell stays just behind the relief: it fills the sides the picture does not cover and the gaps behind cut-out objects
    // the shell wears crops of the same photo (unlit, like the relief), so its edges read as more of the same floor and stone, not a different room
    const dark = c => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, toneMapped: false, depthWrite: false }); // round 11: drawn first, never hides the relief's edge skirt // edges beyond the photo read as cellar shadow
    floor.material = dark(0x1e1712); for (const m of [back, left, right]) m.material = dark(0x18120e); ceil.material = dark(0x140f0b); for (const m of [floor, ceil, back, left, right]) m.renderOrder = -1;
    const hide = () => sc.children.forEach(c => { if (!c.isLight && !keep.has(c) && !(c.isMesh && c.material === beamM)) c.visible = false; });
    hide(); S.ready.then(hide);
    const at = (x, y) => R.pointAt(x / 1536, y / 1024); // pixel spots in his 1536x1024 picture
    S.windowAt.copy(at(372, 282)); S.jarsAt.copy(at(110, 520)); S.iceAt.copy(at(780, 790)); S.applesAt.copy(at(1280, 655));
    if (S.lampL) S.lampL.position.copy(at(712, 150)).add(new THREE.Vector3(0, -.08, .05));
    // round 11 (Jonatan 2026-11-19 "rendering quality - not good enough"): the photo is real; our pipes read as orange plastic on top of it.
    // Reflections come from the photo itself, the copper is old and tarnished, every pipe throws a soft shadow on the stones, the ends are open.
    try { const pm = new THREE.PMREMGenerator(world.renderer), eq = R.mat.map.clone() /* R.mesh is the root group; the material is R.mat */; eq.mapping = THREE.EquirectangularReflectionMapping; eq.needsUpdate = true;
      sc.environment = pm.fromEquirectangular(eq).texture; pm.dispose(); } catch (e) { console.warn('cellar env', e); }
    Object.assign(copper, { map: tarnish(), roughnessMap: tarnish(true), color: new THREE.Color(0xffffff), metalness: .9, roughness: .95, envMapIntensity: 1.2 }); copper.needsUpdate = true;
    const wallZ = at(768, 420).z + .03;
    for (const p of Object.values(S.pipes)) { const y = p.mouth.y, x1 = p.bendAt ? p.bendAt.x : p.endAt.x;
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(x1 - PX0 + .3, .36), shadowM); sh.position.set((PX0 + x1) / 2, y - .08, wallZ); sh.renderOrder = 2; p.g.add(sh);
      if (p.bendAt) { const s2 = new THREE.Mesh(new THREE.PlaneGeometry(p.bendAt.y, .36), shadowM); s2.rotation.z = Math.PI / 2; s2.position.set(p.bendAt.x + .03, p.bendAt.y / 2, wallZ); s2.renderOrder = 2; p.g.add(s2); }
      for (const [m, out] of [[p.mouth, -1], [p.bendAt ? null : p.endAt, 1]]) if (m) { const hole = new THREE.Mesh(new THREE.CircleGeometry(.046, 24), holeM) /* R is the relief here, not the pipe radius */; hole.rotation.y = out * Math.PI / 2; hole.position.copy(m).add(new THREE.Vector3(-out * .015, 0, 0)); p.g.add(hole); } }
  }).catch(e => console.warn('cellar relief', e));
  // ---- things in the cellar ----
  S.jarsAt = new THREE.Vector3(-2.75, 1.2, -.9); S.applesAt = new THREE.Vector3(2.45, .45, .9); S.iceAt = new THREE.Vector3(.1, .08, -1.2);
  const jobs = [(async () => {
    const sh = await put(sc, 'painted_wooden_shelves', -W / 2 + .25, 0, -.9, Math.PI / 2, { size: 1.9 }); sh.traverse(n => { if (n.isMesh) { n.material = n.material.clone(); n.material.color.multiplyScalar(.6); } });
    // jam jars on the shelves: blueberry and raspberry (lathe glass, dark jam, a cloth lid tied with string)
    const jarProf = [[0, 0], [.045, 0], [.048, .01], [.048, .11], [.04, .125], [.04, .135], [0, .135]].map(([x, y]) => new THREE.Vector2(x, y));
    const jamM = [new THREE.MeshStandardMaterial({ color: 0x2a1438, roughness: .3 }), new THREE.MeshStandardMaterial({ color: 0x6a1020, roughness: .3 })];
    const glassM = new THREE.MeshStandardMaterial({ color: 0xdfe8ef, roughness: .08, metalness: .1, transparent: true, opacity: .3, depthWrite: false });
    const clothM = [new THREE.MeshStandardMaterial({ color: 0xc23b3b, roughness: .95 }), new THREE.MeshStandardMaterial({ color: 0xe8e0c8, roughness: .95 })];
    const sz = sh.userData.size, levels = [.42, .86, 1.3];
    for (const [li, ly] of levels.entries()) for (let i = 0; i < 5; i++) { const j = new THREE.Group(); const k = (i + li) % 2;
      const g = new THREE.Mesh(new THREE.LatheGeometry(jarProf, 18), glassM); const jam = new THREE.Mesh(new THREE.CylinderGeometry(.043, .043, .1, 16), jamM[k]); jam.position.y = .055; const lid = new THREE.Mesh(new THREE.CylinderGeometry(.052, .046, .02, 16), clothM[k]); lid.position.y = .14;
      j.add(jam, g, lid); j.position.set(-W / 2 + .25 + (Math.random() - .5) * .08, ly * sz.y / 1.9 + .02, -.9 - sz.x / 2 + .12 + i * (sz.x - .24) / 4); sc.add(j); }
    await Promise.all([put(sc, 'wooden_crate_02', 2.4, 0, .6, .2, { size: .6 }), put(sc, 'wooden_crate_02', 2.5, 0, 1.3, -.15, { size: .6 }), put(sc, 'wooden_crate_02', 2.45, .42, .95, .05, { size: .6 }), put(sc, 'wooden_barrels_01', -2.4, 0, 1.5, .4, { size: 1.0 })]);
    // round 9: the back-right corner is the grocery's store (crates, a basket), as in the photo target
    await Promise.all([put(sc, 'wine_barrel_01', 2.3, 0, -1.55, .3, { size: .75 }), put(sc, 'wooden_crate_02', 2.3, 0, -.6, -.1, { size: .6 }), put(sc, 'wicker_basket_01', 1.55, 0, -1.75, .5, { size: .42 })]);
    const apple = await put(sc, 'food_apple_01', 0, 0, 0, 0, { size: .08 }); sc.remove(apple);
    for (const [cx, cz, cy] of [[2.4, .6, .44], [2.5, 1.3, .44], [2.45, .95, .86]]) for (let i = 0; i < 9; i++) { const a = apple.clone(); a.position.set(cx + (i % 3 - 1) * .13 + (Math.random() - .5) * .03, cy, cz + (Math.floor(i / 3) - 1) * .13); a.rotation.y = Math.random() * 6; sc.add(a); }
    // ice blocks from the pipes on the floor: irregular, glassy
    const iceM = new THREE.MeshStandardMaterial({ color: 0xcfe6ff, roughness: .12, metalness: .05, transparent: true, opacity: .78, emissive: 0x3a5a80, emissiveIntensity: .15 });
    // round 9: the water that ran out froze into a smooth glassy sheet with a few rounded lumps (the crumpled shards read as paper, audit 2026-11-18)
    { const sh = new THREE.Shape(); for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, r = 1 + .18 * Math.sin(a * 3 + 1) + .1 * Math.sin(a * 7); const x = Math.cos(a) * .95 * r, y = Math.sin(a) * .5 * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
      const sheet = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .012, bevelEnabled: true, bevelThickness: .012, bevelSize: .03, bevelSegments: 3, curveSegments: 4 }), (S.iceSheetM = new THREE.MeshPhysicalMaterial({ color: 0x3d5a78, roughness: .05, metalness: .3, clearcoat: 1, clearcoatRoughness: .03, transparent: true, opacity: .5, depthWrite: false, envMapIntensity: 1.6 })));
      sheet.rotation.x = -Math.PI / 2; sheet.position.set(.15, .004, -1.35); sheet.receiveShadow = true; sc.add(sheet); }
    for (const [x, z, s] of [[-.25, -1.5, .09], [.6, -1.55, .1], [.85, -1.3, .06]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(s, 20, 14), S.iceSheetM); m.scale.set(1.4, .35, 1); m.position.set(x, s * .3, z); m.rotation.y = x * 5; m.castShadow = m.receiveShadow = true; sc.add(m); }
    // round 9: the feed riser on the right (from the ceiling, with a valve wheel) and an oil lamp on the beam, so the room reads as a working cellar
    { const rx = 2.45, rz = PZ; const riser = tubeMesh(new THREE.LineCurve3(new THREE.Vector3(rx, HH, rz), new THREE.Vector3(rx, .05, rz))); sc.add(riser);
      for (const y of [.4, 1.5]) { const b = bracket(rx, y); b.rotation.z = Math.PI / 2; b.position.set(rx, y, PZ); sc.add(b); } const cpl = coupling(rx, 2.0); cpl.rotation.z = 0; sc.add(cpl);
      const wheel = new THREE.Group(), redM = new THREE.MeshStandardMaterial({ color: 0x8a1e18, metalness: .5, roughness: .5 });
      wheel.add(new THREE.Mesh(new THREE.TorusGeometry(.1, .012, 8, 28), redM)); for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(.2, .012, .012), redM); sp.rotation.z = k * Math.PI / 4; wheel.add(sp); }
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .05, 10), solderM); hub.rotation.x = Math.PI / 2; wheel.add(hub);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.5, R * 1.5, .16, 16), solderM); body.position.set(rx, 1.05, rz); sc.add(body);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .14, 8), solderM); stem.rotation.x = Math.PI / 2; stem.position.set(rx, 1.05, rz + .1); sc.add(stem);
      wheel.position.set(rx, 1.05, rz + .17); sc.add(wheel); }
    const lamp = await put(sc, 'caged_hanging_light', 1.5, 1.6, .1, 0, { size: .4 }); lamp.position.y = HH - .02 - (lamp.userData.size?.y || .4);
    const lampL = S.lampL = new THREE.PointLight(0xffb468, 1.6, 5.5, 1.6); lampL.position.set(1.5, lamp.position.y + .12, .1); sc.add(lampL); const lg = glow(THREE, 0xffc890, .35, .8); lg.position.copy(lampL.position); sc.add(lg);
    // the torch that goes into a pipe's mouth
    const t = await put(torchIn, 'vintage_flashlight', 0, 0, 0, 0, { size: .22 }); t.rotation.set(0, -Math.PI / 2, 0); t.position.set(-.04, -.03, 0);
    const tg = glow(THREE, 0xfff0c8, .18, .9); tg.position.set(.08, 0, 0); torchIn.add(tg);
  })()];
  S.ready = Promise.all(jobs);
  S.enter = () => {};
  return S;
}
