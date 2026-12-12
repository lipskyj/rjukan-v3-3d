// ---------- the closing: my first idea next to the solution, the full journal, the closing film, the 10-question test, stars and goodbye ----------
const E = C.end;
// the discovery we picked, and the card of ours that shows it (2026-11-20: evidence cards). Any of that discovery's cards is fine: it is our pick, not a test.
async function endProof(fd) { const pool = EV.related[fd] || [], ids = cardIds().filter(id => evD(id) === fd || pool.includes(id)).slice(0, 4); if (!ids.length) return;
  const p = pop(`<span class="tag">${esc(EV.proofTag)}</span><p class="q" style="font-size:21px">${esc(E.compare.finds[fd])}</p><p class="q">${esc(EV.endQ)}</p><div class="evos">${ids.map(id => `<button class="evo" data-id="${esc(id)}">${cardHtml(id, true)}</button>`).join('')}</div>`, { xwide: true, noX: true });
  const id = await new Promise(r => $$('.evo', p).forEach(b => b.onclick = () => r(b.dataset.id))); $(`.evo[data-id="${id}"]`, p).classList.add('good'); await wait(500);
  st.nowCard = id; st.now += ` ${EV.endT}: ${ITEMS[id].label} (${tpl(EV.num, { n: st.cards[id].n })}).`; save(); p.close(); jWrite('idea'); }
// the quiz review: for the questions we missed (else two we got right), which card of ours proves the right answer
async function quizReview(res) { const QP = EV.quizProof, has = n => (QP[n] || []).some(id => st.cards?.[id]), all = E.quiz.map((_, n) => n);
  let pick = all.filter(n => !res[n] && has(n)).slice(0, 3); if (pick.length < 2) pick = [...pick, ...mixed(all.length).filter(n => res[n] && has(n))].slice(0, 2);
  for (const n of pick) { const q = E.quiz[n], d = evD(QP[n].find(id => st.cards?.[id]));
    await proofAsk('quiz' + n, `<p class="q">${esc(q.q)}</p><p><b>${esc(EV.rightIs)}</b> ${esc(q.right.map(i => q.options[i]).join(', '))}</p>`, QP[n], cardIds().filter(id => evD(id) !== d), { tag: EV.reviewTag }); } }
