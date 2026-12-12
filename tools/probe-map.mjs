// node tools/probe-map.mjs <pinIndex 1-6> : opens ?demo, waits for the 3D world, opens the journey map, taps the pin, reports which beat runs after. Headless, muted.
import { chromium } from 'playwright';
const URL0 = (process.env.URL0 || 'http://127.0.0.1:5291/') + '?demo&muted', PIN = +(process.argv[2] || 6);
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = [];
pg.on('pageerror', e => errs.push('PAGE ' + e.message)); pg.on('console', m => m.type() === 'error' && errs.push('CONSOLE ' + m.text()));
const beat = () => pg.evaluate(() => document.body.dataset.beat);
await pg.goto(URL0 + '#s=' + (process.env.FROM || 'p1.explore')); await pg.waitForFunction(() => window.W3?.ready !== false && document.body.dataset.beat, null, { timeout: 60000 }); await pg.waitForTimeout(4000);
console.log('start beat', await beat());
await pg.locator('#mapBtn').click({ force: true }); await pg.waitForTimeout(1500);
const pins = await pg.evaluate(() => [...document.querySelectorAll('.pin')].map(p => ({ go: p.dataset.go, cls: p.className, lb: p.textContent.trim().slice(0, 40) })));
console.log('pins', JSON.stringify(pins));
await pg.locator('.pin').nth(PIN - 1).click({ force: true });
for (let i = 0; i < 20; i++) { await pg.waitForTimeout(1500); const bt = await beat().catch(() => 'nav'); console.log(`t+${(i + 1) * 1.5}s beat`, bt); if (bt && bt.startsWith(pins[PIN - 1]?.go?.split('.')[0] || '?') && i > 2) break; }
await pg.screenshot({ path: 'raw/shots/probe-map.png', scale: 'css', type: 'png' });
console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no page errors'); await b.close();
