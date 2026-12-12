// CC0 textures from Poly Haven: node tools/ph-tex.mjs id ... → public/tex/<id>_{d,n,r}.webp (1k)
import fs from 'node:fs'; import sharp from 'sharp';
fs.mkdirSync('public/tex', { recursive: true });
for (const id of process.argv.slice(2)) {
  try {
    const f = await (await fetch('https://api.polyhaven.com/files/' + id)).json();
    const map = { d: f.Diffuse, n: f.nor_gl, r: f.Rough };
    for (const [k, v] of Object.entries(map)) { const u = v?.['1k']?.jpg?.url; if (!u) continue; const b = Buffer.from(await (await fetch(u)).arrayBuffer());
      await sharp(b).resize(1024, 1024).webp({ quality: k === 'd' ? 82 : 75 }).toFile(`public/tex/${id}_${k}.webp`); }
    console.log(id, 'ok');
  } catch (e) { console.log(id, 'FAILED', e.message); }
}
