// ---------- v3's square + the open world outside it, as ONE game (2026-12-10; docs/square-world-build_2026-12-10.md, loop 2) ----------
// Jonatan: "original square was ok, but 360 - and when going out of the square you use the old GTA -- use the map always", then, after
// playable 1: "transition from v3 square to GTA not good... fix and merge into one game experience".
// This page is the shell: its top bar, task line and map stay on screen all the time. The open world (rjukan-light ?open=1&v3=1&sq=1) is a
// second view, loaded behind the square while the game starts and standing still until she walks out by the east road. Both views share
// one scale and one origin (1 unit = 10 m, the square at 0,0). The hand-over:
//   out: she crosses the line on the road → the world wakes at her very spot, facing and keys, its camera standing on the square's own
//        camera point → the two pictures cross-fade (.4 s, she keeps walking in both) → the world's camera glides behind her.
//   in:  she walks back onto the square's ground → the world's camera glides to the square's camera point → cross-fade → the square
//        carries on from her spot. No reload, no loading screen, no jump.
// The world's side is src/open/sqframe.js; the two pages are one origin and call each other directly.
const SW = { fr: null, ready: false, out: false, phase: 'sq', then: null, map: null, el: null, base: null, blips: [], n: 0, t: 0, log: [] };
const SW_URL = new URLSearchParams(location.search).get('world') || '../world/';
const SW_ZONE = 18.4, SW_INLINE = 17.4, SW_FADE = 400; // metres: east of the first she is out; west of the second (on the square's ground) she is back in; ms
// round 11 (2026-12-12, the seam at the street mouth): the way back by direction. In the valley's view, while she is in the street (z between z0 and z1) west of x metres and its camera looks west
// (within look degrees of west) and she walks or faces west, the square takes her back, though she is still east of SW_INLINE: from the street's mouth the valley's picture is smeared (the scan was never
// captured from there), the square's own picture is clean. guard: ms after the pictures changed over before the other line may fire (the two lines cannot ping-pong); the square puts her inside its ground (inside()).
const SW_BACK = { on: true, x: 34, z0: 11.5, z1: 19.5, look: 80, guard: 1500, land: 16.5 }; // land: where the square puts her (metres), a little inside its ground, not out at the way-out line
try { SW.map = JSON.parse(localStorage.getItem('rjukan-sw-map') || 'null'); } catch {}
const swW = () => { try { return SW.fr?.contentWindow?.RJ?.open?.sq || null; } catch { return null; } };   // the world's side
const SWK = new Set();   // the walking keys held now, whichever view has the keyboard

// ---- the world behind the square ----
function swFrame() {
  if (SW.fr) return SW.fr; const fr = document.createElement('iframe'); fr.id = 'swFrame'; fr.className = 'pre'; fr.title = 'world'; fr.tabIndex = -1; fr.setAttribute('allow', 'autoplay; fullscreen');
  fr.src = SW_URL + '?open=1&intro=0&v3=1&sq=1'; ($('#gl') || document.body.firstChild).after(fr); SW.fr = fr; SW.t0 = performance.now(); return fr; // right over the square's canvas, under everything else of this page
}
if (SWON) { const iv = setInterval(() => { if (document.body.classList.contains('ready3d')) { clearInterval(iv); setTimeout(swFrame, 300); } }, 300); } // loaded while the game opens, not while she walks
function swOut(go) {
  if (SW.phase !== 'sq' || !WALK.on || !SW.ready || !swW()) return; SW.phase = 'outFade'; SW.out = true; SW.byDir = false; closePops(); thorHide(); tapMarkClear(); save(); walkLine(WALK.target); // round 6 (B): out in the valley the task line still names the door
  const P = WKR.P; SW.n++; SW.log.push({ out: Math.round(performance.now()), at: [P.x, P.z].map(v => +(v * 10).toFixed(1)) }); REC.ev('swOut', { go: go || '' });
  swW().enter({ x: P.x, z: P.z, heading: P.heading, yaw: WALK.keyYaw ?? W3.cam.yaw, keys: [...SWK], go: go || '', story: { finds: ['candle', 'bulbs', 'cat', 'car', 'sign', 'moon', 'plankton'].filter(i => st.done[i]).length, p1: !!st.partsDone.p1, p2: !!st.partsDone.p2, p3: !!st.partsDone.p3, p4: !!st.partsDone.p4 } }); // round 7: her progress sets the valley's clock window. she goes on walking here until the pictures have changed over
}
// the world has drawn her: cross-fade, then the square stands still under it and the world's camera goes behind her
window.__swShown = () => { if (SW.phase !== 'outFade') return; SW.fr.classList.remove('pre'); document.body.classList.add('sw-out'); const l = SW.log.at(-1); l.shown = Math.round(performance.now()) - l.out;
  setTimeout(() => { if (SW.phase !== 'outFade') return; SW.phase = 'out'; SW.tOut = performance.now(); WALK.out = true; WALK.keys.clear(); walkCancel(); W3.world.renderer.setAnimationLoop(null); swW()?.glide(); l.outDone = Math.round(performance.now()) - l.out; }, SW_FADE + 30); };
