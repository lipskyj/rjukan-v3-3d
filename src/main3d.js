// Rjukan v3 in 3D: the live game's valley (world.js, untouched copy) is the stage of Nitzan's v3 flow (flow/*.js, the round-2 code).
// The flow still runs its beats, popups, journal and toolbox; where it used to show a picture with hot areas, it now asks W3 for a
// real 3D place (the square, the restaurant, the girl's room, the street, the cellar...) and pins its hot buttons to 3D points.
import * as THREE from 'three';
import gsap from 'gsap';
import { World, H, sunDir, isLit, rayTerrain } from './world.js';
import { rockTex } from './tex3d.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Cam } from './cam.js';
import { buildRooms } from './rooms.js';
import { buildOutdoor, glow } from './outdoor.js';

window.gsap = gsap;
// round 19 (Jonatan 2026-11-22: "טוענים את העמק…" stood over 2 minutes with nothing moving on a computer without graphics acceleration):
// a progress bar with a percent on the start veil. Honest steps only: the files three.js loads (5-75%), the rooms built (80), the valley ready (88),
// the Atlas square in (96), the start (100). It never goes back. The bar's stripes move, so a slow step still looks alive.
const bootBar = document.getElementById('bootBar'), bootPct = document.getElementById('bootPct'); let bootP = 0;
const bootSet = p => { p = Math.max(bootP, Math.min(100, Math.round(p))); if (p === bootP) return; bootP = p; if (bootBar) bootBar.style.width = p + '%'; if (bootPct) bootPct.textContent = p + '%'; W3B.p = p; };
const W3B = window.W3BOOT = { p: 0, t0: performance.now(), log: [] }; const bootStep = (p, what) => { bootSet(p); W3B.log.push([what, Math.round(performance.now() - W3B.t0)]); };
bootSet(3); THREE.DefaultLoadingManager.onProgress = (u, l, t) => bootSet(5 + 70 * l / Math.max(1, t));
// The Atlas square starts now, beside the game's own boot: its file (one download; the bytes go to the splat loader, src/splat.js)
// and its code (Spark, its own chunk). Everything that needs the renderer or the scene still waits for W3.ready (below).
// 2026-11-19 (Jonatan: "atlas rendering very slow"): by default the square is the baked panorama of the splat (src/atlas.js, tools/atlas-bake.mjs):
// no splat file, no Spark. ?atlas=splat keeps the live splat for comparison.
const ATLAS_SPLAT = /[?&]atlas=splat/.test(location.search);
let atlasBytes = ATLAS_SPLAT ? fetch('atlas/square.spz').then(r => { if (!r.ok) throw new Error('atlas/square.spz ' + r.status); return r.arrayBuffer(); }).then(b => new Uint8Array(b)) : null;
atlasBytes?.catch(() => {});
const atlasCode = Promise.all([ATLAS_SPLAT ? import('./splat.js') : null, import('./atlas.js')]);
atlasCode.catch(() => {});
const canvas = document.getElementById('gl');
const low = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900;
const world = new World(canvas, { low });
const cam = new Cam(world, canvas);
const D2R = Math.PI / 180;

// ---------- the v3 morning: 1 December, 10:00, the sun behind the south ridge, the moon in the east ----------
export const doy = (m, d) => Math.round([0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334][m - 1] + d);
function morning() {
  world.ad.exp = .82; world.setSun(doy(12, 1), 10.2); world.setMoon(228, 34); /* ENE along the valley: the lowest moon that clears the north wall from the square and the red house is 24ײ²ֲ° here */
  world.setLamp(false); world.fest.visible = false; world.prism.visible = false; world.rainbow.material.opacity = 0; world.bank.visible = false; world.goalRing.visible = false;
  world.sign.visible = false; world.catEyes && (world.catEyes.visible = false); world.candleWin.visible = false; world.candleGlow.visible = false; world.lamp.visible = true;
  world.showMirrors(false);
  // the Atlas square back in the shade
  window.W3?.atlas?.lit(0);
}

// the moon as a real ball lit by the sun (the lesson: only the half that faces the sun is bright)
{
  const md = world.moonDisc, sun = new THREE.Vector3();
  const m = new THREE.ShaderMaterial({ fog: false, uniforms: { sun: { value: sun } },
    vertexShader: `varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(mat3(modelMatrix) * normal); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform vec3 sun; varying vec3 vN; varying vec3 vP;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){ vec3 q = normalize(vP); float maria = smoothstep(.45, .7, n3(q * 2.3 + 4.)) * .35 + smoothstep(.55, .8, n3(q * 5.1)) * .15;
        float crater = smoothstep(.62, .7, n3(q * 13.)) * .12; float alb = .92 - maria - crater + n3(q * 40.) * .06;
        float lit = smoothstep(-.04, .12, dot(normalize(vN), sun));
        vec3 c = vec3(.96, .94, .88) * alb * (lit * 1.25 + .035);
        gl_FragColor = vec4(c, 1.); }` });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(36, 48, 32), m); md.parent.add(ball); md.visible = false; world.moonBall = ball;
  world.tick.push(() => { sun.copy(world.sunV); });
  // the moon's glow sprite: only as bright as the lit part
  const glow = md.parent.children.find(c => c.isSprite); if (glow) { glow.material.opacity = .3; glow.scale.setScalar(150); }
}

// ---------- scenes: the valley, or a room (rooms are built in metres in their own scene) ----------
const outdoor = buildOutdoor(world, THREE);
const rooms = buildRooms(world, THREE);
const worldScene = world.scene, near0 = world.camera.near, far0 = world.camera.far;let cur = 'world';
function use(name) {
  if (name === cur) return; cur = name;
  const r = name === 'world' ? null : rooms[name];
  world.scene = r ? r.scene : worldScene;
  world.camera.near = r ? .02 : near0; world.camera.far = r ? 60 : far0; world.camera.updateProjectionMatrix();
  world.renderer.toneMappingExposure = r ? r.exposure ?? 1 : world.renderer.toneMappingExposure;  if (!r) world.setSun(world.day, world.hour);
  torch = r ? r.torch : null; // each room keeps its own torch light (adding a light at run time recompiles every material)
  world.renderer.shadowMap.autoUpdate = !r; world.renderer.shadowMap.needsUpdate = true;
  roomRatio(name);
}
// the cellar is one photo relief and cheap to draw, so it is rendered sharper (Jonatan 2026-11-19: "rendering quality - not good enough", edges jagged since MSAA went off).
// Other rooms keep the valley's ratio: the restaurant fell to 15-23 fps at 1.25-1.5. Leaving the room puts back the ratio the valley had.
// With MSAA back on (audit 2026-11-19) the cellar at the valley's ratio looks as clean in a half-size picture (raw/r13/edges-*-cellar.jpg)
// and holds 61 fps where 1.5 fell to 37-46, so no room is rendered sharper now; the switch stays for a room that needs it.
const SHARP = {}; let valleyPx = 0;
function roomRatio(name) { const rd = world.renderer, want = SHARP[name];
  if (want) { if (!valleyPx) valleyPx = rd.getPixelRatio(); rd.setPixelRatio(Math.min(2, Math.max(devicePixelRatio || 1, want))); world.resize(); }
  else if (valleyPx) { rd.setPixelRatio(valleyPx); valleyPx = 0; world.resize(); } }
