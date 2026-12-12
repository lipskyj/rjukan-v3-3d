// ---------- Rjukan v2 · round 2 core (2026-11-16) ----------
// A scene-first game: the world fills the screen under a slim HUD. Things are found by clicking in the scene. Guesses, results and
// conclusions are written into a light side journal ("יומן מסע"). Tools are collected into a toolbox and held in a first-person hand.
// Every text comes from the content files (content2/*.json). Parts add their beats in p1.js … end.js; run.js walks them.
const C = JSON.parse(document.getElementById('content').textContent);
// The v3 studio (/rjukan/v3/studio/, 2026-12-01): ?draft=1 plays the team's draft (localStorage 'rjukan-v3-studio'), ?v=N plays
// team version N (/api/board-v3). A board only replaces texts that exist; the game's logic and order stay as they are.
const STUDIO = (() => { const q = new URLSearchParams(location.search); let b = null, label = '';
  try {
    if (q.get('v')) { const x = new XMLHttpRequest(); x.open('GET', '/api/board-v3?op=version&n=' + (+q.get('v') || 0), false); x.send();
      if (x.status === 200) { const v = JSON.parse(x.responseText); b = v.board; label = 'גרסת צוות v' + v.n + (v.name ? ' · ' + v.name : ''); } }
    else if (q.has('draft')) { b = JSON.parse(localStorage.getItem('rjukan-v3-studio') || 'null'); label = 'טיוטה מהסטודיו'; }
  } catch { b = null; }
  if (!b || !b.texts || typeof b.texts !== 'object') return null;
  let n = 0;
  for (const [p, t] of Object.entries(b.texts)) { const k = p.split('.'), last = k.pop(); let o = C; for (const x of k) o = o == null ? o : o[x];
    if (o && typeof o[last] === 'string' && typeof t === 'string') { o[last] = t; n++; } }
  return { label, n }; })();
const TROLL = `/*TROLL*/`, PICS = /*PICS*/[];
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), RM = matchMedia('(prefers-reduced-motion: reduce)').matches, U = C.ui, J = C.journal;
const EV = J.cards; // evidence cards + the "what we learned" page (texts: journal.cards)
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); // **bold** terms in content texts
const fmtLux = v => v >= 1000 ? Math.round(v).toLocaleString('en-US') : v >= 10 ? String(Math.round(v)) : v >= 1 ? v.toFixed(1) : v.toFixed(2);
const tpl = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
const A = id => PICS.includes(id + '.jpg') ? `assets/${id}.jpg` : `assets/${id}.webp`; // a picture by id
const wait = ms => new Promise(r => setTimeout(r, RM ? Math.min(ms, 120) : ms));
const tween = (t, v) => RM ? (gsap.set(t, { ...v, duration: 0 }), Promise.resolve()) : gsap.to(t, v).then();
const clickOn = (root, sel) => new Promise(r => { const b = $(sel, root); b.onclick = () => r(b); });
const ICONS = { // line icons (no emoji anywhere)
  back: '<path d="M9 6l6 6-6 6"/>', book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7M8 11h7"/>', map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
  box: '<path d="M3 9h18v11H3z"/><path d="M8 9V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3M3 13h18"/>', check: '<path d="M5 12l5 5 9-10"/>', star: '<path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z"/>',
  ruler: '<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', play: '<path d="M7 4l13 8-13 8z"/>',
  spk: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>', spkOff: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9l5 6M21 9l-5 6"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>'
};
const ico = (k, extra = '') => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" ${extra}>${ICONS[k]}</svg>`;
const STAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS.star.match(/d="([^"]+)"/)[1]}"/></svg>`;

// ---------- the journey, kept in this browser (guarded: blocked storage only means nothing is kept) ----------
const KEY = 'rjukan-v2-r2-1' + (STUDIO ? '-studio' : ''); // a studio play keeps its own save, apart from the real journey
const fresh = () => ({ idea: '', now: null, at: null, finished: false, found: {}, done: {}, guesses: {}, results: {}, concl: {}, reads: [], tools: {}, stars: 0, starFor: {}, stamps: [], partsDone: {}, quiz: {}, drawings: {}, flags: {}, order: [], cards: {}, proofs: {} });
// round 6 (2026-12-11, full audit: a step link kept old progress, so a playtest played differently in his browser): ?fresh starts a clean play once; the flag leaves the address, so a reload keeps the new progress
const FRESH = /[?&]fresh\b/.test(location.search); if (FRESH) { try { localStorage.removeItem(KEY); const u = new URL(location.href); u.searchParams.delete('fresh'); history.replaceState(null, '', u.pathname + (u.search.length > 1 ? u.search : '') + u.hash); } catch {} }
const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && typeof v === 'object' ? { ...fresh(), ...v } : null; } catch { return null; } };
let st = load() || fresh();
function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* private window: the journey lives until the page closes */ } journeyRec(); }
function wipe() { st = fresh(); try { localStorage.removeItem(KEY); } catch {} mediaClear(); }
// pictures for the journal (scene shots) and the first idea by voice: kept in IndexedDB, too big for localStorage. MEDIA holds them in memory so the journal can draw at once
const MEDIA = {}, MURL = {};
function idb(mode, fn) { return new Promise(res => { try { const q = indexedDB.open('rjukan-v3-media', 1); q.onupgradeneeded = () => q.result.createObjectStore('m'); q.onerror = () => res(null);
  q.onsuccess = () => { const db = q.result; try { const tx = db.transaction('m', mode), r = fn(tx.objectStore('m')); tx.oncomplete = () => { db.close(); res(typeof r === 'function' ? r() : null); }; tx.onerror = tx.onabort = () => { db.close(); res(null); }; } catch { db.close(); res(null); } }; } catch { res(null); } }); }
const mediaReady = idb('readonly', s => { const k = s.getAllKeys(), v = s.getAll(); return () => k.result.forEach((x, i) => MEDIA[x] = v.result[i]); });
function mediaPut(k, v) { MEDIA[k] = v; if (MURL[k]) { URL.revokeObjectURL(MURL[k]); delete MURL[k]; } return idb('readwrite', s => { s.put(v, k); }); }
function mediaClear() { for (const k in MEDIA) delete MEDIA[k]; return idb('readwrite', s => { s.clear(); }); }
if (FRESH) mediaClear(); // ?fresh: the journal's pictures go too
// a stored clip or picture as a src: blobs get an object URL once, pictures are data URLs already
const mediaSrc = k => { const v = MEDIA[k]; if (!v) return ''; if (typeof v === 'string') return v; return MURL[k] ||= URL.createObjectURL(v); };
const ideaClip = () => MEDIA['idea-voice'] ? `<audio class="clip" controls preload="none" src="${mediaSrc('idea-voice')}"></audio>` : '';
const shotImg = k => MEDIA['shot-' + k] ? `<img class="jshot" src="${MEDIA['shot-' + k]}" alt="">` : '';
// a small picture of the stage as the learner sees it: the 3D frame (rendered and read in the same frame), the drawing layer and the pictures on it. About 480 px JPEG, about 40 KB
function stageShot(w = 480) { try { const o = window.W3?.snap?.(w); if (!o) return ''; const g = o.getContext('2d'), k = o.width / innerWidth;
    for (const el of [fx, ...$$('.spr', stage)]) { if (!el.isConnected || !el.getClientRects().length || getComputedStyle(el).visibility === 'hidden' || el.hidden) continue; const r = el.getBoundingClientRect(); if (el.tagName === 'IMG' && !el.complete) continue; try { g.drawImage(el, r.left * k, r.top * k, r.width * k, r.height * k); } catch {} }
    for (const q of [.72, .55, .4, .3]) { const d = o.toDataURL('image/jpeg', q); if (d.length < 56000) return d; } return ''; } catch { return ''; } }
async function keepShot(k) { if (MEDIA['shot-' + k]) return; const d = stageShot(); if (d) await mediaPut('shot-' + k, d); }
window.__g = { get rec() { return REC; }, get st() { return st; }, get SC() { return SC; }, get held() { return held; }, evCard: id => evCard(id), guessCard: (...a) => guessCard(...a), chipTell: t => chipTell(t), thor: (t, o) => thor(t, o), toast: (t, o) => toast(t, o), beats: () => BEATS.map(b => b.id) }; // evCard: for qa-fixes/card-probe.mjs

// ---------- the HUD ----------
const hud = document.createElement('div'); hud.className = 'hud'; hud.hidden = true;
hud.innerHTML = `<button class="hb back" id="backBtn" aria-label="${esc(U.back)}">${ico('back')}<span>${esc(U.back)}</span></button>
  <div class="ptitle" id="ptitle"></div><div class="sp"></div><div class="tray" id="tray"></div><div class="sp"></div>
  <div class="hlux" id="hlux" hidden><small>${esc(U.luxShort)}</small><span class="lcd" id="hluxV">–</span></div>
  <div class="stars" id="stars" title="${esc(U.starsTitle)}">${STAR}<span id="starN">0</span></div>
  <button class="hb" id="vBtn" hidden aria-label="${esc(U.voice)}" aria-pressed="true">${ico('spk')}</button>
  <button class="hb cvBtn" id="cvBtn" hidden>${ico('play')}<span></span></button>
  <button class="hb" id="jBtn">${ico('book')}<span>${esc(J.title)}</span></button>
  <button class="hb" id="mapBtn">${ico('map')}<span>${esc(U.mapTitle)}</span></button>`;
app.append(hud);
function setTitle(part, sub) { $('#ptitle').innerHTML = `<small>${esc(U.cornerQ || sub || '')}</small>${esc(sub ? sub + ' · ' : '')}${esc(part || '')}`; } // V3: the yellow corner line is the leading question
function chrome(on) { hud.hidden = !on; $('#starN').textContent = st.stars; tbx.hidden = !on || !Object.keys(st.tools).length; }

// stars: one per finished task, flying from where it was won to the counter
function star(key, from) {
  if (st.starFor[key]) return; st.starFor[key] = 1; st.stars++; save();
  const n = $('#starN'), to = $('#stars').getBoundingClientRect(); const s = document.createElement('div'); s.className = 'flyStar'; s.innerHTML = STAR; app.append(s);
  const r = from?.getBoundingClientRect?.() || { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  if (RM) { s.remove(); n.textContent = st.stars; return; }
  gsap.fromTo(s, { left: r.left + r.width / 2 - 20, top: r.top + r.height / 2 - 20, scale: .4 }, { left: to.left + 4, top: to.top + 2, scale: 1, duration: 1, ease: 'power2.in', onComplete: () => { s.remove(); n.textContent = st.stars; gsap.fromTo('#stars', { scale: 1.3 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.35)' }); } });
  gsap.fromTo(s, { rotate: 0 }, { rotate: 360, duration: 1 });
}
// the mission tray: "?" boxes that fill with the thing's picture as it is found
function trayShow(items) { const t = $('#tray'); t.innerHTML = items ? items.map(it => `<button class="slot" data-id="${it.id}" aria-label="${esc(it.label)}">?</button>`).join('') : ''; items?.forEach(it => trayMark(it, true));
  $$('.slot', t).forEach(b => b.onclick = e => { e.stopPropagation(); const it = items.find(x => x.id === b.dataset.id); if (it) trayCard(it, b); }); }
// a tap on a tray picture: what it is, where, done or not, and the next step (Jonatan 2026-11-19: "user not always know what is missing")
const TRAY_WHERE = { candle: 'restaurant', bulbs: 'restaurant', cat: 'restaurant', car: 'street', sign: 'street', moon: 'house', plankton: 'house' };
function trayCard(it, b) { closeLoose(); const T = U.tray, id = it.id, found = !!st.found[id], done = !!st.done[id], here = { restaurant: ['restaurant', 'corner'], street: ['street'], house: ['room'] }[TRAY_WHERE[id]]?.includes(SC?.def.id), wh = !here && TRAY_WHERE[id] && C.p1.hub.enter[TRAY_WHERE[id]]; // "where to go" only when you are not already there
  const next = done ? T.done : !found ? T.lost : !st.guesses[id] ? (id === 'bulbs' ? `${T.found} ${it.hint}` : T.found) /* round 19: the bulbs' guess is at the generator, say so */ : (it.beforeAfter || it.hint || T.found);
  const clue = !found ? tpl(T.clue, { where: wh || it.label }) : ''; // a "?" gives a clue: where to go, or (when you are already there) what to look for (Jonatan 2026-11-19: "if I don't find the last 2/3... need a clue")
  pop(`<h3>${found ? `<img src="${A(it.icon)}" alt="">${esc(it.label)}` : '?'}</h3><p>${esc(next)}</p>${clue ? `<p class="hint"><b>${esc(clue)}</b></p>` : ''}${found && !done && wh ? `<p><b>${esc(wh)}</b></p>` : ''}`, { at: b }); }
// the first find: one short line on what the tray is
function trayHelp() { if (st.flags.trayHelp) return; st.flags.trayHelp = 1; save(); const t0 = Date.now();
  const d = document.createElement('div'); d.className = 'trayTip'; d.textContent = U.tray.help; d.style.visibility = 'hidden'; document.body.append(d);
  const go = () => { if (!d.isConnected) return; const r = $('#tray').getBoundingClientRect(); d.style.top = (r.bottom + 10) + 'px'; d.style.left = (r.left + r.width / 2) + 'px'; const me = d.getBoundingClientRect();
    if (d._hit()) return Date.now() - t0 < 90000 ? setTimeout(go, 500) : d.remove();
    d.style.visibility = ''; document.body.classList.add('trayTipOn'); const end = () => { d.remove(); document.body.classList.remove('trayTipOn'); };
    if (RM) d._tl = setTimeout(end, 7000); else d._tl = gsap.timeline().from(d, { y: -10, autoAlpha: 0, duration: .4 }).to(d, { autoAlpha: 0, duration: .6, delay: 7, onComplete: end }); };
  d._hit = () => { const me = d.getBoundingClientRect(); return cardsBusy() || blockers(e => e.matches('#tray,.hud,.tbxRow,#backBtn,.task3d')).some(b => boxHit(me, b)); };
  d._back = () => { if (RM) clearTimeout(d._tl); else d._tl?.kill(); gsap.set(d, { y: 0, opacity: 1 }); d.style.visibility = 'hidden'; document.body.classList.remove('trayTipOn'); setTimeout(go, 500); }; // a card opened on it: it goes back to waiting (settle)
  go(); } // a bubble under the tray. Round 21 QA: it sat on the corner of the generator card at 1366 px, so it now waits until no card is open and nothing is under it, and the task line steps aside for its 7 s
function trayMark(it, quiet) { const s = $(`#tray .slot[data-id="${it.id}"]`); if (!s) return; if (st.done[it.id]) chipHint = ''; setTimeout(chipDraw, 0);
  if (st.found[it.id] && !s.classList.contains('found')) { s.classList.add('found'); s.innerHTML = `<img src="${A(it.icon)}" alt="${esc(it.label)}">`; if (!quiet && !RM) gsap.fromTo(s, { scale: 1.8, rotate: -12 }, { scale: 1, rotate: 0, duration: .7, ease: 'back.out(2)' }); if (!quiet) trayHelp(); }
  s.classList.toggle('done', !!st.done[it.id]); }
