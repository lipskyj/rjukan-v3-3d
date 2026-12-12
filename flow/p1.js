// ---------- the opening and part 1: "who lights up the dark town?" ----------
// Film → the leading question → my first idea → the square (10 s free look) → Thor jumps in → lux meter → 7 lit things found in the scenes
// (each: a guess in a small popup, a hands-on try in the scene, a measurement, a "why") → sort → concept → practice → stamp → a boom.
const BEATS = []; // [id, part, fn] in order; run.js walks them
const NAV = { back: null }; // the scene-level "back" (a sub-scene goes back to its hub)
const beat = (id, part, fn) => BEATS.push({ id, part, fn });
const P0 = C.p0, P1 = C.p1, IT = P1.items; Object.assign(CHAL, IT); // challenge / support texts per item (questions at the student's level)
for (const [id, it] of Object.entries(IT)) ITEMS[id] = { id, ...it };
const P1IDS = ['candle', 'bulbs', 'cat', 'car', 'sign', 'moon', 'plankton'];
const p1Tray = () => trayShow(P1IDS.map(id => ITEMS[id]));
function found(id, at) { if (st.found[id]) return false; st.found[id] = 1; note(ITEMS[id]); save(); trayMark(ITEMS[id]); toast(tpl(U.found, { item: ITEMS[id].label })); return true; }
function finish(id) { if (st.done[id]) return; st.done[id] = 1; save(); trayMark(ITEMS[id]); star(id, $(`#tray .slot[data-id="${id}"]`)); }
const head = it => `<h3><img src="${A(it.icon)}" alt="">${esc(it.label)}</h3><p>${esc(it.story)}</p>`;
// a thing's card and its guess, in one small popup
async function findAndGuess(id, at) { const it = ITEMS[id]; found(id); if (!it.guess) { const p = pop(head(it), { at }); return p.closed; } return guessWith(it, at); }
const guessOpen = {}; // round 19: a second tap on a thing while its guess card is open does not open a second card
function guessWith(it, at) { if (st.guesses[it.id]) return Promise.resolve(st.guesses[it.id].i); if (guessOpen[it.id]) return guessOpen[it.id];
  return guessOpen[it.id] = guessWith0(it, at).finally(() => delete guessOpen[it.id]); }
async function guessWith0(it, at) {
  if (st.guesses[it.id]) return st.guesses[it.id].i;
  const p = pop(`${head(it)}<span class="tag">${esc(U.guessTag)}</span><p class="q">${esc(it.guess.q)}</p>${optsHtml(it.guess.options)}<div class="row"><button class="btn primary" id="gSave" disabled>${esc(U.saveJournal)}</button></div>`, { at, wide: true });
  let pick = -1; $$('.opt', p).forEach(b => b.onclick = () => { pick = +b.dataset.i; $$('.opt', p).forEach(x => x.setAttribute('aria-pressed', x === b)); $('#gSave', p).disabled = false; });
  const r = await Promise.race([p.closed, clickOn(p, '#gSave').then(() => 'save')]);
  if (r !== 'save') return null; // closed: the guess waits for the next click on the thing
  p.close(); st.guesses[it.id] = { i: pick, q: it.guess.q, text: it.guess.options[pick] }; save(); jWrite('guess', it.id); toast(U.savedJ); await chalBefore(it, at); return pick;
}
const matched = it => it.guess ? it.guess.match.includes(st.guesses[it.id]?.i) : true;
// a tool is needed: say where it is, or offer it from the toolbox
// something to take along (mirror, binoculars, microscope): a card says what it is for, and the student decides (Jonatan 2026-11-18: "what for? want to keep it?")
async function takeCard(b, icon, R, give) { const r0 = b.getBoundingClientRect(), at = { getBoundingClientRect: () => r0 };
  const p = pop(`<h3><img src="${A(icon)}" alt="">${esc(R.label)}</h3><p>${esc(R.text)}</p><p>${esc(R.why)}</p><div class="row"><button class="btn primary" id="tkY">${esc(P1.room.take)}</button><button class="btn" id="tkN">${esc(P1.room.leave)}</button></div>`, { at: b });
  const yes = await Promise.race([p.closed.then(() => false), clickOn(p, '#tkY').then(() => true), clickOn(p, '#tkN').then(() => false)]); p.close(); if (yes) await give(at); return yes; }
// round 21 (2026-12-09, Jonatan: "make it automatic, one or the other in the hand"): a tool the pupil already owns comes to hand by itself (a different tool in hand is swapped out);
// there is no "take it from the toolbox" line any more. A tool not owned yet still gets its own "where to find it" line (first-time gifts stay). The toolbox still works by hand.
// round 22 (Jonatan 2026-12-10: thor ready for every situation): Thor speaks only when nothing else does (no waiting button, no card, no camera flight), and one hint key at most once per 20 s
// (this replaces the one-shot flags saidB / saidO / saidM / S.s.said: a pupil who ignored a hint gets it again). say22 returns true when Thor really said it.
const SAID22 = {}, due22 = key => Date.now() - (SAID22[key] || 0) >= 20000;
const thorFree = () => !thorWait && !pops.length && !document.querySelector('.pop,.full') && !W3._flying && !SC?.s?.moving;
function say22(key, text, o) { if (!text || !due22(key) || !thorFree()) return false; SAID22[key] = Date.now(); thor(text, o); return true; }
// round 22: the tool a step needs. In hand: nothing to do. Owned but not in hand: Thor says the item's own "use" line, then the tool comes to hand (after the line was read; byTap: also when the line is rate-limited).
// Not owned: the line that says where it is. Returns 'held' | 'owned' | 'missing'.
function toolStep22(key, k, useLine, whereLine, byTap) { if (held === k) return 'held';
  if (st.tools[k]) { const S0 = SC, said = say22(key, useLine); if (said || byTap) setTimeout(() => SC === S0 && !S0.gone && held !== k && swapTool(k), said && !RM ? 2200 : 0); return 'owned'; }
  say22(key, whereLine); return 'missing'; }
function needTool(k, whereHint) { if (held === k) return true; if (!st.tools[k]) { if (whereHint) say22('where-' + k, whereHint); /* round 22: guarded and repeatable */ return false; } swapTool(k); return true; }
async function closeItem(id, resText, at, extra, post) { // result → why → done (post: something saved together with this item, before the place sends her back)
  if (lastBA) BAV[id] = lastBA; lastBA = null; // LEARN: her two readings for the evidence strip on the cards
  if (!RM) { const pt = null; /* round 22: the guess-vs-experiment card replaces the 1.8 s prediction toast */ /* LEARN-3: during the hold, her prediction and whether it matched, over the scene (never queued behind a card) */
    await wait(1800); // hold the world after the last reading (2026-12-08): the result in the scene is seen before the "what did we see / why" card opens
    if (pt) { gsap.killTweensOf(pt); pt.remove(); } }
  result(ITEMS[id], resText, matched(ITEMS[id])); await guessCard(id, at, resText, ITEMS[id].guess?.match); await why(ITEMS[id], IT[id].why, at); extra?.(); await evCard(id); finish(id); post?.(); placeDone(); const here = SC; if (here && PLACE_ITEMS[here.def.id]) setTimeout(() => SC === here && placeClue(here, { force: true }), 2800); // the evidence card closes the experiment (2026-11-20); if the place still has open finds, say what is left
}
// a place whose tasks are all done sends the student back to the square by itself (Jonatan 2026-11-19: "when finished task, send user back to square ... same for all stops");
// the cat's nook goes back to the restaurant while the restaurant still has work. When all seven are done, the explore step itself takes over.
const PLACE_ITEMS = { restaurant: ['candle', 'bulbs', 'cat'], corner: ['candle', 'bulbs', 'cat'], street: ['car', 'sign'], room: ['moon', 'plankton'] };
const toHub2 = () => toHub(); // (placeDone's own `toHub` is a flag)
function placeDone() { const pl = SC?.def.id, ids = PLACE_ITEMS[pl]; if (!ids) return;
  if (Object.values(PLACE_ITEMS).flat().every(i => st.done[i])) return;
  const toHub = ids.every(i => st.done[i]); if (!toHub && !(pl === 'corner' && st.done.cat)) return;
  let n = 0; const tryGo = () => { if (SC?.def.id !== pl) return; if (pops.length || $$('.full').length) { if (++n < 15) setTimeout(tryGo, 700); return; }
    if (held) holster(); thorHide(); if (toHub) { NAV.back = null; toHub2(); } else $('#cornerOut')?.click(); };
  setTimeout(tryGo, 1500); }
// round 21 (item 5, Jonatan 2026-12-09): a place says what is left. The clue is the text the tray's "?" gives (U.tray.clue + where, or the found-line), its pin pulses, and Thor says it after 12 s idle (15 s on the square).
const PIN_OF = { restaurant: { candle: 'candle', bulbs: 'gen', cat: 'corner' }, corner: { cat: 'cat' }, street: { car: 'car', sign: 'sign' }, room: { moon: 'moon', plankton: 'jar' } };
const PLACE_OF = { candle: 'restaurant', bulbs: 'restaurant', cat: 'restaurant', car: 'street', sign: 'street', moon: 'room', plankton: 'room' };
function nextOpen(ids) { const open = ids.filter(i => !st.done[i] && !(i === 'candle' && st.found.candle)); return open.find(i => st.found[i]) || open[0] || null; } // what she is in the middle of first, then what she has not found
function clueFor(id, hub) { const T = U.tray, it = ITEMS[id]; if (!it) return '';
  if (hub) return tpl(T.clue, { where: C.p1.hub.enter[TRAY_WHERE[id]] }); // on the square: the tray's clue, pointing to the place
  if (id === 'sign' && !st.found.car) return clueFor('car'); // round 22 (Jonatan 2026-12-10: thor ready for every situation): the sign found before the car: the car's clue, never "now guess"
  if (!st.found[id]) return tpl(T.clue, { where: it.where || it.label });
  if (!st.guesses[id]) return id === 'bulbs' ? `${T.found} ${it.hint}` : T.found;
  return it.beforeAfter || it.hint || ''; }
