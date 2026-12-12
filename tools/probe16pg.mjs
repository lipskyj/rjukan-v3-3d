// round 16: the playground copy loads on the game's site (no page errors, its canvas draws)
import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('response', r => { if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url()); });
await p.goto(process.env.URL0 || 'http://127.0.0.1:5311/playground/'); await p.waitForTimeout(+(process.env.WAIT || 25000));
await p.screenshot({ path: 'raw/shots/r16-playground.png', scale: 'css' });
console.log(JSON.stringify({ title: await p.title(), canvases: await p.evaluate(() => document.querySelectorAll('canvas').length), errs: errs.slice(0, 6) }));
await b.close();