const swWest = (yaw, heading) => { const d = Math.atan2(Math.sin(yaw + Math.PI / 2), Math.cos(yaw + Math.PI / 2)); return Math.abs(d) < SW_BACK.look * Math.PI / 180 && Math.sin(heading) < 0; }; // the camera looks within `look` of west and she faces west
window.__swInside = (x, z, yaw, heading) => SW.phase === 'out' && ((x < um(SW_INLINE) && inPoly(x, z)) ? 1 :   // 1: she is on the square's ground (the world's camera glides to the square's camera point first); 2: back by direction from the street (no glide: a dissolve, see sqframe.js)
  (SW_BACK.on && yaw != null && heading != null && x >= um(SW_INLINE) && x < um(SW_BACK.x) && z > um(SW_BACK.z0) && z < um(SW_BACK.z1) && performance.now() - (SW.tOut || 0) > SW_BACK.guard && swWest(yaw, heading)) ? 2 : 0);
// round 7 (2026-12-11): the valley answers her. The world's side (rjukan-light src/open/sqframe.js life) asks these three.
window.__swMeter = () => held === 'meter'; // is the meter in her hand? then a tap on the valley's ground is a reading
window.__swHeld = () => held; // round 8: what is in her hand now (the valley mirrors v3's torch: its tool follows)
window.__swRead = lux => { hudLux(lux); REC.ev('valleyRead', { lux }); }; // the valley's reading goes to the meter's readout (no journal line)
window.__swLook = id => { const r = P1.hub.roam.find(x => x.id === id); if (!r) return; // the moon and the gold peaks: the same small card the square shows (flow/p1.js hubClick), part 1's own words
  pop(`<h3>${esc(r.label)}</h3><p>${esc(r.text)}</p>` + (id === 'moon' && !st.done.moon ? `<p class="hint">${esc(IT.moon.binocHint)}</p>` : '')); };
window.__swPose = (x, z) => { const c = W3.cam; return SW.phase === 'outFade' || SW.phase === 'inFade' ? { pos: [c.pos.x, c.pos.y, c.pos.z], yaw: c.yaw, pitch: c.pitch, fov: c.fov } : camPose(x, z); }; // while both draw: the square's camera as it is
// back: the world's camera stands on the square's camera point; the square takes her over at her spot, and the pictures cross-fade
window.__swIn = d => { if (SW.phase !== 'out') return; SW.phase = 'inFade'; SW.byDir = d.x > um(SW_INLINE); const Wk = walker(), [x, z] = inside(SW.byDir ? Math.min(d.x, um(SW_BACK.land)) : d.x, d.z), c = W3.cam, p = camPose(x, z), l = SW.log.at(-1), t0 = performance.now();
  Wk.place(x, z, d.heading); WALK.door = 'out'; c.yaw = p.yaw; c.pitch = p.pitch; c.fov = p.fov; lastYaw = lastFov = null; WALK.pause = 0;
  WALK.keys.clear(); for (const k of SWK) WALK.keys.add(k); WALK.keyYaw = WALK.keys.size ? d.yaw : null; WALK.out = false; // the same keys go on the same way
  W3.world.renderer.setAnimationLoop(() => W3.world.frame());
  requestAnimationFrame(() => requestAnimationFrame(() => { SW.fr.classList.add('pre'); document.body.classList.remove('sw-out');
    setTimeout(() => { swW()?.sleep(); SW.phase = 'sq'; SW.tIn = performance.now(); SW.out = false; window.focus(); if (l) { l.back = Math.round(performance.now()); l.inMs = Math.round(performance.now() - t0 + (d.glideMs || 0)); l.backAt = [Wk.P.x, Wk.P.z].map(v => +(v * 10).toFixed(1)); } REC.ev('swIn');
      const t = SW.then; SW.then = null; if (t && !walkBusy()) WALK.S?.hot(t)?.click(); }, SW_FADE + 30); })); };
