// round 18: play3d checks the header video offer with real clicks: hidden before its part ends, blinks after, plays the right MP4, the step goes on, gone later
const fs = require('fs');
const p = 'C:/Dev/rjukan-v3-3d/tools/play3d.mjs';
let s = fs.readFileSync(p, 'utf8');
const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('not once: ' + a.slice(0, 70)); s = s.replace(a, () => b); };
if (s.includes('cvCheck')) { console.log('already'); process.exit(0); }
rep(`const thorBtn = async () => click('#act-0');`, `const thorBtn = async () => click('#act-0');
// header concept video offer (round 18): hidden when its part's end starts, then blinks; a real click plays its MP4 over the step, skip, the step goes on
const CVP = { p2: 'c1-straight-line', p3: 'c2-transparent-opaque', p4: 'c3-mirror' };
const cvHidden = async where => { const h = await pg.evaluate(() => document.getElementById('cvBtn')?.hidden); if (!h) errs.push('video offer showing at ' + where); else log('video offer hidden at', where); };
const cvCheck = async part => {
  await pg.locator('#cvBtn:not([hidden])').waitFor({ timeout: 25000 });
  const a = await pg.evaluate(() => { const b = document.getElementById('cvBtn'); return { blink: b.classList.contains('blink'), label: b.getAttribute('aria-label'), anim: getComputedStyle(b).animationName, rect: b.getBoundingClientRect().toJSON() }; });
  log('video offer', part, JSON.stringify(a)); await shot('offer-' + part); if (!a.blink || a.anim !== 'cvBlink') errs.push('offer not blinking ' + part);
  await pg.waitForTimeout(4000); if (await pg.locator('.film').count()) errs.push('a film opened by itself after ' + part); // an offer only, never a forced play
  await click('#cvBtn', { after: 2500 });
  const v = await pg.evaluate(() => { const x = document.querySelector('.film video'); return x && { src: x.getAttribute('src'), t: +x.currentTime.toFixed(1), d: +(x.duration || 0).toFixed(1), w: x.videoWidth }; });
  log('video plays', JSON.stringify(v)); await shot('video-' + part);
  if (!v || !v.src.includes(CVP[part]) || v.t < 0.5 || v.w < 640) errs.push('offer video did not play ' + part + ' ' + JSON.stringify(v));
  await click('#fSkip', { after: 1200 }); await pg.waitForFunction(() => !document.querySelector('.film'), null, { timeout: 8000 });
  const after = await pg.evaluate(() => ({ blink: document.getElementById('cvBtn').classList.contains('blink'), hud: !document.querySelector('.hud').hidden }));
  log('after the video', JSON.stringify(after)); if (after.blink || !after.hud) errs.push('after video ' + part + ' ' + JSON.stringify(after)); };`);
rep(`await waitBeat('p2.end'); await pg.waitForTimeout(1500); await thorBtn();`, `await waitBeat('p2.end'); await cvHidden('p2.end start'); await cvCheck('p2'); await pg.waitForTimeout(500); await thorBtn();`);
rep(`await waitBeat('p3.bench'); await arrived();`, `await waitBeat('p3.bench'); await cvHidden('p3.bench'); await arrived();`);
rep(`await waitBeat('p3.end', 25000); await pg.waitForTimeout(1500); await thorBtn();`, `await waitBeat('p3.end', 25000); await cvHidden('p3.end start'); await cvCheck('p3'); await pg.waitForTimeout(500); await thorBtn();`);
rep(`await waitBeat('p4.stamp'); await pg.waitForTimeout(1500);`, `await waitBeat('p4.stamp'); await cvHidden('p4.stamp start'); await cvCheck('p4'); await pg.waitForTimeout(500);`);
rep(`await waitBeat('end.film'); await pg.waitForTimeout(2500);`, `await waitBeat('end.film'); await cvHidden('end.film'); await pg.waitForTimeout(2500);`);
fs.writeFileSync(p, s, 'utf8'); console.log('test patched');