// part 3's lantern table stands on the Atlas plaza (audit 2026-11-19): the bench scene keeps the table, candle and lanterns, and its
// background is the valley scene rendered all round from the table's place (SPOTS.benchEye), with the panorama baked for that point
// (public/atlas/pano/bench). Made each time the table is entered, under the fade; the part-3 kids on the plaza are left out of it.
let benchCube = null;
const benchCam = () => { if (!benchCube) { const rt = new THREE.WebGLCubeRenderTarget(1024); rt.texture.colorSpace = THREE.SRGBColorSpace; benchCube = new THREE.CubeCamera(.005, 4000, rt); } return benchCube; };
function benchSurround() {
  const A = W3.atlas, B = rooms.bench; if (!A?.on || !A.handle.around || !B?.surround) return;
  const eye = A.at('benchEye'), hid = [];
  for (const o of [...Object.values(outdoor.kids || {}), W3._hov]) if (o?.visible) { o.visible = false; hid.push(o); }
  benchCam();
  benchCube.position.copy(eye);
  const r = world.renderer, sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = true;
  let ok = false;
  try { ok = A.handle.around('bench', eye, () => benchCube.update(r, worldScene)); } finally { r.shadowMap.autoUpdate = sh; r.shadowMap.needsUpdate = true; for (const o of hid) o.visible = true; } /* round 20: the cube render used up the bench's one shadow refresh: its shadow maps were never made, and every shadowed thing (the table, the candle) failed to draw (GL: sampler/texture mismatch) until a lantern was placed. Jonatan: NO TABLE */
  if (ok) B.surround(benchCube.renderTarget.texture, .8);
  // its picture is not loaded yet: made as soon as it is, if the table is still on screen
  else Promise.resolve(A.handle.load('bench')).then(() => { if (cur === 'bench') benchSurround(); }, () => {});
}
{ const e = rooms.bench?.enter; if (rooms.bench) rooms.bench.enter = () => { e?.(); benchSurround(); }; }

// ---------- the torch: a real spot light from the hand, aimed where the pointer is ----------
let torch = null;
let torchOn = false, torchDist = 0, lastPick = 0; const mouse = new THREE.Vector2(0, -.2), rc = new THREE.Raycaster();
function aimRay(nx, ny) { rc.setFromCamera(new THREE.Vector2(nx, ny), world.camera); return rc.ray; }
world.tick.push((dt, t) => {
  for (const r of Object.values(rooms)) if (r?.torch && r.torch !== torch) r.torch.intensity = 0;
  if (!torch) return; if (!torchOn) { torch.intensity = 0; return; }
  const c = world.camera, ray = aimRay(mouse.x, mouse.y), right = new THREE.Vector3(1, 0, 0).applyQuaternion(c.quaternion), down = new THREE.Vector3(0, -1, 0).applyQuaternion(c.quaternion);
  const unit = cur === 'world' ? .1 : 1; // 1 world unit = 10 m outside
  torch.position.copy(c.position).addScaledVector(right, .22 * unit).addScaledVector(down, .25 * unit);
  torch.target.position.copy(ray.origin).addScaledVector(ray.direction, (torchDist || 4) * unit); // the beam crosses the pointer ray where it meets the room
  torch.intensity = (cur === 'world' ? .9 : 9) * (1 + Math.sin(t * 31) * .015);
});

// ---------- projection: a 3D point → % of an element's box (the flow's stage) ----------
const v = new THREE.Vector3();
function project(p, el) {
  v.copy(p).project(world.camera); const c = canvas.getBoundingClientRect(), r = el.getBoundingClientRect();
  const x = c.left + (v.x * .5 + .5) * c.width, y = c.top + (-v.y * .5 + .5) * c.height;
  return { x: (x - r.left) / r.width * 100, y: (y - r.top) / r.height * 100, behind: v.z > 1 || v.z < -1 };
}
// screen radius (px) of a sphere of radius rad at p
function pxRadius(p, rad) { const d = world.camera.position.distanceTo(p); const f = canvas.clientHeight / (2 * Math.tan(world.camera.fov * D2R / 2)); return rad / Math.max(.001, d) * f; }
// a ray from a pointer in stage % → the first thing hit in the current scene
function pick(xPct, yPct, el, objs) {
  const r = el.getBoundingClientRect(), c = canvas.getBoundingClientRect(), cx = r.left + r.width * xPct / 100, cy = r.top + r.height * yPct / 100;
  const ray = aimRay((cx - c.left) / c.width * 2 - 1, -(cy - c.top) / c.height * 2 + 1);
  rc.ray.copy(ray); const hit = rc.intersectObjects(objs || world.scene.children, true).find(h => h.object.visible && !h.object.isSprite && !h.object.userData.noPick);
  return hit || null;
}

