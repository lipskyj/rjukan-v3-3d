// The Atlas town square (Jonatan 2026-11-18: "incorporate atlas square - replace square we have now").
// A World Labs Gaussian splat of a winter square (made in C:\Dev\rjukan-playground, cropped by tools/atlas-crop.mjs to the plaza and its
// ring of houses) replaces the code-built square; the valley, sky, sun, moon and mirrors stay the game's own (the light lesson lives there).
// Until the splat is drawn, or if it fails, the code square shows as before: nothing here changes the game until apply() runs.
// Frame: the playground's world.json puts the splat in metres, floor y 0, plaza centre at the origin, north -Z. Here 1 world unit = 10 m,
// the plaza centre sits on W3.square (0, H(0,0), 0), and north is the game's north (the mirrors' wall).
import * as THREE from 'three';
import { UNIT } from './plan.js';

// the playground's frame (C:\Dev\rjukan-playground\work\world.json: q, t, s)
const FRAME = { q: [0.03900683812040898, 0, 0.0011796947618776773, 0.999238247316483], t: [0.005418001308335442, -3.0464562534776243, 19.1706058540425], s: 0.8795342330630929 };
export const ATLAS = {
  url: 'atlas/square.spz',
  // crop radius in metres (tools/atlas-crop.mjs); the code square is hidden inside it
  R: 50,
  // metres: the splat floor just above the game's snow, so the snow never cuts through it
  lift: .06,
  // turn about the plaza centre (radians); 0 = the Atlas north is the game's north
  rot: 0,
};
// places on the Atlas square, in METRES of its own frame (x east, y up, z south)
const M = (x, y, z) => new THREE.Vector3(x / UNIT, y / UNIT, z / UNIT);
export const SPOTS = {
  // the cafֳ© on the right (east side, its door faces the plaza)
  cafe: M(12.2, 2.4, 4.2), cafeWin: M(12.2, 1.5, 4.6), cafeFrom: M(7.4, 1.7, 4.6),
  // the red house in the north row, left of the street: the girl's room upstairs
  red: M(-13.5, 5.5, -23.5), redWin: M(-13.5, 5.5, -23.5), redFrom: M(-13.5, 5.3, -17.5),
  // the shop on the north-east corner (the grocery) and its cellar hatch
  grocery: M(15.5, 2.4, -14), hatch: M(15.2, .3, -12.5), grocFrom: M(10.8, 1.6, -9.5),
  // the gap in the north row: the street
  street: M(4.2, 2, -30),
  // the festival table on the square (part 3)
  table: M(0, .05, 6), tableFrom: M(0, 1.7, 14),
  // the lantern table's camera (part 3, place bench): the bench scene's eye, 1.2 m up and 2.15 m south of the table, on the Atlas plaza
  benchEye: M(0, 1.25, 8.15),
};