addEventListener('message', e => {
  if (e.origin !== location.origin || !e.data || typeof e.data !== 'object') return; const d = e.data;
  if (d.rj === 'sw-ready') { SW.ready = true; SW.readyMs = Math.round(performance.now() - (SW.t0 || 0)); SW.map = { places: d.places, order: d.order, boxes: d.boxes, bounds: d.bounds };
    try { localStorage.setItem('rjukan-sw-map', JSON.stringify(SW.map)); } catch {} WALK.S?.hot('out')?.classList.remove('swWait'); }
});
// ---- one keyboard: the walking keys reach the view she is in, wherever the keyboard's focus is ----
function swKey(down, code, fromWorld) { if (!WKEY[code]) return; if (down) SWK.add(code); else SWK.delete(code);
  if (fromWorld) { if (!down) WALK.keys.delete(code); else if (!walkBusy()) { WALK.keys.add(code); if (WALK.way) walkCancel(); } }
  else if (SW.phase !== 'sq') try { SW.fr.contentWindow.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code })); } catch {} }
window.__swKey = swKey;
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || e.target?.closest?.('input,textarea,select')) return; if (SW.phase !== 'sq' && WKEY[e.code]) e.preventDefault(); swKey(true, e.code); }, true);
addEventListener('keyup', e => swKey(false, e.code), true);
addEventListener('blur', () => { SWK.clear(); if (SW.phase !== 'sq') try { SW.fr.contentWindow.dispatchEvent(new Event('blur')); } catch {} });

// ---- the square's side: the way out, the map ----
function swHub(S) {
  const V = (x, y, z) => new W3.THREE.Vector3(x, y, z);
  S.addHot({ id: 'out', label: WK.out, p3: V(um(20.6), W3.H(um(20.6), um(15.2)) + um(1.7), um(15.2)), r: .05, on: () => doorGo('out', () => swOut()) });
  if (!SW.ready) S.hot('out')?.classList.add('swWait'); // the way out shows once the world stands ready behind the square
  swRadar(); S.arrived.then(() => swFrame());
}
W3.frame.push(dt => {
  const el = SW.el; if (!el) return; const on = WALK.on && !!WKR; if (el.hidden === on) { el.hidden = !on; document.body.classList.toggle('swMap', on); } if (!on) return;
  if (SW.phase === 'sq' && SW.ready && !WALK.way?.length && WKR.P.x > um(SW_ZONE) && !walkBusy() && (!SW.byDir || (Math.sin(WKR.P.heading) > 0 && performance.now() - SW.tIn > SW_BACK.guard))) return swOut(); // she walked out along the road (after a hand-back by direction, only heading east and not at once)
  SW.t += dt; if (SW.t > .075) { SW.t = 0; swDraw(); }
});
(function swLoop() { requestAnimationFrame(swLoop); if (SW.phase !== 'out' || !SW.el || SW.el.hidden) return; const now = performance.now(); if (now - (SW.tr || 0) > 70) { SW.tr = now; swDraw(); } })(); // the map goes on while the square stands still