function toast(t, o = {}) { if (!o.now && cardsBusy()) { toastWait.push([t, o.t0 ? o : { ...o, t0: Date.now() }]); toastWait.splice(0, toastWait.length - 3); return; } /* 2026-12-08: a toast waits while a card is open or a film plays, and shows when it closes */ const el = document.createElement('div'); el.className = 'toast' + (o.plain ? ' plain' : '') + (o.cls ? ' ' + o.cls : ''); el.innerHTML = (o.plain ? '' : ico('check')) + esc(t); /* plain: a neutral notice, not a green "done" (sweep 2026-11-19) */ el.setAttribute('role', 'status'); app.append(el);
  el._t = [t, o.t0 ? o : { ...o, t0: Date.now() }]; if (!o.now && !toastPlace(el)) { el.remove(); toastWait.push(el._t); toastWait.splice(0, toastWait.length - 3); return null; } // round 21 (item 9): a toast never sits on another box: top, else bottom centre, else it waits
  if (!RM) gsap.fromTo(el, { y: -12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .3 }); tipAway(); setTimeout(() => RM ? el.remove() : gsap.to(el, { autoAlpha: 0, duration: .4, onComplete: () => el.remove() }), 2200); return el; }

// ---------- the stage: one 16:9 world under the HUD, cover-fit, aligned to the top ----------
const stage = document.createElement('div'); stage.className = 'stage'; app.prepend(stage);
const fx = document.createElement('canvas'); fx.className = 'fx';
function fit() { if (SC?.def.place) { Object.assign(stage.style, { width: innerWidth + 'px', height: innerHeight + 'px', left: 0, top: 0 }); fx.width = innerWidth; fx.height = innerHeight; SC?.draw?.(); return; }
  const top = hud.hidden ? 0 : 56, H = innerHeight - top, w = Math.max(innerWidth, H * 16 / 9), h = w * 9 / 16, al = SC?.def.align || 'center'; // which edge to keep when the screen is wider than 16:9
  Object.assign(stage.style, { width: w + 'px', height: h + 'px', left: (innerWidth - w) / 2 + 'px', top: top + (al === 'top' ? 0 : al === 'bottom' ? H - h : (H - h) / 2) + 'px' }); fx.width = Math.round(w); fx.height = Math.round(h); SC?.draw?.(); }
