// Picture houses as ONE believable 3D building (Jonatan 2026-11-17: "buildings - mismatching images").
// The photo is an elevation of the house's long side (eaves to the square). Instead of a flat card in front of a generic box,
// the photo is cut along its own lines: the wall below the eave stays a flat front, the roof band above the eave is laid onto a real
// sloping roof (so from the front it reads exactly like the photo, and from the side it is a roof), the side and back walls are tiled
// from window bays cropped out of the same photo, gable/hip ends and chimneys come from the photo too. One texture, so every wall,
// roof and snow colour matches the front by construction.
// All numbers are fractions of the photo: u across (0 = left edge), v up (0 = bottom). Measured on a grid (raw/bv, 2026-11-17).
//   x: wall edges · e: eave line · r: ridge line · rx: roof edges at the eave (overhang) · hip: how far the ridge is set in at each end
//   g: storey split for the side walls · lowU / upU: the window bay used below / above g · roofP / wallP: plain snow / wall patches
//   D: depth as a fraction of the width · gable: a cross gable in the front [x0, x1, apex] · chim: [centre, half width, top]
import * as THREE from 'three';

export const PIC = {
  'img/v02/cafe.webp': { x: [.035, .965], e: .675, r: .905, rx: [.0, 1], hip: .09, g: .37, lowU: [.12, .31], upU: [.255, .445], roofP: [.32, .55, .7, .86], wallP: [.46, .53, .4, .47], D: .55, seam: .022, chim: [[.145, .03, .995], [.695, .03, .995]] },
  'img/v02/church.webp': { x: [.105, .895], e: .31, r: .42, rx: [.1, .9], hip: .07, g: 0, upU: [.16, .27], roofP: [.2, .38, .33, .41], wallP: [.12, .17, .1, .25], D: .5,
    tower: { x: [.415, .585], top: .655, spire: [.445, .555, .99] } },
  'img/v02/house-white.webp': { x: [.035, .965], e: .705, r: .905, rx: [.02, .985], hip: .04, g: .4, lowU: [.77, .95], upU: [.77, .95], roofP: [.08, .28, .76, .88], wallP: [.68, .76, .4, .47], D: .55,
    gable: [.3, .7, .99], chim: [[.29, .025, .985]] },
  'img/v02/house-red.webp': { x: [.045, .955], e: .70, r: .91, rx: [.005, .995], hip: .08, g: .43, lowU: [.13, .33], upU: [.13, .33], roofP: [.06, .25, .74, .86], wallP: [.08, .14, .36, .46], D: .55,
    gable: [.29, .71, .975], chim: [[.58, .025, 1]] },
  'img/v02/house-ochre.webp': { x: [.025, .975], e: .735, r: .93, rx: [.01, .99], hip: .06, g: 0, upU: [.05, .19], roofP: [.1, .25, .76, .88], wallP: [.2, .26, .25, .33], D: .55,
    chim: [[.315, .025, .995], [.705, .025, .995]] },
};

