// ---------- part 3: the ice lanterns ----------
// Back in the dark square, three kids hold lantern shells (Islykt). Talk to each, then at the festival bench: guess → put the shell on the candle →
// measure on the path → look at the flame → the discovery names it. Then the readings ranked, a word-drag sentence, the concept, practice,
// a falling-materials sort game, a stamp, and a look up at the sunlit peaks.
const P3 = C.p3, CV = P3.covers, CIDS = ['clear', 'cloudy', 'stone']; for (const [id, x] of Object.entries(CV)) CHAL['cover-' + id] = x;
for (const [id, c] of Object.entries(CV)) ITEMS['cover-' + id] = { id: 'cover-' + id, label: c.label, icon: c.icon };
const p3Tray = () => trayShow(CIDS.map(id => ITEMS['cover-' + id]));
function square3(onKid) {
  setTitle(P3.title, P3.sub); NAV.back = null; const O = W3.outdoor; O.smoke(false); // the pipes are understood: the hatch stops smoking
  const hots = Object.entries(P3.kids).map(([id, k]) => ({ id: 'kid-' + id, label: k.name, p3: () => O.kidAt(id), r: .085, ay: 1.8, todo: onKid ? !(st.flags.kids || []).includes(id) : false, on: b => onKid?.(id, b) })); // a marker on each child not yet asked (sweep 2026-11-19)
  const S = scene({ id: 'square3', place: 'square3', thorTop: true, hots, enter: () => O.showKids(true), leave: () => O.showKids(false) });
  return S;
}
const FEST3 = 'films/c4-sun-festival.mp4';
beat('p3.kids', 'p3', async () => {
  const talked = new Set(st.flags.kids || []); const S = square3(async (id, b) => { const k = P3.kids[id]; if (thorWait) $('#act-0', dock)?.click(); /* a child clicked while Thor's first line still waits: the click answers the line (audit 2026-12-08: hiding Thor here stranded the step for good) */ thorHide(); const p = pop(`<h3><img src="${A(CV[id].icon)}" alt="" style="border-radius:10px;object-fit:cover">${esc(k.name)}</h3><p>${esc(k.t)}</p><div class="row"><button class="btn primary" id="act-0">${esc(U.next)}</button></div>`, { at: b, wide: true, noX: true }); await clickOn(p, '#act-0'); p.close(); talked.add(id); st.flags.kids = [...talked]; save(); const kb = S.hot('kid-' + id); if (kb?._h) kb._h.todo = false; S.s.upd?.(); }); // the card shows the child's lantern
  await onceFilm('fest', FEST3); // round 20g (Jonatan 2026-11-22: "Start of part 3"): the Sun Festival film, once per player, before the first step; loaded only here
  chrome(true); p3Tray(); await S.arrived; await line(P3.intro); thorHide(); taskChip(P3.intro.split('. ').pop()); // the task stays on screen: Nitzan's "בואו ניגש אליהם ונשאל מה הם מכינים."
  for (const id of Object.keys(P3.kids)) if (!talked.has(id)) S.hot('kid-' + id).classList.add('pulse');
  await new Promise(r => { S.s.upd = () => { for (const id of talked) S.hot('kid-' + id)?.classList.remove('pulse'); if (talked.size >= 3) r(); }; S.s.upd(); });
  await line(P3.toBench, P3.benchBtn);
});
// the festival bench (Jonatan 2026-11-17): the corner pictures are the three kids. Tap a kid, guess, and his lantern (with its own candle) is on the table;
// measure on the path in front of it, the one place to measure, so the three readings compare; then the next kid. No candle on its own.
function bench() {
  const B = P3.bench, B3 = W3.rooms.bench; setTitle(P3.title, P3.sub); B3.bare = true; /* round 19 (Jonatan 2026-11-22: "need the נר to understand the experiment"; Nitzan's flow: a lit candle on the table): the bare candle burns on the table, each lantern goes over it */
  const pathLux = () => B3.luxAt(B3.pathAt);
  const S = scene({ id: 'bench', place: 'bench', thorTop: true,
    hots: [{ id: 'path', measure: true, quiet: true, lab: false, label: B.path, p3: () => B3.pathAt, r: .5, ax: 1.4, tip: false, on: () => {} },
      { id: 'table', todo: true, label: B.label, p3: () => B3.candleAt, r: .75, show: () => !!S.s.sel && !S.s.on, on: () => S.s.sel && putOn(S.s.sel) }], // where the chosen lantern goes
    lux: S => S.s.on ? pathLux() : .4, // the meter shows the path's reading wherever it points: one place, one number
    onTool: (k, p, S) => { if (k !== 'meter') return false; const on = S.s.on;
      if (!on) { if (CIDS.some(id => !st.done['cover-' + id])) { chipTell(B.pickKid); shelfNudge(); } return true; } // no lantern on the table yet: pick a kid first
      const lux = pathLux(); measure(`${B.path}: ${CV[on].label}`, lux, 'cover-' + on); S.s.read[on] = 1; (S.s.vals ||= {})[on] = lux; panel(); S.s.check?.(); readFly(B3.pathAt, CIDS.indexOf(on)); return true; },
    enter: S => { S.s = { on: null, read: {}, vals: {} }; B3.put(null); } });
  // the three readings, one box per child, filling in as each lantern is measured (sweep 2026-11-19: the task was not clear)
  function panel() { readBox.innerHTML = CIDS.map(id => { const v = S.s.vals?.[id]; return `<span class="${v != null ? 'ok' : S.s.on === id ? 'next' : ''}"><small>${esc(P3.kids[id].name)}</small><b>${v == null ? '—' : fmtLux(v) + ' ' + C.p1.beforeAfterT[2]}</b></span>`; }).join(''); readBox.dataset.want = '1'; readShow(); }
  const shelf = document.createElement('div'); shelf.className = 'tbxRow kids3'; Object.assign(shelf.style, { position: 'absolute', zIndex: 18, top: 'calc(var(--hud) + 12px)', right: '16px' });
  shelf.innerHTML = CIDS.map(id => `<button class="tool" data-c="${id}" title="${esc(P3.kids[id].name)}" style="width:96px;height:120px;display:flex;flex-direction:column;align-items:center;gap:2px;overflow:hidden;animation:none"><img src="${A(P3.kids[id].pic)}" alt="" style="width:100%;height:92px;object-fit:cover;object-position:50% 8%;border-radius:10px"><small>${esc(P3.kids[id].name)}</small></button>`).join('');
  app.append(shelf); shelf.style.visibility = 'hidden'; S.arrived.then(() => { if (!S.gone) shelf.style.visibility = ''; });
  // round 20 (Jonatan 2026-11-22: "NO TABLE, NO INDICATIONS"): a callout under the kids' shelf until a kid is picked, then one over the table until the lantern is on it
  const cA = document.createElement('div'), cB = document.createElement('div'); cA.className = 'call3 up'; cB.className = 'call3 down'; cA.textContent = B.pickKid; cB.textContent = B.place; cA.hidden = cB.hidden = true; app.append(cA, cB);
  const calls = () => { if (S.gone || shelf.style.visibility === 'hidden') return; const wa = cA.hidden, wb = cB.hidden; calls2(); if (wa !== cA.hidden || wb !== cB.hidden) settle(); };
  const calls2 = () => { const left = CIDS.some(id => !st.done['cover-' + id]), r = app.getBoundingClientRect(), sr = shelf.getBoundingClientRect();
    cA.hidden = !(left && !S.s.on && !S.s.sel && !S.s.busy) || !!document.querySelector('.pop'); /* round 21 (item 9): no callout over a card */ if (!cA.hidden) { cA.style.right = Math.max(12, r.right - sr.right) + 'px'; cA.style.top = (sr.bottom - r.top + 16) + 'px'; }
    cB.hidden = !(S.s.sel && !S.s.on) || !!document.querySelector('.pop'); if (!cB.hidden) { const q = W3.project(B3.candleAt, stage), p = toScreen(q.x, q.y); cB.style.left = (p.x - r.left - cB.offsetWidth / 2) + 'px'; cB.style.top = (p.y - r.top - cB.offsetHeight - 70) + 'px'; } };
  W3.frame.push(calls); const leave = S.leave; S.leave = () => { W3.frame.splice(W3.frame.indexOf(calls), 1); cA.remove(); cB.remove(); shelf.remove(); readout(false); leave(); }; panel();
  const shelfDraw = () => $$('.tool', shelf).forEach(x => { const id = x.dataset.c, d = !!st.done['cover-' + id], sel = S.s.sel === id; x.classList.toggle('on', S.s.on === id || sel); x.classList.toggle('need', !S.s.on && !S.s.sel && !d); x.querySelector('img').src = A(sel ? 'lantern-' + id : P3.kids[id].pic); /* chosen: the card shows his lantern, ready to carry */ x.disabled = d && S.s.on !== id; x.style.opacity = d ? .45 : 1; });
  const shelfNudge = () => { if (!RM) gsap.fromTo($$('.tool:not([disabled])', shelf), { scale: 1.15 }, { scale: 1, duration: .6, stagger: .08, ease: 'elastic.out(1,.4)' }); };
  $$('.tool', shelf).forEach(b => { const id = b.dataset.c; b.onclick = async () => { if (b.dataset.dragged) { delete b.dataset.dragged; return; } if (S.s.busy || st.done['cover-' + id] || S.s.on === id) return; if (S.s.sel === id && st.guesses['cover-' + id]) { putOn(id); return; } if (held === 'meter') holster(); /* round 21: the lantern or the meter in hand, never both */ if (S.s.on) liftOff(); if (!(await ready(id, b))) return; S.s.sel = id; shelfDraw(); thor(B.place); chipTell(B.place); };
    b.onpointerdown = e => { if (S.s.sel !== id) return; const gh = document.createElement('img'); gh.src = A('lantern-' + id); gh.alt = ''; let moved = false; Object.assign(gh.style, { position: 'fixed', zIndex: 50, width: '96px', borderRadius: '12px', pointerEvents: 'none' });
      const mv = ev => { if (!moved && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) > 8) { moved = true; document.body.append(gh); } gh.style.left = ev.clientX - 48 + 'px'; gh.style.top = ev.clientY - 48 + 'px'; };
      const up = ev => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); gh.remove(); if (!moved) return; b.dataset.dragged = 1; const q = W3.project(B3.candleAt, stage), p = pt(ev); if (Math.hypot(p.x - q.x, (p.y - q.y) * .56) < 16) putOn(id); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); }; });
  async function ready(id, b) { const key = 'cover-' + id; if (st.done[key]) return true; found(key); trayMark(ITEMS[key]);
    if (st.guesses[key]) return true; const g = await guessWith({ ...ITEMS[key], story: '', guess: { q: P3.guess.q, options: P3.guess.options, match: P3.match[id] } }, b); return g != null; }
  function putOn(id) { if (!st.guesses['cover-' + id]) return; S.s.on = id; S.s.sel = null; shelfDraw(); panel(); B3.put(id);
    const sh = B3.shells[id]; if (!RM) gsap.fromTo(sh.position, { y: sh.position.y + .25 }, { y: sh.position.y, duration: .7, ease: 'bounce.out' }); thor(B.measureHint); chipTell(B.measureHint); if (held !== 'meter' && st.tools.meter) swapTool('meter'); S.s.check?.(); } /* round 21: the meter comes to hand by itself once the lantern stands on the table */
  function liftOff() { S.s.on = null; S.s.sel = null; B3.put(null); shelfDraw(); }
  shelfDraw(); S.liftOff = liftOff; return S;
}
beat('p3.bench', 'p3', async () => {
  const S = bench(); p3Tray(); thorHide(); await S.arrived; await wait(RM ? 0 : 250); taskChip(P3.toBench.split('? ')[0] + '?'); thor(`${P3.bench.wind} ${P3.bench.pickKid}`); chipTell(P3.bench.pickKid); /* round 19: the reason for a cover first (the wind), with the bare candle flickering on the table */ // the goal stays as the task line: Nitzan's "אז מה יקרה לאור הנר בכל מעטפת?"
  S.s.check = async () => { const id = S.s.on; if (!id || S.s.busy || st.done['cover-' + id] || !S.s.read[id]) return; S.s.busy = true; const c = CV[id], key = 'cover-' + id;
    await wait(500); thor(P3.bench.lookHint); await wait(RM ? 100 : 1200);
    { const lp = pop(`<span class="tag">${esc(P3.lookT)}</span>${optsHtml(P3.guess.options)}<p class="fb" aria-live="polite"></p>`, { wide: true, noX: true, pos: [130, 200] }); let li;
      // LEARN-5 (2026-12-08): the three options map one to one onto the three covers (P3.match), so the pick counts: the option that fits this cover lets her go on, another gets the wrong mark, "עוד ניסיון" (U.tryAgain) and the 1.5 s rest
      // round 21 (2026-12-09): ONE pick. A fitting pick is marked right; another is marked wrong and the fitting option is shown (.good), then it goes on.
      { li = await new Promise(r => $$('.opt', lp).forEach(b => b.onclick = () => r(+b.dataset.i))); const bb = $(`.opt[data-i="${li}"]`, lp), right = P3.match[id].includes(li); REC.ev('try', { q: 'look:' + id, pick: String(P3.guess.options[li]).slice(0, 100), ok: right ? 1 : 0, i: li, id: 'look:' + id });
        $$('.opt', lp).forEach(x => x.disabled = true); scoreQ(right);
        if (right) { bb.classList.add('good'); if (!RM) await wait(500); }
        else { bb.classList.add('bad'); $(`.opt[data-i="${P3.match[id][0]}"]`, lp)?.classList.add('good'); lp.place?.(); if (!RM) await wait(1600); } }
      lp.close(); (st.flags.look ||= {})[id] = P3.guess.options[li]; save(); }
    await guessCard(key, null, c.seen, P3.match[id]); /* round 22: her guess before the cover went on vs what we saw */
    const p = pop(`<span class="tag">${esc(P3.found)}</span><h3><img src="${A(c.icon)}" alt="" style="border-radius:10px;object-fit:cover">${esc(c.term)}</h3><p>${esc(c.seen)}</p><p>${md(c.disc)}</p><p><b>${esc(c.why)}</b></p><div class="row"><button class="btn primary" id="dGo">${esc(U.saveJournal)}</button></div>`, { noX: true, pos: [130, 200] });
    if (!RM) gsap.from($('h3', p), { scale: .7, duration: .6, ease: 'back.out(2)' }); await clickOn(p, '#dGo'); p.close();
    await chalResolve(ITEMS[key]); result(ITEMS[key], c.result, P3.match[id].includes(st.guesses[key]?.i)); st.concl[key] = c.disc.replace(/\*\*/g, ''); jWrite('concl', key); await evCard(key); finish(key); thorHide(); S.liftOff(); S.s.busy = false; };
  await new Promise(r => { const iv = setInterval(() => { if (CIDS.every(id => st.done['cover-' + id])) { clearInterval(iv); r(); } }, 400); });
  holster(); await wait(600);
  // the three readings side by side, high to low
  const ids = [...CIDS].sort((a, b) => CV[b].lux - CV[a].lux), max = CV[ids[0]].lux;
  const p = pop(`<h3>${esc(P3.rankT)}</h3>${ids.map(id => `<div style="display:grid;grid-template-columns:64px 1fr 70px;gap:10px;align-items:center"><img src="${A(CV[id].icon)}" alt="" style="width:64px;height:44px;object-fit:cover;border-radius:8px"><div style="height:16px;border-radius:8px;background:#e3eaf2;position:relative;overflow:hidden;direction:ltr"><i class="rb" style="position:absolute;inset-block:0;left:0;width:${Math.max(2, CV[id].lux / max * 100)}%;background:var(--sun)"></i></div><b style="direction:ltr">${fmtLux(CV[id].lux)} lx</b></div><small>${esc(CV[id].label)} · ${esc(CV[id].term)}</small>`).join('')}<div class="row"><button class="btn primary" id="rkGo">${esc(U.next)}</button></div>`, { wide: true, noX: true });
  if (!RM) gsap.from($$('.rb', p), { width: 0, duration: 1.2, stagger: .25 }); await clickOn(p, '#rkGo'); p.close();
  summary('p3rank', P3.rankT, ids.map(id => `${CV[id].label}: ${fmtLux(CV[id].lux)} לוקס · ${CV[id].term}`));
});
// the sentence: drag a word into each gap (or tap a word, then a gap)
async function fillGame(F, key) {
  const parts = F.text.split(/\{(\d)\}/), words0 = F.slots.flatMap((o, k) => o.map(w => ({ w, k }))), words = mixed(words0.length).map(i => words0[i]); // the word bank in a random order (the right word was always first)
  const p = pop(`<h3>${esc(F.title)}</h3><p>${esc(F.lead)}</p><p style="font-size:21px;line-height:2.1">${parts.map((x, i) => i % 2 ? `<span class="slot" data-k="${x}" style="display:inline-block;min-width:120px;min-height:40px;border-bottom:3px dashed var(--navy);vertical-align:middle;text-align:center"></span>` : esc(x)).join('')}</p>
    <div class="row" id="bank">${words.map((x, i) => `<button class="opt" data-i="${i}" style="min-height:44px;padding:4px 14px">${esc(x.w)}</button>`).join('')}</div><p class="fb" aria-live="polite"></p><div class="row"><button class="btn primary" id="fChk" disabled>${esc(F.check)}</button></div>`, { wide: true, noX: true });
  const slots = $$('.slot', p), bank = $('#bank', p); let picked = null;
  let resting = false; const refresh = () => $('#fChk', p).disabled = resting || slots.some(s => !s.firstChild);
  const put = (w, s) => { if (s.firstChild) bank.append(s.firstChild); s.append(w); picked = null; $$('.opt', p).forEach(x => x.setAttribute('aria-pressed', 'false')); refresh(); };
  $$('.opt', p).forEach(w => { w.onclick = () => { if (w.parentElement.classList.contains('slot')) { bank.append(w); refresh(); return; } picked = w; $$('.opt', p).forEach(x => x.setAttribute('aria-pressed', String(x === w))); };
    w.onpointerdown = e => { if (w.disabled) return; const gh = w.cloneNode(true); let moved = false; Object.assign(gh.style, { position: 'fixed', zIndex: 50, pointerEvents: 'none' });
      const mv = ev => { if (!moved && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) > 6) { moved = true; document.body.append(gh); } gh.style.left = ev.clientX - 30 + 'px'; gh.style.top = ev.clientY - 20 + 'px'; };
      const up = ev => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); gh.remove(); if (!moved) return; const s = document.elementsFromPoint(ev.clientX, ev.clientY).find(x => x.classList?.contains('slot')); if (s) setTimeout(() => put(w, s)); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); }; });
  slots.forEach(s => s.onclick = e => { if (picked && !resting && e.target === s) put(picked, s); });
  for (;;) { await clickOn(p, '#fChk'); const good = slots.map(s => words[+s.firstChild.dataset.i].w === F.slots[+s.dataset.k][F.right[+s.dataset.k]]);
    if (good.every(Boolean)) { $('.fb', p).innerHTML = `<span class="okl">${esc(F.ok)}</span>`; break; }
    $('.fb', p).innerHTML = `<span class="hint">${esc(F.hint)}</span>`; slots.forEach((s, i) => !good[i] && s.firstChild && bank.append(s.firstChild)); refresh();
    if (!RM) { resting = true; picked = null; $$('.opt', p).forEach(w => { w.disabled = true; w.setAttribute('aria-pressed', 'false'); }); refresh(); await wait(1500); resting = false; $$('.opt', p).forEach(w => w.disabled = false); refresh(); } } // LEARN-4: the words rest 1.5 s after a wrong check, the hint stays visible
  $$('.opt', p).forEach(w => w.disabled = true); const line = F.text.replace(/\{(\d)\}/g, (_, k) => F.slots[k][F.right[k]]);
  await wait(900); p.close(); summary(key, F.title, [line]);
}
beat('p3.fill', 'p3', async () => { bench(); p3Tray(); await fillGame(P3.fill, 'p3fill'); });
beat('p3.concl', 'p3', async () => { bench(); p3Tray(); await conceptCard(P3.concl, 'p3'); });
beat('p3.practice', 'p3', async () => { bench(); p3Tray(); await practice(P3.practice, 'p3'); });
// falling materials: send each one to the right basket before it lands
beat('p3.tetris', 'p3', async () => {
  square3(); trayShow(null); const T = P3.tetris, items = [...T.items].sort(() => Math.random() - .5); let n = 0, ok = 0;
  const f = full(`<h2>${esc(T.title)}</h2><p>${esc(T.lead)}</p><div class="tetris" id="tt"><span class="score" id="sc">${esc(tpl(T.score, { n: 0, of: items.length }))}</span><div class="bins">${T.bins.map((b, i) => `<button class="bin" data-b="${i}">${i + 1} · ${esc(b)}</button>`).join('')}</div></div><p class="fb" id="tFb" aria-live="polite" style="min-height:28px"></p>`, 'wide');
  const tt = $('#tt', f), fb = $('#tFb', f);
  for (let i = 0; i < items.length; i++) { const it = items[i];
    const d = document.createElement('div'); d.className = 'fall'; d.innerHTML = `<span style="background:#fffdf6;color:var(--ink);border-radius:12px;padding:10px 14px;font-size:19px;box-shadow:0 8px 18px rgba(0,0,0,.4);text-shadow:none">${esc(it.t)}</span>`; d.style.left = '50%'; tt.append(d);
    const H = tt.clientHeight - 110; const tw = RM ? null : gsap.fromTo(d, { top: -40 }, { top: H, duration: 9, ease: 'none' });
    const pick = await new Promise(r => { $$('.bin', f).forEach(b => b.onclick = () => r(+b.dataset.b)); f.onkeydown = e => ['1', '2', '3'].includes(e.key) && r(+e.key - 1); tw?.eventCallback('onComplete', () => r(-1)); });
    tw?.kill(); const bin = $(`.bin[data-b="${Math.max(0, pick)}"]`, f);
    if (pick === it.b) { ok++; n++; bin.classList.add('hit'); fb.innerHTML = ''; if (!RM) await gsap.to(d, { top: H + 40, left: `${(pick + .5) / 3 * 100}%`, scale: .5, opacity: 0, duration: .45 }).then(); }
    else { bin?.classList.add('miss'); fb.innerHTML = `<span style="color:#ffb3a0;font-weight:800">${esc(tpl(T.wrong, { hint: it.h }))}</span>`; items.push(it); if (!RM) await gsap.to(d, { opacity: 0, duration: .4 }).then(); }
    d.remove(); setTimeout(() => $$('.bin', f).forEach(b => b.classList.remove('hit', 'miss')), 500); $('#sc', f).textContent = tpl(T.score, { n, of: T.items.length }); }
  f.onkeydown = null; star('p3.tetris', $('#sc', f)); fb.innerHTML = `<b style="color:var(--ok)">${esc(tpl(T.done, { n }))}</b>`; await wait(1600); f.close();
});
// round 19 (Jonatan 2026-11-22: "we havent fixed this -- no need for this now"): the falling-materials game is out of the flow; its code and content stay here for a later round
BEATS.splice(BEATS.findIndex(b => b.id === 'p3.tetris'), 1);
beat('p3.end', 'p3', async () => { const S = square3(); trayShow(null); await S.arrived; await cvAuto('p3'); await stampIt(P3.stamp.name, P3.stamp.sub); closeJournal(); st.partsDone.p3 = 1; save(); cvOffer('p3'); await REC.reflect('p3');
  await line(P3.exit[0], U.next, 'think'); /* round 21 (item 10): Thor is quiet during the tilt and says P3.exit[1] once, with the button, after it */
  // look up: from the dark square to the sunlit tops of the north wall
  W3.cam.ylim = null; if (!RM) await gsap.to(W3.cam, { pitch: .62, fov: 34, duration: 2.6, ease: 'power2.inOut' }).then(); await thor(P3.exit[1], { btns: [HUBON && partsLeft().length ? U.next : P3.exitBtn], pose: 'cheer' }); /* merge build: "to the mountain" only when the cable car is open */ thorHide(); });