addEventListener('resize', fit);
const pt = e => { const r = stage.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100 }; }; // a pointer in stage %
const toScreen = (x, y) => { const r = stage.getBoundingClientRect(); return { x: r.left + r.width * x / 100, y: r.top + r.height * y / 100 }; };
let SC = null; // the scene on stage
// scene(def): def = { id, pic, pics: {name: id} (extra full-frame layers), hots: [...], dark: (S)=>0..1 (darkness over the picture), lights: (S)=>[{x,y,r,a}] (holes in the dark),
//   glows: (S)=>[{x,y,r,c,a}] (added light), lux: (S,x,y)=>number, place: (x,y)=>name, credit, temp, onTool: (tool,p,S,e)=>bool, enter: (S)=>void }
function scene(def) {
  SC?.leave(); stage.innerHTML = ''; const S = { def, s: {}, hotEls: {}, mouse: { x: 50, y: 50, in: false } }; SC = S; fit();
  const img = id => { const i = document.createElement('img'); i.className = 'pic'; i.src = A(id); i.alt = ''; i.draggable = false; return i; };
  const is3d = !!def.place; S.is3d = is3d;
  if (is3d) { S.pic = null; S.arrived = W3.go(def.place, def.go || {}); S.landed = false; S.arrived.then(() => { S.landed = true; }, () => { S.landed = true; }); /* bug 4 (2026-12-06): the markers of a place show only once the camera has arrived there; during the flight the new scene's markers were drawn over the old one (the restaurant's over the square) */ } else { S.pic = img(def.pic); stage.append(S.pic); } S.layers = {};
  for (const [k, id] of Object.entries(def.pics || {})) { const i = img(id); i.style.opacity = 0; S.layers[k] = i; stage.append(i); }
  S.spr = document.createElement('div'); S.spr.className = 'layer'; stage.append(S.spr, fx);
  S.hotL = document.createElement('div'); S.hotL.className = 'layer'; S.hotL.style.pointerEvents = 'none'; stage.append(S.hotL);
  if (def.temp) stage.insertAdjacentHTML('beforeend', `<span class="tmp">${esc(U.tempPic)}</span>`);
  if (def.credit) stage.insertAdjacentHTML('beforeend', `<span class="credit">${esc(def.credit)}</span>`);
  S.layer = (k, on, dur = .6) => RM ? (S.layers[k].style.opacity = on) : gsap.to(S.layers[k], { opacity: on, duration: dur });
  S.addHot = h => { const b = document.createElement('button'); b.className = 'hot' + (h.pulse ? ' pulse' : '') + (h.quiet ? ' quiet' : ''); b.dataset.id = h.id; b.setAttribute('aria-label', h.label);
    Object.assign(b.style, { left: h.x + '%', top: h.y + '%', width: h.w + '%', height: h.h + '%', pointerEvents: 'auto' }); if (h.round) b.style.borderRadius = '50%';
    b.innerHTML = h.tip === false ? '' : `<span class="tip">${esc(h.label)}</span>`;
    b.onclick = e => { e.stopPropagation(); if (held && def.onTool && (held !== 'meter' || (h.measure && (!h.item || st.guesses?.[h.item] != null))) && def.onTool(held, pt(e), S, e, h)) return; h.on?.(b, S, e); }; // a held meter measures only at measuring spots (and on empty scenery)
    if (is3d && h.p3) { b.classList.add('ring'); if (h.lab !== false) b.classList.add('lab'); b._h = h;
      b.addEventListener('pointerenter', () => W3.hover(typeof h.p3 === 'function' ? h.p3() : h.p3, h.r || .3)); b.addEventListener('pointerleave', () => W3.hover(null)); }
    S.hotL.append(b); S.hotEls[h.id] = b; return b; };
  // every frame: each 3D-pinned hot follows its thing on screen (and hides when it is behind the camera or tiny)
  // def.next = N: only the next N open tasks (hots grouped by item) show their marker; done and decor hots go quiet but stay clickable (audit 2026-11-18: 8 stars at once)
  const grpOf = h => [].concat(h.item || h.id)[0], openOf = h => h.todo === true || (!!h.item && [].concat(h.item).some(id => !st.done[id]));
  if (is3d) { S.frame = () => { const r = stage.getBoundingClientRect(); const nx = def.next ? [...new Set(Object.values(S.hotEls).map(b => b._h).filter(h => h && openOf(h)).map(grpOf))].slice(0, def.next) : null; for (const b of Object.values(S.hotEls)) { const h = b._h; if (!h) continue;
      const p = typeof h.p3 === 'function' ? h.p3() : h.p3; if (!p) { b.hidden = true; continue; } const q = W3.project(p, stage), rad = Math.max(h.min || 26, h.px || W3.pxRadius(p, h.r || .3));
      const out = q.behind || q.x < -5 || q.x > 105 || q.y < -5 || q.y > 105; b.hidden = out || !S.landed || (h.show && !h.show());
      const todo = h.todo === true || (!!h.item && [].concat(h.item).some(id => !st.done[id])), tgt = !!held && (h.tool === held || (held === 'meter' && !!h.measure && !h.noTarget));
      b.classList.toggle('todo', todo && !held); b.classList.toggle('target', tgt); if (nx) b.classList.toggle('rest', !tgt && !h.show && (h.rest ? !!h.rest() : !(todo && nx.includes(grpOf(h)))));
      const wp = rad * 2 * (h.ax || 1) / r.width * 100, hp = rad * 2 * (h.ay || 1) / r.height * 100; const qy = Math.max(q.y, (84 - r.top) / r.height * 100 + hp / 2); /* round 20: a pin never sits under the top bar (the moon did) */ b.style.left = (q.x - wp / 2) + '%'; b.style.top = (qy - hp / 2) + '%'; b.style.width = wp + '%'; b.style.height = hp + '%'; b.style.zIndex = Math.max(1, Math.round(2000 - rad)); /* small things on top of big ones */ } };
    W3.frame.push(S.frame); }
  S.hot = id => S.hotEls[id]; S.dropHot = id => { S.hotEls[id]?.remove(); delete S.hotEls[id]; };
  S.sprite = (id, src, x, y, w, extra = {}) => { let e = S.spr.querySelector(`[data-id="${id}"]`); if (!e) { e = document.createElement('img'); e.className = 'spr'; e.dataset.id = id; e.alt = ''; S.spr.append(e); }
    e.src = src; Object.assign(e.style, { left: x + '%', top: y + '%', width: w + '%', ...extra }); return e; };
  (def.hots || []).forEach(S.addHot);
  // darkness, holes of light, added glow, the torch beam: one canvas over the picture
  S.draw = () => { const g = fx.getContext('2d'), W = fx.width, Hh = fx.height, P = (x, y) => [x / 100 * W, y / 100 * Hh]; g.clearRect(0, 0, W, Hh);
    const d = def.dark ? def.dark(S) : 0, torch = held === 'torch' && S.mouse.in && !def.noTorch && !is3d;
    if (d > 0) { g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(2,6,14,${d})`; g.fillRect(0, 0, W, Hh); g.globalCompositeOperation = 'destination-out';
      const holes = (def.lights ? def.lights(S) : []).concat(torch ? [{ x: S.mouse.x, y: S.mouse.y, r: def.beam || 9, a: 1 }] : []);
      for (const L of holes) { const [x, y] = P(L.x, L.y), r = L.r / 100 * W, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(0,0,0,${L.a ?? 1})`); gr.addColorStop(.55, `rgba(0,0,0,${(L.a ?? 1) * .7})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
    g.globalCompositeOperation = 'lighter';
    for (const L of (def.glows ? def.glows(S) : [])) { const [x, y] = P(L.x, L.y), r = L.r / 100 * W, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, L.c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = L.a ?? 1; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    if (torch) { const hr = handRect(), [mx, my] = P(S.mouse.x, S.mouse.y), sr = stage.getBoundingClientRect(), hx = (hr.left + hr.width * .3 - sr.left) / sr.width * W, hy = (hr.top + hr.height * .12 - sr.top) / sr.height * Hh, rr = (def.beam || 9) / 100 * W;
      const ang = Math.atan2(my - hy, mx - hx), nx = -Math.sin(ang), ny = Math.cos(ang), gr = g.createLinearGradient(hx, hy, mx, my); gr.addColorStop(0, 'rgba(255,236,170,.32)'); gr.addColorStop(1, 'rgba(255,236,170,.06)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(hx + nx * 8, hy + ny * 8); g.lineTo(mx + nx * rr * .8, my + ny * rr * .8); g.lineTo(mx - nx * rr * .8, my - ny * rr * .8); g.lineTo(hx - nx * 8, hy - ny * 8); g.fill();
      const sp = g.createRadialGradient(mx, my, 0, mx, my, rr); sp.addColorStop(0, 'rgba(255,240,190,.35)'); sp.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = sp; g.beginPath(); g.arc(mx, my, rr, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'source-over'; def.after?.(S); };
  S.luxAt = (x, y) => def.lux ? def.lux(S, x, y) : 0;
  // 2026-12-08: a click near an object counts as a click on its pin: the nearest visible, enabled 3D pin within 110 px (at 1366 px wide; scaled with the window) of a tap on scenery (no tool held, no drag), and the pointer cursor + hover look on that pin while the mouse is inside the radius
  let tapDown = null, nearB = null; if (is3d) addEventListener('pointerdown', e => { tapDown = [e.clientX, e.clientY]; }, true);
  const nearPin = (cx, cy) => { if (held || !is3d || SC !== S || pops.length) return null; let best = null, bd = 110 * innerWidth / 1366;
    for (const b of Object.values(S.hotEls)) { if (!b._h || b.hidden || b.disabled || !b.getClientRects().length || getComputedStyle(b).visibility === 'hidden') continue; const r = b.getBoundingClientRect(), d = Math.hypot(cx - (r.left + r.width / 2), cy - (r.top + r.height / 2)); if (d <= bd) { bd = d; best = b; } } return best; };
  const nearMark = (e) => { const b = e && S.mouse?.in && !pops.length ? nearPin(e.clientX, e.clientY) : null; if (b !== nearB) { nearB?.classList.remove('near'); b?.classList.add('near'); nearB = b; document.body.classList.toggle('pinNear', !!b); } };
  const mv = e => { S.mouse = { ...pt(e), in: true }; if (is3d && e.target !== W3.world.renderer.domElement) W3.pointerFrom(e); if (held) { S.draw(); toolMove(e); } def.move?.(S, S.mouse, e); if (is3d) nearMark(e); };
  stage.onpointermove = mv; stage.onpointerleave = () => { S.mouse.in = false; S.draw(); toolMove(null); };
  stage.ondragstart = e => e.preventDefault(); stage.onclick = e => { if (held && def.onTool) def.onTool(held, pt(e), S, e, null); };
  S.leave = () => { nearB?.classList.remove('near'); document.body.classList.remove('pinNear'); S.gone = true; S.timers?.forEach(clearTimeout); if (S.frame) W3.frame.splice(W3.frame.indexOf(S.frame), 1); def.leave?.(S); };
  if (is3d) { W3.onMove = e => { if (SC === S) mv(e); }; W3.onTap = e => { if (SC !== S) return false; if (held && def.onTool) def.onTool(held, pt(e), S, e, null); else if (!held) { const b = tapDown && Math.hypot(e.clientX - tapDown[0], e.clientY - tapDown[1]) < 6 ? nearPin(e.clientX, e.clientY) : null; if (b) b.click(); else { def.tap?.(pt(e), S, e); REC.dead?.(e.clientX, e.clientY); } } else def.tap?.(pt(e), S, e); return true; }; }
  S.timer = (fn, ms) => { (S.timers ||= []).push(setTimeout(() => !S.gone && fn(), ms)); };
  stage.className = 'stage' + (is3d ? ' s3d' : '') + (held ? ' tool-' + held : ''); dock.classList.toggle('top', !!def.thorTop); def.enter?.(S); S.draw();
  if (!RM && !is3d) gsap.fromTo(stage, { opacity: 0 }, { opacity: 1, duration: .6 });
  return S;
}

// ---------- small popups (anchored near what was clicked), with an X ----------
let pops = [];
// 2026-12-08: nothing talks over an open card or a film: one body class (cardopen) hides the "drag to look around" chip, the pin labels and the task line (CSS), and toasts wait
const toastWait = [], cardsBusy = () => pops.length > 0 || !!document.querySelector('.film');
// round 21 (item 9, Jonatan 2026-12-09: "too many overlapping here"): nothing sits on anything. One line shows in one place: a callout that says what Thor or the task line says
// takes it over; Thor (no button) steps aside when his box would sit over a reading box, the kids' shelf, a callout, the tray, a card or the drag chip (his line stays in the task line, the voice goes on); a toast
// goes to free space or waits.
const BLK = '.thor .av,.thor .bub,.call3,.readBox,.kids3,.pop,.hint3d,.task3d,#tray,.tbxRow,#backBtn,.hud';
const boxVis = e => { const c = getComputedStyle(e); if (e.hidden || c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .05) return null; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 ? r : null; };
const boxHit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 4 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4;
const boxLay = e => { const c = getComputedStyle(e); if (e.hidden || c.display === 'none' || (c.visibility === 'hidden' && !e.matches('.pop'))) return null; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 ? r : null; }; // a box fading in already counts (a card that has just opened is still visibility:hidden for its first frame)
const blockers = skip => [...document.querySelectorAll(BLK)].filter(e => !(skip && skip(e))).map(boxLay).filter(Boolean);
const toastFree = el => { const r0 = el.getBoundingClientRect(), dy = +gsap.getProperty(el, 'y') || 0, me = { left: r0.left - 10, right: r0.right + 10, top: r0.top - dy - 10, bottom: r0.bottom - dy + 10 }; /* a 10 px margin: the callouts float */ /* the box where its entrance animation ends */ return !blockers().some(b => boxHit(me, b)) && ![...document.querySelectorAll('.toast')].filter(o => o !== el && (o.compareDocumentPosition(el) & 4) && o.getBoundingClientRect().width > 0 && +getComputedStyle(o).opacity > .05).some(o => boxHit(me, o.getBoundingClientRect())); }; // a toast also keeps off an earlier toast
const toastPlace = el => { if (toastFree(el)) return true; el.style.top = 'auto'; el.style.bottom = '28px'; return toastFree(el); };
const normT = t => String(t || '').replace(/s+/g, ' ').trim();
/* round 21: a pin's hover label steps aside (is hidden) while it would sit on Thor, a toast, a callout or a card; checked every frame, it is only a label */
function tipAway() { try { const bl = [...blockers(e => e.matches('.task3d,.hud,#tray,.tbxRow,#backBtn')), ...[...document.querySelectorAll('.toast')].map(e => e.getBoundingClientRect()).filter(r => r.width > 0 && r.height > 0)]; document.querySelectorAll('.stage .hot .tip').forEach(t => { const r = t.getBoundingClientRect(); t.classList.toggle('tipaway', r.width > 0 && bl.some(b => boxHit(r, b))); }); } catch (e) {} }
(function tipLoop() { tipAway(); requestAnimationFrame(tipLoop); })(); // every frame: a label that would sit on a box is hidden before it is ever drawn
function settle() { try {
  const calls = [...document.querySelectorAll('.call3')].filter(boxVis).map(e => normT(e.textContent)), ct = normT(chip.textContent); chip.classList.toggle('dup', !!ct && calls.includes(ct));
  if (!dock.hidden && !$('#acts').children.length) { const mine = [$('.av', dock), $('.bub', dock)].map(e => e.getBoundingClientRect()).filter(r => r.width > 0 && r.height > 0), dup = calls.includes(normT($('#say').textContent)),
      over = blockers(e => dock.contains(e) || e.matches('.task3d,.hud')).some(b => mine.some(m => boxHit(m, b))), away = dup || over;
    if (away && !dock.classList.contains('away')) { dock.classList.add('away'); chipDraw(); } } // sticky until his next line: the task line and the cards move when he steps aside, and un-hiding him would make them flicker
  else if (dock.classList.contains('away')) dock.classList.remove('away');
  tipAway();
  { const tt = document.querySelector('.trayTip'); if (tt && tt._hit && tt.style.visibility !== 'hidden' && tt._hit()) tt._back(); } // the tray tip goes back to waiting when a card opens on it
  document.querySelectorAll('.toast:not(.pred)').forEach(el => { if (el._t && !toastPlace(el)) { el.remove(); toastWait.push(el._t); toastWait.splice(0, toastWait.length - 3); } });
  if (toastWait.length && !cardsBusy()) { const [t, o] = toastWait.shift(); if (Date.now() - (o.t0 || 0) < 15000) toast(t, o); }
} catch (e) {} }
setInterval(settle, 250);
function syncCards() { const b = cardsBusy(); document.body.classList.toggle('cardopen', b); /* round 21: the waiting toasts are shown by settle() (one per 250 ms, each in free space); flushing here looped with the DOM observer */ }
new MutationObserver(syncCards).observe(app, { childList: true });
function pop(html, o = {}) {
  const p = document.createElement('div'); p.className = 'pop' + (o.wide ? ' wide' : '') + (o.xwide ? ' xwide' : ''); p.setAttribute('role', 'dialog');
  p.innerHTML = (o.noX ? '' : `<button class="x" aria-label="${esc(U.close)}">X</button>`) + html; app.append(p); pops.push(p); if (o.noX) p.dataset.nox = 1; // a card without X waits for its own button
  const place = () => { const w = p.offsetWidth, h = p.offsetHeight; let x, y;
    if (o.at) { const r = o.at.getBoundingClientRect ? o.at.getBoundingClientRect() : { left: o.at.x, top: o.at.y, width: 0, height: 0 }; x = r.left + r.width / 2 - w / 2; y = r.top - h - 14; if (y < 66) y = r.top + r.height + 14; if (SC?.is3d && !o.over) { const cx = r.left + r.width / 2, roomR = innerWidth - r.right - 36, roomL = r.left - 36 - (jr ? jr.getBoundingClientRect().right : 0); if (cx < innerWidth / 2 ? roomR >= w : roomL < w && roomR >= w) { x = r.right + 24; y = r.top + r.height / 2 - h / 2; } else if (roomL >= w) { x = r.left - w - 24; y = r.top + r.height / 2 - h / 2; } p.dataset.dock = 1; } }
    else if (o.pos) { x = o.pos[0] < 0 ? innerWidth - w + o.pos[0] : o.pos[0]; y = o.pos[1]; }
    else { x = (innerWidth - w) / 2; y = o.top ?? Math.max(70, (innerHeight - h) / 2 - 40); }
    // never under the journal. Its layout box, not its on-screen box: a journal opened just before the card is still sliding in from the
    // left (gsap xPercent), and its moving box let the end comparison card sit under it (audit 2026-11-19)
    const minX = jr && jr.offsetParent ? jr.offsetParent.getBoundingClientRect().left + jr.offsetLeft + jr.offsetWidth + 12 : 12;
    const L = Math.max(minX, Math.min(innerWidth - w - 12, x)); let top0 = 64; // round 9 (Jonatan 2026-11-18 "overlapping"): never on the task line or the before/after boxes
    for (const el of p.classList.contains('side') ? [readBox] : [chip, readBox]) if (el && !el.hidden && el.getClientRects().length) { const q = el.getBoundingClientRect(); if (q.right > L && q.left < L + w) top0 = Math.max(top0, q.bottom + 10); }
    const T = Math.max(top0, Math.min(innerHeight - h - 12, y)); p.style.left = L + 'px'; p.style.top = T + 'px'; p.style.maxHeight = Math.max(180, innerHeight - T - 12) + 'px'; }; // a card taller than the room scrolls inside the window; it is never cut off by the screen edge (2026-12-07)
  place(); p.place = place; queueMicrotask(settle);
  p.closed = new Promise(r => p._close = r);
  p.close = (v) => { if (!p.isConnected) return; pops = pops.filter(x => x !== p); syncCards(); RM ? p.remove() : gsap.to(p, { autoAlpha: 0, y: 10, duration: .2, onComplete: () => p.remove() }); p._close(v); };
  $('.x', p)?.addEventListener('click', () => p.close('x'));
  if (!RM) gsap.fromTo(p, { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .2, ease: 'power2.out' }); /* 2026-12-09: a 200 ms rise and fade */
  return p;
}
addEventListener('resize', () => pops.forEach(q => q.place?.())); // a resized window keeps the cards on screen
function closePops() { [...pops].forEach(p => p.close('x')); }
// round 19: a tap the player makes on the side (a tray picture, a header video) closes only the cards that can be closed; a card without X is one the
// experiment waits for (result, why, evidence card). Closing it left the experiment waiting for ever, and every later reading was ignored (Jonatan's 13 readings at the bent pipe)
function closeLoose() { [...pops].filter(p => !p.dataset.nox).forEach(p => p.close('x')); }
// options; `mix` shows them in a random order (Jonatan 2026-11-17: the right answer was always א). data-i stays the content's index, so right / hints[i] need no remap; the letter follows the place on screen
const mixed = n => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const optsHtml = (list, multi, mix) => `<div class="opts">${(mix ? mixed(list.length) : [...list.keys()]).map((i, at) => `<button class="opt${multi ? ' multi' : ''}" data-i="${i}" aria-pressed="false"><span class="k">${'אבגדהו'[at]}</span>${esc(list[i])}</button>`).join('')}</div>`;
// a guess: the question + options in a small popup; the pick goes to the journal with "שמירה ביומן"
async function guess(it, g, at) {
  if (st.guesses[it.id]) return st.guesses[it.id].i;
  for (;;) {
    const p = pop(`<span class="tag">${esc(U.guessTag)}</span><p class="q">${esc(g.q)}</p>${optsHtml(g.options)}<div class="row"><button class="btn primary" id="gSave" disabled>${esc(U.saveJournal)}</button></div>`, { at });
    let pick = -1; $$('.opt', p).forEach(b => b.onclick = () => { pick = +b.dataset.i; $$('.opt', p).forEach(x => x.setAttribute('aria-pressed', x === b)); $('#gSave', p).disabled = false; });
    const r = await Promise.race([p.closed, clickOn(p, '#gSave').then(() => 'save')]);
    if (r === 'save') { p.close(); st.guesses[it.id] = { i: pick, q: g.q, text: g.options[pick] }; note(it); save(); REC.ev('guess', { item: it.id, i: pick, pick: String(g.options[pick]).slice(0, 100) }); jWrite('guess', it.id); return pick; }
    await wait(300); // closed with X: ask again a moment later (a guess comes before the try)
  }
}
// a "why?": options until the right one, with the content's hint; the reason goes to the journal's conclusions
// LEARN (2026-12-08): her own evidence in front of her. A strip at the top of the "what did we see", "why" and finding cards of a part 1 experiment: her two readings (the labels and the unit the readout
// already uses) and her prediction with the existing matched / not matched phrase. Only what exists for that object; BAV is filled where the result is closed (p1.js closeItem).
const BAV = {}, inP1 = () => /^p1\./.test(st.at || '');
const predLine = id => { const g = st.guesses[id], it = ITEMS[id]; if (!g?.text || !it?.guess) return ''; return `${g.text} · ${it.guess.match.includes(g.i) ? J.matched : J.notMatched}`; };
// round 22 (Jonatan 2026-12-10: "show them, when the experiment is done, how their initial ideas are relevant or irrelevant, and how the experiment shows it"):
// after an experiment, one card: her guess, whether it held, what we saw, and for a wrong guess one line on what in the experiment shows otherwise (p1.guessVs.why[id][option]).
async function guessCard(id, at, res, match) { const g = st.guesses[id], GV = C.p1.guessVs; if (!g?.text || !match || !GV) return; const ok = match.includes(g.i), line = !ok && GV.why?.[id]?.[g.i] || '', side = inP1() && !!at;
  REC.ev('guessVs', { item: id, ok: ok ? 1 : 0 });
  const p = pop(`<span class="tag">${esc(GV.t)}</span><p class="gvMine"><small>${esc(GV.mine)}</small> <b>${esc(g.text)}</b></p><p class="gvV ${ok ? 'ok' : 'no'}">${ok ? '✓' : '✗'} ${esc(ok ? J.matched : J.notMatched)}</p>${res ? `<p class="gvSaw"><small>${esc(GV.saw)}</small> ${esc(res)}</p>` : ''}${line ? `<p class="gvWhy">${esc(line)}</p>` : ''}<div class="row"><button class="btn primary" id="gvGo">${esc(U.next)}</button></div>`, side ? { pos: sidePos(at), noX: true } : { at, noX: true, wide: true });
  if (side) { p.classList.add('side'); p.place(); } if (!RM) gsap.from($('.gvV', p), { scale: .8, autoAlpha: 0, duration: .45, delay: .15, ease: 'back.out(2)' });
  await clickOn(p, '#gvGo'); p.close(); }
function evStrip(id) { if (!inP1()) return ''; const ba = BAV[id], g = st.guesses[id], parts = [], unit = C.p1.beforeAfterT[2];
  if (ba) [[ba.L[0], ba.a], [ba.L[1], ba.b]].forEach(([l, v]) => { if (v != null) parts.push(`<span class="evr"><small>${esc(l)}</small> <b>${fmtLux(v)}</b> ${esc(unit)}</span>`); });
  if (g?.text && ITEMS[id]?.guess) parts.push(`<span class="evp">${esc(predLine(id))}</span>`);
  return parts.length ? `<div class="evstrip" data-for="${id}">${parts.join('')}</div>` : ''; }
// the side of the frame away from the object: the card opens there, so the object and the result stay in view
function sidePos(at) { const r = at?.getBoundingClientRect?.(); const cx = r ? r.left + r.width / 2 : innerWidth / 2; return cx < innerWidth / 2 ? [-24, 70] : [24, 70]; }
async function why(it, W, at) {
  const side = inP1(); if (lvlWeak() && CHAL[it.id]?.support) await quickQ(CHAL[it.id].support, at, U.supportTag, side ? evStrip(it.id) : '', side ? at : null, 'support:' + it.id); // two first-try misses in a row: "what did we see?" first
  const p = pop(`${side ? evStrip(it.id) : ''}<span class="tag">${esc(U.whyTag)}</span><p class="q">${esc(W.q)}</p>${optsHtml(W.options, false, true)}<p class="fb" aria-live="polite"></p><div class="row" id="wRow"></div>`, side ? { pos: sidePos(at), noX: true } : { at, noX: true, wide: true }); if (side) { p.classList.add('side'); p.place(); }
  const miss = await untilRight(p, W, 'why:' + it.id); REC.ev('why', { item: it.id, q: String(W.q).slice(0, 140), miss }); $('#wRow', p).innerHTML = `<button class="btn primary" id="wGo">${esc(U.saveJournal)}</button>`; await clickOn(p, '#wGo'); p.close();
  st.concl[it.id] = W.options[W.right]; note(it); save(); jWrite('concl', it.id);
  lvlNote(miss === 0); await chalResolve(it, at); await chalAfter(it, at);
}
// round 21, item 8: a score per part (right first picks / counted questions) in the saved state; the closing step of a part uses it to offer the topic video. Guess cards, sort and fill games do not count.
function scoreQ(right) { const pt = String(st.at || '').split('.')[0]; if (!/^p[1-4]$/.test(pt)) return; const sc = ((st.score ||= {})[pt] ||= { ok: 0, n: 0 }); sc.n++; if (right) sc.ok++; save(); }
async function untilRight(root, q, qid) {
  // round 21 (2026-12-09, Jonatan: "one choice a time; we show him the right answer, but we want him to think once"): ONE pick. A right pick is as before. A wrong pick marks itself .bad,
  // shows the right option as .good (the answer), disables every option, shows the question's own ok text without its leading "נכון!", and returns 1. No hint, no second try.
  const fb = $('.fb', root); const KID = String(qid || q.id || (/^card:/.test(q.q) ? q.q : '')).slice(0, 80); // a stable question id and the picked option's content index (data-i, not the shuffled place) go with every try
  const i = await new Promise(r => $$('.opt:not(.bad):not(.good)', root).forEach(b => b.onclick = () => r(+b.dataset.i)));
  const b = $(`.opt[data-i="${i}"]`, root), right = i === q.right;
  REC.ev('try', { q: String(q.q).slice(0, 140), pick: String(q.options[i]).slice(0, 100), ok: right ? 1 : 0, i, ...(KID && { id: KID }) });
  $$('.opt', root).forEach(x => x.disabled = true); scoreQ(right);
  if (right) { b.classList.add('good'); fb.innerHTML = `<span class="okl">${esc(q.ok)}</span>`; root.place?.(); return 0; }
  b.classList.add('bad'); $(`.opt[data-i="${q.right}"]`, root)?.classList.add('good');
  const left = String(q.ok || '').replace(/^\s*נכון[!.]?\s*/, '').trim(); fb.innerHTML = left ? `<span class="okl">${esc(left)}</span>` : ''; root.place?.();
  if (!RM) { gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1,.25)' }); const rv = $$('.evr', root); rv.forEach(x => { x.classList.remove('pulse1'); void x.offsetWidth; x.classList.add('pulse1'); }); /* LEARN-2: her readings pulse once */ setTimeout(() => rv.forEach(x => x.classList.remove('pulse1')), 1500); }
  return 1;
}
function note(it) { if (!st.order.includes(it.id)) st.order.push(it.id); }
const ITEMS = {}; // every journal-able thing (an item, a pipe, a lantern…), by id: { id, label, icon }
function result(it, text, matched) { st.results[it.id] = { text, matched }; REC.ev('result', { item: it.id, matched: !!matched }); note(it); save(); jWrite('result', it.id); if (EV.items[it.id]) keepShot('ev-' + it.id); } // the scene as it is now: the photo of the evidence card

// ---------- questions at the student's level (Jonatan 2026-11-19: "both" = the challenge card + the end screen) ----------
// The level is the first-try answers to the "why" questions. Two right in a row: a harder challenge question (a prediction before the try,
// or a new case after the "why"). Two misses in a row: a "what did we see?" step before the next "why". Nitzan's own cards stay for everyone.
// Texts: <item>.challenge / <item>.support in the content, registered per part in CHAL. Each student's path goes to the journal.
const CHAL = {};
const lvlH = () => (st.lv ||= { h: [] }).h;
function lvlNote(first) { const h = lvlH(); h.push(first ? 1 : 0); if (h.length > 12) h.shift(); save(); }
const lvlStrong = () => { const h = lvlH(); return h.length >= 2 && !!h[h.length - 1] && !!h[h.length - 2]; };
const lvlWeak = () => { const h = lvlH(); return h.length >= 2 && !h[h.length - 1] && !h[h.length - 2]; };
const chalQ = Q => { const v = Q.vars || {}; return { ...Q, q: tpl(Q.q, v), options: Q.options.map(o => tpl(o, v)) }; };
// a question with instant feedback until right (the support step and the "after" challenge); returns the misses
async function quickQ(Q, at, tag, strip = '', sideAt = null, qid = '') {
  const p = pop(`${strip}<span class="tag">${esc(tag)}</span><p class="q">${esc(Q.q)}</p>${optsHtml(Q.options, false, true)}<p class="fb" aria-live="polite"></p><div class="row" id="qkRow"></div>`, sideAt ? { pos: sidePos(sideAt), noX: true } : { at, noX: true, wide: true }); if (sideAt) { p.classList.add('side'); p.place(); }
  const miss = await untilRight(p, Q, qid); REC.ev(tag === U.chalTag ? 'chal' : 'support', { q: String(Q.q).slice(0, 140), miss }); $('#qkRow', p).innerHTML = `<button class="btn primary" id="qkGo">${esc(U.next)}</button>`; await clickOn(p, '#qkGo'); p.close(); return miss;
}
// a challenge after the "why": a new case, answered with feedback
async function chalAfter(it, at) { const C = CHAL[it.id]?.challenge; if (!C || C.when === 'before' || !lvlStrong() || (st.chal ||= {})[it.id]) return;
  const miss = await quickQ(chalQ(C), at, U.chalTag, '', null, 'chal:' + it.id); st.chal[it.id] = { kind: 'after', first: !miss }; save(); jWrite('result', it.id); if (!miss) star('chal.' + it.id, $('#starN')); }
// a challenge before the try: a prediction, kept and checked when the result comes (called right after the guess is saved)
async function chalBefore(it, at) { const C = CHAL[it.id]?.challenge; if (!C || C.when !== 'before' || !lvlStrong() || (st.chal ||= {})[it.id] || (C.needs && !st.done[C.needs])) return;
  const Q = chalQ(C), p = pop(`<span class="tag">${esc(U.chalTag)}</span><p class="q">${esc(Q.q)}</p>${optsHtml(Q.options, false, true)}<div class="row"><button class="btn primary" id="cbGo" disabled>${esc(U.saveJournal)}</button></div>`, { at, noX: true, wide: true });
  let pick = -1; $$('.opt', p).forEach(b => b.onclick = () => { pick = +b.dataset.i; $$('.opt', p).forEach(x => x.setAttribute('aria-pressed', x === b)); $('#cbGo', p).disabled = false; });
  await clickOn(p, '#cbGo'); p.close(); st.chal[it.id] = { kind: 'before', pick, pending: 1 }; save(); }
// the prediction meets the result: our pick and the right one, with the explanation
async function chalResolve(it, at) { const c = (st.chal ||= {})[it.id], C = CHAL[it.id]?.challenge; if (!c?.pending || !C) return;
  const Q = chalQ(C), good = c.pick === Q.right;
  const p = pop(`<span class="tag">${esc(U.chalTag)}</span><p class="q">${esc(Q.q)}</p>${optsHtml(Q.options)}<p class="fb"><span class="${good ? 'okl' : 'hint'}">${esc((good ? U.chalYes : U.chalNo) + ' ' + Q.ok)}</span></p><div class="row"><button class="btn primary" id="crGo">${esc(U.next)}</button></div>`, { at, noX: true, wide: true });
  $$('.opt', p).forEach(x => { x.disabled = true; const i = +x.dataset.i; if (i === Q.right) x.classList.add('good'); else if (i === c.pick) x.classList.add('bad'); });
  await clickOn(p, '#crGo'); p.close(); st.chal[it.id] = { kind: 'before', first: good }; save(); REC.ev('chal', { item: it.id, kind: 'before', miss: good ? 0 : 1 }); jWrite('result', it.id); if (good) star('chal.' + it.id, $('#starN')); }
const chalLine = id => { const c = st.chal?.[id]; if (!c || c.pending) return ''; return `<span>${esc(J.chal)}: ${esc(c.kind === 'before' ? (c.first ? J.chalHit : J.chalMissed) : (c.first ? J.chalFirst : J.chalLater))}</span>`; };

// ---------- Thor reads aloud (Nitzan: "טקסט עם הקראה"). public/voice/manifest.json maps a line's key to its mp3; no entry = silence and no button ----------
// the key: normalized spoken text (no ** marks, no niqqud, one space) hashed to 12 hex. tools/voice-lines.mjs reads these two lines from this file, so the keys always match
const vNorm = s => String(s ?? '').replace(/\*\*/g, '').replace(/[֑-ׇ]/g, '').replace(/\s+/g, ' ').trim();
const vKey = s => { const t = vNorm(s); let a = 0x811c9dc5, b = 0x9747b28c; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193) >>> 0; b = Math.imul(b ^ c, 0x5bd1e995) >>> 0; b = (b ^ (b >>> 15)) >>> 0; } return (a.toString(16).padStart(8, '0') + b.toString(16).padStart(8, '0')).slice(0, 12); };
const VO = { map: {}, a: null, k: '', on: true, gest: false };
try { VO.on = localStorage.getItem('rjukan-v3-voice') !== 'off'; } catch {}
fetch('voice/manifest.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).then(m => { VO.map = m && typeof m === 'object' && !Array.isArray(m) ? m : {}; vBtns(); }).catch(() => {});
// no sound before the learner's first click or key
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { VO.gest = true; }, { capture: true, once: true });
const vMuted = () => !!window.__muted || /[?&]muted\b/.test(location.search);
const vBusy = () => !!VO.a && !VO.a.paused && !VO.a.ended;
function vStop() { const a = VO.a; VO.a = null; VO.k = ''; if (a) { try { a.pause(); a.removeAttribute('src'); a.load(); } catch {} } vBtns(); }
function vPlay(k, force) { vStop(); if (vMuted() || !VO.gest || !VO.map[k] || (!VO.on && !force)) return;
  const a = new Audio('voice/' + VO.map[k]); VO.a = a; VO.k = k; a.onended = a.onerror = () => { if (VO.a === a) { VO.a = null; VO.k = ''; vBtns(); } }; a.play().catch(() => { if (VO.a === a) { VO.a = null; VO.k = ''; vBtns(); } }); vBtns(); }
// a new spoken text: collected while tests run (?muted, for tools/voice-lines.mjs), then played if it has a clip
function vLine(text, who) { const t = vNorm(text); if (!t) return ''; const k = vKey(t); if (vMuted()) (window.__spoken ||= new Map()).set(k, { text: t, shown: String(text), ...(who ? { who } : {}) }); vPlay(k); return k; }
// the HUD switch shows only once there are clips; each replay button shows only when its line has a clip
function vBtns() { const any = Object.keys(VO.map).length > 0, hb = document.getElementById('vBtn'); if (hb) { hb.hidden = !any; hb.setAttribute('aria-pressed', String(VO.on)); hb.innerHTML = ico(VO.on ? 'spk' : 'spkOff'); }
  for (const b of document.querySelectorAll('.vb')) { b.hidden = !VO.map[b.dataset.k]; b.classList.toggle('on', !!b.dataset.k && VO.k === b.dataset.k && vBusy()); } }
document.addEventListener('click', e => { const b = e.target.closest?.('.vb'); if (b) { e.stopPropagation(); VO.gest = true; VO.k === b.dataset.k && vBusy() ? vStop() : vPlay(b.dataset.k, true); return; }
  if (e.target.closest?.('#vBtn')) { VO.on = !VO.on; try { localStorage.setItem('rjukan-v3-voice', VO.on ? 'on' : 'off'); } catch {} if (!VO.on) vStop(); vBtns(); REC.ev('sound', { on: VO.on }); } }, true);

// ---------- Thor: a small dock at the bottom; he jumps in, waves, points ----------
const dock = document.createElement('div'); dock.className = 'thor'; dock.hidden = true;
dock.innerHTML = `<div class="av" id="av"></div><div class="bub"><span class="who" id="who"></span><button class="vb" id="vBub" data-k="" hidden aria-label="${esc(U.voiceAgain)}">${ico('spk')}</button><p id="say"></p><div class="row" id="acts"></div></div>`; app.append(dock);
let thorPose = '', thorT = 0, thorN = 0;
// a hint is out of date when it asks to take out the tool already in the hand (sweep 2026-11-19: "נשלוף את מד האור" with the meter held)
const DRAW_WORDS = /נשלוף|יש לנו|על השולחן יש|בארגז הכלים/;
const staleForHeld = t => { try { return !!held && !!TOOLS[held] && new RegExp(TOOLS[held].label.split(' ').map(w => 'ה?' + w).join(' ')).test(String(t || '')) && DRAW_WORDS.test(String(t || '')); } catch { return false; } }; // try: may run before held exists
let thorWait = false, thorAt = 0; // a line with a button is waiting for its click; when Thor last spoke
function thor(text, o = {}) { // o: { pose, btns: [labels], who }; resolves with the button index (or at once with no buttons)
  thorAt = Date.now();
  if (!o.btns?.length && (thorWait || staleForHeld(text))) { if (!staleForHeld(text)) chipTell(text); return Promise.resolve(); } // never wipe a waiting button (fast clicks left the valley stuck), never say a stale hint
  dock.classList.remove('away'); dock.hidden = false; gsap.killTweensOf(dock); gsap.set(dock, { autoAlpha: 1 }); /* QA 2026-12-09: the fade of the previous line went on and hid this line and its button (p4.build stuck after the motor) */ const pose = o.pose || 'point'; if (thorPose !== pose || o.who) { $('#av').innerHTML = o.who ? (o.whoPic ? `<img src="${A(o.whoPic)}" alt="" style="width:120px">` : '') : TROLL.replace('p-point', 'p-' + pose); thorPose = o.who ? '' : pose; }
  $('#who').textContent = o.who || U.thor; $('#say').innerHTML = md(text); const a = $('#acts'); a.innerHTML = '';
  $('#vBub').dataset.k = vLine(text, o.who); vBtns();
  if (!RM) gsap.fromTo('.bub', { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .35, ease: 'power3.out' });
  if (!o.btns?.length && SC?.is3d) { chipHint = String(text).replace(/\*\*/g, ''); chipDraw(); }
  clearTimeout(thorT); const my = ++thorN; // a line with no button fades by itself, so Thor never stays over the scene
  // while Thor is still reading this line aloud, the bubble waits for him
  const fade = () => { if (my !== thorN || dock.hidden) return; if (vBusy()) { thorT = setTimeout(fade, 700); return; } RM ? thorHide() : gsap.to(dock, { autoAlpha: 0, duration: .5, onComplete: () => { if (my === thorN) { thorHide(); gsap.set(dock, { autoAlpha: 1 }); } } }); };
  if (!o.btns?.length && !o.stay) thorT = setTimeout(fade, RM ? 4000 : Math.max(6500, text.length * 90));
  thorWait = !!o.btns?.length; queueMicrotask(settle);
  return new Promise(res => { (o.btns || []).forEach((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === 0 ? ' primary' : ''); b.textContent = l; b.id = 'act-' + i; b.onclick = () => { a.innerHTML = ''; thorWait = false; res(i); }; a.append(b); });
    if (!o.btns?.length) res(); });
}
// v3 3D: the task stays on screen (a chip under the bar): the mission and how many are done, or the latest hint Thor gave
const chip = document.createElement('div'); chip.className = 'task3d'; chip.hidden = true; chip.setAttribute('role', 'status'); app.append(chip);
let chipBase = '', chipHint = '', chipPlace = '', chipPlaceSC = null;
function chipDraw() { const ids = [...document.querySelectorAll('#tray .slot')].map(x => x.dataset.id), n = ids.length, d = ids.filter(id => st.done[id]).length;
  // 2026-12-08: inside a place (restaurant, cat nook, street, room) the task line keeps the experiment's last step and never falls back to the hub line with its "0/7"
  const inPlace = !!SC && ['restaurant', 'corner', 'street', 'room'].includes(SC.def?.id); if (inPlace && chipPlaceSC !== SC) { chipPlace = ''; chipPlaceSC = SC; } if (inPlace && chipHint) chipPlace = chipHint; if (inPlace && staleForHeld(chipPlace)) chipPlace = '';
  const t = inPlace ? (chipHint || chipPlace) : chipHint || (chipBase ? chipBase + (n ? ` · ${d}/${n}` : '') : ''); chip.textContent = t; chip.hidden = !t || hud.hidden || (!dock.hidden && !dock.classList.contains('away')); try { readShow(); } catch (e) {} pops.forEach(q => q.place?.()); } // cards already open move off the task line when it appears or grows (Jonatan 2026-12-07: the line sat on a card's title) // the boxes follow the task line's height (try: may run before readBox exists) // while Thor's bubble shows, it says it
function chipTell(t, keep) { if (!keep && staleForHeld(t)) t = ''; /* round 22 (Jonatan 2026-12-10: thor ready for every situation): keep = the tool is in hand and the line says how to use it on this thing (microUse, binocUse), so it stays */ chipHint = String(t || '').replace(/\*\*/g, ''); chipDraw(); } // a stale "take out the X" never sits in the task line // the next step, at once, in the task line
// the two readings of an experiment, filling in as they are taken (labels from the doc: לפני / אחרי)
const readBox = document.createElement('div'); readBox.className = 'readBox'; readBox.hidden = true; app.append(readBox);
// round 11 (Jonatan 2026-11-19: "before/after just when doing the experiment, no need if the lux meter is not in hand"): the boxes show only while
// the meter is held, and sit just under the task line's real bottom (a 2-line task line covered them). readShow() runs on draw / holster / task-line change.
function readShow() { queueMicrotask(settle); const want = readBox.dataset.want === '1' && held === 'meter'; readBox.hidden = !want; if (!want) return; const q = chip.hidden ? null : chip.getBoundingClientRect(); readBox.style.top = q && q.height ? Math.round(q.bottom + 10) + 'px' : ''; }
function readout(on, a, b, labels) { if (!on) { readBox.dataset.want = '0'; readBox.hidden = true; return; } const T0 = C.p1.beforeAfterT, T = labels ? [labels[0], labels[1], T0[2]] : T0, v = x => x == null ? '—' : fmtLux(x) + ' ' + T[2];
  readBox.innerHTML = `<span class="${a == null ? 'next' : 'ok'}"><small>${esc(T[0])}</small><b>${v(a)}</b></span>${T[1] ? `<span class="${b == null ? (a == null ? '' : 'next') : 'ok'}"><small>${esc(T[1])}</small><b>${v(b)}</b></span>` : ''}`; readBox.dataset.want = '1'; readShow(); if (!RM && !readBox.hidden) gsap.fromTo(readBox, { scale: 1.08 }, { scale: 1, duration: .4 }); }
function taskChip(base) { chipBase = base || ''; chipHint = ''; chipDraw(); }
function thorHide() { thorWait = false; dock.hidden = true; vStop();setTimeout(chipDraw, 0); thorN++; gsap.killTweensOf(dock); gsap.set(dock, { autoAlpha: 1 }); }
async function thorJumpIn(text, o) { dock.hidden = false; $('#av').innerHTML = TROLL.replace('p-point', 'p-wave'); thorPose = 'wave'; $('.bub', dock).style.visibility = 'hidden';
  if (!RM) await gsap.fromTo('#av', { y: 260, rotate: -20 }, { y: 0, rotate: 0, duration: .9, ease: 'back.out(2.2)' }).then();
  $('.bub', dock).style.visibility = ''; return thor(text, { pose: 'wave', ...o }); }
// say a line and wait for its button
const line = (text, btn = U.next, pose) => thor(text, { btns: [btn], pose });
// a hint that appears only if nothing happened for a while; cancel() when the learner acts
function idleHint(ms, fn) { let t = setTimeout(fn, RM ? 400 : ms); return { cancel() { clearTimeout(t); }, reset(ms2) { clearTimeout(t); t = setTimeout(fn, RM ? 400 : (ms2 || ms)); } }; }
// round 22 (Jonatan 2026-12-10: "be more active while helping the student"; his pick "Thor steps in, by rules", no live avatar): in a 3D place with nothing open,
// 30 s with no move, or 3 quick clicks on one spot of the scene that open nothing, bring Thor with the step's own task line (no new text).
// Once per still stretch, and never within 25 s of his last line. Covers every part (part 3 had no idle help at all).
(() => { let lastIn = Date.now(), said = false, clicks = [];
  const free = () => !!SC?.is3d && !SC.gone && !document.body.classList.contains('sw-out') /* she is out in the open world (flow/sw.js) */ && dock.hidden && !thorWait && !pops.length && !document.querySelector('.full,.film') && !jr;
  const say = why => { const t = (chip.textContent || '').replace(/\s*·\s*\d+\/\d+\s*$/, '').trim(); /* the line without its "0/7" count */ if (!t || !free() || Date.now() - thorAt < 25000) return false; thor(t, { pose: 'point' }); try { REC.ev('help', { why }); } catch {} return true; };
  for (const k of ['pointerdown', 'keydown', 'wheel']) addEventListener(k, () => { lastIn = Date.now(); said = false; }, true);
  setInterval(() => { if (!said && Date.now() - lastIn > 30000 && say('idle')) said = true; }, 2000);
  addEventListener('click', e => { if (!SC?.is3d || e.target.closest?.('.pop,.full,.film,.thor,.tbxRow,#tray,.hud,.jr,button:not(.hot)')) { clicks = []; return; } const now = Date.now();
    clicks = clicks.filter(c => now - c.t < 1200); clicks.push({ t: now, x: e.clientX, y: e.clientY });
    if (clicks.filter(c => Math.hypot(c.x - e.clientX, c.y - e.clientY) < 40).length >= 3) { clicks = []; setTimeout(() => say('rapid'), 350); } }, true); })();

// ---------- tools: the toolbox and the hand that holds the drawn tool ----------
const tbx = document.createElement('div'); tbx.className = 'tbx'; tbx.hidden = true;
tbx.innerHTML = `<button class="tbxBtn" id="tbxBtn" aria-label="${esc(U.toolbox)}" aria-expanded="false"><img src="${A('toolbox')}" alt=""><small>${esc(U.toolbox)}</small></button><div class="tbxRow" id="tbxRow" hidden></div>`; app.append(tbx);
const hand = document.createElement('div'); hand.className = 'hand'; hand.hidden = true; app.append(hand);
let held = null; const toolHooks = []; // parts listen to draw/holster
const TOOLS = C.tools; // { meter: {label, icon, hand, lcd:[x%,y%]} … }
function tbxRender() { const row = $('#tbxRow'); $('#tbxBtn').classList.toggle('need', !!needK && held !== needK && $('#tbxRow').hidden); row.innerHTML = Object.entries(TOOLS).map(([k, t]) => st.tools[k] ? `<button class="tool${held === k ? ' on' : ''}${needK === k && held !== k ? ' need' : ''}" data-k="${k}" aria-pressed="${held === k}" title="${esc(t.label)}"><img src="${A(t.icon)}" alt=""><small>${esc(t.label)}</small></button>` : `<span class="tool empty" aria-hidden="true">?</span>`).join('');
  $$('.tool[data-k]', row).forEach(b => b.onclick = e => { e.stopPropagation(); held === b.dataset.k ? holster() : draw(b.dataset.k); $('#tbxRow').hidden = true; $('#tbxBtn').setAttribute('aria-expanded', 'false'); });
  row.insertAdjacentHTML('beforeend', kitHtml()); // the pieces found on the way (mirror, pipes) are in the toolbox too (Jonatan 2026-11-19: "if got, I want to have access to it")
  $$('.tool[data-kit]', row).forEach(b => b.onclick = e => { e.stopPropagation(); const k = b.dataset.kit, t = KIT[k], why = k === 'mirror' ? C.p1.room.mirror.why : ''; $('#tbxRow').hidden = true; $('#tbxBtn').setAttribute('aria-expanded', 'false');
    pop(`<h3><img src="${A(t.pic)}" alt="">${esc(t.label())}</h3>${why ? `<p>${esc(why)}</p>` : ''}`, { at: $('#tbxBtn') }); }); }
function kitHtml() { try { return Object.entries(KIT).filter(([k]) => hasKit(k)).map(([k, t]) => `<button class="tool kit" data-kit="${k}" title="${esc(t.label())}"><img src="${A(t.pic)}" alt=""><small>${esc(t.label())}</small></button>`).join(''); } catch { return ''; } } // KIT is defined further down
$('#tbxBtn').onclick = e => { e.stopPropagation(); const r = $('#tbxRow'); r.hidden = !r.hidden; $('#tbxBtn').setAttribute('aria-expanded', !r.hidden); if (!r.hidden) { tbxRender(); if (!RM) gsap.from($$('.tool', r), { scale: .8, autoAlpha: 0, stagger: .04, duration: .25, clearProps: 'transform' }); } }; // grow in place: sliding up made the tools overlap while opening (Jonatan 2026-11-17)
function openToolbox() { tbx.hidden = false; tbxRender(); $('#tbxRow').hidden = false; }
let needK = null;
function wantTool(k) { needK = k; tbx.hidden = false; tbxRender(); }
async function giveTool(k, from) { // a tool flies into the toolbox
  st.tools[k] = 1; save(); tbx.hidden = false; tbxRender(); const t = TOOLS[k];
  const im = document.createElement('img'); im.src = A(t.icon); im.alt = ''; Object.assign(im.style, { position: 'absolute', zIndex: 40, width: '120px', pointerEvents: 'none' }); app.append(im);
  const r = from?.getBoundingClientRect?.() || { left: innerWidth / 2 - 60, top: innerHeight / 2 - 60, width: 120, height: 120 }, to = $('#tbxBtn').getBoundingClientRect();
  if (!RM) await gsap.fromTo(im, { left: r.left + r.width / 2 - 60, top: r.top + r.height / 2 - 60, scale: 1.3 }, { left: to.left - 20, top: to.top - 20, scale: .5, duration: 1.1, ease: 'power2.inOut' }).then();
  im.remove(); if (!RM) gsap.fromTo('#tbxBtn', { scale: 1.3 }, { scale: 1, duration: .7, ease: 'elastic.out(1,.35)' }); toast(tpl(U.toolAdded, { tool: t.label }));
}
// a piece for part 4's solution box (mirror, straight pipe, bent pipe), found on the way (Jonatan 2026-11-17: "how did the student get the mirror?")
// pipes left the game (Jonatan 2026-11-19: 'no need for the tubes'); an old save that holds a pipe is ignored by kitHtml
const KIT = { mirror: { pic: 'mirror', label: () => C.p4.kit.mirror } };
const hasKit = k => !!st.flags.kit?.[k];
async function giveKit(k, from) { if (hasKit(k) || !KIT[k]) return; (st.flags.kit ||= {})[k] = 1; save(); const t = KIT[k]; tbx.hidden = false; tbxRender();
  const im = document.createElement('img'); im.src = A(t.pic); im.alt = ''; Object.assign(im.style, { position: 'absolute', zIndex: 40, width: '120px', pointerEvents: 'none' }); app.append(im);
  const r = from?.getBoundingClientRect?.() || { left: innerWidth / 2 - 60, top: innerHeight / 2 - 60, width: 120, height: 120 }, to = $('#tbxBtn').getBoundingClientRect();
  if (!RM) await gsap.fromTo(im, { left: r.left + r.width / 2 - 60, top: r.top + r.height / 2 - 60, scale: 1.3 }, { left: to.left - 20, top: to.top - 20, scale: .5, duration: 1.1, ease: 'power2.inOut' }).then();
  im.remove(); if (!RM) gsap.fromTo('#tbxBtn', { scale: 1.3 }, { scale: 1, duration: .7, ease: 'elastic.out(1,.35)' }); toast(tpl(U.toolAdded, { tool: t.label() })); }
const curTool = document.createElement('div'); curTool.className = 'curTool'; curTool.hidden = true; document.body.append(curTool);
addEventListener('pointermove', () => { if (held) curTool.hidden = true; }); /* the old cursor badge stays off: the pointer itself is the tool now */
// the pointer becomes the tool in hand: a 44 px round picture of the tool, its centre is where it acts (Jonatan 2026-11-19: "the rule": tool picture as the pointer, the big hand only for the meter)
const curStyle = document.createElement('style'); document.head.append(curStyle); const curCache = {};
function toolCursor(k) { if (!k) { curStyle.textContent = ''; return; } const set = url => { curStyle.textContent = `body.held-${k} #gl, body.held-${k} .stage, body.held-${k} .stage .hot{cursor:url(${url}) 22 22, crosshair !important}`; };
  if (curCache[k]) { set(curCache[k]); return; } const im = new Image();
  im.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = 44; const g = c.getContext('2d'); g.beginPath(); g.arc(22, 22, 21, 0, 7); g.fillStyle = 'rgba(11,26,46,.8)'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#00aeef'; g.stroke();
    const s = 30, r = Math.min(s / im.width, s / im.height); g.drawImage(im, 22 - im.width * r / 2, 22 - im.height * r / 2, im.width * r, im.height * r); g.beginPath(); g.arc(22, 22, 2, 0, 7); g.fillStyle = '#fff'; g.fill();
    curCache[k] = c.toDataURL('image/png'); if (held === k) set(curCache[k]); } catch (e) {} }; im.src = A(TOOLS[k].icon); }
