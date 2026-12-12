// node tools/r7check.mjs: round 7 checks - candle numbers, the valley sun stays in the sky, a docked card beside its object
import { chromium } from 'playwright';
const URL0 = process.env.URL0 || 'http://127.0.0.1:5289/';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { try { localStorage.clear(); } catch {} });
await p.goto(URL0 + '?muted&demo#s=p2.valley'); await p.waitForFunction(() => document.body.classList.contains('ready3d'), null, { timeout: 90000 });
await p.waitForFunction(() => window.W3?.place === 'valleySide' && window.W3._cutOn, null, { timeout: 60000 }); await p.waitForTimeout(2500);
const candle = await p.evaluate(() => { const R = W3.rooms.restaurant; if (!R?.luxAt) return 'room not built'; const s0 = R.s; R.s = { bulbs: [1, 1, 1], gen: 1, candle: 1 }; const a = R.luxAt(R.candleAt); R.s.bulbs = [0, 0, 0]; const c = R.luxAt(R.candleAt); R.s = s0; return [Math.round(a), Math.round(c)]; });
const sunEl = async () => p.evaluate(() => { const s = [...document.querySelectorAll('.stage img')].find(i => i.getAttribute('role') === 'slider'); const r = s.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, top: s.style.top, left: s.style.left }; });
const s0 = await sunEl(); const out = { candle, start: s0, drags: [] };
for (const [tx, ty] of [[0.40, 0.62], [0.05, 0.55], [0.40, 0.15], [0.25, 0.55]]) {
  const s = await sunEl(); await p.mouse.move(s.x, s.y); await p.mouse.down(); await p.mouse.move(1366 * tx, 768 * ty, { steps: 10 }); await p.mouse.up(); await p.waitForTimeout(500);
  const r = await sunEl(); out.drags.push({ to: [tx, ty], at: [r.left, r.top], lit: await p.evaluate(() => { const st = window.__g?.SC?.s; return st ? st.sunLit : null; }) });
  await p.screenshot({ path: `raw/shots/r7-sun-${Math.round(tx * 100)}-${Math.round(ty * 100)}.png`, scale: 'css' });
}
out.errs = errs; console.log(JSON.stringify(out)); await b.close();
