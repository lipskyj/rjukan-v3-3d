// node tools/bviews.mjs <outDir> → fixed camera views of the square's picture buildings (critic + blind A/B), headless, muted, one page.
// URL0=<preview url> to shoot the deployed version. Views: the start view as the player sees it (UI on), then building views with the UI hidden,
// then the three zoom-ins into a building (café window, red house window, grocery hatch).
import { chromium } from 'playwright';
import fs from 'node:fs';
const out = process.argv[2] || 'raw/bv/cur', URL0 = process.env.URL0 || 'http://127.0.0.1:5287/';
fs.mkdirSync(out, { recursive: true });
const V = [ // name, camera [x, y above ground, z], target [x, y above ground, z], fov, ui
  ['start', null, null, 0, true],
  ['overview', [0, 1.8, 6.8], [0, .5, -3], 66, false],
  ['church', [-2.5, .35, 6.2], [-8.7, .8, 3.3], 50, false],
  ['church-side', [-3.5, .3, -1.5], [-9.2, .8, 3], 50, false],
  ['grocery', [3.6, .3, .4], [8.5, .7, -4.7], 50, false],
  ['cafe', [1.2, .3, -2.4], [4.3, .8, -7.6], 52, false],
  ['red', [-3.6, .3, .2], [-8.5, .7, -4.7], 50, false],
  ['ochre', [3.4, .3, 7.4], [8.7, .9, 3.4], 50, false],
  ['church-near', [-5.6, .25, 6.4], [-8.7, 1.1, 3.3], 55, false],
  ['grocery-near', [5.6, .2, -1.2], [8.5, .9, -4.7], 58, false],
  ['cafe-near', [1.6, .2, -5.6], [4.3, .8, -7.6], 58, false],
  ['zoom-cafe', 'restaurant'], ['zoom-red', 'room'], ['zoom-grocery', 'cellar'],
];
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
await p.addInitScript(() => { try { localStorage.clear(); } catch {} });
await p.goto(URL0 + '?muted#s=p1.explore'); await p.waitForFunction(() => document.body.classList.contains('ready3d'), null, { timeout: 90000 }); await p.waitForTimeout(5000);
await p.locator('#mGo').click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(3000);
const fpsOf = () => p.evaluate(async () => { let n = 0; const t0 = performance.now(); await new Promise(r => { const f = () => { n++; performance.now() - t0 < 1500 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); return Math.round(n / 1.5); });
const log = [];
for (const [name, eye, tgt, fov, ui] of V) {
  if (only && !only.includes(name)) continue;
  if (typeof eye === 'string') { // a zoom-in: the door pose a room is entered by (main3d DOORS), valley side
    await p.evaluate(id => { const W = window.W3, c = W.cam, H = W.H, T3 = W.THREE.Vector3;
      const DD = { restaurant: [new T3(4.12, H(4.3, -7.6) + .36, -7.55), new T3(4.12, H(4.3, -7.6) + .4, -7.05), 30], room: [new T3(-8.45, H(-8.5, -4.7) + .74, -4.55), new T3(-7.55, H(-8.5, -4.7) + .66, -4.55), 42], cellar: [W.outdoor.hatch.clone(), new T3(7.85, H(8, -4) + .34, -3.92), 38] }[id];
      const d = DD[0].clone().sub(DD[1]).normalize(), D = { pos: DD[1], yaw: Math.atan2(d.x, d.z), pitch: Math.asin(d.y), fov: DD[2] }; c.stop(); c.mode = 'look'; c.ylim = null; c.pos.copy(D.pos); c.yaw = D.yaw; c.pitch = D.pitch; c.fov = D.fov; document.body.classList.add('bvHide'); }, eye);
  } else if (eye) {
    await p.evaluate(([e, t, f]) => { const W = window.W3, c = W.cam, H = W.H; const P = new W.THREE.Vector3(e[0], H(e[0], e[2]) + e[1], e[2]), T = new W.THREE.Vector3(t[0], H(t[0], t[2]) + t[1], t[2]), d = T.clone().sub(P).normalize();
      c.stop(); c.mode = 'look'; c.ylim = null; c.pos.copy(P); c.yaw = Math.atan2(d.x, d.z); c.pitch = Math.asin(d.y); c.fov = f; document.body.classList.add('bvHide'); }, [eye, tgt, fov]);
  }
  if (!ui) await p.addStyleTag({ content: 'body.bvHide .stage .hot,body.bvHide .hud,body.bvHide .task,body.bvHide .panel,body.bvHide .bubble,body.bvHide .tbx,body.bvHide #hud,body.bvHide .dlg{visibility:hidden!important}' });
  await p.waitForTimeout(2200);
  await p.screenshot({ path: `${out}/${name}.png` });
  const fps = await fpsOf(); log.push(`${name} fps ${fps}`);
}
console.log(log.join('\n')); if (errs.length) console.log(errs.slice(0, 8).join('\n'));
await b.close();
