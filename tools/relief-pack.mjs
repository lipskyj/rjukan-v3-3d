// Reusable: one picture + its MoGe-2 depth -> a "relief pack" any room in the game can load (src/relief.js).
// node tools/relief-pack.mjs <dir with picture.png|jpg, depth.exr, fov.txt or --fov N> <name> [--grid 384]
// Writes public/relief/<name>.jpg (photo), <name>.bin (Uint16 depth in mm on the grid), <name>.json (grid, lens, leveling, floor, eye height, room box).
// The floor is found by RANSAC (normal near vertical) and the pack is levelled so the floor is y = 0 and the camera looks along -Z.
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp';
import * as THREE from 'three'; import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
const [dir, name] = process.argv.slice(2); const arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; };
const GW = +(arg('grid') || 384);
const pic = fs.readdirSync(dir).find(f => /\.(png|jpg|jpeg)$/i.test(f) && !/mask|normal/.test(f));
const meta = await sharp(path.join(dir, pic)).metadata(); const GH = Math.round(GW * meta.height / meta.width);
const fovH = +(arg('fov') || (fs.existsSync(path.join(dir, 'fov.txt')) ? fs.readFileSync(path.join(dir, 'fov.txt'), 'utf8') : 0)); if (!fovH) throw Error('need --fov');
const b = fs.readFileSync(path.join(dir, 'depth.exr')); const L = new EXRLoader(); L.setDataType(THREE.FloatType); const r = L.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
const ch = r.data.length / (r.width * r.height), D = (x, y) => r.data[((r.height - 1 - y) * r.width + x) * ch];
// depth on the grid: median of the source pixels in each cell (keeps edges sharper than a mean)
const dep = new Float32Array(GW * GH), sx = r.width / GW, sy = r.height / GH;
for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) { const a = [];
  for (let y = Math.floor(gy * sy); y < Math.floor((gy + 1) * sy); y++) for (let x = Math.floor(gx * sx); x < Math.floor((gx + 1) * sx); x++) { const v = D(x, y); if (Number.isFinite(v) && v > 0) a.push(v); }
  a.sort((p, q) => p - q); dep[gy * GW + gx] = a.length ? a[a.length >> 1] : 0; }
const fx = GW / 2 / Math.tan(fovH * Math.PI / 360), cx = GW / 2, cy = GH / 2;
const P = (x, y, z) => new THREE.Vector3((x + .5 - cx) / fx * z, -(y + .5 - cy) / fx * z, -z);
// floor: RANSAC over the lower third, normal within 25 deg of up
const pts = []; for (let y = Math.floor(GH * .6); y < GH; y += 2) for (let x = 0; x < GW; x += 2) { const z = dep[y * GW + x]; if (z > 0) pts.push(P(x, y, z)); }
let best = null, bn = 0; for (let it = 0; it < 600; it++) { const [A, B, C] = [0, 1, 2].map(() => pts[Math.floor(Math.random() * pts.length)]);
  const n = new THREE.Vector3().subVectors(B, A).cross(new THREE.Vector3().subVectors(C, A)); if (n.length() < 1e-9) continue; n.normalize(); if (n.y < 0) n.negate(); if (n.y < .9) continue;
  const d = -n.dot(A); let c = 0; for (const p of pts) if (Math.abs(n.dot(p) + d) < .03) c++; if (c > bn) { bn = c; best = { n, d }; } }
const lev = new THREE.Quaternion().setFromUnitVectors(best.n, new THREE.Vector3(0, 1, 0)); const eye = best.d; // camera height above the floor
// room box after levelling (for a sanity print)
const box = new THREE.Box3(); for (let y = 0; y < GH; y += 3) for (let x = 0; x < GW; x += 3) { const z = dep[y * GW + x]; if (z > 0) box.expandByPoint(P(x, y, z).applyQuaternion(lev).add(new THREE.Vector3(0, eye, 0))); }
fs.mkdirSync('public/relief', { recursive: true });
await sharp(path.join(dir, pic)).resize(1536).jpeg({ quality: 86 }).toFile(`public/relief/${name}.jpg`);
const u16 = new Uint16Array(GW * GH); for (let i = 0; i < u16.length; i++) u16[i] = Math.min(65535, Math.round(dep[i] * 1000)); fs.writeFileSync(`public/relief/${name}.bin`, Buffer.from(u16.buffer));
const J = { grid: [GW, GH], fx, cx, cy, lev: lev.toArray(), eye, inliers: bn / pts.length, box: [box.min.toArray(), box.max.toArray()] };
fs.writeFileSync(`public/relief/${name}.json`, JSON.stringify(J)); console.log(JSON.stringify({ name, grid: J.grid, eye: +eye.toFixed(2), inl: +J.inliers.toFixed(2), box: J.box.map(v => v.map(n => +n.toFixed(2))) }));
