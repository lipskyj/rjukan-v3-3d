// v3 things that live in the valley itself (world units: 1 = 10 m):
// the café's flickering candle window, the pale upstairs window of the red house, the grocery's cellar hatch (smoke after the boom),
// and the end of the north street: an old car with real headlights and the "sharp bend" sign they light up.
import { H } from './world.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { snowTex } from './tex3d.js';

export function glowTex(THREE) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function glow(THREE, color, size, opacity = 1) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(THREE), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(size); s.userData.noPick = true; return s; }
// Look fix L6 (2026-12-08, nobody floats): a soft dark contact oval lying on the snow under a figure or a car (radial fade, so it has no edge)
let _ovTex; function ovalTex(THREE) { if (_ovTex) return _ovTex; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(.45, 'rgba(0,0,0,.6)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return (_ovTex = new THREE.CanvasTexture(c)); }
export function softOval(THREE, w, d, op = .7) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: ovalTex(THREE), color: 0x0b1226, transparent: true, opacity: op, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.renderOrder = 1; m.userData.noPick = m.userData.atlasOwn = true; return m; }

// a Norwegian warning sign "dangerous bend to the right": red border, white field, black arrow (drawn, no text)
function signTex(THREE) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const tri = (inset) => { g.beginPath(); g.moveTo(256, 22 + inset * 1.6); g.lineTo(490 - inset * 1.4, 460 - inset * .8); g.lineTo(22 + inset * 1.4, 460 - inset * .8); g.closePath(); };
  g.lineJoin = 'round'; tri(0); g.fillStyle = '#c8102e'; g.fill(); g.lineWidth = 26; g.strokeStyle = '#c8102e'; g.stroke();
  tri(46); g.fillStyle = '#f7f3e3'; g.fill();
  g.strokeStyle = '#111'; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); g.moveTo(222, 410); g.lineTo(222, 300); g.quadraticCurveTo(222, 228, 292, 210); g.stroke();
  g.fillStyle = '#111'; g.beginPath(); g.moveTo(330, 200); g.lineTo(272, 168); g.lineTo(286, 252); g.closePath(); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function buildOutdoor(world, THREE) {
  const sc = world.scene, O = {};
  // ---- the café (the restaurant): a candle flickers in its window ----
  const cafe = new THREE.Vector3(4.3, H(4.3, -7.6), -7.6);
  const flick = glow(THREE, 0xffb04a, .32, .9); flick.position.set(4.12, cafe.y + .36, -7.55); sc.add(flick);
  const flick2 = glow(THREE, 0xff9a3a, .9, .22); flick2.position.copy(flick.position); sc.add(flick2);
  world.tick.push((dt, t) => { const f = .78 + Math.sin(t * 11) * .08 + Math.sin(t * 23.7) * .06 + Math.sin(t * 5.3) * .05; flick.material.opacity = .9 * f; flick2.material.opacity = .22 * f; });
  // main3d.js moves them to the Atlas café's window
  O.flick = [flick, flick2];
  // the lane to the street (part 1's hot spot); main3d.js moves it to the gap in the Atlas square's north row
  O.streetGap = new THREE.Vector3(0, H(0, -8.2) + .2, -8.2);
  O.cafeDoor = new THREE.Vector3(4.3, cafe.y + .25, -7.5);
  O.cafe = new THREE.Vector3(4.3, cafe.y + .55, -7.55);
  // ---- the red house: a pale light in the upstairs window (the girl's room, moonlight and a glowing jar) ----
  const red = new THREE.Vector3(-8.5, H(-8.5, -4.7), -4.7);
  const pale = glow(THREE, 0x9fc6ff, .28, .0); pale.visible = false; sc.add(pale); // the facade picture's own windows show the light
  O.red = new THREE.Vector3(-8.45, red.y + .62, -4.7);
  // ---- the grocery (white house on the east side): its cellar hatch at the foot of the front ----
  const groc = new THREE.Vector3(8.5, H(8.5, -4.7), -4.7);
  O.grocery = new THREE.Vector3(8.42, groc.y + .5, -4.7);
  O.hatch = new THREE.Vector3(8.3, groc.y + .03, -4.2);
  // smoke puffs (after the boom): soft sprites that rise and fade
  const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    for (let i = 0; i < 9; i++) { const x = 40 + Math.random() * 48, y = 40 + Math.random() * 48, r = 22 + Math.random() * 18, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(225,228,234,.5)'); gr.addColorStop(1, 'rgba(225,228,234,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const puffs = [];
  O.smoke = on => { O.smoking = on; };
  world.tick.push((dt) => {
    // thin grey wisps from the hatch (2026-11-18: the puffs grew to 10 m and stood as a white blob in front of the grocery)
    if (O.smoking && Math.random() < dt * 4) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, opacity: .0, depthWrite: false, color: 0xaab2bf })); s.userData.noPick = true;
      s.position.copy(O.hatch).add(new THREE.Vector3((Math.random() - .5) * .05, 0, (Math.random() - .5) * .05)); s.scale.setScalar(.04); s.userData.life = 0; s.userData.dx = (Math.random() - .7) * .05; s.material.rotation = Math.random() * 6; sc.add(s); puffs.push(s); }
    for (let i = puffs.length - 1; i >= 0; i--) { const s = puffs[i]; s.userData.life += dt; const L = s.userData.life / 5; s.position.y += dt * .13; s.position.x += dt * s.userData.dx; s.scale.setScalar(.04 + L * .26); s.material.rotation += dt * .15;
      s.material.opacity = Math.min(.3, L * 3) * (1 - L); if (L >= 1) { sc.remove(s); s.material.dispose(); puffs.splice(i, 1); } }
  });

  // ---- the end of the north street (where it bends at the cross lane): an old car with its lights on, and the "sharp bend" sign ahead of it ----
  // The car is a cut-out of a generated photo (the 3D model waits for tomorrow's image-to-3D quota); the camera stands where the photo was taken from.
  const SZ = -9.5, cam = new THREE.Vector3(19.25, 0, SZ + .12);
  const carP = new THREE.Vector3(20.4, H(20.4, SZ - .55), SZ - .55), signP = new THREE.Vector3(21.12, H(21.12, SZ - .72), SZ - .72); // round 11: 7 m ahead of the car on its own side (was 15 m away across the road: too small to feel the lights go off)
  O.streetCam = [20.66, -9.1, 3.08, .03]; /* round 11: across the street, side-on: the car's headlights on the left, the beams and the lit road in the middle, the sign on the right (solved: car at -36%, sign at +36% of the half width, 10 m away) */ // a step back from the photo spot: the car and the sign both in one frame, so turning the lights off visibly darkens the sign (Jonatan 2026-11-19)
  // packed snow over the street's stone tiles here (a winter street end has no bare paving)
  { const L = 22, Wd = 2.2, g = new THREE.PlaneGeometry(L, Wd, 88, 8); g.rotateX(-Math.PI / 2); const pa = g.attributes.position;
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i) + 23, z = pa.getZ(i) + SZ; pa.setY(i, H(x, z) + .012 + Math.max(0, Math.abs(pa.getZ(i)) - .6) * .05); } g.computeVertexNormals();
    const t = snowTex(); const tx = t.clone(); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(L / 1.5, Wd / 1.5); tx.needsUpdate = true;
    const road = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tx, color: 0xdfe6f0, roughness: .95, polygonOffset: true, polygonOffsetFactor: -2 })); road.position.set(23, 0, SZ); road.receiveShadow = true; sc.add(road); }
  O.streetEnd = carP.clone();
  // the sign: a post and a triangular plate that sends the headlights' light back (retro-reflective), so it shines only while they are on
  const sg = new THREE.Group(); sg.position.copy(signP); sc.add(sg);
  sg.rotation.y = Math.atan2(carP.x - signP.x, carP.z - signP.z) * .5 + Math.atan2(O.streetCam[0] - signP.x, O.streetCam[1] - signP.z) * .5; // faces between the car and the walker (round 11: the new street camera)
  const metal = new THREE.MeshStandardMaterial({ color: 0x8d949c, roughness: .45, metalness: .8 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .3, 10), metal); post.position.y = .15; post.castShadow = true; sg.add(post);
  const plateM = new THREE.MeshStandardMaterial({ map: signTex(THREE), emissive: 0xffffff, emissiveIntensity: 0, roughness: .35, metalness: .05, alphaTest: .5 });
  plateM.emissiveMap = plateM.map;
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(.17, .17), plateM); plate.position.set(0, .27, .007); sg.add(plate);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(.17, .17), new THREE.MeshStandardMaterial({ color: 0x7c838b, metalness: .7, roughness: .5, alphaMap: plateM.map, alphaTest: .5 })); back.rotation.y = Math.PI; back.position.set(0, .27, .004); sg.add(back);
  O.signPos = new THREE.Vector3(signP.x, signP.y + .27, signP.z); O.signMat = plateM;
  // the car: a cut-out standing on the road, always facing the walker (the view hardly turns here)
  const car = new THREE.Group(); car.position.copy(carP).add(new THREE.Vector3(0, .013, 0)); sc.add(car); O.car = car; // round 11: on top of the packed snow (+12 cm), not sunk into it
  const CW = .5, CH = CW; O.show = at => { O.atStreet = at; O.setLights(!!O.lights); }; // the picture is square; the car fills about 90% of its width (≈ 4.4 m)
  const head = [[.57, .606], [.906, .569]]; // headlights in the picture (u, v from the top)
  const lp = ([u]) => new THREE.Vector3(u < .75 ? -.055 : .055, .075, -.232); // the 3D car's headlights: front corners, 75 cm up
  const lights = head.map(h => { const l = new THREE.Object3D(); l.position.copy(lp(h)); l.target = new THREE.Object3D(); car.add(l, l.target); return l; }); // anchors only: a real light here would recompile the whole valley
  const lens = head.map(h => { const g = glow(THREE, 0xfff1cf, .075, 1); g.position.copy(lp(h)).add(new THREE.Vector3(0, 0, -.02)); car.add(g); return g; }); // just in front of the lamp (front = -z)
  const beamM = new THREE.MeshBasicMaterial({ color: 0xfff1cf, transparent: true, opacity: .06, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const beams = head.map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.16, .006, 1, 24, 1, true), beamM); m.userData.noPick = true; sc.add(m); return m; });
  // round 11 (Jonatan 2026-11-19: the flat car floated above the road): a real 3D Volvo made from the same photo (image-to-3d, raw/car3d; a DRAFT
  // with vertex colours today, rerun make-assets --upgrade-drafts for the full-quality one). The draft came out too wide, so it is scaled to a
  // Volvo 144 (4.6 x 1.75 x 1.45 m), stands on the road and points its headlights at the sign, as the lesson needs (lights off darkens the sign).
  const C3D = { L: .46, W: .175, Hh: .145 }, carYaw = Math.atan2(-(signP.x - carP.x), -(signP.z - carP.z)); // the model's front is -z
  const gl3 = new GLTFLoader(); gl3.setMeshoptDecoder(MeshoptDecoder);
  gl3.load('models/volvo.glb', g => { const m = g.scene, bb = new THREE.Box3().setFromObject(m), sz = bb.getSize(new THREE.Vector3()), c0 = bb.getCenter(new THREE.Vector3());
    m.scale.set(C3D.W / sz.x, C3D.Hh / sz.y, C3D.L / sz.z); m.position.set(-c0.x * C3D.W / sz.x, -bb.min.y * C3D.Hh / sz.y, -c0.z * C3D.L / sz.z);
    m.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; const mt = n.material; mt.color?.setRGB(.62, .5, .5); mt.roughness = .62; mt.metalness = .15; } }); // the draft's colours are pale: back toward the photo's dark red
    car.add(m); O.carModel = m; });
  // a soft shadow under the car
  const sh = softOval(THREE, .3, .62, .75); sh.rotation.y = carYaw; sh.position.set(carP.x, carP.y + .016, carP.z); sc.add(sh); // L6: a soft dark oval under the whole car (was a small hard ellipse)
  car.rotation.y = carYaw; // a real car stands still (the cut-out used to turn to the walker)
  // the pool of headlight on the snowy road between the car and the sign (additive, no light object)
  const pool = new THREE.Group(); pool.userData.noPick = true; car.add(pool); // L6: two warm pools on the snow, one in front of each headlight (on only while the lights are on: O.setLights)
  { const poolM = new THREE.MeshBasicMaterial({ map: glowTex(THREE), color: 0xffcf86, transparent: true, opacity: .9, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -2 });
    for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.5, .5), poolM); m.rotation.x = -Math.PI / 2; m.position.set(sx * .17, .003, -.232 - .3); m.renderOrder = 2; m.userData.noPick = m.userData.atlasOwn = true; pool.add(m); } }
  const aimBeams = () => { car.updateMatrixWorld(true); lights.forEach((l, i) => { const a = l.getWorldPosition(new THREE.Vector3()), b = O.signPos.clone().add(new THREE.Vector3(0, -.08, (i - .5) * .1)); l.target.position.copy(car.worldToLocal(b.clone()));
    const d = b.clone().sub(a), L = d.length(); beams[i].position.copy(a).addScaledVector(d, .5); beams[i].scale.set(1, L, 1); beams[i].quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize()); }); };
  O.carHit = new THREE.Vector3(carP.x, carP.y + .16, carP.z);
  O.lightsAt = () => lights.map(l => l.getWorldPosition(new THREE.Vector3()));
  O.setLights = on => { O.lights = on; aimBeams(); pool.visible = on; lens.forEach(g => g.visible = on); beams.forEach(b => b.visible = on); };
  O.setLights(true);
  // headlight lux at a point (inverse square inside the beam): about 46 lux at the sign, as in round 2
  O.carLux = p => { if (!O.lights) return 0; let s = 0; const ls = O.lightsAt();
    for (const [i, a] of ls.entries()) { const axis = O.signPos.clone().sub(a).normalize(), d = p.clone().sub(a), m = d.length() * 10; d.normalize(); const c = d.dot(axis); if (c > .96) s += 23 * Math.min(1, (c - .96) / .02) * (Math.pow(O.signPos.distanceTo(a) * 10, 2) / Math.max(1, m * m)); } return s; };
  world.tick.push(() => { const lx = O.carLux(O.signPos); plateM.emissiveIntensity = Math.min(1.5, lx / 32); plateM.color.setScalar(.04 + .96 * Math.min(1, lx / 20)); }); // round 11 (Nitzan's result: lights off = the sign is not seen): the face only shows the light that reaches it from the car; the cafe and street lamps no longer keep it white
  O.ready = Promise.resolve();
  // ---- part 3: three kids of the town with their lantern shells, standing on the square (photo cut-outs that face you) ----
  O.kids = {}; const KIDS = [['clear', -.27, .33], ['cloudy', 0, .35], ['stone', .27, .34]];
  for (const [id, x, lv] of KIDS) { const g = new THREE.Group(); g.position.set(x, H(x, 2.35), 2.35 + Math.abs(x) * .3); g.visible = false; sc.add(g); O.kids[id] = g;
    new THREE.TextureLoader().load(`assets/kid-${id}.webp`, t => { t.colorSpace = THREE.SRGBColorSpace; const h = .145, w = h * t.image.width / t.image.height;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, alphaTest: .5, roughness: .9, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .12 })); m.position.y = h / 2; g.add(m);
      const sh = softOval(THREE, w * 1.9, w * 1.5, .8); sh.position.set(0, .004, .012); g.add(sh); // L6: a soft dark oval at the feet, wide enough to read from the low camera
      if (id !== 'stone') { const gl = glow(THREE, 0xffc070, id === 'clear' ? .05 : .045, id === 'clear' ? .7 : .45); gl.position.set(0, h * (1 - lv), .002); g.add(gl); } });
    world.tick.push(() => { if (g.visible) g.rotation.y = Math.atan2(world.camera.position.x - g.position.x, world.camera.position.z - g.position.z); }); }
  // ---- the square's dressing (2026-11-18, "ready to market"): real snowy spruces and a kicksled as photo cut-outs that turn to face you,
  // and trails of footprints in the snow that lead from where we stand toward the street and the café. No lights are added (that would recompile the valley).
  const dress = [], TLd = new THREE.TextureLoader();
  // the cut-outs are unlit, tinted the dusk's blue: the low gold sun turned a lit cut-out brown
  const cut = (url, x, z, h, o = {}) => { const g = new THREE.Group(); g.position.set(x, H(x, z) - (o.sink || 0), z); sc.add(g); dress.push(g);
    TLd.load(url, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const w = h * t.image.width / t.image.height;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, alphaTest: .5, color: o.tint ?? 0x9fb0d0 })); m.position.y = h / 2; m.userData.noPick = true; if (o.flip) m.scale.x = -1; g.add(m); }); return g; };
  world.tick.push(() => { const c = world.camera.position; for (const g of dress) g.rotation.y = Math.atan2(c.x - g.position.x, c.z - g.position.z); });
  cut('img/v3/spruce.webp', -6.3, -3.6, 1.35);                  // the town's tall spruce by the red house (was a low-poly cone)
  cut('img/v3/spruce.webp', 3.0, 4.4, 1.2, { flip: true });     // near us on the right (clear of every sight line to a place we must find, also from where the boom is heard)
  cut('img/v3/spruce.webp', -2.3, 4.5, .5);                     // a young one on our left
  cut('img/v3/spruce.webp', -5.2, 6.9, 1.1, { flip: true });    // behind us on the left (seen when we look around)
  cut('img/v3/kicksled.webp', -.78, 4.5, .11, { tint: 0xb9c2d6 }); // a kicksled left in the snow
  cut('img/v3/kicksled.webp', 1.15, 3.2, .1, { flip: true, tint: 0xb9c2d6 });
  // footprints: one texture is 12 m of walking (18 steps of about 65 cm), repeated along each trail
  const stepTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 1024; const g = c.getContext('2d'), sp = 1024 / 18;
    for (let i = 0; i < 18; i++) { const x = 64 + (i % 2 ? 17 : -17) + Math.sin(i * 1.7) * 3, y = 1024 - (i + .5) * sp;
      g.save(); g.translate(x, y); g.rotate((i % 2 ? .12 : -.12)); g.fillStyle = 'rgba(58,80,124,.5)'; g.beginPath(); g.ellipse(0, 0, 8, 13, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(30,46,84,.42)'; g.beginPath(); g.ellipse(0, 2, 5.5, 9, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(235,242,255,.3)'; g.beginPath(); g.ellipse(0, -12, 8, 3, 0, 0, 7); g.fill(); g.restore(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapT = THREE.RepeatWrapping; return t; })();
  const trail = (x0, z0, x1, z1, w = .085) => { const len = Math.hypot(x1 - x0, z1 - z0), tx = stepTex.clone(); tx.needsUpdate = true; tx.repeat.set(1, len / 1.2);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
    m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, Math.atan2(x0 - x1, z0 - z1), 0); // flat on the snow, its length running from the first point to the second
    m.position.set((x0 + x1) / 2, H((x0 + x1) / 2, (z0 + z1) / 2) + .004, (z0 + z1) / 2); m.userData.noPick = true; m.renderOrder = 1; sc.add(m); return m; };
  trail(.1, 5.3, .3, 1.2); trail(.4, 5.2, 2.9, .6); trail(-.25, 5.25, -4.2, 1.2); trail(-.78, 4.4, -2.6, 6.4);
  O.showKids = on => { for (const g of Object.values(O.kids)) g.visible = on; };
  O.kidAt = id => O.kids[id].position.clone().add(new THREE.Vector3(0, .08, 0));
  return O;
}
