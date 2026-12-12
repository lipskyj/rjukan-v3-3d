// ---------- round 21 (item 6, Jonatan 2026-12-09): gentle background music, made with Web Audio (no files, no download) ----------
// Four pads (Dmaj7, Bm7, Gmaj7, A6), 8 s each, a new one every 6 s (a 2 s crossfade), through a low-pass near 900 Hz; D-pentatonic bells every 2 to 5 s through a feedback delay (0.45 s, feedback 0.35).
// Master gain 0.07. It starts on the first click or key; it is never on under ?muted / window.__muted; it follows the sound button (VO.on); it drops to 0.025 while a voice clip plays;
// it is silent during films and the boom; every change fades over 0.6 s; it suspends when the page is hidden.
const MUSIC = (() => {
  const BASE = .07, DUCK = .025, FADE = .6, PADS = [[50, 54, 57, 61], [47, 54, 57, 62], [55, 59, 62, 66], [45, 52, 57, 61]], BELLS = [74, 76, 78, 81, 83, 86]; // D5 E5 F#5 A5 B5 D6
  const f = m => 440 * Math.pow(2, (m - 69) / 12); let ctx = null, master = null, pads = null, bells = null, an = null, buf = null, started = false, nextPad = 0, nextBell = 0, padI = 0, tick = 0, target = 0, hiddenT = 0;
  const api = { get started() { return started; }, get target() { return target; }, get gain() { return master ? master.gain.value : 0; }, get state() { return ctx ? ctx.state : 'none'; },
    peak() { if (!an) return 0; an.getFloatTimeDomainData(buf); let p = 0; for (const v of buf) { if (Number.isNaN(v)) return NaN; p = Math.max(p, Math.abs(v)); } return p; },
    rms() { if (!an) return 0; an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; return Math.sqrt(s / buf.length); } };
  const build = () => { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0; an = ctx.createAnalyser(); an.fftSize = 2048; buf = new Float32Array(an.fftSize); master.connect(an); master.connect(ctx.destination);
    pads = ctx.createBiquadFilter(); pads.type = 'lowpass'; pads.frequency.value = 900; pads.Q.value = .5; pads.connect(master);
    bells = ctx.createGain(); bells.gain.value = .5; bells.connect(master); const dl = ctx.createDelay(1); dl.delayTime.value = .45; const fb = ctx.createGain(); fb.gain.value = .35; const wet = ctx.createGain(); wet.gain.value = .6;
    bells.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(master); nextPad = ctx.currentTime + .1; nextBell = ctx.currentTime + 2; return true; };
  function pad(t, chord) { const env = ctx.createGain(); env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(.22, t + 2); env.gain.setValueAtTime(.22, t + 6); env.gain.linearRampToValueAtTime(0, t + 8); env.connect(pads);
    for (const m of chord) for (const [type, det, g] of [['sine', -4, .6], ['triangle', 4, .35]]) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f(m); o.detune.value = det; const og = ctx.createGain(); og.gain.value = g / chord.length * 1.6; o.connect(og).connect(env); o.start(t); o.stop(t + 8.1); } }
  function bell(t, m) { const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(); o.type = o2.type = 'sine'; o.frequency.value = f(m); o2.frequency.value = f(m) * 2.76;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + 2.6); const g2 = ctx.createGain(); g2.gain.value = .12; o.connect(g); o2.connect(g2).connect(g); g.connect(bells); o.start(t); o2.start(t); o.stop(t + 2.7); o2.stop(t + 2.7); }
  const schedule = () => { if (!ctx || ctx.state !== 'running') return; const now = ctx.currentTime;
    while (nextPad < now + 3) { pad(nextPad, PADS[padI++ % PADS.length]); nextPad += 6; }
    while (nextBell < now + 3) { bell(nextBell, BELLS[Math.floor(Math.random() * BELLS.length)]); nextBell += 2 + Math.random() * 3; } };
  const want = () => { if (!started || vMuted() || !VO.on) return 0; if (document.hidden || document.querySelector('.film') || Date.now() < (window.__boomT || 0)) return 0; return vBusy() ? DUCK : BASE; };
  const apply = () => { if (!ctx) return; const w = want(); if (w !== target) { target = w; const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(w, t + FADE); }
    if (document.hidden) { if (!hiddenT && ctx.state === 'running') hiddenT = setTimeout(() => { hiddenT = 0; if (document.hidden) ctx.suspend(); }, FADE * 1000 + 100); } else { clearTimeout(hiddenT); hiddenT = 0; if (ctx.state === 'suspended') ctx.resume(); }
    schedule(); };
  const start = () => { if (started || vMuted()) return; if (!build()) return; started = true; ctx.resume?.(); tick = setInterval(apply, 200); apply(); };
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => start(), { capture: true, once: true });
  document.addEventListener('visibilitychange', () => apply());
  window.__music = api; return api;
})();
