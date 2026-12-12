# Learning alignment, part B: Nitzan's own words from the flow doc (155zxsm3…), extracted word for word on 2026-11-17.
import io, json
F = 'C:/Dev/rjukan-v3-3d/flow/'
def J(name):
    return json.load(io.open(F + 'content/' + name, encoding='utf8'))
def W(name, d):
    io.open(F + 'content/' + name, 'w', encoding='utf8').write(json.dumps(d, ensure_ascii=False, indent=1))
def edit(p, pairs):
    s = io.open(p, encoding='utf8').read()
    for a, b in pairs:
        assert a in s, (p, a[:80])
        s = s.replace(a, b, 1)
    io.open(p, 'w', encoding='utf8').write(s)

# ---------------- content ----------------
core = J('core.json')
core['ui']['cornerQ'] = 'איך נאיר את העיירה רָיּוּקָן?'  # V3: the yellow corner title, everywhere
for s in core['map']['stops']:
    if s['title'].startswith('מי מאיר'): s['title'] = s['title'].replace('מי מאיר', 'מה מאיר', 1)  # V3: "מה מאיר, לא מי מאיר"
W('core.json', core)
p1 = J('p1.json')
p1['p1']['title'] = p1['p1']['title'].replace('מי מאיר', 'מה מאיר', 1)
p1['p1']['intro'][0]['t'] = p1['p1']['intro'][0]['t'].replace('הֵיי! הפתעתי אתכם?', 'היי! הפתעה!')  # V3: no niqqud on היי; "הפתעה!"
L = p1['p1']['lux']
for m in L['marks']:
    if m['lux'] >= 100000: m['lux'] = 50000; m['t'] = 'שמש בצהריים · עשרות אלפי לוקס'
for r in L['real']:
    if r['lux'] >= 100000: r['lux'] = 50000
IT = p1['p1']['items']
IT['candle']['beforeAfter'] = 'מכבים את כל שאר האורות במסעדה, ומודדים ליד הנר לפני ואחרי'
IT['sign']['beforeAfter'] = 'מודדים ליד השלט, מכבים את פנסי המכונית ומודדים שוב'
IT['moon']['beforeAfter'] = 'סוגרים חלקית את הווילון ומודדים על הרצפה, ואז מסתכלים על הירח במשקפת'
IT['plankton']['control'] = {'action': 'מנערים בעדינות את הצנצנת בחושך, ומשווים לצנצנת שלא נוגעים בה', 'result': 'הצנצנת השקטה נשארת חשוכה.'}
p1['p1']['beforeAfterT'] = ['לפני', 'אחרי', 'לוקס']
W('p1.json', p1)
p3 = J('p3.json')
for k, why in {'clear': 'למה? רוב האור עובר דרך הקרח הצלול.', 'cloudy': 'למה? רק חלק מהאור עובר דרך הקרח העכור.', 'stone': 'למה? האור לא עובר דרך האבן.'}.items():
    p3['p3']['covers'][k]['why'] = why
p3['p3']['lookT'] = 'תיאור מה רואים דרך המעטפת'
W('p3.json', p3)
p4 = J('p4.json')
p4['p4']['mirror'] = {
    'guess': {'q': 'מה יקרה לאור הנר כשנציב לידו מראה?', 'options': ['האור יעבור דרכה', 'האור ייעצר בה ויחשיך', 'האור יחזור ממנה'], 'match': [2]},
    'concl': {'title': 'החזרת אור', 'text': ['הגילוי: המראה לא מעבירה את אור הנר, היא מחזירה אותו. הזווית של המראה קובעת לאן הוא יגיע, ואחרי המראה האור ממשיך בקו ישר.',
                                           'מדידה: מד האור מראה אור במקום שאליו המראה שולחת את הכתם, גם כשהמקום הזה לא מול הנר.'],
              'journal': ['מראה מחזירה את האור, והזווית שלה קובעת לאן.', '**החזרת אור**']}}
W('p4.json', p4)
end = J('end.json')
q7 = end['end']['quiz'][6]
if q7['options'][3] == q7['options'][0]: q7['options'][3] = '14:00'  # the doc's typo (11:00 twice); flagged to Nitzan
W('end.json', end)
# Thor's name with niqqud everywhere (V3)
for name in ['core.json', 'p1.json', 'p2.json', 'p3.json', 'p4.json', 'end.json']:
    s = io.open(F + 'content/' + name, encoding='utf8').read().replace("ת'ור", "ת'וֹר")
    io.open(F + 'content/' + name, 'w', encoding='utf8').write(s)