// ---------- places: where the camera stands, in which scene ----------
const fade = document.createElement('div'); fade.className = 'fade3d'; document.body.append(fade);
// no fade time (reduced motion, or 0): set it at once; awaiting a zero-length gsap tween never resolved here, so a room stayed black (audit 2026-11-18)
async function black(on, dur = .45) { const d = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : dur; if (!d) { gsap.killTweensOf(fade); fade.style.opacity = on ? 1 : 0; return; } await gsap.to(fade, { opacity: on ? 1 : 0, duration: d }); }
const PLACES = {
  // the square: standing at its south-west, looking north-east over the cafײ³ֲ© to the north wall (sunlit tops) and the moon in the east
  square: { scene: 'world', look: [0, 5.6, Math.PI - .06, .33, 64], lim: { yaw: [Math.PI - 1.4, Math.PI + 1.3], pitch: [-.15, .6] } }, // turned a little left (2026-11-18): the red house's marker sat on the screen's edge
  squareBoom: { scene: 'world', look: [0, 7.1, Math.PI - .5, .1, 58], lim: { yaw: [Math.PI - 1.5, Math.PI + 1.3], pitch: [-.15, .6] } },
  street: { scene: 'world', look: [...outdoor.streetCam, 56], lim: { yaw: [outdoor.streetCam[2] - .8, outdoor.streetCam[2] + .8], pitch: [-.3, .4] } },
  restaurant: { scene: 'restaurant', eye: [0, 1.55, 2.65], yaw: Math.PI, pitch: -.1, fov: 66, lim: { yaw: [Math.PI - 1.15, Math.PI + 1.15], pitch: [-.55, .45] } },
  corner: { scene: 'restaurant', eye: [-3.45, 1.0, -.3], yaw: Math.PI + 1.02, pitch: -.36, fov: 50, lim: { yaw: [Math.PI + .5, Math.PI + 1.55], pitch: [-.7, .2] } },
  cellar: { scene: 'cellar', eye: [-.1, 1.03, 2.15], yaw: Math.PI + .05, pitch: -.03, fov: 46, lim: { yaw: [Math.PI + .05 - .08, Math.PI + .05 + .08], pitch: [-.03 - .06, -.03 + .06] } },
  // the valley cut open across (north wall on the left, the south ridge on the right), seen from the west
  // part 4 (rebuilt 2026-11-19, Jonatan): stand on the south slope, opposite the sunny north slope, the square below and the three mirrors
  mirrors4: { scene: 'world', look: [6, 52, Math.PI + .08, -.12, 58], y: 16, lim: { yaw: [Math.PI - .9, Math.PI + .9], pitch: [-.4, .35] } },
  valleySide: { scene: 'world', steady: true, look: [285, 20, -Math.PI / 2, .1, 56], /* round 19: pulled back toward the south, so the south mountain's top and the sky above it show (was [245, -6, …, .05, 34]) */ lim: { yaw: [-Math.PI / 2 - .05, -Math.PI / 2 + .05], pitch: [0, .1] }, y: 30 }, // from the east: the south (sun) on the left, as in Nitzan's pictures
  square3: { scene: 'world', look: [0, 3.05, Math.PI, .08, 50], lim: { yaw: [Math.PI - 1.2, Math.PI + 1.2], pitch: [-.2, .7] } },
  bench: { scene: 'bench', eye: [0, 1.2, 2.05], yaw: Math.PI, pitch: -.3, fov: 50, lim: { yaw: [Math.PI - .9, Math.PI + .9], pitch: [-.7, .4] } },
  squareLit: { scene: 'world', look: [-3.2, 15, Math.PI + .22, -.22, 52], y: 8, lim: { yaw: [Math.PI - .6, Math.PI + .6], pitch: [-.3, .5] } }, // the end: from above the town, the three beams on the square
  squareLitOld: { scene: 'world', look: [0, 5.6, Math.PI - .08, .3, 62], lim: { yaw: [Math.PI - 1.4, Math.PI + 1.3], pitch: [-.15, .7] } },
  room: { scene: 'room', eye: [.85, 1.5, 1.85], yaw: Math.PI + .12, pitch: -.3, fov: 66, lim: { yaw: [Math.PI - 1.1, Math.PI + 1.2], pitch: [-.8, .45] } },
};
let place = null;
// ---- Jonatan 2026-11-16: "click an element and zoom in to that element". Every place is entered by a smooth camera zoom into the thing you clicked,
// and left by zooming back out. A room is entered by zooming into its window or door in the valley, then the room itself pushes in.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const aimYP = (from, to) => { const d = to.clone().sub(from).normalize(); return [Math.atan2(d.x, d.z), Math.asin(d.y)]; };
const door = (target, from, fov) => { const [yaw, pitch] = aimYP(from, target); return { pos: from, yaw, pitch, fov, target }; };
const DOORS = {
  restaurant: door(V(4.12, H(4.3, -7.6) + .36, -7.55), V(4.12, H(4.3, -7.6) + .4, -7.05), 30), // the cafײ³ֲ© window with the candle
  room: door(V(-8.45, H(-8.5, -4.7) + .74, -4.55), V(-7.55, H(-8.5, -4.7) + .66, -4.55), 42), // the red house's upstairs windows
  cellar: door(outdoor.hatch, V(7.85, H(8, -4) + .34, -3.92), 38),                              // the grocery's cellar hatch
  bench: door(V(0, H(0, 1) + .05, 1.0), V(0, H(0, 2) + .3, 2.1), 40),                            // the festival table on the square
};
// fly the camera along an arc to a pose (position, yaw, pitch, fov)
function fly(to, yaw, pitch, fov, dur, lift = 0) {
  return new Promise(res => {
    const c = world.camera; cam.stop(); cam.ylim = null;
    const end = () => { cam.mode = 'look'; cam.pos.copy(to); cam.yaw = yaw; cam.pitch = pitch; cam.fov = fov; res(); };
    if (!dur) { end(); return; }
    const from = c.position.clone(), q0 = c.quaternion.clone(), f0 = c.fov;
    const dir = V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    const q1 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(to, to.clone().add(dir), V(0, 1, 0)));
    const mid = from.clone().lerp(to, .5); mid.y = Math.max(from.y, to.y) + lift;
    const curve = new THREE.QuadraticBezierCurve3(from, mid, to), o = { t: 0 }; cam.mode = 'free';
    cam.tws = [gsap.to(o, { t: 1, duration: dur, ease: 'power2.inOut', onUpdate: () => { c.position.copy(curve.getPoint(o.t)); c.quaternion.copy(q0).slerp(q1, o.t); cam.fov = c.fov = f0 + (fov - f0) * o.t; c.updateProjectionMatrix(); }, onComplete: end })];
  });
}
// the valley cut's face: rock layers that wrap left-right, cracks and stains, light near the surface and dark deep down (v 0 = 40 m below sea level, 1 = the ridge tops)
function cutTex() {
  const W = 1024, Hc = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = Hc; const x = cv.getContext('2d'); let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const gr = x.createLinearGradient(0, 0, 0, Hc); gr.addColorStop(0, '#a08a70'); gr.addColorStop(.35, '#7d6a58'); gr.addColorStop(1, '#3a3029'); x.fillStyle = gr; x.fillRect(0, 0, W, Hc);
  for (let i = 0; i < 46; i++) { const y0 = i * 11.5 + rnd() * 6, a = 2 + rnd() * 5, k = 1 + Math.floor(rnd() * 3), ph = rnd() * 6.28; x.strokeStyle = i % 3 ? `rgba(0,0,0,${.08 + rnd() * .12})` : `rgba(255,236,210,${.07 + rnd() * .08})`; x.lineWidth = 1.5 + rnd() * 5; x.beginPath(); for (let px = 0; px <= W; px += 16) { const py = y0 + a * Math.sin(px / W * 6.283 * k + ph); px ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
  for (let i = 0; i < 700; i++) { const px = rnd() * W, py = rnd() * Hc, r = 3 + rnd() * 16; x.fillStyle = rnd() < .5 ? `rgba(0,0,0,${.03 + rnd() * .05})` : `rgba(255,240,220,${.02 + rnd() * .04})`; for (const ox of [-W, 0, W]) { x.beginPath(); x.ellipse(px + ox, py, r * 3, r * .45, 0, 0, 7); x.fill(); } }
  x.strokeStyle = 'rgba(20,14,10,.45)'; for (let i = 0; i < 34; i++) { let px = 20 + rnd() * (W - 40), py = rnd() * Hc; x.lineWidth = .8 + rnd() * 1.6; x.beginPath(); x.moveTo(px, py); for (let s = 0; s < 6; s++) { px += (rnd() - .5) * 14; py += 6 + rnd() * 12; x.lineTo(px, py); } x.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const posOf = P => { const [x, z] = P.look; return V(x, P.y ?? H(x, z) + .17, z); };
// flights run one after another: one asked for while another is still running starts when that one has landed.
// (2026-11-19: at the end of part 2 the flight into the cellar was still running when part 3 asked for the square; the older flight ended last and put the cellar back on screen, and part 3 never started.)
// With no flight running, a new one starts at once, exactly as before.
// Look fix L7 + R3 (2026-12-08, "entering a building jolts"; "the warm-up must not delay the first screen"): the first draw of a room (its shaders, textures, shadow maps)
// froze the game 1.4 s in the middle of the move. Each room is now warmed AFTER the first screen is up (startIdleWarm, below), one stage per idle slot: shaders (compileAsync, not
// blocking), textures one per frame, then one draw of the room that the valley's own draw covers in the same task. It never runs during a camera move. A room entered before it was
// warmed is warmed first, in a hurry, under a short fade (goMove).
const warmed = {}, warmDone = {}, hurry = {};
function warmRoom(name) {
  const rm = rooms[name]; if (!rm?.scene) return Promise.resolve();
  const calm = () => new Promise(res => { const t = () => (!hurry[name] && (W3._flying || goPend > 0 || document.hidden)) ? setTimeout(t, 300) : res(); t(); });
  const idle = () => hurry[name] ? Promise.resolve() : new Promise(res => window.requestIdleCallback ? requestIdleCallback(() => res(), { timeout: 1200 }) : setTimeout(res, 120));
  const nf = () => new Promise(res => requestAnimationFrame(() => res()));
  return warmed[name] ||= (async () => { const rd = world.renderer, t0 = performance.now();
    await calm(); await idle();
    const tc = performance.now(); try { const pr = rd.compileAsync(rm.scene, world.camera); W3B.log.push(['  sync compile ' + name, Math.round(performance.now() - tc)]); await pr; } catch (e) { console.warn('room compile', name, e); }
    const tex = new Set(); rm.scene.traverse(o => { for (const m of [].concat(o.material || [])) for (const k in m) { const t = m[k]; if (t?.isTexture && t.image && !t.isVideoTexture && !t.isRenderTargetTexture) tex.add(t); } });
    let tm = 0; for (const t of tex) { await calm(); const tt = performance.now(); try { rd.initTexture(t); } catch (e) {} tm = Math.max(tm, performance.now() - tt); await (hurry[name] ? Promise.resolve() : nf()); }
    W3B.log.push(['  max texture ' + name, Math.round(tm)]); await calm(); await idle(); const td = performance.now();
    // the draw, in slices (R3: one whole-room draw took 880 ms for the restaurant): lights stay on, the other top-level objects are shown a few at a time, adaptive to about 30 ms a slice
    try { const kids = rm.scene.children.filter(c => !c.isLight), sc0 = world.scene, trans = kids.map(c => { let t = false; c.traverse(o => { for (const m of [].concat(o.material || [])) if (m.transmission > 0) t = true; }); return t; }); /* a transmissive object makes three draw every opaque object a second time into a render target (other programs): keep it in every slice so those variants are made too */ let i = 0, step = 1;
      while (i < kids.length) { await calm(); const t1 = performance.now(), end = Math.min(kids.length, i + step);
        const was = kids.map(c => c.visible), fc = []; kids.forEach((c, k) => { c.visible = was[k] && ((k >= i && k < end) || trans[k]); if (c.visible) c.traverse(o => { if (o.frustumCulled) { o.frustumCulled = false; fc.push(o); } }); }); /* drawn whatever the camera sees, so its pipelines exist before the camera turns to it */ rd.render(rm.scene, world.camera); kids.forEach((c, k) => { c.visible = was[k]; }); fc.forEach(o => { o.frustumCulled = true; });
        if (world.composer && world.ad.ao > 0) world.composer.render(); else rd.render(sc0, world.camera);
        const d = performance.now() - t1; if (d > 60) W3B.log.push(['  slow slice ' + name, Math.round(d), end - i]); step = d > 35 ? Math.max(1, step >> 1) : Math.min(2, step + 1); i = end; if (!hurry[name]) await nf(); } } catch (e) { console.warn('room warm draw', name, e); }
    W3B.log.push(['  draw ' + name, Math.round(performance.now() - td)]); warmDone[name] = true; W3B.log.push(['warmRoom ' + name, Math.round(performance.now() - t0), tex.size]); })();
}
let idleWarmOn = false;
function startIdleWarm() { if (idleWarmOn) return; idleWarmOn = true;
  (async () => { await new Promise(r => setTimeout(r, 1200));
    try { const t0 = performance.now(); const pw = world.renderer.compileAsync(worldScene, world.camera); W3B.log.push(['  sync compile world', Math.round(performance.now() - t0)]); await pw; W3B.log.push(['warmWorld', Math.round(performance.now() - t0)]); } catch (e) {} /* the valley's own programs: one met first when the camera turns toward it froze a frame */
    for (const n of ['restaurant', 'room', 'cellar', 'bench']) { await warmRoom(n); await new Promise(r => setTimeout(r, 500)); } })(); }
let goQ = Promise.resolve(), goPend = 0;
async function go(id, o) { if (!PLACES[id]) throw new Error('no place ' + id); const idle = !goPend; goPend++; const run = () => goNow(id, o).finally(() => { goPend--; }); const p = idle ? run() : goQ.then(run); goQ = p.catch(() => {}); return p; }
async function goNow(id, { dur = 1.7 } = {}) {
  const P = PLACES[id]; if (!P) throw new Error('no place ' + id);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches; if (RM) dur = 0;
  const from = cur, change = P.scene !== cur, first = !place; place = id; outdoor.show(id === 'street');
  cam.ylim = null; cam.locked = cam.steady = false; W3._flying = true; if (W3._cutOn && id !== 'valleySide') W3.cutApply(false); // the whole valley during any flight
  try { await goMove(id, P, dur, RM, from, change, first); } finally { W3._flying = false; }
  cam.locked = cam.steady = !!P.steady; // Jonatan 2026-11-17: the side view stays still (dragging and zooming showed the inside of the cut)
  if (id === 'valleySide' && W3._cutWant && !W3._cutOn) { if (!RM && !first) await black(true, .18); W3.cutApply(true); if (!RM && !first) await black(false, .25); } // arrived: the valley opens
}
async function goMove(id, P, dur, RM, from, change, first) {
  if (first) { if (change) use(P.scene); rooms[P.scene]?.enter?.(); }
  if (!first && change && from === 'world' && P.scene !== 'world' && !warmDone[P.scene]) { const RM0 = matchMedia('(prefers-reduced-motion: reduce)').matches; hurry[P.scene] = true; await black(true, RM0 ? 0 : .18); await warmRoom(P.scene); await black(false, RM0 ? 0 : .18); } // R3: a room entered before it was warmed is warmed first (short fade); nothing may freeze once the camera has started
  // 1) leaving a room: dissolve to the valley at its window, ready to zoom back out
  if (!first && change && from !== 'world') { const D = DOORS[from]; await black(true, RM ? 0 : .22); use(P.scene === 'world' ? 'world' : P.scene); if (P.scene !== 'world') rooms[P.scene]?.enter?.();
    if (D && P.scene === 'world') { cam.stop(); cam.mode = 'look'; cam.pos.copy(D.pos); cam.yaw = D.yaw; cam.pitch = D.pitch; cam.fov = D.fov; world.camera.fov = D.fov; world.camera.updateProjectionMatrix(); }
    await black(false, RM ? 0 : .3); }
  // 2) in the valley: zoom (fly) to the place, or into the window/door of the room we are going to
  if (P.scene === 'world') { const [, , yaw, pitch, fov] = P.look, to = posOf(P); const d = world.camera.position.distanceTo(to);
    await fly(to, yaw, pitch, fov, first ? 0 : dur * Math.min(1.6, .8 + d / 60), Math.min(40, d * .18)); }
  else if (!first && from === 'world' && change) { const D = DOORS[P.scene];
    if (D) { const c0 = world.camera.position.clone(), d = c0.distanceTo(D.pos);
      // L7: on a baked square the town is a picture drawn round the camera without parallax, so travelling through the toy model to the door (it showed the far model, and the door
      // stood where the picture shows another house) is wrong. Turn toward the clicked building as the picture shows it from here and close in on it by zoom, then the fade takes us through.
      if (W3.atlas?.on && D.target && c0.distanceTo(D.target) > 8) { const [yy, pp] = aimYP(c0, D.target); await fly(c0, yy, pp, Math.min(D.fov, 20), dur * .85, 0); }
      else await fly(D.pos, D.yaw, D.pitch, D.fov, dur * Math.min(1.5, .8 + d / 40), Math.min(3, d * .1)); }
    await black(true, RM ? 0 : .22); use(P.scene); rooms[P.scene]?.enter?.(); }
  // 3) in a room: arrive by pushing in from a step back (after a zoom), or move to another spot in the same room
  if (P.scene !== 'world') { const to = V(...P.eye), dir = V(Math.sin(P.yaw) * Math.cos(P.pitch), Math.sin(P.pitch), Math.cos(P.yaw) * Math.cos(P.pitch));
    // no animation (reduced motion, or dur 0): jump there and lift the black (audit 2026-11-18: the room stayed black)
    if (first || !dur) { cam.stop(); cam.mode = 'look'; cam.pos.copy(to); cam.yaw = P.yaw; cam.pitch = P.pitch; cam.fov = P.fov; await black(false, 0); }
    else if (change) { cam.stop(); cam.mode = 'look'; cam.pos.copy(to).addScaledVector(dir, -1.1); cam.yaw = P.yaw; cam.pitch = P.pitch; cam.fov = P.fov + 14; world.camera.fov = cam.fov; world.camera.updateProjectionMatrix();
      black(false, .35); await Promise.all([gsap.to(cam.pos, { x: to.x, y: to.y, z: to.z, duration: 1.1, ease: 'power2.out' }).then(), gsap.to(cam, { fov: P.fov, duration: 1.1, ease: 'power2.out' }).then()]); }
    else { cam.stop(); const dy = Math.atan2(Math.sin(P.yaw - cam.yaw), Math.cos(P.yaw - cam.yaw)); cam.fov = P.fov;
      await Promise.all([gsap.to(cam.pos, { x: to.x, y: to.y, z: to.z, duration: dur, ease: 'power2.inOut' }).then(), gsap.to(cam, { yaw: cam.yaw + dy, pitch: P.pitch, duration: dur, ease: 'power2.inOut' }).then()]); } }
  cam.ylim = P.lim;
}
// walk to a door in the valley first (a few steps toward it), then step inside
async function walkTo(x, z, yaw, pitch = .05, dur = 1.8) { if (cur !== 'world') return; cam.ylim = null; if (cam.mode !== 'look') { cam.mode = 'look'; } await cam.look(x, z, yaw, pitch, { dur, fov: 52 }); }

// move in close to one thing in the room we are in (the plankton jar): the camera glides to `dist` metres from it and can barely turn; W3.go(place) steps back
async function closeTo(p, { dist = .6, fov = 40, dur = .9, lift = .05, turn = .1 } = {}) {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, d = cam.pos.clone().sub(p); d.y = 0; d.normalize();
  const to = p.clone().addScaledVector(d, dist); to.y = p.y + lift; const [yaw, pitch] = aimYP(to, p);
  cam.stop(); cam.mode = 'look'; cam.ylim = null; W3._flying = true;
  const dy = Math.atan2(Math.sin(yaw - cam.yaw), Math.cos(yaw - cam.yaw)), T = RM ? 0 : dur;
  if (!T) { cam.pos.copy(to); cam.yaw += dy; cam.pitch = pitch; cam.fov = fov; }
  else await Promise.all([new Promise(r => gsap.to(cam.pos, { x: to.x, y: to.y, z: to.z, duration: T, ease: 'power2.inOut', onComplete: r })), new Promise(r => gsap.to(cam, { yaw: cam.yaw + dy, pitch, fov, duration: T, ease: 'power2.inOut', onComplete: r }))]);
  W3._flying = false; cam.ylim = { yaw: [yaw - turn, yaw + turn], pitch: [pitch - turn, pitch + turn] };
}

// ---------- the API the flow calls ----------
const W3 = window.W3 = {
  THREE, gsap, world, cam, rooms, outdoor, H, project, pxRadius, pick, go, walkTo, closeTo, black, use,
  get scene() { return cur; }, get place() { return place; },
  tool(k, on) { if (k === 'torch') torchOn = on; },
  pointer(nx, ny) { mouse.set(nx, ny); // -1..1 on the canvas
    if (torchOn && cur !== 'world' && performance.now() - lastPick > 60) { lastPick = performance.now(); rc.setFromCamera(mouse, world.camera); const h = rc.intersectObjects(world.scene.children, true).find(h => h.object.isMesh && h.object.visible && !h.object.userData.noPick); torchDist = h ? h.distance : 4; } },
  pointerFrom(e) { const c = canvas.getBoundingClientRect(); W3.pointer((e.clientX - c.left) / c.width * 2 - 1, -(e.clientY - c.top) / c.height * 2 + 1); },
  torchHits(p, coneDeg = 9) { // is the torch beam on this point (and not blocked)? → 0..1
    if (!torchOn) return 0; const c = world.camera, ray = aimRay(mouse.x, mouse.y), to = p.clone().sub(c.position), d = to.length(); to.normalize();
    const a = Math.acos(Math.min(1, to.dot(ray.direction))) / D2R; return a < coneDeg ? 1 - a / coneDeg : 0; },
  get torchOn() { return torchOn; },
  // the first sunlit stretch of the north wall seen from `from` (the golden tops the binoculars show): walk up the slope north-north-east until the sun reaches it
  sunlitTop(from) { for (let z = -30; z > -160; z -= 1) { const x = from.x + (from.z - z) * .35, p = new THREE.Vector3(x, H(x, z) + .3, z); if (isLit(p, world.sunV, 2)) return p.add(new THREE.Vector3(0, 6, -6)); } return new THREE.Vector3(-6, H(-6, -90) + 4, -90); },
  // ---- part 2: the valley cut across at x = CUTX; a solid cut face (rock with a snow line) fills the slice ----
  CUTX: 2,
  // the cut is wanted by the scene (enter/leave) but only shown while the camera stands in the side view: never during a flight to or from it
  // (Jonatan 2026-11-17: the sliced town showed on the way to the next stop)
  valleyCut(on) { W3._cutWant = on; if (!on || (place === 'valleySide' && !W3._flying)) W3.cutApply(on); },
  cutApply(on) { const CUTX = W3.CUTX; W3._cutOn = on;
    if (!W3._cap) { const sh = new THREE.Shape(), z0 = -170, z1 = 215; sh.moveTo(z0, -40); for (let z = z0; z <= z1; z += 1.5) sh.lineTo(z, H(CUTX, z)); sh.lineTo(z1, -40); sh.lineTo(z0, -40);
      // round 8 (audit 2026-11-18: the cut read as a flat grey slab): a rock face painted big enough to read from the side view, layers of rock, cracks, darker deep down
      const g = new THREE.ShapeGeometry(sh); const t = cutTex(); t.repeat.set(1 / 96, 1 / 140); t.offset.set(0, 40 / 140);
      const cap = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .38, roughness: 1, side: THREE.DoubleSide, fog: false })); cap.rotation.y = -Math.PI / 2; cap.position.x = CUTX - .03; /* just inside the kept side: ON the clipping plane it flickered into stripes when the camera moved (Jonatan 2026-11-17) */ cap.userData.noPick = false;
      // a white snow line along the top of the cut
      const pts = []; for (let z = z0; z <= z1; z += 1.5) pts.push(new THREE.Vector3(CUTX + .05, H(CUTX, z) + .15, z));
      const snow = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, .45, 6), new THREE.MeshStandardMaterial({ color: 0xf2f6fb, roughness: .9 }));
      W3._cap = new THREE.Group(); W3._cap.add(cap, snow); worldScene.add(W3._cap); }
    W3._cap.visible = on; world.renderer.clippingPlanes = on ? [new THREE.Plane(new THREE.Vector3(-1, 0, 0), CUTX)] : [];
    world.sunSprite.visible = !on && world.sunA.el > -.03; world.moon.visible = !on; if (on) W3.skyNoSun(); else world.skyU.sunDir.value.copy(world.sunV);
    W3.mtnLabels(on); },
  // the two mountains named on the cut (Jonatan 2026-11-17: "write the name of the mountain, north/south"); words from Nitzan's question in part 4
  mtnLabels(on) {
    if (!W3._mtn) { W3._mtn = [['ההר הצפוני', 'צפון', -95], ['ההר הדרומי', 'דרום', 95]].map(([t, s, z]) => { const d = document.createElement('div'); d.className = 'mtnLab'; d.hidden = true; d.innerHTML = `${t}<small>${s}</small>`; document.body.append(d);
        return { d, p: new THREE.Vector3(W3.CUTX, H(W3.CUTX, z) - 14, z) }; }); // on the cut rock face, below the slope: the sun picture moves through the sky above it
      world.tick.push(() => { if (!W3._cutOn) return; const r = canvas.getBoundingClientRect(); for (const m of W3._mtn) { const v = m.p.clone().project(world.camera); m.d.style.left = (r.left + (v.x + 1) / 2 * r.width) + 'px'; m.d.style.top = (r.top + (1 - v.y) / 2 * r.height) + 'px'; } }); }
    for (const m of W3._mtn) m.d.hidden = !on; },
  skyNoSun() { world.skyU.sunDir.value.set(0, -1, 0); }, // in the side view the dragged sun picture is the only sun: the sky's own glow pointed below the horizon (it drew a second sun)
  square: new THREE.Vector3(0, H(0, 0) + .1, 0),
  // a point on the screen (stage %) → the sun's direction seen from the square (the cut plane is the sky's plane)
  sunFromScreen(xPct, yPct, el) { const r = el.getBoundingClientRect(), c = canvas.getBoundingClientRect(); const ray = aimRay((r.left + r.width * xPct / 100 - c.left) / c.width * 2 - 1, -((r.top + r.height * yPct / 100 - c.top) / c.height * 2 - 1));
    const t = (W3.CUTX - ray.origin.x) / ray.direction.x, q = ray.origin.clone().addScaledVector(ray.direction, t); return q.sub(W3.square).normalize(); },
  // a point on the screen (stage %) → the 3D point on the plane x = X (just in front of the cut face)
  planePoint(xPct, yPct, el, X = W3.CUTX + .4) { const r = el.getBoundingClientRect(), c = canvas.getBoundingClientRect(); const ray = aimRay((r.left + r.width * xPct / 100 - c.left) / c.width * 2 - 1, -((r.top + r.height * yPct / 100 - c.top) / c.height * 2 - 1)); return ray.origin.clone().addScaledVector(ray.direction, (X - ray.origin.x) / ray.direction.x); },
  setSunDir(d) { world.setSunAngles({ el: Math.asin(d.y), az: Math.atan2(-d.x, d.z) }); world.sunSprite.visible = false; if (W3._cutOn) W3.skyNoSun(); },
  squareLit(d) { return isLit(W3.square.clone().add(new THREE.Vector3(0, .3, 0)), d, 1); },
  blockAt(d) { return rayTerrain(W3.square.clone().add(new THREE.Vector3(0, .3, 0)).addScaledVector(d, 2), d, 900); },
  // the end: the town lit by the three mirrors on the north wall at noon, the festival on the square (the live game's own finale)
  festival() { world.setSun(doy(12, 2), 12.5); world.showMirrors(true); world.hemi.intensity = 1; world.fest.visible = true; world.alive?.(4);
    // the Atlas square lit where the mirrors' light lands
    W3.atlas?.fitLife(); W3.atlas?.lit(1);
    for (const [i, M] of world.mirrors.entries()) { M.on = true; world.aimAt(M, new THREE.Vector3((i - 1) * .9, 0, (i - 1) * .5)); world.updateMirror(M); M.spot.intensity = Math.min(M.spot.intensity, 1.6); M.decal.material.opacity = Math.min(M.decal.material.opacity, .1); } }, // three soft pools of sun, not one white blot
  // hovering a thing lights it softly in the 3D scene itself (no frame around it)
  hover(p, r = .3) { const g = W3._hov ||= (() => { const s = glow(THREE, 0xffe2a0, 1, 0); s.renderOrder = 9; s.material.depthTest = false; return s; })();
    if (!p) { gsap.to(g.material, { opacity: 0, duration: .25 }); return; } if (g.parent !== world.scene) world.scene.add(g); g.position.copy(p); g.scale.setScalar(r * 3.2); gsap.to(g.material, { opacity: .55, duration: .25 }); },
  morning, ready: null, frame: [], reshadow() { world.renderer.shadowMap.needsUpdate = true; },
  shake() { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const o = { k: 1 }, y0 = cam.yaw, p0 = cam.pitch; gsap.to(o, { k: 0, duration: 1.1, ease: 'power2.out', onUpdate: () => { cam.yaw = y0 + Math.sin(performance.now() / 23) * .025 * o.k; cam.pitch = p0 + Math.sin(performance.now() / 17) * .02 * o.k; } }); },
  // the binoculars: out of the window at `from` (world units) we look at the moon, then down at the sunlit mountain tops; a label for each
  async binoculars(from, texts, closeLabel) {
    const back = { scene: cur, mode: cam.mode, pos: cam.pos.clone(), yaw: cam.yaw, pitch: cam.pitch, fov: cam.fov, lim: cam.ylim, place };
    await black(true, .3); use('world'); cam.stop(); cam.ylim = null; cam.mode = 'look'; cam.pos.copy(from);
    const moonP = world.moon.position.clone(), peaks = W3.sunlitTop(from);
    const aim = p => { const d = p.clone().sub(from).normalize(); return { yaw: Math.atan2(d.x, d.z), pitch: Math.asin(d.y) }; };
    const a0 = aim(moonP), a1 = aim(peaks); cam.yaw = a0.yaw; cam.pitch = a0.pitch; cam.fov = 22; world.camera.fov = 22; world.camera.updateProjectionMatrix();
    const mask = document.createElement('div'); mask.className = 'binocMask'; document.body.append(mask);
    const RMq = matchMedia('(prefers-reduced-motion: reduce)').matches;
    await black(false, .3); cam.fov = 7.5; await new Promise(r => setTimeout(r, RMq ? 50 : 1300));
    const tag = (t, x, y) => { const e = document.createElement('div'); e.className = 'b3tag'; e.textContent = t; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.append(e); gsap.to(e, { opacity: 1, y: -6, duration: RMq ? 0 : .5 }); return e; };
    const t1 = tag(texts[0], innerWidth * .5, innerHeight * .5 + Math.min(innerWidth, innerHeight) * .2);
    await new Promise(r => setTimeout(r, RMq ? 50 : 2600));
    await Promise.all([gsap.to(cam, { yaw: a1.yaw, pitch: a1.pitch + .02, fov: 9, duration: RMq ? 0 : 2.4, ease: 'power2.inOut' }).then()]);
    gsap.to(t1, { opacity: 0, duration: .3 });
    const t2 = tag(texts[1], innerWidth * .5, innerHeight * .5 + Math.min(innerWidth, innerHeight) * .2);
    const x = document.createElement('button'); x.className = 'btn primary b3x'; x.textContent = closeLabel; document.body.append(x); x.style.opacity = 0; gsap.to(x, { opacity: 1, delay: RMq ? 0 : 1.2, duration: .4 });
    await new Promise(r => x.onclick = r);
    await black(true, .3); mask.remove(); t1.remove(); t2.remove(); x.remove();
    use(back.scene); cam.mode = back.mode; cam.pos.copy(back.pos); cam.yaw = back.yaw; cam.pitch = back.pitch; cam.fov = back.fov; cam.ylim = back.lim; place = back.place;
    await black(false, .3);
  },
};
world.tick.push((dt, t) => { for (const f of W3.frame) f(dt, t); });
morning();
// the rooms' window views and the first frame are ready → start the flow
// things placed on the cut valley (part 4's mirrors and pipes) sit in front of the cut, so they are drawn in a second pass without the cut's clipping
const overlay = new THREE.Scene(); { overlay.add(new THREE.HemisphereLight(0xbfd4f4, 0x50463c, 1.2)); const d = new THREE.DirectionalLight(0xfff0d8, 2.4); overlay.add(d, d.target); overlay.userData.sun = d; }
W3.overlay = overlay;
// a small still of the 3D view for the journal: render one frame and copy it in the same task (the canvas keeps no drawing buffer)
W3.snap = (w = 480) => { const c = world.renderer.domElement; world.frame(); const o = document.createElement('canvas'); o.width = w; o.height = Math.round(w * c.height / c.width); o.getContext('2d').drawImage(c, 0, 0, o.width, o.height); return o; };
world.afterRender = () => { if (!overlay.children.some(o => o.userData.placed) || world.scene !== worldScene) return; const r = world.renderer, cp = r.clippingPlanes; overlay.userData.sun.position.copy(world.sunV).multiplyScalar(50);
  r.clippingPlanes = []; r.autoClear = false; r.render(overlay, world.camera); r.autoClear = true; r.clippingPlanes = cp; };