let toolSaid = null, toolNext = ''; // the tool Thor just suggested, and what to do once it is out
function draw(k) { held = k; queueMicrotask(readShow); if (needK === k) needK = null;
  if (toolSaid === k) { toolSaid = null; if (!thorWait) thorHide(); chipTell(toolNext); } else if (!thorWait && !dock.hidden && staleForHeld($('#say')?.textContent)) thorHide(); /* the suggested tool is out: the suggestion goes, the next step shows */
  if (staleForHeld(chip.textContent)) chipTell(''); /* lines asking for the tool in hand go */
  const t = TOOLS[k]; curTool.hidden = true; toolCursor(k); hand.hidden = k !== 'meter'; /* the big hand only for the light meter: it shows the number */ hand.innerHTML = `<img src="${A(t.hand)}" alt="${esc(tpl(U.holding, { tool: t.label }))}">` + (k === 'meter' ? `<div class="lcdOn" id="handLcd" style="left:${t.lcd[0]}%;top:${t.lcd[1]}%;transform:translate(-50%,-50%)"><small>LUX</small><span id="handLux">–</span></div>` : '');
  if (!RM && k === 'meter') gsap.fromTo(hand, { y: 260 }, { y: 0, duration: .5, ease: 'back.out(1.4)' }); stage.className = 'stage' + (SC?.is3d ? ' s3d' : '') + ' tool-' + k; tbxRender(); SC?.draw(); toolHooks.forEach(f => f('draw', k)); if (k === 'meter') toolMove(null);
  if (k === 'binoc' && !SC?.is3d) lensOn(); W3.tool(k, true); document.body.classList.add('held-' + k); }
