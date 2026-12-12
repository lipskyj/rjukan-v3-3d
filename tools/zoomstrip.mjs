// node tools/zoomstrip.mjs <hotId> [backs] → raw/shots/zoom-<hotId>.jpg: a strip of frames while the camera zooms in (and out after pressing back)
import { chromium } from 'playwright';
import sharp from 'sharp';
const id = process.argv[2] || 'restaurant', backs = +(process.argv[3] || 1), URL0 = process.env.URL0 || 'http://127.0.0.1:5287/';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { try { localStorage.clear(); } catch {} });
await p.goto(URL0 + '?muted#s=p1.explore'); await p.waitForFunction(() => document.body.classList.contains('ready3d'), null, { timeout: 60000 }); await p.waitForTimeout(4000);
await p.locator('#mGo').click().catch(() => {}); await p.waitForTimeout(2500);
const frames = [], snap = async () => frames.push(await p.screenshot({ type: 'jpeg', quality: 60 }));
await p.locator(`.hot[data-id="${id}"]`).click(); for (let i = 0; i < 7; i++) { await p.waitForTimeout(450); await snap(); }
for (let k = 0; k < backs; k++) { await p.locator('#backBtn').click(); } for (let i = 0; i < 5; i++) { await p.waitForTimeout(450); await snap(); }
const tiles = await Promise.all(frames.map(f => sharp(f).resize(455, 256).toBuffer())), cols = 3, rows = Math.ceil(tiles.length / cols);
await sharp({ create: { width: 455 * cols, height: 256 * rows, channels: 3, background: '#000' } }).composite(tiles.map((t, i) => ({ input: t, left: (i % cols) * 455, top: Math.floor(i / cols) * 256 }))).jpeg({ quality: 70 }).toFile(`raw/shots/zoom-${id}.jpg`);
console.log(id, frames.length, 'frames', errs.length ? errs : 'no errors'); await b.close();
