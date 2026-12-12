function square3(onKid) {
  setTitle(P3.title, P3.sub); NAV.back = null; const O = W3.outdoor;
  const hots = Object.entries(P3.kids).map(([id, k]) => ({ id: 'kid-' + id, label: k.name, p3: () => O.kidAt(id), r: .085, ay: 1.8, on: b => onKid?.(id, b) }));
  const S = scene({ id: 'square3', place: 'square3', hots, enter: () => O.showKids(true), leave: () => O.showKids(false) });
  return S;
}
//==SPLIT==
function bench() {
  const B = P3.bench, B3 = W3.rooms.bench; setTitle(P3.title, P3.sub);
  const S = scene({ id: 'bench', place: 'bench', thorTop: true,
    hots: [{ id: 'candle', label: B.candle, p3: () => B3.candleAt, r: .16, on: () => S.s.sel ? putOn(S.s.sel) : S.s.on && liftOff() },
      { id: 'path', measure: true, quiet: true, lab: false, label: B.path, p3: () => B3.pathAt, r: .5, ax: 1.4, tip: false, on: () => {} }],
    lux: (S, x, y) => { const h = W3.pick(x, y, stage); return h ? B3.luxAt(h.point) : .4; },
    onTool: (k, p, S, e, h) => { if (k !== 'meter') return false; const q = W3.pick(p.x, p.y, stage)?.point, onPath = h?.id === 'path' || (!!q && q.distanceTo(B3.pathAt) < 1.1); const lux = onPath ? B3.luxAt(B3.pathAt) : .4;
      measure(`${B.path}: ${S.s.on ? CV[S.s.on].label : B.bare}`, lux, S.s.on ? 'cover-' + S.s.on : null); if (onPath && S.s.on) S.s.read[S.s.on] = 1; S.s.check?.(); return true; },
    enter: S => { S.s = { on: null, sel: null, read: {} }; B3.put(null); } });
  // the shells, as pictures you drag onto the candle (the 3D shell then goes over the real candle)
  const shelf = document.createElement('div'); shelf.className = 'tbxRow'; Object.assign(shelf.style, { position: 'absolute', zIndex: 18, top: 'calc(var(--hud) + 12px)', right: '16px' });
  shelf.innerHTML = CIDS.map(id => `<button class="tool" data-c="${id}" title="${esc(CV[id].label)}" style="width:96px;height:96px;touch-action:none"><img src="${A('lantern-' + id)}" alt="" style="object-fit:cover;border-radius:10px"><small>${esc(CV[id].label)}</small></button>`).join('');
  app.append(shelf); const leave = S.leave; S.leave = () => { shelf.remove(); leave(); };
  const nearCandle = ev => { const q = W3.project(B3.candleAt, stage), p = pt(ev); return Math.hypot(p.x - q.x, (p.y - q.y) * .56) < 14; };
  $$('.tool', shelf).forEach(b => { const id = b.dataset.c;
    b.onclick = async () => { if (b.dataset.dragged) { delete b.dataset.dragged; return; } if (!(await ready(id, b))) return; S.s.sel = id; $$('.tool', shelf).forEach(x => x.classList.toggle('on', x === b)); thor(B.do); };
    b.onpointerdown = e => { if (!st.guesses['cover-' + id]) return; const gh = b.cloneNode(true); let moved = false; Object.assign(gh.style, { position: 'fixed', zIndex: 50, pointerEvents: 'none', margin: 0 });
      const mv = ev => { if (!moved && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) > 8) { moved = true; document.body.append(gh); } gh.style.left = ev.clientX - 48 + 'px'; gh.style.top = ev.clientY - 48 + 'px'; };
      const up = ev => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); gh.remove(); if (!moved) return; b.dataset.dragged = 1; if (nearCandle(ev)) putOn(id); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); }; });
  async function ready(id, b) { const key = 'cover-' + id; if (st.done[key]) return true; found(key); trayMark(ITEMS[key]);
    if (st.guesses[key]) return true; const g = await guessWith({ ...ITEMS[key], story: '', guess: { q: P3.guess.q, options: P3.guess.options, match: P3.match[id] } }, b); return g != null; }
  function putOn(id) { if (!st.guesses['cover-' + id]) return; S.s.on = id; S.s.sel = null; $$('.tool', shelf).forEach(x => x.classList.toggle('on', x.dataset.c === id)); B3.put(id);
    const sh = B3.shells[id]; if (!RM) gsap.fromTo(sh.position, { y: sh.position.y + .25 }, { y: sh.position.y, duration: .7, ease: 'bounce.out' }); thor(B.measureHint); chipTell(B.measureHint); S.s.check?.(); }
  function liftOff() { S.s.on = null; B3.put(null); $$('.tool', shelf).forEach(x => x.classList.remove('on')); }
  S.liftOff = liftOff; return S;
}
//==SPLIT==
beat('p3.end', 'p3', async () => { const S = square3(); trayShow(null); await S.arrived; await stampIt(P3.stamp.name, P3.stamp.sub); closeJournal(); st.partsDone.p3 = 1; save();
  await line(P3.exit[0], U.next, 'think'); thor(P3.exit[1], { pose: 'point' });
  // look up: from the dark square to the sunlit tops of the north wall
  W3.cam.ylim = null; if (!RM) await gsap.to(W3.cam, { pitch: .62, fov: 34, duration: 2.6, ease: 'power2.inOut' }).then(); await thor(P3.exit[1], { btns: [P3.exitBtn], pose: 'cheer' }); thorHide(); });