// round 21: bring a tool to hand by itself; another tool in hand is put away first (one at a time, without the put-away animation)
function swapTool(k) { const old = held; if (old === k) return; if (old) { W3.tool(old, false); document.body.classList.remove('held-' + old); lensOff(); curTool.hidden = true; held = null; toolHooks.forEach(f => f('holster', old)); } draw(k); }
function holster() { const k = held; held = null; readShow(); lensOff(); curTool.hidden = true; toolCursor(null); if (k) { W3.tool(k, false); document.body.classList.remove('held-' + k); } if (!RM) gsap.to(hand, { y: 300, duration: .35, onComplete: () => { if (!held) hand.hidden = true; gsap.set(hand, { y: 0 }); } }); else hand.hidden = true; stage.className = 'stage' + (SC?.is3d ? ' s3d' : ''); tbxRender(); SC?.draw(); if (k) toolHooks.forEach(f => f('holster', k)); }
const handRect = () => hand.getBoundingClientRect();
function toolMove(e) { // the hand leans toward the pointer; the meter reads where it points; the binoculars show a close-up
  if (!held) return;
  if (e && !RM) gsap.to(hand, { x: (e.clientX - innerWidth * .75) * .08, rotate: (e.clientX - innerWidth * .75) * .006, duration: .4 });
  if (held === 'meter') { const v = SC && SC.mouse.in ? SC.luxAt(SC.mouse.x, SC.mouse.y) : null; const el = $('#handLux'); if (el) el.textContent = v == null ? '–' : fmtLux(v); }
  if (held === 'binoc') lensMove(e);
}
// binoculars: a close-up of the scene picture follows the pointer
let lens = null;
function lensOn() { lensOff(); lens = document.createElement('div'); lens.className = 'lens'; lens.hidden = true; app.append(lens); }
function lensOff() { lens?.remove(); lens = null; }
function lensMove(e) { if (!lens || !SC || !SC.pic) return; if (!e) { lens.hidden = true; return; } lens.hidden = false; const r = stage.getBoundingClientRect(), z = 2.6;
  lens.style.left = e.clientX + 'px'; lens.style.top = e.clientY + 'px'; lens.style.backgroundImage = `url(${SC.pic.src})`; lens.style.backgroundSize = `${r.width * z}px ${r.height * z}px`;
  lens.style.backgroundPosition = `${-(e.clientX - r.left) * z + 150}px ${-(e.clientY - r.top) * z + 95}px`; }
