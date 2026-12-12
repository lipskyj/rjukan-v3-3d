// node tools/valleycheck.mjs → raw/bv/valley-*.png: the part-2 side view on arrival, after a mouse drag + wheel, and mid-flight to the next stop (Jonatan 2026-11-17 bugs)
import { chromium } from 'playwright';
const URL0 = process.env.URL0 || 'http://127.0.0.1:5288/';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { try { localStorage.clear(); } catch {} });
await p.goto(URL0 + '?muted&demo#s=p2.valley'); await p.waitForFunction(() => document.body.classList.contains('ready3d'), null, { timeout: 90000 });
await p.waitForFunction(() => window.W3?.place === 'valleySide' && window.W3._cutOn, null, { timeout: 60000 }); await p.waitForTimeout(2500);
await p.screenshot({ path: 'raw/bv/valley-1-arrive.png' });
const info = () => p.evaluate(() => ({ yaw: +W3.cam.yaw.toFixed(3), pitch: +W3.cam.pitch.toFixed(3), fov: +W3.cam.fov.toFixed(1), cut: W3._cutOn, sky: W3.world.skyU.sunDir.value.y, labels: [...document.querySelectorAll('.stage .hot .tip')].filter(t => getComputedStyle(t).opacity > .5 && t.textContent.includes('הכיכר')).length }));
const a = await info();
await p.mouse.move(700, 600); await p.mouse.down(); await p.mouse.move(400, 500, { steps: 12 }); await p.mouse.up();
for (let i = 0; i < 6; i++) { await p.mouse.wheel(0, 300); await p.waitForTimeout(80); }
await p.waitForTimeout(1200); const c = await info(); await p.screenshot({ path: 'raw/bv/valley-2-drag.png' });
p.evaluate(() => { W3.go('square'); }).catch(() => {}); await p.waitForTimeout(900); const d = await info(); await p.screenshot({ path: 'raw/bv/valley-3-flight.png' });
console.log(JSON.stringify({ arrive: a, afterDrag: c, inFlight: d, errs }));
await b.close();
