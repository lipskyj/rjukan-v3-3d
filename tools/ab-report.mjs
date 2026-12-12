// A/B study 2026-12-08: one line per bot run under raw/ab (A = deployed preview build, B = new build, B-<beat> = B started at a later step).
// node tools/ab-report.mjs            (prints a table and writes raw/ab/report.json)
import fs from 'node:fs'; import path from 'node:path';
const root = 'raw/ab', rows = [];
for (const g of fs.readdirSync(root).filter(d => /^(A|B)\d?(-.+)?$/.test(d) && fs.statSync(path.join(root, d)).isDirectory()).sort()) {
  for (const r of fs.readdirSync(path.join(root, g)).sort()) { const dir = path.join(root, g, r), sf = path.join(dir, 'summary.json'); if (!fs.existsSync(sf)) { rows.push({ g, r, missing: true }); continue; }
    const d = JSON.parse(fs.readFileSync(sf, 'utf8')); let ev = [];
    try { ev = fs.readFileSync(path.join(dir, 'plays.jsonl'), 'utf8').trim().split('\n').map(x => JSON.parse(x)).flatMap(b => b.ev || []); } catch {}
    const k = {}; ev.forEach(e => k[e.k] = (k[e.k] || 0) + 1); const tries = ev.filter(e => e.k === 'try');
    // wrong picks answered again within 1.5 s: the hint could not be read
    let fast = 0; tries.forEach((e, i) => { const n = tries[i + 1]; if (!e.ok && n && n.q === e.q && n.t - e.t < 1500) fast++; });
    rows.push({ g, r, last: d.lastBeat, beats: d.beats.map(b => `${b.beat.replace(/^p/, '')}:${b.sec}`).join(' '), clicks: d.clicks, inter: d.onInteractive, deadI: d.deadOnInteractive.length, deadS: d.deadOnScenery, rage: d.rageClusters.length,
      tries: tries.length, wrong: tries.filter(e => !e.ok).length, fast, guess: k.guess || 0, result: k.result || 0, why: k.why || 0, card: k.card || 0, hintIdle: ev.filter(e => e.k === 'hint' && e.how === 'idle').length, rapid: k.rapid || 0, hot: k.hot || 0,
      idea: (ev.find(e => e.k === 'idea')?.text || '').slice(0, 30), errs: (d.errs || []).length, stuck: d.stuck.map(s => `${s.t}s ${s.beat} | ${s.task.slice(0, 50)} | ${s.title.slice(0, 30)}`), rageAt: d.rageClusters.slice(0, 4).map(x => `${x.sec}s ${x.at} "${x.el.slice(0, 20)}" changed=${x.changed}`), deadAt: d.deadOnInteractive.slice(0, 4) });
  }
}
fs.writeFileSync(path.join(root, 'report.json'), JSON.stringify(rows, null, 1));
for (const x of rows) { if (x.missing) { console.log(`${x.g}/${x.r}  MISSING`); continue; }
  console.log(`\n${x.g}/${x.r}  last=${x.last}  clicks=${x.clicks} (inter ${x.inter}, deadI ${x.deadI}, deadS ${x.deadS}, rage ${x.rage})  tries=${x.tries} wrong=${x.wrong} fastAfterWrong=${x.fast}  guess=${x.guess} result=${x.result} why=${x.why} card=${x.card} idleHint=${x.hintIdle} rapid=${x.rapid} hot=${x.hot} errs=${x.errs}`);
  console.log(`   beats ${x.beats}${x.idea ? '   idea: ' + x.idea : ''}`); x.stuck.slice(0, 3).forEach(s => console.log('   stuck ' + s)); x.rageAt.forEach(s => console.log('   rage ' + s)); x.deadAt.forEach(s => console.log('   dead ' + JSON.stringify(s))); }
