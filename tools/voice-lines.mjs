// node tools/voice-lines.mjs → raw/voice/lines.json: every line Thor reads aloud, one per key, for recording (Nitzan: "טקסט עם הקראה")
// Sources: (a) raw/voice/spoken.json, written by tools/play3d.mjs at END (what reached the read-aloud engine in a full play);
// (b) hint and feedback lines the happy path does not show, read statically: the arguments of thor() / line() / thorJumpIn() / needTool() in flow/*.js,
// resolved through the content aliases (P2 = C.p2, V = P2.valley …) to flow/content/*.json. A [k] index means every entry; {tool} is expanded over the real tool names.
// Lines with a live number ({lux}) cannot be recorded ahead and are listed as skipped.
// The key and the normalizing come from flow/core.js itself (the vNorm / vKey lines), so the game and this tool always agree.
import fs from 'node:fs';
const rd = f => fs.readFileSync(f, 'utf8');
const core = rd('flow/core.js');
const src = n => (core.match(new RegExp('^const ' + n + ' = .*$', 'm')) || [])[0];
if (!src('vNorm') || !src('vKey')) throw new Error('vNorm / vKey not found in flow/core.js');
const { vNorm, vKey } = new Function(src('vNorm') + '\n' + src('vKey') + '\nreturn { vNorm, vKey };')();
const C = JSON.parse(rd('flow/content/core.json'));
for (const f of fs.readdirSync('flow/content').filter(f => f !== 'core.json' && f.endsWith('.json')).sort()) Object.assign(C, JSON.parse(rd('flow/content/' + f)));
const JS = ['core', 'p1', 'p2', 'p3', 'p4', 'end', 'run'].map(n => `flow/${n}.js`).filter(fs.existsSync).map(rd).join('\n');

// the aliases: NAME = PATH (a name can have several; each is tried)
const AL = {};
for (const m of JS.matchAll(/\b([A-Z][A-Za-z0-9]*) = ((?:C|[A-Z][A-Za-z0-9]*)(?:\.[A-Za-z0-9_]+|\[\d+\])*)(?=[;,\s])/g)) if (m[1] !== m[2]) (AL[m[1]] ||= new Set()).add(m[2]);
// a path expression → every value it can name
function vals(expr, depth = 0) {
  const m = expr.match(/^([A-Za-z_][A-Za-z0-9_]*)((?:\.[A-Za-z0-9_]+|\[[^\]]+\])*)$/); if (!m || depth > 6) return [];
  const roots = m[1] === 'C' ? [C] : [...(AL[m[1]] || [])].flatMap(p => vals(p, depth + 1));
  let cur = roots; for (const seg of m[2].match(/\.[A-Za-z0-9_]+|\[[^\]]+\]/g) || []) {
    const k = seg[0] === '.' ? seg.slice(1) : seg.slice(1, -1).trim();
    cur = cur.flatMap(o => o == null || typeof o !== 'object' ? [] : /^\d+$/.test(k) || seg[0] === '.' || /^'.*'$/.test(k) ? [o[k.replace(/'/g, '')]] : Object.values(o)).filter(v => v !== undefined);
  }
  return cur;
}
const strs = v => typeof v === 'string' ? [v] : [];
const toolNames = Object.values(C.tools || {}).map(t => t.label);
const skipped = new Set();
// one argument → spoken strings
function resolve(arg) {
  arg = arg.trim(); let rep = [];
  for (;;) { const r = arg.match(/^(.*)\.replace\('([^']*)', '([^']*)'\)$/); if (!r) break; rep.unshift([r[2], r[3]]); arg = r[1]; }
  let out;
  const t = arg.match(/^tpl\(([^,]+), \{(.*)\}\)?$/);
  if (t) { const base = vals(t[1].trim()).flatMap(strs); if (/\btool:/.test(t[2]) && !/\b(lux|n|of):/.test(t[2])) out = base.flatMap(b => toolNames.map(n => b.replace(/\{tool\}/g, n))); else { base.forEach(b => skipped.add(b)); out = []; } }
  else out = vals(arg).flatMap(strs);
  return out.map(s => rep.reduce((a, [x, y]) => a.replace(x, y), s));
}
const args = [];
for (const m of JS.matchAll(/\b(?:thor|line|thorJumpIn)\(((?:[^,;()]|\([^()]*\))+)/g)) args.push(m[1]);
for (const m of JS.matchAll(/\bneedTool\('[a-z]+', ((?:[^,;()]|\([^()]*\))+)\)/g)) args.push(m[1]);
const fromCode = [...new Set(args)].flatMap(resolve);
for (const m of JS.matchAll(/\b(?:thor|line)\(tpl\(([A-Za-z0-9_.\[\]]+), \{ (?:lux|n|of)\b/g)) vals(m[1]).flatMap(strs).forEach(s => skipped.add(s));
// the needTool line for every tool
fromCode.push(...toolNames.map(n => String(C.p1.toolHint).replace(/\{tool\}/g, n)));

const out = new Map();
const add = (shown, extra = {}) => { const text = vNorm(shown); if (!text || /\{\w+\}/.test(text)) return; const k = vKey(text); if (!out.has(k)) out.set(k, { scene: k, text, shown, ...extra }); };
let played = 0, live = 0;
// a played line made from a live-number template (the lux reading of that play) cannot be recorded ahead: left out
const liveRx = [...skipped].map(s => new RegExp('^' + vNorm(s).replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{\w+\\?\}/g, '.+?') + '$'));
const add0 = add => (shown, extra) => { if (liveRx.some(r => r.test(vNorm(shown)))) { live++; return; } add(shown, extra); };
if (fs.existsSync('raw/voice/spoken.json')) for (const s of JSON.parse(rd('raw/voice/spoken.json'))) { played++; add0(add)(s.shown, s.who ? { who: s.who } : {}); }
else console.warn('raw/voice/spoken.json missing: run tools/play3d.mjs first (only the static lines are listed)');
const before = out.size; fromCode.forEach(s => add(s));
fs.mkdirSync('raw/voice', { recursive: true });
fs.writeFileSync('raw/voice/lines.json', JSON.stringify([...out.values()], null, 1));
const chars = [...out.values()].reduce((a, l) => a + l.text.length, 0);
console.log(`lines ${out.size} (from the play ${before} of ${played} spoken, static extra ${out.size - before}) · ${chars} characters · skipped with a live number: ${skipped.size} templates, ${live} played lines`);
