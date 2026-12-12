// node tools/clean-glb-specks.mjs in.glb out.glb : image-to-3D sometimes bakes pure red / lime specks into the colour texture.
// They are found by colour, grown by 2 px, and filled in from the pixels around them. Textures are saved as WebP.
import { NodeIO } from 'file:///C:/Dev/polaris-jungle-l05/node_modules/@gltf-transform/core/dist/index.js';
import { ALL_EXTENSIONS } from 'file:///C:/Dev/polaris-jungle-l05/node_modules/@gltf-transform/extensions/dist/index.js';
import sharp from 'sharp';
const [inp, out] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS), doc = await io.read(inp);
for (const mat of doc.getRoot().listMaterials()) { const t = mat.getBaseColorTexture(); if (!t) continue;
  const { data, info } = await sharp(Buffer.from(t.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), W = info.width, H = info.height;
  let bad = new Uint8Array(W * H), n = 0;
  for (let i = 0; i < W * H; i++) { const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
    if ((r > 140 && g < r * .5 && b < r * .5) || (g > 140 && r < g * .8 && b < g * .55)) { bad[i] = 1; n++; } }
  for (let pass = 0; pass < 2; pass++) { const nb = bad.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!bad[i] && (bad[i - 1] || bad[i + 1] || bad[i - W] || bad[i + W])) nb[i] = 1; } bad = nb; }
  let left = bad.reduce((a, v) => a + v, 0), guard = 0;
  while (left > 0 && guard++ < 400) { const done = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!bad[i]) continue; let r = 0, g = 0, b = 0, c = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const j = yy * W + xx; if (bad[j]) continue; r += data[j * 4]; g += data[j * 4 + 1]; b += data[j * 4 + 2]; c++; }
      if (c) done.push([i, r / c, g / c, b / c]); }
    if (!done.length) break; for (const [i, r, g, b] of done) { data[i * 4] = r; data[i * 4 + 1] = g; data[i * 4 + 2] = b; bad[i] = 0; } left -= done.length; }
  const size = Math.min(1024, W);
  t.setImage(await sharp(data, { raw: { width: W, height: H, channels: 4 } }).resize(size, size).webp({ quality: 86 }).toBuffer()).setMimeType('image/webp');
  console.log('colour texture', W, 'x', H, 'specks', n, 'px →', size); }
for (const t of doc.getRoot().listTextures()) if (t.getMimeType() !== 'image/webp') { t.setImage(await sharp(Buffer.from(t.getImage())).resize(1024, 1024, { fit: 'inside' }).webp({ quality: 84 }).toBuffer()).setMimeType('image/webp'); }
await io.write(out, doc); console.log('wrote', out);
