// live v1 reference moments (UI visible, as a child sees them): node tools/live-shots.mjs → raw/ab/live-<step>.png
import { chromium } from 'playwright';
const L = 'https://spontaneous-daifuku-fac1fc.netlify.app/Rjukan/';
const steps = (process.argv[2] || 'p1.find,p1.switch,p1.connect').split(',');
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const s of steps) { const p = await b.newPage({ viewport: { width: 1366, height: 768 } }); await p.goto(L + '?muted&from=' + s); await p.waitForTimeout(14000);
  const fps = await p.evaluate(async () => { let n = 0; const t0 = performance.now(); await new Promise(r => { const f = () => { n++; performance.now() - t0 < 2000 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); return Math.round(n / 2); });
  await p.screenshot({ path: `raw/ab/live-${s}.png` }); console.log(s, 'fps', fps); await p.close(); }
await b.close();