W3.ready = (async () => {
  await rooms.ready; // models loaded
  // soft reflections in the rooms, so metal (copper pipes, the generator, the brass) is not black
  { const pm = new THREE.PMREMGenerator(world.renderer), env = pm.fromScene(new RoomEnvironment(), .04).texture; for (const r of Object.values(rooms)) if (r?.scene) { r.scene.environment = env; r.scene.environmentIntensity = r.envI ?? .35; } overlay.environment = env; }
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  for (const r of Object.values(rooms)) r.snapshot?.(world, worldScene);
})();
// warm up every shader the game will need later (the finale's mirrors, festival and townsfolk; the rooms), so nothing freezes mid-game.
// It runs behind the opening film (which covers the screen), not before the game starts.
W3.warm = W3.ready.then(async () => { await new Promise(r => setTimeout(r, 300));
  try { const hid = []; worldScene.traverse(o => { if (!o.visible) { hid.push(o); o.visible = true; } }); world.showMirrors(true); world.fest.visible = true; world.alive?.(4);
    await world.renderer.compileAsync(worldScene, world.camera);
    for (const o of hid) o.visible = false; world.alive?.(0); morning();
    for (const r of Object.values(rooms)) if (r?.scene) await world.renderer.compileAsync(r.scene, world.camera); } catch (e) { console.warn('warm-up', e); world.alive?.(0); morning(); } });

