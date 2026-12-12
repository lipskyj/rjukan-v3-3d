const DEMO = /[?&]demo\b/.test(location.search); // a tour for guests: every stop of the map is open
// ---------- the runner: beats in order, back one step, the journey map, jumps, resume ----------
const bIdx = id => BEATS.findIndex(b => b.id === id);
let at = 0;
// round 19: the opening film may start before the valley is loaded (src/main3d.js W3.boot); every other step waits for it, under the veil and its progress bar
const BOOT = window.W3?.boot || Promise.resolve(); let booted = false; BOOT.then(() => { booted = true; document.body.classList.remove('filmFirst'); });
async function bootWait() { if (booted) return; document.body.classList.remove('filmFirst'); await BOOT; }
async function runBeat(i) { at = i; const B = BEATS[i]; if (B.id === 'p0.film' && !booted) document.body.classList.add('filmFirst'); else await bootWait(); st.at = B.id; save(); document.body.dataset.beat = B.id; cvStep(B);
  NAV.back = null; taskChip(''); readout(false); closePops(); for (const f of $$('.full')) f.remove(); $('#tbxRow').hidden = true; hudLux(null); REC.beatStart(B); await B.fn(); REC.beatEnd(B); }
async function run(from) {
  for (let i = from; i < BEATS.length; i++) {
    if (HUBON && i >= HUB.first && i < HUB.end) { i = (await hubRun(i)) - 1; continue; } // merge build: parts 1-3 from the walking square, in any order (flow/walk.js)
    await runBeat(i); }
  st.at = null; st.finished = true; save();
}
// a jump reloads the page at that beat: nothing is left half-run behind it; the journal and stars are kept
function jumpTo(id) { try { sessionStorage.setItem(KEY + '-jump', id); } catch {} location.hash = 's=' + id; location.reload(); }
// back, one window at a time: a popup, the journal, a full-screen card, a place inside the scene, then the previous step
$('#backBtn').onclick = () => {
  const f = $$('.full').pop(); if (f) { $('.x', f)?.click() || f.remove(); return; }
  if (pops.length) { const p = pops[pops.length - 1]; if (p.dataset.nox) { const b = $('.btn.primary, .btn', p); if (b && !RM) gsap.fromTo(b, { scale: 1.15 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.35)' }); return; } p.close('x'); return; } // the top card; one without X shows its button instead of being dropped (the step waits for it)
  if (jr) { closeJournal(); return; }
  if (held) { holster(); return; }
  if (NAV.back) { const b = NAV.back; NAV.back = null; b(); return; }
  // nothing left to close: the journey map, where the child picks where to go (audit 2026-11-18: a silent reload into the previous step)
  if (at > 0) openMap(); else toast(U.backFirst);
};
// the journey map: a painted map with a pin per stop
function openMap() { /* bug 1 (2026-12-06): closePops() also closed the first-idea card, which has no X and which the step waits for; the map now covers it (z 25 over 19) and closing the map shows it again with its text */
  closeLoose(); const M = C.map, nowPart = (BEATS[bIdx(st.at)] || BEATS[at])?.part, partIdx = p => M.stops.findIndex(s => s.id === p);
  const f = full(`<button class="x" id="mpX" aria-label="${esc(U.close)}">X</button><h2>${esc(U.mapTitle)}</h2>
    <div class="mapW"><img src="${A('journeymap')}" alt=""><svg class="path" viewBox="0 0 100 56.25" preserveAspectRatio="none"><polyline points="${M.stops.map(s => `${s.at[0]},${s.at[1] * .5625}`).join(' ')}" fill="none" stroke="#7a3b16" stroke-width=".5" stroke-dasharray="1.4 1.2" stroke-linecap="round"/></svg>
    ${M.stops.map((s, i) => { const done = !!st.partsDone[s.id] || (s.id === 'end' && st.finished), now = s.id === nowPart, reach = M.stops.reduce((m, x, j) => (st.partsDone[x.id] || x.id === nowPart) ? Math.max(m, j + (st.partsDone[x.id] ? 1 : 0)) : m, 0), open = DEMO || (HUBON && st.flags.hub ? (['p1', 'p2', 'p3'].includes(s.id) || (s.id === 'p4' ? !partsLeft().length : s.id === 'end' ? !!st.partsDone.p4 : i <= reach)) : i <= reach), first = open && BEATS.find(b => b.part === s.id);
      return `<button class="pin${done ? ' done' : ''}${now ? ' now' : ''}${first ? '' : ' soon'}" data-go="${first?.id || ''}" style="left:${s.at[0]}%;top:${s.at[1]}%"><span class="dot"><b>${s.n}</b></span><span class="lb">${esc(s.title)}${now ? ' · ' + esc(U.partNow) : done ? ' · ' + esc(U.partDone) : first ? '' : ' · ' + esc(U.partSoon)}</span></button>`; }).join('')}</div>
    <div class="row" style="display:flex;gap:10px;justify-content:space-between"><button class="btn" id="mpRe">${esc(U.restart)}</button><button class="btn" id="mpCr">${esc(U.credits)}</button></div>`, 'wide');
  if (!RM) gsap.from($$('.pin', f), { y: -30, autoAlpha: 0, stagger: .1, duration: .5, ease: 'bounce.out', delay: .2 });
  $('#mpX', f).onclick = () => f.close(); const MAPPLACE = { p0: 'square', p1: 'square', p2: 'cellar', p3: 'square3', p4: 'valleySide', end: 'squareLit' }; // the map zooms to the part's place first
  // the pin of the part we are in ("אנחנו כאן") closes the map: we are already there (audit 2026-11-18: it restarted the part)
  $$('.pin', f).forEach(b => b.onclick = async () => { if (b.classList.contains('now')) { f.close(); return; } if (!b.dataset.go) { toast(`${$('.lb', b)?.textContent.split(' · ')[0] || ''} · ${U.partSoon}`, { plain: true }); if (!RM) gsap.fromTo(b, { x: -6 }, { x: 0, duration: .5, ease: 'elastic.out(1,.3)' }); return; } /* a locked stop says so (Jonatan 2026-11-18: "stop 6 not opening") */ const part = BEATS.find(x => x.id === b.dataset.go)?.part; if (part === 'p4' && swRideNow()) { f.close(); return; } /* round 12: with the valley's ride, the pin of part 4 rides the cable car (flow/walk.js swRideNow) */ f.close(); closePops(); thorHide(); try { await W3.go(MAPPLACE[part] || 'square'); } catch {} jumpTo(b.dataset.go); });
  $('#mpRe', f).onclick = () => confirmRestart(); $('#mpCr', f).onclick = () => credits();
}
$('#mapBtn').onclick = openMap;
function credits() { const f = full(`<button class="x" id="crX" aria-label="${esc(U.close)}">X</button><h2>${esc(U.credits)}</h2>${C.credits.map(c => `<p style="font-size:16px">${esc(c)}</p>`).join('')}`); $('#crX', f).onclick = () => f.close(); }
function confirmRestart() {
  const f = full(`<h2>${esc(U.restartAsk)}</h2><div class="row" style="display:flex;gap:10px"><button class="btn primary" id="rsYes">${esc(U.restartYes)}</button><button class="btn" id="rsNo">${esc(U.restartNo)}</button></div>`);
  $('#rsNo', f).onclick = () => f.close();
  $('#rsYes', f).onclick = () => { REC.ev('restart'); wipe(); try { sessionStorage.removeItem(KEY + '-jump'); } catch {} history.replaceState(null, '', location.pathname + location.search); location.reload(); };
}
function resume() {
  const b = BEATS[bIdx(st.at)];
  const f = full(`<h2>${esc(U.resumeTitle)}</h2><p>${esc(U.resumeLead)}</p><div class="row" style="display:flex;gap:10px;flex-wrap:wrap">${b ? `<button class="btn primary" id="rsGo">${esc(U.resumeGo)}</button>` : ''}<button class="btn" id="rsMap">${esc(U.mapTitle)}</button><button class="btn" id="rsNew">${esc(U.restart)}</button></div>`);
  return new Promise(r => { if (b) $('#rsGo', f).onclick = () => { f.close(); r(bIdx(b.id)); }; $('#rsMap', f).onclick = () => openMap(); $('#rsNew', f).onclick = () => confirmRestart(); });
}
// a beat reached by a jump gets what earlier beats would have given (the lux meter, the torch…)
function presets(i) { for (let k = 0; k < i; k++) BEATS[k].preset?.(); for (const [k, need] of Object.entries(PRESET_TOOLS)) if (i > bIdx(need)) st.tools[k] = 1; save(); }
const PRESET_TOOLS = { meter: 'p1.roam', torch: 'p1.explore', binoc: 'p1.explore', micro: 'p1.explore' };
document.body.insertAdjacentHTML('beforeend', `<div class="mockTag">${esc(U.tag)}</div>`);
if (STUDIO) document.body.insertAdjacentHTML('beforeend', `<div class="studioTag" title="${STUDIO.n} טקסטים שונו">${esc(STUDIO.label)}</div>`); // so a draft is never taken for the real game
window.__muted = /[?&]muted\b/.test(location.search);
(async () => {
  let jump = null; try { jump = sessionStorage.getItem(KEY + '-jump'); sessionStorage.removeItem(KEY + '-jump'); } catch {}
  const h = decodeURIComponent(location.hash.slice(1)); if (h) history.replaceState(null, '', location.pathname + location.search);
  if (!jump && h) jump = h.startsWith('s=') ? h.slice(2) : (BEATS.find(b => b.part === h)?.id || null);
  let from = jump && bIdx(jump) >= 0 ? bIdx(jump) : 0;
  if (!jump && st.at && bIdx(st.at) > 0) { await bootWait(); chrome(true); scene({ id: 'resume', place: 'square' }); from = await resume(); }
  if (from > 0) { await bootWait(); presets(from); chrome(true); }
  await run(from);
})();
