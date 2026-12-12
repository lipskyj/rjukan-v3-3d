// Read a linear-depth EXR with three's EXRLoader; print stats; optionally dump float32 raw.
import fs from 'node:fs';
import * as THREE from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
const [file, out] = process.argv.slice(2);
const buf = fs.readFileSync(file);
const L = new EXRLoader(); L.setDataType(THREE.FloatType);
const r = L.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const { width: w, height: h, data } = r; const ch = data.length / (w * h);
const d = new Float32Array(w * h); for (let i = 0; i < w * h; i++) d[i] = data[i * ch];
// EXR rows from loader are bottom-up flipped? report both corners
const fin = [...d].filter(Number.isFinite).sort((a, b) => a - b);
const q = p => fin[Math.floor(p * (fin.length - 1))].toFixed(2);
console.log(JSON.stringify({ w, h, ch, finite: fin.length, min: q(0), p10: q(.1), p50: q(.5), p90: q(.9), max: q(1) }));
const at = (x, y) => d[y * w + x].toFixed(2);
console.log('row0 center', at(w/2|0, 0), 'rowLast center', at(w/2|0, h-1), 'mid', at(w/2|0, h/2|0));
if (out) fs.writeFileSync(out, Buffer.from(d.buffer));
