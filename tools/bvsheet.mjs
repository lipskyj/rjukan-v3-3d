// node tools/bvsheet.mjs <dir> <out.jpg> [names,comma] [width] → a contact sheet of view shots, 2 columns
import sharp from 'sharp'; import fs from 'node:fs';
const [dir, out, names, tw] = process.argv.slice(2), W = +(tw || 560), Hh = Math.round(W * 768 / 1366);
const list = (names ? names.split(',') : fs.readdirSync(dir).filter(f => f.endsWith('.png')).map(f => f.slice(0, -4))).filter(n => fs.existsSync(`${dir}/${n}.png`));
const tiles = await Promise.all(list.map(async (n, i) => ({ input: await sharp(`${dir}/${n}.png`).resize(W, Hh).composite([{ input: Buffer.from(`<svg width="${W}" height="22"><rect width="${W}" height="22" fill="rgba(0,0,0,.6)"/><text x="6" y="16" font-size="15" fill="#fff" font-family="Arial">${n}</text></svg>`), top: 0, left: 0 }]).toBuffer(), left: (i % 2) * (W + 4), top: Math.floor(i / 2) * (Hh + 4) })));
await sharp({ create: { width: 2 * W + 4, height: Math.ceil(list.length / 2) * (Hh + 4), channels: 3, background: '#222' } }).composite(tiles).jpeg({ quality: 78 }).toFile(out);
