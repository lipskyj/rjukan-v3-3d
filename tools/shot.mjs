// node tools/shot.mjs <name> <hash> [js] [waitMs] → raw/shots/<name>.png (half scale) + console errors. Headless Chrome, muted, one page.
// Several shots in one browser: SHOTS='[["name","hash","js",wait],...]' node tools/shot.mjs
import { chromium } from 'playwright';
import fs from 'node:fs';
const URL0 = process.env.URL0 || 'http://127.0.0.1:5287/';
const W = +(process.env.W || 1366), Hh = +(process.env.H || 768);
const list = process.env.SHOTS ? JSON.parse(process.env.SHOTS) : [[process.argv[2], process.argv[3] || '', process.argv[4] || '', +(process.argv[5] || 9000)]];
fs.mkdirSync('raw/shots', { recursive: true });
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const [name, hash, js, wait] of list) {
  const p = await b.newPage({ viewport: { width: W, height: Hh }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('response', r => r.status() >= 400 && errs.push('HTTP ' + r.status() + ' ' + r.url())); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ' ' + m.text().slice(0, 200)); });
  await p.addInitScript(() => { try { localStorage.clear(); } catch {} });
  await p.goto(URL0 + '?muted' + (process.env.Q || '') + (hash ? '#' + hash : ''));
  await p.waitForTimeout(wait || 9000);
  let out = null;
  if (js) { try { out = await p.evaluate(async js => { const r = await (0, eval)(`(async () => { ${js} })()`); return r; }, js); } catch (e) { errs.push('EVAL ' + e.message); } await p.waitForTimeout(2500); }
  await p.screenshot({ path: `raw/shots/${name}.png`, scale: 'css' });
  const fps = await p.evaluate(async () => { let n = 0; const t0 = performance.now(); await new Promise(r => { const f = () => { n++; performance.now() - t0 < 1500 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); return Math.round(n / 1.5); });
  console.log(name, 'fps', fps, out != null ? 'out=' + JSON.stringify(out).slice(0, 300) : '', errs.length ? '\n  ' + errs.slice(0, 8).join('\n  ') : '');
  await p.close();
}
await b.close();
