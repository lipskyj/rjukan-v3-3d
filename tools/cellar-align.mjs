// Cellar splat room -> game metres. Reads the Atlas SPZ (rub, same frame as the pose), fits floor / ceiling / back wall,
// levels the floor, turns the back wall to face +z, scales so floor-to-ceiling = 2.4 m (the game cellar HH) and puts the
// picture camera's spot where the game camera stands (x -0.1, back wall at z -2.3). Prints T {q,t,s} + named points in game metres.
// node tools/cellar-align.mjs raw/atlas-cellar/cellar.spz > raw/atlas-cellar/align.json
import fs from 'node:fs'; import zlib from 'node:zlib'; import * as THREE from 'three';
let buf = fs.readFileSync(process.argv[2]); if (buf[0] === 0x1f && buf[1] === 0x8b) buf = zlib.gunzipSync(buf);
const n = buf.readUInt32LE(8), frac = buf[13], sc = 1 / (1 << frac);
const P = i => { const o = 16 + i * 9, r = k => { let v = buf[o + k * 3] | (buf[o + k * 3 + 1] << 8) | (buf[o + k * 3 + 2] << 16); if (v & 0x800000) v -= 0x1000000; return v * sc; }; return [r(0), r(1), r(2)]; };
const A = i => buf[16 + n * 9 + i];
const pts = []; for (let i = 0; i < n; i += 3) if (A(i) > 150) pts.push(P(i));
const ransac = (cand, want, tol) => { let best = null; const rnd = () => cand[Math.floor(Math.random() * cand.length)];
  for (let it = 0; it < 800; it++) { const [a, b, c] = [rnd(), rnd(), rnd()].map(p => new THREE.Vector3(...p)); const nn = b.clone().sub(a).cross(c.clone().sub(a)); if (nn.length() < 1e-6) continue; nn.normalize(); if (nn.dot(want) < 0) nn.negate(); if (nn.dot(want) < .9) continue;
    const d = -nn.dot(a); let k = 0; for (let j = 0; j < cand.length; j += 5) if (Math.abs(nn.x * cand[j][0] + nn.y * cand[j][1] + nn.z * cand[j][2] + d) < tol) k++; if (!best || k > best.k) best = { k, nn, d }; } return best; };
const floor = ransac(pts.filter(p => p[1] < .4 && p[2] < -1 && p[2] > -4 && Math.abs(p[0]) < 1.5), new THREE.Vector3(0, 1, 0), .03);
const ceil = ransac(pts.filter(p => p[1] > 1.8 && p[2] < -1 && p[2] > -4 && Math.abs(p[0]) < 1.5), new THREE.Vector3(0, -1, 0), .05);
const wall = ransac(pts.filter(p => p[2] < -3.6 && p[1] > .5 && p[1] < 1.8 && Math.abs(p[0]) < 1.2), new THREE.Vector3(0, 0, 1), .05);
const N = floor.nn, q = new THREE.Quaternion().setFromUnitVectors(N, new THREE.Vector3(0, 1, 0));
const wn = wall.nn.clone().applyQuaternion(q); wn.y = 0; wn.normalize(); const q2 = new THREE.Quaternion().setFromUnitVectors(wn, new THREE.Vector3(0, 0, 1)); const Q = q2.multiply(q);
const cam = new THREE.Vector3(0, .9503, 0), hFloor = floor.nn.dot(cam) + floor.d, hCeil = ceil.nn.dot(cam) + ceil.d, dWall = wall.nn.dot(cam) + wall.d;
const s = 2.4 / (hFloor + hCeil);
// game frame: camera spot (on the floor) at x -0.1; back wall at z -2.3; floor y 0
const camG = cam.clone().applyQuaternion(Q).multiplyScalar(s); const t = new THREE.Vector3(-.1 - camG.x, hFloor * s - camG.y, (-2.3 + dWall * s) - camG.z);
const G = v => new THREE.Vector3(...v).applyQuaternion(Q).multiplyScalar(s).add(t);
// named points from the pose picture (960x720 grid), unprojected with the pose depth
const f = JSON.parse(fs.readFileSync('raw/atlas-cellar/pose-op.json', 'utf8')).response.frames[0], I = f.camera.intrinsics;
const dd = new Float32Array(fs.readFileSync('raw/atlas-cellar/pose-depth.f32').buffer.slice(0)); const pq = new THREE.Quaternion(...f.camera.extrinsics.quaternion), pp = new THREE.Vector3(...f.camera.extrinsics.position);
const UP = (x, y) => { const z = dd[(I.height - 1 - y) * I.width + x]; return new THREE.Vector3((x + .5 - I.cx) / I.fx * z, -(y + .5 - I.cy) / I.fy * z, -z).applyQuaternion(pq).add(pp).toArray(); };
const named = { window: [200, 207], jars: [40, 340], ice: [488, 534], crates: [819, 492], lamp: [440, 98], valve: [857, 190] };
const out = { n, s: +s.toFixed(4), q: Q.toArray().map(v => +v.toFixed(6)), t: t.toArray().map(v => +v.toFixed(3)), units: { hFloor: +hFloor.toFixed(3), hCeil: +hCeil.toFixed(3), dWall: +dWall.toFixed(3) }, eyeGame: +(hFloor * s).toFixed(2), points: {} };
for (const [k, [x, y]] of Object.entries(named)) out.points[k] = G(UP(x, y)).toArray().map(v => +v.toFixed(2));
console.log(JSON.stringify(out, null, 1));