let lastTouch = Date.now(); stage.addEventListener('pointerdown', () => { lastTouch = Date.now(); }, true); // round 22 (Jonatan 2026-12-10: thor ready for every situation): when the pupil last touched the scene (the jar's idle hints)
let clueIdle = null; stage.addEventListener('pointerdown', () => clueIdle?.reset(12000)); // any click on the scene restarts the idle count
function placeClue(S, o = {}) { if (SC !== S || S.gone) return; const pl = S.def.id, ids = pl === 'corner' ? ['cat'] : PLACE_ITEMS[pl]; if (!ids) return; const id = nextOpen(ids); if (!id) return;
  const t = clueFor(id); $$('.hot.pulse', S.hotL).forEach(b => b.classList.remove('pulse')); S.hot(PIN_OF[pl]?.[id === 'sign' && !st.found.car ? 'car' : id])?.classList.add('pulse'); // round 22: the sign found before the car: the car's pin pulses
  if (t && (o.force || !chipHint)) chipTell(t); clueIdle?.cancel(); if (!t) return;
  const say = () => { if (SC === S && !S.gone && !pops.length && dock.hidden) thor(t); }; clueIdle = idleHint(12000, say); }
// round 22 (Jonatan 2026-12-10: thor ready for every situation): after a free meter reading in a place with an open find, the task line shows that place's clue (no Thor bubble)
function placeChip(S) { if (SC !== S || S.gone) return; const pl = S.def.id, ids = pl === 'corner' ? ['cat'] : PLACE_ITEMS[pl]; if (!ids) return; const id = nextOpen(ids); if (!id) return; const t = clueFor(id); if (t) chipTell(t); }
let lastBA = null; const baTxt = (a, b, L = P1.beforeAfterT) => (lastBA = { a, b, L }, ` (${L[0]}: ${fmtLux(a)} ${P1.beforeAfterT[2]} · ${L[1]}: ${fmtLux(b)} ${P1.beforeAfterT[2]})`); // boxes named by the state of the light (Jonatan 2026-11-19: "with lights / no lights"), P1.baLabels // the two readings, as the doc asks
const near = (p, x, y, r) => Math.hypot(p.x - x, (p.y - y) * 9 / 16) < r;
const fall = (d, k) => 1 / (1 + (d / k) ** 2);

// ---------- the opening ----------
beat('p0.film', 'p0', async () => { chrome(false); if (FILMOK[INTRO.mp4]) await introFilm({ keepHud: true }); await film({ ...P0.film, fadeIn: true }); }); // round 20f (Jonatan 2026-11-22: 'After the fly-in'): intro → fly into the studio screen → the problem film 'העיר בצל' (its own skip) → the question
// ---------- round 20 (Jonatan 2026-11-22: "i need this video as introduction to the game"; "when last frame of video ends we use that same screen in the frame to start our built game") ----------
// The game-show intro plays; its last frame holds; the studio screen's summer picture fades into the live 3D square (the host stays in front: a cut-out mask,
// raw/intro/hostcut.py); then the camera pushes into the screen until the game fills the view. Skip = the same, shorter. Reduced motion: a plain cross-fade.
// The screen's corners were measured on the 1920x1080 last frame (a slight perspective quad); the canvas is mapped into it with a CSS homography.
const INTRO = { mp4: 'films/intro.mp4', last: 'films/intro-last.webp', hole: 'films/intro-hole.webp', ar: 16 / 9, quad: [[.19010, .11481], [.76615, .15741], [.76979, .73796], [.18542, .74630]] };
function homog(src, dst) { const M = [], b = []; for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = dst[i]; M.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); M.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); }
  for (let c = 0; c < 8; c++) { let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; [b[c], b[p]] = [b[p], b[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k < 8; k++) M[r][k] -= f * M[c][k]; b[r] -= f * b[c]; } }
  return [...b.map((v, i) => v / M[i][i]), 1]; }