// a measurement: what the meter shows at a spot goes to the journal's results
// round 19 (Jonatan 2026-11-22: 13 identical lines under the bent pipe, "you dont need to save duplicated experiments... also opportunity to learn something is not working"):
// the same place, setting and reading is one journal line with a count; three identical readings in a row mean the next step is not clear, so Thor
// says the task line again, and the team sees a count of these moments per step (console, and the watch bar on ?demo)
const STUCK = window.__stuck = {}; let readSig = '', readRun = 0;
function stuckHelp(where) { const k = st.at || '?'; STUCK[k] = (STUCK[k] || 0) + 1; console.info('[stuck] same reading 3 times', k, where, STUCK[k]); document.dispatchEvent(new Event('rj-stuck'));
  thor(`${U.sameRead}${chipHint ? ' ' + chipHint : ''}`); const c = $('.task3d'); if (c && !RM) gsap.fromTo(c, { scale: 1.12 }, { scale: 1, duration: .8, ease: 'elastic.out(1,.35)' }); }
function measure(where, lux, itemId) { const part = (st.at || '').split('.')[0] || null, same = st.reads.find(r => r.where === where && r.item === (itemId || null) && r.part === part && fmtLux(r.lux) === fmtLux(lux));
  if (same) same.n = (same.n || 1) + 1; else st.reads.push({ where, lux, item: itemId || null, part }); save();
  { const sig = where + '|' + itemId + '|' + fmtLux(lux); readRun = sig === readSig ? readRun + 1 : 1; readSig = sig; if (readRun >= 3) { readRun = 0; setTimeout(() => stuckHelp(where), 900); } } if (!thorWait && !dock.hidden && /נמדוד/.test($('#say')?.textContent || '')) thorHide(); /* the reading is in: "let's measure" goes (sweep 2026-11-19) */ jWrite('read', itemId); if (SC?.is3d) toast(tpl(U.measured, { lux: fmtLux(lux) })); // every reading says it counted
  const el = $('#handLux'); if (el) el.textContent = fmtLux(lux);
  if (!RM && $('#handLcd')) gsap.fromTo('#handLcd', { scale: 1.25 }, { scale: 1, duration: .5, ease: 'back.out(2)' }); }
// a reading taken for an experiment: a short flash from the spot it was taken at to the box it fills (slot 0 = before, 1 = after, or an element)
function readFly(p3, slot) { const to = typeof slot === 'number' ? readBox.children[slot] : slot; if (!to) return; if (typeof slot === 'number') { readBox.classList.remove('pulse'); to.classList.add('got'); setTimeout(() => to.classList.remove('got'), 900); }
  if (RM || !p3 || !SC?.is3d) return; const q = W3.project(p3, stage); if (q.behind) return; const r = stage.getBoundingClientRect(), t = to.getBoundingClientRect();
  const d = document.createElement('div'); d.className = 'readFly'; document.body.append(d); const x0 = r.left + q.x / 100 * r.width, y0 = r.top + q.y / 100 * r.height;
  gsap.fromTo(d, { left: x0, top: y0, scale: 1.4, opacity: 1 }, { left: t.left + t.width / 2, top: t.top + t.height / 2, scale: .5, opacity: .9, duration: .55, ease: 'power2.in', onComplete: () => d.remove() }); }
// a click that cannot fill a box: the box waiting for it pulses and the task line says why
function readWait(t) { if (t) chipTell(t); readBox.classList.add('pulse'); setTimeout(() => readBox.classList.remove('pulse'), 1600); }
function hudLux(v) { $('#hlux').hidden = v == null; if (v != null) $('#hluxV').textContent = fmtLux(v) + ' lx'; }

// ---------- the travel journal ("יומן מסע"): a light side panel ----------
let jr = null, jTab = 'guess';
function journal(tab) {
  if (tab) jTab = tab; if (!jr) { jr = document.createElement('aside'); jr.className = 'jr'; jr.setAttribute('aria-label', J.title); app.append(jr); if (!RM) gsap.from(jr, { xPercent: -105, duration: .4, ease: 'power3.out' }); }
  jr.innerHTML = `<div class="jh">${ico('book')}<b>${esc(J.title)}</b><button class="btn sun jLearn" id="jLearn">${ico('eye')}${esc(EV.learn.btn)}</button><button class="x" id="jX" aria-label="${esc(U.close)}">X</button></div>
    <p class="jq">${esc(J.qTag)}<b>${esc(C.question)}</b></p><div class="seals" id="seals">${st.stamps.map(sealHtml).join('')}</div>
    <div class="tabs" role="tablist">${Object.entries(J.tabs).map(([k, v]) => `<button role="tab" data-t="${k}" aria-selected="${k === jTab}">${esc(v)}</button>`).join('')}</div><div class="jb" id="jb"></div>`;
  $('#jX', jr).onclick = closeJournal; $('#jLearn', jr).onclick = learnPage; $$('[role=tab]', jr).forEach(b => b.onclick = () => journal(b.dataset.t)); $('#jb', jr).innerHTML = jPage(jTab);
}
function closeJournal() { if (!jr) return; const j = jr; jr = null; RM ? j.remove() : gsap.to(j, { xPercent: -105, duration: .3, onComplete: () => j.remove() }); }
const sealHtml = s => `<span class="seal" title="${esc(s.sub)}">${esc(s.name)}</span>`;
const itemHead = it => `<span class="t">${it.icon ? `<img src="${A(it.icon)}" alt="">` : ''}${esc(it.label)}</span>`;
// films we already made, to watch again from the journal; FILMOK holds the ones whose file is on the server
const FILMOK = Object.fromEntries(/*FILMS*/[].map(n => ['films/' + n, true])); // build3.mjs fills in the MP4 files in public/films
function jPage(t) {
  if (t === 'films') { /* bug 5 (2026-12-06): the film card had .ent's column direction and shrank to its min-height, so the title sat under the card and over the next one; now a row that does not shrink */ const l = (J.films || []).filter(f => FILMOK[f.mp4]); setTimeout(() => $$('[data-film]', jr || document).forEach(b => b.onclick = () => film({ mp4: b.dataset.film, skip: J.filmsSkip })), 0);
    return l.map(f => `<button class="ent" data-film="${esc(f.mp4)}" style="display:flex;flex-direction:row;flex:none;align-items:center;gap:12px;width:100%;min-height:56px;cursor:pointer;text-align:start;font:inherit"><span style="flex:none;width:40px;height:40px;border-radius:50%;background:#17365e;color:#fff;display:grid;place-items:center"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z" fill="currentColor"/></svg></span><b>${esc(f.title)}</b></button>`).join(''); }
  if (t === 'idea') return st.idea || MEDIA['idea-voice'] ? `<div class="ent"><span class="t">${esc(J.myIdea)}</span>${st.idea ? `<span class="y">${esc(st.idea)}</span>` : ''}${ideaClip()}${st.now ? `<span class="t">${esc(J.myNow)}</span><span class="y">${esc(st.now)}</span>` : `<span class="empty">${esc(J.ideaLater)}</span>`}</div>` : `<p class="empty">${esc(J.emptyIdea)}</p>`;
  const ids = st.order.filter(id => ITEMS[id]);
  if (t === 'guess') { const l = ids.filter(id => st.guesses[id]); return l.length ? l.map(id => `<div class="ent" data-e="${id}">${itemHead(ITEMS[id])}<span>${esc(st.guesses[id].q)}</span><span class="y">${esc(st.guesses[id].text)}</span>${st.drawings[id] ? `<div>${st.drawings[id]}</div>` : ''}</div>`).join('') : `<p class="empty">${esc(J.emptyGuess)}</p>`; }
  if (t === 'result') { const l = ids.filter(id => st.results[id] || st.reads.some(r => r.item === id)); const free = st.reads.filter(r => !r.item);
    return (free.length ? `<div class="ent">${free.map(r => `<span>${esc(r.where)}: <span class="lx">${fmtLux(r.lux)} lx</span>${r.n > 1 ? ` <small>×${r.n}</small>` : ''}</span>`).join('')}</div>` : '') + (l.length ? l.map(id => { const R = st.results[id];
      return `<div class="ent" data-e="${id}">${itemHead(ITEMS[id])}${R ? `<span class="y">${esc(R.text)}</span>` : ''}${st.cards?.[id] ? cardHtml(id, true) : ''}${st.reads.filter(r => r.item === id).map(r => `<span>${ico('ruler', 'style="width:16px;height:16px;vertical-align:-3px"')} ${esc(r.where)}: <span class="lx">${fmtLux(r.lux)} lx</span>${r.n > 1 ? ` <small>×${r.n}</small>` : ''}</span>`).join('')}${R && st.guesses[id] ? `<span>${R.matched ? esc(J.matched) : esc(J.notMatched)}</span>` : ''}${chalLine(id)}</div>`; }).join('') : (free.length ? '' : `<p class="empty">${esc(J.emptyResult)}</p>`)); }
  if (t === 'concl') { const l = ids.filter(id => st.concl[id]), parts = Object.entries(st.flags.summary || {});
    // with the conclusions: the valley picture (part 2), the mirrors picture (part 4) and our pipe drawings beside each pipe's conclusion (Nitzan: "המסקנות שלי")
    const h = parts.map(([k, v]) => `<h4 class="ph">${esc(v.title)}</h4><div class="ent">${v.lines.map(x => `<span class="y">${md(x)}</span>`).join('')}${shotImg(k)}</div>`).join('') + l.map(id => `<div class="ent" data-e="${id}">${itemHead(ITEMS[id])}<span>${esc(J.because)} ${esc(st.concl[id])}</span>${st.drawings[id] ? `<div class="jdraw">${st.drawings[id]}</div>` : ''}</div>`).join('');
    return h || `<p class="empty">${esc(J.emptyConcl)}</p>`; }
  return '';
}
function jWrite(kind, id) { // something new in the journal: the button glows; an open journal shows it at once
  const tab = { guess: 'guess', result: 'result', read: 'result', concl: 'concl', idea: 'idea', sum: 'concl' }[kind] || 'guess';
  if (jr) { journal(tab); const e = id && $(`[data-e="${id}"]`, jr); if (e) { e.classList.add('new'); const jb = $('#jb', jr); jb.scrollTop = e.offsetTop - 60; } }
  if (!RM) gsap.fromTo('#jBtn', { scale: 1.2, backgroundColor: 'rgba(47,143,78,.9)' }, { scale: 1, backgroundColor: 'rgba(255,255,255,.06)', duration: 1, ease: 'elastic.out(1,.4)' });
}
function summary(key, title, lines) { (st.flags.summary ||= {})[key] = { title, lines }; save(); jWrite('sum'); }

// ---------- evidence cards (Jonatan 2026-11-20: "we need to visualize the learning, the results, to be ready to be used") ----------
// Every experiment of parts 1-3 ends with a card the student makes: the scene photo (taken when the result came), the lux readings, and one
// finding sentence the student completes (gaps with 3 choices each, wrong picks get a hint; see evCard). The cards come back as proof: the part 1 sort, the end screen and the quiz review.
// Texts: core.json journal.cards (proposals for Nitzan). Kept in this browser only: st.cards + the photos in IndexedDB ('shot-ev-<id>').
const evD = id => EV.disc[id] ?? -1;
const evReads = id => { const m = new Map(); st.reads.filter(r => r.item === id).forEach(r => { m.delete(r.where); m.set(r.where, r.lux); }); return [...m].slice(-3); };
const cardIds = () => st.order.filter(id => st.cards?.[id] && ITEMS[id]);
const evLx = ([w, l]) => `<span class="evl"><span class="lx">${fmtLux(l)} lx</span> ${esc(w)}</span>`;
function cardHtml(id, small) { const c = st.cards[id], it = ITEMS[id], src = MEDIA['shot-ev-' + id], R = evReads(id);
  return `<div class="evc${small ? ' sm' : ''}" data-card="${esc(id)}" data-d="${evD(id)}"><div class="evp">${src ? `<img src="${src}" alt="">` : it.icon ? `<img class="ic" src="${A(it.icon)}" alt="">` : ''}<span class="evn">${esc(tpl(EV.num, { n: c.n }))}</span></div>
    <div class="evb"><span class="evt">${it.icon ? `<img src="${A(it.icon)}" alt="">` : ''}${esc(it.label)}</span>${(small ? R.slice(-1) : R).map(evLx).join('')}<span class="evq">${esc(c.line)}</span></div></div>`; }
