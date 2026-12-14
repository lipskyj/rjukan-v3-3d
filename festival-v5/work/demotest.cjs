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
    await page.evaluate(() => { window.RJ_API.state.cash = 777; });
    await page.getByRole('button', { name: 'Start here · Guide' }).click();
    await page.getByRole('heading', { name: 'Bring sunlight back' }).waitFor();
    await page.waitForFunction(() => document.querySelector('#learningGuide video')?.readyState >= 1);
    const before = await page.evaluate(() => {
      const game = window.RJ_API;
      const before = [game.state.clock, game.challenge.data.left];
      for(let i=0;i<60;i++) window.tickDemo();
      return [before, [game.state.clock, game.challenge.data.left]];
    });
    assert.deepEqual(before[0], before[1]);
    await page.getByRole('button', { name: 'Start with a lesson' }).click();
    await page.getByRole('button', { name: 'Light travels in straight lines' }).click();
    await page.waitForFunction(() => document.querySelector('#learningGuide video[src$="c1-straight-line.mp4"]')?.readyState >= 1);
    assert.equal(await page.evaluate(()=>window.RJ_API.challenge.passed()),0);
    await page.getByRole('button', { name: 'Mark this on my map' }).click();
    assert.equal(await page.evaluate(()=>window.RJ_API.state.festival.mark),'pipe');
    await Promise.all([page.waitForEvent('load'), page.getByRole('link', { name: /Watch a demo/ }).click()]);
    await page.waitForFunction(() => window.tickDemo && window.RJ_API.autoplay.watching);
    // The normal tab saves on pagehide; compare against that final snapshot.
    const seed=await page.evaluate(()=>localStorage.getItem('rjukan.festival.1'));
    assert.equal(JSON.parse(seed).cash,777);
    assert.equal(JSON.parse(seed).festival.mark,'pipe');
    assert.equal(new URL(page.url()).searchParams.get('demo'), '1');
    await page.getByRole('button', { name: 'Pause', exact:true }).click();
    assert(await page.evaluate(()=>window.RJ_API.autoplay.paused));
    await page.getByRole('button', { name: 'Resume', exact:true }).click();
    assert(!await page.evaluate(()=>window.RJ_API.autoplay.paused));
    const result = await page.evaluate(() => {
      const a = window.RJ_API;
      for (let i = 0; i < 2600 && a.autoplay.watching; i++) window.tickDemo();
      return { done: a.autoplay.done, error: a.autoplay.error, pos: a.pos, screen: a.world.reading.screen,
        won: a.litUp && a.challenge.data.won != null, ideas: a.challenge.passed(), aligned: a.levels.every((level,i)=>level===a.correct[i]),
        compared: a.state.patrol.events.some(event=>event.action==='stand.aside'),
        tested: a.world.data.tested, square: a.world.data.square, cash: a.state.cash, keys: Object.keys(localStorage),
        save: localStorage.getItem('rjukan.festival.1') };
    });
    assert(result.done, JSON.stringify(result));
    assert.deepEqual(result.square, ['candle','jar']);
    assert.equal(result.screen, 100);
    assert.deepEqual(result.tested,{candle:1,jar:1});
    assert.equal(result.compared,true);
    assert.equal(result.ideas,3);
    assert(result.aligned && result.won);
    assert.notEqual(result.cash, 777);
    assert.deepEqual(result.keys, ['rjukan.festival.1']);
    assert.equal(result.save, seed);
    await page.getByText('Demo complete · Square lit!', { exact: true }).waitFor();
    await Promise.all([page.waitForEvent('load'), page.getByRole('link', { name: 'Watch again' }).click()]);
    await page.waitForFunction(() => window.tickDemo && window.RJ_API.autoplay.watching);
    await page.getByRole('button', { name: 'Stop demo' }).click();
    assert.equal(await page.evaluate(() => window.RJ_API.autoplay.watching), false);
    await page.getByText('Demo stopped', { exact: true }).waitFor();
    await Promise.all([page.waitForEvent('load'), page.getByRole('link', { name: 'Return to my game' }).click()]);
    await page.waitForFunction(() => window.tickDemo && !window.RJ_API.autoplay.demo);
    assert.equal(await page.evaluate(() => window.RJ_API.state.cash), 777);
    assert.deepEqual(errors, []);
    console.log('Guide: offline introduction and lesson load; clocks pause, no lesson credit is awarded, map marker works. Demo: pause/resume, test both objects, explain three ideas, align three mirrors, win, replay, and return without changing the save.');
  } finally {
    await browser?.close();
    fs.rmSync(temp, { recursive: true, force: true });
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