// ---------- the Atlas square (src/atlas.js): a real-looking square (Gaussian splat) in place of the code-built one ----------
// Its file and code start downloading at boot (top of this file); it is built once the rooms are in. Until it is drawn, or if it fails,
// the code square and its places stay as they were. When it is ready: the code square inside its radius is hidden, and the square's
// places, doors and hot spots move onto the Atlas houses. If the camera is on the square right then, it changes under a short fade.
const SQUARES = new Set(['square', 'squareBoom', 'square3', 'squareLit', 'squareLitOld']);
// The splat code (Spark, ~2.7 MB) is its own chunk, fetched at boot too. The one SparkRenderer lives in the valley scene (rooms have no splats).
// The start veil (.boot, lifted by the body class ready3d) stays up until the Atlas square is in (apply() done), or it failed,
// or 20 s have passed since the 3D was ready. After the cap the game starts on the code square and the late swap below still runs.
let veilGone = false, atlasDone; const atlasGate = new Promise(r => atlasDone = r);
W3.ready.then(() => setTimeout(atlasDone, 20000));
W3.ready.then(async () => {
  let S, AT; try { [S, AT] = await atlasCode; } catch (e) { console.warn('splat code not loaded, keeping the code square', e); atlasDone(); return; }
  // the live splat (?atlas=splat only): no WebGL2 -> the code square stays
  if (S) {
    if (!S.initSplats(world.renderer, { onResize: () => world.resize() })) { atlasDone(); return; }
    S.splatScene(worldScene); world.tick.push(dt => S.splatTick(dt, cur === 'world'));
  }
  // the panorama follows the camera on the square places only (cur === 'world' and a square place)
  const A = W3.atlas = AT.buildAtlas(world, H, worldScene, { bytes: atlasBytes, splat: S, onSquare: () => cur === 'world' && SQUARES.has(place) ? place : null }), at = k => A.at(k), O = outdoor;
  A.quality = S ? S.splatQuality : () => ({ pano: A.panoPlace });
  atlasBytes = null;
  world.tick.push(() => { if (A.on && !A.handle.root.visible) A.handle.root.visible = true; });
  A.apply = () => {
    if (A.on) return; A.on = true;
    A.hideCode([world.fest, world.life, world.goalRing, ...Object.values(O.kids || {}), ...(O.flick || []), W3._hov, W3.overlay]);
    A.handle.root.visible = true;
    // where the camera stands on the Atlas square ([x, z] in world units, yaw, pitch, fov); the ending keeps its view from above the town
    Object.assign(PLACES.square, { look: [-.05, 1.75, Math.PI - .12, .3, 64] });
    Object.assign(PLACES.squareBoom, { look: [-.15, 1.55, Math.PI - .55, .12, 58] });
    Object.assign(PLACES.square3, { look: [0, 1.75, Math.PI, .06, 50] });
    Object.assign(PLACES.squareLitOld, { look: [-.05, 1.75, Math.PI - .12, .3, 62] });
    // the ending from the plaza itself, looking north up the three beams to the mirrors (from above the town the splat showed its
    // never-seen roofs and its cut edge)
    // Level enough that the houses stand upright (audit 2026-11-19: "the square looks tilted behind the quiz"; no roll was left over, it was
    // the 17-degree upward look making the house walls lean in), still high enough for the mirrors on the wall
    Object.assign(PLACES.squareLit, { look: [0, 1.9, Math.PI, .15, 64], y: undefined });
    // the doors the camera flies into (a room is entered from its window or door on the Atlas houses)
    DOORS.restaurant = door(at('cafeWin'), at('cafeFrom'), 30);
    DOORS.room = door(at('redWin'), at('redFrom'), 42);
    DOORS.cellar = door(at('hatch'), at('grocFrom'), 38);
    DOORS.bench = door(at('table'), at('tableFrom'), 40);
    // the hot spots of part 1 (the flow holds these vectors, so they move with them)
    O.cafe.copy(at('cafe')); O.cafeDoor.copy(at('cafeWin')); O.red.copy(at('red')); O.grocery.copy(at('grocery')); O.hatch.copy(at('hatch')); O.streetGap?.copy(at('street'));
    for (const f of O.flick || []) f.position.copy(at('cafeWin'));
    // part 3's kids stand on the Atlas plaza, seven metres in front of the camera
    for (const g of Object.values(O.kids || {})) { const x = g.position.x; g.position.set(x, H(x, .95), .95 + Math.abs(x) * .3); }
    // the ending's festival (flag, snowman, stage light) at the north side of the Atlas plaza, at real size beside the Atlas houses
    world.fest.position.set(-.6, 0, -1.2); world.fest.scale.setScalar(.35);
    A.fitLife(); A.lit(A.wantLit);
  };
  A.ready.then(async ok => {
    if (!ok) { atlasDone(); return; }
    // still behind the start veil: put the Atlas square in at once, no fade, then let the veil lift
    if (!veilGone) { try { A.apply(); } finally { atlasDone(); } return; }
    // a late swap (the square arrived after the veil lifted) waits until no flight runs and the go() queue is empty:
    // apply() moves the square places and the doors, which must never change under a flight
    while (W3._flying || goPend > 0) await new Promise(r => setTimeout(r, 250));
    const onSquare = cur === 'world' && SQUARES.has(place);
    if (!onSquare) { A.apply(); return; }
    // on the square now: swap under a short fade and stand on the same place of the Atlas square
    await black(true, .35); A.apply(); const P = PLACES[place], [, , yaw, pitch, fov] = P.look;
    await fly(posOf(P), yaw, pitch, fov, 0); cam.ylim = P.lim; await black(false, .5);
  });
});
// round 20 (Jonatan 2026-11-22: 'KIDS EXPERIMENT NOT RUNNING', 'NO TABLE, NO INDICATIONS'): the first picture of the table's surround froze the game 3-4 s on arrival at the
// table (much longer on a weak computer), over an empty plaza. Its one-time part (the panorama's shaders for a render target, the ground search, the valley drawn into a cube)
// is done here once, at load (behind the opening film, or under the loading bar); the real picture at the table then takes about 0.6 s, under the fade.
async function benchWarm() { try { const A = W3.atlas; if (!A?.on || !A.handle.around) return; await A.handle.load('bench'); const t = performance.now(), rt = new THREE.WebGLCubeRenderTarget(64); rt.texture.colorSpace = THREE.SRGBColorSpace;
  const c = new THREE.CubeCamera(.005, 4000, rt), R = world.renderer, sh = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = true; try { A.handle.around('bench', A.at('benchEye'), () => c.update(R, worldScene)); } finally { R.shadowMap.autoUpdate = sh; rt.dispose(); }
  W3B.log.push(['benchWarm', Math.round(performance.now() - t)]); } catch (e) { console.warn('bench warm', e); } }