# ---------------- code ----------------
edit(F + 'core.js', [
 ("function setTitle(part, sub) { $('#ptitle').innerHTML = `<small>${esc(sub || '')}</small>${esc(part || '')}`; }",
  "function setTitle(part, sub) { $('#ptitle').innerHTML = `<small>${esc(U.cornerQ || sub || '')}</small>${esc(sub ? sub + ' · ' : '')}${esc(part || '')}`; } // V3: the yellow corner line is the leading question"),
])
BA = "const baTxt = (a, b) => ` (${P1.beforeAfterT[0]}: ${fmtLux(a)} ${P1.beforeAfterT[2]} · ${P1.beforeAfterT[1]}: ${fmtLux(b)} ${P1.beforeAfterT[2]})`; // the two readings, as the doc asks\n"
edit(F + 'p1.js', [
 # the candle: a reading by the candle with the lights on, and one in the dark
 ("      if (nC && lit(S.s) === 0 && S.s.candle) S.s.measured.candleDark = true; S.s.check?.(); return true; },",
  "      if (nC && lit(S.s) === 0 && S.s.candle) S.s.measured.candleDark = lux; if (nC && lit(S.s) > 0 && S.s.candle) S.s.measured.candleLit = lux; S.s.check?.(); return true; },"),
 ("      if (!S.s.measured.candleDark) { if (!S.s.saidC) { S.s.saidC = 1; candleHint?.cancel(); needTool('meter', IT.candle.measureHint) && thor(IT.candle.measureHint); } return; }\n      S.s.busyC = 1; candleHint?.cancel(); closePops(); await closeItem('candle', IT.candle.result, S.hot('candle')); thorHide(); }",
  "      if (!S.s.measured.candleDark || !S.s.measured.candleLit) { if (!S.s.saidC) { S.s.saidC = 1; candleHint?.cancel(); const t = S.s.measured.candleLit ? IT.candle.measureHint : IT.candle.beforeAfter; chipTell(t); needTool('meter', t) && thor(t); } return; }\n      S.s.busyC = 1; candleHint?.cancel(); closePops(); await closeItem('candle', IT.candle.result + baTxt(S.s.measured.candleLit, S.s.measured.candleDark), S.hot('candle')); thorHide(); }"),
 ("chipTell(IT.candle.hint); candleHint = idleHint(", "chipTell(IT.candle.beforeAfter); candleHint = idleHint("),
 # the sign: a reading with the headlights on, and one with them off
 ("measure(atSign ? SI.where + (S.s.lights ? '' : ' (פנסים כבויים)') : 'ברחוב', lux, atSign ? 'sign' : null); if (atSign && !S.s.lights) S.s.readDark = true; check(); return true; },",
  "measure(atSign ? SI.where + (S.s.lights ? '' : ' (פנסים כבויים)') : 'ברחוב', lux, atSign ? 'sign' : null); if (atSign && !S.s.lights) S.s.readDark = lux; if (atSign && S.s.lights) S.s.readLit = lux; check(); return true; },"),
 ("    if (!S.s.readDark) { if (!S.s.said) { S.s.said = 1; needTool('meter', SI.measureHint) && thor(SI.measureHint); } return; }\n    busy = true; closePops(); result(ITEMS.car, SI.carResult, true); st.concl.car = SI.carWhy; jWrite('concl', 'car'); finish('car');\n    await closeItem('sign', SI.result, S.hot('sign')); thorHide(); }",
  "    if (!S.s.readDark || !S.s.readLit) { if (!S.s.said) { S.s.said = 1; const t = S.s.readLit ? SI.measureHint : SI.beforeAfter; chipTell(t); needTool('meter', t) && thor(t); } return; }\n    busy = true; closePops(); result(ITEMS.car, SI.carResult, true); st.concl.car = SI.carWhy; jWrite('concl', 'car'); finish('car');\n    await closeItem('sign', SI.result + baTxt(S.s.readLit, S.s.readDark), S.hot('sign')); thorHide(); }"),
 ("if (st.guesses.sign) { chipTell(SI.hint);", "if (st.guesses.sign) { chipTell(SI.beforeAfter);"),
 # the moon: a reading on the patch with the curtain open, and one with it closed
 ("if (onP && S.s.cur > .8) S.s.readClosed = true; check(); return true; }",
  "if (onP && S.s.cur > .8) S.s.readClosed = lux; if (onP && S.s.cur < .3) S.s.readOpen = lux; check(); return true; }"),
 ("      if (S.s.cur > .8 && !S.s.readClosed && !S.s.saidM) {", "      if (S.s.cur > .8 && !S.s.readOpen && !S.s.saidO) { S.s.saidO = 1; chipTell(MO.beforeAfter); thor(MO.beforeAfter); }\n      else if (S.s.cur > .8 && !S.s.readClosed && !S.s.saidM) {"),
 ("      else if (S.s.readClosed && S.s.looked) { busy = true; closePops(); await closeItem('moon', MO.result, S.hot('moon')); thorHide(); busy = false; }",
  "      else if (S.s.readClosed && S.s.readOpen && S.s.looked) { busy = true; closePops(); await closeItem('moon', MO.result + baTxt(S.s.readOpen, S.s.readClosed), S.hot('moon')); thorHide(); busy = false; }"),
 ("if (st.guesses.moon) { chipTell(MO.hint);", "if (st.guesses.moon) { chipTell(MO.beforeAfter);"),
 # plankton: a second jar nobody touches, to compare with
 ("      { id: 'curtain', label: RO.curtain,", "      { id: 'jar2', lab: false, label: IT.plankton.label, p3: () => R3.jar2At, r: .12, show: () => !!S.s.shaken, on: b => { if (!S.s.shaken) return; pop(`<p>${esc(PL.control.result)}</p>`, { at: b }); S.s.compared = true; check(); } },\n      { id: 'curtain', label: RO.curtain,"),
 ("if (S.s.glow > .6 && !S.s.shaken) { S.s.shaken = true; pHint?.cancel();", "if (S.s.glow > .6 && !S.s.shaken) { S.s.shaken = true; pHint?.cancel(); chipTell(PL.control.action);"),
 ("    if (st.guesses.plankton && !st.done.plankton && !busy && S.s.shaken && S.s.microed) {", "    if (st.guesses.plankton && !st.done.plankton && !busy && S.s.shaken && S.s.microed && !S.s.compared && !S.s.saidCtl) { S.s.saidCtl = 1; chipTell(PL.control.action); thor(PL.control.action); }\n    if (st.guesses.plankton && !st.done.plankton && !busy && S.s.shaken && S.s.microed && S.s.compared) {"),
])
s = io.open(F + 'p1.js', encoding='utf8').read()
s = s.replace("const near = (p, x, y, r) =>", BA + "const near = (p, x, y, r) =>", 1)
io.open(F + 'p1.js', 'w', encoding='utf8').write(s)
# part 3: describe what we see through the shell, then the discovery with the doc's "why"
edit(F + 'p3.js', [
 ("    await wait(500); thor(P3.bench.lookHint); await wait(RM ? 100 : 1800);",
  "    await wait(500); thor(P3.bench.lookHint); await wait(RM ? 100 : 1200);\n    { const lp = pop(`<span class=\"tag\">${esc(P3.lookT)}</span>${optsHtml(P3.guess.options)}`, { wide: true, noX: true, pos: [130, 200] }); const li = await new Promise(r => $$('.opt', lp).forEach(b => b.onclick = () => r(+b.dataset.i))); lp.close(); (st.flags.look ||= {})[id] = P3.guess.options[li]; save(); }"),
 ("<p>${esc(c.seen)}</p><p>${md(c.disc)}</p>", "<p>${esc(c.seen)}</p><p>${md(c.disc)}</p><p><b>${esc(c.why)}</b></p>"),
])
# part 4: the mirror guess before building, its result when the square first lights, and the concept "החזרת אור"
edit(F + 'p4.js', [
 ("  const S = valley4(); S.s.placed = true; kit(S); S.update(); thor(K4.do);",
  "  const S = valley4(); S.s.placed = true; kit(S); S.update();\n  const itM = ITEMS['p4-mirror'] = { id: 'p4-mirror', label: P4.mirror.concl.title, icon: 'mirror' };\n  if (!st.guesses[itM.id]) await guessWith({ ...itM, story: '', guess: P4.mirror.guess }, null);\n  thor(K4.do);"),
 ("    if (phase === 'lit' && S.w.squareHits) { phase = 'time'; say('lit');",
  "    if (phase === 'lit' && S.w.squareHits) { phase = 'time'; say('lit'); { const itM = ITEMS['p4-mirror']; if (itM && st.guesses[itM.id] && !st.results[itM.id]) result(itM, P4.mirror.concl.text[0], P4.mirror.guess.match.includes(st.guesses[itM.id].i)); }"),
 ("beat('p4.table', 'p4', async () => {",
  "beat('p4.mirror', 'p4', async () => { valley4().update(); await conceptCard(P4.mirror.concl, 'p4mirror'); });\nbeat('p4.table', 'p4', async () => {"),
 ("h = st.flags.motor ? 4 : 1;", "h = st.flags.motor ? 2 : 1; /* the clock runs 12:00-14:00: with the motor the whole range */"),
])
print('learn B ok')
