// v3's square + the open world outside it, served as one site (docs/square-plus-world-brief_2026-12-10.md): / opens v3 (the square-merge
// build: raw/engine-dist-r21b over public/ over the staged v3) at /rjukan/v3/; the world (rjukan-light dist-sw) is at /rjukan/world/,
// as both will sit on Netlify under /rjukan/. /api/ answers 200 (no play data is sent from tests).
// Usage: node tools/sw-serve.mjs [port]   (WORLD_DIR overrides the world build folder)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '..');
const WORLD = path.resolve(process.env.WORLD_DIR || 'C:/Dev/rjukan-light/dist-sw');
const V3 = [path.join(ROOT, 'raw/engine-dist-r21b'), path.join(ROOT, 'public'), path.join(ROOT, 'deploy-stage/rjukan/v3')];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.mp4': 'video/mp4', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.ktx2': 'image/ktx2', '.hdr': 'application/octet-stream', '.spz': 'application/octet-stream' };
export function serve(port = 0) {
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x'); let p = decodeURIComponent(u.pathname);
    if (p.startsWith('/api/')) { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
    if (p === '/' || p === '/rjukan/' || p === '/rjukan/v3') { res.writeHead(302, { location: '/rjukan/v3/' + u.search }); res.end(); return; }
    let dirs, rel;
    if (p.startsWith('/rjukan/world/')) { dirs = [WORLD]; rel = p.slice('/rjukan/world'.length); }
    else if (p.startsWith('/rjukan/v3/')) { dirs = V3; rel = p.slice('/rjukan/v3'.length); }
    else { res.writeHead(404); res.end('nf'); return; }
    if (rel.endsWith('/')) rel += 'index.html';
    const file = dirs.map(d => path.join(d, rel)).find(f => dirs.some(d => f.startsWith(d)) && fs.existsSync(f) && fs.statSync(f).isFile());
    if (!file) { res.writeHead(404); res.end('nf'); return; }
    const size = fs.statSync(file).size, type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', rg = req.headers.range && /bytes=(\d*)-(\d*)/.exec(req.headers.range);
    if (rg) { const s = rg[1] ? +rg[1] : 0, e = rg[2] ? Math.min(+rg[2], size - 1) : size - 1; res.writeHead(206, { 'content-type': type, 'content-range': `bytes ${s}-${e}/${size}`, 'accept-ranges': 'bytes', 'content-length': e - s + 1, 'cache-control': 'no-store' }); fs.createReadStream(file, { start: s, end: e }).pipe(res); }
    else { res.writeHead(200, { 'content-type': type, 'content-length': size, 'accept-ranges': 'bytes', 'cache-control': 'no-store' }); fs.createReadStream(file).pipe(res); }
  });
  return new Promise(r => srv.listen(port, '127.0.0.1', () => r(srv)));
}
if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) { const s = await serve(+process.argv[2] || 5310); console.log('square + world on http://127.0.0.1:' + s.address().port + '/'); }
