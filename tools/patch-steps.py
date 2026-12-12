# Fresh tester A (simulated, 2026-11-17): "I could not tell if the measurement counted", "the hint never changed after I did it".
# A before/after panel fills in with each reading; the task line moves to the next step (Nitzan's own lines) after each action.
import io
def edit(p, pairs):
    s = io.open(p, encoding='utf8').read()
    for a, b in pairs:
        assert a in s, (p, a[:90])
        s = s.replace(a, b, 1)
    io.open(p, 'w', encoding='utf8').write(s)
F = 'C:/Dev/rjukan-v3-3d/flow/'
edit(F + 'core.js', [
 ("function taskChip(base) {",
  "// the two readings of an experiment, filling in as they are taken (labels from the doc: לפני / אחרי)\nconst readBox = document.createElement('div'); readBox.className = 'readBox'; readBox.hidden = true; app.append(readBox);\nfunction readout(on, a, b) { if (!on) { readBox.hidden = true; return; } const T = C.p1.beforeAfterT, v = x => x == null ? '—' : fmtLux(x) + ' ' + T[2];\n  readBox.innerHTML = `<span class=\"${a == null ? '' : 'ok'}\"><small>${esc(T[0])}</small><b>${v(a)}</b></span><span class=\"${b == null ? '' : 'ok'}\"><small>${esc(T[1])}</small><b>${v(b)}</b></span>`; readBox.hidden = false; if (!RM) gsap.fromTo(readBox, { scale: 1.08 }, { scale: 1, duration: .4 }); }\nfunction taskChip(base) {"),
])
edit(F + 'run.js', [("NAV.back = null; taskChip(''); closePops();", "NAV.back = null; taskChip(''); readout(false); closePops();")])
edit(F + 'p1.js', [
 # the restaurant: show the step the candle experiment is at, after every action
 ("  S.s.check = async () => {\n    // the candle: all bulbs off",
  "  const candleStep = () => { if (!st.guesses.candle || st.done.candle) { readout(false); return; } const m = S.s.measured; readout(true, m.candleLit, m.candleDark);\n    chipTell(m.candleLit == null ? IT.candle.beforeAfter : lit(S.s) > 0 ? IT.candle.hint : m.candleDark == null ? IT.candle.measureHint : ''); };\n  S.s.check = async () => { candleStep();\n    // the candle: all bulbs off"),
 ("    enter: S => { S.s = s0; R3.s = s0; R3.dimNook = false; R3.setLights(); } });",
  "    enter: S => { S.s = s0; R3.s = s0; R3.dimNook = false; R3.setLights(); }, leave: () => readout(false) });"),
 # the street: the sign's two readings
 ("  async function check() { if (busy || st.done.sign || !st.guesses.sign || S.s.lights) return;",
  "  const signStep = () => { if (!st.guesses.sign || st.done.sign) { readout(false); return; } readout(true, S.s.readLit, S.s.readDark); chipTell(S.s.readLit == null ? SI.beforeAfter : S.s.lights ? SI.hint : S.s.readDark == null ? SI.measureHint : ''); };\n  async function check() { signStep(); if (busy || st.done.sign || !st.guesses.sign || S.s.lights) return;"),
 ("    enter: S => { S.s.lights = 1; O.setLights(true); } });", "    enter: S => { S.s.lights = 1; O.setLights(true); }, leave: () => readout(false) });"),
 ("if (st.guesses.sign) { chipTell(SI.beforeAfter); hint = idleHint(", "if (st.guesses.sign) { check(); hint = idleHint("),
 # the room: the moon patch's two readings, then the binoculars
 ("  async function check() {\n    if (st.guesses.moon && !st.done.moon && !busy) {",
  "  const moonStep = () => { if (!st.guesses.moon || st.done.moon) { readout(false); return; } readout(true, S.s.readOpen, S.s.readClosed);\n    chipTell(S.s.readOpen == null ? MO.beforeAfter : S.s.cur < .8 ? MO.hint : S.s.readClosed == null ? IT.candle.measureHint.replace('ליד הנר', 'על הרצפה') : !S.s.looked ? MO.binocUse : ''); };\n  async function check() { moonStep();\n    if (st.guesses.moon && !st.done.moon && !busy) {"),
 ("if (st.guesses.moon) { chipTell(MO.beforeAfter); mHint = idleHint(", "if (st.guesses.moon) { check(); mHint = idleHint("),
 ("    enter: S => { S.s = { cur: 0, glow: 0 }; R3.s = S.s;", "    leave: () => readout(false),\n    enter: S => { S.s = { cur: 0, glow: 0 }; R3.s = S.s;"),
])
print('steps ok')
