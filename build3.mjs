// node build3.mjs → public/flow.js + public/flow.css + public/assets/ (the v3 flow on top of the 3D world)
// The flow is the round-2 code (flow/*.js, a copy of C:\Dev\rjukan-v2\src2) with its scenes turned into 3D places. Texts: flow/content/*.json, unchanged.
import fs from 'node:fs';
const rd = f => fs.readFileSync(f, 'utf8');
const C = JSON.parse(rd('flow/content/core.json'));
for (const f of fs.readdirSync('flow/content').filter(f => f !== 'core.json' && f.endsWith('.json')).sort()) Object.assign(C, JSON.parse(rd('flow/content/' + f)));
const text = JSON.stringify(C);
const bare = (text.match(/ריוקן/g) || []).length; if (bare) throw new Error(`"ריוקן" without niqqud ×${bare} in the content`);
const emo = text.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u); if (emo) throw new Error('emoji in the content: ' + emo[0]);
const JSF = ['core', 'music', 'rec', 'p1', 'p2', 'p3', 'p4', 'end', 'walk', 'sw', 'run', 'watch'].map(n => `flow/${n}.js`).filter(fs.existsSync);
let JS = JSF.map(rd).join('\n');
const pics = fs.readdirSync('flow/pics');
fs.rmSync('public/assets', { recursive: true, force: true }); fs.mkdirSync('public/assets', { recursive: true });
const used = new Set([...JS.matchAll(/'([a-z0-9-]+)'/g)].map(m => m[1]));
const take = o => { if (Array.isArray(o)) o.forEach(take); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (['icon', 'pic', 'hand', 'pics', 'whoPic'].includes(k)) [].concat(v).forEach(x => typeof x === 'string' && used.add(x)); else take(v); } };
take(C);
const PICS = pics.filter(f => used.has(f.replace(/\.(jpg|webp)$/, '')));
for (const f of PICS) fs.copyFileSync('flow/pics/' + f, 'public/assets/' + f);
const troll = rd('flow/troll.svg');
JS = JS.replace(`const C = JSON.parse(document.getElementById('content').textContent);`, () => `const C = ${JSON.stringify(C)};`)
  .replace('/*TROLL*/', () => troll.replace(/`/g, '\\`')).replace('/*PICS*/[]', () => JSON.stringify(PICS));
if (!JS.includes('const C = {')) throw new Error('content hook not found in core.js');
fs.writeFileSync('public/flow.js', '(() => {\n' + JS.replace('/*FILMS*/[]', JSON.stringify(fs.readdirSync('public/films').filter(f => f.endsWith('.mp4')))) + '\n})();\n'); // the films on the server, for the journal's films tab and the opening
fs.writeFileSync('public/flow.css', rd('flow/r2.css') + '\n' + rd('flow/v3d.css') + '\n' + rd('flow/sparkle.css') + '\n' + rd('flow/r5.css') + '\n' + rd('flow/cards.css') + '\n' + rd('flow/rec.css') + '\n' + rd('flow/walk.css') + '\n' + rd('flow/sw.css')); // cards.css: evidence cards + "what we learned" (2026-11-20) // sparkle.css: star glints instead of rings (2026-11-17)
const kb = f => (fs.statSync(f).size / 1024).toFixed(0);
console.log(`flow.js ${kb('public/flow.js')} KB · ${PICS.length} pictures`);
