// round 19: the valley side view. Screenshot at a given step + the mountain outline on screen (stage %), the sun spot, fps.
// node tools/valley-probe.mjs [beat] [name]   e.g. p2.valley before   (dev server on 5287)
import { chromium } from 'playwright';
const BEAT = process.argv[2] || 'p2.valley', NAME = process.argv[3] || 'probe';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.goto((process.env.URL0 || 'http://127.0.0.1:5287/') + '?muted#s=' + BEAT);
await pg.waitForFunction(() => document.body.classList.contains('ready3d'), null, { timeout: 180000 });
await pg.waitForFunction(b => document.body.dataset.beat === b, BEAT, { timeout: 60000 });
await pg.waitForTimeout(6000);
const info = await pg.evaluate(() => { const st = document.querySelector('.stage'), V = (x, y, z) => new W3.THREE.Vector3(x, y, z); const prof = [];
  for (let z = 400; z >= -400; z -= 20) { const q = W3.project(V(W3.CUTX, W3.H(W3.CUTX, z), z), st); if (!q.behind) prof.push([Math.round(q.x), Math.round(q.y), z, Math.round(W3.H(W3.CUTX, z))]); }
  const sq = W3.project(W3.square, st); const sun = document.querySelector('.spr[data-id="sun"]'); const S = __g.SC; return { s: { sun: S.s.sun, t: S.s.t, lit: S.s.sunLit }, sprite: sun && [sun.style.left, sun.style.top, sun.style.width], stageR: st.getBoundingClientRect().toJSON(), prof: prof.filter((p, i) => i % 3 === 0), sq: [Math.round(sq.x), Math.round(sq.y)], sun: sun && [sun.style.left, sun.style.top] }; });
console.log(JSON.stringify(info));
const fps = await pg.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else r(Math.round(n / 3)); }; requestAnimationFrame(f); }));
console.log('fps', fps);
await pg.screenshot({ path: `raw/valley-${NAME}.jpg`, type: 'jpeg', quality: 60, scale: 'css' });
console.log(errs.length ? errs.join('\n') : 'no page errors'); await b.close();