async function evCard(id) {
  const I = EV.items[id], it = ITEMS[id]; if (!I || !it || (st.cards ||= {})[id]) return; await mediaReady; closePops();
  const n = Object.keys(st.cards).length + 1, src = MEDIA['shot-ev-' + id], R = evReads(id), starter = I.starter || EV.starter, glue = starter.endsWith('ש') ? '' : ' ';
  const side = inP1(), p = pop(`${side ? evStrip(id) : ''}<h3 class="evh">${it.icon ? `<img src="${A(it.icon)}" alt="">` : ''}${esc(it.label)}<span class="tag">${esc(tpl(EV.num, { n }))}</span></h3>
    <div class="evmk" data-d="${evD(id)}"><div class="evph">${src ? `<img src="${src}" alt="">` : it.icon ? `<img class="ic" src="${A(it.icon)}" alt="">` : ''}</div>${R.length ? `<div class="evside"><b>${esc(EV.lux)}</b>${R.map(evLx).join('')}</div>` : ''}</div>
    <p class="q">${esc(EV.write)}</p><div class="evsent" id="evS" aria-live="polite"></div><div id="evO"></div><p class="fb" aria-live="polite"></p>
    <div class="row"><button class="btn primary" id="evGo" disabled>${esc(U.saveJournal)}</button></div>`, side ? { pos: sidePos(SC?.hotEls?.[id] || Object.values(SC?.hotEls || {}).find(b => b._h && [].concat(b._h.item || []).includes(id))), noX: true } : { wide: true, noX: true }); if (side) { p.classList.add('side'); p.place(); }
  { const sh = document.createElement('div'); sh.className = 'evshield'; p.before(sh); document.body.classList.add('ev-open'); const c0 = p.close; p.close = v => { sh.remove(); document.body.classList.remove('ev-open'); c0(v); }; } // a click on a pin or on Back closed the half-filled card and its finding was lost (QA 2026-12-09): the scene waits until the card is saved
  if (!RM) { const im = $('.evph img', p); if (im) gsap.fromTo(im, { filter: 'brightness(2.4) saturate(0) blur(3px)' }, { filter: 'brightness(1) saturate(1) blur(0px)', duration: 1.4, ease: 'power2.out' }); } // the photo develops
  // Proof of knowledge (Jonatan 2026-12-07: the old card took any 2 letters and its word chips spelled the answer): the finding is a sentence with gaps.
  // Each gap is a real choice (3 options, the first in the content is the right one, shuffled here; the wrong ones are the usual mistakes) and a wrong
  // pick gets a hint to look back at what we saw. The finding line is only built from the student's own right picks; nothing on screen spells it out.
  const draw = k => { $('#evS', p).innerHTML = `<span class="evs">${esc(starter)}</span>${glue}` + I.s.map((t, i) => esc(t) + (i < I.gaps.length ? `<span class="gap ${i < k ? 'done' : i === k ? 'now' : ''}">${i < k ? esc(I.gaps[i].o[0]) : '&nbsp;'}</span>` : '')).join(''); p.place?.(); };
  let miss = 0;
  for (let k = 0; k < I.gaps.length; k++) { const G = I.gaps[k]; draw(k); $('.fb', p).innerHTML = ''; $('#evO', p).innerHTML = optsHtml(G.o, false, true); p.place?.();
    const m = await untilRight(p, { q: `card:${id}:${k}`, options: G.o, right: 0, ok: EV.ok, hint: G.h }); miss += m; await wait(m ? 1600 : 550); } // round 21: one pick; a missed gap shows the right option for 1.6 s, and the right words then go into the sentence
  draw(I.gaps.length); $('#evO', p).innerHTML = ''; $('.fb', p).innerHTML = `<span class="okl">${esc(EV.ok)}</span>`; REC.ev('card', { item: id, miss });
  const go = $('#evGo', p); go.disabled = false; await clickOn(p, '#evGo');
  st.cards[id] = { n, d: evD(id), miss, line: starter + glue + I.s.map((t, i) => t + (I.gaps[i] ? I.gaps[i].o[0] : '')).join('') }; note(it); save();
  const card = $('.evmk', p), to = $('#jBtn').getBoundingClientRect(); // the card flies into the journal
  if (!RM && card) { const r = card.getBoundingClientRect(), c = card.cloneNode(true); c.className = 'evmk evfly'; Object.assign(c.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px' }); document.body.append(c);
    gsap.to(c, { left: to.left, top: to.top, scale: .12, rotate: -8, autoAlpha: .3, duration: .7, ease: 'power2.in', transformOrigin: '0 0', onComplete: () => c.remove() }); }
  p.close(); jWrite('result', id); toast(EV.saved); await wait(500);
}
// "which of our findings proves this?": one card that proves it among two that don't. A right first pick earns a star. Returns true / false, or null (no card to ask with)
async function proofAsk(key, claimHtml, rightIds, wrongPool, o = {}) {
  if (st.proofs?.[key]) return st.proofs[key].good; const mine = cardIds(), rights = mine.filter(id => rightIds.includes(id)); if (!rights.length) return null;
  const right = rights[Math.floor(Math.random() * rights.length)], pool = mine.filter(id => !rightIds.includes(id) && (!wrongPool || wrongPool.includes(id)));
  const wrong = mixed(pool.length).map(i => pool[i]).slice(0, 2); if (!wrong.length) return null; const list = [right, ...wrong], order = mixed(list.length).map(i => list[i]);
  const p = pop(`<span class="tag">${esc(o.tag || EV.proofTag)}</span>${claimHtml}<p class="q">${esc(EV.proofQ)}</p><div class="evos">${order.map(id => `<button class="evo" data-id="${esc(id)}">${cardHtml(id, true)}</button>`).join('')}</div><p class="fb" aria-live="polite"></p><div class="row" id="pfRow"></div>`, { xwide: true, noX: true });
  const pick = await new Promise(r => $$('.evo', p).forEach(b => b.onclick = () => r(b.dataset.id))), good = pick === right;
  $$('.evo', p).forEach(b => { b.disabled = true; if (b.dataset.id === right) b.classList.add('good'); else if (b.dataset.id === pick) b.classList.add('bad'); });
  $('.fb', p).innerHTML = `<span class="${good ? 'okl' : 'hint'}">${esc(good ? EV.proofYes : EV.proofNo)}</span>`; p.place?.();
  (st.proofs ||= {})[key] = { card: pick, right, good }; REC.ev('proof', { key, good: good ? 1 : 0 }); save(); if (good) star('proof.' + key, $(`.evo[data-id="${right}"]`, p));
  $('#pfRow', p).innerHTML = `<button class="btn primary" id="pfGo">${esc(U.next)}</button>`; await clickOn(p, '#pfGo'); p.close(); return good;
}
// "what we learned": one page, one tap from the journal. The 4 discoveries with their cards, every lux reading on one log scale,
// the first idea next to the last one, and stars, tools, challenges and proofs.
function learnPage() {
  const L = EV.learn, FD = C.end.compare.finds, of = (n, m) => tpl(L.of, { n, of: m }), ids = cardIds();
  const chal = Object.values(st.chal || {}).filter(c => !c.pending), pf = Object.values(st.proofs || {}), qz = st.quiz?.res || [];
  const tile = (v, t, sub = '') => `<div class="lnt"><b>${v}</b><span>${esc(t)}</span>${sub}</div>`;
  const tools = Object.keys(st.tools).filter(k => C.tools[k]).map(k => `<img src="${A(C.tools[k].icon)}" alt="${esc(C.tools[k].label)}" title="${esc(C.tools[k].label)}">`).join('');
  const p4 = Object.entries(st.flags.summary || {}).filter(([k]) => k.startsWith('p4'));
  const col = d => { const mine = ids.filter(id => evD(id) === d), extra = d === 3 ? p4.map(([k, v]) => `<div class="lnp4">${shotImg(k)}<b>${esc(v.title)}</b><span>${md(v.lines[0] || '')}</span></div>`).join('') : '';
    return `<section class="lnd" data-d="${d}"><h3><i>${d + 1}</i>${esc(FD[d])}</h3>${mine.map(id => cardHtml(id, true)).join('')}${extra}${mine.length || extra ? '' : `<p class="empty">${esc(L.noCards)}</p>`}</section>`; };
  // every reading once (the last value at each spot), grouped by discovery; bars on a log scale from 0.01 to 100,000 lux
  const rd = new Map(); st.reads.forEach(r => { const k = r.where + '|' + (r.item || ''); rd.delete(k); rd.set(k, r); });
  const partD = { p1: 0, p2: 1, p3: 2, p4: 3 }, rows = [...rd.values()].map(r => ({ ...r, d: r.item && evD(r.item) >= 0 ? evD(r.item) : partD[r.part] ?? -1 })).sort((a, b) => (a.d < 0 ? 9 : a.d) - (b.d < 0 ? 9 : b.d) || b.lux - a.lux);
  const pos = v => Math.max(1.5, Math.min(100, (Math.log10(Math.max(v, .01)) + 2) / 7 * 100));
  const chart = rows.length ? `<div class="lnc"><div class="lnr lnax"><span class="lnw"></span><div class="lnbar">${['0.01', '0.1', '1', '10', '100', '1,000', '10,000', '100,000'].map((t, i) => `<i style="inset-inline-start:${(i / 7 * 100).toFixed(2)}%">${t}</i>`).join('')}</div><span class="lx"></span></div>
    ${rows.map(r => `<div class="lnr" data-d="${r.d}"><span class="lnw">${esc(r.where)}</span><div class="lnbar"><b style="width:${pos(r.lux).toFixed(1)}%"></b></div><span class="lx">${fmtLux(r.lux)}</span></div>`).join('')}</div>` : `<p class="empty">${esc(J.emptyResult)}</p>`;
  const f = full(`<button class="x" id="lnX" aria-label="${esc(U.close)}">X</button><h2>${esc(L.title)}</h2>
    <div class="lntop">${tile(st.stars, L.stars)}${tile(Object.keys(st.tools).length, L.tools, `<div class="lntools">${tools}</div>`)}${chal.length ? tile(of(chal.filter(c => c.first).length, chal.length), L.chal) : ''}${pf.length ? tile(of(pf.filter(c => c.good).length, pf.length), L.proofs) : ''}${qz.length ? tile(of(qz.filter(Boolean).length, qz.length), L.quiz) : ''}</div>
    <div class="lnideas"><div class="ent"><span class="t">${esc(J.myIdea)}</span><span class="y">${esc(st.idea || '…')}</span>${ideaClip()}</div><svg class="lnarr" viewBox="0 0 40 24" aria-hidden="true"><path d="M38 12H4M12 4l-8 8 8 8"/></svg><div class="ent"><span class="t">${esc(J.myNow)}</span>${st.now ? `<span class="y">${esc(st.now)}</span>` : `<span class="empty">${esc(J.ideaLater)}</span>`}</div></div>
    <div class="lngrid">${[0, 1, 2, 3].map(col).join('')}</div>
    <h3 class="lnh">${esc(L.chart)}</h3><p class="lnsub">${esc(L.chartSub)}</p>${chart}`);
  $('.card', f).classList.add('learn'); $('#lnX', f).onclick = () => f.close();
  if (!RM) { gsap.from($$('.lnt, .lnd', f), { y: 18, autoAlpha: 0, stagger: .06, duration: .45, ease: 'power3.out', delay: .1 }); gsap.from($$('.lnbar b', f), { width: 0, stagger: .02, duration: .6, ease: 'power2.out', delay: .3 }); }
  return f;
}
// a small record any later AMIT experience on this browser can read: localStorage 'amit-journey' (Jonatan 2026-11-20: recall the tools and the stars).
// It only grows: a restart of this game keeps the best stars and every tool already collected.
function journeyRec() { try { const R = JSON.parse(localStorage.getItem('amit-journey') || 'null') || { v: 1, games: {} }, g = (R.games ||= {})['rjukan-light'] || {};
    const tools = new Set([...(g.tools || []), ...Object.keys(st.tools)]), chal = Object.values(st.chal || {}).filter(c => !c.pending);
    R.games['rjukan-light'] = { title: C.game, unit: 'light', stars: Math.max(g.stars || 0, st.stars), tools: [...tools], toolNames: [...tools].map(k => C.tools[k]?.label || k), cards: Math.max(g.cards || 0, Object.keys(st.cards || {}).length),
      discoveries: [...new Set(Object.values(st.cards || {}).map(c => c.d))].sort(), challenges: { first: chal.filter(c => c.first).length, of: chal.length }, finished: !!(g.finished || st.finished), updated: new Date().toISOString() };
    R.v = 1; R.updated = R.games['rjukan-light'].updated; localStorage.setItem('amit-journey', JSON.stringify(R)); } catch { /* blocked storage: nothing is kept */ } }
window.amitJourney = () => { try { return JSON.parse(localStorage.getItem('amit-journey') || 'null'); } catch { return null; } };
// a stamp: the journal opens and the part's seal lands in it
async function stampIt(name, sub) {
  if (!st.stamps.some(s => s.name === name)) st.stamps.push({ name, sub }); save(); journal(jTab);
  const s = $('#seals .seal:last-child', jr); if (s && !RM) await gsap.fromTo(s, { scale: 3, rotate: -40, autoAlpha: 0 }, { scale: 1, rotate: -10, autoAlpha: 1, duration: .55, ease: 'power4.in' }).then();
  if (!RM) gsap.fromTo(jr, { x: -5 }, { x: 0, duration: .4, ease: 'elastic.out(1,.3)' }); await wait(900);
}
$('#jBtn').onclick = () => jr ? closeJournal() : journal();

// ---------- full-screen moments ----------
function full(html, cls = '') { const f = document.createElement('div'); f.className = 'full' + (cls === 'narrow' ? ' narrow' : ''); f.innerHTML = `<div class="card ${cls}" role="dialog">${html}</div>`; app.append(f); if (!RM) gsap.fromTo($('.card', f), { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .4, ease: 'power3.out' }); f.close = () => f.remove(); return f; }
// QA 2026-12-09 (Jonatan: "opening video not loading"): Chrome blocks a film with sound before the first click, so the opening sat on a black frame with tiny controls under the skip button. A blocked film now shows one big play button in the middle
function filmPlay(v, f) { v.play().catch(() => { if ($('.fPlay', f)) return; const pb = document.createElement('button'); pb.className = 'fPlay'; pb.setAttribute('aria-label', (C.concepts || {}).btn || ''); pb.innerHTML = ico('play'); f.append(pb); pb.focus();
  pb.onclick = () => { pb.remove(); v.play().catch(() => { v.controls = true; }); }; }); }
// a film: an MP4 (the opening) or a photo story made of beats (the closing)
async function film(F) {
  if (F.keep) vStop(); else { (st.at && !/\.film$/.test(st.at) ? closeLoose : closePops)(); closeJournal(); holster(); thorHide(); } const was = hud.hidden; hud.hidden = true; tbx.hidden = true;
  const f = document.createElement('div'); f.className = 'film'; app.append(f); let skip = false; const fT0 = Date.now();
  if (F.mp4) {
    f.innerHTML = `<video src="${F.mp4}" playsinline preload="auto"></video><div class="acts"><button class="btn light" id="fSkip"${F.noSkip ? ' hidden' : ''}>${esc(F.skip)}</button></div>`;
    const v = $('video', f); v.muted = vMuted() || VO.on === false; const ended = new Promise(r => { v.onended = r; v.onerror = r; $('#fSkip', f).onclick = r; }); /* round 20g: skip is live from the first frame, also during the fade-in */ if (F.fadeIn && !RM) { f.style.opacity = 0; await Promise.race([new Promise(r => v.addEventListener('loadeddata', r, { once: true })), wait(2500), ended]); await gsap.to(f, { opacity: 1, duration: .45 }).then(); } /* round 20f: the problem film fades in over the game after the fly-in (no black flash); sound follows the game's switch */
    filmPlay(v, f); if (F.noSkip) v.addEventListener('loadedmetadata', () => setTimeout(() => { const sk = $('#fSkip', f); if (sk) sk.hidden = false; }, ((v.duration || 180) + 20) * 1000), { once: true }); // the adaptive video has no skip; only if it never ends (a broken network) does the skip come back, 20 s after its length
    await ended; REC.film(F.mp4, F.keep ? 'concept' : 'film', v.currentTime, v.duration, !v.ended && !v.error);
  } else {
    f.innerHTML = `<div class="ps" id="ps"></div><div class="lines" id="fl"></div><div class="acts"><button class="btn light" id="fSkip">${esc(F.skip)}</button></div>`;
    $('#fSkip', f).onclick = () => { skip = true; gsap.globalTimeline.getChildren().forEach(t => t.progress(1)); };
    for (const b of F.beats) { if (skip) break;
      const ps = $('#ps', f); const im = document.createElement('img'); im.src = A(b.pic); im.alt = ''; ps.append(im);
      if (!RM) { gsap.fromTo(im, { opacity: 0 }, { opacity: 1, duration: 1 }); gsap.fromTo(im, { scale: 1.12, xPercent: b.pan || 0 }, { scale: 1, xPercent: 0, duration: (b.hold || 4200) / 1000 + 1.5, ease: 'none' }); }
      if (b.dim) im.style.filter = 'brightness(.55)';
      [...ps.children].slice(0, -2).forEach(x => x.remove());
      const L = $('#fl', f); L.innerHTML = (b.tag ? `<span class="tagline">${esc(b.tag)}</span>` : '') + (b.h ? `<h1>${esc(b.h)}</h1>` : '') + (b.lines || []).map(l => `<p>${md(l)}</p>`).join('');
      if (!RM) gsap.fromTo(L.children, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .7, stagger: .45, ease: 'power3.out' });
      await wait(skip ? 0 : (b.hold || 4200)); }
  }
  if (!F.mp4) REC.film(st.at || 'story', 'story', (Date.now() - fT0) / 1000, F.beats.reduce((s, b) => s + (b.hold || 4200), 0) / 1000, skip);
  if (!RM) await gsap.to(f, { autoAlpha: 0, duration: .5 }).then(); f.remove(); hud.hidden = was; chrome(!was);
}
// round 20g (Jonatan 2026-11-22): a film that plays once per player at a fixed moment (the TV-show bridge after part 1, the Sun Festival at part 3).
// The file loads only when its moment comes; the flag is saved after it ends or is skipped. Same player and skip label as 'העיר בצל'.
async function onceFilm(flag, mp4) { if (st.flags[flag] || !FILMOK[mp4]) return; await film({ mp4, skip: C.p0.film.skip, fadeIn: true }); st.flags[flag] = 1; save(); }
const BRIDGE2 = 'films/p2-bridge.mp4';
// ---------- the concept video offer in the header (Jonatan 2026-11-20) ----------
// After its own experiment (end of part 2, 3, 4) one button blinks in the header. Only an offer: never plays by itself, never a list (the journal's films tab has them all).
// It stays through the first step of the next section, then goes. Hidden while its MP4 is not on the server (FILMOK). Blink: CSS, off under prefers-reduced-motion.
const CVID = C.concepts || {}, cvBtn = $('#cvBtn');
function cvShow() { const k = st.flags.cvOffer, V = k && CVID[k], on = !!(V && FILMOK[V.mp4]); cvBtn.hidden = !on; if (!on) return;
  $('span', cvBtn).textContent = CVID.btn; cvBtn.title = V.title; cvBtn.setAttribute('aria-label', CVID.btn + ': ' + V.title); cvBtn.classList.toggle('blink', !st.flags.cvSeen?.[k]); }
