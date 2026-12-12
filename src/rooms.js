// The v3 interiors, in METRES, each in its own scene (the camera switches scene at the door).
// Furniture: Poly Haven CC0 models (public/models). Walls and floors: Poly Haven CC0 PBR textures (public/tex).
// Light is real: bulbs, the candle, moonlight through the window (with shadows, so the curtain really blocks it), the torch.
// Each window shows the valley itself: a snapshot of the 3D world taken from that house (snapshot()).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { H } from './world.js';
import { glow } from './outdoor.js';
import { buildJar } from './jar.js';
import { buildCellar } from './cellar.js';
import { buildBench } from './bench.js';

const gl = new GLTFLoader(); gl.setMeshoptDecoder(MeshoptDecoder);
const cache = {};
const model = name => (cache[name] ||= new Promise(res => gl.load('models/' + name + '.glb', g => res(g.scene), undefined, () => { console.warn('model missing', name); res(new THREE.Group()); })));
const TL = new THREE.TextureLoader();
const texCache = {};
function pbr(id, rx = 1, ry = 1, o = {}) { // a tiling CC0 material
  const ld = (k, srgb) => { const key = id + k + rx + ry; if (texCache[key]) return texCache[key]; const t = TL.load(`tex/${id}_${k}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return texCache[key] = t; };
  return new THREE.MeshStandardMaterial({ map: ld('d', true), normalMap: ld('n'), roughnessMap: ld('r'), roughness: 1, ...o });
}
// place a model: position, turn, optional target size (largest side, m); sits on y
async function put(parent, name, x, y, z, ry = 0, o = {}) {
  const src = await model(name), m = src.clone(true);
  if (o.size) { const b = new THREE.Box3().setFromObject(m), s = b.getSize(new THREE.Vector3()); m.scale.multiplyScalar(o.size / Math.max(s.x, s.y, s.z)); }
  const b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3());
  const g = new THREE.Group(); m.position.set(-c.x, -b.min.y, -c.z); g.add(m); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  m.traverse(n => { if (n.isMesh) { n.castShadow = o.shadow !== false; n.receiveShadow = true; if (o.tint) { n.material = n.material.clone(); n.material.color.multiply(new THREE.Color(o.tint)); } } });
  g.userData.size = b.getSize(new THREE.Vector3()); return g;
}
// a wall with rectangular holes (windows, doors): a flat shape facing +z, textured in metres
function wall(w, h, holes, mat) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.lineTo(-w / 2, 0);
  for (const [x0, y0, x1, y1] of holes) { const p = new THREE.Path(); p.moveTo(x0, y0); p.lineTo(x0, y1); p.lineTo(x1, y1); p.lineTo(x1, y0); p.lineTo(x0, y0); s.holes.push(p); }
  const g = new THREE.ShapeGeometry(s); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2, uv.getY(i) / 2); // 2 m per tile
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = true; return m;
}
// a painted wooden window frame with a cross bar, a sill and glass; the view behind it is a picture of the valley
function windowFrame(x0, y0, x1, y1, mat, view) {
  const g = new THREE.Group(), w = x1 - x0, h = y1 - y0, t = .07, d = .16, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const bar = (bw, bh, bd, x, y, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  bar(w + t * 2, t, d, cx, y1 + t / 2); bar(w + t * 2, t, d, cx, y0 - t / 2); bar(t, h, d, x0 - t / 2, cy); bar(t, h, d, x1 + t / 2, cy);
  bar(.045, h, .06, cx, cy); bar(w, .045, .06, cx, y0 + h * .62); bar(w + .3, .05, .26, cx, y0 - .07, .1); // mullions and the sill
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .05, metalness: 0, transparent: true, opacity: .1, depthWrite: false }));
  glass.position.set(cx, cy, -.02); glass.userData.noPick = true; g.add(glass);
  if (view) { const v = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.5, h * 1.5), view); v.position.set(cx, cy, -.9); g.add(v); g.userData.view = v; }
  return g;
}
const viewMat = () => new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: true, fog: false });
function snapshotInto(world, worldScene, mat, from, look, fov = 55, w = 768, h = 640) {
  const rt = new THREE.WebGLRenderTarget(w, h, { samples: 4 }); const c = new THREE.PerspectiveCamera(fov, w / h, .03, 4000); c.position.copy(from); c.lookAt(look);
  const r = world.renderer, prev = r.getRenderTarget(), sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = true; r.setRenderTarget(rt); r.render(worldScene, c); r.setRenderTarget(prev); r.shadowMap.autoUpdate = sh;
  mat.map = rt.texture; mat.needsUpdate = true; return c;
}

const torchLight = sc => { const l = new THREE.SpotLight(0xfff0cc, 0, 9, 13 * Math.PI / 180, .45, 1.6); sc.add(l, l.target); return l; };
export function buildRooms(world) {
  const R = {}; const jobs = [];
  // =============================== the restaurant (the café on the square) ===============================
  {
    const sc = new THREE.Scene(), W = 8, D = 6, HH = 3.1; sc.background = new THREE.Color(0x05070b);
    const NZ0 = -2.0, NZ1 = -.4, NZC = (NZ0 + NZ1) / 2, NL = NZ1 - NZ0; // the nook's opening in the left wall (z)
    const S = R.restaurant = { scene: sc, exposure: 1.0, envI: .12, s: { bulbs: [1, 1, 1], gen: 1, candle: 1 } }; S.torch = torchLight(sc);
    const plank = pbr('blue_painted_planks', 1, 1), floorM = pbr('old_wood_floor', W / 2.2, D / 2.2), ceilM = pbr('dark_wooden_planks', W / 2, D / 2), trim = pbr('wood_table_worn', 1, 1, { color: 0xd9cdb6 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorM); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), ceilM); ceil.rotation.x = Math.PI / 2; ceil.position.y = HH; sc.add(ceil);
    for (const x of [-2.6, 0, 2.6]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.22, .24, D), pbr('dark_wooden_planks', .2, 2)); b.position.set(x, HH - .12, 0); sc.add(b); } // ceiling beams
    // back wall with the window onto the square; left wall opens into the dark nook; right wall has the kitchen door
    const back = wall(W, HH, [[-1.3, 1.0, 1.3, 2.3], [-2.55, 0, -1.6, 2.1]], plank); back.position.set(0, 0, -D / 2); sc.add(back); // the window onto the square, and the back door
    const front = wall(W, HH, [], plank); front.rotation.y = Math.PI; front.position.set(0, 0, D / 2); sc.add(front);
    const left = wall(D, HH, [[-NZ1, 0, -NZ0, 2.2]], plank); left.rotation.y = Math.PI / 2; left.position.set(-W / 2, 0, 0); sc.add(left); // hole spans z −2.95..−1.25 (shape x = −z)
    const right = wall(D, HH, [[1.6, 0, 2.6, 2.15]], plank); right.rotation.y = -Math.PI / 2; right.position.set(W / 2, 0, 0); sc.add(right); // kitchen door z −2.6..−1.6
    const wainscot = pbr('wood_table_worn', 4, .5, { color: 0x6b4a33 });
    // wood panelling along the lower walls (with gaps for the nook and the kitchen door)
    const seg = (x, z0, z1, ry) => { const w = z1 - z0, p = new THREE.Mesh(new THREE.PlaneGeometry(w, .9), wainscot); p.position.set(x, .45, (z0 + z1) / 2); p.rotation.y = ry; p.receiveShadow = true; sc.add(p); };
    for (const [x0, x1] of [[-W / 2, -2.55], [-1.6, W / 2]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, .9), wainscot); p.position.set((x0 + x1) / 2, .45, -D / 2 + .01); p.receiveShadow = true; sc.add(p); }
    seg(-W / 2 + .01, -D / 2, NZ0, Math.PI / 2); seg(-W / 2 + .01, NZ1, D / 2, Math.PI / 2); seg(W / 2 - .01, -D / 2, -2.6, -Math.PI / 2); seg(W / 2 - .01, -1.6, D / 2, -Math.PI / 2);
    const win = windowFrame(-1.3, 1.0, 1.3, 2.3, trim, viewMat()); win.position.z = -D / 2 + .04; sc.add(win);
    S.view = win.userData.view.material;
    // the dark nook beyond the left wall (no window, far from the bulbs): where the cat hides
    const nook = new THREE.Group(); sc.add(nook); const NW = 1.9;
    const nf = new THREE.Mesh(new THREE.PlaneGeometry(NW, NL), floorM); nf.rotation.x = -Math.PI / 2; nf.position.set(-W / 2 - NW / 2, .001, NZC); nook.add(nf);
    const plankDark = plank.clone(); plankDark.color = new THREE.Color(.28, .28, .3); /* R1: the back and end walls of the nook stay dark, so the cat is a shape you only find with the torch */ const nb = wall(NW, HH, [], plankDark); nb.position.set(-W / 2 - NW / 2, 0, NZ0); nook.add(nb);
    const nfw = wall(NW, HH, [], plank); nfw.rotation.y = Math.PI; nfw.position.set(-W / 2 - NW / 2, 0, NZ1); nook.add(nfw);
    const ne = wall(NL, HH, [], plankDark); ne.rotation.y = Math.PI / 2; ne.position.set(-W / 2 - NW, 0, NZC); nook.add(ne);
    const nc = new THREE.Mesh(new THREE.PlaneGeometry(NW, NL), ceilM); nc.rotation.x = Math.PI / 2; nc.position.set(-W / 2 - NW / 2, HH, NZC); nook.add(nc);
    // the kitchen beyond the door: warm light and a smell of waffles
    const kit = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.4), new THREE.MeshStandardMaterial({ color: 0x7a5236, emissive: 0xffa458, emissiveIntensity: .25, roughness: .9 })); kit.rotation.y = -Math.PI / 2; kit.position.set(W / 2 + .9, 1.2, -2.1); sc.add(kit);
    const door = new THREE.Mesh(new THREE.BoxGeometry(.05, 2.1, .95), pbr('dark_wooden_planks', .5, 1)); door.position.set(W / 2 - .35, 1.05, -2.45); door.rotation.y = -.9; door.castShadow = true; sc.add(door);
    
    { const bd = new THREE.Mesh(new THREE.BoxGeometry(.95, 2.1, .05), pbr('dark_wooden_planks', .5, 1)); bd.position.set(-2.075, 1.05, -D / 2 - .01); bd.castShadow = true; sc.add(bd);
      const fr = pbr('wood_table_worn', 1, 1, { color: 0x5a3f2a }); for (const [w, h, x, y] of [[.08, 2.18, -2.6, 1.09], [.08, 2.18, -1.55, 1.09], [1.13, .08, -2.075, 2.14]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .12), fr); m.position.set(x, y, -D / 2 + .03); sc.add(m); }
      const knob = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 8), new THREE.MeshStandardMaterial({ color: 0xb08a3a, metalness: .9, roughness: .3 })); knob.position.set(-1.72, 1.0, -D / 2 + .04); sc.add(knob); }
    S.kitchen = new THREE.Vector3(W / 2 - .02, 1.1, -2.1);
    // lights: a faint blue morning from the window, the three bulbs, the candle
    const amb = new THREE.HemisphereLight(0x6f86b0, 0x2a2018, .16); sc.add(amb);
    const winL = new THREE.RectAreaLight ? null : null; // (kept simple: a soft spot from the window)
    const wl = new THREE.SpotLight(0x8fa8d8, 7, 9, .9, .9, 1.5); wl.position.set(0, 1.7, -D / 2 - .2); wl.target.position.set(0, 0, 1); sc.add(wl, wl.target);
    S.bulbAt = [-2.3, 0, 2.3].map(x => new THREE.Vector3(x, 2.05, -.7));
    S.bulbL = S.bulbAt.map(p => { const l = new THREE.PointLight(0xffc98a, 9, 0, 2); l.position.copy(p).add(new THREE.Vector3(0, -.05, 0)); l.castShadow = false; sc.add(l); return l; });
    S.bulbGlow = S.bulbAt.map(p => { const g = glow(THREE, 0xffd59a, .55, .9); g.position.copy(p).add(new THREE.Vector3(0, -.04, 0)); sc.add(g); return g; });
    S.bulbMats = [];
    S.candleAt = new THREE.Vector3(0, .98, -.7);
    Object.defineProperty(S, 'ringAt', { get: () => S.candleAt.clone().add(new THREE.Vector3(.12, 0, 0)) }); // L8: where the marker ring should be anchored, 12 cm to the side of the flame (right of it from the door); flow/p1.js:216 still reads candleAt, so nothing changes until that line says R3.ringAt
    const cl = S.candleL = new THREE.PointLight(0xff9c45, 1.2, 0, 2); cl.position.copy(S.candleAt).add(new THREE.Vector3(0, .12, 0)); sc.add(cl); // no shadow map: a point-light shadow halved the frame rate
    const flame = S.flame = glow(THREE, 0xffb050, .09, 1); flame.position.copy(S.candleAt).add(new THREE.Vector3(0, .085, 0)); sc.add(flame);
    const halo = S.halo = glow(THREE, 0xff8a30, .55, .32); halo.position.copy(flame.position); sc.add(halo);
    // a wax candle (lathe: drips and a melted lip) in a wooden candlestick
    const prof = [[0, 0], [.021, 0], [.021, .12], [.0225, .135], [.019, .143], [.012, .141], [.004, .146], [0, .146]].map(([x, y]) => new THREE.Vector2(x, y));
    const wax = new THREE.Mesh(new THREE.LatheGeometry(prof, 24), new THREE.MeshStandardMaterial({ color: 0xf3ead6, roughness: .55, emissive: 0xff9a40, emissiveIntensity: .12 }));
    wax.castShadow = true; S.wax = wax;
    const wick = new THREE.Mesh(new THREE.CylinderGeometry(.0012, .0012, .012, 6), new THREE.MeshBasicMaterial({ color: 0x1a120c })); wick.position.y = .152; wax.add(wick);
    world.tick.push((dt, t) => { const f = .85 + Math.sin(t * 13) * .06 + Math.sin(t * 29.3) * .05 + Math.sin(t * 4.1) * .04; const on = S.s.candle;
      cl.intensity = on ? 1.25 * f : 0; flame.visible = halo.visible = on; flame.scale.set(.06 * f, .1 * f, 1); halo.material.opacity = .3 * f; wax.material.emissiveIntensity = on ? .12 : 0; });
    // the generator rumbles while it runs
    S.genAt = new THREE.Vector3(.55, .35, .25); /* Jonatan 2026-12-09 ("generator not in the front"): out of the back corner, where a chair and a table hid it, onto the clear floor in front of the main table */
    S.torchAt = new THREE.Vector3(-3.42, 1.02, -2.72);
    S.cornerAt = new THREE.Vector3(-W / 2 - .2, 1.1, NZC);
    S.catAt = new THREE.Vector3(-W / 2 - 1.05, 0, NZC - .05);
    S.platesAt = new THREE.Vector3(W / 2 - .05, 1.85, -.25);
    S.windowAt = new THREE.Vector3(0, 1.65, -D / 2 + .05);
    jobs.push((async () => {
      const t1 = await put(sc, 'painted_wooden_table', 0, 0, -.7, 0);
      const tTop = t1.userData.size.y; S.candleAt.y = tTop; cl.position.y = tTop + .13; flame.position.y = halo.position.y = tTop + .165;
      const cs = await put(sc, 'wooden_candlestick', 0, tTop, -.7, 0, { size: .14 }); wax.position.set(0, tTop + cs.userData.size.y * .0 + .0, -.7); wax.position.y = tTop + Math.min(.12, cs.userData.size.y) - .01; sc.add(wax);
      cl.position.y = wax.position.y + .17; flame.position.y = halo.position.y = wax.position.y + .175; S.candleAt.y = wax.position.y + .1;
      await Promise.all([put(sc, 'painted_wooden_chair_01', -1.5, 0, -.7, Math.PI / 2), put(sc, 'painted_wooden_chair_02', 1.52, 0, -.72, -Math.PI / 2) /* round 11: the table is 2.4 m long; at +-.75 the seats cut into it (tools/clash.mjs) */, put(sc, 'painted_wooden_chair_01', 0, 0, -1.45, 0),
        put(sc, 'painted_wooden_table', -2.0, 0, 1.25, Math.PI / 2), put(sc, 'painted_wooden_chair_02', -2.75, 0, 1.25, Math.PI / 2) /* round 11: from the table's end (cut into it) to its free side */, put(sc, 'painted_wooden_chair_01', -1.25, 0, 1.25, -Math.PI / 2),
        put(sc, 'painted_wooden_table', 2.2, 0, .9, Math.PI / 2), put(sc, 'painted_wooden_chair_02', 2.95, 0, .9, -Math.PI / 2), put(sc, 'painted_wooden_chair_01', 1.45, 0, .9, Math.PI / 2),
        put(sc, 'jug_01', -1.85, tTop, 1.35, 0, { size: .2 }), put(sc, 'wooden_bowl_01', 2.3, tTop, .8, 0, { size: .22 }), put(sc, 'wooden_bowl_01', .25, tTop, -.55, 0, { size: .16 }),
        put(sc, 'painted_wooden_cabinet', 1.2, 0, -D / 2 + .3, 0), put(sc, 'scandinavian_masonry_heater', -3.3, 0, 2.35, Math.PI * .75),
        put(sc, 'painted_wooden_shelves', -3.42, 0, -D / 2 + .22, 0)]);
      // the torch lies on the shelf by the door
      const tr = S.torchModel = await put(sc, 'vintage_flashlight', S.torchAt.x + .05, S.torchAt.y - .07, S.torchAt.z, .4, { size: .24 });
      // plates on the right wall
      S.plates = [];
      for (const [i, z] of [-.95, -.25, .45].entries()) { const p = await put(sc, 'carved_wooden_plate', W / 2 - .06, 1.62 + (i === 1 ? .12 : 0), z, 0, { size: .38 }); p.rotation.set(0, -Math.PI / 2, 0); p.children[0].rotation.x = Math.PI / 2; p.children[0].position.set(0, 0, 0); S.plates.push(p); }
      // the generator in front of the main table, turned to the player; its cable runs along the floor to the right wall, up, and along the beam to the bulbs
      const gen = S.genModel = await put(sc, 'portable_generator', S.genAt.x, 0, S.genAt.z, -.97);
      S.genAt.y = gen.userData.size.y * .6;
      const path = new THREE.CurvePath(); [[.85, .3, .3], [1.05, .03, .3], [3.92, .03, .3], [3.95, .2, .3], [3.95, 2.9, .3], [3.9, 2.95, -.7], [-2.3, 2.95, -.7]].map(a => new THREE.Vector3(...a)).forEach((v, i, A) => { if (i) path.add(new THREE.LineCurve3(A[i - 1], v)); });
      const cable = new THREE.Mesh(new THREE.TubeGeometry(path, 120, .012, 6), new THREE.MeshStandardMaterial({ color: 0x151515, roughness: .6 })); cable.castShadow = true; sc.add(cable);
      // the bulbs: bare bulbs on cords
      for (const [i, p] of S.bulbAt.entries()) {
        const b = await put(sc, 'lightbulb_01', p.x, p.y - .06, p.z, 0, { size: .13, shadow: false }); b.rotation.z = Math.PI; b.position.y = p.y + .07;
        b.traverse(n => { if (n.isMesh && /glass/.test(n.material.name)) { n.material = n.material.clone(); n.material.emissive = new THREE.Color(0xffd9a0); n.material.emissiveIntensity = 2.2; n.userData.bulb = i; S.bulbMats[i] = n.material; } });
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, HH - p.y - .1, 6), new THREE.MeshStandardMaterial({ color: 0x111111 })); cord.position.set(p.x, (HH + p.y + .1) / 2, p.z); sc.add(cord);
      }
      // the cat in the nook: a cut-out, dark until a light falls on it; its eyes send the torch light back
      const ct = await new Promise(r => TL.load('img/v3/cat.webp', r, undefined, () => r(null)));
      if (ct) { ct.colorSpace = THREE.SRGBColorSpace; const h = .84, w = h; /* L9: twice the size (was .42) */ const cat = S.cat = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: ct, color: 0x1e1e22, alphaTest: .5, roughness: 1, side: THREE.DoubleSide })); // dark fur: in the beam it stays a shadow; only the eyes send the light back
        cat.position.copy(S.catAt).add(new THREE.Vector3(0, h / 2, 0)); cat.rotation.y = Math.PI / 2 + .3; world.tick.push(() => { if (world.scene === sc) cat.rotation.y = Math.atan2(world.camera.position.x - cat.position.x, world.camera.position.z - cat.position.z); }); /* R1: always faces the camera, so the picture keeps its natural proportions */ cat.castShadow = true; sc.add(cat);
        S.eyes = [[-.03, .095], [.03, .095]].map(([ex, ey]) => { const e = glow(THREE, 0xd8ff8a, .07, 0); const p = new THREE.Vector3(ex * w / .42 * 1.0 - .0 , ey * h / .42 + h * .0, .01); e.position.copy(p); cat.add(e); return e; });
        // eye positions in the picture: u .47 / .575, v .2 from the top
        S.eyes[0].position.set((.469 - .5) * w, (.5 - .207) * h, .012); S.eyes[1].position.set((.572 - .5) * w, (.5 - .207) * h, .012);
        // R1: the eyes only return the torch's light (flow/p1.js eyeTick sets each eye's opacity and scale: torch off = opacity 0 = nothing shows). Flow's scale is .05-.10, so the picture
        // is drawn small inside its sprite: a bright green core about one eye wide (.3 of the radius) and a tight halo out to .45 of it, i.e. 1.5 eye widths at full scale.
        { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), rg = g.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(236,255,200,1)'); rg.addColorStop(.12, 'rgba(176,255,80,1)'); rg.addColorStop(.3, 'rgba(96,255,40,.95)'); rg.addColorStop(.36, 'rgba(70,235,34,.45)'); rg.addColorStop(.45, 'rgba(40,200,24,0)'); rg.addColorStop(1, 'rgba(40,200,24,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
          const eyeTex = new THREE.CanvasTexture(c); eyeTex.colorSpace = THREE.SRGBColorSpace; for (const e of S.eyes) { e.material.map = eyeTex; e.material.color.set(0xffffff); e.material.needsUpdate = true; } }
        S.eyeWorld = () => S.eyes.map(e => e.getWorldPosition(new THREE.Vector3()));
      }
      // L9 (b): the nook dressed as a storeroom with real Library objects (CC0, Poly Haven): crates, shelves, a basket, a bucket; kept to the walls so the cat and its eyes stay clear
      { const NX = -W / 2 - 1.9; // the nook's end wall
        await Promise.all([put(sc, 'night/painted_wooden_shelves_01', -W / 2 - .22, 0, -1.8, 0), put(sc, 'night/wooden_crate_01', -W / 2 - .95, 0, -1.74, .06), put(sc, 'night/wooden_crate_01', -W / 2 - .93, .348, -1.76, -.2), put(sc, 'night/wooden_crate_02', NX + .3, 0, -.82, 0),
          put(sc, 'night/wicker_basket_01', -W / 2 - .3, 0, -1.15, .4), put(sc, 'night/wooden_bucket_01', -W / 2 - .5, 0, -.55, 0)]); } // R1: nothing behind the cat (the end wall and the back corner stay bare and dark), the props are at its sides
    })());
    S.setLights = () => { window.W3?.reshadow(); const on = S.s.gen; S.bulbL.forEach((l, i) => { const lit = on && S.s.bulbs[i]; l.intensity = lit ? (S.dimNook ? 1.4 : 9) : 0; S.bulbGlow[i].visible = !!lit; if (S.bulbMats[i]) S.bulbMats[i].emissiveIntensity = lit ? 2.2 : 0; }); wl.intensity = S.dimNook ? 1.2 : 7; };
    // lux at a point (metres): inverse square from every lit source, plus the window's grey morning
    S.luxAt = p => { let s = .2; const on = S.s.gen; S.bulbAt.forEach((b, i) => { if (on && S.s.bulbs[i]) s += 100 / Math.max(.25, b.distanceToSquared(p)); /* x10 (2026-11-19): a bulb-lit room is ~100 lux at the table, so lights off makes a real difference */ });
      if (S.s.candle) s += 1.0 / Math.max(.012, S.candleAt.distanceToSquared(p)); if (p.x < -W / 2 - .05) s *= .03; return s; }; S.W = W;
    S.enter = () => S.setLights();
    world.tick.push((dt, t) => { if (S.genModel) { const run = S.s.gen ? 1 : 0; S.genModel.position.x = S.genAt.x + Math.sin(t * 90) * .0025 * run; } });
    // the window onto the Atlas square (audit 2026-11-19: the live snapshot showed the old code town): a picture of the square seen from
    // the café window, rendered by the game itself (raw/r13/cafe-window.mjs), already tone-mapped. The live snapshot only if it is missing.
    S.snapshot = (w, ws) => TL.load('img/v3/cafe-view.webp', t => { t.colorSpace = THREE.SRGBColorSpace; S.view.map = t; S.view.toneMapped = false; S.view.needsUpdate = true; }, undefined, () => {
      const cafe = new THREE.Vector3(4.3, H(4.3, -7.6) + .16, -7.4); snapshotInto(w, ws, S.view, cafe, cafe.clone().add(new THREE.Vector3(-.4, .15, 3)), 58); });
  }
  // =============================== the girl's room (upstairs in the red house) ===============================
  {
    const sc = new THREE.Scene(), W = 4.6, D = 4.2, HH = 2.6; sc.background = new THREE.Color(0x04060a);
    const S = R.room = { scene: sc, exposure: 1.15, envI: .15, s: { cur: 0, glow: 0 } }; S.torch = torchLight(sc);
    const plank = pbr('white_planks_clean', 1, 1, { color: 0xc9d4e6 }), floorM = pbr('wood_floor_worn', W / 2, D / 2), trim = pbr('wood_table_worn', 1, 1, { color: 0xe8e2d4 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorM); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), plank); ceil.rotation.x = Math.PI / 2; ceil.position.y = HH; sc.add(ceil);
    const WX0 = -1.95, WX1 = -.55, WY0 = .95, WY1 = 2.2;
    const back = wall(W, HH, [[WX0, WY0, WX1, WY1]], plank); back.position.set(0, 0, -D / 2); sc.add(back);
    const front = wall(W, HH, [], plank); front.rotation.y = Math.PI; front.position.set(0, 0, D / 2); sc.add(front);
    const left = wall(D, HH, [], plank); left.rotation.y = Math.PI / 2; left.position.set(-W / 2, 0, 0); sc.add(left);
    const right = wall(D, HH, [], plank); right.rotation.y = -Math.PI / 2; right.position.set(W / 2, 0, 0); sc.add(right);
    const win = windowFrame(WX0, WY0, WX1, WY1, trim, viewMat()); win.position.z = -D / 2 + .04; sc.add(win); S.view = win.userData.view.material;
    // round 8 (audit 2026-11-18: the patch read as daylight): a cooler, half as strong moon with a softer edge
    // light: a little night sky, and the moon shining in (a spot with shadows: the frame, the bars and the curtain cut its patch)
    sc.add(new THREE.HemisphereLight(0x5a6c96, 0x2a2420, .85)); const fill = new THREE.PointLight(0x8090c0, 2.2, 0, 2); fill.position.set(.6, 2.2, .8); sc.add(fill); // night-time room: dim, but a child can see what is in it
    const moon = S.moonL = new THREE.SpotLight(0xa9bce8, 30, 14, .32, .5, 1.2); moon.position.set(WX0 - .2, 4.4, -D / 2 - 3.2); moon.target.position.set(-.55, 0, .75);
    moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); moon.shadow.bias = -.0008; moon.shadow.camera.near = 1; moon.shadow.camera.far = 12; sc.add(moon, moon.target);
    S.patchAt = new THREE.Vector3(-.72, .01, -.3); // where the moonlight through the window lands
    // the curtain: a soft cloth on a rod, drawn across the window from the right
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 1.9, 8), new THREE.MeshStandardMaterial({ color: 0x9a7a52, metalness: .6, roughness: .4 })); rod.rotation.z = Math.PI / 2; rod.position.set((WX0 + WX1) / 2 + .05, WY1 + .14, -D / 2 + .12); sc.add(rod);
    const ctex = TL.load('img/v3/curtain.webp'); ctex.colorSpace = THREE.SRGBColorSpace;
    const cg = new THREE.PlaneGeometry(1, WY1 - WY0 + .45, 40, 1); cg.translate(-.5, 0, 0); // pivot on its right edge
    const cpos = cg.attributes.position, base = cpos.array.slice();
    const curtain = S.curtain = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ map: ctex, side: THREE.DoubleSide, roughness: .95, alphaTest: .4 }));
    curtain.position.set(WX1 + .32, (WY0 + WY1) / 2 + .02, -D / 2 + .13); curtain.castShadow = true; curtain.receiveShadow = true; sc.add(curtain);
    S.setCur = c => { S.s.cur = c; const w = .22 + c * (WX1 - WX0 + .3); for (let i = 0; i < cpos.count; i++) { const bx = base[i * 3]; cpos.setX(i, bx * w); cpos.setZ(i, Math.sin(bx * 40) * .03 * (1.2 - c * .5)); } cpos.needsUpdate = true; cg.computeVertexNormals(); window.W3?.reshadow(); };
    S.setCur(0);
    S.curtainAt = () => new THREE.Vector3(curtain.position.x - (.22 + S.s.cur * (WX1 - WX0 + .3)) * .7, curtain.position.y, curtain.position.z);
    S.moonAt = new THREE.Vector3(-1.55, 1.95, -D / 2 - .5); // where the moon shows in the window (set by the snapshot)
    S.sillAt = new THREE.Vector3((WX0 + WX1) / 2 - .35, WY0 - .02, -D / 2 + .18);
    S.windowAt = new THREE.Vector3((WX0 + WX1) / 2, (WY0 + WY1) / 2, -D / 2);
    S.jarAt = new THREE.Vector3(1.7, 1.26, -1.8);
    S.microAt = new THREE.Vector3(.55, .9, -1.75);
    S.drawAt = new THREE.Vector3(.75, 1.6, -D / 2 + .02);
    // the jar of glowing plankton: a specimen jar in a brass carrying frame (src/jar.js); it is built when the frame model has loaded
    const jl = new THREE.PointLight(0x3a8cff, 0, 0, 2); jl.position.copy(S.jarAt); sc.add(jl);
    let jar = null; S.jarDrag = (dx, dy) => jar?.drag(dx, dy); S.jarHold = on => jar?.hold(on);
    world.tick.push((dt, t) => { if (jar && window.W3?.scene === 'room') jar.update(dt, t, S.s.glow); });
    jobs.push((async () => {
      const [, , ns] = await Promise.all([put(sc, 'vintage_day_bed', -1.55, 0, .9, Math.PI / 2), put(sc, 'throw_pillows_01', -1.7, .45, .2, Math.PI / 2, { size: .55 }), put(sc, 'painted_wooden_nightstand', -1.85, 0, -1.35, Math.PI / 2),
        null /* the tall bookshelf stood right beside the camera, a blurred wall of wood: removed 2026-11-18 */, put(sc, 'painted_wooden_chair_02', -.15, 0, -1.3, Math.PI * .78)]); // pulled aside (2026-11-18): its back hid the microscope on the desk
      // the girl's small table mirror on the nightstand: the student takes it for part 4's solution box (Poly Haven ornate_mirror_01, CC0)
      { const nTop = ns?.userData?.size?.y || .55; S.mirrorModel = await put(sc, 'ornate_mirror_01', -1.85, nTop, -1.35, Math.PI * 5 / 6, { size: .42 }); S.mirrorAt = new THREE.Vector3(-1.85, nTop + .4, -1.35); } // faces the room; the marker sits just above it so it does not hide the mirror
      const desk = await put(sc, 'painted_wooden_table', .65, 0, -1.72, 0, { size: 1.1 }); const dTop = desk.userData.size.y;
      S.microModel = await put(sc, 'vintage_microscope', .45, dTop, -1.78, -.5, { size: .32 }); S.microAt.y = dTop + .14;
      // the jar stands on a shelf unit by the desk; beside it a second jar that nobody shakes (the doc's comparison): same water, stays dark
      const sh = await put(sc, 'painted_wooden_shelves', 1.75, 0, -1.85, 0, { size: 1.25 }), top = sh.userData.size.y + .001, frame = await model('gen/jarframe');
      // round 11 (Jonatan 2026-11-19 "the object looks to be flying"): the shelf's box top is its carved crest, not the board: find the real board under each jar
      const board = (x, z) => { sh.updateMatrixWorld(true); let best = null; for (let dz = -.12; dz <= .16; dz += .02) { const h = new THREE.Raycaster(new THREE.Vector3(x, top + .5, z + dz), new THREE.Vector3(0, -1, 0)).intersectObject(sh, true)[0]; if (h && h.point.y > top * .55 && (!best || h.point.y < best.y - .005)) best = { y: h.point.y, z: z + dz }; } return best || { y: top, z }; };
      const b1 = board(1.78, -1.84), b2 = board(1.5, -1.9);
      jar = S.jar = buildJar({ world, glow, pbr, frame, light: jl, live: true }); jar.position.set(1.78, b1.y + .001, b1.z); sc.add(jar); S.jarAt.copy(jar.position).add(jar.at); jl.position.copy(S.jarAt);
      { const j2 = buildJar({ world, glow, pbr, frame, live: false }); j2.position.set(1.5, b2.y + .001, b2.z); j2.rotation.y = .9; sc.add(j2); S.jar2At = j2.position.clone().add(j2.at); }
      S.binocModel = await put(sc, 'binoculars', S.sillAt.x, S.sillAt.y + .02, S.sillAt.z, .3, { size: .16 });
      // the girl's drawings pinned to the wall: jellyfish, whale, mountains
      const dt = await new Promise(r => TL.load('img/v3/drawings.webp', r, undefined, () => r(null)));
      if (dt) { dt.colorSpace = THREE.SRGBColorSpace; [[.015, .325], [.34, .66], [.665, .99]].forEach(([u0, u1], i) => { const t = dt.clone(); t.needsUpdate = true; t.repeat.set(u1 - u0, .86); t.offset.set(u0, .07);
        const p = new THREE.Mesh(new THREE.PlaneGeometry(.36, .5), new THREE.MeshStandardMaterial({ map: t, roughness: .95 })); p.position.set(.25 + i * .42, 1.62 + (i % 2) * .05, -D / 2 + .015); p.rotation.z = (i - 1) * .04; p.receiveShadow = true; sc.add(p); }); }
    })());
    // lux (metres): the moon patch on the floor, the jar's glow, and a very dark room
    S.luxAt = p => { let s = .03; const dp = Math.hypot(p.x - S.patchAt.x, p.z - S.patchAt.z); if (p.y < .3 && dp < .75) s += .25 * (1 - S.s.cur) * (1 - dp / .75 * .4);
      s += S.s.glow * 3 / Math.max(1, (p.distanceTo(S.jarAt) / .15) ** 2); return s; };
    S.enter = () => {};
    // the window: the valley from the red house's upstairs window, looking east-north-east (the moon, the sunlit tops of the north wall)
    S.snapshot = (w, ws) => { const from = new THREE.Vector3(-8.35, H(-8.5, -4.7) + .8, -4.45); S.from = from; const c = snapshotInto(w, ws, S.view, from, from.clone().add(new THREE.Vector3(.62, .47, -.62)), 58, 640, 600);
      // where the moon shows on the view plane behind the window (the hot spot and the binoculars aim there)
      const m = w.moon.position.clone().project(c), pw = (WX1 - WX0) * 1.5, ph = (WY1 - WY0) * 1.5; S.moonAt = new THREE.Vector3((WX0 + WX1) / 2 + m.x * pw / 2, (WY0 + WY1) / 2 + m.y * ph / 2, -D / 2 + .04 - .9); };
  }
  R.cellar = buildCellar(world, { pbr, put, wall, windowFrame, glow, torchLight, TL }); jobs.push(R.cellar.ready);
  R.bench = buildBench(world, { pbr, put, glow, torchLight, TL }); jobs.push(R.bench.ready);
  R.ready = Promise.all(jobs);
  return R;
}
