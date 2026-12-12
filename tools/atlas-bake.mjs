// Bakes the Atlas town square into cube panoramas, one per square place (Jonatan 2026-11-19: "atlas rendering very slow").
// The camera never walks on the square: each place stands at one point and only turns. So the splat is drawn once here, at full quality
// (?atlaslod=0: every splat, no level of detail, no step-down), from the place's exact camera point, into the 6 faces of a cube.
// Each face: rendered twice with the game's own renderer (same tone mapping, exposure and fog as in play), once over black and once over
// white; alpha = 1 - (white - black), colour = black / alpha. So only the town is in the picture, with its soft edges, and the game's live
// valley, sky, sun and mirrors show behind it.
// node tools/atlas-bake.mjs [places=square] [size=2048]   (U=http://127.0.0.1:5295/ serves a build of the game)
//   -> public/atlas/pano/<place>/{px,nx,py,ny,pz,nz}.webp + meta.json (camera point, face orientations, splat tint, exposure)
// Headless Chrome, muted, one browser at a time.
import fs from 'node:fs';
import { chromium } from 'playwright';
const U = process.env.U || 'http://127.0.0.1:5295/';
const places = (process.argv[2] || 'square').split(',');
const SIZE = +(process.argv[3] || 2048);
// how the flow reaches each place (same hashes as raw/r10/views.mjs)
const HASH = { square: 's=p1.explore', square3: 'p3', squareLit: 's=end.quiz', squareBoom: 's=p1.explore', bench: 'p3' };
// a picture for a point that is not a square place: the bake camera stands at an Atlas spot (src/atlas.js SPOTS) instead of the place's camera
// (bench: part 3's lantern table, whose own scene shows the valley seen from there as its background, main3d.js benchSurround)
const SPOT = { bench: 'benchEye' };
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const place of places) {
  const p = await b.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.clear(); } catch {} });
  await p.goto(U + '?muted&atlaslod=0&atlas=splat#' + HASH[place]);
  await p.waitForFunction(() => window.W3 && W3.place && !W3._flying, null, { timeout: 120000 });
  await p.waitForFunction(() => W3.atlas && W3.atlas.state === 'plain', null, { timeout: 120000 });
  // a place the flow has no jump for: fly there with the game's own go() (after the swap, which moves the square places)
  if (place === 'squareBoom') await p.evaluate(() => W3.go('squareBoom'));
  const at = SPOT[place] ? 'square3' : place;
  await p.waitForFunction(pl => W3.place === pl && !W3._flying, at, { timeout: 120000 });
  await p.waitForFunction(() => W3.atlas && W3.atlas.state === 'plain', null, { timeout: 120000 });
  // let the flow settle (tints, the ending's light) before the picture is taken
  await p.waitForTimeout(4000);
  const out = await p.evaluate(async ([S, spot]) => {
    const T = W3.THREE, W = W3.world, r = W.renderer, A = W3.atlas, sc = A.handle.root.parent, gl = r.getContext();
    r.setAnimationLoop(null);
    const pos = spot ? A.at(spot) : W3.cam.pos.clone(), tint = A.handle.tint.toArray(), exposure = r.toneMappingExposure;
    const spark = sc.children.find(o => o.userData.splat);
    for (const o of sc.children) if (o !== A.handle.root && o !== spark) o.visible = false;
    sc.background = null; r.setPixelRatio(1); r.setSize(S, S, false);
    // Spark's quality for the bake: the full kernel, no pixel-size cap
    if (spark) { spark.maxStdDev = Math.sqrt(8); spark.maxPixelRadius = 1024; }
    const FACES = { px: [[1, 0, 0], [0, 1, 0]], nx: [[-1, 0, 0], [0, 1, 0]], pz: [[0, 0, 1], [0, 1, 0]], nz: [[0, 0, -1], [0, 1, 0]], py: [[0, 1, 0], [0, 0, 1]], ny: [[0, -1, 0], [0, 0, -1]] };
    const cam = new T.PerspectiveCamera(90, 1, .005, 4000), black = new Uint8Array(S * S * 4), white = new Uint8Array(S * S * 4);
    const frame = () => new Promise(res => requestAnimationFrame(() => setTimeout(res, 30)));
    const res = { pos: pos.toArray(), tint, exposure, size: S, faces: {} };
    for (const [k, [d, up]] of Object.entries(FACES)) {
      cam.position.copy(pos); cam.up.set(...up); cam.lookAt(pos.clone().add(new T.Vector3(...d))); cam.updateMatrixWorld();
      // several frames, so Spark's sort for this view has finished
      for (let i = 0; i < 12; i++) { r.setClearColor(0x000000, 1); r.render(sc, cam); await frame(); }
      r.setClearColor(0x000000, 1); r.render(sc, cam); gl.readPixels(0, 0, S, S, gl.RGBA, gl.UNSIGNED_BYTE, black);
      r.setClearColor(0xffffff, 1); r.render(sc, cam); gl.readPixels(0, 0, S, S, gl.RGBA, gl.UNSIGNED_BYTE, white);
      const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), img = g.createImageData(S, S), D = img.data;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        // readPixels rows run bottom-up
        const i = ((S - 1 - y) * S + x) * 4, o = (y * S + x) * 4;
        const a = Math.max(0, Math.min(1, 1 - ((white[i] - black[i]) + (white[i + 1] - black[i + 1]) + (white[i + 2] - black[i + 2])) / 765));
        D[o + 3] = Math.round(a * 255);
        for (let ch = 0; ch < 3; ch++) D[o + ch] = a > .004 ? Math.min(255, Math.round(black[i + ch] / a)) : 0;
      }
      g.putImageData(img, 0, 0);
      res.faces[k] = { q: cam.quaternion.toArray(), url: c.toDataURL('image/webp', .9) };
    }
    return res;
  }, [SIZE, SPOT[place] || null]);
  const dir = `public/atlas/pano/${place}`; fs.mkdirSync(dir, { recursive: true });
  const meta = { place, pos: out.pos, tint: out.tint, exposure: out.exposure, size: out.size, faces: {} };
  let bytes = 0;
  for (const [k, f] of Object.entries(out.faces)) { const buf = Buffer.from(f.url.split(',')[1], 'base64'); fs.writeFileSync(`${dir}/${k}.webp`, buf); bytes += buf.length; meta.faces[k] = f.q; }
  fs.writeFileSync(`${dir}/meta.json`, JSON.stringify(meta));
  console.log(place, 'baked', SIZE, 'px faces,', (bytes / 1048576).toFixed(2), 'MB', errs.length ? 'ERR ' + errs.join(' | ') : 'no page errors');
  await p.close();
}
await b.close();
