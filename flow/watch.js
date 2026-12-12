// ---------- watch mode (round 19, Jonatan 2026-11-22: "id need an autofill system to see how do you play... i cant play every time") ----------
// Team link only (?demo), never for students. Two buttons: "this step" plays the current step (in the "find the lights" step: the next light),
// "to the end of the part" keeps going until the part changes. A visible pointer moves to each thing at a speed a person can follow and taps it.
// The moves are the ones tools/play3d.mjs makes (same order, same targets), done in the page with real pointer and click events.
// For now it covers the opening and part 1 (parts 2-4 have their own hands-on moves: drawing, the sun, the mirrors); the bar shows only there.
if (DEMO) (() => {
  const W = { on: false, stop: false };
  const css = document.createElement('style'); css.textContent = `
  .wBar{position:fixed;left:12px;top:64px;z-index:70;display:flex;gap:8px;align-items:center;background:rgba(10,20,38,.88);border:1.5px dashed #00aeef;border-radius:16px;padding:7px 9px;font:600 15px Assistant,sans-serif;color:#e8f3ff;box-shadow:0 6px 24px rgba(0,0,0,.35)}
  .wBar[hidden]{display:none}
  .wBar button{display:flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border-radius:12px;border:0;background:#17365e;color:#fff;font:700 15px Assistant,sans-serif;cursor:pointer}
  .wBar button.go{background:#00aeef;color:#05223a}
  .wBar button:disabled{opacity:.45;cursor:default}
  .wBar svg{width:18px;height:18px}
  .wPtr{position:fixed;left:0;top:0;z-index:9999;pointer-events:none;width:36px;height:36px;margin:-3px 0 0 -5px;filter:drop-shadow(0 3px 6px rgba(0,0,0,.55));opacity:0;transition:opacity .3s}
  .wPtr.on{opacity:1}
  .wRip{position:fixed;z-index:9998;pointer-events:none;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;border:3px solid #00aeef}`;
  document.head.append(css);
  const I = { step: '<path d="M7 5l10 7-10 7z"/>', all: '<path d="M4 5l8 7-8 7zM12 5l8 7-8 7z"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>' };
  const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
  const bar = document.createElement('div'); bar.className = 'wBar'; bar.id = 'watchBar'; bar.hidden = true;
  bar.innerHTML = `<button class="go" id="wStep">${svg('step')}<span>${esc(U.watchStep)}</span></button><button id="wPart">${svg('all')}<span>${esc(U.watchPart)}</span></button><button id="wStop" hidden>${svg('stop')}<span>${esc(U.watchStop)}</span></button><button id="wSkipE" style="background:#b0bc22;color:#17365e">${esc(U.skipExp)}</button><button id="wSkipP" style="background:#b0bc22;color:#17365e">${esc(U.skipPart)}</button><span id="wStuck" title="stuck moments (same reading 3 times) per step" style="display:flex;align-items:center;gap:4px;padding:0 6px;color:#ffd36b"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg><b>0</b></span>`;
  document.body.append(bar); document.addEventListener('rj-stuck', () => { const s = window.__stuck || {}; $('#wStuck b').textContent = Object.values(s).reduce((a, b) => a + b, 0); $('#wStuck').title = Object.entries(s).map(([k, n]) => k + ': ' + n).join(', '); });
  const ptr = document.createElement('div'); ptr.className = 'wPtr'; ptr.innerHTML = '<svg viewBox="0 0 24 24" width="36" height="36"><path d="M5 3l14 8-6 1.6L10 19z" fill="#fff" stroke="#17365e" stroke-width="1.8" stroke-linejoin="round"/></svg>'; document.body.append(ptr);
  let px = innerWidth / 2, py = innerHeight / 2;
  // only where the watch mode knows the moves
  setInterval(() => { const b = document.body.dataset.beat || '', ok = /^p[01]\./.test(b) || W.on; bar.hidden = false; $('#wStep').hidden = $('#wPart').hidden = !ok; }, 500); // the stuck count shows on every step; the play buttons only where the moves are known
  // pointer capture cannot hold a made-up pointer: let those calls pass quietly (real pointers are unchanged)
  for (const k of ['setPointerCapture', 'releasePointerCapture']) { const f = Element.prototype[k]; Element.prototype[k] = function (id) { try { return f.call(this, id); } catch {} }; }

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const halt = () => { if (W.stop) throw new Error('watch stopped'); };
  const vis = el => { if (!el || el.hidden) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const q = sel => [...document.querySelectorAll(sel)].find(vis) || null;
  const mid = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  async function moveTo(x, y, dur) { halt(); ptr.classList.add('on'); const d = Math.hypot(x - px, y - py); px = x; py = y;
    await gsap.to(ptr, { x, y, duration: dur ?? Math.min(1.1, Math.max(.4, d / 900)), ease: 'power2.inOut' }).then(); }
  const ev = (el, type, x, y, down) => { const o = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, pointerId: 77, pointerType: 'mouse', isPrimary: true, button: 0, buttons: down ? 1 : 0, view: window };
    el.dispatchEvent(type.startsWith('pointer') ? new PointerEvent(type, o) : new MouseEvent(type, o)); };
  function ripple(x, y) { const r = document.createElement('div'); r.className = 'wRip'; r.style.left = x + 'px'; r.style.top = y + 'px'; document.body.append(r); gsap.fromTo(r, { scale: .4, opacity: 1 }, { scale: 1.5, opacity: 0, duration: .5, onComplete: () => r.remove() }); }
  async function tapAt(x, y) { await moveTo(x, y); await sleep(220); halt(); bar.style.pointerEvents = 'none'; const el = document.elementFromPoint(x, y); bar.style.pointerEvents = ''; // the pointer never taps the watch bar itself if (!el) return; ripple(x, y);
    ev(el, 'pointerdown', x, y, 1); ev(el, 'mousedown', x, y, 1); ev(el, 'pointerup', x, y, 0); ev(el, 'mouseup', x, y, 0); ev(el, 'click', x, y, 0); await sleep(450); }
  // tap an element (a button or a hot spot); hot spots follow the camera, so the aim is taken again at the end of the move
  async function tap(sel, o = {}) { const el = typeof sel === 'string' ? await until(() => q(sel), o.t ?? 20000, o.quiet) : sel; if (!el) return false;
    const box = el.closest('.pop,.full,.card') || el; for (let i = 0; i < 12 && +getComputedStyle(box).opacity < .98; i++) await sleep(120); // a card that is still fading in is not tapped through
    let [x, y] = mid(el); await moveTo(x, y); await sleep(150); if (!vis(el)) { console.info('[watch] gone before the tap', el.id || el.className); return false; } [x, y] = mid(el); await sleep(120); halt(); ripple(x, y); console.info('[watch] tap', el.id || el.dataset.id || el.className, (el.textContent || '').trim().slice(0, 30));
    ev(el, 'pointerdown', x, y, 1); ev(el, 'mousedown', x, y, 1); ev(el, 'pointerup', x, y, 0); ev(el, 'mouseup', x, y, 0); ev(el, 'click', x, y, 0); await sleep(450); return true; } // the thing found is the thing tapped
  async function drag(el, pts, o = {}) { let [x, y] = mid(el); await moveTo(x, y); await sleep(200); ripple(x, y); ev(el, 'pointerdown', x, y, 1);
    for (const [nx, ny] of pts) { const n = o.steps || 10; for (let i = 1; i <= n; i++) { halt(); const ix = x + (nx - x) * i / n, iy = y + (ny - y) * i / n; gsap.set(ptr, { x: ix, y: iy }); px = ix; py = iy; ev(o.to || el, 'pointermove', ix, iy, 1); await sleep(o.ms || 28); } x = nx; y = ny; }
    ev(o.to || el, 'pointerup', x, y, 0); ev(el, 'click', x, y, 0); await sleep(400); }
  // wait for a condition; meanwhile the cards that come up on their own (guess, why, level, evidence, take a tool) are answered with the pointer
  async function until(fn, ms = 30000, quiet) { const t0 = Date.now(); for (;;) { halt(); const v = fn(); if (v) return v; if (!quiet) await dialogs(); if (Date.now() - t0 > ms) return null; await sleep(250); } }
  let inDlg = false;
  async function dialogs() { if (inDlg) return false; inDlg = true; try {
    let b;
    if ((b = q('#crGo'))) return await tap(b);
    if ((b = q('#cbGo'))) { if (b.disabled) await tap(b.closest('.pop').querySelector('.opt')); return await tap(b); }
    if ((b = document.querySelector('#qkRow')) && vis(b.closest('.pop'))) { const p = b.closest('.pop'), go = p.querySelector('#qkGo'); return await tap(go || p.querySelector('.opt:not(.bad):not(.good)')); }
    if ((b = q('#evGo'))) { if (b.disabled) { for (const c of [...b.closest('.pop').querySelectorAll('.chipw[aria-pressed=false]')].slice(0, 2)) await tap(c); } return await tap(b); }
    if ((b = q('#pfGo'))) return await tap(b);
    if ((b = q('.pop .evo:not(:disabled)'))) return await tap(b);
    if ((b = document.querySelector('#wRow')) && vis(b.closest('.pop'))) { const p = b.closest(".pop"); /* the row is empty (no height) until the right answer */ for (let i = 0; i < 6 && !p.querySelector('.opt.good'); i++) { const o = p.querySelector('.opt:not(.bad):not(.good)'); if (!o) break; await tap(o); } return await tap('#wGo', { quiet: true, t: 3000 }); }
    if ((b = q('.pop #gSave'))) { const p = b.closest('.pop'); if (b.disabled) await tap(p.querySelector('.opt[data-i="0"]') || p.querySelector('.opt')); return await tap(b); }
    if ((b = q('#tkY'))) return await tap(b);
    if ((b = q('.b3x'))) return await tap(b);
    if ((b = q('#mcGo'))) return await tap(b);
    if ((b = q('#afGo'))) return await tap(b);
    return false; } finally { inDlg = false; } }
  const beat = () => document.body.dataset.beat || '';
  const arrived = () => until(() => W3.cam.mode === 'look' && !gsap.isTweening(W3.cam.pos) && !gsap.isTweening(W3.cam) && +getComputedStyle(document.querySelector('.fade3d')).opacity < .05, 25000, true).then(() => sleep(800));
  const hot = (id, o) => tap(`.hot[data-id="${id}"]:not([hidden])`, o);
  async function tool(k) { if (held === k) return; if ($('#tbxRow').hidden) { await tap('#tbxBtn'); await sleep(700); } await tap(`.tool[data-k="${k}"]`); await sleep(300); }
  const place = () => SC?.def.id;
  async function toHub() { for (let i = 0; i < 8 && place() !== 'hub'; i++) { if (pops.length) { await dialogs(); if (pops.length) { pops[pops.length - 1].close?.('x'); await sleep(300); } continue; } if ($('#cornerOut')) { await tap('#cornerOut'); await arrived(); continue; } await tap('#backBtn'); await sleep(600); } await arrived(); }
  async function enter(where, inside) { if (inside.includes(place())) return; if (place() !== 'hub') await toHub(); await hot(where); await arrived(); await sleep(1200); await arrived(); }

  // ----- the seven lights of part 1, each with the moves play3d makes -----
  const L = {
    async candle() { await enter('restaurant', ['restaurant']); await hot('candle'); await until(() => st.guesses.candle); await tool('meter'); await hot('candle'); await sleep(500);
      for (const i of [0, 1, 2]) { await hot('bulb' + i); await sleep(250); } await tool('meter'); await hot('candle'); await until(() => st.done.candle, 40000); },
    async bulbs() { await enter('restaurant', ['restaurant']); if (held) await tap('#backBtn'); await hot('gen'); await until(() => st.guesses.bulbs && q('#plug'));
      await tap('#plug'); await sleep(900); await tap('#plug'); await until(() => st.done.bulbs, 40000); },
    async cat() { await enter('restaurant', ['restaurant', 'corner']); if (place() === 'restaurant') { if (held) await tap('#backBtn'); if (!st.tools.torch) { await hot('torch'); await sleep(1600); } await hot('corner'); await arrived(); }
      await until(() => st.guesses.cat, 30000); await tool('torch'); await hot('cat'); await until(() => st.done.cat, 40000); },
    async car() { return L.sign(); },
    async sign() { await enter('street', ['street']); if (!st.found.car) { await hot('car'); await sleep(500); if (q('.pop .x') && !q('.pop #gSave')) await tap('.pop .x'); }
      if (!st.found.sign) { await hot('sign'); await sleep(500); if (q('.pop .x') && !q('.pop #gSave')) await tap('.pop .x'); }
      if (!st.guesses.sign) { if (!q('.pop #gSave')) await hot('car'); await until(() => st.guesses.sign, 20000); }
      await tool('meter'); await hot('sign'); await sleep(400); await hot('car'); await sleep(600); await tool('meter'); await hot('sign'); await until(() => st.done.sign && st.done.car, 40000); },
    async moon() { await enter('house', ['room']); await hot('patch'); await until(() => st.guesses.moon); await tool('meter'); await hot('patch'); await sleep(400); await tap('#backBtn');
      const cur = await until(() => q('.hot[data-id="curtain"]'), 8000, true); { const [x, y] = mid(cur); await drag(cur, [[x - 420, y]], { steps: 18 }); }
      await sleep(500); await tool('meter'); await hot('patch'); await sleep(500);
      { const c = q('.hot[data-id="curtain"]'), [x, y] = mid(c); await drag(c, [[x + 600, y]], { steps: 18 }); }
      if (!st.tools.binoc) { await hot('binoc'); await until(() => st.tools.binoc, 8000); await sleep(800); } await tool('binoc'); await hot('moon'); await until(() => st.done.moon, 60000); },
    async plankton() { await enter('house', ['room']); if (held) await tap('#backBtn');
      if (!st.tools.micro) { await hot('micro'); await until(() => st.tools.micro, 8000); await sleep(800); }
      if (!st.guesses.plankton) { await hot('jar'); await until(() => st.guesses.plankton); await sleep(500); }
      if (!SC.s.close) { await hot('jar'); await until(() => SC.s.close && !SC.s.moving, 8000, true); await sleep(600); }
      { const j = q('.hot[data-id="jar"]'); if (j) { const [x, y] = mid(j); await drag(j, [[x - 70, y], [x + 70, y], [x - 70, y], [x + 70, y], [x - 60, y], [x + 60, y]], { steps: 8, ms: 35 }); } }
      await sleep(2200); await tool('micro'); await hot('jar'); const mv = await until(() => q('#mv'), 10000);
      if (mv) { const r = mv.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, rr = r.width * .28; await moveTo(cx + rr, cy);
        for (let i = 0; i < 160 && !q('#mcGo'); i++) { halt(); const a = i / 6, x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a); gsap.set(ptr, { x, y }); px = x; py = y; ev(mv, 'pointermove', x, y, 1); await sleep(30); }
        await sleep(1500); await tap('#mcGo', { t: 5000 }); }
      await until(() => st.done.plankton, 40000); }
  };
  const ORDER = ['candle', 'bulbs', 'cat', 'sign', 'moon', 'plankton'];
  async function nextLight() { const id = ORDER.find(k => !st.done[k] || (k === 'sign' && !st.done.car)); if (!id) return false; await L[id](); return true; }

  // ----- the steps (beats) of the opening and part 1 -----
  const S = {
    'p0.film': async () => { for (let i = 0; i < 3 && beat() === 'p0.film'; i++) { await tap('#fSkip', { t: 8000 }); await sleep(1200); } }, // Albert's opening, then the prologue
    'p0.idea': async () => { await tap('#bqGo'); const t = await until(() => q('#ideaT'), 20000); if (t && !t.value) { await tap(t); t.value = 'נשים מראות גדולות על ההר'; t.dispatchEvent(new Event('input', { bubbles: true })); } await tap('#ideaGo'); await tap('#act-0'); },
    'p1.roam': async () => { for (let i = 0; i < 3; i++) await tap('#act-0', { t: 30000 }); },
    'p1.lux': async () => { const p = await until(() => q('#prb'), 15000), t = q('#trk'); if (p && t) { const r = t.getBoundingClientRect(); await drag(p, [[r.right - 2, r.top + r.height / 2]], { steps: 40, ms: 45 }); } await tap('#lmGo'); },
    'p1.measure': async () => { await tap('#act-0'); await until(() => held === 'meter', 10000); await sleep(600); await tapAt(innerWidth * .5, innerHeight * .78); await tap('#act-0'); }, // the snow in front of us, as play3d does (the square's own marker sits under the camera)
    'p1.explore': async (one) => { if (q('#mGo')) await tap('#mGo'); await arrived(); if (one) { if (!(await nextLight())) await until(() => q('#afGo'), 20000); } else { while (await nextLight()) halt(); } if (q('#afGo')) await tap('#afGo'); },
    'p1.sort': async () => { for (const id of ['candle', 'bulbs', 'car', 'plankton', 'sign', 'cat', 'moon']) { const c = q(`.sc[data-id="${id}"]`); if (!c) continue; await tap(c); await tap(`.col[data-col="${['sign', 'cat', 'moon'].includes(id) ? 'ref' : 'src'}"]`); } await sleep(1000); await tap('#sGo'); },
    'p1.concept': async () => { await tap('#kGo'); },
    'p1.practice': async () => { await tap('#act-0'); for (let i = 0; i < 2; i++) { const p = await until(() => q('#pGo'), 15000); if (!p) break; if (p.disabled) await tap(p.closest('.pop').querySelector('.opt:not(.bad)')); await tap('#pGo'); await sleep(600); } },
    'p1.stamp': async () => { await until(() => beat() !== 'p1.stamp', 20000); },
    'p1.boom': async () => { await arrived(); await sleep(1500); await hot('grocery'); await tap('#act-0'); },
  };
  async function playBeat(one) { const b = beat(), f = S[b]; if (!f) { await dialogs(); return; } await f(one); await until(() => beat() !== b || (one && b === 'p1.explore'), 30000); }
  function ui(on) { W.on = on; $('#wStep').disabled = on; $('#wPart').disabled = on; $('#wStop').hidden = !on; if (!on) ptr.classList.remove('on'); }
  async function go(all) { if (W.on) return; W.stop = false; ui(true); const part = BEATS[bIdx(beat())]?.part;
    try { if (!all) await playBeat(true); else { for (let i = 0; i < 40 && !W.stop; i++) { const b = beat(); if (BEATS[bIdx(b)]?.part !== part) break; await playBeat(false); if (beat() === b) await sleep(500); } } }
    catch (e) { if (!/watch stopped/.test(e.message)) console.warn('watch', e); } finally { ui(false); } }
  $('#wStep').onclick = e => { e.stopPropagation(); go(false); }; $('#wPart').onclick = e => { e.stopPropagation(); go(true); }; $('#wStop').onclick = e => { e.stopPropagation(); W.stop = true; };
  // ----- skip (Jonatan 2026-11-22: "I need you to add autofill so I can skip parts"): plain buttons that change the game state directly, no 3D, no animation -----
  // "skip the experiment": the next open experiment of this part (this place's first) is done with its right result, journal line and star.
  // Outside an experiment step it jumps to the next step. "skip the part": every experiment of the part done, then a jump to the next part (as the map does).
  const PART_ITEMS = { p1: () => P1IDS, p2: () => PIDS.map(i => 'pipe-' + i), p3: () => CIDS.map(i => 'cover-' + i) };
  const srcOf = id => IT[id] || (id.startsWith('pipe-') ? PP[id.slice(5)] : id.startsWith('cover-') ? CV[id.slice(6)] : null);
  function skipItem(id) { const it = ITEMS[id], S0 = srcOf(id); if (!it || st.done[id]) return; st.found[id] = 1; note(it);
    const g = S0?.guess || (id.startsWith('cover-') ? { q: P3.guess.q, options: P3.guess.options, match: P3.match[id.slice(6)] } : null); if (g && !st.guesses[id]) { const i = g.match?.[0] ?? 0; st.guesses[id] = { i, q: g.q, text: g.options[i] }; jWrite('guess', id); }
    result(it, S0?.result || '', true); const w = S0?.why; if (w?.options) { st.concl[id] = w.options[w.right]; jWrite('concl', id); } else if (S0?.disc) { st.concl[id] = S0.disc.replace(/\*\*/g, ''); jWrite('concl', id); }
    st.done[id] = 1; save(); trayMark(it); star(id, $(`#tray .slot[data-id="${id}"]`)); }
  function skipExp() { $('#mGo')?.click(); const part = BEATS[at]?.part, list = PART_ITEMS[part]?.(), open = list?.filter(id => !st.done[id]);
    const stepOf = { p1: 'p1.explore', p2: 'p2.pipes', p3: 'p3.bench' }[part];
    if (open?.length && beat() === stepOf) { const here = (PLACE_ITEMS[SC?.def.id] || []).find(id => open.includes(id)), id = here || open[0]; closeLoose(); skipItem(id); if (id === 'sign') skipItem('car'); if (id === 'car') skipItem('sign'); if (part === 'p1') placeDone(); return; }
    const nx = BEATS[at + 1]; if (nx) jumpTo(nx.id); }
  function skipPart() { $('#mGo')?.click(); const part = BEATS[at]?.part; for (const id of PART_ITEMS[part]?.() || []) skipItem(id); st.partsDone[part] = 1; save();
    const nx = BEATS.find((b, i) => i > at && b.part !== part); if (nx) jumpTo(nx.id); }
  $('#wSkipE').onclick = e => { e.stopPropagation(); if (!W.on) skipExp(); }; $('#wSkipP').onclick = e => { e.stopPropagation(); if (!W.on) skipPart(); };
  window.__watch = { W, go, nextLight, skipExp, skipPart };
})();