// unit-width geometry: x ∈ [-.5, .5], y = v · asp, front at z = 0, back at z = -D. Returns { wall, roof } (separate so ring houses can tint walls, not snow).
export function picHouseGeo(S, asp) {
  const W = { p: [], uv: [] }, R = { p: [], uv: [] }, X = u => u - .5, Y = v => v * asp, ov = .025, D = S.D;
  const tri = (G, a, b, c, ta, tb, tc) => { G.p.push(...a, ...b, ...c); G.uv.push(...ta, ...tb, ...tc); };
  const quad = (G, a, b, c, d, ta, tb, tc, td) => { tri(G, a, b, c, ta, tb, tc); tri(G, a, c, d, ta, tc, td); };
  const P = (u, v, z) => [X(u), Y(v), z];
  const [x0, x1] = S.x, e = S.e, r = S.r, [rx0, rx1] = S.rx, hip = S.hip;
  // 1) the front: the photo below the eave, flat (it was a flat photo all along)
  quad(W, P(0, 0, 0), P(1, 0, 0), P(1, e, 0), P(0, e, 0), [0, 0], [1, 0], [1, e], [0, e]);
  // 2) side and back walls: window bays cut from the photo, the storey split kept at the same height
  const bays = (len, bw) => Math.max(1, Math.round(len / bw));
  const bandsAt = (a, b, ua, ub) => { // a wall strip from point a to point b (x,z at the ground) with one bay of crops
    const band = (v0, v1, U) => quad(W, [a[0], Y(v0), a[1]], [b[0], Y(v0), b[1]], [b[0], Y(v1), b[1]], [a[0], Y(v1), a[1]], [U[ua], v0], [U[ub], v0], [U[ub], v1], [U[ua], v1]);
    if (S.g > 0) { band(0, S.g, S.lowU); band(S.g, e, S.upU); } else band(0, e, S.upU);
  };
  const bw = S.upU[1] - S.upU[0], ns = bays(D, bw), nb = bays(x1 - x0, bw);
  for (let i = 0; i < ns; i++) { const z0 = -D * i / ns, z1 = -D * (i + 1) / ns;
    bandsAt([X(x0), z1], [X(x0), z0], 0, 1); bandsAt([X(x1), z0], [X(x1), z1], 0, 1); }
  for (let i = 0; i < nb; i++) { const a = x1 - (x1 - x0) * i / nb, b = x1 - (x1 - x0) * (i + 1) / nb; bandsAt([X(a), -D], [X(b), -D], 0, 1); }
  // the patch helpers: a plain wall / snow patch stretched over a triangle or quad
  const pt = (Pp, s, t) => [Pp[0] + (Pp[1] - Pp[0]) * s, Pp[2] + (Pp[3] - Pp[2]) * t];
  // 3) the roof: front slope = the photo's roof band, laid back to the ridge (same picture from the front, a real slope from the side)
  const ridgeZ = -D / 2, ra = rx0 + hip, rb = rx1 - hip;
  const cuts = []; if (S.gable) cuts.push([S.gable[0], S.gable[1]]); if (S.tower) cuts.push([S.tower.x[0], S.tower.x[1]]);
  const slope = (zE, zR, back) => { // pieces between the cuts; a cut gets plain snow (the cross gable or tower stands there)
    const xs = [rx0, ...cuts.flat(), rx1];
    for (let i = 0; i + 1 < xs.length; i++) {
      const a = xs[i], b = xs[i + 1], cut = i % 2 === 1, ta = Math.max(a, ra), tb = Math.min(b, rb);
      const z0 = cut && !back ? -.003 : zE, A = P(a, e, z0), B = P(b, e, z0), C = P(tb, r, zR), Dd = P(ta, r, zR); // under a gable/tower: start just behind the front, never in front of it
      if (cut || back) quad(R, A, B, C, Dd, pt(S.roofP, 0, 0), pt(S.roofP, 1, 0), pt(S.roofP, 1, 1), pt(S.roofP, 0, 1));
      else quad(R, A, B, C, Dd, [a, e + (S.seam || 0)], [b, e + (S.seam || 0)], [tb, r], [ta, r]); // seam: start the roof picture a little above the eave (the gutter row drew an orange line along the café's roof)
    }
  };
  slope(ov, ridgeZ, false); slope(-D - ov, ridgeZ, true);
  if (hip > .005) { // hip ends: snow
    for (const [xe, xr] of [[rx0, ra], [rx1, rb]]) tri(R, P(xe, e, ov), P(xe, e, -D - ov), P(xr, r, ridgeZ), pt(S.roofP, 0, 0), pt(S.roofP, 1, 0), pt(S.roofP, .5, 1));
  } else for (const xe of [x0, x1]) tri(W, P(xe, e, 0), P(xe, e, -D), P(xe, r, ridgeZ), pt(S.wallP, 0, 0), pt(S.wallP, 1, 0), pt(S.wallP, .5, 1));
  // 4) a cross gable: its triangle stands up in the front (photo), with two snowy wings running back into the main roof
  if (S.gable) { const [g0, g1, ga] = S.gable, gc = (g0 + g1) / 2, back = ridgeZ * Math.min(1, (ga - e) / (r - e));
    tri(W, P(g0, e, 0), P(g1, e, 0), P(gc, ga, 0), [g0, e], [g1, e], [gc, ga]);
    for (const gx of [g0 - .012, g1 + .012]) quad(R, P(gx, e - .01, -.003), P(gc, ga + .006, -.003), P(gc, ga + .006, back), P(gx, e - .01, back), pt(S.roofP, 0, 0), pt(S.roofP, 1, 0), pt(S.roofP, 1, 1), pt(S.roofP, 0, 1));
    tri(W, P(g0, e, back), P(g1, e, back), P(gc, ga, back), pt(S.wallP, 0, 0), pt(S.wallP, 1, 0), pt(S.wallP, .5, 1)); }
  // 5) a church tower standing in the front, with its spire (all from the photo's tower column)
  if (S.tower) { const { x: [t0, t1], top, spire: [s0, s1, apex] } = S.tower, td = (t1 - t0), zb = -td, U = [t0 + .02, t1 - .02];
    quad(W, P(t0, e, 0), P(t1, e, 0), P(t1, top, 0), P(t0, top, 0), [t0, e], [t1, e], [t1, top], [t0, top]);
    for (const [pa, pb] of [[[t0, 0], [t0, zb]], [[t1, zb], [t1, 0]], [[t1, zb], [t0, zb]]]) quad(W, P(pa[0], e, pa[1]), P(pb[0], e, pb[1]), P(pb[0], top, pb[1]), P(pa[0], top, pa[1]), [U[0], e], [U[1], e], [U[1], top], [U[0], top]);
    quad(W, P(t0, top, 0), P(t1, top, 0), P(t1, top, zb), P(t0, top, zb), pt(S.wallP, 0, 0), pt(S.wallP, 1, 0), pt(S.wallP, 1, 1), pt(S.wallP, 0, 1));
    const sw = (s1 - s0) / 2, cz = zb / 2, ap = P(.5, apex, cz), c = [[s0, cz + sw], [s1, cz + sw], [s1, cz - sw], [s0, cz - sw]];
    for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; tri(W, P(a[0], top, a[1]), P(b[0], top, b[1]), ap, [s0, top], [s1, top], [.5, apex]); } }
  // 6) chimneys on the ridge: brick from the photo's chimney, a dark top
  for (const [cx, hw, top] of S.chim || []) { const a = cx - hw, b = cx + hw, z0 = ridgeZ + hw * 1.2, z1 = ridgeZ - hw * 1.2, lo = r - .05, U0 = [a, lo], U1 = [b, lo], U2 = [b, top - .01], U3 = [a, top - .01];
    for (const [pa, pb] of [[[a, z0], [b, z0]], [[b, z0], [b, z1]], [[b, z1], [a, z1]], [[a, z1], [a, z0]]]) quad(R, P(pa[0], lo, pa[1]), P(pb[0], lo, pb[1]), P(pb[0], top, pb[1]), P(pa[0], top, pa[1]), U0, U1, U2, U3);
    quad(R, P(a, top, z0), P(b, top, z0), P(b, top, z1), P(a, top, z1), [cx, top - .015], [cx, top - .015], [cx, top - .015], [cx, top - .015]); }
  const mk = G => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(G.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(G.uv, 2)); g.computeVertexNormals(); return g; };
  return { wall: mk(W), roof: mk(R) };
}

// the two materials of a picture house: the photo, glowing softly so its lit windows read at night (as the old flat fronts did)
export function picHouseMats(t, glow) {
  const m = (k, rough) => { const x = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: glow * k, alphaTest: .5, roughness: rough, side: THREE.DoubleSide }); x.userData.glow = glow * k; return x; };
  return { wall: m(1, .85), roof: m(.75, .9) };
}