// ---- the map: the open version's radar (rjukan-light src/open/radar.js), the same picture, centred on her, up = where the camera looks ----
const SW_PPU = 2;
function swBase() { // painted once from the ground itself, as the world paints it
  const B = SW.map?.bounds || { x: [-170, 150], z: [-108, 134] }, X0 = B.x[0] - 2, Z0 = B.z[0] - 2, MW = Math.ceil((B.x[1] + 2 - X0) * SW_PPU), MH = Math.ceil((B.z[1] + 2 - Z0) * SW_PPU), H = W3.H;
  const c = document.createElement('canvas'); c.width = MW; c.height = MH; const g = c.getContext('2d'), img = g.createImageData(MW, MH), d = img.data;
  for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { const x = X0 + (i + .5) / SW_PPU, z = Z0 + (j + .5) / SW_PPU, y = H(x, z), sh = (H(x + 1.5, z + 1.5) - H(x - 1.5, z - 1.5)) * .5;
    const t = Math.min(1, Math.max(0, y / 80)), l = Math.max(-1, Math.min(1, -sh / 3.2)), k = (j * MW + i) * 4; d[k] = 208 - 120 * t + 34 * l; d[k + 1] = 224 - 108 * t + 30 * l; d[k + 2] = 240 - 84 * t + 24 * l; d[k + 3] = 255; }
  g.putImageData(img, 0, 0); const px = x => (x - X0) * SW_PPU, pz = z => (z - Z0) * SW_PPU;
  g.strokeStyle = 'rgba(86,150,205,.8)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, pz(16)); g.lineTo(MW, pz(16)); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6; for (const z of [-9.5, 9.5]) { g.beginPath(); g.moveTo(px(-170), pz(z)); g.lineTo(px(120), pz(z)); g.stroke(); }
  g.fillStyle = 'rgba(255,214,128,.9)'; g.beginPath(); g.arc(px(0), pz(0), 8 * SW_PPU, 0, 7); g.fill();
  return { c, X0, Z0, w: MW / SW_PPU, h: MH / SW_PPU };
}
const SW_ICON = { // the world's own small pictures (radar.js ICON)
  home: g => { g.moveTo(-4.5, 0); g.lineTo(0, -4.5); g.lineTo(4.5, 0); g.moveTo(-3, -.5); g.lineTo(-3, 4); g.lineTo(3, 4); g.lineTo(3, -.5); g.stroke(); },
  school: g => { g.moveTo(-3, 4.5); g.lineTo(-3, -4.5); g.lineTo(3.5, -2.2); g.lineTo(-3, .2); g.stroke(); },
  ridge: g => { g.moveTo(-5, 3.5); g.lineTo(-1.5, -3.5); g.lineTo(.8, .5); g.lineTo(2.4, -1.6); g.lineTo(5, 3.5); g.stroke(); },
  vemork: g => { g.moveTo(1.2, -4.8); g.lineTo(-2.6, .6); g.lineTo(.4, .6); g.lineTo(-1.2, 4.8); g.lineTo(2.8, -1); g.lineTo(-.2, -1); g.closePath(); g.fill(); },
  mirror: g => { g.moveTo(-4, 3); g.lineTo(1, -4); g.lineTo(3.4, -2.3); g.lineTo(-1.6, 4.7); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(2.6, 1.4); g.lineTo(5, 3.6); g.stroke(); },
  cable: g => { g.moveTo(-5, 1.5); g.lineTo(5, -4); g.moveTo(0, -1.2); g.lineTo(0, .6); g.stroke(); g.fillRect(-2.6, .6, 5.2, 3.6); },
};
function swRadar() {
  if (SW.el) return SW.el; const el = document.createElement('div'); el.id = 'swRadar'; el.className = 'swRadar'; el.hidden = true;
  el.innerHTML = '<canvas></canvas>'; const tip = document.createElement('span'); tip.className = 'swTip'; tip.hidden = true; document.body.append(el, tip); SW.el = el; SW.tip = tip;
  setTimeout(() => { SW.base ||= swBase(); }, 600);
  const at = e => { const r = el.getBoundingClientRect(), u = e.clientX - (r.left + r.width / 2), v = e.clientY - (r.top + r.height / 2); let best = null, bd = 16; for (const b of SW.blips) { const d = Math.hypot(b.u - u, b.v - v); if (d < bd) { bd = d; best = b; } } return { u, v, best, r }; };
  el.addEventListener('pointermove', e => { const { best, r } = at(e); tip.hidden = !best; if (best) { tip.textContent = best.name; tip.style.left = (r.left + r.width / 2 + best.u) + 'px'; tip.style.top = (r.top + r.height / 2 + best.v - 14) + 'px'; } });
  el.addEventListener('pointerleave', () => { tip.hidden = true; });
  el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); const { u, v, best, r } = at(e); if (Math.hypot(u, v) > r.width / 2) return; const un = () => { const c = Math.cos(-SW.th), s = Math.sin(-SW.th); return [SW.P.x + (u * c - v * s) / SW.s, SW.P.z + (u * s + v * c) / SW.s]; };
    if (SW.phase === 'out') { const w = swW(); if (!w) return; if (best?.door) { SW.then = best.id === 'out' ? null : best.id; return w.goTo(um(15.6), um(14.4), .04); } /* a door of the square: back in by the road, then on to it */ if (best) return w.go(best.id); return w.goTo(...un()); }
    if (SW.phase !== 'sq' || walkBusy()) return;
    if (best?.door) return WALK.S?.hot(best.id)?.click();                       // a door of the square: she walks there and goes in
    if (best) return doorGo('out', () => swOut(best.id));                       // a place out in the valley: out by the road, and on to it
    const [tx, tz] = inside(...un()); walkTo(tx, tz); tapMarkSet(tx, tz); });
  return el;
}
function swDraw() {
  const el = SW.el, cv = el.firstChild, size = el.clientWidth; if (!size) return; const dpr = Math.min(2, devicePixelRatio || 1), px = Math.round(size * dpr); if (cv.width !== px) cv.width = cv.height = px;
  const wv = SW.phase === 'out' ? swW()?.view() : null, P = SW.P = wv || WKR.P, far = Math.min(1, Math.max(0, (Math.hypot(P.x, P.z) - 3) / 9)), range = 5 + 10 * far * far * (3 - 2 * far); // 50 m round her on the square, 150 m out in the valley
  const g = cv.getContext('2d'), R = size / 2, th = SW.th = (wv ? wv.yaw : W3.cam.yaw) - Math.PI, s = SW.s = (R - 6) / range, S = WALK.S, M = SW.map, way = wv ? wv.path : WALK.way;
  const map = (x, z) => { const dx = (x - P.x) * s, dz = (z - P.z) * s, c = Math.cos(th), n = Math.sin(th); return [dx * c - dz * n, dx * n + dz * c]; };
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, size, size); g.fillStyle = '#17365e'; g.fillRect(0, 0, size, size);
  g.save(); g.translate(R, R); g.save(); g.rotate(th); g.scale(s, s); g.translate(-P.x, -P.z);
  if (SW.base) { const b = SW.base; g.imageSmoothingEnabled = true; g.drawImage(b.c, b.X0, b.Z0, b.w, b.h); }
  if (M?.boxes) { g.fillStyle = 'rgba(23,54,94,.78)'; for (const [x, z, c, n, hw, hd] of M.boxes) { if (Math.abs(x - P.x) > range * 1.5 || Math.abs(z - P.z) > range * 1.5) continue; g.save(); g.translate(x, z); g.transform(c, -n, n, c, 0, 0); g.fillRect(-hw, -hd, hw * 2, hd * 2); g.restore(); } }
  // the square itself: the snow she can walk on, with the road east out of it (flow/walk.js POLY)
  { g.beginPath(); POLY.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z)); g.closePath(); g.fillStyle = 'rgba(255,255,255,.72)'; g.fill(); g.strokeStyle = 'rgba(23,54,94,.8)'; g.lineWidth = 1.4 / s; g.lineJoin = 'round'; g.stroke(); }
  if (way?.length) { g.strokeStyle = '#00aeef'; g.lineWidth = 2.4 / s; g.lineJoin = 'round'; g.setLineDash([5 / s, 4 / s]); g.beginPath(); g.moveTo(P.x, P.z); for (const p of way) g.lineTo(p[0], p[1]); g.stroke(); g.setLineDash([]); }
  g.restore();
  // blips: the valley's places stick to the rim (gold); the square's own doors sit where they are (gold = still to do, white = done, cyan = the way out)
  const blips = [];
  if (M?.places) for (const id of M.order) { if (id === 'square') continue; const p = M.places[id]; let [u, v] = map(p.x, p.z); const L = Math.hypot(u, v), rim = L > R - 13; if (rim) { u *= (R - 11) / L; v *= (R - 11) / L; } blips.push({ id, u, v, rim, name: p.name, r: rim ? 7.5 : 8.5, col: '#ffc94a' }); }
  if (S) for (const id of Object.keys(DOOR)) { const h = S.hot(id); if (!h || (id === 'out' && !SW.ready)) continue; /* a pin out of the camera's view is hidden on screen, but its door stays on the map */ let [u, v] = map(...DOOR[id].at.map(um)); const tgt = WALK.target === id, L = Math.hypot(u, v);
    if (L > R - 9) { if (!tgt) continue; u *= (R - 11) / L; v *= (R - 11) / L; } /* round 6 (B): the door the task line names stays on the map's rim when it is far (out in the valley) */
    blips.push({ id, u, v, door: true, tgt, name: h.querySelector('.tip')?.textContent || h.getAttribute('aria-label') || id, r: tgt ? 7.5 : 6, col: id === 'out' ? '#00aeef' : h.classList.contains('todo') ? '#ffc94a' : '#ffffff', near: WALK.near === id }); }
  for (const b of blips) { g.beginPath(); g.arc(b.u, b.v, b.r, 0, 7); g.fillStyle = b.col; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#17365e'; g.stroke();
    if (!b.door && SW_ICON[b.id]) { g.save(); g.translate(b.u, b.v); g.scale(b.r / 8.5, b.r / 8.5); g.strokeStyle = g.fillStyle = '#17365e'; g.lineWidth = 1.5; g.lineJoin = g.lineCap = 'round'; g.beginPath(); SW_ICON[b.id](g); g.restore(); }
    if (b.near) { g.beginPath(); g.arc(b.u, b.v, b.r + 3.5, 0, 7); g.strokeStyle = '#00aeef'; g.lineWidth = 2.2; g.stroke(); }
    else if (b.tgt) { const k = .5 + .5 * Math.sin(performance.now() / 260); g.beginPath(); g.arc(b.u, b.v, b.r + 3 + 2.5 * k, 0, 7); g.strokeStyle = `rgba(255,201,74,${.55 + .45 * k})`; g.lineWidth = 2.6; g.stroke(); } } // round 6 (B): the named door pulses on the map
  SW.blips = blips;
  { const a = th - Math.PI / 2, nx = Math.cos(a) * (R - 9), ny = Math.sin(a) * (R - 9); g.font = '800 14px Ploni, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.92)'; g.strokeStyle = '#17365e'; g.lineWidth = 3; const t = (WK.compass?.n || '').slice(0, 1); g.strokeText(t, nx, ny); g.fillText(t, nx, ny); }
  // Ingrid: an arrow that points the way she faces
  { const hx = Math.sin(P.heading), hz = Math.cos(P.heading), c = Math.cos(th), n = Math.sin(th), ax = hx * c - hz * n, ay = hx * n + hz * c;
    g.rotate(Math.atan2(ax, -ay)); g.beginPath(); g.moveTo(0, -8); g.lineTo(5.5, 6); g.lineTo(0, 3); g.lineTo(-5.5, 6); g.closePath(); g.fillStyle = '#00aeef'; g.fill(); g.strokeStyle = '#17365e'; g.lineWidth = 1.8; g.stroke(); } // a navy edge: she stands on white snow here
  g.restore();
}
// round 6 (B): Thor's hint out in the valley points back to the square: the tray's clue with the square's name, and its side of the compass
function swBackHint() { const v = swW()?.view(), nm = SW.map?.places?.square?.name || WK.compass?.cable || ''; if (!v) return ''; return tpl(U.tray.clue, { where: nm }) + ' · ' + dirWord(-v.x, -v.z); }
// for the tests (qa-fixes/sw/sw-probe.mjs)
window.__sw = SW; window.__swOut = swOut;
