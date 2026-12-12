// node tools/stage.mjs → deploy-stage/ = every file now live on the shared site, byte for byte (sha1 against raw/live-files.json, from
// `netlify api listSiteFiles`), plus dist/ (this 3D build) as Rjukan/v3/ and its noindex header. Live files with no byte-identical local copy are downloaded and checked.
// Deploy from C:\Dev\rjukan-light as cwd (its board function), PREVIEW only:
//   npx netlify-cli deploy --dir ../rjukan-v3-3d/deploy-stage --functions netlify/functions --site 88ddc5a4-7dce-4849-bf80-4d32458b2124 --message "..."
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const SITE = 'https://spontaneous-daifuku-fac1fc.netlify.app';
const live = JSON.parse(fs.readFileSync('raw/live-files.json', 'utf8') || '[]').filter(f => f.path !== '/netlify.toml');
if (live.length < 300) { console.error('STOP: the live file list has only', live.length, 'files (refresh raw/live-files.json)'); process.exit(1); }
const sha = b => crypto.createHash('sha1').update(b).digest('hex');
const OUT = 'deploy-stage';
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT);
const SRC = [['../rjukan-light/deploy-site', ''], ['../rjukan-v2/_round1/web', 'Rjukan/v2'], ['../caesarea-sound/deploy-site/Caesarea', 'Caesarea']];
const idx = new Map();
for (const [dir, pre] of SRC) { if (!fs.existsSync(dir)) continue; for (const f of fs.readdirSync(dir, { recursive: true })) { const full = path.join(dir, f); if (!fs.statSync(full).isFile()) continue;
  const site = '/' + [pre, f.split(path.sep).join('/')].filter(Boolean).join('/'); const k = site.toLowerCase(); if (!idx.has(k)) idx.set(k, []); idx.get(k).push({ full, site }); } }
let local = 0, fetched = 0; const bad = [];
for (const f of live) {
  const cands = idx.get(f.path.toLowerCase()) || []; const hit = cands.find(c => sha(fs.readFileSync(c.full)) === f.sha);
  const dest = hit ? hit.site : (cands[0]?.site || f.path); let buf;
  if (hit) { buf = fs.readFileSync(hit.full); local++; }
  else { const r = await fetch(SITE + encodeURI(dest)); buf = Buffer.from(await r.arrayBuffer()); if (sha(buf) !== f.sha) { bad.push(f.path + ' (' + r.status + ')'); continue; } fetched++; }
  const out = path.join(OUT, ...dest.slice(1).split('/')); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, buf);
}
if (bad.length) { console.error('STOP: no byte-identical copy of', bad.length, 'live files:', bad.slice(0, 10).join(', ')); process.exit(1); }
// the live site spells the game folder "Rjukan": the 3D build goes into that same folder
const rj = fs.readdirSync(OUT).find(d => d.toLowerCase() === 'rjukan') || 'Rjukan';
fs.cpSync('dist', path.join(OUT, rj, 'v3'), { recursive: true });
const hdr = fs.readFileSync('../rjukan-light/deploy-site/_headers', 'utf8').trimEnd();
fs.writeFileSync(path.join(OUT, '_headers'), hdr + (hdr.includes('/Rjukan/v2/*') ? '' : '\n/Rjukan/v2/*\n  X-Robots-Tag: noindex, nofollow') + '\n/Rjukan/v3/*\n  X-Robots-Tag: noindex, nofollow\n');
const n = fs.readdirSync(path.join(OUT, rj, 'v3'), { recursive: true }).filter(f => fs.statSync(path.join(OUT, rj, 'v3', f)).isFile()).length;
console.log(`staged ${live.length} live files (${local} local, ${fetched} downloaded, all sha1 = live) + ${n} files at ${rj}/v3/ → ${OUT}/`);
