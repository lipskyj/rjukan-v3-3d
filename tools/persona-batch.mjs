// Runs a queue of persona plays, N at a time (default 2, the QA rule is 3 headless runs at most; a run starts only while 4 GB of RAM is free).
// node tools/persona-batch.mjs "careful:3,guesser:3,explorer:3,lost:2" [minutes=6] [slots=2] [firstRun=2]
import { spawn } from 'node:child_process'; import os from 'node:os'; import fs from 'node:fs';
const spec = (process.argv[2] || 'careful:3,guesser:3,explorer:3,lost:2').split(',').map(x => x.split(':')), MIN = process.argv[3] || '6', SLOTS = +(process.argv[4] || 2), FIRST = +(process.argv[5] || 2);
const q = []; for (let r = 0; r < 9; r++) for (const [p, n] of spec) if (r < +n) q.push([p, FIRST + r]); // round-robin, so every persona has a run early
let live = 0, done = 0; const total = q.length; const log = m => console.log(new Date().toISOString().slice(11, 19), m);
const next = () => { while (live < SLOTS && q.length) { if (os.freemem() < 4 * 2 ** 30) { setTimeout(next, 15000); return; } const [p, n] = q.shift(); live++; log(`start ${p}-${n}`);
  const c = spawn('node', ['tools/persona-play.mjs', p, MIN, String(n)], { stdio: ['ignore', fs.openSync(`${(process.env.OUT || 'raw/persona').replace(/\/$/, '')}-${p}-${n}.log`, 'w'), 'inherit'] }); c.on('exit', code => { live--; done++; log(`end ${p}-${n} exit ${code} (${done}/${total})`); if (done === total) log('ALL DONE'); else next(); }); } };
next();
