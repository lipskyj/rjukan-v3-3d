// Finds objects that cut into each other in the indoor rooms (Jonatan 2026-11-19: a chair through a table, "check problems like these").
// Headless, muted. For every room scene: the top-level objects (each prop placed by put(), each built group), pairs whose boxes overlap,
// then a real triangle test (three-mesh-bvh). Prints the clashing pairs with where they meet. URL0=http://127.0.0.1:5297/ node tools/clash.mjs
import { chromium } from 'playwright';
const URL0 = process.env.URL0 || 'http://127.0.0.1:5297/';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu'] });
const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
await p.goto(URL0 + '?muted&demo'); await p.waitForFunction(() => document.body.classList.contains('ready3d'), null, { timeout: 90000 });
await p.waitForTimeout(8000);
const out = await p.evaluate(async () => {
  const { MeshBVH } = await import('https://cdn.jsdelivr.net/npm/three-mesh-bvh@0.9.1/+esm');
  const T = W3.THREE, res = [];
  const label = o => { let n = o.name; o.traverse(c => { if (!n && c.name) n = c.name; }); if (!n) o.traverse(c => { if (!n && c.isMesh) n = (c.geometry.type || '') + ':' + (c.material?.name || ''); }); return n || o.type; };
  for (const [room, R] of Object.entries(W3.rooms)) { const sc = R?.scene; if (!sc) continue; sc.updateMatrixWorld(true);
    const tops = sc.children.filter(o => o.visible && !o.isLight).map(o => { const meshes = []; o.traverse(c => { if (c.isMesh && c.visible && c.geometry?.attributes?.position && !c.isInstancedMesh && !c.userData.noPick) meshes.push(c); });
      return { o, meshes, box: new T.Box3().setFromObject(o) }; }).filter(t => t.meshes.length && !t.box.isEmpty());
    // skip the room shell: anything bigger than 2.5 m on two axes (walls, floor, ceiling, relief)
    const props = tops.filter(t => { const s = t.box.getSize(new T.Vector3()); return [s.x, s.y, s.z].filter(v => v > 2.5).length < 2; });
    for (const m of props.flatMap(t => t.meshes)) if (!m.geometry.boundsTree) try { m.geometry.boundsTree = new MeshBVH(m.geometry); } catch (e) {}
    for (let i = 0; i < props.length; i++) for (let j = i + 1; j < props.length; j++) { const A = props[i], B = props[j];
      if (!A.box.clone().expandByScalar(-.005).intersectsBox(B.box)) continue; let hit = null;
      for (const ma of A.meshes) { if (hit) break; for (const mb of B.meshes) { if (!ma.geometry.boundsTree || !mb.geometry.boundsTree) continue;
        const m = new T.Matrix4().copy(ma.matrixWorld).invert().multiply(mb.matrixWorld);
        if (ma.geometry.boundsTree.intersectsGeometry(mb.geometry, m)) { hit = new T.Box3().setFromObject(ma).intersect(new T.Box3().setFromObject(mb)).getCenter(new T.Vector3()); break; } } }
      if (hit) res.push({ room, a: label(A.o), b: label(B.o), at: hit.toArray().map(v => +v.toFixed(2)), aPos: A.o.position.toArray().map(v => +v.toFixed(2)), bPos: B.o.position.toArray().map(v => +v.toFixed(2)) }); } }
  return res; });
console.log(JSON.stringify(out, null, 0).replace(/\},\{/g, '},\n{'));
await b.close();
