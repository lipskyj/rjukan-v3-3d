// node studio/build-studio.mjs → public/studio/ (index.html + content.json) and deploy-stage/rjukan/v3/studio/
// The v3 studio (2026-12-01): the team edits every Hebrew text of v3 (flow/content/*.json) by its path, plays the draft inside v3
// (../?draft=1#s=<beat>) and saves team versions on /api/board-v3. The game's order and logic stay in code; only texts change.
import fs from 'node:fs';
import crypto from 'node:crypto';
const rd = f => fs.readFileSync(f, 'utf8');
const C = JSON.parse(rd('flow/content/core.json'));
for (const f of fs.readdirSync('flow/content').filter(f => f !== 'core.json' && f.endsWith('.json')).sort()) Object.assign(C, JSON.parse(rd('flow/content/' + f)));
const base = crypto.createHash('sha1').update(JSON.stringify(C)).digest('hex').slice(0, 10);

// the beats in play order, from the flow code: beat('p1.lux', 'p1', …)
const JS = ['p1', 'p2', 'p3', 'p4', 'end'].map(n => rd(`flow/${n}.js`)).join('\n');
const BEATS = [...JS.matchAll(/beat\('([a-z0-9.-]+)', '([a-z0-9]+)'/g)].map(m => ({ id: m[1], part: m[2] }));
// sections whose key is not a beat name but clearly belongs to one (else: the part's first beat)
const NEAR = { 'p0.bigQ': 'p0.idea', 'p0.idea': 'p0.idea', 'p1.hub': 'p1.roam', 'p1.intro': 'p1.roam', 'p1.mission': 'p1.explore', 'p1.toolHint': 'p1.explore',
  'p1.items': 'p1.explore', 'p1.restaurant': 'p1.explore', 'p1.room': 'p1.explore', 'p1.street': 'p1.explore', 'p1.allFound': 'p1.explore', 'p1.allFoundT': 'p1.explore',
  'p1.oneLeft': 'p1.explore', 'p1.oneLeftQ': 'p1.explore', 'p1.oneLeftWhere': 'p1.explore', 'p1.practiceSay': 'p1.practice', 'p1.baLabels': 'p1.boom', 'p1.beforeAfterT': 'p1.boom',
  'p2.roam': 'p2.show', 'p2.thor': 'p2.show', 'p2.torchHint': 'p2.show', 'p2.pipeHint': 'p2.pipes', 'p2.pad': 'p2.pipes', 'p2.measureHint': 'p2.pipes', 'p2.crackAlso': 'p2.pipes',
  'p2.where': 'p2.pipes', 'p2.joke': 'p2.practice', 'p2.stamp': 'p2.end', 'p3.intro': 'p3.kids', 'p3.toBench': 'p3.bench', 'p3.benchBtn': 'p3.bench', 'p3.covers': 'p3.bench',
  'p3.guess': 'p3.bench', 'p3.match': 'p3.bench', 'p3.found': 'p3.bench', 'p3.rankT': 'p3.bench', 'p3.stamp': 'p3.end', 'p3.exit': 'p3.end', 'p3.exitBtn': 'p3.end', 'p3.lookT': 'p3.bench',
  'p4.placeHint': 'p4.build', 'p4.before': 'p4.build', 'p4.guess': 'p4.build', 'p4.kit': 'p4.build', 'p4.notes': 'p4.build', 'p4.done': 'p4.mirror', 'p4.mountain': 'p4.mirror',
  'end.compare': 'end.compare', 'end.review': 'end.compare', 'end.film': 'end.film', 'end.quizIntro': 'end.quiz', 'end.quiz': 'end.quiz', 'end.quizUi': 'end.quiz', 'end.final': 'end.final' };
const beatOf = (part, key) => { const id = `${part}.${key}`; if (BEATS.some(b => b.id === id)) return id; if (NEAR[id] && BEATS.some(b => b.id === NEAR[id])) return NEAR[id]; return BEATS.find(b => b.part === part)?.id || null; };

const HEB = /[֐-׿]/;
const fields = (o, path, out) => { // every Hebrew string under o, in content order; notes (keys starting with _) are skipped
  if (typeof o === 'string') { if (HEB.test(o)) out.push({ p: path, t: o }); return out; }
  if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (!k.startsWith('_')) fields(v, path ? `${path}.${k}` : k, out);
  return out;
};
const PARTS = ['p0', 'p1', 'p2', 'p3', 'p4', 'end'];
const groups = PARTS.map(p => ({ id: p, title: p === 'p0' ? 'פתיחה' : p === 'end' ? 'סיום' : `חלק ${p.slice(1)}`, sub: C[p]?.title && p !== 'p0' && p !== 'end' ? C[p].title : (C[p]?.sub || '') }));
groups.push({ id: 'shared', title: 'כללי', sub: 'כפתורים, יומן, כלים, מפה' });
const sections = [];
for (const p of PARTS) {
  // the part's own one-line texts (title, sub…) go together in one "head" section at the top
  const head = Object.entries(C[p] || {}).filter(([k, v]) => !k.startsWith('_') && typeof v === 'string' && HEB.test(v)).map(([k, v]) => ({ p: `${p}.${k}`, t: v }));
  if (head.length) sections.push({ id: `${p}.head`, group: p, key: 'head', title: 'שם החלק וכותרות', beat: BEATS.find(b => b.part === p)?.id || null, fields: head });
  for (const [k, v] of Object.entries(C[p] || {})) {
  if (k.startsWith('_') || typeof v === 'string') continue; const f = fields(v, `${p}.${k}`, []); if (!f.length) continue;
  sections.push({ id: `${p}.${k}`, group: p, key: k, title: (v && typeof v === 'object' && typeof v.title === 'string' && HEB.test(v.title)) ? v.title : '', beat: beatOf(p, k), fields: f });
} }
const SHARED = [['game', 'שם המשחק והשאלה'], ['ui', 'כפתורים והודעות'], ['journal', 'יומן המסע'], ['tools', 'כלים'], ['map', 'מפת המסע'], ['concepts', 'סרטוני הרעיונות'], ['credits', 'קרדיטים']];
for (const [k, title] of SHARED) {
  const f = k === 'game' ? [...fields(C.game, 'game', []), ...fields(C.question, 'question', [])] : fields(C[k], k, []);
  if (f.length) sections.push({ id: k, group: 'shared', key: k, title, beat: null, fields: f });
}
const out = { base, at: new Date().toISOString(), groups, sections, beats: BEATS.map(b => b.id) };
const n = sections.reduce((s, x) => s + x.fields.length, 0);
for (const dir of ['public/studio', 'deploy-stage/rjukan/v3/studio']) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/content.json`, JSON.stringify(out));
  fs.copyFileSync('studio/index.html', `${dir}/index.html`);
}
console.log(`studio: ${sections.length} sections · ${n} texts · base ${base} · ${BEATS.length} beats`);
