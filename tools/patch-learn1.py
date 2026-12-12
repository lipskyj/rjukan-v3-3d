# Learning alignment, part A (no new words): map locks unreached stops (Nitzan V3; ?demo unlocks for a tour),
# the bent pipe needs a boosted reading too, the part 4 mountain guess is checked against what worked.
import io
def edit(p, pairs):
    s = io.open(p, encoding='utf8').read()
    for a, b in pairs:
        assert a in s, (p, a[:80])
        s = s.replace(a, b, 1)
    io.open(p, 'w', encoding='utf8').write(s)
F = 'C:/Dev/rjukan-v3-3d/flow/'
edit(F + 'run.js', [
 ("    ${M.stops.map(s => { const done = !!st.partsDone[s.id] || (s.id === 'end' && st.finished), now = s.id === nowPart, first = BEATS.find(b => b.part === s.id);\n      return `<button class=\"pin${done ? ' done' : ''}${now ? ' now' : ''}${first ? '' : ' soon'}\" data-go=\"${first?.id || ''}\"",
  "    ${M.stops.map((s, i) => { const done = !!st.partsDone[s.id] || (s.id === 'end' && st.finished), now = s.id === nowPart, reach = M.stops.reduce((m, x, j) => (st.partsDone[x.id] || x.id === nowPart) ? Math.max(m, j + (st.partsDone[x.id] ? 1 : 0)) : m, 0), open = DEMO || i <= reach, first = open && BEATS.find(b => b.part === s.id);\n      return `<button class=\"pin${done ? ' done' : ''}${now ? ' now' : ''}${first ? '' : ' soon'}\" data-go=\"${first?.id || ''}\""),
 ("<span class=\"lb\">${esc(s.title)} · ${esc(now ? U.partNow : done ? U.partDone : U.jumpGo)}</span>",
  "<span class=\"lb\">${esc(s.title)}${now ? ' · ' + esc(U.partNow) : done ? ' · ' + esc(U.partDone) : first ? '' : ' · ' + esc(U.partSoon)}</span>"),
 ("<p style=\"font-size:16px\">${esc(U.mapLead)}</p>", ""),
])
s = io.open(F + 'run.js', encoding='utf8').read()
if 'const DEMO' not in s:
    s = "const DEMO = /[?&]demo\\b/.test(location.search); // a tour for guests: every stop of the map is open\n" + s
io.open(F + 'run.js', 'w', encoding='utf8').write(s)
edit(F + 'p2.js', [
 ("if (atEnd) S.s.reads[id + 'End'] = 1;", "if (atEnd) S.s.reads[id + 'End'] = 1; if (atEnd && id === 'bent' && S.s.boost > 1) S.s.reads.bentBoost = 1; if (atEnd && id === 'bent' && S.s.boost <= 1 && !S.s.saidBoost) { S.s.saidBoost = 1; thor(PP.bent.boostHint); chipTell(PP.bent.boostHint); }"),
 ("const need = S.s.reads[id + 'End'] && (id !== 'crack' || S.s.reads[id + 'Crack']);", "const need = S.s.reads[id + 'End'] && (id !== 'crack' || S.s.reads[id + 'Crack']) && (id !== 'bent' || S.s.reads.bentBoost);"),
])
edit(F + 'p4.js', [
 ("  await done; await line(P4.done, U.next, 'cheer');",
  "  await done; { const it = ITEMS['p4-where']; if (it && st.guesses[it.id]) result(it, P4.guess.options[0], (P4.guess.match || [0]).includes(st.guesses[it.id].i)); } // the guess, checked against what worked\n  await line(P4.done, U.next, 'cheer');"),
])
print('learn A ok')
