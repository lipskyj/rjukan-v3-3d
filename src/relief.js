// A "relief": one photo of a room or a place, lifted into 3D by its MoGe-2 depth (tools/relief-pack.mjs writes public/relief/<name>.*).
// Reusable for any room or place the camera looks at from about one spot (Jonatan 2026-11-18: "we might use this in other rooms or places").
// Plain three.js, no splat library: one textured grid, cut where the depth jumps so objects don't smear into the wall behind them.
//   const R = await loadRelief(base + 'relief/cellar', { scale: 1.09, at: new THREE.Vector3(x, 0, z), yaw: 0, tint: 1 });
//   scene.add(R.mesh); R.pointAt(u, v) -> world point under photo fraction (u, v) (0..1 from the top-left), for hot spots and props.
// The pack is levelled (floor y = 0, camera looks along -Z, camera at height eye). `at` is where the photo's floor-under-camera goes.
import * as THREE from 'three';

export async function loadRelief(url, o = {}) {
  const [J, buf, tex] = await Promise.all([fetch(url + '.json').then(r => r.json()), fetch(url + '.bin').then(r => r.arrayBuffer()),
    new THREE.TextureLoader().loadAsync(url + '.jpg')]);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const [GW, GH] = J.grid, d = new Uint16Array(buf), s = o.scale || 1, lev = new THREE.Quaternion().fromArray(J.lev);
  const root = new THREE.Group(); root.position.copy(o.at || new THREE.Vector3()); root.rotation.y = o.yaw || 0; root.scale.setScalar(s);
  const local = (x, y, z) => new THREE.Vector3((x + .5 - J.cx) / J.fx * z, -(y + .5 - J.cy) / J.fx * z, -z).applyQuaternion(lev).add(new THREE.Vector3(0, J.eye, 0));
  const pos = new Float32Array(GW * GH * 3), uv = new Float32Array(GW * GH * 2), col = new Float32Array(GW * GH * 3);
  const fade = o.fade ?? .07, sm = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t); // edges fade into darkness, so the picture's border reads as shadow, not a frame
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x, z = d[i] / 1000 || 50; const p = local(x, y, z);
    const e = sm(Math.min(x / GW, 1 - x / GW, (o.fadeTop ? y / GH : 1), 1 - y / GH) / fade) * .9 + .1; col.set([e, e, e], i * 3);
    pos.set([p.x, p.y, p.z], i * 3); uv.set([(x + .5) / GW, 1 - (y + .5) / GH], i * 2); }
  const idx = [], jump = o.jump || 1.07; // cut a cell when its corners differ by more than 7 % in depth: an edge between an object and what is behind it
  const ok = (...k) => { let mn = 1e9, mx = 0; for (const i of k) { const v = d[i]; if (!v) return false; mn = Math.min(mn, v); mx = Math.max(mx, v); } return mx / mn < jump; };
  for (let y = 0; y < GH - 1; y++) for (let x = 0; x < GW - 1; x++) { const a = y * GW + x, b = a + 1, c = a + GW, e = c + 1;
    if (ok(a, c, b)) idx.push(a, c, b); if (ok(b, c, e)) idx.push(b, c, e); }
  // o.skirt (2026-11-19, Jonatan "rendering quality - not good enough"): a band around the photo that carries its edge pixels outward (same depth,
  // smeared colour, a soft vignette), so a camera that sees a little past the picture finds more wall and floor instead of a black frame
  let P2 = pos, U2 = uv, C2 = col;
  if (o.skirt) { const loop = []; for (let x = 0; x < GW; x++) loop.push([x, 0]); for (let y = 1; y < GH; y++) loop.push([GW - 1, y]); for (let x = GW - 2; x >= 0; x--) loop.push([x, GH - 1]); for (let y = GH - 2; y > 0; y--) loop.push([0, y]);
    const L = loop.length, base = GW * GH, k = o.skirt, vig = o.skirtShade ?? .45; P2 = new Float32Array((base + L) * 3); U2 = new Float32Array((base + L) * 2); C2 = new Float32Array((base + L) * 3); P2.set(pos); U2.set(uv); C2.set(col);
    loop.forEach(([x, y], j) => { const i = y * GW + x, z = d[i] / 1000 || 50, p = local(J.cx - .5 + (x + .5 - J.cx) * (1 + k), J.cy - .5 + (y + .5 - J.cy) * (1 + k), z);
      P2.set([p.x, p.y, p.z], (base + j) * 3); U2.set([uv[i * 2], uv[i * 2 + 1]], (base + j) * 2); const e = col[i * 3] * vig; C2.set([e, e, e], (base + j) * 3);
      const n = (j + 1) % L, [x2, y2] = loop[n], i2 = y2 * GW + x2; idx.push(i, base + j, i2, i2, base + j, base + n); }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P2, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U2, 2)); g.setAttribute('color', new THREE.BufferAttribute(C2, 3)); g.setIndex(idx);
  const mat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(o.tint ?? 1, o.tint ?? 1, o.tint ?? 1), side: THREE.DoubleSide, fog: false, toneMapped: false, vertexColors: true });
  const mesh = new THREE.Mesh(g, mat); mesh.userData.noPick = true; root.add(mesh);
  const pointAt = (u, v) => { const x = Math.min(GW - 1, Math.floor(u * GW)), y = Math.min(GH - 1, Math.floor(v * GH)); root.updateMatrixWorld(true); return local(x, y, d[y * GW + x] / 1000).applyMatrix4(root.matrixWorld); };
  return { mesh: root, mat, pointAt, eye: J.eye * s, pack: J };
}
