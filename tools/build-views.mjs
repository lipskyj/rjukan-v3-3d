// node tools/build-views.mjs <url> <tag> → raw/ab/bld/<view>_<tag>.png: the same five camera poses on any version (for a blind A/B of the buildings)
import { chromium } from 'playwright';
import fs from 'node:fs';
const [url, tag] = process.argv.slice(2); fs.mkdirSync('raw/ab/bld', { recursive: true });
const V = { start: null, church: [-4.6, 3.3, -Math.PI / 2, .14, 58], grocery: [4.6, -4.7, Math.PI / 2, .14, 58], cafe: [4.3, -4.2, Math.PI, .12, 58], redhouse: [-4.6, -4.7, -Math.PI / 2, .14, 58] };
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
await p.addInitScript(() => { try { localStorage.clear(); } catch {} });
await p.goto(url + '?muted#s=p1.explore'); await p.waitForFunction(() => document.body.classList.contains('ready3d'), null, { timeout: 90000 }); await p.waitForTimeout(5000);
await p.locator('#mGo').click().catch(() => {}); await p.waitForTimeout(3000);
for (const [name, pose] of Object.entries(V)) {
  if (pose) { await p.evaluate(async ([x, z, yaw, pitch, fov]) => { W3.cam.ylim = null; W3.cam.mode = 'look'; await W3.cam.look(x, z, yaw, pitch, { dur: 0, fov }); }, pose); await p.waitForTimeout(2500); }
  await p.screenshot({ path: `raw/ab/bld/${name}_${tag}.png` }); console.log(name, tag);
}
await b.close();