beat('end.compare', 'end', async () => {
  mirrors4('view'); setTitle(E.title, E.sub); const M = E.compare;
  // no first idea (nothing typed or recorded): there is nothing to compare, so straight to the conclusions (2026-11-19)
  if (!st.idea && !MEDIA['idea-voice']) { journal('concl'); await line(E.review); closeJournal(); thorHide(); return; }
  await line(M.say); thorHide(); journal('idea');
  // changed / stayed similar, then WHICH discovery did it, then one sentence with a starter that fits the answer (Jonatan 2026-11-19: "how is about to change his mind or keep it?")
  const p = pop(`<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div class="ent"><span class="t">${esc(M.first)}</span><span class="y">${esc(st.idea || (MEDIA['idea-voice'] ? '' : '…'))}</span>${ideaClip()}</div><div class="ent"><span class="t">${esc(M.built)}</span><span class="y">${esc(tpl(M.builtTxt, { motor: st.flags.motor ? M.motor : '' }))}</span></div></div>
    <style>#chg .opts,#finds .opts{display:grid;grid-template-columns:1fr 1fr;gap:8px}</style><p class="q">${esc(M.q)}</p><div id="chg">${optsHtml(M.options)}</div><p class="q">${esc(M.findQ)}</p><div id="finds">${optsHtml(M.finds)}</div><p class="q">${esc(M.because)}</p><textarea class="idea" id="nowT" style="min-height:70px" placeholder="${esc(M.ph)}"></textarea><p class="hint" id="nowNeed" hidden>${esc(P0.idea.need)}</p><div class="row"><button class="btn primary" id="nGo" disabled>${esc(U.saveJournal)}</button></div>`, { wide: true, noX: true, pos: [-24, 70] }); p.classList.add('cmp'); p.place(); // 2026-12-08: narrow, at the right edge: the town stays in view beside the open journal
  // LEARN-6 (2026-12-08): the "because" box has the same gate as the first idea (textOk, the note P0.idea.need, and the 20 s relaxation to any text with a letter or digit)
  let ch = -1, fd = -1, relaxed = false; const ok = () => { const v = $('#nowT', p).value, good = textOk(v); $('#nGo', p).disabled = ch < 0 || fd < 0 || !(good || (relaxed && /[\p{L}\p{N}]/u.test(v))); $('#nowNeed', p).hidden = good || !v.trim(); }; setTimeout(() => { relaxed = true; ok(); }, 20000);
  const group = (sel, set) => $$(`${sel} .opt`, p).forEach(b => b.onclick = () => { set(+b.dataset.i); $$(`${sel} .opt`, p).forEach(x => x.setAttribute('aria-pressed', x === b)); ok(); });
  group('#chg', i => { ch = i; $('#nowT', p).placeholder = i === 0 ? M.phChanged : M.phSame; }); group('#finds', i => fd = i); $('#nowT', p).oninput = ok;
  await clickOn(p, '#nGo'); st.now = `${M.q} ${M.options[ch]}. ${M.findT}: ${M.finds[fd]}. ${M.because} ${$('#nowT', p).value.trim()}`; REC.ev('compare', { changed: ch, find: fd, text: String(st.now).slice(0, 900) }); save(); p.close(); jWrite('idea'); await endProof(fd); toast(M.saved);
  await wait(1200); journal('concl'); await line(E.review); closeJournal(); thorHide();
});
// round 21 (item 13, Jonatan 2026-12-09: "this is irrelevant too"): the first-idea comparison is taken out of the flow (its code and texts stay for a later round)
BEATS.splice(BEATS.findIndex(b => b.id === 'end.compare'), 1);
beat('end.film', 'end', async () => { await film({ ...E.film, beats: E.film.beats.slice(0, -1) }); /* round 21 (item 14, Jonatan 2026-12-09: "אנרגיה חשמלית is irrelevant"): the last slide ("the next journey") is not shown; its text stays in end.json */ });
// the assessment: one question at a time; first-try answers are counted; feedback from the doc (per option where the doc gives it)
beat('end.quiz', 'end', async () => {
  const S = scene({ id: 'quizbg', place: 'squareLit', enter: () => W3.festival() }); chrome(true); setTitle(E.title, E.sub); trayShow(null); thorHide(); const QU = E.quizUi, I = E.quizIntro;
  const f0 = full(`<h2>${esc(I.title)}</h2><p>${esc(I.text)}</p><div class="row" style="display:flex"><button class="btn primary" id="qGo">${esc(I.btn)}</button></div>`); await clickOn(f0, '#qGo'); f0.close();
  const res = st.quiz.res || [];
  for (let n = res.length; n < E.quiz.length; n++) { const q = E.quiz[n];
    const f = full(`<div class="qz" style="display:flex;flex-direction:column;gap:10px"><div class="prog">${E.quiz.map((_, i) => `<i class="${i < n ? (res[i] ? 'ok' : 'no') : i === n ? 'on' : ''}"></i>`).join('')}</div>
      <span class="tag" style="align-self:flex-start;background:var(--soft);color:var(--navy);font-weight:800;border-radius:8px;padding:2px 10px">${esc(tpl(QU.of, { n: n + 1, of: E.quiz.length }))}</span>
      <p style="font-weight:800;font-size:20px">${esc(q.q)}</p>${q.pic ? `<img src="${A(q.pic)}" alt="" style="width:100%;max-height:240px;object-fit:contain;border-radius:12px">` : ''}${q.missingPic ? `<p style="color:#8a6d00;font-weight:700;background:#fff6d6;border-radius:8px;padding:6px 10px">${esc(QU.picMissing)}</p>` : ''}
      ${q.table ? `<table>${q.table.map((r, i) => `<tr>${r.map(c => i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</table>` : ''}
      ${q.multi ? `<p style="font-size:16px;color:#4a5b70">${esc(QU.multiHint)}</p>` : ''}${optsHtml(q.options, q.multi)}<p class="fb" aria-live="polite" style="min-height:26px"></p><div class="row" style="display:flex;gap:10px"><button class="btn primary" id="qChk" disabled>${esc(QU.check)}</button></div></div>`);
    const picked = new Set(); $$('.opt', f).forEach(b => b.onclick = () => { const i = +b.dataset.i; if (q.multi) picked.has(i) ? picked.delete(i) : picked.add(i); else { picked.clear(); picked.add(i); } $$('.opt', f).forEach(x => x.setAttribute('aria-pressed', picked.has(+x.dataset.i))); $('#qChk', f).disabled = !picked.size; });
    await clickOn(f, '#qChk'); const ans = [...picked].sort(), good = ans.length === q.right.length && ans.every((x, i) => x === [...q.right].sort()[i]);
    $$('.opt', f).forEach(x => { x.disabled = true; const i = +x.dataset.i; if (q.right.includes(i)) x.classList.add('good'); else if (picked.has(i)) x.classList.add('bad'); });
    const fbTxt = good ? q.ok : (q.per && !q.multi ? q.per[ans[0]] || q.no : q.no); $('.fb', f).innerHTML = `<span class="${good ? 'okl' : 'hint'}" style="font-weight:700;color:${good ? 'var(--ok)' : 'var(--warn)'}">${esc(fbTxt)}</span>`;
    res.push(good ? 1 : 0); REC.ev('quiz', { n, q: String(q.q).slice(0, 140), ans: ans.map(i => String(q.options[i]).slice(0, 80)), good: good ? 1 : 0 }); st.quiz = { res, answers: [...(st.quiz.answers || []), ans] }; save(); if (good) star('quiz' + n, $('.qz .prog', f));
    $('#qChk', f).outerHTML = `<button class="btn primary" id="qNext">${esc(n === E.quiz.length - 1 ? QU.finish : QU.next)}</button>`; await clickOn(f, '#qNext'); f.close(); }
  await quizReview(res); const okN = res.filter(Boolean).length; summary('quiz', E.quizIntro.title, [tpl(QU.score, { n: okN, of: E.quiz.length })]);
});
beat('end.final', 'end', async () => {
  scene({ id: 'final', place: 'squareLit', enter: () => W3.festival() }); chrome(true); setTitle(E.title, E.sub); const F = E.final;
  await stampIt(F.stamp.name, F.stamp.sub); closeJournal(); st.partsDone.end = 1; st.finished = true; save();
  { const lp = learnPage(); await new Promise(r => $('#lnX', lp).addEventListener('click', r)); } REC.finish(); await REC.reflect('end'); // what we learned, before goodbye (2026-11-20)
  const openFinal = () => { const p = pop(`<h3>${esc(F.title)}</h3><p style="display:flex;align-items:center;gap:8px"><span style="width:34px;height:34px;display:inline-block">${STAR.replace('<svg', '<svg style="fill:var(--sun);width:34px;height:34px"')}</span>${esc(tpl(F.stars, { n: st.stars }))}</p><p class="q">${esc(F.feel)}</p>${optsHtml(F.feels)}<p class="fb"></p>${offersHtml(F.offers)}<div class="row" style="flex-wrap:wrap;gap:10px"><button class="btn" id="fLearn">${esc(EV.learn.btn)}</button><button class="btn" id="fMap">${esc(F.again)}</button></div>`, { wide: true, pos: [24, 90] }); /* at the side: the lit square stays in view; round 21 (item 15): the card has the usual X */
  $$('.opt', p).forEach(b => b.onclick = () => { st.feel = F.feels[+b.dataset.i]; save(); REC.ev('feel', { text: st.feel }); REC.flush(); $$('.opt', p).forEach(x => x.setAttribute('aria-pressed', x === b)); $('.fb', p).innerHTML = `<span class="okl">${esc(F.thanks)}</span>`; });
  $('#fMap', p).onclick = () => openMap(); $('#fLearn', p).onclick = () => learnPage(); return p; };
  // round 21 (item 15, Jonatan 2026-12-09: "let player close last window and walk in the city freely"): closing the card leaves the pupil in the lit square, free to look around as on the square hub
  // (drag or arrow keys, the hub's turning range), with no task line, no pins, no Thor and no tray; the header stays. A click on the stars counter brings the card back.
  let p = openFinal(); const stars = $('#stars'); stars.style.cursor = 'pointer'; stars.addEventListener('click', () => { if (document.body.classList.contains('freewalk') && !pops.length) { document.body.classList.remove('freewalk'); p = openFinal(); } });
  for (;;) { await p.closed; closePops(); thorHide(); chipTell(''); taskChip(''); trayShow(null); W3.cam.ylim = { yaw: [Math.PI - 1.4, Math.PI + 1.3], pitch: [-.15, .6] }; document.body.classList.add('freewalk'); await new Promise(r => { const t = setInterval(() => { if (!document.body.classList.contains('freewalk')) { clearInterval(t); r(); } }, 200); }); } // the end: the page stays here
});

// round 20d (Jonatan 2026-11-22: 'at the end of the game i also need you to offer the user to play in the gta rjukan game we have built or in the playground'): two cards, each opens in a new tab so the end stays
const OFF_ICO = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>';
function offersHtml(O) { if (!O?.items?.length) return ''; return `<p class="q" style="margin-top:14px">${esc(O.title)}</p><div class="offers">${O.items.map(o => `<a class="offer" id="off-${o.id}" href="${esc(o.href)}" target="_blank" rel="noopener"><img src="${A(o.pic)}" alt=""><b>${esc(o.t)} ${OFF_ICO}</b><span>${esc(o.d)}</span></a>`).join('')}</div>`; }
