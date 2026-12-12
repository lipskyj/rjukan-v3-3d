// Part 3: the festival bench on the square at dusk, in METRES, its own scene (the square behind it is a snapshot of the real valley).
// A real candle (a point light) on the bench; an ice lantern (Islykt: a thick-walled ice pot) goes over it:
// clear ice lets most light through and you see the flame; cloudy ice glows softly; the stone shell lets nothing out and you lose the flame.
import * as THREE from 'three';
import { snowTex } from './tex3d.js';
import { H } from './world.js';

export function buildBench(world, { pbr, put, glow, torchLight, TL }) {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x0b1424);
  const S = { scene: sc, exposure: 1.05, envI: .25, s: { on: null } }; S.torch = torchLight(sc);
  // the snowy ground with a trodden path in front of the bench
  const st = snowTex().clone(); st.wrapS = st.wrapT = THREE.RepeatWrapping; st.repeat.set(10, 10); st.needsUpdate = true;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: st, color: 0x9aa6bc, roughness: .95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; sc.add(ground);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 4), new THREE.MeshStandardMaterial({ map: st, color: 0xb4bfd2, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 })); path.rotation.x = -Math.PI / 2; path.position.set(0, .003, 1.4); path.receiveShadow = true; sc.add(path);
  S.pathAt = new THREE.Vector3(0, .01, .55);
  // the square behind: a big curved backdrop with the valley at dusk
  const backM = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.BackSide, fog: false }); S.back = backM;
  const back = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 12, 48, 1, true, Math.PI * .65, Math.PI * .7), backM); back.position.set(0, 4.2, 2); sc.add(back);
  S.snapshot = (w, ws) => { const rt = new THREE.WebGLRenderTarget(1600, 760, { samples: 4 }); const c = new THREE.PerspectiveCamera(48, 1600 / 760, .03, 4000); const from = new THREE.Vector3(0, H(0, 3) + .17, 3); c.position.copy(from); c.lookAt(from.clone().add(new THREE.Vector3(0, .22, -1)));
    const r = w.renderer, prev = r.getRenderTarget(); r.setRenderTarget(rt); r.render(ws, c); r.setRenderTarget(prev); backM.map = rt.texture; backM.needsUpdate = true; };
  // the table on the Atlas plaza (audit 2026-11-19: it stood on bare snow with the old code town far behind). main3d.js benchSurround()
  // renders the valley scene all round from the table's place on the plaza (the baked Atlas houses round it) into a cube: it becomes this
  // scene's background, the curved backdrop goes, and the snow here fades out into the plaza's own snow.
  S.surround = (tex, k = 1) => {
    sc.background = tex; sc.backgroundIntensity = k; back.visible = false; path.visible = false;
    if (ground.material.alphaMap) return;
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), rg = g.createRadialGradient(128, 128, 48, 128, 128, 96);
    rg.addColorStop(0, '#fff'); rg.addColorStop(1, '#000'); g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
    ground.material.alphaMap = new THREE.CanvasTexture(c); ground.material.transparent = true; ground.material.needsUpdate = true;
  };
  sc.add(new THREE.HemisphereLight(0x5f78a8, 0x3a3a44, .55));
  const moon = new THREE.DirectionalLight(0x9fb8e8, .35); moon.position.set(4, 6, -3); sc.add(moon);
  // the candle: wax, a wick, a flame, and its light
  S.candleAt = new THREE.Vector3(0, .5, -.05);
  const flameM = glow(THREE, 0xffb050, .07, 1), halo = glow(THREE, 0xff9a40, .5, .35);
  const cl = new THREE.PointLight(0xffa050, 1.4, 0, 2); cl.castShadow = true; cl.shadow.mapSize.set(512, 512); cl.shadow.bias = -.003; sc.add(cl, flameM, halo);
  const prof = [[0, 0], [.03, 0], [.03, .1], [.031, .112], [.026, .118], [.008, .116], [0, .12]].map(([x, y]) => new THREE.Vector2(x, y));
  const wax = new THREE.Mesh(new THREE.LatheGeometry(prof, 24), new THREE.MeshStandardMaterial({ color: 0xf1e7d2, roughness: .55, emissive: 0xff9a40, emissiveIntensity: .15 })); sc.add(wax); wax.castShadow = true;
  // the three shells: thick-walled ice pots (and one of stone), open at the top
  const shellGeo = (() => { const p = [[0, 0], [.11, 0], [.115, .02], [.12, .2], [.118, .24], [.09, .24], [.088, .03], [0, .03]].map(([x, y]) => new THREE.Vector2(x, y)); return new THREE.LatheGeometry(p, 40); })();
  const iceN = pbr('white_planks_clean', .2, .2).normalMap; // a little surface waviness
  const mats = {
    clear: new THREE.MeshStandardMaterial({ color: 0xdff0ff, roughness: .06, metalness: .05, transparent: true, opacity: .26, depthWrite: false, normalMap: iceN, normalScale: new THREE.Vector2(.4, .4) }),
    cloudy: new THREE.MeshStandardMaterial({ color: 0xeef4fa, roughness: .45, transparent: true, opacity: .93, emissive: 0xffb36a, emissiveIntensity: 0 }),
    stone: pbr('rustic_stone_wall', .6, .6, { color: 0x8e8a84 }),
  };
  S.shells = {}; for (const [id, m] of Object.entries(mats)) { const sh = new THREE.Mesh(shellGeo, m); sh.castShadow = id !== 'clear'; sh.visible = false; sc.add(sh); S.shells[id] = sh; }
  // bubbles frozen in the cloudy ice
  { const g = new THREE.BufferGeometry(), N = 220, a = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const t = Math.random() * 6.28, r = .09 + Math.random() * .028; a.set([Math.cos(t) * r, .03 + Math.random() * .2, Math.sin(t) * r], i * 3); } g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    S.bubbles = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: .006, transparent: true, opacity: .8 })); S.bubbles.visible = false; sc.add(S.bubbles); }
  const LUX = { bare: 32, clear: 26, cloudy: 11, stone: .5 };
  // look fix L4 (2026-12-08, "the lantern test shows no light"): the three results are visible in the scene. The path in front of the table (S.pathAt, where the pupil measures)
  // gets a warm light pool from the candle: wide and bright through clear ice, small and dim through cloudy ice, none under the stone cover, which instead throws a soft shadow
  // (on the snow in front and on the table top behind it) where the pool would be. Strengths follow the lux table above.
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.7)'); r.addColorStop(.7, 'rgba(255,255,255,.22)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const flat = (mat, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = 3; m.visible = false; m.frustumCulled = false; sc.add(m); return m; };
  const poolM = new THREE.MeshBasicMaterial({ map: dot, color: 0xffb35a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const shadM = new THREE.MeshBasicMaterial({ map: dot, color: 0x070d1c, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const pool = flat(poolM, .016), shadGround = flat(shadM, .02), shadTable = flat(shadM, 1);
  pool.position.z = shadGround.position.z = .5; // centred on the measured path
  let poolBase = 0, tableTop = 1;
  const POOL = { bare: [1.6, .8], clear: [1.45, .72], cloudy: [.95, .3] }; // [radius in m, additive strength]
  const lightPools = id => { const P = id === 'stone' ? null : POOL[id || 'bare'], show = !!id || S.bare !== false;
    pool.visible = !!P && show; if (P) { pool.scale.set(P[0] * 2, P[0] * 1.5, 1); poolBase = P[1]; }
    const sd = id === 'stone'; shadGround.visible = shadTable.visible = sd; shadM.opacity = sd ? .55 : 0;
    if (sd) { shadGround.scale.set(2.3, 1.7, 1); shadTable.position.y = tableTop + .004; shadTable.position.z = .02; shadTable.scale.set(.75, .5, 1); } };
  S.put = id => { S.s.on = id; for (const [k, sh] of Object.entries(S.shells)) sh.visible = k === id; S.bubbles.visible = id === 'cloudy';
    const show = !!id || S.bare !== false; wax.visible = show; const k = show ? (LUX[id || 'bare']) / 32 : 0; cl.intensity = 1.4 * k; flameM.visible = show && (!id || id === 'clear'); halo.material.opacity = id === 'stone' ? 0 : .35 * k; mats.cloudy.emissiveIntensity = id === 'cloudy' ? .9 : 0; lightPools(id); window.W3?.reshadow(); };
  S.lift = () => S.put(null);
  world.tick.push((dt, t) => { const open = !S.s.on && S.bare !== false, w = open ? 1 - Math.max(0, Math.sin(t * 1.7) * Math.sin(t * 4.3)) * .6 : 1; /* round 19: the bare candle flickers in the wind; under a cover it burns steady */ flameM.position.x = halo.position.x = open ? Math.sin(t * 6.1) * .008 * (2 - w) : 0; const f = (.86 + Math.sin(t * 12) * .06 + Math.sin(t * 27) * .05) * w; cl.intensity = (S.s.on ? 1.4 * LUX[S.s.on] / 32 : S.bare === false ? 0 : 1.4) * f; flameM.scale.set(.05 * f, .085 * f, 1); poolM.opacity = poolBase * (.9 + .1 * f); if (S.s.on === 'cloudy') mats.cloudy.emissiveIntensity = .9 * f; });
  S.luxAt = p => p.distanceTo(S.pathAt) < .9 && (S.s.on || S.bare !== false) ? LUX[S.s.on || 'bare'] : .4; // bare = false: no candle on its own (part 3 picks a kid's lantern)
  const jobs = [(async () => {
    const b = await put(sc, 'painted_wooden_table', 0, 0, -.1, 0, { size: 1.3 }); const top = b.userData.size.y;
    tableTop = top; S.candleAt.y = top + .06; wax.position.set(0, top, -.1); cl.position.set(0, top + .14, -.1); flameM.position.set(0, top + .155, -.1); halo.position.copy(flameM.position);
    for (const sh of Object.values(S.shells)) sh.position.set(0, top + .001, -.1); S.bubbles.position.set(0, top, -.1);
    S.candleAt.set(0, top + .1, -.1);
    // festival bunting and two more lanterns waiting on the snow (decor)
  })()];
  S.ready = Promise.all(jobs);
  S.enter = () => S.put(S.s.on);
  return S;
}
