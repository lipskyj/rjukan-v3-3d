# Jonatan 2026-11-17: no squares around things; always clear what to do; tools clear.
import io
def edit(p, pairs):
    s = io.open(p, encoding='utf8').read()
    for a, b in pairs:
        assert a in s, (p, a[:70])
        s = s.replace(a, b, 1)
    io.open(p, 'w', encoding='utf8').write(s)

F = 'C:/Dev/rjukan-v3-3d/flow/'
edit(F + 'core.js', [
 # per frame: still-to-do things breathe brighter; with a tool in hand, the places to use it get a target ring; hovering lights the thing itself in 3D
 ("const wp = rad * 2 * (h.ax || 1) / r.width * 100,",
  "const todo = h.todo === true || (!!h.item && [].concat(h.item).some(id => !st.done[id])), tgt = !!held && (h.tool === held || (held === 'meter' && h.measure && !h.noTarget));\n      b.classList.toggle('todo', todo && !held); b.classList.toggle('target', tgt);\n      const wp = rad * 2 * (h.ax || 1) / r.width * 100,"),
 ("    if (is3d && h.p3) { b.classList.add('ring'); if (h.lab !== false) b.classList.add('lab'); b._h = h; }",
  "    if (is3d && h.p3) { b.classList.add('ring'); if (h.lab !== false) b.classList.add('lab'); b._h = h;\n      b.addEventListener('pointerenter', () => W3.hover(typeof h.p3 === 'function' ? h.p3() : h.p3, h.r || .3)); b.addEventListener('pointerleave', () => W3.hover(null)); }"),
 # the tool that is needed now: the toolbox and the tool glow with an arrow until it is taken
 ("function openToolbox() { tbx.hidden = false; tbxRender(); $('#tbxRow').hidden = false; }",
  "function openToolbox() { tbx.hidden = false; tbxRender(); $('#tbxRow').hidden = false; }\nlet needK = null;\nfunction wantTool(k) { needK = k; tbx.hidden = false; tbxRender(); }"),
 ("$('#tbxRow'); row.innerHTML = Object.entries(TOOLS).map(([k, t]) => st.tools[k] ? `<button class=\"tool${held === k ? ' on' : ''}\"",
  "$('#tbxRow'); $('#tbxBtn').classList.toggle('need', !!needK && held !== needK && $('#tbxRow').hidden); row.innerHTML = Object.entries(TOOLS).map(([k, t]) => st.tools[k] ? `<button class=\"tool${held === k ? ' on' : ''}${needK === k && held !== k ? ' need' : ''}\""),
 # the tool in hand also rides on the cursor, with its name
 ("function draw(k) { held = k; const t = TOOLS[k];",
  "const curTool = document.createElement('div'); curTool.className = 'curTool'; curTool.hidden = true; document.body.append(curTool);\naddEventListener('pointermove', e => { if (!curTool.hidden) { curTool.style.left = e.clientX + 'px'; curTool.style.top = e.clientY + 'px'; } });\nfunction draw(k) { held = k; if (needK === k) needK = null; const t = TOOLS[k]; curTool.innerHTML = `<img src=\"${A(t.icon)}\" alt=\"\"><b>${esc(t.label)}</b>`; curTool.hidden = false;"),
 ("function holster() { const k = held; held = null; lensOff();",
  "function holster() { const k = held; held = null; lensOff(); curTool.hidden = true;"),
])
edit(F + 'p1.js', [
 ("thor(tpl(P1.toolHint, { tool: TOOLS[k].label })); openToolbox();",
  "thor(tpl(P1.toolHint, { tool: TOOLS[k].label })); chipTell(tpl(P1.toolHint, { tool: TOOLS[k].label })); openToolbox(); wantTool(k);"),
 # what each thing on the square leads to, and what each thing in a room is for
 ("const hots = P1.hub.roam.map(r => ({ id: r.id, label: r.label, ...HB[r.id], on: (b, S) => hubClick(r, b, S, mode) }));",
  "const HUBITEM = { restaurant: ['candle', 'bulbs', 'cat'], street: ['car', 'sign'], house: ['moon', 'plankton'], moon: ['moon'] };\n  const hots = P1.hub.roam.map(r => ({ id: r.id, label: r.label, ...HB[r.id], item: mode === 'explore' ? HUBITEM[r.id] : null, on: (b, S) => hubClick(r, b, S, mode) }));"),
 ("({ id: 'bulb' + i, label: IT.bulbs.label, lab: i === 1, p3: p, r: .17, round: true,", "({ id: 'bulb' + i, item: 'bulbs', label: IT.bulbs.label, lab: i === 1, p3: p, r: .17, round: true,"),
 ("{ id: 'candle', measure: true, label: IT.candle.label,", "{ id: 'candle', item: 'candle', measure: true, label: IT.candle.label,"),
 ("{ id: 'gen', label: RT.gen.label,", "{ id: 'gen', item: 'bulbs', label: RT.gen.label,"),
 ("[{ id: 'torch', label: RT.torch.label, p3: R3.torchAt,", "[{ id: 'torch', todo: true, label: RT.torch.label, p3: R3.torchAt,"),
 ("{ id: 'corner', label: RT.corner.label, p3: R3.cornerAt,", "{ id: 'corner', item: 'cat', label: RT.corner.label, p3: R3.cornerAt,"),
 ("[{ id: 'cat', quiet: true, tip: false,", "[{ id: 'cat', tool: 'torch', quiet: true, tip: false,"),
 ("{ id: 'car', label: P1.street.car, p3: O.carHit,", "{ id: 'car', item: ['car', 'sign'], label: P1.street.car, p3: O.carHit,"),
 ("{ id: 'sign', measure: true, label: P1.street.sign,", "{ id: 'sign', item: 'sign', measure: true, label: P1.street.sign,"),
 ("{ id: 'moon', label: IT.moon.label, p3: () => R3.moonAt,", "{ id: 'moon', item: 'moon', tool: 'binoc', label: IT.moon.label, p3: () => R3.moonAt,"),
 ("{ id: 'patch', measure: true, tip: false, label: IT.moon.label,", "{ id: 'patch', item: 'moon', measure: true, tip: false, label: IT.moon.label,"),
 ("[{ id: 'binoc', label: RO.binoc.label,", "[{ id: 'binoc', todo: true, label: RO.binoc.label,"),
 ("[{ id: 'micro', label: RO.micro.label,", "[{ id: 'micro', todo: true, label: RO.micro.label,"),
 ("{ id: 'jar', label: IT.plankton.label,", "{ id: 'jar', item: 'plankton', tool: 'micro', label: IT.plankton.label,"),
])
edit(F + 'p2.js', [
 ("...PIDS.map(id => ({ id: 'p-' + id, measure: true, label: PP[id].label,", "...PIDS.map(id => ({ id: 'p-' + id, item: 'pipe-' + id, tool: 'torch', measure: true, noTarget: true, label: PP[id].label,"),
])
print('clarity ok')