const mul3 = (a, b) => [0, 1, 2].flatMap(r => [0, 1, 2].map(c => a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]));
const inv3 = m => { const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = -(d * i - f * g), Cc = d * h - e * g, det = a * A + b * B + c * Cc; return [A, -(b * i - c * h), b * f - c * e, B, a * i - c * g, -(a * f - c * d), Cc, -(a * h - b * g), a * e - b * d].map(x => x / det); };
const css3 = m => { const n = m.map(x => x / m[8]); return `matrix3d(${n[0]},${n[3]},0,${n[6]},${n[1]},${n[4]},0,${n[7]},0,0,1,0,${n[2]},${n[5]},0,1)`; };
async function introFilm(opt = {}) {
  closePops(); thorHide(); hud.hidden = true; tbx.hidden = true; let skipped = false;
  const f = document.createElement('div'); f.className = 'film'; app.append(f);
  f.innerHTML = `<video src="${INTRO.mp4}" playsinline preload="auto"></video><div class="acts"><button class="btn light" id="fSkip">${esc(P0.film.skip)}</button></div>`;
  const v = $('video', f); v.muted = vMuted() || VO.on === false; // the game's sound switch and ?muted
  await new Promise(r => { v.onended = r; v.onerror = r; $('#fSkip', f).onclick = () => { skipped = true; r(); }; filmPlay(v, f); }); // a blocked autoplay gets the big play button (core.js filmPlay)
  window.__intro = { ended: !skipped, skipped, t: +v.currentTime.toFixed(1) }; REC.film(INTRO.mp4, 'intro', v.currentTime, v.duration, skipped);
  // the studio's last frame, in the same box as the film (object-fit: contain), over the live game; the game's canvas is mapped into the studio screen
  const vw = innerWidth, vh = innerHeight, bw = Math.min(vw, vh * INTRO.ar), bh = bw / INTRO.ar, bx = (vw - bw) / 2, by = (vh - bh) / 2, Q = INTRO.quad.map(([x, y]) => [bx + x * bw, by + y * bh]);
  const root = document.createElement('div'); root.className = 'intro3'; root.innerHTML = `<div class="box" style="left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px"><img class="hole" src="${INTRO.hole}" alt=""><img class="last" src="${INTRO.last}" alt=""></div>`;
  document.body.append(root); await Promise.all($$('img', root).map(i => i.decode().catch(() => {})));
  v.pause(); f.remove(); await bootWait(); try { await Promise.race([W3.go('square'), wait(2500)]); } catch {}
  const gl = $('#gl'), Hc = homog([[0, 0], [vw, 0], [vw, vh], [0, vh]], Q), Hi = inv3(Hc), last = $('.last', root);
  const done = () => { gl.style.transform = gl.style.transformOrigin = ''; root.remove(); if (!opt.keepHud) hud.hidden = false; };
  if (RM) { await gsap.to(root, { autoAlpha: 0, duration: .6 }).then(); done(); return; } // reduced motion: a cross-fade, no push-in
  gl.style.transformOrigin = '0 0'; gl.style.transform = css3(Hc);
  const S = skipped ? .45 : 1; await wait(500 * S);
  await gsap.to(last, { autoAlpha: 0, duration: 1.2 * S, ease: 'power1.inOut' }).then(); // the summer picture in the screen fades into the winter square (the bridge)
  await wait(600 * S);
  const o = { p: 0 }, I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  await gsap.to(o, { p: 1, duration: 2.4 * S, ease: 'power2.inOut', onUpdate: () => { const e = o.p, A = I3.map((x, i) => x * (1 - e) + Hi[i] / Hi[8] * e);
    root.style.transformOrigin = '0 0'; root.style.transform = css3(A); gl.style.transform = css3(mul3(A, Hc)); root.style.opacity = String(Math.max(0, Math.min(1, (0.7 - e) / 0.3))); } }).then(); // the host and the studio pass by as we enter the screen
  done();
}
// the first idea by voice (Nitzan: "אפשר גם להקליט בקול במקום לכתוב"): up to 60 s, stop and record again, the clip kept in IndexedDB
// no microphone, a refused one, or a test run (?muted): the button hides and typing still works
function recorder(p, change) {
  const b = $('#recB', p), au = $('#recA', p), tm = $('#recT', p), face = k => ico(k) + `<span>${esc(P0.idea.voiceHint)}</span>`; let blob = MEDIA['idea-voice'] || null, isNew = false, mr = null, iv = 0, stopped = null;
  if (vMuted() || !navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) b.hidden = true;
  const show = () => { if (!blob) return; au.src = isNew ? URL.createObjectURL(blob) : mediaSrc('idea-voice'); au.hidden = false; b.setAttribute('aria-label', U.recAgain); };
  show();
  const stop = () => { if (mr && mr.state !== 'inactive') mr.stop(); };
  b.onclick = async () => {
    if (mr && mr.state === 'recording') { stop(); return; }
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { b.hidden = true; return; }
    vStop(); au.pause(); const parts = []; mr = new MediaRecorder(stream); mr.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
    stopped = new Promise(r => mr.onstop = () => { clearInterval(iv); stream.getTracks().forEach(x => x.stop()); b.classList.remove('on'); b.innerHTML = face('mic'); tm.textContent = ''; b.setAttribute('aria-label', U.recStart); if (parts.length) { blob = new Blob(parts, { type: mr.mimeType || 'audio/webm' }); isNew = true; } show(); change(); r(); });
    const t0 = Date.now(); mr.start(); b.classList.add('on'); b.innerHTML = face('stop'); b.setAttribute('aria-label', U.recStop); au.hidden = true;
    iv = setInterval(() => { const s = Math.min(60, Math.floor((Date.now() - t0) / 1000)); tm.textContent = `0:${String(s).padStart(2, '0')} / 1:00`; if (s >= 60) stop(); }, 250);
  };
  return { has: () => !!blob, async done() { if (mr && mr.state === 'recording') { stop(); await stopped; } au.pause(); if (blob && isNew) await mediaPut('idea-voice', blob); } };
}
// the text gate shared by the first idea and the end comparison's "because" box (2026-12-08)
const textOk = s => { s = s.trim(); const letters = s.replace(/[^\p{L}\p{N}]/gu, ''); return letters.length >= 3 && new Set(letters).size >= 2 && !/^(אני )?(ממש )?לא (יודע|יודעת|בטוח|בטוחה)( בכלל)?[.!]*$|^אין לי מושג[.!]*$|^(i )?don'?t know[.!]*$|^idk$/i.test(s); };
beat('p0.idea', 'p0', async () => {
  scene({ id: 'hub0', place: 'square' }); chrome(true); setTitle(P0.title, P0.sub); trayShow(null);
  await bigQ(P0.bigQ.tag, C.question, P0.bigQ.btn); await mediaReady;
  const p = pop(`<h3>${esc(P0.idea.title)}</h3><p>${esc(P0.idea.lead)}</p><textarea class="idea" id="ideaT" placeholder="${esc(P0.idea.ph)}" aria-label="${esc(P0.idea.title)}">${esc(st.idea)}</textarea><div class="rec"><button class="btn rb" id="recB">${ico('mic')}<span>${esc(P0.idea.voiceHint)}</span></button><span class="rt" id="recT"></span><audio class="clip" id="recA" controls preload="none" hidden></audio></div><p class="hint" id="ideaNeed" hidden>${esc(P0.idea.need)}</p><div class="row"><button class="btn primary" id="ideaGo" ${st.idea || MEDIA['idea-voice'] ? '' : 'disabled'}>${esc(U.saveJournal)}</button></div>`, { wide: true, noX: true });
  let relaxed = false; const t = $('#ideaT', p), R = recorder(p, () => ok()), ideaOk = textOk, ok = () => { const good = ideaOk(t.value) || R.has(); $('#ideaGo', p).disabled = !(good || (relaxed && /[\p{L}\p{N}]/u.test(t.value))); $('#ideaNeed', p).hidden = good || !t.value.trim(); }; t.oninput = ok; t.focus(); setTimeout(() => { relaxed = true; ok(); }, 20000); /* never block a child for good: 20 s after the card opens, any text with a letter or digit can be saved */
  await clickOn(p, '#ideaGo'); await R.done(); st.idea = t.value.trim(); save(); REC.ev('idea', { text: st.idea.slice(0, 600), voice: R.has() ? 1 : 0, clip: R.has() ? REC.clip('idea', MEDIA['idea-voice']) : '' }); p.close(); journal('idea'); jWrite('idea');
  await line(P0.idea.saved); closeJournal(); thorHide();
});

// ---------- the square (hub) ----------
// the square in 3D: the hot spots sit on the real houses (café = the restaurant, white house = the grocery, red house, the lane to the street), the moon and the sunlit tops
const V3 = (x, y, z) => new W3.THREE.Vector3(x, y, z);
// on the Atlas square (W3.atlas.on) the houses stand 15-30 m from the camera, not 100 m: the hot spots shrink to match
const HUB3 = () => { const O = W3.outdoor, k = W3.atlas?.on ? .35 : 1; return { restaurant: { p3: O.cafe, r: .75 * k }, grocery: { p3: O.grocery, r: .7 * k }, house: { p3: O.red, r: .7 * k }, street: { p3: O.streetGap || V3(0, W3.H(0, -8.2) + .2, -8.2), r: .38 * k },
  moon: { p3: () => W3.world.moon.position, px: 30 }, peaks: { p3: V3(-6, W3.H(-6, -66) + 4, -66), r: 9 } }; };
let hintShown = false;
function dragHint() { if (hintShown) return; hintShown = true; const h = document.createElement('div'); h.className = 'hint3d'; h.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" style="vertical-align:-4px;margin-inline-end:6px" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 12h10M7 12l3-3M7 12l3 3M17 12l-3-3M17 12l-3 3"/></svg>גוררים כדי להסתכל מסביב`; document.body.append(h); let gone = false, down = null; const off = () => { if (gone) return; gone = true; removeEventListener('pointerdown', pd, true); removeEventListener('pointermove', pm, true); h.style.opacity = 0; setTimeout(() => h.remove(), 700); }, pd = e => { down = [e.clientX, e.clientY]; }, pm = e => { if (down && e.buttons && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) off(); }; addEventListener('pointerdown', pd, true); addEventListener('pointermove', pm, true); setTimeout(off, 8000); /* 2026-12-08: it goes after the first drag of the view, or 8 s after it first shows */ }
function hubScene(mode) { // mode: 'roam' (small popups only) | 'explore' (doors into the scenes) | 'boom'
  NAV.back = null; setTitle(P1.title, P1.sub); const HB = HUB3();
  const HUBITEM = { restaurant: ['candle', 'bulbs', 'cat'], street: ['car', 'sign'], house: ['moon', 'plankton'], moon: ['moon'] };
  const hots = P1.hub.roam.map(r => ({ id: r.id, label: r.label, ...HB[r.id], item: mode === 'explore' ? HUBITEM[r.id] : null, on: (b, S) => hubClick(r, b, S, mode) }));
  hots.push({ id: 'sqmid', measure: true, label: P1.measure.where, p3: V3(0, W3.H(0, 1.5) + .02, 1.5), r: .5, min: 30, show: () => held === 'meter', on: () => {} }); // where to measure the square
  const lux = (S, x, y) => { const h = W3.pick(x, y, stage); if (!h) return 0.4; const d = h.point.distanceTo(W3.outdoor.cafe); return 1.6 + (d < 1.6 ? 6 * (1 - d / 1.6) : 0); };
  const S = scene({ id: 'hub', place: mode === 'boom' ? 'squareBoom' : 'square', hots, lux,
    onTool: (k, p, S) => { if (k === 'meter' && S.s.measuring) { S.s.measuring(p); return true; } return false; } });
  W3.outdoor.smoke(mode === 'boom'); dragHint(); chipTell(''); // back on the square: the mission line again
  if (mode === 'explore') oneLeft(S);
  // round 21 (item 5): on the square with finds left, the doors of places that still have open finds pulse, and after 15 s idle Thor says the tray clue of the next open find
  if (mode === 'explore') S.arrived.then(() => { if (SC !== S || S.gone) return; const left = P1IDS.filter(id => !st.done[id] && !(id === 'candle' && st.found.candle)); if (!left.length) return;
    for (const [door, pl] of [['restaurant', 'restaurant'], ['street', 'street'], ['house', 'room']]) if (left.some(id => PLACE_OF[id] === pl)) S.hot(door)?.classList.add('pulse');
    const id = nextOpen(P1IDS), t = id && left.length > 1 ? clueFor(id, true) : ''; clueIdle?.cancel(); if (t) clueIdle = idleHint(15000, () => { if (SC === S && !S.gone && !pops.length && dock.hidden) thor(SWON && SW.out ? (swBackHint() || t) : walkHint(t, TRAY_WHERE[id])); }); }); // round 6 (B): with the side it is on; out in the valley, the way back
  // round 20 (bots sat 6 minutes here without knowing what to press): after 20 s with nothing open, the nearest door that still has an open light pulses
  if (mode === 'explore') { const nudge = () => { if (SC !== S) return; const go = ['restaurant', 'street', 'house'].find(id => HUBITEM[id].some(i => !st.done[i])), h = go && S.hot(go);
      if (h && !document.querySelector('.pop')) { const had = h.classList.contains('pulse'); /* round 21 (item 5): the door of a place with open finds pulses from the arrival; the nudge then only adds the hint boxes */ h.classList.add('pulse'); if (!had) setTimeout(() => h.classList.remove('pulse'), 4500); const hb = $$('#tray button.slot:not(.found)'); hb.forEach(x => x.classList.add('nudge')); setTimeout(() => hb.forEach(x => x.classList.remove('nudge')), 2400); /* 2026-12-08: the hint boxes pulse once with the door */ } S.timer(nudge, 25000); }; S.timer(nudge, 20000); }
  return S;
}
// one light left (Jonatan 2026-11-22: "got 6/7"): the task line says which one and where, its place on the square and its tray picture pulse, Thor says it once
let oneLeftSaid = false;
function oneLeft(S) { const left = P1IDS.filter(id => !st.done[id]); if (left.length !== 1) return; const id = left[0], w = TRAY_WHERE[id], t = tpl(st.found[id] ? P1.oneLeft : P1.oneLeftQ, { item: ITEMS[id].label, where: P1.oneLeftWhere[w] });
  S.arrived.then(() => { if (SC !== S || S.gone) return; chipTell(t); S.hot(w)?.classList.add('pulse'); $(`#tray .slot[data-id="${id}"]`)?.classList.add('pulse'); if (!oneLeftSaid) { oneLeftSaid = true; thor(t, { pose: 'point' }); } });
}
function hubClick(r, b, S, mode) {
  if (S.s.measuring) { chipTell(P1.measure.do); return; } // round 20: while the meter is waiting for its reading, a star does not open a card on top of it
  if (S.s.roamSeen) S.s.roamSeen.add(r.id);
  if (mode === 'explore' && r.id === 'moon' && !st.done.moon) { pop(`<h3>${esc(r.label)}</h3><p>${esc(r.text)}</p><p class="hint">${esc(IT.moon.binocHint)}</p>`, { at: b }); const h = S.hot('house'); if (h && !RM) gsap.fromTo(h, { scale: 1.25 }, { scale: 1, duration: .9, ease: 'elastic.out(1,.3)' }); return; } // the moon from the square: a hint toward the room, no flight in (Jonatan 2026-11-19)
  if (mode === 'explore' && ['restaurant', 'street', 'house'].includes(r.id)) return go({ restaurant: restaurant, street: street, house: room }[r.id]);
  if (mode === 'boom' && r.id === 'grocery') return S.s.boomFound?.();
  pop(`<h3>${esc(r.label)}</h3><p>${esc(r.text)}</p>` + (mode === 'explore' && r.id === 'grocery' ? `<p class="hint">${esc(P1.hub.enter.grocery)}</p>` : ''), { at: b });
}
// a scene stack: entering a place remembers the way back
let hubMode = 'explore', hubBack = null; /* merge build 2026-12-10: hubBack = the walking square (flow/walk.js), set while it waits for her */ const toHub = () => { if (hubBack) return hubBack(); hubScene(hubMode); p1Tray(); };
const go = fn => { closePops(); chipTell(''); /* round 21: the square's line does not follow her into the place */ fn(); const S = SC, out = () => { closePops(); toHub(); }; NAV.back = () => leaveAsk(S, out); };
// round 22 (Jonatan 2026-12-10, his pick "Thor says it"): leaving a place while its finds still wait, Thor asks first: stay or leave anyway; the waiting pins pulse.
// A second Back while he asks leaves at once. Places whose finds are all done, and the step after all seven, go out with no question.
function leaveAsk(S, out) { const pl = S?.def.id, open = hubMode === 'explore' && SC === S && !S.gone ? (PLACE_ITEMS[pl] || []).filter(i => !st.done[i] && !(i === 'candle' && st.found.candle)) : [];
  if (!open.length || thorWait) return out();
  if (held) holster(); for (const i of open) { const pin = PIN_OF[pl]?.[i]; if (pin) S.hot(pin)?.classList.add('pulse'); }
  NAV.back = () => { thorHide(); out(); }; REC.ev('leaveAsk', { pl, open: open.length });
  thor(P1.leave.t, { btns: [P1.leave.stay, P1.leave.go], pose: 'point' }).then(i => { if (SC !== S || S.gone) return; thorHide(); REC.ev('leaveAns', { pl, stay: i === 0 }); if (i === 1) return out(); NAV.back = () => leaveAsk(S, out); setTimeout(() => SC === S && !S.gone && placeClue(S, { force: true }), 600); }); }

beat('p1.roam', 'p1', async () => {
  const S = hubScene('roam'); S.s.roamSeen = new Set(); chrome(true); trayShow(null); thorHide();
  await Promise.race([S.arrived, wait(700)]); await wait(RM ? 100 : 150); // Thor comes in about 1 s after the square appears (Jonatan 2026-11-22: "no need for that waiting"; was 10 s of free looking); we can still look around while he talks
  closePops(); const I = P1.intro;
  await thorJumpIn(I[0].t, { btns: [I[0].b] }); await line(I[1].t, I[1].b, 'think'); await line(I[2].t, I[2].b, 'cheer');
  await giveTool('meter', $('.av', dock)); thorHide();
});

// the lux meter, hands-on: drag it from the dark bulb to the sun; the labels appear as it passes them; the honest log scale and the real proportion
beat('p1.lux', 'p1', async () => {
  hubScene('roam'); const L = P1.lux, lo = -1, hi = 5; // the track runs 10^-1 … 10^5 lux
  const f = full(`<button class="x" id="lmX" aria-label="${esc(U.close)}">X</button><h2>${esc(L.title)}</h2><p>${md(L.text)}</p><p><b>${esc(L.do)}</b></p>
    <div class="lm"><div class="track" id="trk"><img class="end" src="${A('i-bulb')}" alt="נורה כבויה" style="left:-38px;filter:grayscale(1) brightness(.45)"><img class="end" src="${A('sun-icon')}" alt="שמש" style="left:calc(100% + 38px)">
      <div class="ticks">${[-1, 0, 1, 2, 3, 4, 5].map(e => `<span style="left:${(e - lo) / (hi - lo) * 100}%">${e < 0 ? '0.1' : (10 ** e).toLocaleString('en-US')}</span>`).join('')}</div>
      <div class="probe" id="prb" style="left:0%" role="slider" tabindex="0" aria-label="${esc(L.title)}" aria-valuemin="0.1" aria-valuemax="100000"><span class="r" id="prbR">0.1 lx</span><img src="${A('t-meter')}" alt=""></div></div>
    <div class="lbls">${L.marks.map((m, i) => `<span class="lbl" data-i="${i}" style="left:${Math.min(92, Math.max(8, (Math.log10(m.lux) - lo) / (hi - lo) * 100))}%">${esc(m.t)}</span>`).join('')}</div>
    <p style="font-size:15px;margin:0">${esc(L.scale)}</p><div class="real" id="real" hidden><b>${esc(L.realT)}</b>${L.real.map(r => `<span>${esc(r.t)} · <b style="direction:ltr;unicode-bidi:isolate">${fmtLux(r.lux)} lx</b></span><div class="bar"><i style="width:${Math.max(.6, r.lux / 1000)}%"></i></div>`).join('')}</div></div>
    <div class="row" style="display:flex;justify-content:center"><button class="btn primary" id="lmGo" disabled>${esc(L.btn)}</button></div>`, 'narrow');
  const trk = $('#trk', f), prb = $('#prb', f), seen = new Set(); let prevLg = lo; /* bug 3 (2026-12-06): a label counts as seen when the probe passed it between two moves, not only when it stopped next to it; one fast drag to the sun skipped two labels and left the button disabled */
  const set = frac => { frac = Math.max(0, Math.min(1, frac)); prb.style.left = frac * 100 + '%'; const lux = 10 ** (lo + frac * (hi - lo)); $('#prbR', f).textContent = fmtLux(lux) + ' lx'; prb.setAttribute('aria-valuenow', Math.round(lux));
    const lg = Math.log10(lux), from = Math.min(lg, prevLg) - .35, to = Math.max(lg, prevLg) + .35; prevLg = lg;
    L.marks.forEach((m, i) => { const ml = Math.log10(m.lux); if (ml > from && ml < to && !seen.has(i)) { seen.add(i); const el = $(`.lbl[data-i="${i}"]`, f); el.classList.add('on'); if (!RM) gsap.fromTo(el, { y: 10, scale: .8 }, { y: 0, scale: 1, duration: .4, ease: 'back.out(2)' }); } });
    if (seen.size === L.marks.length && $('#real', f).hidden) { $('#real', f).hidden = false; $('#lmGo', f).disabled = false; if (!RM) gsap.from($$('#real .bar i', f), { width: 0, duration: 1.2, stagger: .3 }); } };
  prb.ondragstart = e => e.preventDefault(); prb.onpointerdown = e => { e.preventDefault(); prb.setPointerCapture(e.pointerId); const r = trk.getBoundingClientRect(); const mv = ev => set((ev.clientX - r.left) / r.width); prb.onpointermove = mv; prb.onpointerup = () => prb.onpointermove = null; };
  trk.onclick = e => { if (e.target.closest('.probe')) return; const r = trk.getBoundingClientRect(); set((e.clientX - r.left) / r.width); };
  prb.onkeydown = e => { const v = parseFloat(prb.style.left) / 100; if (e.key === 'ArrowLeft') set(v - .04); if (e.key === 'ArrowRight') set(v + .04); };
  await Promise.race([clickOn(f, '#lmGo'), clickOn(f, '#lmX')]); f.close();
});

beat('p1.measure', 'p1', async () => {
  const S = hubScene('roam'); const M = P1.measure;
  await thor(M.ask, { btns: [M.btn] }); draw('meter'); thor(M.do);
  const lux = await new Promise(r => S.s.measuring = p => r(S.luxAt(p.x, p.y)));
  S.s.measuring = null; measure(M.where, lux); await line(tpl(M.after, { lux: fmtLux(lux) })); holster(); thorHide();
});

async function p1Mission() { const M = P1.mission;
  if (!P1IDS.some(id => st.found[id])) { hubScene('roam'); const p = pop(`<h3>${esc(M.title)}</h3>${M.text.map(t => `<p>${esc(t)}</p>`).join('')}<div class="tray" style="justify-content:center">${P1IDS.map(() => '<span class="slot" style="color:var(--navy);border-color:var(--edge)">?</span>').join('')}</div><div class="row"><button class="btn primary" id="mGo">${esc(M.btn)}</button></div>`, { noX: true });
    await clickOn(p, '#mGo'); p.close(); } }
beat('p1.explore', 'p1', async () => {
  hubMode = 'explore'; const M = P1.mission; await p1Mission();
  hubScene('explore'); p1Tray(); thorHide(); taskChip(M.chip || M.title);
  await new Promise(r => { const iv = setInterval(() => { if (P1IDS.every(id => st.done[id])) { clearInterval(iv); r(); } }, 400); });
  await p1AllFound();
});
async function p1AllFound() {
  await wait(600); closePops(); holster(); hubMode = 'explore'; NAV.back = null; hubScene('explore'); p1Tray(); thorHide();
  // the end of the step, said clearly (Jonatan 2026-11-22: "didnt notice if there was an end level notification"): a big card with all seven lights ticked
  const f = full(`<div style="text-align:center"><svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="#b0bc22" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7 12.5l3.2 3.2L17 9"/></svg>
    <h2 id="afT">${esc(P1.allFoundT)}</h2><p>${esc(P1.allFound)}</p><div class="afRow" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:14px 0">${P1IDS.map(id => `<span class="afI" style="position:relative;width:56px;height:56px;border-radius:12px;border:2px solid #b0bc22;background:#fffbe9;display:grid;place-items:center"><img src="${A(ITEMS[id].icon)}" alt="${esc(ITEMS[id].label)}" style="width:42px;height:42px"><svg viewBox="0 0 24 24" width="20" height="20" style="position:absolute;bottom:-6px;inset-inline-start:-6px;background:#b0bc22;border-radius:50%" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 12.5l4 4L18 8"/></svg></span>`).join('')}</div>
    <div class="row" style="display:flex;justify-content:center"><button class="btn primary" id="afGo">${esc(U.next)}</button></div></div>`, 'narrow');
  if (!RM) { gsap.from($$('.afI', f), { scale: 0, rotate: -30, stagger: .09, duration: .5, ease: 'back.out(2.4)', delay: .25 }); gsap.from('#afT', { y: 16, autoAlpha: 0, duration: .5, delay: .1 }); }
  await clickOn(f, '#afGo'); f.close();
}

// ---------- the restaurant (the café): candle, bulbs + generator, the torch, the dark nook with the cat — a real 3D room ----------
function restaurant() {
  const RT = P1.restaurant, R3 = W3.rooms.restaurant, s0 = { bulbs: [1, 1, 1], candle: 1, gen: 1, unplugged: false, measured: {} };
  const lit = s => s.gen ? s.bulbs.reduce((a, b) => a + b, 0) / 3 : 0;
  const pop1 = (h, b) => pop(`<h3>${esc(h.label)}</h3><p>${esc(h.text)}</p>`, { at: b });
  const hots = [
    ...R3.bulbAt.map((p, i) => ({ id: 'bulb' + i, item: 'bulbs', label: IT.bulbs.label, lab: i === 1, p3: p, r: .17, round: true, on: (b, S) => bulbClick(i, b, S) })),
    { id: 'candle', item: 'candle', measure: true, label: IT.candle.label, p3: () => R3.ringAt || R3.candleAt, r: .16, on: (b, S) => candleClick(b, S) }, /* 2026-12-09: the marker sits beside the flame (the new engine's ringAt); the reading still uses candleAt */
    { id: 'gen', item: 'bulbs', label: RT.gen.label, p3: () => R3.genAt, r: .42, on: (b, S) => genClick(b, S) },
    ...(st.tools.torch ? [] : [{ id: 'torch', todo: true, label: RT.torch.label, p3: R3.torchAt, r: .15, on: async (b, S) => { S.dropHot('torch'); if (R3.torchModel) R3.torchModel.visible = false; const p = pop(`<h3><img src="${A('t-torch')}" alt="">${esc(RT.torch.label)}</h3><p>${esc(RT.torch.text)}</p>`, { at: b }); await giveTool('torch', b); setTimeout(() => p.close(), 1400); if (S.s.wantNook && SC === S && !S.gone) setTimeout(() => SC === S && enterNook(), 1500); /* round 21: the torch is taken: into the nook by itself */ } }]),
    { id: 'corner', item: 'cat', label: RT.corner.label, p3: R3.cornerAt, r: .55, on: (b, S) => { if (!st.tools.torch) { S.s.wantNook = true; chipTell(IT.cat.hintTorch); S.hot('torch')?.classList.add('pulse'); return; } /* round 21: the dark nook needs the torch first: do not enter */ enterNook(); } }
  ];
  const enterNook = () => { closePops(); if (S) S.s.wantNook = false; corner(); NAV.back = () => { closePops(); go(restaurant); }; }; // the plates, window and kitchen cards were taken out: a click there gave no knowledge, story or fun (Jonatan 2026-11-19); texts stay in p1.json
  if (st.tools.torch && R3.torchModel) R3.torchModel.visible = false;
  const spot = () => R3.candleAt.clone().add(V3(.3, -.08, 0)); // the reading spot: on the table, 30 cm from the flame (2026-11-19: at the flame the candle drowned the bulbs, 85 → 84)
  const where3 = p => { const nC = p.distanceTo(R3.candleAt) < .45, nB = !nC && R3.bulbAt.some(b => Math.hypot(p.x - b.x, p.z - b.z) < .9 && p.y < 1.3); return { nC, nB }; };
  const S = scene({ id: 'restaurant', place: 'restaurant', next: 2, go: { via: [[3.9, -6.75, Math.PI + .1, .02]] }, hots,
    lux: (S, x, y) => { const h = W3.pick(x, y, stage); return h ? R3.luxAt(h.point) : .2; }, // round 21: the candle has no experiment of its own any more; a meter click here is a free reading
    onTool: (k, p, S, e, hot) => { if (k !== 'meter') return false;
      const h = W3.pick(p.x, p.y, stage), pt3 = hot?.id === 'candle' ? spot() : h ? h.point : R3.windowAt, { nC, nB } = where3(pt3); const lux = R3.luxAt(pt3); // a click on the candle's ring measures at the candle
      const where = nC ? IT.candle.where : nB ? IT.bulbs.where : RT.window ? P1.restaurant.decor[1].label : '';
      measure(`${where || 'במסעדה'}${S.s.gen && lit(S.s) > 0 ? '' : ' (נורות כבויות)'}`, lux, nB ? 'bulbs' : null); placeChip(S); /* round 22 (Jonatan 2026-12-10: thor ready for every situation): a free reading: the place's clue in the task line */ return true; },
    enter: S => { S.s = s0; R3.s = s0; R3.dimNook = false; R3.setLights(); }, leave: () => readout(false) });
  const upd = () => { R3.setLights(); S.s.check?.(); };
  const genOffTxt = () => `${RT.gen.label}: ${IT.bulbs.plug}`;
  // round 21 (2026-12-09, Jonatan: "lights use the generator only, no turn on/off with the lights ... candle not necessary, skip"): the bulbs are never switched by a tap; the candle has no experiment of its own
  // (it is found with its story and saved together with the bulbs' finding); the generator is brought to the front, unplugging shows the dark room again with the candle burning.
  const pulseGen = () => { if (!st.done.bulbs) S.hot('gen')?.classList.add('pulse'); };
  const pointToGen = () => { if (st.done.bulbs) return; chipTell(S.s.gen ? IT.bulbs.hint : genOffTxt()); pulseGen(); };
  function bulbClick(i, b, S) { found('bulbs', b); pointToGen(); }
  function candleClick(b, S) { if (!st.found.candle) { found('candle'); pop(head(ITEMS.candle), { at: b }); } pointToGen(); } // the story card of a found item, no guess, no measuring
  let prevBack = null, gcard = null; const gHide = on => S.hotL.classList.toggle('gclose', on);
  const sideOf = () => sidePos(S.hot('gen'));
  async function genOut(sayBack) { if (!S.s.gclose || S.s.moving) return; S.s.moving = true; S.s.gclose = false; NAV.back = prevBack; await W3.go('restaurant', { dur: .9 }); gHide(false); S.s.moving = false; if (sayBack) pointToGen(); } // back to the room view
  async function genIn() { if (S.s.gclose || S.s.moving) return; S.s.moving = true; closePops(); prevBack = NAV.back; NAV.back = () => { gcard?.close?.(); genOut(true); }; gHide(true);
    const g = R3.genAt, c = W3.world.camera.position, lx = g.x - c.x, lz = g.z - c.z, ll = Math.hypot(lx, lz) || 1, aim = g.clone(); aim.x += -lz / ll * .55; aim.z += lx / ll * .55; // the generator stands left of the middle: the card opens on the right, away from it
    S.s.gclose = true; await W3.closeTo(aim, { dist: 2.1, fov: 42, lift: .45 }); S.s.moving = false; if (S.gone) return; genCard(); }
  function genCard() { if (S.gone) return; gcard?.close?.(); const G = RT.gen;
    const p = gcard = pop(`<h3><img src="${A('generator')}" alt="">${esc(G.title)}</h3>${G.lines.map(l => `<p style="font-size:17px">${md(l)}</p>`).join('')}<div class="row"><button class="btn sun" id="plug">${esc(S.s.gen ? IT.bulbs.unplug : IT.bulbs.plug)}</button></div>`, { pos: sideOf(), noX: !S.s.gclose });
    p.classList.add('side'); p.place();
    $('#plug', p).onclick = async () => { const btn = $('#plug', p);
      if (S.s.gen) { S.s.gen = 0; S.s.unplugged = true; btn.textContent = IT.bulbs.plug; upd(); chipTell(genOffTxt()); btn.disabled = true; setTimeout(() => { btn.disabled = false; }, RM ? 300 : 2500); // the dark room is looked at for 2.5 s
        if (S.s.gclose) await genOut(false); chipTell(genOffTxt()); }
      else { S.s.gen = 1; btn.textContent = IT.bulbs.unplug; upd(); } }; }
  async function genClick(b, S) { if (S.s.moving) return;
    if (!st.found.bulbs) { await findAndGuess('bulbs', b); if (!st.guesses.bulbs) return; }
    if (!st.guesses.bulbs) { await guessWith(ITEMS.bulbs, b); if (!st.guesses.bulbs) return; }
    if (st.done.bulbs) return; S.hot('gen')?.classList.remove('pulse');
    if (S.s.gclose) { if (!gcard || !pops.includes(gcard)) genCard(); return; }
    if (!S.s.gen) { genCard(); return; } // already in the room view and unplugged: the card at the side again
    await genIn(); }
  // the candle is saved together with the bulbs' finding: its tray picture and tick, its result and journal line, and its finding card without a card (no meter was used)
  function saveCandle() { if (st.done.candle) return; found('candle'); finish('candle'); result(ITEMS.candle, IT.candle.result, true);
    const I = EV.items.candle, starter = I.starter || EV.starter, glue = starter.endsWith('ש') ? '' : ' ', n = Object.keys(st.cards ||= {}).length + 1;
    st.cards.candle = { n, d: evD('candle'), miss: 0, auto: 1, line: starter + glue + I.s[0] + I.gaps[0].o[0] + I.s[I.s.length - 1] }; note(ITEMS.candle); save(); jWrite('result', 'candle'); }
  S.s.check = async () => { // the bulbs: unplugged once, then plugged back in
    if (st.guesses.bulbs && !st.done.bulbs && !S.s.busyB && S.s.unplugged && S.s.gen && lit(S.s) > 0) { S.s.busyB = 1; await wait(700); closePops(); await closeItem('bulbs', IT.bulbs.result, S.hot('gen'), null, saveCandle); thorHide(); }
  };
  S.arrived.then(() => setTimeout(() => placeClue(S), 800)); // round 21 (item 5): entering a place with open finds: the clue and the pulse at once
}
// the dark nook, close up: only the torch shows anything, and then only the cat's eyes (they send its light back)
function corner() {
  const CT = IT.cat, R3 = W3.rooms.restaurant; let lastLit = 0, everLit = false, busy = false, hint = null, lastTick = Date.now(), litTotal = 0, litRun = 0, catTick = null, hintT0 = Date.now();
  const S = scene({ id: 'corner', place: 'corner', hots: [{ id: 'cat', tool: 'torch', quiet: true, tip: false, label: P1.restaurant.corner.label, p3: () => R3.catAt.clone().add(V3(0, .22, 0)), r: .42, on: b => ask(b) }],
    enter: S => { R3.dimNook = true; R3.setLights(); }, leave: () => { R3.dimNook = false; R3.setLights(); R3.eyes?.forEach(e => e.material.opacity = 0); outC.remove(); } });
  // a visible way out of the nook (Jonatan 2026-11-18: "cat corner, can't get out"), like the jar close-up's
  const outC = document.createElement('button'); outC.className = 'btn light closeOut'; outC.id = 'cornerOut'; outC.innerHTML = ico('back', 'style="transform:scaleX(-1)"') + esc(U.back); app.append(outC);
  outC.onclick = () => { if (held) holster(); const b = NAV.back; NAV.back = null; b ? b() : (closePops(), go(restaurant)); };
  let flash = 0; // a torch click on the cat (or its eyes) lights the eyes for a moment, like a beam passing over them
  S.def.onTool = (k, p, S2, e, h) => { if (k !== 'torch' || !st.guesses.cat || st.done.cat) return false; const q = W3.project(R3.catAt.clone().add(V3(0, .22, 0)), stage);
    if (h?.id === 'cat' || Math.hypot(p.x - q.x, (p.y - q.y) * .56) < 12) { flash = Date.now(); return true; } return false; };
  // the guess comes before the torch (Jonatan 2026-11-22: "in cat, the השערה was late after i tried... too late"): it opens as we arrive in the nook,
  // a torch taken out before it is put back and the guess asked again, and the eyes never shine back before the guess is saved
  let asking = false;
  async function ask(b) { if (st.guesses.cat || asking) return; asking = true; await findAndGuess('cat', b || S.hot('cat')); asking = false; if (st.guesses.cat) { if (st.tools.torch) swapTool('torch'); /* round 21: the torch comes to hand by itself, no toolbox line */ chipTell(st.tools.torch ? '' : CT.hintTorch); S.hot('cat')?.classList.add('pulse'); startHint(); } }
  if (!st.guesses.cat) { if (held) holster(); S.arrived.then(() => { if (!S.gone && SC === S) ask(); }); }
  toolHooks.push((what, k) => { if (what === 'draw' && k === 'torch' && SC === S && !S.gone && !st.guesses.cat) { holster(); ask(); } });
  const eyeTick = () => { if (S.gone || !R3.eyes) return; const ew = R3.eyeWorld(), hit = held === 'torch' && st.guesses.cat ? Math.max(Date.now() - flash < 1200 ? 1 : 0, ...ew.map(p => W3.torchHits(p, 6))) : 0;
    R3.eyes.forEach(e => { e.material.opacity = Math.min(1, hit * 2.2); e.scale.setScalar(.05 + hit * .05); });
    // round 21 (Jonatan 2026-12-09: the cat did not end): the step closes when the eyes were lit for at least 700 ms in all and then dark for 800 ms, or lit without a break for 3 s (holding the torch on the cat)
    const now = Date.now(), dt = Math.min(100, now - lastTick); lastTick = now;
    if (hit > .05) { lastLit = now; everLit = true; litTotal += dt; litRun += dt; if (!S.s.catSeen) { S.s.catSeen = 1; S.hot('cat')?.classList.remove('pulse'); } } else litRun = 0;
    if (!st.done.cat && st.guesses.cat && everLit && !busy && ((litTotal >= 700 && now - lastLit > 800) || litRun >= 3000)) done(); };
  W3.frame.push(eyeTick); const off = S.leave; S.leave = () => { const i = W3.frame.indexOf(eyeTick); if (i >= 0) W3.frame.splice(i, 1); off(); };
  // round 22 (Jonatan 2026-12-10: thor ready for every situation): the idle hint of the nook is repeatable (it was cancelled for good once any tool was drawn). Torch in hand, no eye lit for 10 s: Thor says cat.hintTorch (the cat has no torch-aim line of its own);
  // not in hand for 12 s: owned, cat.hintDraw and then the torch comes to hand; not owned, cat.hintTorch (where to find one). At most once per 20 s each.
  function startHint() { if (catTick) return; hintT0 = Date.now(); toolHooks.push(what => { if (!S.gone && (what === 'draw' || what === 'holster')) hintT0 = Date.now(); });
    catTick = setInterval(() => { if (S.gone || st.done.cat) return clearInterval(catTick); if (!st.guesses.cat || busy || asking || !thorFree()) return; const idle = Date.now() - Math.max(lastLit, hintT0);
      if (held === 'torch') { if (idle >= 10000) say22('catAim', CT.hintTorch); return; }
      if (idle >= 12000 && due22('catT')) toolStep22('catT', 'torch', CT.hintDraw, CT.hintTorch, false); }, 1000); }
  if (st.guesses.cat && !st.done.cat) startHint();
  S.arrived.then(() => setTimeout(() => placeClue(S), 800)); // round 21 (item 5): entering a place with open finds: the clue and the pulse at once
  async function done() { busy = true; await wait(400); closePops(); await closeItem('cat', CT.result, S.hot('cat')); thorHide(); }
}

// ---------- the end of the street (a walk up the lane and along the north street): the car's headlights and the road sign ----------
function street() {
  const SI = IT.sign, O = W3.outdoor; let hint = null;
  const S = scene({ id: 'street', place: 'street', go: { via: [[0, -6.6, Math.PI, .02], [.2, -9.45, Math.PI / 2, .02]] }, hots: [
      { id: 'car', item: ['car', 'sign'], label: P1.street.car, p3: O.carHit, r: .2, on: b => carClick(b) },
      { id: 'sign', item: 'sign', measure: true, label: P1.street.sign, p3: () => O.signPos.clone().add(V3(0, -.22, 0)), r: .075, min: 34, on: b => signClick(b) }], // the marker sits on the pole, so the plate itself is seen shining and going dark (sweep 2026-11-19)
    lux: (S, x, y) => { if (st.guesses.sign && !st.done.sign) return O.carLux(O.signPos) + .3; const h = W3.pick(x, y, stage); if (!h) return .3; const atSign = h.point.distanceTo(O.signPos) < .25; return (atSign ? O.carLux(O.signPos) : O.carLux(h.point) * .6) + .3; },
    onTool: (k, p, S, e, hot) => { if (k !== 'meter') return false; const open = !!st.guesses.sign && !st.done.sign, h = W3.pick(p.x, p.y, stage), atSign = open || hot?.id === 'sign' || (!!h && h.point.distanceTo(O.signPos) < .3); const lux = atSign ? O.carLux(O.signPos) + .3 : S.luxAt(p.x, p.y);
      measure(atSign ? SI.where + (S.s.lights ? '' : ' (פנסים כבויים)') : 'ברחוב', lux, atSign ? 'sign' : null); if (atSign && !S.s.lights) S.s.readDark = lux; if (atSign && S.s.lights) S.s.readLit = lux; const lights = S.s.lights; check(); if (open) readFly(O.signPos, lights ? 0 : 1); else placeChip(S); /* round 22 (Jonatan 2026-12-10: thor ready for every situation): a free reading: the place's clue in the task line */ return true; }, // while the sign experiment is open, a meter click anywhere on the street is the reading at the sign
    enter: S => { S.s.lights = 1; O.setLights(true); }, leave: () => readout(false) });
  if (!st.guesses.sign) S.arrived.then(() => !S.gone && chipTell(IT.sign.guess.q)); // the question of this place, on screen from the start
  async function carClick(b) { S.hot('car')?.classList.remove('pulse'); // round 22 (Jonatan 2026-12-10: thor ready for every situation): the car is found, its pulse goes
    if (!st.found.car) { found('car'); const p = pop(head(ITEMS.car), { at: b }); await p.closed; return ask(b); }
    if (!st.guesses.sign) return ask(b);
    S.s.lights ^= 1; O.setLights(!!S.s.lights); hint?.cancel(); check(); }
  async function signClick(b) { if (!st.found.sign) { found('sign'); const p = pop(`${head(ITEMS.sign)}<img src="${A('i-sign')}" alt="" style="width:160px;align-self:center">`, { at: b }); await p.closed; }
    if (!st.found.car) { const t = clueFor('car'); chipTell(t); const cp = S.hot('car'); cp?.classList.add('pulse'); setTimeout(() => cp?.classList.remove('pulse'), 4500); setTimeout(() => SC === S && say22('signCar', t), 700); /* the card is gone by then */ return; } // round 22 (Jonatan 2026-12-10: thor ready for every situation): the sign tapped before the car: the car's tray clue (never "now guess"), and the car pin pulses
    ask(b); }
  async function ask(b) { if (!(st.found.car && st.found.sign) || st.guesses.sign) return; await guessWith(ITEMS.sign, b); if (st.guesses.sign) { S.s.readDark = S.s.readLit = undefined; /* round 19: only readings after the guess count */ check(); hint = idleHint(10000, () => !st.done.sign && thor(SI.hint)); } }
  let busy = false;
  const signStep = () => { if (!st.guesses.sign || st.done.sign) { readout(false); return; } readout(true, S.s.readLit, S.s.readDark, P1.baLabels.sign); chipTell(S.s.readLit == null ? SI.beforeAfter : S.s.lights ? SI.hint : S.s.readDark == null ? SI.measureHint : ''); };
  async function check() { signStep(); if (busy || st.done.sign || !st.guesses.sign || S.s.lights) return;
    if (!S.s.readDark || !S.s.readLit) { if (due22('streetM')) { /* round 22 (Jonatan 2026-12-10: thor ready for every situation): the one-shot S.s.said is now "at most once per 20 s" */ const t = S.s.readLit ? SI.measureHint : SI.beforeAfter; chipTell(t); needTool('meter', t) && say22('streetM', t); } return; }
    busy = true; closePops(); result(ITEMS.car, SI.carResult, true); st.concl.car = SI.carWhy; jWrite('concl', 'car'); finish('car');
    await closeItem('sign', SI.result + baTxt(S.s.readLit, S.s.readDark, P1.baLabels.sign), S.hot('sign')); thorHide(); }
  S.arrived.then(() => setTimeout(() => placeClue(S), 800)); // round 21 (item 5): entering a place with open finds: the clue and the pulse at once
}

// ---------- the girl's room upstairs in the red house: the moon, the curtain, the binoculars; the plankton jar and the microscope ----------
function room() {
  const MO = IT.moon, PL = IT.plankton, RO = P1.room, R3 = W3.rooms.room; let mHint = null, pHint = null;
  const S = scene({ id: 'room', place: 'room', go: { via: [[-7.55, -4.62, -Math.PI / 2, .08]] }, hots: [
      { id: 'moon', item: 'moon', tool: 'binoc', label: IT.moon.label, p3: () => R3.moonAt, r: .12, min: 30, round: true, show: () => !S.s?.close && !(S.s?.cur > .55), on: b => moonClick(b) }, // no moon marker on a closed curtain (Jonatan 2026-11-18)
      { id: 'patch', item: 'moon', measure: true, tip: false, label: IT.moon.label, p3: () => R3.patchAt, r: .42, show: () => !S.s?.close, on: b => moonClick(b) },
      ...(hasKit('mirror') ? [] : [{ id: 'mirror', todo: true, label: RO.mirror.label, p3: () => R3.mirrorAt, r: .14, show: () => !S.s?.close, on: b => takeCard(b, 'mirror', RO.mirror, async at => { S.dropHot('mirror'); if (R3.mirrorModel) R3.mirrorModel.visible = false; await giveKit('mirror', at); }) }]), // a piece for part 4's solution box
      ...(st.tools.binoc ? [] : [{ id: 'binoc', todo: true, label: RO.binoc.label, p3: () => R3.sillAt, r: .12, show: () => !S.s?.close, on: b => takeCard(b, TOOLS.binoc.icon, RO.binoc, async at => { S.dropHot('binoc'); S.s.binoc = 1; if (R3.binocModel) R3.binocModel.visible = false; await giveTool('binoc', at); }) }]),
      ...(st.tools.micro ? [] : [{ id: 'micro', todo: true, label: RO.micro.label, p3: () => R3.microAt, r: .15, show: () => !S.s?.close, on: b => takeCard(b, TOOLS.micro.icon, RO.micro, async at => { S.dropHot('micro'); if (R3.microModel) R3.microModel.visible = false; await giveTool('micro', at); }) }]),
      { id: 'jar', item: 'plankton', tool: 'micro', label: IT.plankton.label, p3: () => R3.jarAt, r: .16, ay: 1.5, on: (b, S, e) => jarClick(b, e) },
      { id: 'jar2', lab: false, label: PL.control.result.split(' נשארת')[0], p3: () => R3.jar2At, r: .13, ay: 1.4, show: () => !S.s?.close, on: b => { if (!st.guesses.plankton) return jarClick(S.hot('jar')); if (st.done.plankton) { pop(`<p>${esc(PL.control.result)}</p>`, { at: b }); return; } microTry(); } }, // the control jar: since round 19 the comparison itself is in the microscope (both jars side by side), so this jar leads there too, named and explained from the start with Nitzan's words (Jonatan 2026-11-18: "what is the empty jar for?")
      { id: 'curtain', label: RO.curtain, tip: false, quiet: true, p3: () => R3.curtainAt(), r: .3, ay: 2.2, show: () => !S.s?.close },
      { id: 'drawings', lab: false, label: RO.drawings.label, p3: () => R3.drawAt, r: .45, show: () => !S.s?.close, on: b => pop(`<h3>${esc(RO.drawings.label)}</h3><p>${esc(RO.drawings.text)}</p>`, { at: b }) }],
    lux: (S, x, y) => { if (st.guesses.moon && !st.done.moon) return R3.luxAt(R3.patchAt); const h = W3.pick(x, y, stage); return h ? R3.luxAt(h.point) : .03; },
    onTool: (k, p, S, e, h) => {
      const open = !!st.guesses.moon && !st.done.moon, hit = W3.pick(p.x, p.y, stage), q0 = h?.id === 'patch' ? R3.patchAt.clone() : hit?.point, atJar = !!q0 && q0.distanceTo(R3.jarAt) < .3;
      const q = k === 'meter' && open && !atJar ? R3.patchAt.clone() : q0, onP = !!q && q.y < .3 && Math.hypot(q.x - R3.patchAt.x, q.z - R3.patchAt.z) < .75; // while the moon experiment is open, a meter click anywhere here (but the jar) is the reading on the moonlight patch
      if (k === 'meter' && open && onP && S.s.cur >= .3 && S.s.cur <= .8) { measure(MO.where + ' (וילון חצי סגור)', R3.luxAt(q), 'moon'); check(); readWait(MO.hint); thor(MO.hint); return true; } // the curtain half way: neither open nor closed, so no box; the task line says what to do
      if (k === 'meter') { const lux = q ? R3.luxAt(q) : .03; measure(onP ? MO.where + (S.s.cur > .8 ? ' (וילון סגור)' : ' (וילון פתוח)') : atJar ? 'ליד הצנצנת' : 'בחדר', lux, onP ? 'moon' : atJar ? 'plankton' : null); if (onP && S.s.cur > .8) S.s.readClosed = lux; if (onP && S.s.cur < .3) S.s.readOpen = lux; const cl = S.s.cur > .8; check(); if (open && onP) readFly(R3.patchAt, cl ? 1 : 0); else placeChip(S); /* round 22 (Jonatan 2026-12-10: thor ready for every situation): a free reading: the place's clue in the task line */ return true; }
      if (k === 'binoc') { const m = W3.project(R3.moonAt, stage); if (h?.id === 'moon' || Math.hypot(p.x - m.x, (p.y - m.y) * .56) < 9) { moonLook(); return true; }
        else if (st.guesses.moon && !st.done.moon && !S.s.looked && !S.s.looking) { chipTell(MO.binocUse, true); const mp = S.hot('moon'), had = mp?.classList.contains('pulse'); mp?.classList.add('pulse'); if (!had) setTimeout(() => mp?.classList.remove('pulse'), 3500); } /* round 22 (Jonatan 2026-12-10: thor ready for every situation): binoculars in hand, clicked off the moon: the line again (the tool is in hand, so the task line keeps it), and the moon pulses */ }
      if (k === 'micro' && (h?.id === 'jar' || h?.id === 'jar2' || atJar || (!!q0 && q0.distanceTo(R3.jar2At) < .3))) { microLook(); return true; }
      return false; },
    leave: () => { readout(false); outBtn?.remove(); R3.jarHold(false); },
    enter: S => { S.s = { cur: 0, glow: 0 }; R3.s = S.s; R3.setCur(0); if (st.tools.binoc && R3.binocModel) R3.binocModel.visible = false; if (st.tools.micro && R3.microModel) R3.microModel.visible = false; } });
  // the curtain: drag it across the window (a real cloth in the 3D room; it really blocks the moonlight)
  S.arrived.then(() => moonPulse()); // round 19: the moon marker pulses until the moon is found
  S.arrived.then(() => setTimeout(() => placeClue(S), 800)); // round 21 (item 5): entering a place with open finds: the clue and the pulse at once
  const cur = S.hot('curtain'); cur.style.touchAction = 'none'; cur.style.cursor = 'ew-resize';
  const setCur = v => { S.s.cur = Math.max(0, Math.min(1, v)); R3.setCur(S.s.cur); };
  cur.onpointerdown = e => { if (!st.guesses.moon) { e.preventDefault(); moonClick(S.hot('patch')); return; } cur.setPointerCapture(e.pointerId); mHint?.cancel(); const x0 = e.clientX, c0 = S.s.cur, w = stage.getBoundingClientRect().width;
    cur.onpointermove = ev => setCur(c0 + (x0 - ev.clientX) / (w * .22)); cur.onpointerup = () => { cur.onpointermove = null; check(); }; };
  async function moonClick(b) { if (!st.guesses.moon) { await findAndGuess('moon', b); if (st.guesses.moon) { S.s.readOpen = S.s.readClosed = undefined; /* round 19: only readings after the guess count */ check(); mHint = idleHint(10000, () => !st.done.moon && thor(MO.hint)); } return; }
    if (held === 'binoc' && b === S.hot('moon')) return moonLook();
    if (b === S.hot('moon') && !st.done.moon && !S.s.looked) { chipTell(st.tools.binoc ? MO.binocUse : MO.binocHint); toolStep22('moonB', 'binoc', MO.binocUse, MO.binocHint, true); } } // round 22 (Jonatan 2026-12-10: thor ready for every situation): a tap on the moon without binoculars: not owned, where they are; owned, the "use" line and then they come to hand
  // the binoculars: we really look out of the red house's window, at the moon and then at the sunlit mountain tops
  async function moonLook() { if (!st.guesses.moon) return moonClick(S.hot('moon')); if (S.s.cur > .5) { thor(MO.hint.replace('נגרור', 'נפתח')); return; }
    if (S.s.looking) return; S.s.looking = true; closePops();
    await W3.binoculars(R3.from, MO.look.map(l => l.t), U.close);
    S.s.looking = false; S.s.looked = true; check(); }
  // the jar (Jonatan 2026-11-18: "a real 3D object, and we can shake it"): a click moves in close to it. There we hold it and drag to shake it:
  // it follows the hand, the water sloshes and the cells flash; the glow fades when it rests. "חזרה" steps back into the room.
  const decay = setInterval(() => { if (S.gone) return clearInterval(decay); if (S.s.glow > 0) S.s.glow = Math.max(0, S.s.glow - .02); }, 80);
  var outBtn = document.createElement('button'); outBtn.className = 'btn light closeOut dup'; outBtn.tabIndex = -1; outBtn.setAttribute('aria-hidden', 'true'); /* 2026-12-08: the close-up's own back button is not shown (the top bar's back does the same: NAV.back = closeOut); it stays in the page as the marker the scripted play waits for */ outBtn.hidden = true; outBtn.innerHTML = ico('back', 'style="transform:scaleX(-1)"') + esc(U.back); app.append(outBtn);
  let prevBack = null;
  async function closeIn() { if (S.s.close || S.s.moving) return; S.s.moving = true; S.s.close = true; closePops(); prevBack = NAV.back; NAV.back = closeOut; await W3.closeTo(R3.jarAt, { dist: .95, fov: 40, lift: .03 }); S.s.moving = false; lastTouch = Date.now(); if (S.gone) return; outBtn.hidden = false; if (!S.s.shaken) chipTell(PL.hint); }
  async function closeOut() { if (!S.s.close || S.s.moving) return; lastTouch = Date.now(); S.s.moving = true; outBtn.hidden = true; R3.jarHold(false); NAV.back = prevBack; await W3.go('room', { dur: .9 }); S.s.close = false; S.s.moving = false; }
  outBtn.onclick = e => { e.stopPropagation(); closeOut(); };
  async function jarClick(b, e) { if (S.s.dragged) { S.s.dragged = false; return; }
    if (!st.guesses.plankton) { await findAndGuess('plankton', b); if (!st.guesses.plankton) return; lastTouch = Date.now(); /* round 22 (Jonatan 2026-12-10: thor ready for every situation): the idle hint of the jar is the repeatable jarTick below (was a one-shot idleHint) */ chipTell(PL.closer); S.hot('jar')?.classList.add('pulse'); return; } // after the guess: suggest stepping closer, the student taps (Jonatan 2026-11-19: no automatic zoom)
    S.hot('jar')?.classList.remove('pulse'); if (st.done.plankton) return;
    if (S.s.shaken || S.s.close) return jarAdvise(true); // round 22 (Jonatan 2026-12-10: thor ready for every situation): after the shake, or in the close-up, a tap on the jar repeats the line that fits (it did nothing there)
    closeIn(); }
  // round 22 (Jonatan 2026-12-10: thor ready for every situation): what the jar needs now: before the shake, the shake line (the close-up) or "step closer" (the room); after it, the microscope: not owned, where it is and its pin pulses;
  // owned, the "use" line and then it comes to hand; in hand, how to use it. Said by Thor at most once per 20 s (say22), the task line always.
  function jarAdvise(byTap) { if (S.gone || st.done.plankton || S.s.microed || !st.guesses.plankton) return;
    if (!S.s.shaken) { const t = S.s.close ? (held === 'micro' ? PL.microDo : PL.hint) : PL.closer; chipTell(t); say22('jar', t); return; }
    if (held === 'micro') { chipTell(PL.microUse, true); return; }
    if (st.tools.micro) { chipTell(PL.microUse); toolStep22('jarM', 'micro', PL.microUse, PL.microHint, byTap); return; }
    chipTell(PL.microHint); S.hot('micro')?.classList.add('pulse'); say22('jarM', PL.microHint); if (S.s.close && !S.s.moving) closeOut(); }
  // round 22 (Jonatan 2026-12-10: thor ready for every situation): idle 12 s in the jar scene (repeatable): the same advice; inside the microscope view (a card is open, so no Thor) the task line says how to move the water, and the left circle nudges
  const jarTick = setInterval(() => { if (S.gone) return clearInterval(jarTick); if (!st.guesses.plankton || st.done.plankton || S.s.moving || S.s.looking || Date.now() - lastTouch < 12000) return;
    if ($('#mv')) { if (S.s.microed || !due22('jarMv')) return; SAID22.jarMv = Date.now(); chipTell(PL.microDo); if (!RM) gsap.fromTo('#mv', { scale: 1.05 }, { scale: 1, duration: .7, ease: 'elastic.out(1,.4)' }); return; }
    if (S.s.microed || !thorFree() || !due22('jar') || !due22('jarM')) return; jarAdvise(false); }, 1000);
  const jarB = S.hot('jar'); jarB.style.touchAction = 'none';
  jarB.addEventListener('pointerdown', e => {
    if (st.guesses.plankton && held === 'micro' && S.s.close && !S.s.moving && !st.done.plankton) { // round 22 (Jonatan 2026-12-10: thor ready for every situation): the microscope is in hand and she drags the jar instead of tapping it: the task line says how to use it
      const x0 = e.clientX, y0 = e.clientY, mv = ev => { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 8) { chipTell(PL.microUse, true); off(); } }, off = () => { removeEventListener('pointermove', mv, true); removeEventListener('pointerup', off, true); }; addEventListener('pointermove', mv, true); addEventListener('pointerup', off, true); return; }
    if (!st.guesses.plankton || held === 'micro' || !S.s.close || S.s.moving) return; jarB.setPointerCapture(e.pointerId); let lx = e.clientX, ly = e.clientY, moved = 0; const ppm = W3.pxRadius(R3.jarAt, 1); R3.jarHold(true); jarB.style.cursor = 'grabbing';
    jarB.onpointermove = ev => { const dx = ev.clientX - lx, dy = ev.clientY - ly, d = Math.hypot(dx, dy); lx = ev.clientX; ly = ev.clientY; moved += d; if (moved > 8) S.s.dragged = true; R3.jarDrag(dx / ppm, -dy / ppm); S.s.glow = Math.min(1, S.s.glow + d / 90); /* round 19: a slow hand counts too */
      if (S.s.glow > .6 && !S.s.shaken) { S.s.shaken = true; pHint?.cancel(); chipTell(PL.compareDo); S.timer(() => { if (st.done.plankton || S.s.microed) return; jarAdvise(true); /* round 22 (Jonatan 2026-12-10: thor ready for every situation): was: needTool('micro') with no line, or microHint */ }, 1800); } };
    jarB.onpointerup = jarB.onpointercancel = () => { jarB.onpointermove = null; jarB.style.cursor = ''; R3.jarHold(false); setTimeout(() => S.s.dragged = false, 50); }; });
  // round 19 (Jonatan 2026-11-22: "with movement, without movement... with the microscope we can generate that comparison... plankton spinning"):
  // one comparison in the microscope, both jars side by side. Right: the plankton we move (drag inside: it spins and glows, the meter reads X).
  // Left: the jar nobody touches (Nitzan's control): still and dark, the meter reads 0. Lit once = the comparison is done; "המשך" closes it.
  function microTry() { if (held === 'micro') return microLook(); chipTell(PL.compareDo); toolStep22('jarM', 'micro', PL.microUse, PL.microHint, true); /* round 22 (Jonatan 2026-12-10: thor ready for every situation): owned: the "use" line, then it comes to hand */ }
  function microLook() { if (!st.guesses.plankton || $('#mv')) return;
    const circ = (id, img) => `<div id="${id}" class="mcirc" style="position:relative;border-radius:50%;overflow:hidden;touch-action:none;aspect-ratio:1;width:min(40vh,300px);margin:0 auto;box-shadow:0 0 0 8px #10141c,0 0 0 10px #3a4252">${img}</div>`;
    const img = (id, rot) => `<img src="${A('micro')}" alt="" id="${id}" style="width:118%;height:118%;margin:-9%;object-fit:cover;display:block;filter:brightness(.18) saturate(.2);transform:rotate(${rot}deg)">`;
    const rd = id => `<p style="margin:8px 0 0;font-size:17px;text-align:center"><img src="${A(TOOLS.meter.icon)}" alt="" style="width:24px;height:24px;vertical-align:-6px;margin-inline-end:4px">${esc(TOOLS.meter.label)}: <b id="${id}" style="direction:ltr;unicode-bidi:isolate">${fmtLux(0)}</b> ${esc(P1.beforeAfterT[2])}</p>`;
    const f = full(`<button class="x" id="mX" aria-label="${esc(U.close)}">X</button><h2>${esc(PL.microT)}</h2><p>${esc(PL.stirDo)}</p>
      <div style="display:flex;gap:22px;justify-content:center;flex-wrap:wrap;align-items:flex-start">
        <figure style="margin:0"><figcaption style="text-align:center;font-weight:700;margin-bottom:10px">${esc(PL.moveL)}</figcaption>${circ('mv', img('mImg', 0))}${rd('mRd')}</figure>
        <figure style="margin:0"><figcaption style="text-align:center;font-weight:700;margin-bottom:10px">${esc(PL.stillL)}</figcaption>${circ('mv2', img('mImg2', 140))}${rd('mRd2')}</figure></div>
      <p id="mSay" hidden><b>${esc(PL.microSay)}</b></p><div class="row" id="mRow" hidden style="display:flex;justify-content:center"><button class="btn primary" id="mcGo">${esc(U.next)}</button></div>`, 'wide');
    const im = $('#mImg', f), mv = $('#mv', f); mv.style.cursor = 'grab'; let g = 0, lx = null, ly = null, said = false, rot = 0, top = 0, kept = false;
    const LUX = .45; // the moving jar's own blue light at the meter, in lux, at full glow (a dim glow, but far above the still jar's 0)
    const paint = () => { im.style.filter = `brightness(${.18 + g * 1.0}) saturate(${.2 + g * .9})`; im.style.transform = `rotate(${rot}deg)`; $('#mRd', f).textContent = fmtLux(LUX * g); };
    const t = setInterval(() => { rot += g * 9; g = Math.max(0, g - .015); paint(); }, 80); // fades slowly: a calm hand can light it too; it spins while it moves
    mv.onpointermove = e => { if (lx != null) { const dx = e.clientX - lx, dy = e.clientY - ly; g = Math.min(1, g + Math.abs(dx) / 70 + Math.abs(dy) / 90); rot += dx * .4; top = Math.max(top, LUX * g); paint();
      if (g > .6 && !said) { said = true; $('#mSay', f).hidden = false; $('#mRow', f).hidden = false; S.s.microed = true; S.s.readMove = top; S.s.readStill = 0; } }
      lx = e.clientX; ly = e.clientY; };
    mv.onpointerleave = () => { lx = ly = null; };
    const keep = () => { if (kept || !said) return; kept = true; S.s.readMove = Math.max(top, S.s.readMove || 0); measure(PL.moveL, S.s.readMove, 'plankton'); measure(PL.stillL, 0, 'plankton'); };
    const shut = () => { clearInterval(t); keep(); f.close(); lastTouch = Date.now(); check(); };
    $('#mX', f).onclick = shut; $('#mcGo', f).onclick = shut; }
  function moonPulse() { if (!st.found.moon && !S.gone) S.hot('moon')?.classList.add('pulse'); }
  let busy = false;
  const moonStep = () => { if (!st.guesses.moon || st.done.moon) { readout(false); return; } readout(true, S.s.readOpen, S.s.readClosed, P1.baLabels.moon);
    chipTell(S.s.readOpen == null ? MO.beforeAfter : S.s.cur < .8 ? MO.hint : S.s.readClosed == null ? IT.candle.measureHint.replace('ליד הנר', 'על הרצפה') : !S.s.looked ? MO.binocUse : ''); };
  async function check() { moonStep();
    if (st.guesses.moon && !st.done.moon && !busy) {
      if (S.s.cur > .8 && !S.s.readOpen && due22('moonO')) { /* round 22 (Jonatan 2026-12-10: thor ready for every situation): saidO / saidM / saidB are now "at most once per 20 s" */ chipTell(MO.beforeAfter); say22('moonO', MO.beforeAfter); }
      else if (S.s.cur > .8 && !S.s.readClosed && due22('moonM')) { mHint?.cancel(); needTool('meter', IT.candle.measureHint.replace('ליד הנר', 'על הרצפה')) && say22('moonM', IT.candle.measureHint.replace('ליד הנר', 'על הרצפה')); }
      else if (S.s.readClosed && !S.s.looked && due22('moonB')) { if (toolStep22('moonB', 'binoc', MO.binocUse, MO.binocHint, false) === 'held') chipTell(MO.binocUse, true); /* the binoculars are owned: Thor says the "use" line and they come to hand; in hand: the task line says how */ }
      else if (S.s.readClosed && S.s.readOpen && S.s.looked) { busy = true; closePops(); await closeItem('moon', MO.result + baTxt(S.s.readOpen, S.s.readClosed, P1.baLabels.moon), S.hot('moon')); thorHide(); busy = false; readout(false); }
    }
    // the plankton is done when the comparison in the microscope is done (round 19: no separate tap on the second jar; that step was hidden in the close-up and a player got stuck at 6/7)
    if (st.guesses.plankton && !st.done.plankton && !busy && S.s.microed && !$('#mv')) { busy = true; closePops(); holster(); await closeItem('plankton', PL.result + baTxt(S.s.readMove, S.s.readStill || 0, P1.baLabels.plankton), S.hot('jar')); thorHide(); busy = false; closeOut(); setTimeout(moonPulse, 1500); }
  }
}

// ---------- after the 7 things: sort, concept, practice, stamp, a boom ----------
beat('p1.sort', 'p1', async () => { hubScene('explore'); p1Tray(); const T = P1.sort;
  await sortGame(T, P1IDS.map(id => ({ id, label: ITEMS[id].label, icon: ITEMS[id].icon, col: T.cards[id], hint: T.hints[id], card: st.cards?.[id] ? cardHtml(id, true) : '' }))); // a wrong drop shows our own card for it
  summary('p1sort', T.title, T.cols.map(c => `**${c.concept}:** ${P1IDS.filter(id => T.cards[id] === c.id).map(id => ITEMS[id].label).join(', ')}`));
  // proof: which of our cards shows that a reflector does not make light itself (a source's card is the wrong pick)
  const cl = ['moon', 'sign', 'cat'].find(id => st.cards?.[id]); if (cl) await proofAsk('p1sort', `<p class="q" style="font-size:21px">${esc(EV.claims[cl])}</p>`, [cl], EV.sources); });
beat('p1.concept', 'p1', async () => { hubScene('explore'); p1Tray(); await conceptCard(P1.concept, 'p1'); });
beat('p1.practice', 'p1', async () => { hubScene('explore'); p1Tray(); await line(P1.practiceSay); thorHide(); await practice(P1.practice, 'p1'); });
beat('p1.stamp', 'p1', async () => { hubScene('explore'); p1Tray(); await stampIt(P1.stamp.name, P1.stamp.sub); await wait(800); closeJournal(); st.partsDone.p1 = 1; save(); await REC.reflect('p1'); });
beat('p1.boom', 'p1', async () => {
  const S = hubScene('boom'); trayShow(null); const B = P1.boom; await onceFilm('bridge2', BRIDGE2); /* round 20g (Jonatan 2026-11-22: "after the 7 elements, and before the boom of the plumber"): the TV-show bridge, then the burst */ await wait(700); boom(); W3.shake(); W3.outdoor.smoke(true);
  thor(B.say, { pose: 'think' }); const lead = idleHint(15000, () => { S.hot('grocery').classList.add('pulse'); thor(B.lead); });
  await new Promise(r => S.s.boomFound = r); lead.cancel(); S.hot('grocery').classList.add('pulse'); await line(B.found, B.btn);
});
