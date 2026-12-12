// round 18: header "watch the video" offer for the three concept videos (Jonatan 2026-11-20)
const fs = require('fs');
const P = 'C:/Dev/rjukan-v3-3d/flow/';
const rep = (f, a, b) => { const p = P + f, s = fs.readFileSync(p, 'utf8'); if (!s.includes(a)) throw new Error(f + ': not found: ' + a.slice(0, 80)); if (s.split(a).length !== 2) throw new Error(f + ': not unique: ' + a.slice(0, 80)); fs.writeFileSync(p, s.replace(a, () => b), 'utf8'); };

// 1. header slot, before the journal button
rep('core.js', `  <button class="hb" id="jBtn">`, `  <button class="hb cvBtn" id="cvBtn" hidden>\${ico('play')}<span></span></button>
  <button class="hb" id="jBtn">`);

// 2. film(): keep:true plays over what is open (a header offer must not close Thor's line or the step's card)
rep('core.js', `  closePops(); closeJournal(); holster(); thorHide(); const was = hud.hidden; hud.hidden = true; tbx.hidden = true;`,
  `  if (F.keep) vStop(); else { closePops(); closeJournal(); holster(); thorHide(); } const was = hud.hidden; hud.hidden = true; tbx.hidden = true;`);

// 3. the offer itself, after film()
rep('core.js', `// the big question in the middle of the screen`, `// ---------- the concept video offer in the header (Jonatan 2026-11-20) ----------
// After its own experiment (end of part 2, 3, 4) one button blinks in the header. Only an offer: never plays by itself, never a list (the journal's films tab has them all).
// It stays through the first step of the next section, then goes. Hidden while its MP4 is not on the server (FILMOK). Blink: CSS, off under prefers-reduced-motion.
const CV = C.concepts || {}, cvBtn = $('#cvBtn');
function cvShow() { const k = st.flags.cvOffer, V = k && CV[k], on = !!(V && FILMOK[V.mp4]); cvBtn.hidden = !on; if (!on) return;
  $('span', cvBtn).textContent = CV.btn; cvBtn.title = V.title; cvBtn.setAttribute('aria-label', CV.btn + ': ' + V.title); cvBtn.classList.toggle('blink', !st.flags.cvSeen?.[k]); }
function cvOffer(part) { const V = CV[part]; if (!V || !FILMOK[V.mp4]) return; st.flags.cvOffer = part; st.flags.cvNext = null; save(); cvShow();
  if (!RM && !cvBtn.hidden) gsap.fromTo(cvBtn, { scale: 1.25 }, { scale: 1, duration: .9, ease: 'elastic.out(1,.4)' }); }
function cvStep(B) { const k = st.flags.cvOffer; if (!k || B.part === k) return; // still inside that part
  if (!st.flags.cvNext) { st.flags.cvNext = B.id; save(); return; } // the next section's first step: still offered
  if (st.flags.cvNext !== B.id) { st.flags.cvOffer = st.flags.cvNext = null; save(); cvShow(); } }
cvBtn.onclick = async () => { const V = CV[st.flags.cvOffer]; if (!V) return; (st.flags.cvSeen ||= {})[st.flags.cvOffer] = 1; save(); cvShow(); await film({ mp4: V.mp4, skip: J.filmsSkip, keep: true }); };
cvShow();
// the big question in the middle of the screen`);

// 4. one call at each part's end
rep('p2.js', `closeJournal(); st.partsDone.p2 = 1; save();`, `closeJournal(); st.partsDone.p2 = 1; save(); cvOffer('p2');`);
rep('p3.js', `closeJournal(); st.partsDone.p3 = 1; save();`, `closeJournal(); st.partsDone.p3 = 1; save(); cvOffer('p3');`);
rep('p4.js', `closeJournal(); st.partsDone.p4 = 1; save(); });`, `closeJournal(); st.partsDone.p4 = 1; save(); cvOffer('p4'); });`);

// 5. the runner tells the offer which step runs
rep('run.js', `st.at = B.id; save(); document.body.dataset.beat = B.id;`, `st.at = B.id; save(); document.body.dataset.beat = B.id; cvStep(B);`);

// 6. blink
const css = P + 'cards.css'; let c = fs.readFileSync(css, 'utf8');
if (!c.includes('cvBtn')) fs.writeFileSync(css, c + `
/* concept video offer in the header (round 18) */
.hb.cvBtn{border-color:rgba(0,174,239,.7);color:#fff}
.hb.cvBtn svg{width:20px;height:20px}
.hb.cvBtn.blink{animation:cvBlink 1.3s ease-in-out infinite}
@keyframes cvBlink{0%,100%{background:rgba(255,255,255,.06);box-shadow:0 0 0 0 rgba(0,174,239,0)}50%{background:rgba(0,174,239,.5);box-shadow:0 0 0 5px rgba(0,174,239,.25)}}
@media (prefers-reduced-motion: reduce){.hb.cvBtn.blink{animation:none;background:rgba(0,174,239,.4)}}
`, 'utf8');

// 7. texts: the offer + the journal's films tab
const cj = P + 'content/core.json', J = JSON.parse(fs.readFileSync(cj, 'utf8'));
J.concepts = { _note: 'Header offer after each experiment (round 18, 2026-11-20). btn is WAITING for Jonatan\'s OK. Titles = the approved concept videos.', btn: 'צפו בסרטון',
  p2: { mp4: 'films/c1-straight-line.mp4', title: 'האור מתקדם בקו ישר' },
  p3: { mp4: 'films/c2-transparent-opaque.mp4', title: 'שקוף, שקוף למחצה, אטום' },
  p4: { mp4: 'films/c3-mirror.mp4', title: 'מראה מחזירה את האור' } };
const F = J.journal.films; for (const k of ['p2', 'p3', 'p4']) if (!F.some(f => f.mp4 === J.concepts[k].mp4)) F.push({ mp4: J.concepts[k].mp4, title: J.concepts[k].title });
fs.writeFileSync(cj, JSON.stringify(J, null, 1) + '\n', 'utf8');
console.log('patched r18');
