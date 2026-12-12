// round 16 probe: time from load until the boot screen is gone on the deep-linked beat, then a screenshot and an optional check
import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
p.on('pageerror', e => console.log('PAGEERROR', e.message));
p.on('response', r => { if (r.status() >= 400) console.log('HTTP', r.status(), r.url()); });
const t0 = Date.now();
await p.goto((process.env.URL0 || 'http://127.0.0.1:5311/') + '?muted&demo' + (process.env.HASH ? '#' + process.env.HASH : ''));
await p.waitForFunction(() => { const b = document.getElementById('boot'); return !b || b.hidden || getComputedStyle(b).display === 'none' || +getComputedStyle(b).opacity < .05; }, null, { timeout: 120000, polling: 500 }).catch(e => console.log('TIMEOUT'));
console.log('boot gone after', ((Date.now() - t0) / 1000).toFixed(1), 's, beat', await p.evaluate(() => document.body.dataset.beat));
await p.waitForTimeout(+(process.env.WAIT || 6000));
if (process.env.JS) console.log('out', JSON.stringify(await p.evaluate(async js => (0, eval)(`(async () => { ${js} })()`), process.env.JS).catch(e => 'EVAL ' + e.message)));
await p.screenshot({ path: 'raw/shots/' + (process.env.NAME || 'probe16') + '.png', scale: 'css' });
await b.close();
