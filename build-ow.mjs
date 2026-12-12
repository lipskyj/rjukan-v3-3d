// node build-ow.mjs → ow-build/flow.js + flow.css: v3 for the open world (docs/openworld-brief_2026-12-10.md).
// Same as build3.mjs, but from flow-ow/ (the live round-22 flow + the open-world hooks) into ow-build/, so the square-merge
// work in flow/ and public/ stays as it was.
import fs from 'node:fs';
const SRC = 'flow-ow', OUT = 'ow-build', rd = f => fs.readFileSync(f, 'utf8');
const C = JSON.parse(rd(SRC + '/content/core.json'));
for (const f of fs.readdirSync(SRC + '/content').filter(f => f !== 'core.json' && f.endsWith('.json')).sort()) Object.assign(C, JSON.parse(rd(SRC + '/content/' + f)));
const text = JSON.stringify(C);
const bare = (text.match(/ריוקן/g) || []).length; if (bare) throw new Error(`"ריוקן" without niqqud ×${bare} in the content`);
const JSF = ['core', 'music', 'rec', 'p1', 'p2', 'p3', 'p4', 'end', 'run', 'watch', 'ow'].map(n => `${SRC}/${n}.js`).filter(fs.existsSync);
let JS = JSF.map(rd).join('\n');
const pics = fs.readdirSync(SRC + '/pics');
fs.mkdirSync(OUT + '/assets', { recursive: true });
const used = new Set([...JS.matchAll(/'([a-z0-9-]+)'/g)].map(m => m[1]));
const take = o => { if (Array.isArray(o)) o.forEach(take); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (['icon', 'pic', 'hand', 'pics', 'whoPic'].includes(k)) [].concat(v).forEach(x => typeof x === 'string' && used.add(x)); else take(v); } };
take(C);
const PICS = pics.filter(f => used.has(f.replace(/\.(jpg|webp)$/, '')));
for (const f of PICS) fs.copyFileSync(SRC + '/pics/' + f, OUT + '/assets/' + f);
JS = JS.replace(`const C = JSON.parse(document.getElementById('content').textContent);`, () => `const C = ${JSON.stringify(C)};`)
  .replace('/*TROLL*/', () => rd(SRC + '/troll.svg').replace(/`/g, '\`')).replace('/*PICS*/[]', () => JSON.stringify(PICS));
if (!JS.includes('const C = {')) throw new Error('content hook not found in core.js');
fs.writeFileSync(OUT + '/flow.js', '(() => {\n' + JS.replace('/*FILMS*/[]', JSON.stringify(fs.readdirSync('public/films').filter(f => f.endsWith('.mp4')))) + '\n})();\n');
fs.writeFileSync(OUT + '/flow.css', ['r2', 'v3d', 'sparkle', 'r5', 'cards', 'rec', 'ow'].map(n => `${SRC}/${n}.css`).filter(fs.existsSync).map(rd).join('\n'));
console.log(`ow-build/flow.js ${(fs.statSync(OUT + '/flow.js').size / 1024).toFixed(0)} KB · ${PICS.length} pictures`);