export function buildAtlas(world, H, scene, { bytes = null, splat = null, onSquare = () => null } = {}) {
  // scene: the valley scene itself (world.scene is a room's scene while a room is on screen)
  // bytes: the square's file already downloading since boot (main3d.js), handed to the loader; without it the loader fetches ATLAS.url
  // splat: src/splat.js when the live splat is wanted (?atlas=splat), else null: then the square is the baked panorama (buildPano below)
  // onSquare(): the square place on screen now (a key of PLACES), or null
  const A = { on: false, wantLit: 0, hidden: [], fitted: new Set() };
  // ?atlaslod=0: the plain splat only (a test switch)
  const h = A.handle = splat ? splat.loadSplat(ATLAS.url, { lod: !/[?&]atlaslod=0/.test(location.search), bytes }) : buildPano(world, scene, onSquare, A);
  const root = h.root; root.visible = false;
  root.position.set(0, H(0, 0) + ATLAS.lift / UNIT, 0); root.rotation.y = ATLAS.rot; root.scale.setScalar(1 / UNIT);
  h.inner.quaternion.fromArray(FRAME.q); h.inner.position.fromArray(FRAME.t); h.inner.scale.setScalar(FRAME.s);
  scene.add(root);
  Object.defineProperty(A, 'state', { get: () => A.on ? h.state : h.state === 'fail' ? 'fail' : 'waiting' });
  A.ready = h.ready;
  // a spot of the Atlas frame (metres ג†’ world units, already in SPOTS) ג†’ world space
  A.at = k => SPOTS[k].clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), ATLAS.rot).add(new THREE.Vector3(0, H(0, 0), 0));

  // hide the code-built square inside the crop radius (houses, bench, lamp, props, the plaza disc), except what the flow needs
  A.hideCode = keep => {
    const R = ATLAS.R / UNIT, p = new THREE.Vector3(), sph = new THREE.Sphere(), zero = new THREE.Matrix4().makeScale(0, 0, 0), m = new THREE.Matrix4();
    const keepSet = new Set(keep.filter(Boolean));
    scene.updateMatrixWorld(true);
    const visit = o => {
      // never the SparkRenderer itself
      // nor the Atlas square's own things (the ending's light pool, userData.atlasOwn: it was hidden here, so the lit square showed no pool)
      if (keepSet.has(o) || o === root || o.userData.splat || o.userData.pano || o.userData.atlasOwn) return;
      if (o.isInstancedMesh) { let n = 0; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); p.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld); if (Math.hypot(p.x, p.z) < R) { o.setMatrixAt(i, zero); n++; } } if (n) { o.instanceMatrix.needsUpdate = true; A.hidden.push(['inst', o.name || o.type, n]); } return; }
      if ((o.isMesh || o.isSprite || o.isGroup) && !o.isPoints) {
        o.getWorldPosition(p);
        let rad = 0; if (o.isMesh && o.geometry) { o.geometry.boundingSphere || o.geometry.computeBoundingSphere(); sph.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); rad = sph.radius; p.copy(sph.center); }
        if (Math.hypot(p.x, p.z) < R && rad < 10 && p.y < H(p.x, p.z) + 3) { A.hidden.push(o); return; }
      }
      for (const c of o.children) visit(c);
    };
    for (const c of scene.children) visit(c);
    // keep them hidden: morning() and the shader warm-up switch some of them back on
    world.tick.push(() => { if (!A.on) return; for (const o of A.hidden) if (o.isObject3D && o.visible) o.visible = false; });
  };

  // the festival crowd, flags and stall stood on the old 140 m plaza: bring them onto the Atlas plaza (its open snow is about 30 x 34 m)
  // The flags (12 m poles) and the stall were built big for the far view of the old square: at real size next to the Atlas houses.
  const FLAGS = [[-10, -13], [9, -12], [-12, 7], [11, 8]];
  A.fitLife = () => {
    if (!A.on) return;
    for (const o of [...(world.folk || []), world.stall].filter(Boolean)) {
      if (A.fitted.has(o)) continue; A.fitted.add(o);
      const x = o.position.x * .17 - .1, z = o.position.z * .2 - .1; o.position.set(x, H(x, z), z);
    }
    if (world.stall) world.stall.scale.setScalar(.35);
    (world.flagsUp || []).forEach((f, i) => { if (A.fitted.has(f) || !FLAGS[i]) return; A.fitted.add(f); const p = M(FLAGS[i][0], 0, FLAGS[i][1]); f.position.set(p.x, H(p.x, p.z), p.z); f.scale.setScalar(.3); });
  };

  // the ending: the mirrors' light lands on the square. The splat has no lights of its own, so it is tinted warmer and brighter (k 0..1).
  // Look fix L1 (2026-12-08, "the ending reads as a square in blue shade"): where the three beams land (main3d festival(): x -9..9 m, z -5..5 m)
  // a warm, slightly gold light is ADDED on top of the snow (three soft ellipses, edge about 2.5 m, brightness capped so the snow and its tracks show through),
  // and what stands in it throws a long soft blue shadow away from the mirrors (they are on the north wall) and a dark contact oval under its feet.
  let litK = 0;
  const POOLS = [[-9, -5], [0, 0], [9, 5]], POOL_AX = [5.6, 6.4], POOL_EDGE = 2.5; // metres of the plaza frame
  const poolMask = (xm, zm) => { let m = 0; for (const [cx, cz] of POOLS) { const r = Math.hypot((xm - cx) / POOL_AX[0], (zm - cz) / POOL_AX[1]), d = (r - 1) * 5.3, t = Math.min(1, Math.max(0, (d + POOL_EDGE / 2) / POOL_EDGE)); m = Math.max(m, 1 - t * t * (3 - 2 * t)); } return m; };
  const poolMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    uniforms: { uK: { value: 0 }, uCol: { value: new THREE.Color(.15, .082, .012) }, uC: { value: POOLS.map(([x, z]) => new THREE.Vector2(x, z)) }, uA: { value: new THREE.Vector2(...POOL_AX) }, uEdge: { value: POOL_EDGE }, uSize: { value: 40 } },
    vertexShader: 'varying vec2 vM;\nuniform float uSize;\nvoid main() { vM = vec2(position.x, -position.y) * uSize; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: ['varying vec2 vM;', 'uniform float uK, uEdge, uSize;', 'uniform vec3 uCol;', 'uniform vec2 uC[3];', 'uniform vec2 uA;',
      'void main() {', '  float m = 0.0;',
      '  for (int i = 0; i < 3; i++) { float r = length((vM - uC[i]) / uA); float d = (r - 1.0) * 5.3; m = max(m, 1.0 - smoothstep(-uEdge * 0.5, uEdge * 0.5, d)); }',
      // a little patchiness so the pool is light lying on uneven snow, not a flat sticker; the cap keeps the snow texture visible inside it
      '  float n = 0.9 + 0.1 * sin(vM.x * 0.9 + sin(vM.y * 0.7) * 1.6) * sin(vM.y * 0.8 - vM.x * 0.3);',
      '  gl_FragColor = vec4(uCol * m * n * uK, 1.0);', '  #include <colorspace_fragment>', '}'].join('\n') });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), poolMat);
  pool.scale.set(40 / UNIT, 40 / UNIT, 1); pool.rotation.x = -Math.PI / 2; pool.position.set(0, H(0, 0) + .012, 0); pool.visible = false; pool.userData.noPick = pool.userData.atlasOwn = true; pool.renderOrder = 2; pool.frustumCulled = false;
  scene.add(pool);
  // shadows and contact ovals: flat soft quads on the snow (the figures are picture cards, so a real shadow map would show nothing)
  const SHADOW = new THREE.Group(); SHADOW.visible = false; SHADOW.userData.noPick = SHADOW.userData.atlasOwn = true; scene.add(SHADOW);
  const shTex = (() => { const w = 64, h = 128, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const t = j / (h - 1), x = (i + .5) / w * 2 - 1, hw = .6 - .18 * t, a = (1 - ss(hw * .12, hw, Math.abs(x))) * Math.pow(1 - t, 1.1) * ss(0, .04, t) * .95; const o = (j * w + i) * 4; im.data[o] = 255; im.data[o + 1] = 255; im.data[o + 2] = 255; im.data[o + 3] = Math.round(a * 255); }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const ovTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.5, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const shGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, .5); // lies on the snow, its near edge at the origin, reaches +z (south, away from the mirrors)
  const ovGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const shMat = new THREE.MeshBasicMaterial({ map: shTex, color: 0x24387a, transparent: true, opacity: .6, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const ovMat = new THREE.MeshBasicMaterial({ map: ovTex, color: 0x141d3c, transparent: true, opacity: .55, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const casters = []; // { o, h, w, sh, ov } sizes in world units
  const addCaster = (o, h, w) => { const sh = new THREE.Mesh(shGeo, shMat), ov = new THREE.Mesh(ovGeo, ovMat); sh.renderOrder = ov.renderOrder = 3; /* after the pool: a shadow is where the pool light is missing */ sh.frustumCulled = ov.frustumCulled = false; SHADOW.add(sh, ov); casters.push({ o, h, w, sh, ov }); };
  const findCasters = () => {
    const has = o => casters.some(c => c.o === o);
    for (const f of world.folk || []) if (!has(f)) addCaster(f, f.geometry.parameters.height * f.scale.y, f.geometry.parameters.width * .5);
    if (world.grandpa && !has(world.grandpa)) addCaster(world.grandpa, world.grandpa.geometry.parameters.height, world.grandpa.geometry.parameters.width * .5);
    if (world.stall && !has(world.stall)) addCaster(world.stall, .72 * world.stall.scale.x, .9 * world.stall.scale.x * .8);
    for (const f of world.flagsUp || []) if (!has(f)) addCaster(f, 1.3 * f.scale.x, .3 * f.scale.x);
    if (world.snowman && world.fest && !has(world.snowman)) addCaster(world.snowman, .85 * world.fest.scale.x, .5 * world.fest.scale.x);
    if (world.fest && world.norway && !has(world.norway)) addCaster(world.norway, 1.15 * world.fest.scale.x, .35 * world.fest.scale.x);
  };
  const sunAz = new THREE.Vector3(), tmp = new THREE.Vector3(), seen = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const placeShadows = () => { // runs every frame while the pool is on: the mirrors' light comes down the beams, so the shadow points along them, away from the north wall
    findCasters(); const M1 = world.mirrors?.[1], top = M1 ? M1.pos : new THREE.Vector3(0, 45, -77.6);
    for (const c of casters) {
      const vis = seen(c.o); c.sh.visible = c.ov.visible = vis; if (!vis) continue;
      c.o.getWorldPosition(tmp); const inP = poolMask(tmp.x * UNIT, tmp.z * UNIT), gy = H(tmp.x, tmp.z);
      sunAz.set(tmp.x - top.x, 0, tmp.z - top.z); const dist = sunAz.length(); sunAz.normalize(); const elev = Math.atan2(top.y - gy, dist), len = c.h * Math.min(4.2, Math.max(3.2, 1 / Math.tan(Math.max(.2, elev))));
      c.sh.position.set(tmp.x, gy + .016, tmp.z); c.sh.rotation.y = Math.atan2(sunAz.x, sunAz.z); c.sh.scale.set(c.w * 2.2, 1, len);
      c.sh.visible = litK > 0 && inP > .05; c.sh.scale.x *= .35 + .65 * inP; // a shadow only where the beams' light falls
      c.ov.position.set(tmp.x, gy + .017, tmp.z); c.ov.scale.set(Math.max(c.w * 2.6, .12), 1, Math.max(c.w * 2.1, .1));
    }
    shMat.opacity = .75 * litK; ovMat.opacity = .75; // L6: the contact ovals stay on whenever the square shows people, the long shadows only in the mirrors' light
  };
  world.tick.push(() => { SHADOW.visible = A.on; if (A.on) placeShadows(); });
  // shade (parts 1-3): a little darker and cooler than the Atlas picture, like the game's shaded valley; lit: warm and bright
  // (LIT was 1.25, 1.12, .9 for the whole picture; now the warm light is where the beams land, h.warm, and the rest stays nearer daylight)
  const SHADE = new THREE.Color(.8, .85, .95), LIT = new THREE.Color(1.12, 1.05, .95);
  // audit 2026-11-19 ("the lit town does not look lit"): the panorama gets warm sunlight round the pool (h.warm: the snow and the house fronts behind it),
  // and the townsfolk standing in the pool are lit warm
  const WARM = new THREE.Color(0xffb85a), PEOPLE = new THREE.Color(0xffc27a), WHITE = new THREE.Color(0xffffff);
  A.lit = k => { A.wantLit = k; litK = k; h.recolor(SHADE.clone().lerp(LIT, k)); pool.visible = A.on && k > 0; poolMat.uniforms.uK.value = k;
    h.warm?.(A.on ? k : 0, pool.position);
    for (const f of world.folk || []) { const inPool = A.on ? k * poolMask(f.position.x * UNIT, f.position.z * UNIT) : 0;
      f.material.emissive.copy(WHITE).lerp(PEOPLE, inPool); f.material.emissiveIntensity = .25 + .55 * inPool; } };
  return A;
}

// The baked square (2026-11-19, tools/atlas-bake.mjs): the splat drawn once offline from each square place's camera point into the 6 faces
// of a cube, with alpha (only the town; the game's live valley, sky, sun and mirrors show behind it). Here: 6 planes round the camera.
// Same handle shape as loadSplat() (root, inner, state, ready, tint, recolor, dispose); state 'pano' once the first place is loaded.
// Depth (how the plaza's own 3D things sit over the picture):
//   1. the game's ground under the square is drawn first (renderOrder -2000), so the baked snow floor covers it; the see-through plaza disc
//      is hidden while the panorama shows;
//   2. a depth-only copy of the planes (no colour, alpha test .5, depth always written) gives the whole town one depth, D world units
//      (45 m) from the camera: anything farther (mountains, the valley, the sky dome) is hidden behind the houses, anything nearer
//      (kids, table, flags, snowman, markers, the ending's light pool and beams) is drawn over them;
//   3. the colour planes come first among the see-through things, blended, depth "less or equal": they fill the town where (2) wrote,
//      blend their soft edges over the sky, and stay under every plaza thing already drawn nearer.
//   Known limit: a plaza thing nearer than D that stands behind a house corner shows in front of it (none at the five square places).
// The planes follow the camera, so a flight toward a door looks like a turn plus the existing fade, without parallax.
// The shade / warm tint (A.lit) multiplies the colour planes, relative to the tint the picture was baked with.
const PANO = { square: 'square', squareLitOld: 'square', squareBoom: 'squareBoom', square3: 'square3', squareLit: 'squareLit' };
function buildPano(world, scene, onSquare, A) {
  const D = 4.5, root = new THREE.Group(), inner = new THREE.Group(); root.add(inner);
  const h = { root, inner, state: 'loading', tint: new THREE.Color(1, 1, 1), mesh: null };
  const sets = {}, group = new THREE.Group(); group.userData.pano = group.userData.noPick = true; group.visible = false; scene.add(group);
  const mul = s => new THREE.Color().copy(h.tint).multiply(new THREE.Color(1 / s.meta.tint[0], 1 / s.meta.tint[1], 1 / s.meta.tint[2]));
  h.recolor = c => { h.tint.copy(c); for (const s of Object.values(sets)) if (s.mats) for (const m of s.mats) m.color.copy(mul(s)); };
  // warm sunlight round a point (the ending's light pool, A.lit): the picture is brightened and warmed in the directions near that point
  // as seen from the camera, wider than high, so the lit snow and the house fronts just behind it glow. k 0 = no change.
  const WU = { uWarm: { value: 0 }, uPool: { value: new THREE.Vector3() }, uWarmCol: { value: new THREE.Vector3(1.6, 1.15, .6) } };
  h.warm = (k, at) => { WU.uWarm.value = k; WU.uPool.value.copy(at); };
  const warmUp = sh => {
    Object.assign(sh.uniforms, WU);
    sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vWP;\nuniform float uWarm;\nuniform vec3 uPool;\nuniform vec3 uWarmCol;\n' + sh.fragmentShader.replace('#include <map_fragment>', [
      '#include <map_fragment>',
      'if (uWarm > 0.0) {',
      '  vec3 d = normalize(vWP - cameraPosition), q = normalize(uPool - cameraPosition);',
      '  float da = acos(clamp(dot(normalize(d.xz), normalize(q.xz)), -1.0, 1.0)), de = asin(clamp(d.y, -1.0, 1.0)) - asin(clamp(q.y, -1.0, 1.0));',
      '  float m = exp(-da * da / 0.20 - de * de / (de > 0.0 ? 0.05 : 0.12));',
      // a warm sunlit grade, not only brighter: white snow turns cream, red and yellow fronts glow (a plain multiply only clipped to white)
      '  vec3 sun = diffuseColor.rgb * uWarmCol + vec3(0.05, 0.025, 0.0);',
      '  diffuseColor.rgb = mix(diffuseColor.rgb, sun, clamp(uWarm * m, 0.0, 1.0));',
      '}',
    ].join('\n'));
  };
  h.dispose = () => { for (const s of Object.values(sets)) s.tex?.forEach(t => t.dispose()); scene.remove(group); };
  const load = key => sets[key] ||= (async () => {
    const s = { key }, base = `atlas/pano/${key}/`;
    s.meta = await (await fetch(base + 'meta.json')).json();
    const L = new THREE.TextureLoader(); s.g = new THREE.Group(); s.g.visible = false; s.mats = []; s.tex = [];
    await Promise.all(Object.entries(s.meta.faces).map(async ([f, q]) => {
      const tex = await L.loadAsync(base + f + '.webp'); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; s.tex.push(tex);
      const quat = new THREE.Quaternion(...q), geo = new THREE.PlaneGeometry(2 * D, 2 * D);
      const depth = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, alphaTest: .5, colorWrite: false, depthFunc: THREE.AlwaysDepth, fog: false }));
      const color = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, depthFunc: THREE.LessEqualDepth, toneMapped: false, fog: false }));
      color.material.onBeforeCompile = warmUp; color.material.customProgramCacheKey = () => 'panoWarm';
      s.mats.push(color.material);
      for (const m of [depth, color]) { m.position.set(0, 0, -D).applyQuaternion(quat); m.quaternion.copy(quat); m.renderOrder = -1000; m.frustumCulled = false; m.userData.noPick = true; m.raycast = () => {}; s.g.add(m); }
    }));
    for (const m of s.mats) m.color.copy(mul(s));
    s.g.userData.pano = true; group.add(s.g); sets[key] = s; return s;
  })();
  // the game's ground under the square (see 1. above), found once by rays straight down on the plaza
  let ground = null; const groundOn = on => {
    if (!ground) { ground = []; const rc = new THREE.Raycaster(), seen = new Set();
      for (const [x, z] of [[0, .5], [-.5, 1], [.4, -.5], [0, -1.5], [.8, .8]]) { rc.set(new THREE.Vector3(x, 50, z), new THREE.Vector3(0, -1, 0)); scene.traverse(o => { if (!o.isMesh || seen.has(o) || o.userData.pano || o.userData.atlasOwn || o.parent?.userData.pano) return; try { if (rc.intersectObject(o, false).length) seen.add(o); } catch {} }); }
      for (const o of seen) if (o.geometry?.type === 'PlaneGeometry' || o.geometry?.type === 'CircleGeometry') ground.push({ o, ro: o.renderOrder, vis: o.visible, see: !!o.material?.transparent }); }
    for (const g of ground) { if (g.see) g.o.visible = on ? false : g.vis; else g.o.renderOrder = on ? -2000 : g.ro; }
  };
  let shown = null, groundState = false;
  world.tick.push(() => {
    const k = A.on ? onSquare() : null, key = k && PANO[k], s = key && sets[key];
    let want = s && !(s instanceof Promise) ? s : null;
    /* R4: a place coming back after its GPU copy was freed (we were in a room) puts its 6 faces up one per frame (each 2048 x 2048 takes about 80 ms; all six in one frame froze the way out of a room for 450 ms); the picture shown before stays until they are up */
    if (want && want !== shown && !want.ready) { const t = want.tex[want.upN || 0]; if (t?.image && world.renderer.initTexture) { world.renderer.initTexture(t); want.upN = (want.upN || 0) + 1; } if ((want.upN || 0) >= want.tex.length) want.ready = true; else want = shown; }
    if (want !== shown) {
      // free the GPU copy of the place left behind (its pictures stay loaded and go up again when it is shown)
      if (shown) { shown.g.visible = false; shown.tex.forEach(t => t.dispose()); shown.ready = false; shown.upN = 0; }
      if (want) want.g.visible = true;
      shown = want; A.panoPlace = want?.key || null;
    }
    if (key && !sets[key]) load(key);
    group.visible = !!want; if (want) group.position.copy(world.camera.position);
    if (!!want !== groundState) { groundState = !!want; groundOn(groundState); }
  });
  // a picture taken from a point that is not a square place (the lantern table's surround, main3d.js benchSurround):
  // one place's set shows round `pos` while fn() renders, then everything is as it was. False when that set is not loaded yet.
  h.load = load;
  h.around = (key, pos, fn) => {
    const s = sets[key]; if (!s || s instanceof Promise) return false;
    const gv = group.visible, gp = group.position.clone();
    if (shown && shown !== s) shown.g.visible = false;
    s.g.visible = true; group.visible = true; group.position.copy(pos); groundOn(true);
    try { fn(); } finally {
      s.g.visible = s === shown; if (shown) shown.g.visible = true; group.visible = gv; group.position.copy(gp); groundOn(groundState);
      // free the GPU copy of a set used only for this picture
      if (s !== shown) { s.tex.forEach(t => t.dispose()); s.ready = false; s.upN = 0; }
    }
    return true;
  };
  // ready when the hub's panorama is in (the others load behind it)
  h.ready = load('square').then(() => { h.state = 'pano'; h.mesh = group; for (const k of ['square3', 'squareBoom', 'squareLit', 'bench']) Promise.resolve(load(k)).catch(e => console.warn('pano', k, e?.message || e)); return true; })
    .catch(e => { console.warn('atlas panorama failed, keeping the code-built look:', e?.message || e); h.state = 'fail'; return false; });
  return h;
}

// a soft round glow, bright in the middle (the light pool on the snow)
function poolTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.45, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
