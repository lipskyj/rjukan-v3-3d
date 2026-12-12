// The plankton jar (Jonatan 2026-11-18: "a real 3D object, and we can shake it").
// A specimen jar in a brass carrying frame with a rope handle. The frame is a generated model (image-to-3d: models/gen/jarframe.glb);
// the glass, the sea water and the cork are made here, because image-to-3D cannot do glass.
// The live jar holds tiny cells: each one flashes blue when the water around it moves, and fades when the water rests. The water's surface sloshes.
import * as THREE from 'three';

const K = .15;                       // the frame model is 1.98 units tall: 1 unit = 15 cm
const Y0 = (.99 - .70) * K + .002;   // the glass stands on the frame's wooden base
const R0 = .055, HT = .168, WH = HT * .8;

export function buildJar({ world, glow, pbr, frame, light, live = true }) {
  const J = new THREE.Group(), tilt = new THREE.Group(); J.add(tilt); // `tilt` leans and moves with the hand; J stays where the jar stands
  if (frame) { const f = frame.clone(true); f.scale.setScalar(K); f.position.y = .99 * K;
    f.traverse(n => { if (n.isMesh) { n.material = n.material.clone(); n.material.envMapIntensity = 5; n.castShadow = true; n.userData.noPick = false; } }); tilt.add(f); }
  // glass: an outer and an inner shell read as a thick wall
  const prof = (r, y0) => [[0, y0], [r, y0], [r + .003, y0 + .006], [r + .003, Y0 + HT], [r - .009, Y0 + HT + .02], [r - .015, Y0 + HT + .03], [r - .015, Y0 + HT + .046]].map(([x, y]) => new THREE.Vector2(x, y));
  // dark diffuse (a white one turned milky in the moonlight), strong reflections: the glass shows by what it mirrors
  const gm = new THREE.MeshStandardMaterial({ color: 0x0b1418, roughness: .02, metalness: 0, transparent: true, opacity: .2, envMapIntensity: 16, side: THREE.FrontSide, depthWrite: false }), gmIn = gm.clone(); gmIn.side = THREE.BackSide; gmIn.opacity = .12;
  const g1 = new THREE.Mesh(new THREE.LatheGeometry(prof(R0, Y0), 48), gm), g2 = new THREE.Mesh(new THREE.LatheGeometry(prof(R0 - .004, Y0 + .004), 48), gmIn);
  g1.renderOrder = 3; g2.renderOrder = 2; tilt.add(g1, g2);
  // sea water: dark until the cells light it; the top ring of the mesh moves so the surface sloshes
  const wg = new THREE.CylinderGeometry(R0 - .005, R0 - .005, WH, 40, 1); wg.translate(0, Y0 + .005 + WH / 2, 0);
  const wpos = wg.attributes.position, wbase = wpos.array.slice(), wTop = Y0 + .005 + WH;
  const wm = new THREE.MeshStandardMaterial({ color: 0x061a26, roughness: .08, envMapIntensity: .3, transparent: true, opacity: .9, emissive: 0x1e78ff, emissiveIntensity: 0, depthWrite: false });
  const water = new THREE.Mesh(wg, wm); water.renderOrder = 1; tilt.add(water);
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(R0 - .011, R0 - .017, .042, 24), (() => { const m = pbr('wood_table_worn', 1, 1, { color: 0xa9814f }); m.map = null; return m; })()); cork.position.y = Y0 + HT + .046; cork.castShadow = true; tilt.add(cork);
  J.at = new THREE.Vector3(0, Y0 + HT * .5, 0); // the middle of the jar, for markers and the camera
  const S = { tx: 0, ty: 0, ox: 0, oy: 0, vx: 0, vy: 0, sl: 0, sv: 0, held: 0, lift: 0, e: 0 };
  J.hold = on => { S.held = on ? 1 : 0; if (!on) { S.tx = 0; S.ty = 0; } };
  J.drag = (dx, dy) => { S.tx = THREE.MathUtils.clamp(S.tx + dx, -.075, .075); S.ty = THREE.MathUtils.clamp(S.ty + dy, -.03, .05); };
  if (!live) { J.update = () => {}; return J; }

  // the cells
  const N = 260, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), lit = new Float32Array(N), size = new Float32Array(N), seed = new Float32Array(N), RW = R0 - .009;
  for (let i = 0; i < N; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * RW; pos.set([Math.cos(a) * r, Y0 + .012 + Math.random() * (WH - .016), Math.sin(a) * r], i * 3); size[i] = .003 + Math.random() * .0045; seed[i] = Math.random(); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('aLit', new THREE.BufferAttribute(lit, 1)); pg.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, uniforms: { uPx: { value: 800 } },
    vertexShader: 'attribute float aLit; attribute float aSize; varying float vLit; uniform float uPx; void main(){ vLit = aLit; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = max(1.5, aSize * (0.7 + aLit) * uPx / -mv.z); }',
    fragmentShader: 'varying float vLit; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); vec3 c = mix(vec3(0.12, 0.5, 1.0), vec3(0.75, 0.97, 1.0), a * a); gl_FragColor = vec4(c, a * a * min(1.0, vLit)); }' });
  const cells = new THREE.Points(pg, pm); cells.frustumCulled = false; cells.renderOrder = 2; cells.userData.noPick = true; tilt.add(cells);
  const halo = glow(THREE, 0x3d9bff, .55, 0); halo.position.y = Y0 + WH * .5; tilt.add(halo);
  // the blue light the glowing water throws on the shelf: made with the room (adding a light later would recompile every material)
  J.update = (dt, t, base = 0) => {
    dt = Math.min(dt, .05); const cam = world.camera;
    pm.uniforms.uPx.value = world.renderer.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360));
    // the jar follows the hand on a spring, lifted a little off the shelf while it is held
    const ax = (S.tx - S.ox) * 320 - S.vx * 20, ay = (S.ty - S.oy) * 320 - S.vy * 20;
    S.vx += ax * dt; S.vy += ay * dt; S.ox += S.vx * dt; S.oy += S.vy * dt; S.lift += ((S.held ? .035 : 0) - S.lift) * Math.min(1, dt * 9);
    const lean = THREE.MathUtils.clamp(-S.vx * .55, -.38, .38); tilt.position.set(S.ox, S.oy + S.lift, 0); tilt.rotation.z += (lean - tilt.rotation.z) * Math.min(1, dt * 14);
    // the surface: stays level while the jar leans, and sloshes against the push
    S.sv += (-ax * .02 - S.sl * 70 - S.sv * 4.5) * dt; S.sl = THREE.MathUtils.clamp(S.sl + S.sv * dt, -.45, .45);
    const slope = Math.tan(THREE.MathUtils.clamp(S.sl - tilt.rotation.z, -.5, .5));
    for (let i = 0; i < wpos.count; i++) if (wbase[i * 3 + 1] > wTop - .001) wpos.setY(i, wTop + wbase[i * 3] * slope);
    wpos.needsUpdate = true;
    // the cells: pushed about by the water; a cell flashes when it is jolted, then fades
    const jolt = Math.hypot(ax, ay); let sum = 0;
    for (let i = 0; i < N; i++) { const k = i * 3, sd = seed[i];
      vel[k] += (-ax * .06 + (Math.random() - .5) * jolt * .09) * dt + Math.sin(t * (.6 + sd) + sd * 40) * .0006 * dt;
      vel[k + 1] += (-ay * .06 + (Math.random() - .5) * jolt * .09) * dt + Math.cos(t * (.5 + sd) + sd * 20) * .0005 * dt;
      vel[k + 2] += (Math.random() - .5) * jolt * .09 * dt;
      const dm = Math.exp(-dt * 2.2); vel[k] *= dm; vel[k + 1] *= dm; vel[k + 2] *= dm;
      let x = pos[k] + vel[k] * dt, y = pos[k + 1] + vel[k + 1] * dt, z = pos[k + 2] + vel[k + 2] * dt;
      const r = Math.hypot(x, z); if (r > RW) { x *= RW / r; z *= RW / r; vel[k] *= -.4; vel[k + 2] *= -.4; }
      if (y < Y0 + .01) { y = Y0 + .01; vel[k + 1] *= -.4; } if (y > wTop - .006) { y = wTop - .006; vel[k + 1] *= -.4; }
      pos[k] = x; pos[k + 1] = y; pos[k + 2] = z;
      const want = base * (.25 + .75 * sd) + Math.min(1.4, jolt * .04 * (.3 + sd)); lit[i] = Math.max(want, lit[i] * Math.exp(-dt * (1.1 + sd))); sum += lit[i]; }
    pg.attributes.position.needsUpdate = true; pg.attributes.aLit.needsUpdate = true;
    const e = S.e = Math.min(1, sum / N * 1.3); wm.emissiveIntensity = e * 1.1; halo.material.opacity = e * .55; light.intensity = e * 1.1;
  };
  return J;
}
