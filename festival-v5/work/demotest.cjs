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
      .replace('manager.onLoad = () => requestAnimationFrame(tick);', 'manager.onLoad = () => { window.tickDemo = () => tick(last + 33); window.stageLesson = () => { x=-4.2; z=3.88; }; window.stagePaper = () => { x=4; z=2.5; world.give("candle"); world.give("paper"); world.menu(); }; };')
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
    await page.getByRole('button', { name: 'English' }).click();
    // A new game opens on the briefing: the story, then the goal and rules,
    // then the first move. Nothing behind it runs until it is closed.
    await page.locator('#briefing').waitFor();
    assert.match(await page.locator('#briefing').textContent(), /The town that loses the sun/);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    assert.match(await page.locator('#briefing').textContent(), /Light the square before dusk/);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    assert.match(await page.locator('#briefing').textContent(), /Start at the café bench/);
    await page.getByRole('button', { name: 'Start exploring' }).click();
    assert.equal(await page.evaluate(() => document.getElementById('briefing').open), false);
    await page.waitForFunction(() => window.tickDemo);
    // Thor's opening whisper waits for the briefing, so a new player hears it.
    await page.evaluate(() => { for (let i = 0; i < 24; i++) window.tickDemo(); });
    assert.match(await page.locator('#storyVoice').textContent(), /Up here in the rocks/);
    await page.keyboard.press('i');
    assert.equal(await page.getByRole('button', { name: /I can explain idea/ }).count(),0);
    assert.equal(await page.evaluate(()=>window.RJ_API.valid(0,-53)),false);
    await page.keyboard.press('Escape');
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
    assert.equal(await page.getByRole('button', { name: 'Traditional lessons' }).count(),0);
    await page.getByRole('button', { name: 'Close', exact:true }).click();
    await page.evaluate(() => { window.stageLesson(); window.tickDemo(); });
    await page.getByRole('button', { name: 'Lesson nearby' }).click();
    // Standing next to the generator no longer opens the lesson: the film
    // waits for the test that shows the idea.
    assert.equal(await page.locator('#learningGuide video').count(),0);
    assert.equal(await page.getByText('This lesson opens after you test it yourself.').count(),1);
    await page.getByRole('button', { name: 'Close', exact:true }).click();
    // The same lesson opens after the generator is actually tested.
    await page.evaluate(() => { window.RJ_API.press('KeyC'); window.tickDemo(); });
    await page.locator('#demoLaunch').getByRole('button', { name: 'Lesson nearby' }).click();
    await page.waitForFunction(() => document.querySelector('#learningGuide video[src$="c3-mirror.mp4"]')?.readyState >= 1);
    assert.equal(await page.evaluate(()=>window.RJ_API.challenge.passed()),0);
    await page.getByRole('button', { name: 'Mark this on my map' }).click();
    assert.equal(await page.evaluate(()=>window.RJ_API.state.festival.mark),'generator');
    await page.evaluate(() => window.stagePaper());
    await page.getByRole('button', { name: 'Test the baking paper' }).click();
    await page.getByRole('button', { name: 'It lets nearly all the light through.' }).click();
    const answer=page.getByText(/Correct answer: It lets some of the light through/);
    await answer.waitFor();
    assert.match(await answer.textContent(), /−10 seconds.*Screen 38/);
    const standButton=async name=>{
      const control=page.getByRole('button',{name});
      for(let i=0;i<3&&!await control.isVisible();i++)await page.getByRole('link',{name:'Next replies'}).click();
      await control.click();
    };
    await standButton('Clear the stand');
    await standButton('Test the baking paper again');
    assert.equal(await page.getByText(/Before it goes in the beam/).count(),0);
    assert.equal(await page.evaluate(()=>window.RJ_API.challenge.data.misses),1);
    await page.keyboard.press('Escape');
    await page.locator('#demoLaunch').getByRole('button', { name: 'Diary', exact:true }).click();
    await page.getByLabel(/What do I think/).fill('I think paper will soften the light.');
    await page.getByRole('button', { name: 'Save diary note' }).click();
    await page.getByText('Diary note saved.', { exact:true }).waitFor();
    await page.getByRole('button', { name: 'Close', exact:true }).click();
    await Promise.all([page.waitForEvent('load'), page.locator('#demoLaunch').getByRole('link', { name: /Watch a demo/ }).click()]);
    await page.waitForFunction(() => window.tickDemo && window.RJ_API.autoplay.watching);
    // The normal tab saves on pagehide; compare against that final snapshot.
    const seed=await page.evaluate(()=>localStorage.getItem('rjukan.festival.1'));
    assert.equal(JSON.parse(seed).cash,777);
    assert.equal(JSON.parse(seed).festival.mark,'generator');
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
        milestones: a.state.patrol.events.filter(e=>['challenge.insight','challenge.transfer','challenge.ridgeUnlocked','festival.hold','festival.drift','festival.track'].includes(e.action)).map(e=>e.action),
        turned: a.state.patrol.events.some(e=>e.action==='festival.tilt'&&e.yaw===0),
        tested: a.world.data.tested, square: a.world.data.square, cash: a.state.cash, keys: Object.keys(localStorage),
        save: localStorage.getItem('rjukan.festival.1'),
        finishedFixture: JSON.stringify({...a.state, festival:{...a.state.festival,briefed:true}, pos:a.pos, litUp:a.litUp, levels:a.levels}) };
    });
    assert(result.done, JSON.stringify(result));
    assert.deepEqual(result.square, ['candle','jar']);
    assert.equal(result.screen, 100);
    assert.deepEqual(result.tested,{candle:1,jar:1});
    assert.equal(result.compared,true);
    assert.equal(result.ideas,3);
    assert(result.aligned && result.won && result.turned);
    assert.deepEqual(result.milestones,['challenge.insight','challenge.insight','challenge.insight','challenge.transfer','challenge.ridgeUnlocked','festival.hold','festival.drift','festival.track']);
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
    assert.equal(JSON.parse(seed).diary.notes[0], 'I think paper will soften the light.');
    // Reuse the state obtained by a real win to test the finished player UI.
    await page.addInitScript(save=>localStorage.setItem('rjukan.festival.1',save),result.finishedFixture);
    await page.reload();
    await page.waitForFunction(() => window.tickDemo);
    await page.evaluate(() => window.tickDemo());
    await page.locator('#demoLaunch').getByRole('button', { name: 'What we learned' }).click();
    assert.equal(await page.locator('#learningGuide small[lang="he"]').count(),4);
    await page.getByLabel('My first idea…').selectOption('Changed');
    await page.getByLabel('Discovery that helped me').selectOption('Mirrors reflect light');
    await page.getByLabel(/My evidence/).fill('The sunlight stayed on the square when the motors turned.');
    await page.getByRole('button', { name: 'Save reflection' }).click();
    await page.getByText('Reflection saved.', { exact:true }).waitFor();
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('rjukan.festival.1')).diary.reflection),
      {change:1,discovery:4,text:'The sunlight stayed on the square when the motors turned.'});
    assert.deepEqual(errors, []);
    console.log('Guide: offline lesson discovery, paused clocks and map marker. Baking paper: one answer, correct result and −10 seconds. Diary: saved note and four-topic final reflection. Demo: pause/resume, tests, mirrors, win and return without changing the save.');
  } finally {
    await browser?.close();
    fs.rmSync(temp, { recursive: true, force: true });
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
