// Run from this folder with Chrome installed: node demotest.cjs
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

(async () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'festival-demo-'));
  let browser;
  try {
    // Build an instrumented copy in a temp directory; never write shipped files.
    const work = path.join(temp, 'work');
    fs.cpSync(process.cwd(), work, { recursive: true, filter: p => !p.split(path.sep).includes('node_modules') });
    fs.symlinkSync(path.resolve('node_modules'), path.join(work, 'node_modules'), 'junction');
    const game = path.join(work, 'game.js');
    fs.writeFileSync(game, fs.readFileSync(game, 'utf8')
      .replace('manager.onLoad = () => requestAnimationFrame(tick);', 'manager.onLoad = () => { window.tickDemo = () => tick(last + 33); };')
      .replace('  R.render(S, C);\n  requestAnimationFrame(tick);', ''));
    require('node:child_process').execFileSync(process.execPath, ['build.cjs'], { cwd: work });
    const executablePath = process.env.CHROME_PATH;
    browser = await chromium.launch({ ...(executablePath ? { executablePath } : { channel: 'chrome' }),
      args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    if (executablePath) await page.addInitScript(() => {
      Uint8Array.fromBase64 ??= text => Uint8Array.from(atob(text), ch => ch.charCodeAt(0));
    });
    await page.goto(pathToFileURL(path.join(temp, 'outputs', 'Rjukan-Festival.html')).href);
    await page.waitForFunction(() => window.tickDemo);
    const seed = await page.evaluate(() => {
      window.RJ_API.state.cash = 777;
      window.RJ_API.save();
      return localStorage.getItem('rjukan.festival.1');
    });
    await Promise.all([page.waitForEvent('load'), page.getByRole('link', { name: /Watch a demo/ }).click()]);
    await page.waitForFunction(() => window.tickDemo && window.RJ_API.autoplay.watching);
    assert.equal(new URL(page.url()).searchParams.get('demo'), '1');
    const result = await page.evaluate(() => {
      const a = window.RJ_API;
      for (let i = 0; i < 2600 && a.autoplay.watching; i++) window.tickDemo();
      return { done: a.autoplay.done, error: a.autoplay.error, pos: a.pos, screen: a.world.reading.screen,
        covered: a.world.data.covered, square: a.world.data.square, cash: a.state.cash, keys: Object.keys(localStorage),
        save: localStorage.getItem('rjukan.festival.1') };
    });
    assert(result.done, JSON.stringify(result));
    assert.deepEqual(result.square, ['candle']);
    assert.equal(result.screen, 100);
    assert.equal(result.covered, true);
    assert.notEqual(result.cash, 777);
    assert.deepEqual(result.keys, ['rjukan.festival.1']);
    assert.equal(result.save, seed);
    await page.getByText('Demo complete', { exact: true }).waitFor();
    await Promise.all([page.waitForEvent('load'), page.getByRole('link', { name: 'Watch again' }).click()]);
    await page.waitForFunction(() => window.tickDemo && window.RJ_API.autoplay.watching);
    await page.getByRole('button', { name: 'Stop demo' }).click();
    assert.equal(await page.evaluate(() => window.RJ_API.autoplay.watching), false);
    await page.getByText('Demo stopped', { exact: true }).waitFor();
    await Promise.all([page.waitForEvent('load'), page.getByRole('link', { name: 'Return to my game' }).click()]);
    await page.waitForFunction(() => window.tickDemo && !window.RJ_API.autoplay.demo);
    assert.equal(await page.evaluate(() => window.RJ_API.state.cash), 777);
    assert.deepEqual(errors, []);
    console.log('Demo: launch, complete candle experiment, replay, stop and return without changing the normal save.');
  } finally {
    await browser?.close();
    fs.rmSync(temp, { recursive: true, force: true });
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
