// Crops the Atlas square (World Labs splat, made in C:\Dev\rjukan-playground, read only) to the plaza and its ring of houses,
// for the game's town square: drops the splat's own far mountains and sky, fades the opacity out over the last metres of the radius.
// Works in the playground's frame (work/world.json: floor y 0, metres, plaza centre at the origin, north -Z); the file keeps the raw
// splat coordinates, and src/atlas.js applies the same frame at run time.
// node tools/atlas-crop.mjs [R=50] [top=15] [fade=8]  ->  public/atlas/square.spz + raw/r10/crop-map.txt
import fs from 'node:fs';
import zlib from 'node:zlib';
import * as THREE from 'three';
const PG = 'C:/Dev/rjukan-playground/work/';
const R = +(process.argv[2] || 50), TOP = +(process.argv[3] || 15), FADE = +(process.argv[4] || 8);
let buf = fs.readFileSync(PG + 'world-clean.spz'); if (buf[0] === 0x1f) buf = zlib.gunzipSync(buf);
const n = buf.readUInt32LE(8), frac = buf[13], sc = 1 / (1 << frac), ver = buf.readUInt32LE(4), sh = buf[12];
if (ver !== 2 || sh !== 0) throw new Error('expected SPZ v2 without SH, got v' + ver + ' sh' + sh);
const Wd = JSON.parse(fs.readFileSync(PG + 'world.json', 'utf8'));
const q = new THREE.Quaternion(...Wd.q), t = new THREE.Vector3(...Wd.t), k = Wd.s, v = new THREE.Vector3();
const oP = 16, oA = oP + n * 9, oC = oA + n, oS = oC + n * 3, oR = oS + n * 3;
const keep = [], alpha = [], pos = [];
// extra artefact boxes from the command line for trying: JUNKBOX="x0,x1,y0,y1,z0,z1;..."
const JUNK = (process.env.JUNKBOX || '').split(';').filter(Boolean).map(s => [...s.split(',').map(Number), 'JUNKBOX ' + s]);
const sst = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
for (let i = 0; i < n; i++) {
  const a0 = buf[oA + i]; if (a0 < 16) continue;
  const p = []; for (let c = 0; c < 3; c++) { const o = oP + (i * 3 + c) * 3; let x = buf[o] | (buf[o + 1] << 8) | (buf[o + 2] << 16); if (x & 0x800000) x -= 0x1000000; p.push(x * sc); }
  v.set(...p).multiplyScalar(k).applyQuaternion(q).add(t);
  const d = Math.hypot(v.x, v.z); if (d > R || v.y > TOP || v.y < -0.8) continue;
  // big soft splats far out are the sky and the far slopes: drop them
  const size = Math.exp(Math.max(buf[oS + i * 3], buf[oS + i * 3 + 1], buf[oS + i * 3 + 2]) / 16 - 10) * k; if (size > 4) continue;
  const a = Math.round(a0 * (1 - sst(R - FADE, R, d))); if (a < 16) continue;
  keep.push(i); alpha.push(a); pos.push(v.x, v.y, v.z);
}
// Atlas artefacts standing on the plaza (2026-11-19, Jonatan's screenshot): boxes in metres of the frame above, [x0, x1, y0, y1, z0, z1, why]
const col = b => .5 + .282095 * ((b / 255 - .5) / .15);
// the tarp's blue: bluer than red by .12 and darker than the shaded snow (snow is about r .55 g .67 b .84, the tarp about .33 .47 .64)
const blueAt = (x, y, z, i) => { const b = col(buf[oC + i * 3 + 2]); return b - col(buf[oC + i * 3]) > .12 && b < .72; };
const ARTEFACTS = [
  // the blue blob (a car or bench under a smeared blue tarp) at the foot of the red house with the porch roof, south-west corner, left of its door
  [-10.6, -8.3, .08, 1.75, 16.3, 18.7, 'blue tarp blob, south-west porch house (x -10.6..-8.3, z 16.3..18.7, up to 1.75 m)'],
  // its back edge where it touches the wall: only the blue splats, the wall stays
  [-11.2, -10.6, .08, 1.75, 16.2, 18.8, 'blue tarp blob, its edge on the wall (blue splats only)', blueAt],
  // its flat smear on the ground under it (blue splats only, the snow stays)
  // (blue, or dark: its shadowed underside left a dark stain; the shaded snow is brighter than .42)
  [-10.8, -8, -.6, .08, 16, 19, 'blue tarp blob, its smear on the ground (blue or dark splats only)', (x, y, z, i) => blueAt(x, y, z, i) || (col(buf[oC + i * 3]) + col(buf[oC + i * 3 + 1]) + col(buf[oC + i * 3 + 2])) / 3 < .42],
  ...JUNK,
];
const cutBy = ARTEFACTS.map(() => 0);
// the plaza floor: FLOOR=1 drops the splat floor (y < FLOOR_Y) on the open plaza, so the game's own snow plaza shows there.
// Open = no splat higher than 0.4 m within the cell; the cut fades in over FEATHER metres from anything standing, so the houses keep their feet.
const FLOOR = !!+(process.env.FLOOR || 0), FLOOR_Y = .2, FEATHER = [1.2, 3.2], CELL = .5;
let dist = null;
if (FLOOR) {
  const NX = Math.ceil(2 * R / CELL), occ = new Uint8Array(NX * NX), ci = (x, z) => Math.floor((x + R) / CELL) + Math.floor((z + R) / CELL) * NX;
  for (let j = 0; j < keep.length; j++) { const y = pos[j * 3 + 1]; if (y > .4 && y < 12 && alpha[j] > 40 && !inArtefact(pos[j * 3], y, pos[j * 3 + 2], keep[j])) occ[ci(pos[j * 3], pos[j * 3 + 2])] = 1; }
  // a lone splat does not make a cell occupied: it needs 2 of its 3x3 neighbours too (drops single floaters from the mask)
  const occ2 = new Uint8Array(NX * NX);
  for (let cz = 1; cz < NX - 1; cz++) for (let cx = 1; cx < NX - 1; cx++) { if (!occ[cx + cz * NX]) continue; let c = 0; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) c += occ[cx + dx + (cz + dz) * NX]; if (c >= 3) occ2[cx + cz * NX] = 1; }
  // distance (m) from each cell to the nearest occupied cell, two-pass chamfer
  dist = new Float32Array(NX * NX).fill(1e9); for (let c = 0; c < NX * NX; c++) if (occ2[c]) dist[c] = 0;
  const D1 = CELL, D2 = CELL * Math.SQRT2;
  for (let cz = 1; cz < NX - 1; cz++) for (let cx = 1; cx < NX - 1; cx++) { const c = cx + cz * NX; dist[c] = Math.min(dist[c], dist[c - 1] + D1, dist[c - NX] + D1, dist[c - NX - 1] + D2, dist[c - NX + 1] + D2); }
  for (let cz = NX - 2; cz > 0; cz--) for (let cx = NX - 2; cx > 0; cx--) { const c = cx + cz * NX; dist[c] = Math.min(dist[c], dist[c + 1] + D1, dist[c + NX] + D1, dist[c + NX + 1] + D2, dist[c + NX - 1] + D2); }
  dist.at = (x, z) => dist[ci(x, z)];
}
function inArtefact(x, y, z, i) { for (const b of ARTEFACTS) if (x >= b[0] && x < b[1] && y >= b[2] && y < b[3] && z >= b[4] && z < b[5] && (!b[7] || b[7](x, y, z, i))) return true; return false; }
let floorCut = 0, floorFaded = 0;
{
  const k2 = [], a2 = [], p2 = [];
  for (let j = 0; j < keep.length; j++) {
    const x = pos[j * 3], y = pos[j * 3 + 1], z = pos[j * 3 + 2], i = keep[j]; let a = alpha[j];
    const hit = ARTEFACTS.findIndex(b => x >= b[0] && x < b[1] && y >= b[2] && y < b[3] && z >= b[4] && z < b[5] && (!b[7] || b[7](x, y, z, i)));
    if (hit >= 0) { cutBy[hit]++; continue; }
    if (FLOOR && y < FLOOR_Y && Math.hypot(x, z) < R - FADE) {
      const f = sst(FEATHER[0], FEATHER[1], dist.at(x, z));
      if (f > .98) { floorCut++; continue; }
      if (f > 0) { a = Math.round(a * (1 - f)); floorFaded++; if (a < 16) { floorCut++; continue; } }
    }
    k2.push(i); a2.push(a); p2.push(x, y, z);
  }
  keep.length = k2.length; alpha.length = a2.length; pos.length = p2.length;
  for (let j = 0; j < k2.length; j++) { keep[j] = k2[j]; alpha[j] = a2[j]; }
  for (let j = 0; j < p2.length; j++) pos[j] = p2[j];
}
ARTEFACTS.forEach((b, j) => console.log('artefact cut', cutBy[j], 'splats:', b[6]));
if (FLOOR) console.log('floor: cut', floorCut, 'faded', floorFaded);
const m = keep.length, out = Buffer.alloc(16 + m * 19);
buf.copy(out, 0, 0, 16); out.writeUInt32LE(m, 8);
const nP = 16, nA = nP + m * 9, nC = nA + m, nS = nC + m * 3, nR = nS + m * 3;
keep.forEach((i, j) => { buf.copy(out, nP + j * 9, oP + i * 9, oP + i * 9 + 9); out[nA + j] = alpha[j]; buf.copy(out, nC + j * 3, oC + i * 3, oC + i * 3 + 3); buf.copy(out, nS + j * 3, oS + i * 3, oS + i * 3 + 3); buf.copy(out, nR + j * 3, oR + i * 3, oR + i * 3 + 3); });
fs.mkdirSync('public/atlas', { recursive: true });
const gz = zlib.gzipSync(out, { level: 9 }); fs.writeFileSync('public/atlas/square.spz', gz);
console.log('kept', m, 'of', n, 'R', R, 'top', TOP, 'fade', FADE, '->', (gz.length / 1048576).toFixed(1), 'MB');
// top view of what is left (1 m cells): # tall (> 3 m), + low, . floor
const G = new Map(); for (const i of keep) { const p = []; for (let c = 0; c < 3; c++) { const o = oP + (i * 3 + c) * 3; let x = buf[o] | (buf[o + 1] << 8) | (buf[o + 2] << 16); if (x & 0x800000) x -= 0x1000000; p.push(x * sc); }
  v.set(...p).multiplyScalar(k).applyQuaternion(q).add(t); const key = Math.floor(v.x) + ',' + Math.floor(v.z); G.set(key, Math.max(G.get(key) || 0, v.y)); }
let s = ''; for (let z = -R; z <= R; z += 2) { let row = ''; for (let x = -R; x <= R; x++) { const y = Math.max(G.get(x + ',' + z) ?? -9, G.get(x + ',' + (z + 1)) ?? -9); row += y > 3 ? '#' : y > 0.4 ? '+' : y > -9 ? '.' : ' '; } s += String(z).padStart(4) + ' ' + row + '\n'; }
fs.mkdirSync('raw/r10', { recursive: true }); fs.writeFileSync('raw/r10/crop-map.txt', s);
