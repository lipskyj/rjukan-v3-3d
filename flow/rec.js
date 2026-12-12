// ---------- play data (2026-12-01, docs/data-collection-plan_2026-12-01.md) ----------
// Only a ?rec link records (the team's home tests). Never with ?demo, a studio draft (?draft) or a team version (?v=N). No names:
// a random browser id + a session id. Events go to /api/plays in small batches at each step's end (+ every minute, + on leaving
// the page); unsent batches wait in localStorage and are sent again. At each part's end: thumbs up/down + an optional spoken or
// typed reflection (the audio clip and its transcript are kept: the parents test with their own kids, so they are the consenters).
const REC = (() => {
  const Q = new URLSearchParams(location.search), on = Q.has('rec') && ![...Q.keys()].some(k => /^(demo|draft|v)$/i.test(k)) && !STUDIO;
  const nop = () => {};
  if (!on) return { on: false, ev: nop, beatStart: nop, beatEnd: nop, film: nop, finish: nop, flush: nop, dead: nop, clip: () => '', reflect: async () => {} };
  const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch { return null; } };
  const rid = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(x => (x % 36).toString(36)).join(''); };
  const cut = (s, n = 160) => String(s ?? '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
  const bid = LS('rjukan-v3-rec-bid') || rid(12); LS('rjukan-v3-rec-bid', bid);
  // one session per play: a reload or a map jump (both reload the page) inside 30 minutes keeps it; a new day is a new session
  let ses = LS('rjukan-v3-rec-ses'); const fresh = !ses || Date.now() - ses.last > 30 * 60e3;
  if (fresh) ses = { sid: rid(14), n: 0, last: Date.now() }; LS('rjukan-v3-rec-ses', ses);
  let queue = LS('rjukan-v3-rec-q') || [], buf = [], sending = false, retryT = 0;
  // active time: only while the tab is visible
  let act = 0, visAt = document.visibilityState === 'visible' ? performance.now() : 0;
  const actNow = () => act + (visAt ? performance.now() - visAt : 0);
  const dev = { w: screen.width, h: screen.height, vw: innerWidth, vh: innerHeight, lang: navigator.language, ua: cut(navigator.userAgent, 180), touch: navigator.maxTouchPoints || 0 };
  const sum = () => ({ at: st.at, finished: !!st.finished, stars: st.stars, act: Math.round(actNow() / 1000), idea: cut(st.idea, 600), now: cut(st.now, 900), feel: cut(st.feel, 80), quiz: st.quiz?.res || [], parts: Object.keys(st.partsDone || {}) });
  function ev(k, o = {}) { buf.push({ t: Date.now(), b: st.at || '', k, ...o }); if (buf.length >= 120) flush(); }
  function flush(final) {
    if (!buf.length && !final) return;
    ses.last = Date.now(); const b = { sid: ses.sid, bid, n: ses.n++, ev: buf.splice(0), sum: sum(), dev }; LS('rjukan-v3-rec-ses', ses);
    queue.push(b); if (queue.length > 300) queue = queue.slice(-300); LS('rjukan-v3-rec-q', queue);
    if (final) { for (const x of queue) post(x, true); return; } // leaving the page: everything at once (the server keeps each batch once)
    send();
  }
  const post = (b, keepalive) => fetch('/api/plays?op=batch', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b), keepalive }).then(r => r.ok || r.status === 400).catch(() => false);
  async function send() {
    if (sending) return; sending = true;
    while (queue.length) { const b = queue[0]; if (!(await post(b))) { clearTimeout(retryT); retryT = setTimeout(send, 20e3); break; }
      queue = queue.filter(x => x !== b); LS('rjukan-v3-rec-q', queue); }
    sending = false;
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') visAt = performance.now(); else { act = actNow(); visAt = 0; ev('hidden'); flush(); } });
  addEventListener('pagehide', () => { ev('leave'); flush(true); });
  setInterval(() => buf.length && flush(), 60e3);
  ev('start', { fresh, resume: st.at || '', url: location.pathname + location.search, src: cut(Q.get('src') || '', 20) }); send();
  // clicks that show where a player is lost: a hotspot opened (which one), and the same spot clicked 3 times within a second (the player pressing
  // on something that does not answer). Capture phase, so a handler that stops the click still counts. At most one "rapid" every 4 s.
  { let last = [], rapidAt = 0;
    document.addEventListener('click', e => { const el = e.target.closest?.('button,.hot,.opt,[role=button],a,.btn') || e.target, now = Date.now();
      const h = e.target.closest?.('.hot'); if (h) ev('hot', { id: cut(h.dataset.id || '', 30) });
      last = last.filter(x => now - x.t < 1000); last.push({ t: now, el, x: e.clientX, y: e.clientY });
      const same = last.filter(x => x.el === el || Math.hypot(x.x - e.clientX, x.y - e.clientY) < 40);
      if (same.length >= 3 && now - rapidAt > 4000) { rapidAt = now; ev('rapid', { n: same.length, el: cut((el.textContent || el.className || el.tagName || '').toString().trim(), 30), x: Math.round(e.clientX), y: Math.round(e.clientY) }); } }, true); } // a batch left over from the last visit goes now
  // a tap that hits nothing (scenery with no tool held and no pin near, or the page background): where, as percent of the frame; at most 40 per step
  const deadN = {}; function dead(cx, cy) { const k = st.at || ''; if ((deadN[k] = (deadN[k] || 0) + 1) > 40) return; ev('dead', { x: Math.round(cx / innerWidth * 100), y: Math.round(cy / innerHeight * 100) }); }
  document.addEventListener('click', e => { const t = e.target; if (t === document.body || t === document.documentElement || t === app) dead(e.clientX, e.clientY); }, true); // the page background
  // ---------- steps ----------
  let beat0 = null;
  function beatStart(B) { beat0 = { id: B.id, part: B.part, t: Date.now(), a: actNow() }; ev('in', { id: B.id, part: B.part }); }
  function beatEnd(B) { if (!beat0 || beat0.id !== B.id) return; ev('beat', { id: B.id, part: B.part, dur: Math.round((Date.now() - beat0.t) / 1000), act: Math.round((actNow() - beat0.a) / 1000) }); beat0 = null; flush(); }
  function finish() { ev('finish', { stars: st.stars }); flush(); }
  // a film: how long it ran, its length, skipped or not. kind: intro / film / concept / story
  function film(src, kind, sec, len, skipped) { ev('film', { src: cut(src, 80), kind, sec: Math.round(sec || 0), len: Math.round(len || 0), skipped: !!skipped }); }
  // a spoken answer: uploaded in the background (the game goes on), one retry; returns its file name for the event
  function upClip(name, blob) { if (!blob || !(blob.size > 200)) return ''; const id = `${name}-${rid(5)}`, ext = /ogg/.test(blob.type) ? 'ogg' : /mp4/.test(blob.type) ? 'mp4' : 'webm';
    const up = () => fetch(`/api/plays?op=clip&sid=${ses.sid}&id=${id}&ext=${ext}`, { method: 'POST', headers: { 'content-type': blob.type || 'audio/webm' }, body: blob }).then(r => r.ok).catch(() => false);
    up().then(ok => ok || setTimeout(up, 8000)); return id + '.' + ext; }
  // ---------- the reflection at a part's end ----------
  const R = { tag: 'רגע לפני שממשיכים', q1: 'איך היה החלק הזה?', up: 'אהבתי', down: 'לא אהבתי', q2: 'מה היה קשה? מה היה מעניין?', opt: 'אפשר לדבר או לכתוב. לא חובה.',
    mic: 'לחצו ודברו', stop: 'סיום הקלטה', again: 'הקלטה חדשה', ph: 'אפשר לכתוב כאן…', go: 'המשך', thanks: 'תודה! שמרנו.', endQ: 'איך היה המשחק?' };
  const TH = up => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" style="${up ? '' : 'transform:scaleY(-1)'}"><path d="M7 10v11H3V10h4Zm0 0 4-8a3 3 0 0 1 3 3v4h6a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.6 21H7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;
  async function reflect(part) {
    const p = pop(`<span class="tag">${esc(R.tag)}</span><p class="q">${esc(part === 'end' ? R.endQ : R.q1)}</p>
      <div class="rcV"><button class="btn rcB" data-v="up" aria-pressed="false">${TH(true)}<span>${esc(R.up)}</span></button><button class="btn rcB" data-v="down" aria-pressed="false">${TH(false)}<span>${esc(R.down)}</span></button></div>
      <p class="q">${esc(R.q2)}</p><p class="rcO">${esc(R.opt)}</p>
      <div class="rec"><button class="btn rb" id="rcMic">${ico('mic')}<span>${esc(R.mic)}</span></button><span class="rt" id="rcT"></span><audio class="clip" id="rcA" controls preload="none" hidden></audio></div>
      <textarea class="idea rcX" id="rcX" placeholder="${esc(R.ph)}" aria-label="${esc(R.q2)}"></textarea>
      <div class="row"><button class="btn primary" id="rcGo">${esc(R.go)}</button></div>`, { wide: true, noX: true });
    p.classList.add('rcP'); let vote = '', blob = null, mr = null, sr = null, iv = 0, spoke = false; const mic = $('#rcMic', p), tx = $('#rcX', p), tm = $('#rcT', p), au = $('#rcA', p);
    $$('.rcB', p).forEach(b => b.onclick = () => { vote = b.dataset.v; $$('.rcB', p).forEach(x => x.setAttribute('aria-pressed', String(x === b))); ev('vote', { part, v: vote }); });
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) mic.hidden = true;
    const face = (k, t) => mic.innerHTML = ico(k) + `<span>${esc(t)}</span>`;
    const stop = () => { try { if (mr && mr.state !== 'inactive') mr.stop(); } catch {} try { sr?.stop(); } catch {} };
    let stopped = Promise.resolve();
    mic.onclick = async () => { // the mic opens only on this press; press again (or 30 s) to stop
      if (mr && mr.state === 'recording') { stop(); return; }
      let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { mic.hidden = true; return; }
      vStop(); au.pause(); const parts = [], type = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4'].find(t => MediaRecorder.isTypeSupported?.(t)) || '';
      mr = new MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 24000 } : undefined); mr.ondataavailable = e => e.data.size && parts.push(e.data);
      stopped = new Promise(r => mr.onstop = () => { clearInterval(iv); stream.getTracks().forEach(x => x.stop()); mic.classList.remove('on'); face('mic', R.again); tm.textContent = '';
        if (parts.length) { blob = new Blob(parts, { type: mr.mimeType || 'audio/webm' }); au.src = URL.createObjectURL(blob); au.hidden = false; spoke = true; } r(); });
      // the words, by Chrome's speech recognition (he-IL), written into the box where they can be fixed; without it the clip is still kept
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition; const before = tx.value.trim();
      if (SR) try { sr = new SR(); sr.lang = 'he-IL'; sr.continuous = true; sr.interimResults = true;
        sr.onresult = e => { let t = ''; for (const r of e.results) t += r[0].transcript; tx.value = (before ? before + ' ' : '') + t.trim(); }; sr.onerror = () => {}; sr.start(); } catch { sr = null; }
      const t0 = Date.now(); mr.start(); mic.classList.add('on'); face('stop', R.stop); au.hidden = true;
      iv = setInterval(() => { const s = Math.min(30, Math.floor((Date.now() - t0) / 1000)); tm.textContent = `0:${String(s).padStart(2, '0')} / 0:30`; if (s >= 30) stop(); }, 250);
    };
    await clickOn(p, '#rcGo'); stop(); await Promise.race([stopped, wait(1500)]); au.pause();
    const text = cut(tx.value, 1200); let clip = '';
    if (blob && blob.size > 200) clip = upClip(part, blob);
    ev('reflect', { part, v: vote, text, clip, how: spoke ? 'voice' : text ? 'type' : '' }); flush();
    if (vote || text || clip) { $('#rcGo', p).outerHTML = `<span class="okl">${esc(R.thanks)}</span>`; await wait(700); }
    p.close();
  }
  return { on: true, ev, beatStart, beatEnd, film, finish, dead, flush: () => flush(), clip: upClip, reflect };
})();
// hints that appear by themselves after a quiet while (v3 has no hint button): counted as "hint shown" with the step
{ const _idle = idleHint; idleHint = (ms, fn) => _idle(ms, (...a) => { const r = fn(...a); if (r !== false) REC.ev('hint', { how: 'idle' }); return r; }); }