// round 21 (item 8, Jonatan 2026-12-09: "if made several wrong answers in the game, for example -60%, we show him the video of the topic"): at the start of a part's closing step, a part with at least 4 counted
// questions of which fewer than 60% were right, whose topic video is on the server and not watched yet, shows the video by itself, after one small card (existing strings only). Parts 2 to 4 only (part 1 has no topic video).
async function cvAuto(part) { const V = CVID[part], sc = st.score?.[part]; if (!V || !FILMOK[V.mp4] || !sc || sc.n < 4 || sc.ok / sc.n >= .6 || st.flags.cvSeen?.[part]) return;
  const p = pop(`<h3>${esc(CVID.btn + ': ' + V.title)}</h3><div class="row"><button class="btn primary" id="cvGo">${esc(U.next)}</button></div>`, { noX: true });
  await clickOn(p, '#cvGo'); p.close(); REC.ev('cvAuto', { part, ok: sc.ok, n: sc.n }); await film({ mp4: V.mp4, skip: J.filmsSkip, keep: true, noSkip: true }); (st.flags.cvSeen ||= {})[part] = 1; save(); cvShow(); } // Jonatan 2026-12-09: "if the student had bad results and is asked to watch the video, don't let him skip": no skip button, and it counts as watched only at its end (a reload shows it again)
function cvOffer(part) { const V = CVID[part]; if (!V || !FILMOK[V.mp4]) return; st.flags.cvOffer = part; st.flags.cvNext = null; save(); cvShow();
  if (!RM && !cvBtn.hidden) gsap.fromTo(cvBtn, { scale: 1.25 }, { scale: 1, duration: .9, ease: 'elastic.out(1,.4)' }); }
// round 20e (Jonatan 2026-11-22: "teaching videos - 3 are not visible while learning the topic in the header"): the offer was switched on only by each part's
// last step (the stamp) and went away one step into the next part, so a skip, a map jump or simply playing on never showed it for long. Now every step works
// out which video belongs here and offers that one; it stays until the next one replaces it.
// round 20f, DECISION (Jonatan 2026-11-22 16:50, overrides Nitzan's "only after the class discovered the concept"; do not revert): "i want to offer the video of the
// topic from the beginning of the topic... this is the opportunity of the student to understand the topic if he wants". Each part's video is offered from the
// part's first step and through the whole part (part 1 has none; the end keeps video 3). Blinks until opened once; at the part's concept step it pulses once more if never opened.
const CV_CONCEPT = { p2: 'p2.concl', p3: 'p3.concl', p4: 'p4.mirror' };
function cvStep(B) { let k = CV_CONCEPT[B.part] ? B.part : B.part === 'end' ? 'p4' : null; if (k && !(CVID[k] && FILMOK[CVID[k].mp4])) k = null;
  if (k !== (st.flags.cvOffer || null)) { if (k) cvOffer(k); else { st.flags.cvOffer = null; save(); cvShow(); } return; }
  if (k && B.id === CV_CONCEPT[k] && !st.flags.cvSeen?.[k] && !RM && !cvBtn.hidden) gsap.fromTo(cvBtn, { scale: 1.3 }, { scale: 1, duration: 1, ease: 'elastic.out(1,.35)' }); }
cvBtn.onclick = async () => { const V = CVID[st.flags.cvOffer]; if (!V) return; (st.flags.cvSeen ||= {})[st.flags.cvOffer] = 1; save(); cvShow(); REC.ev('cvOpen', { part: st.flags.cvOffer }); await film({ mp4: V.mp4, skip: J.filmsSkip, keep: true }); };
cvShow();
// the big question in the middle of the screen
async function bigQ(tag, text, btn) { const q = document.createElement('div'); q.className = 'bigq'; q.innerHTML = `<div><span class="tagline">${esc(tag)}</span><h1>${esc(text)}</h1><div style="margin-top:18px"><button class="btn sun" id="bqGo">${esc(btn)}</button></div></div>`; app.append(q);
  if (!RM) gsap.fromTo($('h1', q), { scale: .9, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .8, ease: 'back.out(1.6)' });
  await clickOn(q, '#bqGo'); const r = $('#jBtn').getBoundingClientRect(); if (!RM && !hud.hidden) await gsap.to($('h1', q), { x: r.left - innerWidth / 2, y: r.top - innerHeight / 2, scale: .1, autoAlpha: 0, duration: .7, ease: 'power2.in' }).then(); q.remove(); }

// sort: drag icons (or tap one, then a column) into columns; a wrong one goes back with its hint; heads may turn into concepts
async function sortGame(T, items) {
  const f = full(`<h2>${esc(T.title)}</h2><p>${esc(T.lead)}</p><div class="tray2" id="tr">${items.map(c => `<button class="sc" data-id="${c.id}" aria-pressed="false">${c.icon ? `<img src="${A(c.icon)}" alt="">` : ''}<span>${esc(c.label)}</span></button>`).join('')}</div>
    <div class="cols" style="--n:${T.cols.length}">${T.cols.map(c => `<div class="col" data-col="${c.id}" role="button" tabindex="0" aria-label="${esc(c.head)}"><h4>${esc(c.head)}</h4><div class="in"></div></div>`).join('')}</div>
    <p id="sFb" aria-live="polite"></p><div class="row" id="sRow" style="display:flex;justify-content:center"></div>`);
  const fb = $('#sFb', f), byId = id => items.find(c => c.id === id); let sel = null, left = items.length, done; const fin = new Promise(r => done = r);
  const place = (el, col) => { const c = byId(el.dataset.id);
    if (c.col === col.dataset.col) { $('.in', col).append(el); el.disabled = true; el.classList.add('placed'); el.setAttribute('aria-pressed', 'false'); fb.innerHTML = ''; if (!RM) gsap.from(el, { scale: .6, duration: .4, ease: 'back.out(2)' }); if (--left === 0) done(); }
    else { REC.ev('sortMiss', { sort: String(T.title).slice(0, 60), item: c.id, col: col.dataset.col }); fb.innerHTML = `<span class="hint" style="color:var(--warn);font-weight:700">${esc(c.hint || T.hint)}</span>${c.card || ''}`; el.classList.add('wrong'); if (!RM) gsap.fromTo(el, { x: -10 }, { x: 0, duration: .6, ease: 'elastic.out(1,.25)' }); setTimeout(() => el.classList.remove('wrong'), 900);
      if (!RM) { const rs = $$('.sc:not(.placed)', f); rs.forEach(x => x.disabled = true); setTimeout(() => rs.forEach(x => { if (!x.classList.contains('placed')) x.disabled = false; }), 1500); } } // LEARN-4: the cards rest 1.5 s after a wrong drop, the hint stays visible (as after a wrong pick in untilRight)
    sel = null; $$('.sc', f).forEach(b => b.setAttribute('aria-pressed', 'false')); };
  $$('.sc', f).forEach(b => { b.onclick = () => { if (b.disabled || b.dataset.dragged) { delete b.dataset.dragged; return; } sel = b; $$('.sc', f).forEach(x => x.setAttribute('aria-pressed', String(x === b))); };
    b.onpointerdown = e => { if (b.disabled) return; const r = b.getBoundingClientRect(), gh = b.cloneNode(true); gh.className = 'sc ghost'; Object.assign(gh.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px' }); let moved = false; const dx = e.clientX - r.left, dy = e.clientY - r.top;
      const mv = ev => { if (!moved && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) > 6) { moved = true; document.body.append(gh); } gh.style.left = ev.clientX - dx + 'px'; gh.style.top = ev.clientY - dy + 'px'; };
      const up = ev => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); gh.remove(); if (!moved) return; b.dataset.dragged = 1; const col = document.elementsFromPoint(ev.clientX, ev.clientY).find(x => x.classList?.contains('col')); if (col) place(b, col); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); }; });
  $$('.col', f).forEach(col => { const go = () => sel && place(sel, col); col.onclick = go; col.onkeydown = e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), go()); });
  await fin; REC.ev('sort', { sort: String(T.title).slice(0, 60), n: items.length }); fb.innerHTML = `<b style="color:var(--ok)">${esc(T.done)}</b>`;
  $$('.col h4', f).forEach((h, i) => { const c = T.cols[i]; if (!c.concept) return; if (RM) { h.textContent = c.concept; h.classList.add('concept'); return; }
    gsap.to(h, { rotationX: 90, duration: .3, delay: i * .3, onComplete: () => { h.textContent = c.concept; h.classList.add('concept'); gsap.to(h, { rotationX: 0, duration: .35 }); } }); });
  $('#sRow', f).innerHTML = `<button class="btn primary" id="sGo">${esc(U.saveJournal)}</button>`; await clickOn(f, '#sGo'); f.close();
}
// practice: short multiple-choice questions one by one, instant feedback, "עוד ניסיון"; a star for each
async function practice(P, key) {
  for (const [n, q] of P.qs.entries()) {
    const p = pop(`<span class="tag">${esc(tpl(U.practiceTag, { n: n + 1, of: P.qs.length }))}</span><p class="q">${esc(q.q)}</p>${optsHtml(q.options, false, true)}<p class="fb" aria-live="polite"></p><div class="row" id="pRow"></div>`, { wide: true, noX: true });
    const pm = await untilRight(p, q, `${key}.q${n}`); REC.ev('practice', { key, n, q: String(q.q).slice(0, 140), miss: pm }); if (!pm) star(`${key}.q${n}`, p); /* round 21: a star only for a right first pick */ $('#pRow', p).innerHTML = `<button class="btn primary" id="pGo">${esc(U.next)}</button>`; await clickOn(p, '#pGo'); p.close();
  }
}
// a short text card (concepts, conclusions) as a small popup, then into the journal
async function conceptCard(K, key) {
  const k = vKey(K.text.join(' '));
  const p = pop(`<h3>${esc(K.title)}<button class="vb" data-k="${k}" hidden aria-label="${esc(U.voiceAgain)}">${ico('spk')}</button></h3>${K.text.map(t => `<p>${md(t)}</p>`).join('')}<div class="row"><button class="btn primary" id="kGo">${esc(U.saveJournal)}</button></div>`, { wide: true, noX: true });
  vLine(K.text.join(' ')); vBtns();
  await clickOn(p, '#kGo'); if (VO.k === k) vStop(); p.close(); summary(key, K.title, K.journal || K.text);
}
// a boom: a short noise burst and a shake (muted while the page tests run)
function boom() { window.__boomT = Date.now() + 4500; /* round 21: the music is silent during the boom */ try { if (window.__muted) throw 0; const ac = new (window.AudioContext || window.webkitAudioContext)(), n = ac.sampleRate * 1.2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); const s = ac.createBufferSource(); s.buffer = b; const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 500; const g = ac.createGain(); g.gain.value = .9; s.connect(fl).connect(g).connect(ac.destination); s.start(); } catch {}
  if (!RM) gsap.fromTo(app, { x: -12 }, { x: 0, duration: .8, ease: 'elastic.out(1,.15)' }); }
// nothing may scroll the game (a focused or scrolled-into-view element would shift the whole stage)
for (const el of [app, document.documentElement, document.body]) el.addEventListener('scroll', () => { if (el.scrollTop || el.scrollLeft) { el.scrollTop = 0; el.scrollLeft = 0; } });