// start the flow: from the beginning at once (the warm-up runs behind the opening film); mid-way (a map jump, a resume) only after the warm-up, under the loading screen
// round 19: from the beginning, the flow itself (its opening film) starts at once and the valley keeps loading behind the film; the flow waits
// for W3.boot before its first 3D step (flow/run.js), and the veil with its progress bar comes back only if the valley is still not ready then
rooms.ready?.then?.(() => bootStep(80, 'rooms')); W3.ready.then(() => bootStep(88, 'valley')); atlasGate.then(() => bootStep(96, 'atlas'));
{ let mid = location.hash.length > 1; try { mid ||= !!sessionStorage.getItem('rjukan-v2-r2-1-jump') || /"at":"(?!p0\.)[a-z]/.test(localStorage.getItem('rjukan-v2-r2-1') || ''); } catch {}
  const add = () => { const s = document.createElement('script'); s.src = 'flow.js'; document.body.append(s); };
  W3.boot = Promise.all([mid ? W3.warm : W3.ready, atlasGate]).then(benchWarm).then(() => { veilGone = true; bootStep(100, 'start'); document.body.classList.add('ready3d'); setTimeout(startIdleWarm, 0); });
  if (mid) W3.boot.then(add); else add(); }

canvas.addEventListener('pointermove', e => { const c = canvas.getBoundingClientRect(); W3.pointer((e.clientX - c.left) / c.width * 2 - 1, -(e.clientY - c.top) / c.height * 2 + 1); W3.onMove?.(e); });
cam.onTap = (x, y) => { const c = canvas.getBoundingClientRect(); return W3.onTap?.({ clientX: x + c.left, clientY: y + c.top }) || true; };
