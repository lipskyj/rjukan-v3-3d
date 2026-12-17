import {localize, localizeView} from './locale.js';
import { observationKind, ridgeRequirements, mirrorLanding, mirrorOnTarget } from './ridge-rules.mjs';
import { pipeLab } from './pipe-lab.mjs';
const ridgeBoundary = -52;
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const $ = (id) => document.getElementById(id),
  S = new T.Scene(),
  C = new T.PerspectiveCamera(63, 1, 0.045, 650),
  R = new T.WebGLRenderer({ antialias: true }),
  pi = Math.PI,
  { sin, cos, abs, min, max, hypot } = Math;
let seed = 347,
  rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
document.body.prepend(R.domElement);
onresize = () => {
  R.setSize(innerWidth, innerHeight);
  C.aspect = innerWidth / innerHeight;
  C.updateProjectionMatrix();
};
onresize();
S.background = new T.Color(0xa7bbd3);
S.fog = new T.FogExp2(0xabc1db, 0.015);
S.add(new T.HemisphereLight(0xd4e3ff, 0x858caf, 1.85));
let sun = new T.DirectionalLight(0xffece0, 1.18);
sun.position.set(-6, 8, 4);
S.add(sun);
function texture(w, h, f) {
  let e = document.createElement("canvas");
  e.width = w;
  e.height = h;
  f(e.getContext("2d"), w, h);
  let t = new T.CanvasTexture(e);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
import {collection} from "./props.js";
// Watch mode: a scripted, non-saving demo session (see autoplay.js).
import { autoplay } from "./autoplay.js";
import { practiceBonus } from './practice.mjs';
import { lanternBody, dressStand } from './fixtures.js';
import { dressSled, marketStall, roadCar, worktable } from './scenery.js';
import { learningGuide } from './learning.js';
import { openBriefing } from './briefing.js';
import { chargeAnswers, revealAnswer } from './assessment.mjs';
let guideDialog;
import { simplifyHud } from './hud.js';
import { objectTrail, spotlight, thorHud } from './thor-guide.js';
// The opening briefing is a native dialog, so nothing runs behind it: no keys
// reach the player and the daylight clock waits while it is open.
const briefingOpen = () => !!document.getElementById('briefing')?.open;
// Bumping the version replays the opening for saves that met an older one, so
// a change to the story, the goal or the rules is never lost behind a flag.
const BRIEFING_VERSION = 2;
simplifyHud();
let manager = new T.LoadingManager(),prop=collection(manager),
  managerLoader = new T.TextureLoader(manager);
function photo(src) {
  let t = managerLoader.load("data:image/png;base64," + src);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
let sky = photo("SKYDATA"),
  fir = photo("TREEDATA");
sky.wrapS = T.MirroredRepeatWrapping;
sky.repeat.x = 2;
sky.offset.x = 0.82;
const basic = (color, o = {}) => new T.MeshBasicMaterial({ color, ...o }),
  lit = (color, o = {}) => new T.MeshLambertMaterial({ color, ...o });
function make(g, m, x, y, z, parent = S) {
  let a = new T.Mesh(g, m);
  parent.add(a);
  a.position.set(x, y, z);
  return a;
}
const horizon = photo("RJUKAN_DOME_PANORAMA"),
  surfaces = photo("SURFACES");
const scans = Array.from({ length: 4 }, () => texture(600, 600, () => {}));
manager.onProgress = () => {
  if (surfaces.image && !scans[0].userData.ready) {
    const img = surfaces.image,
      w = img.width / 2,
      h = img.height / 2;
    scans.forEach((t, i) => {
      let c = t.image.getContext("2d");
      c.drawImage(
        img,
        w * (i % 2) + 4,
        h * Math.floor(i / 2) + 4,
        w - 8,
        h - 8,
        0,
        0,
        600,
        600,
      );
      t.needsUpdate = true;
      t.userData.ready = true;
    });
  }
};
horizon.wrapS = T.RepeatWrapping;
let dome = new T.SphereGeometry(350, 128, 80);
const skyUV = dome.attributes.uv;
for (let j = 0; j < skyUV.count; j++) {
  const u = skyUV.getX(j),
    v = skyUV.getY(j);
  skyUV.setXY(j, 0.94 - u, Math.max(0.442, 0.495 + (v - 0.5) * 0.85));
}
const printPhoto = photo("LIV_EXHIBITION_IMAGE");
let bg = make(
  dome,
  basic(0xffffff, {
    map: horizon,
    side: T.BackSide,
    fog: false,
    depthWrite: false,
  }),
  0,
  0,
  0,
);
bg.renderOrder = -100;

const peaks = make(
  new T.SphereGeometry(342, 128, 80),
  new T.ShaderMaterial({
    uniforms: { pan: { value: sky } },
    side: T.BackSide,
    transparent: true,
    depthWrite: false,
    fog: false,
    vertexShader: `varying vec2 tex;void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader: `uniform sampler2D pan;varying vec2 tex;void main(){
 vec2 q=vec2(tex.x*2.0+.82,.43+(tex.y-.5)*2.83);
 float a=(1.-smoothstep(.805,.98,q.y))*smoothstep(.0,.24,q.y);
 gl_FragColor=vec4(texture2D(pan,q).rgb*.86,a);
 #include <colorspace_fragment>
 }`,
  }),
  0,
  0,
  0,
);
peaks.renderOrder = -80;
function silver() {
  return new T.ShaderMaterial({
    uniforms: { land: { value: horizon } },
    vertexShader: `varying vec3 ray;varying vec2 coord;
void main(){vec4 p=modelMatrix*vec4(position,1.);ray=reflect(normalize(p.xyz-cameraPosition),normalize(mat3(modelMatrix)*normal));coord=uv;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `uniform sampler2D land;varying vec3 ray;varying vec2 coord;
void main(){vec3 r=normalize(ray);vec2 p=vec2(.12+atan(r.x,r.z)/6.283185,.56+asin(r.y)*.22);
vec3 sky=texture2D(land,p).rgb;
vec2 d=min(coord,1.-coord);
float edge=smoothstep(0.,.016,min(d.x,d.y));
gl_FragColor=vec4(mix(vec3(.51,.59,.66),sky*.91+vec3(.045,.06,.08),edge),1.);
#include <colorspace_fragment>
}`,
  });
}
const chrome = silver();

let cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(0.5, 16, 12),
  pole = new T.CylinderGeometry(0.5, 0.5, 1, 12),
  plane = new T.PlaneGeometry(),
  batches = new Map(),
  mats = {};
function part(g, x, y, z, w, h, d, c, ry = 0, rz = 0, rx = 0) {
  let m = c.isMaterial ? c : (mats[c] ??= lit(c)),
    o = new T.Object3D();
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  o.rotation.set(rx, ry, rz, "YXZ");
  o.updateMatrix();
  if (!batches.has(m)) batches.set(m, new Map());
  let b = batches.get(m);
  if (!b.has(g)) b.set(g, []);
  b.get(g).push(o.matrix);
}
const box = (...a) => part(cube, ...a),
  ball = (...a) => part(sphere, ...a),
  rod = (x, y, z, w, h, c) => part(pole, x, y, z, w, h, w, c);
function radial(rgb) {
  return texture(128, 128, (c) => {
    let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    [1, 0.62, 0.31, 0.11, 0].forEach((a, i) =>
      g.addColorStop(i / 4, "rgba(" + rgb + "," + a + ")"),
    );
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
const dark = 0x202834,
  snow = 0xe3efff,
  wood = 0x59352c,
  amber = basic(0xffefbe),
  glow = radial("255,156,57"),
  shade = basic(0x193056, {
    map: radial("255,255,255"),
    transparent: true,
    depthWrite: false,
    opacity: 0.7,
  }),
  pool = basic(0xffab52, {
    map: glow,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity: 0.55,
  });
function patch(x, z, w, d, m = shade, y = 0.014) {
  part(plane, x, y, z, w, d, 1, m, 0, 0, -pi / 2);
}
function halo(x, y, z, s) {
  let a = new T.Sprite(
    new T.SpriteMaterial({
      map: glow,
      depthWrite: false,
      blending: T.AdditiveBlending,
      opacity: 0.68,
    }),
  );
  a.position.set(x, y, z);
  a.scale.setScalar(s);
  S.add(a);
  return a;
}
function noise(c, w, h) {
  for (let i = 0; i < 85000; i++) {
    let s = i < 1500 ? rnd() * 32 : 1 + rnd() * 3;
    c.fillStyle =
      (rnd() < 0.5 ? "rgba(44,68,102," : "rgba(255,255,255,") +
      (i < 1500 ? 0.016 : 0.04) +
      ")";
    c.beginPath();
    c.ellipse(rnd() * w, rnd() * h, s, s * 0.58, 0, 0, 7);
    c.fill();
  }
}
let powder = texture(512, 512, (c, w, h) => {
  c.fillStyle = "#d3e0f3";
  c.fillRect(0, 0, w, h);
  noise(c, w, h);
});
powder = scans[0];
powder.wrapS = powder.wrapT = T.RepeatWrapping;
powder.repeat.set(43, 43);
function height(z) {
  return z > 28 ? min(10, (z - 28) * 0.9) : min(17, max(0, (-z - 19) * 0.4));
}
let ground = new T.PlaneGeometry(200, 200, 200, 200);
ground.rotateX(-pi / 2);
let pos = ground.attributes.position;
for (let i = 0; i < pos.count; i++) {
  let z = pos.getZ(i),
    x = pos.getX(i);
  pos.setY(
    i,
    height(z) +
      (z < -8 && z > -18 ? -1.55 : 0) +
      (abs(x) > 24
        ? min(1, (abs(x) - 24) / 15) *
          (2 + sin(x * 0.4) + cos(z * 0.5) + rnd() * 0.6)
        : 0),
  );
}
ground.computeVertexNormals();
make(ground, lit(0xf0f6ff, { map: powder }), 0, 0, 0);
box(0, -0.68, -13, 180, 0.2, 9, 0x779ebc);
let blocks = [],
  block = (x, z, w, d, top = 0) =>
    blocks.push([x, z, w / 2 + 0.28, d / 2 + 0.28, top]);
let treeMat = basic(0xd2dff3, {
  map: fir,
  alphaTest: 0.38,
  side: T.DoubleSide,
});
function tree(x, z, h) {
  let y = height(z);
  for (let i = 0; i < 3; i++)
    part(
      plane,
      x,
      y + h * 0.48,
      z,
      h * 0.58,
      h,
      1,
      treeMat,
      (i * pi) / 3 + 0.18,
    );
  if (y === 0 || y === 17) patch(x, z, h * 0.79, h * 0.54, shade, y + 0.017);
  else if (abs(x) < 18)
    part(
      plane,
      x,
      y + 0.024,
      z,
      h * 0.62,
      h * 0.68,
      1,
      shade,
      0,
      0,
      -pi / 2 + 0.3805,
    );
  block(x, z, h * 0.13, h * 0.13);
}
for (let i = 0; i < 300; i++) {
  let x = (rnd() - 0.5) * 150,
    z = rnd() * 139 - 94;
  if (abs(x) > 29 || z > 31 || z < -77) {
    const h = 7 + rnd() * 16;
    if (!(z > 28 && z < 60 && abs(x) < 21)) tree(x, z, h); // keep the south ridge clear
  }
}
for (let i = 0; i < 115; i++) {
  let x = (rnd() > 0.5 ? 1 : -1) * (4 + rnd() * 24),
    z = -20 - rnd() * 39;
  if (abs(x + 10) > 2.8 && (z > -55 || abs(x) > 9)) tree(x, z, 3 + rnd() * 10);
}
const stone = new T.DodecahedronGeometry(0.5, 0);
for (let i = 0; i < 154; i++) {
  let v = -20 - ((i * 13.774) % 39),
    u = (i % 2 ? 1 : -1) * (3.4 + abs(sin(i * 16.32)) * 9),
    a = 0.18 + abs(sin(i * 17)) ** 4 * 1.55;
  if (abs(u + 10) < 2) continue;
  part(
    stone,
    u,
    height(v) - 0.13,
    v,
    a * 1.18,
    a * 0.86,
    a,
    0x536271,
    i * 0.87,
    0.2,
    0.3,
  );
  part(
    stone,
    u,
    height(v) + a * 0.14,
    v,
    a * 1.14,
    a * 0.54,
    a,
    0xcfdff0,
    i * 0.87,
    0.2,
    0.3,
  );
  part(
    plane,
    u,
    height(v) + 0.026,
    v,
    a * 2.9,
    a * 2.2,
    1,
    shade,
    0,
    0,
    -pi / 2 + 0.3805,
  );
}
for (let i = 0; i < 135; i++) {
  let v = -19.5 - i * 0.305;
  for (let u of [-0.91, 0.91])
    part(
      plane,
      u + 0.13 * sin(v * 0.5),
      height(v) + 0.017,
      v,
      0.38,
      0.75,
      1,
      shade,
      0,
      0,
      -pi / 2 + 0.3805,
    );
}
for (let x of [0, -10, 10]) {
  box(x, -0.1, -13, 3.9, 0.23, 10.4, 0xc1d7e9);
  for (let a of [-1, 1]) {
    let X = x + 1.85 * a;
    block(X, -13, 0.13, 10);
    for (let j = 0; j <= 10; j++) box(X, 0.55, -8 - j, 0.14, 1.1, 0.14, dark);
    for (let y of [0.35, 0.98, 1.05])
      box(X, y, -13, 0.17, 0.08, 10.3, y > 1 ? snow : dark);
  }
}
function lamp(x, z) {
  let y = height(z);
  rod(x, y + 1.56, z, 0.086, 3.12, dark);
  rod(x, y + 0.32, z, 0.18, 0.64, dark);
  rod(x, y + 3.13, z, 0.44, 0.09, dark);
  rod(x, y + 3.39, z, 0.32, 0.47, amber);
  rod(x, y + 3.65, z, 0.55, 0.1, dark);
  ball(x, y + 3.73, z, 0.56, 0.19, 0.56, snow);
  for (let a of [-1, 1])
    for (let b of [-1, 1])
      rod(x + a * 0.135, y + 3.39, z + b * 0.135, 0.025, 0.48, dark);
  halo(x, y + 3.4, z, 2.5);
  block(x, z, 0.16, 0.16);
  if (!y || y === 17) {
    patch(x, z, 6, 6, pool, y + 0.021);
    patch(x, z, 1.5, 1.5, shade, y + 0.026);
  }
}
for (let [x, z] of [
  [-4, 6],
  [6.35, 4.65],
  [-4.1, -7],
  [2, -7],
  [-12, -6],
  [2, -19],
  [-2, -30],
  [2, -42],
  [-2, -54],
  [3, -63],
  [-6, 14.9],
  [6, 14.9],
])
  lamp(x, z);

function label(str) {
  return basic(0xffffff, {
    map: texture(768, 128, (c) => {
      c.fillStyle = "#172630";
      c.fillRect(0, 0, 768, 128);
      c.strokeStyle = "#ecc98a";
      c.lineWidth = 3;
      c.strokeRect(7, 7, 754, 114);
      c.fillStyle = "#ffe4b7";
      c.font = "62px Georgia";
      c.textAlign = "center";
      c.fillText(localize(str), 384, 84, 740);
    }),
  });
}
let boards = ["#9b342d", "#d3ad69", "#465e64", "#e1dbc7", "#7c4239"].map(
  (col) =>
    lit(0xffffff, {
      map: texture(512, 512, (c, w, h) => {
        c.fillStyle = col;
        c.fillRect(0, 0, w, h);
        for (let j = 0; j < 512; j += 12) {
          c.fillStyle = "#100e1855";
          c.fillRect(j, 0, 2, h);
          c.fillStyle = "#ffffff30";
          c.fillRect(j + 2, 0, 1, h);
        }
        noise(c, w, h);
      }),
    }),
);
let glass = Array.from({ length: 6 }, (_, k) =>
  basic(0xffffff, {
    map: texture(128, 192, (c) => {
      let g = c.createLinearGradient(0, 0, 0, 192);
      g.addColorStop(0, k < 4 ? "#ad6234" : "#8192a8");
      g.addColorStop(0.57, k < 4 ? "#ffdd9d" : "#233346");
      g.addColorStop(1, k < 4 ? "#ef984a" : "#354054");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 192);
      for (let j = 0; j < 25; j++) {
        c.fillStyle = "#311b1755";
        c.fillRect(rnd() * 128, 190 - rnd() * 24, 5 + rnd() * 15, 25);
      }
      for (let j = 0; j < 18; j++) {
        c.fillStyle = "#38212a33";
        c.fillRect(j % 2 ? rnd() * 24 : 104 + rnd() * 24, 0, 4, 192);
      }
    }),
  }),
);
boards[0] = lit(0xffeddf, { map: scans[2] });
boards[4] = lit(0xc4b4a5, { map: scans[2] });
function house(x, z, k, name, h = 6) {
  let wall = boards[k],
    trim = 0xf0e9d9;
  block(x, z, 8, 8);
  patch(x, z, 15, 16);
  box(x, h / 2, z, 8, h, 8, wall);
  box(x, 0.26, z, 8.1, 0.52, 8.1, 0x535460);
  box(x, h, z, 5.66, 5.66, 7.98, wall, 0, pi / 4);
  for (let a of [-1, 1]) {
    box(x + a * 2.21, h + 1.83, z, 6.4, 0.22, 9, dark, 0, (-a * pi) / 4);
    box(x + a * 2.21, h + 2.02, z, 6.5, 0.26, 9.1, snow, 0, (-a * pi) / 4);
    for (let b of [-1, 1])
      box(x + a * 3.94, h / 2, z + b * 3.94, 0.23, h, 0.23, trim);
  }
  box(x + 1.85, h + 2.4, z - 1, 0.72, 3.7, 0.75, wood);
  box(x + 1.85, h + 4.31, z - 1, 0.88, 0.16, 0.9, snow);
  for (let j = 0; j < 4; j++) {
    let r = (j * pi) / 2;
    function piece(u, y, v, w, H, d, m) {
      box(
        x + cos(r) * u + sin(r) * v,
        y,
        z - sin(r) * u + cos(r) * v,
        w,
        H,
        d,
        m,
        r,
      );
    }
    function win(u, y) {
      let m = glass[Math.floor(rnd() * 6)];
      piece(u, y, 4.04, 1.42, 1.85, 0.13, trim);
      piece(u, y, 4.12, 1.2, 1.6, 0.05, m);
      piece(u, y, 4.16, 0.065, 1.6, 0.04, wood);
      for (let t of [-0.27, 0.27])
        piece(u, y + t, 4.16, 1.23, 0.052, 0.04, wood);
      piece(u, y - 0.89, 4.17, 1.58, 0.12, 0.35, snow);
      if (m === glass[0] || m === glass[1])
        halo(
          x + cos(r) * u + sin(r) * 4.24,
          y,
          z - sin(r) * u + cos(r) * 4.24,
          3.5,
        );
    }
    for (let u of [-2.55, 0, 2.55]) {
      if (u || j === 2) win(u, 1.69);
      if (h >= 6) win(u, h - 1.48);
    }
    if (j % 2 === 0) win(0, h + 1.52);
    if (j !== 2) {
      piece(0, 1.25, 4.06, 1.65, 2.5, 0.15, trim);
      piece(0, 1.18, 4.16, 1.4, 2.36, 0.09, dark);
      piece(0, 1.72, 4.23, 0.96, 0.85, 0.05, glass[1]);
      piece(0, 0.13, 4.35, 2, 0.26, 0.8, snow);
      if (name) piece(0, 3.15, 4.16, 3.5, 0.6, 0.14, label(name));
    }
    piece(0, h - 0.11, 4.04, 8, 0.18, 0.16, trim);
    for (let i = 0; i < 10; i++)
      piece(rnd() * 8 - 4, 0.04, 4.5, 1.1, 0.12 + rnd() * 0.22, 0.7, snow);
  }
}
house(-11, -2, 0, "B A K E R I");
house(12, -2, 1, "K A F F E");
house(-12, 10, 2, "B Ø K E R", 4);
house(13, 10, 4, "H O T E L L", 7);
for (let i = -2; i <= 2; i++) house(i * 10, 24, (i + 3) % 5, "", i % 2 ? 4 : 6);
for (let a of [-1, 1])
  for (let i = 0; i < 3; i++) house(a * 23, i * 10 - 3, (i + 2) % 5, "", 4);
for (let t of [
  [-6.8, -4.8, 8],
  [6, -5, 9],
  [6.8, 8, 6],
  [-6, 14, 9],
  [-17, 3, 12],
  [4, 20, 6],
  [-15, -7, 7],
  [-5, -19, 6],
  [7, -19, 10],
])
  tree(...t);
// South slope to the ridge lookout: a lane through the house row, a fence, trees and a bench.
for (let [u, v, h] of [[-13, 33, 8], [-16, 38, 10], [12, 34, 9], [15, 42, 8], [-15, 45, 9], [10, 46, 7], [-17, 30, 7], [17, 31, 9]]) tree(u, v, h);
for (let v = 30; v <= 44; v += 2) for (let a of [-1, 1]) rod(-5 + a * 1.35, height(v) + 0.45, v, 0.08, 0.9, wood);
box(-5, height(44) + 0.45, 45.6, 2.6, 0.12, 0.7, wood);
for (let a of [-1, 1]) box(-5 + a * 1.1, height(44) + 0.22, 45.6, 0.12, 0.44, 0.6, dark);
box(-7.2, height(43) + 0.9, 43, 0.12, 1.8, 0.12, dark);
box(-7.2, height(43) + 1.75, 43, 1.7, 0.5, 0.08, label("SOUTH RIDGE"));
// Vemork power hall on the west bank, with penstocks down the slope.
box(-16.5, 2.6, -25.5, 5.6, 5.2, 8.5, 0x8c5a46);
box(-16.5, 5.35, -25.5, 6, 0.4, 8.9, snow);
box(-13.68, 3.6, -25.5, 0.08, 0.7, 4.2, label("V E M O R K"));
for (let j = 0; j < 4; j++) box(-13.66, 1.9, -28.4 + j * 1.95, 0.05, 1.7, 0.9, 0x7fa7c2);
block(-16.5, -25.5, 5.6, 8.5);
for (let a of [-17.6, -15.4]) {
  const z1 = -30, z2 = -52, y1 = 1, y2 = height(z2) + 0.6, L = hypot(z2 - z1, y2 - y1);
  part(pole, a, (y1 + y2) / 2, (z1 + z2) / 2, 0.42, L, 0.42, 0x50606c, 0, 0, Math.atan2(y2 - y1, z1 - z2) - pi / 2);
}
box(-14.2, 0.5, -20.3, 3, 1, 0.12, dark);
const strings=[],festive=basic(0xffdb9a);
const generator=prop('generator',S,-4.65,0,3.88,1.15,.25);block(-4.65,3.88,1.05,.72);
for (let z of [-3, 5, 15]) {
  let f = (x) => 4.15 + x * x * 0.031;
  for (let i = -14; i <= 14; i++) {
    let x = i * 0.5,
      y = f(x);
    box(x, y, z, 0.52, 0.023, 0.023, dark, 0, Math.atan(0.062 * x));
    rod(x, y - 0.073, z, 0.036, 0.15, dark);
    ball(x, y - 0.17, z, 0.09, 0.13, 0.09, festive);
    strings.push(halo(x, y - 0.17, z, 0.78));
  }
}
for (let x of [-4.7, 4.7]) {
  let z = 1;
  block(x, z + 0.15, 2, 0.86, 0.86);
  patch(x, z, 4, 1.8);
  prop('bench',S,x,0,z+.19,[2.08,1.08,.75]);
}
for (let i = 0; i < 260; i++) {
  let x = rnd() * 40 - 20,
    z = rnd() > 0.5 ? -7.8 : -18.4;
  if (abs(x) > 2.3 && abs(x + 10) > 2.3)
    ball(x, 0, z, 1 + rnd() * 2, 0.3 + rnd() * 0.75, 1.3, snow);
}
for (let a of [-1, 1])
  for (let j = 0; j < 18; j++)
    patch(a * (6.8 + rnd() * 0.9), j - 6, 4 + rnd() * 4, 5, shade, 0.016);
let track = basic(0x8398b4, {
  transparent: true,
  opacity: 0.52,
  map: radial("255,255,255"),
  depthWrite: false,
});
for (let j = 0; j < 4; j++)
  for (let i = 0; i < 55; i++) {
    let z = 16 - i * 0.43,
      x = j * 0.56 - 1 + sin(z * 0.33 + j) * 0.65 + (i % 2) * 0.21;
    patch(x, z, 0.23, 0.46, track, 0.027);
  }

for (let i = 0; i < 98; i++) {
  let z = -19.3 - i * 0.43,
    x = 0.48 * sin(z * 0.34) + (i % 2) * 0.23;
  part(
    plane,
    x,
    height(z) + 0.023,
    z,
    0.24,
    0.43,
    1,
    track,
    0,
    0,
    -pi / 2 + 0.3805,
  );
}
let people = photo("PEOPLE"),
  locals = [
    [
      -2.35,
      3,
      "Astrid",
      "Baker",
      "Ingrid! See the pale circle in the snow? That’s where we used to take our coffee. The mirrors lost their bearings last night. Find Eirik across the river. He was up there before dawn.",
    ],
    [
      3.2,
      -20.4,
      "Eirik",
      "Technician",
      "The lamps mark the climb. At the top, stand by the three posts and tilt each mirror until the light turns gold. The west one needs to look down low.",
    ],
    [
      -8.9,
      -7,
      "Liv",
      "Photographer",
      "I took the same picture every morning last winter. The centre mirror sits high, the east one halfway. See those lights through the trees? Both bridges lead to the trail.",
    ],
  ];
let faces = locals.map(([x, z], i) => {
  let t = people.clone();
  t.repeat.x = 1 / 3;
  t.offset.x = i / 3;
  t.needsUpdate = true;
  let h = i === 1 ? 1.88 : 1.78;
  let a = make(
    plane,
    basic(0xe1ebff, { map: t, alphaTest: 0.62 }),
    x,
    h / 2 - 0.01,
    z,
  );
  a.scale.set(h * 0.5, h, 1);
  return a;
});
let mirrors = [],
  levels = [1, 0, 2],
  correct = [0, 2, 1],
  names = ["West", "Centre", "East"],
  angles = ["Low", "Middle", "High"],
  litUp = false,
  done = false;
const startMirrorYaw=[1,0,-1];
const mirrorYaw=i=>state.festival?.yaw?.[i]??(litUp?0:startMirrorYaw[i]);
const landing=(i,drift=0)=>mirrorLanding(i,levels[i],correct[i],mirrorYaw(i),drift);
const aligned=i=>mirrorOnTarget(landing(i));
const allAligned=()=>mirrors.every((_,i)=>aligned(i));
for (let i = 0; i < 3; i++) {
  let x = (i - 1) * 6,
    z = -68;
  rod(x, 18.8, z - 1.12, 0.35, 3.6, dark);
  box(x, 20.6, z - 0.63, 0.3, 0.3, 1.14, dark);
  block(x, z - 0.35, 1.4, 2.3);
  patch(x, z, 6, 4, shade, 17.02);
  box(x, 17.32, z - 0.52, 1, 0.64, 1.94, 0x697785);
  let g = new T.Group();
  g.position.set(x, 20.6, z);
  S.add(g);
  for (let side of [-1, 1]) {
    box(x + side * 2.1, 18.2, z - 1.16, 0.12, 2.25, 0.15, 0x485468);
    box(
      x + side * 1.14,
      18.4,
      z - 1.13,
      0.115,
      3,
      0.11,
      0x657182,
      0,
      -side * 0.83,
    );
    box(x + side * 2.1, 17.14, z - 1.16, 0.68, 0.32, 0.7, 0x6e7b89);
  }
  box(x, 19.42, z - 1.15, 5.15, 0.15, 0.18, 0x464b58);
  let reflection = sky.clone();
  reflection.repeat.set(0.23, -0.34);
  reflection.offset.set(0.11 + i * 0.19, 0.54);
  reflection.needsUpdate = true;
  let frame = make(cube, lit(0x525961), 0, 0, 0, g);
  frame.scale.set(5.34, 3.38, 0.18);
  for (let a = 0; a < 4; a++)
    for (let b = 0; b < 2; b++) {
      let t = reflection.clone();
      t.repeat.set(0.057, 0.17);
      t.offset.x += a * 0.057;
      t.offset.y += b * 0.17 - 0.06;
      t.needsUpdate = true;
      make(plane, chrome, 1.3 * (a - 1.5), 1.6 * (b - 0.5), 0.1, g).scale.set(
        1.27,
        1.57,
        1,
      );
    }
  let light = basic(0x93ceff);
  box(x, 17.92, z, 0.6, 1.2, 0.34, dark);
  box(x, 18.38, z + 0.2, 0.45, 0.14, 0.1, light);
  let flare = halo(x, 20.7, z + 0.8, 7);
  flare.visible = false;
  mirrors.push({ x, z, g, light, flare });
}
let sunshine = make(
  plane,
  basic(0xffe09a, {
    map: radial("255,239,176"),
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  }),
  0,
  0.047,
  5,
);
sunshine.rotation.x = -pi / 2;
sunshine.scale.set(14, 13, 1);
sunshine.visible = false;
let rays = new T.Group();
S.add(rays);
rays.visible = false;
for (let i = 0; i < 3; i++) {
  let start = new T.Vector3((i - 1) * 6, 20.65, -67),
    end = new T.Vector3(0, 0.1, 5),
    dir = start.clone().sub(end);
  let beam = make(
    new T.CylinderGeometry(1.4, 3.45, dir.length(), 48, 1, true),
    basic(0xffbe57, {
      transparent: true,
      opacity: 0.093,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
    }),
    0,
    0,
    0,
    rays,
  );
  beam.position.lerpVectors(start, end, 0.5);
  beam.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
}
let ring = make(
  new T.RingGeometry(3.46, 3.54, 96),
  basic(0x8196ac, { transparent: true, opacity: 0.46 }),
  0,
  0.035,
  5,
);
ring.rotation.x = -pi / 2;
let warm = new T.PointLight(0xffb351, 0, 13);
warm.position.set(0, 4, 5);
S.add(warm);
for (let [m, b] of batches)
  for (let [g, list] of b) {
    let a = new T.InstancedMesh(g, m, list.length);
    list.forEach((v, i) => a.setMatrixAt(i, v));
    S.add(a);
  }
let dust = new T.BufferGeometry(),
  flakes = new Float32Array(3600);
for (let i = 0; i < flakes.length; i++) flakes[i] = rnd() * 26 - 13;
dust.setAttribute("position", new T.BufferAttribute(flakes, 3));
let flurry = new T.Points(
  dust,
  new T.PointsMaterial({
    map: radial("255,255,255"),
    transparent: true,
    opacity: 0.88,
    size: 0.062,
    depthWrite: false,
  }),
);
S.add(flurry);
let x = 0,
  z = 11,
  yaw = 0,
  pitch = 0.035,
  keys = {},
  drag = false,
  time = 0,
  met = new Set(),
  near = null,
  target,
  modal = "",
  audio,
  volume,
  muted = true,
  toastTimer;
let panel = $("panel"),
  hint = $("prompt"),
  mark = $("marker");
function sound() {
  if (!audio) {
    audio = new AudioContext();
    volume = audio.createGain();
    volume.connect(audio.destination);
    let b = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = rnd() - 0.5;
    let s = audio.createBufferSource(),
      f = audio.createBiquadFilter();
    s.buffer = b;
    s.loop = true;
    f.frequency.value = 360;
    s.connect(f);
    f.connect(volume);
    s.start();
  }
  muted = !muted;
  volume.gain.value = muted ? 0 : 0.34;
  music.start();
  if (muted) hushVoice();
  $("wave").setAttribute(
    "d",
    muted ? "M17 9L22 15M22 9L17 15" : "M16 8Q20 12 16 16M19 5Q26 12 19 19",
  );
  chime(440);
}
function chime(hz) {
  if (muted) return;
  let o = audio.createOscillator(),
    g = audio.createGain();
  o.frequency.value = hz;
  g.gain.value = 0.27;
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 1.8);
  o.connect(g);
  g.connect(volume);
  o.start();
  o.stop(audio.currentTime + 2);
}
$("sound").onclick = sound;
$("book").onclick = journal;
const scripts = require("./dialogue.json");
const albumTrail = require("./mystery.json");
let lookBeforeTalk;
function trailTarget() {
  let n = state.trail;
  if (n > 0 && n < albumTrail.length) return albumTrail[n].who;
}
function dialoguesKey(e) {
  if (modal !== "dialogue") return false;
  e.preventDefault();
  let options = [...panel.querySelectorAll("button.reply")],
    index = options.indexOf(document.activeElement);
  if (e.code === "Escape") close();
  else if (e.code === "ArrowDown" || e.code === "ArrowUp")
    options[
      (index + (e.code === "ArrowDown" ? 1 : -1) + options.length) %
        options.length
    ].focus();
  else if (["Enter", "Space", "KeyE"].includes(e.code))
    options[max(0, index)]?.click();
  else if (/^(Digit|Numpad)[1-9]$/.test(e.code))
    options[Number(e.code.slice(-1)) - 1]?.click();
  return true;
}
let answerPage=0,lastQuestion=null;
function limitAnswers(page){
 if(!panel.classList.contains('conversation')||panel.classList.contains('directory'))return;
 const question=panel.querySelector('p'),choices=[...panel.querySelectorAll(':scope > button')];
 if(!question||!choices.length)return;
 if(question!==lastQuestion){answerPage=0;lastQuestion=question}
 const pages=Math.ceil(choices.length/4);
 answerPage=Math.max(0,Math.min(pages-1,page??answerPage));
 let nav=panel.querySelector('.answerNav');
 if(!nav){
   nav=document.createElement('nav');nav.className='answerNav';
   nav.innerHTML='<a href="#" aria-label="Previous replies">‹</a><span></span><a href="#" aria-label="Next replies">›</a><a href="#" aria-label="End conversation">Esc　×</a>';
   panel.prepend(nav);
   [...nav.querySelectorAll('a')].forEach((a,i)=>a.onclick=e=>{e.preventDefault();if(i===2)close();else limitAnswers(answerPage+(i?1:-1))})
 }
 nav.querySelector('span').textContent=pages>1?(answerPage+1)+' / '+pages:'';
 const links=nav.querySelectorAll('a');links[0].hidden=links[1].hidden=pages===1;
 links[0].style.opacity=answerPage?1:.3;links[1].style.opacity=answerPage<pages-1?1:.3;
 choices.forEach((b,i)=>{
   b.hidden=Math.floor(i/4)!==answerPage;
   let tag=b.querySelector('kbd');
   if(!tag){tag=document.createElement('kbd');b.prepend(tag)}
   tag.textContent=i%4+1;b.classList.add('reply');
 });
 if(page!==undefined){panel.scrollTop=0;choices[4*answerPage]?.focus({preventScroll:true})}
}
new MutationObserver(()=>limitAnswers()).observe(panel,{childList:true});
function replyKey(e){
 if(!modal||!panel.classList.contains('conversation')||panel.classList.contains('directory')||e.target?.tagName==='INPUT')return false;
 const opts=[...panel.querySelectorAll(':scope > button:not([hidden])')],idx=opts.indexOf(document.activeElement);
 if(!opts.length)return false;
 e.preventDefault();
 if(e.code==='Escape')close();
 else if(e.code==='ArrowLeft'||e.code==='ArrowRight')limitAnswers(answerPage+(e.code==='ArrowLeft'?-1:1));
 else if(e.code==='ArrowUp'||e.code==='ArrowDown')opts[(idx+(e.code==='ArrowUp'?-1:1)+opts.length)%opts.length]?.focus();
 else if(/^(Digit|Numpad)[1-4]$/.test(e.code))opts[+e.code.slice(-1)-1]?.click();
 else if(['Enter','Space','KeyE'].includes(e.code))opts[max(0,idx)].click();
 else if(e.code==='KeyI'&&modal==='festival'||['KeyN','KeyX'].includes(e.code)&&modal==='patrol')close();
 return true
}
function handbookKey(e){
 if(!modal&&(e.code==='Slash'||e.code==='F1'||e.key==='?')){e.preventDefault();equipment.inventory('keys');return true}
 if(modal!=='handbook')return false;
 if(e.code==='Escape'||e.code==='KeyK'&&$('toolGrid')||(e.code==='Slash'||e.code==='F1')&&$('keyGrid')){close();keys={};return true}
 if(e.code==='KeyK'||e.code==='Slash'){equipment.inventory(e.code==='Slash'?'keys':'bag');return true}
 if(e.code==="Tab")return true;
 e.preventDefault();
 const key=e.code.replace(/^Key|^Digit/,'').replace(/(Left|Right)$/,'').replace('Arrow','Arrows');
 panel.querySelectorAll('[data-bind]').forEach(b=>{
   if(b.dataset.bind.split(' ').includes(key)||e.code.startsWith('Arrow')&&b.dataset.bind==='Arrows'){
     b.classList.add('pressed');setTimeout(()=>b.classList.remove('pressed'),550)
   }
 });return true
}

function talkTo(i) {
  if(i===1&&!litUp){patrol.event('conversation',{local:i});return challenge.checkRidge()}
  if (driving) speed = 0;
  else {
    lookBeforeTalk = [yaw, pitch];
    let [u, v] = locals[i];
    yaw =
      Math.atan2(u - x, z - v) +
      (C.aspect > 1.2 ? Math.atan(0.23 * C.aspect) : 0);
    pitch = Math.atan2(
      height(v) - height(z) - 0.35,
      max(1, hypot(u - x, v - z)),
    );
  }
  const d = scripts[i],
    person = locals[i],
    m = state.friends[i],
    first = !met.has(i),
    j = cfg.jobs.find((j) => j.id === d.job);
  met.add(i);patrol.event("conversation",{local:i});
  modal = "dialogue";
  panel.className = "conversation";
  panel.hidden = false;
  document.body.classList.add("speaking");
  $("toast").hidden = true;
  drag = false;
  function show(line, options = [], back = true) {
    panel.replaceChildren();
    const head = document.createElement("div");
    head.className = "speaker";
    const avatar = document.createElement("canvas");
    avatar.width = avatar.height = 200;
    let image = people.image,
      w = image.width / 3;
    avatar
      .getContext("2d")
      .drawImage(
        image,
        (i + 0.5) * w - w * 0.31,
        0,
        w * 0.62,
        w * 0.62,
        0,
        0,
        200,
        200,
      );
    head.append(avatar);
    let title = document.createElement("div");
    title.innerHTML =
      "<small>" +
      person[3] +
      "　·　" +
      (m.choice != null ? "Friend" : m.clue ? "Familiar" : "Local") +
      "</small><h2>" +
      person[2] +
      "</h2>";
    head.append(title);
    panel.append(head);
    let speech = document.createElement("p");
    speech.textContent = line;
    panel.append(speech);
    talk(person[2], line);
    let label = document.createElement("small");
    label.textContent = "Ingrid";
    panel.append(label);
    if (back)
      options.push(["Can I ask you something else?", () => root(false)]);
    if(options.length<4)options.push(['See you around.',close]);
    for (let [n, [text, act]] of options.entries()) {
      let el = document.createElement("button");
      el.className = "reply";
      let key = document.createElement("kbd");
      key.textContent = n + 1;
      el.append(key, document.createTextNode(text));
      el.onclick = () => {
        chime(320 + n * 24);
        act();
        save();
      };
      panel.append(el);
    }
    let tip = document.createElement("div");
    tip.className = "tips";
    tip.textContent =
      "Choose a reply　 ·　 ↑ ↓   E   or click　　　 Esc   Leave";
    panel.append(tip);
    panel.scrollTop = 0;
    panel.querySelector("button").focus({ preventScroll: true });
    save();
  }
  function story() {
    if (m.choice != null) return show(d.answers[m.choice][2]);
    show(
      d.story,
      d.answers.map(([text, line], n) => [
        text,
        () => {
          m.choice = n;
          show(line);
        },
      ]),
    );
  }
  function request() {
    if (job()?.id === j.id)
      return show(
        "You’re on the list, Ingrid. Your next stop is marked on the map. " +
          stepTarget().action +
          ".",
      );
    if (state.completed.includes(j.id)) return show(d.thanks);
    if (job()) return show("Finish your current job first. I can wait.");
    if (state.rep < j.rep)
      return show(
        "I’ve promised the crew a reliable courier. Try a shift for Astrid or Liv first, then come back with " +
          j.rep +
          " reputation.",
      );
    show(d.offer, [
      [
        "Count me in.  ·  " + j.pay + " kr",
        () => {
          state.active = { id: j.id, index: 0 };
          show(
            "Thanks, Ingrid. I’ve marked it on your map. " +
              stepTarget().action +
              ".",
            [["I’m on my way.", close]],
            false,
          );
        },
      ],
      ["Maybe another time.", () => root(false)],
    ]);
  }
  function mystery(t) {
    let accept = (alt) => {
      state.trail++;
      if (state.trail === albumTrail.length) {
        state.display = alt ? "Liv’s exhibition" : "the bakery clock";
        state.rep++;
        chime(740);
      }
      show(
        (alt ? t.alternative : t.reply) +
          (state.display ? "   (+1 reputation)" : ""),
      );
    };
    let opts = [[t.yes, () => accept(false)]];
    if (t.other) opts.push([t.other, () => accept(true)]);
    show(t.line, opts);
  }
  function root(greeting) {
    let text = !greeting
      ? "Of course. What’s on your mind?"
      : state.completed.includes(j.id)
        ? d.thanks
        : litUp
          ? d.sun
          : first
            ? d.hello
            : m.choice != null
              ? d.answers[m.choice][2]
              : d.again;
    let options = [
      [
        d.question,
        () => {
          m.clue = true;
          show(d.answer, [[d.follow, () => show(d.detail)]]);
        },
      ],
      [
        m.choice == null ? d.personal : "Remember our last conversation?",
        story,
      ],
    ];
    let t = albumTrail[state.trail];
    if (t?.who === i) options.push([t.ask, () => mystery(t)]);
    if (state.display)
      options.push([
        "What happened to Signe’s photo?",
        () =>
          show(
            state.display === "Liv’s exhibition"
              ? "It’s in Liv’s exhibition. Eirik brought the hat along for the opening."
              : "It’s by the bakery clock. Someone left a little accordion made of paper underneath it.",
          ),
      ]);
    options.push([
      job()?.id === j.id
        ? "What’s next on my job?"
        : state.completed.includes(j.id)
          ? "How did the job turn out?"
          : "Do you need a hand today?",
      request,
    ]);
    if (state.tank <= 8)
      options.unshift([
        "Where can I find fuel?",
        () =>
          show(
            "Look for red cans at the hotel, the north bank, the lookout or the summit. You can carry a spare. Press V by the cans, then V beside the sled.",
            [
              [
                "Mark the nearest supply.",
                () => {
                  close();
                  mobility.findFuel();
                },
              ],
            ],
          ),
      ]);
    options.push(["How can I help with the trail signs?",()=>patrol.call(i)]);
    options.push([equipment.option(i), () => equipment.talk(i, show)]);
    options.push([
      "Can we talk about the light bench?",
      () => show(study.advice(i)),
    ]);
    if (i === 2 && state.winter.phase === "photo") {
      text = "Ingrid, the case! Did you get the print out?";
      options.unshift([
        "Give Liv the photograph.",
        () => {
          state.winter.phase = "shown";
          state.rep++;
          exhibit.visible = true;
          save();
          chime(730);
          show(
            "There it is. See how the people crowd into that little oval of sunshine? In 2005, local artist Martin Andersen revived an old idea. In 2013, three tracking mirrors finally lit the square. I’ll hang this by the café. Come and see.",
            [
              [
                "What keeps the light in the square?",
                () =>
                  show(
                    "The sun changes position. The mirrors have to turn to keep the reflected light in the same place. Try running the clock on the bench with tracking off.",
                  ),
              ],
            ],
          );
        },
      ]);
    } else if (state.winter.phase !== "shown")
      options.push([
        i === 2
          ? "What happened to your exhibition?"
          : "Have you heard about Liv’s frozen case?",
        () =>
          show(
            [
              "She’s left it on the bench by the snowmobile. A little brass catch, frozen solid. She needs the print for tonight.",
              "Brass warms when it absorbs light. Can you keep a beam on that catch long enough?",
              "My only print is locked inside. Try the light bench by the snowmobile. I’d love to know what you tried, even if it didn’t work.",
            ][i],
            [
              [
                "Mark the bench.",
                () => {
                  state.winter.mark = true;
                  close();
                  save();
                },
              ],
            ],
          ),
      ]);
    else if (i === 2)
      options.push([
        "Where did you put the print?",
        () =>
          show(
            "Outside the café. I left the dates underneath it so people remember how long this took.",
          ),
      ]);
    const words=festival.local(i,show,options,greeting);
    if(words&&!state.completed.includes(j.id)&&!(i===2&&state.winter.phase==='photo')&&(first||litUp||m.choice==null))text=words;
    const important=options.filter(([t])=>/Give Liv|I have the tools|Who else|bakery steps|Can I help with/.test(t));
    show(text,[...important,...options.filter(o=>!important.includes(o))],false);
  }
  root(true);
}

function say(title, body, type = "talk") {
  modal = type;
  { const plain = String(body).replace(/<[^>]+>/g, " "); if (plain.length < 330) talk(title, plain); }
  panel.hidden = false;
  panel.innerHTML =
    "<small>" +
    title +
    "</small><p>" +
    body +
    "</p><div class=row><span><kbd>E</kbd> " +
    (type === "ride" ? "Return to the square" : "Close") +
    "</span>" +
    (type === "ride" ? "<span><kbd>Esc</kbd> Stay here</span>" : "") +
    "</div>";
}
function close() {
  document.body.classList.remove("readingKit");
  if (lookBeforeTalk) {
    [yaw, pitch] = lookBeforeTalk;
    lookBeforeTalk = null;
  }
  document.body.classList.remove("speaking", "mapOpen");
  hushVoice();
  panel.className = "";
  panel.hidden = true;
  modal = "";
}
function journal() {
  if (modal === "work") return;
  if (modal) return close();
  say(
    "Ingrid’s journal  /  " + met.size + " of 3 locals",
    "<b>" +
      goalText() +
      "</b><br>Two bridges cross the Måna. The lamps on the north bank lead up to the three mirrors.<br><br>" +
      [...met]
        .map(
          (i) =>
            locals[i][2] +
            " · " +
            (state.friends[i].clue
              ? scripts[i].note
              : "Ask about the mirrors.") +
            (state.friends[i].choice != null ? "  ♡" : "") +
            "<br>",
        )
        .join("") +
      (state.trail
        ? "<br><b>The accordion player</b><br>" +
          (state.display
            ? "Signe’s portrait is on display at " + state.display + "."
            : albumTrail[state.trail - 1].task) +
          "<br>"
        : "") +
      "<br>WASD to walk · Shift to run · Drag or use arrow keys to look · E to interact · M for sound · B for jobs · F to ride · Space to brake · R to return to town · Shift to run · Space to jump · V for fuel · U to hide controls",
    "journal",
  );
  panel.className = "board";
  btnJournal();
}
function btnJournal() {
  const voice=document.createElement("button");voice.textContent="Winter festival   ·   Talk to Thor   I";voice.onclick=festival.menu;panel.append(voice);
  let radio=document.createElement("button");radio.textContent="Road radio　·　Trail repairs and breakfast run　 N";radio.onclick=patrol.radio;panel.append(radio);
  let b = document.createElement("button");
  b.textContent =
    "Borrowed light　·　" +
    state.study.notes.length +
    " readings　/　View journal";
  b.onclick = () => {
    close();
    study.openNotes();
  };
  panel.append(b);
}
function notify(s) {
  clearTimeout(toastTimer);
  $("toast").hidden = false;
  $("toast").textContent = s;
  toastTimer = setTimeout(() => ($("toast").hidden = true), 2800);
}
function home() {
  patrol.cancel("recalled");
  mobility.reset();
  driving = false;
  speed = 0;
  state.park = [1.05, 7.75, -0.066];
  $("toast").hidden = true;
  x = 0;
  z = 10;
  yaw = 0;
  pitch = -0.1;
  close();
}
function busyHere() { try { return festival.here() } catch (e) { return false } }
function interact() {
  if (modal === "dialogue") return close();
  if (modal) {
    if (modal === "ride") home();
    else close();
    return;
  }
  if (world.act()) return;
  if (near?.type === "valley") return valley.action();
  if (near?.type === "ridgeGate") return challenge.checkRidge();
  if (near?.type === "person" && near.d > 1.7 && festival.here()) return festival.act(); // the object you stand at wins over a neighbour farther away
  if (!near) {
    if (festival.here()) return festival.act();
    if (equipment.use()) return;
    if (!driving) notify("Nothing to use here · follow the gold marker");
    return;
  }
  if (near.type === "exhibit") return visitExhibition();
  if (near.type === "contract") return advance();
  let i = near.i;
  if (near.type === "person") return talkTo(i);
  if (near.type === "finish") {
    if(driving){speed=0;toggleRide()}
    done = true;
    state.cash += cfg.storyPay;
    state.rep++;
    logEvent("Winter sun · +" + cfg.storyPay + " kr · +1 reputation");
    festival.finish();
    return;
  }
  if (litUp) {
    say(
      "The mirrors · Aligned",
      "A pool of sunlight has appeared in the square. Walk back down or return there now.",
      "ride",
    );
    return;
  }
  if(!ridgeUnlocked())return challenge.checkRidge();
  festival.aim(i);
}
function goalText() {
  return done
    ? "Explore Rjukan"
    : litUp
      ? "Stand in the sunlight"
      : !ridgeUnlocked() ? "Investigate the valley · Talk to Eirik" : allAligned() ? "C   Tracking motors" : z < -25 || met.has(1)
        ? "Align the sun mirrors  ·  " +
          mirrors.filter((_,i)=>aligned(i)).length +
          " / 3"
        : met.has(0) || z < -6
          ? "Find Eirik across the river"
          : "Meet Astrid at the bakery";
}
onkeydown = (e) => {
  if(guideDialog?.open)return; // Native film controls and Escape belong to the dialog.
  if(briefingOpen())return; // The opening briefing owns the keyboard until it closes.
  if(autoplay.watching&&!e.demo){autoplay.key(e);return}
  if(e.target?.closest?.('#storyVoice button')&&['Enter','Space'].includes(e.code))return;
  if (!modal && e.code === "KeyU" && !e.repeat) {
    document.body.classList.toggle("clearview");
    return;
  }
  if(!modal&&e.code==="Space")e.preventDefault();
  keys[e.code] = true;
  if (e.repeat) return;
  if(valley.key(e)||handbookKey(e)||replyKey(e)||festival.key(e)||patrol.key(e))return;
  mobility.key(e);
  if (equipment.key(e)) return;
  if (study.key(e)) return;
  if (dialoguesKey(e)) return;
  switch (e.code) {
    case "KeyT":
      if (!modal && nearbyFriend != null) talkTo(nearbyFriend);
      break;
    case "KeyF":
      toggleRide();
      break;
    case "KeyB":
      dispatch();
      break;
    case "KeyE":
      interact();
      save();
      break;
    case "Escape":
      close();
      break;
    case "KeyJ":
      journal();
      break;
    case "KeyM":
      state.soundChosen = true;
      sound();
      break;
    case "KeyR":
      home();
  }
};
onkeyup = (e) => (keys[e.code] = false);
onblur = () => {
  keys = {};
  drag = false;
};
R.domElement.onpointerdown = (e) => {
  if (study.click(e)) return;
  drag = true;
  R.domElement.setPointerCapture(e.pointerId);
};
onpointerup = () => (drag = false);
onpointermove = (e) => {
  if (drag && !modal) {
    yaw += e.movementX * 0.004;
    pitch -= e.movementY * 0.004;
  }
};
function valid(a, b) {
  if (b < ridgeBoundary && b < z && !ridgeUnlocked()) return false;
  if (abs(a) > 19 || b > 47.5 || b < -74 || (b < -61 && abs(a) > 12))
    return false;
  if (b > 19 && b < 28.4 && abs(a + 5) > 0.6) return false;
  if (b < -7.9 && b > -18.1 && min(abs(a), abs(a + 10), abs(a - 10)) > 1.46) return false;
  return !blocks.some(
    ([u, v, w, h, t]) =>
      abs(u - a) < w &&
      abs(v - b) < h &&
      (!t || driving || mobility.feet < t - 0.005),
  );
}
let dial = $("compass");
for (let i = 0; i < 72; i++) {
  let p = document.createElement("span");
  p.textContent =
    i % 9
      ? i % 3
        ? "·"
        : "│"
      : ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][i / 9];
  if (i % 9) p.style.fontSize = "9px";
  dial.append(p);
}
dial.insertAdjacentHTML(
  "beforeend",
  '<span style="left:50%;top:19px;color:#ffda97;font-size:11px">◆</span>',
);
let nearbyFriend;
function ui(fieldDt=0) {
  document.body.classList.toggle("inModal", !!modal);
  $("place").textContent =
    z < -60
      ? "Sun Mirrors"
      : z < -19
        ? "Mountain Trail"
        : z < -8
          ? "Måna River"
          : "Town Square";
  $("goal").textContent = goalText();
  for (let i = 0; i < 72; i++)
    dial.children[i].style.left =
      50 +
      (((((i * 5 - (yaw * 180) / pi) % 360) + 540) % 360) - 180) * 1.35 +
      "%";
  let items = locals.map(([x, z, n], i) => ({
    x,
    z,
    i,
    type: "person",
    action: "Talk to " + n,
    h: 2.2,
  }));
  mirrors.forEach(({ x, z }, i) =>
    items.push({
      x,
      z,
      i,
      type: "mirror",
      action: litUp
        ? "Return to town"
        : names[i] + " · " + localize("Aim mirror"),
      h: 1.8,
    }),
  );
  if (litUp && !done)
    items.push({
      x: 0,
      z: 5,
      type: "finish",
      action: "Feel the sunlight",
      h: 1,
    });
  for (let a of items) a.d = hypot(a.x - x, a.z - z);
  near = items.filter((a) => a.d < 3.3).sort((a, b) => a.d - b.d)[0];
  if(!ridgeUnlocked()&&abs(z-ridgeBoundary)<2&&(!near||near.type==='mirror'))near={type:'ridgeGate',action:'Check the ridge gate',d:abs(z-ridgeBoundary)};
  if(litUp&&!done&&hypot(x,z-5)<1.55)near=items[6];
  target = done
    ? null
    : litUp
      ? items[6]
      : !ridgeUnlocked() ? items[1] : z < -25 || met.has(1)
        ? items.slice(3,6).find((a) => !aligned(a.i))
        : items[met.has(0) || z < -6 ? 1 : 0];
  if (z < -22 && litUp && !done)
    target = { x: 0, z: -18, h: 1.4, d: hypot(x, z + 18) };
  let next = trailTarget();
  if (next != null) target = items[next];
  hudUpdate();
  if (next != null && !job()) {
    $("quest").querySelector("small").textContent = "The accordion player";
    $("goal").textContent = albumTrail[state.trail - 1].task;
  }
  equipment.guide();
  if (
    !job() &&
    !state.kit.guide &&
    state.winter.phase !== "shown" &&
    (state.winter.phase === "photo" ||
      state.winter.mark ||
      state.winter.phase === "ready")
  ) {
    const has = state.winter.phase === "photo",
      [a, b] = has ? locals[2] : [-1.92, 8.7];
    target = { x: a, z: b, d: hypot(x - a, z - b), h: has ? 2.1 : 1.48 };
    $("quest").querySelector("small").textContent = "The frozen photograph";
    $("goal").textContent = has
      ? "Bring the print to Liv"
      : "Thaw the case at the light bench";
  }
  patrol.guide(fieldDt);festival.frame(fieldDt);valley.guide();challenge.frame(modal?0:fieldDt);world.frame(modal?0:fieldDt);
  mobility.hint();
  if (
    exhibit.visible &&
    hypot(x - 6.62, z - 1.15) < 2.65 &&
    near?.type !== "contract"
  )
    near = { type: "exhibit", action: "View Liv’s exhibition" };
  let other = items
    .slice(0, 3)
    .filter((a) => a.d < 3.3 && a !== near)
    .sort((a, b) => a.d - b.d)[0];
  nearbyFriend = other?.i;
  hint.hidden = modal || !near || (driving&&abs(speed)>1);
  panel.hidden = !modal || modal === "lift";
  document.querySelector("footer").style.visibility = modal
    ? "hidden"
    : "visible";
  $("quest").style.visibility = modal ? "hidden" : "visible";
  if (near)
    hint.innerHTML =
      "<kbd>E</kbd> " +
      near.action +
      (other ? "　<kbd>T</kbd> " + other.action : "");
  mark.hidden = !!modal || !target;
  if (!mark.hidden) {
    let v = new T.Vector3(
        target.x,
        height(target.z) + target.h,
        target.z,
      ).project(C),
      a = Math.atan2(target.x - x, z - target.z) - yaw;
    if (cos(a) < 0) v.x = sin(a) > 0 ? 2 : -2;
    mark.style.left = min(96, max(4, 50 + 50 * v.x)) + "%";
    mark.style.top = min(76, max(17, 50 - 50 * v.y)) + "%";
    mark.innerHTML =
      "<i></i>" + (target.d > 4 ? "<br>" + Math.round(target.d) + " m" : "");
  }
}

const cfg = require("./world.json"),
  saveKey = (window.RJ_ENTRY === "festival" || /Rjukan-Festival/i.test(location.pathname)) ? "rjukan.festival.1" : "rjukan.valley.2";
let state = {
    day: 1,
    clock: cfg.start,
    cash: cfg.wallet,
    rep: 0,
    heat: 0,
    completed: [],
    active: null,
    upgrade: false,
    park: [1.05, 7.75, -0.066],
    history: [],
    photos: [],
    friends: [{}, {}, {}],
    trail: 0,
    display: null,
  },
  saved = true;
try {
  let old = autoplay.demo ? null : JSON.parse(localStorage.getItem(saveKey));
  if (old) {
    Object.assign(state, old);
    levels = old.levels;
    met = new Set(old.met);
    done = old.done;
    litUp = old.litUp;
    if (litUp) {
      sunshine.visible = rays.visible = true;
      warm.intensity = 78;
      sun.color.set(0xffd8a1);
      ring.material.color.set(0xffd389);
    }
    if (old.pos) [x, z, yaw, pitch] = old.pos;
  }
} catch {
  saved = false;
}
let driving = !!state.mounted,
  speed = 0,
  elapsed = 0,
  penalty = 0,
  weather,
  engine,
  engineGain,
  lastSave = 0;
const job = () => cfg.jobs.find((j) => j.id === state.active?.id);
function save() {
  // Demo sessions keep everything in memory only.
  if (autoplay.demo) {
    saved = true;
    return;
  }
  try {
    localStorage.setItem(
      saveKey,
      JSON.stringify({
        ...state,
        mounted: driving,
        levels,
        met: [...met],
        done,
        litUp,
        pos: [x, z, ...(lookBeforeTalk ?? [yaw, pitch])],
      }),
    );
    saved = true;
  } catch {
    saved = false;
  }
}
addEventListener("pagehide", save);
function logEvent(str) {
  state.history.unshift("Day " + state.day + " · " + str);
  state.history.length = min(5, state.history.length);
  save();
  notify(str);
}
const flat = (g, m, u, v, w, a, b, c, geo = cube) => {
  let o = make(geo, m.isMaterial ? m : lit(m), u, v, w, g);
  o.scale.set(a, b, c);
  return o;
};
const sled = new T.Group();
S.add(sled);
let paint = new T.MeshPhongMaterial({
    color: 0xcc4520,
    specular: 0xb8896e,
    shininess: 32,
  }),
  rubber = lit(0x161e29),
  steel = lit(0x9baabe),
  rear = basic(0xff4222);
flat(sled, rubber, 0, 0.24, 0.42, 0.49, 0.38, 1.53);
for (let i = 0; i < 13; i++)
  flat(sled, dark, 0, 0.075, -0.28 + i * 0.12, 0.59, 0.09, 0.06);
flat(sled, rear, 0, 0.62, 1.075, 0.42, 0.08, 0.04);
flat(sled, rubber, 0, 1.04, -0.21, 0.89, 0.055, 0.061);
flat(sled, steel, 0, 0.97, -0.22, 0.08, 0.22, 0.08);
for (let a of [-1, 1]) {
  flat(sled, steel, 0.43 * a, 0.32, -0.7, 0.074, 0.53, 0.085).rotation.z =
    0.33 * a;
  flat(sled, rubber, 0.4 * a, 1.04, -0.21, 0.22, 0.085, 0.09);
}
dressSled(sled, paint);
flat(sled, shade, 0, 0.042, 0, 2.8, 3.9, 1, plane).rotation.x = -pi / 2;
flat(sled, steel, 0, 0.935, -0.235, 0.58, 0.04, 0.18);
flat(sled, dark, 0, 1.09, -0.38, 0.34, 0.176, 0.15).rotation.x = -0.55;
let dialCanvas = texture(256, 128, (c) => {}),
  readout = flat(
    sled,
    basic(0xffffff, { map: dialCanvas }),
    0,
    1.131,
    -0.312,
    0.3,
    0.144,
    1,
    plane,
  );
readout.rotation.x = -0.55;
for (let a of [-1, 1]) {
  flat(sled, rubber, a * 0.32, 0.987, -0.73, 0.135, 0.025, 0.42).rotation.x =
    -0.24;
  flat(sled, steel, a * 0.245, 0.991, -0.73, 0.024, 0.027, 0.42).rotation.x =
    -0.24;
  flat(sled, dark, a * 0.32, 1.06, -0.18, 0.06, 0.12, 0.11);
}
for (let i of [-1, 1]) {
  for (let j = 0; j < 7; j++)
    flat(
      sled,
      steel,
      0.42 * i,
      0.36,
      -0.687,
      0.085,
      0.023,
      0.085,
      pole,
    ).position.y += j * 0.034;
  for (let j = 0; j < 6; j++)
    flat(
      sled,
      rubber,
      0.33 * i,
      0.983 - j * 0.014,
      -0.72 - j * 0.051,
      0.175,
      0.038,
      0.024,
    ).rotation.x = -0.24;
  flat(sled, rubber, i * 0.51, 1.068, -0.25, 0.25, 0.104, 0.082).rotation.y =
    0.28 * i;
  flat(
    sled,
    steel,
    i * 0.405,
    1.19,
    -0.411,
    0.024,
    0.38,
    0.025,
    pole,
  ).rotation.z = -0.34 * i;
  flat(sled, rubber, i * 0.466, 1.352, -0.415, 0.238, 0.139, 0.058, sphere);
  flat(sled, chrome, i * 0.466, 1.352, -0.395, 0.218, 0.117, 0.022, sphere);
  for (let j = 0; j < 5; j++)
    flat(
      sled,
      steel,
      i * 0.36,
      0.44,
      0.13 + 0.206 * j,
      0.075,
      0.34,
      0.34,
      pole,
    ).rotation.z = pi / 2;
}
for (let child of sled.children)
  if (child.geometry === cube) {
    let { x: w, y: h, z: d } = child.scale;
    if (Math.min(w, h, d) < 0.04) continue;
    child.geometry = new RoundedBoxGeometry(
      w,
      h,
      d,
      3,
      Math.min(w, h, d) * 0.36,
    );
    child.scale.set(1, 1, 1);
  }
let cars = cfg.traffic.map((def) => {
  const g = roadCar(def.color);
  S.add(g);
  flat(g, shade, 0, 0.035, 0, 5, 3.1, 1, plane).rotation.x = -pi / 2;
  g.rotation.y = def.direction === 1 ? 0 : pi;
  return { g, def, offset: def.offset };
});
let shadows = locals.map(() => {
  let a = make(plane, shade, 0, 0.026, 0);
  a.rotation.x = -pi / 2;
  a.scale.set(1.7, 0.88, 1);
  return a;
});
function updateWorld(dt) {
  elapsed += dt;
  state.clock += dt;
  if (state.clock >= cfg.end) {
    state.clock = cfg.start;
    state.day++;
    state.completed = [];
    notify("Day " + state.day + " · Fresh contracts");
  }
  weather =
    cfg.weather[
      (Math.floor((state.clock - cfg.start) / cfg.weatherMinutes) +
        state.day -
        1) %
        cfg.weather.length
    ];
  let light =
    weather.light *
    (0.68 +
      0.36 * sin((pi * (state.clock - cfg.start)) / (cfg.end - cfg.start)));
  S.children[0].intensity = 1.85 * light;
  sun.intensity = 1.18 * light;
  bg.material.color.setScalar(0.79 + light * 0.23);
  S.fog.density = min(0.027, weather.fog * 0.84);
  flurry.material.opacity = weather.name === "Clear" ? 0.12 : 0.88;
  locals.forEach((l, i) => {
    let route = cfg.routines[i],
      idx = route.findIndex((a) => a[0] > state.clock),
      a = route[idx < 0 ? route.length - 1 : max(0, idx - 1)],
      b = route[idx] || a,
      t = b === a ? 0 : (state.clock - a[0]) / (b[0] - a[0]);
    if(!festival.join(i,dt,l)){l[0] = a[1] + t * (b[1] - a[1]);
    l[1] = a[2] + t * (b[2] - a[2]);}
    let h = height(l[1]);
    faces[i].position.set(
      l[0],
      h + (i === 1 ? 0.93 : 0.88) + (t ? 0.02 * sin(elapsed * 10) : 0),
      l[1],
    );
    shadows[i].position.set(l[0], h + 0.026, l[1]);
    shadows[i].rotation.x = -pi / 2 + (h > 0 ? 0.38 : 0);
  });
  cars.forEach((c) => {
    let { direction: d, speed: v } = c.def,
      u = (c.offset - 28) * d,
      w = 16.85 + d * 0.91;
    if (abs(z - w) > 0.99 || (x - u) * d < 0 || (x - u) * d > 3.5)
      c.offset = (c.offset + dt * v) % 56;
    c.g.position.set((c.offset - 28) * d, 0, w);
  });
  let active = state.active;
  if (active?.left != null) {
    active.left -= dt;
    if (active.left <= 0) {
      state.active = null;
      logEvent("Time expired · Retry from Dispatch");
    }
  }
  if (driving && z > -8 && abs(speed) * 3.6 > cfg.townLimit) {
    if (!state.heat && dt)
      notify("Town limit " + cfg.townLimit + " km/h · Slow down");
    state.heat = min(100, state.heat + dt * 23);
  } else state.heat = max(0, state.heat - dt * 9);
  if (state.heat >= 100) {
    let fee = min(cfg.fine, state.cash);
    state.cash -= fee;
    state.heat = 0;
    speed = 0;
    penalty = 2;
    logEvent("Speeding fine · −" + fee + " kr");
  }
  penalty = max(0, penalty - dt);
  if (elapsed - lastSave > 2) {
    lastSave = elapsed;
    save();
  }
}
function toggleRide() {
  if (!mobility.standing || mobility.feet > 0) return;
  if (modal) return;
  if (driving) {
    if (abs(speed) > 1) return notify("Hold Space to brake before getting off");
    driving = false;patrol.event("dismount",{fuel:state.tank});
    pitch = 0;
    speed = 0;
    for (let a of [pi / 2, -pi / 2, pi, 0]) {
      let u = x + 1.48 * sin(yaw + a),
        v = z - 1.48 * cos(yaw + a);
      if (valid(u, v)) {
        x = u;
        z = v;
        break;
      }
    }
    save();
    return;
  }
  if (hypot(x - state.park[0], z - state.park[1]) > 3.6)
    return notify("Find the orange snowmobile on the radar · R to recall");
  driving = true;patrol.event("mount",{fuel:state.tank});
  [x, z, yaw] = state.park;
  pitch = -0.2;
  speed = 0;
  notify("W / S throttle · A / D steer · Space brake · F exit");
}
function drive(dt, k, f, r) {
  let grip = state.upgrade ? 1.12 : weather.grip,
    limit = cfg.maxSpeed * (state.upgrade ? 1.28 : 1);
  if (!state.tank) {
    speed = 0;
    return;
  }
  speed += f * 8.6 * grip * dt;
  speed = max(-4, min(limit, speed));
  speed =
    Math.sign(speed) *
    max(0, abs(speed) - dt * (k("Space") ? 25 : !f ? 4 : 0.65));
  if (penalty) speed = 0;
  yaw += dt * r * 1.96 * (speed < -0.1 ? -1 : 1);
  let u = x + sin(yaw) * speed * dt,
    v = z - cos(yaw) * speed * dt;
  if (
    valid(u, v) &&
    !cars.some(
      (c) => abs(c.g.position.z - v) < 1.14 && abs(c.g.position.x - u) < 2.2,
    ) &&
    !locals.some(
      (l) =>
        hypot(l[0] - u, l[1] - v) < 0.86 &&
        hypot(l[0] - x, l[1] - z) > hypot(l[0] - u, l[1] - v),
    )
  ) {
    x = u;
    z = v;
  } else speed = 0;
  if (f && abs(speed) > 0.03 && !k("Space")) mobility.burn(dt);
  state.park = [x, z, yaw];
}
function positionRide() {
  let [u, v, r] = state.park;
  sled.position.set(u, height(v) + (v < -8 && v > -18 ? 0.03 : 0), v);
  let slope = v < -19 && v > -61.5 ? 0.38 : 0;
  sled.rotation.set(slope, -r, 0, "XYZ");
  if (driving) {
    let c = dialCanvas.image.getContext("2d");
    c.fillStyle = "#142733";
    c.fillRect(0, 0, 256, 128);
    c.fillStyle = "#fce0a7";
    c.font = "bold 74px Consolas";
    c.fillText(String(Math.round(abs(speed) * 3.6)).padStart(2, "0"), 16, 85);
    c.font = "26px Segoe UI";
    c.fillText(localize("KM/H"), 129, 82);
    c.fillStyle = "#a2eddc";
    c.fillRect(18, 105, (220 * abs(speed)) / 13, 6);
    dialCanvas.needsUpdate = true;
    C.position.set(x - 0.61 * sin(yaw), height(z) + 1.58, z + 0.61 * cos(yaw));
    C.rotation.x += slope * cos(yaw);
  }
  if (audio && !engine) {
    engine = audio.createOscillator();
    engine.type = "triangle";
    engineGain = audio.createGain();
    engine.connect(engineGain);
    engineGain.connect(volume);
    engine.start();
  }
  if (engine) {
    engine.frequency.value = 54 + abs(speed) * 9;
    engineGain.gain.value = driving && state.tank ? 0.21 : 0;
  }
}
function stepTarget() {
  let j = job();
  if (!j) return null;
  let [id, action] = j.steps[state.active.index],
    [u, v] = cfg.places[id];
  return {
    x: u,
    z: v,
    d: hypot(x - u, z - v),
    action,
    h: 1.3,
    type: "contract",
  };
}
function advance() {
  let a = state.active,
    j = job();
  if (!j) return;
  if (j.ride && !driving) return notify("Mount the snowmobile with F");
  if (j.photo || j.steps[a.index][2] === "photo") {
    R.render(S, C);
    let frame = document.createElement("canvas");
    frame.width = 480;
    frame.height = Math.round(480 / C.aspect);
    frame
      .getContext("2d")
      .drawImage(R.domElement, 0, 0, frame.width, frame.height);
    state.photos.unshift({
      src: frame.toDataURL("image/jpeg", 0.8),
      caption: "Day " + state.day + " · " + $("place").textContent,
    });
    state.photos.length = min(6, state.photos.length);
    R.domElement.animate(
      [{ filter: "brightness(3)" }, { filter: "none" }],
      400,
    );
  }
  a.index++;
  chime(560);
  if (a.index >= j.steps.length) {
    patrol.event("delivery",{job:j.id});state.cash += j.pay;
    state.rep++;
    state.completed.push(j.id);
    state.active = null;
    logEvent(j.title + " · +" + j.pay + " kr · +1 reputation");
  } else {
    if (a.index === 1 && j.seconds) a.left = j.seconds;
    logEvent(stepTarget().action);
  }
}
function dispatch() {
  if (modal === "board") return close();
  if (modal) return;
  modal = "board";
  panel.hidden = false;
  panel.className = "board";
  panel.innerHTML = "";
  function html(s) {
    panel.insertAdjacentHTML("beforeend", s);
  }
  function btn(title, sub, price, fn, locked = false) {
    let b = document.createElement("button");
    b.innerHTML =
      "<div><b>" +
      title +
      "</b><br>" +
      sub +
      "</div><strong>" +
      price +
      "</strong>";
    b.disabled = locked;
    b.onclick = fn;
    panel.append(b);
  }
  html(
    "<div class=head><div><small>Day " +
      state.day +
      "　 /　 " +
      state.cash +
      " kr　 /　 Rep " +
      state.rep +
      "</small><h2>Valley dispatch</h2></div><button id=back>Back　 B</button></div>",
  );
  $("back").onclick = close;
  let active = job();
  if (active) {
    html(
      "<small>On assignment · " +
        active.client +
        "</small><h2>" +
        active.title +
        "</h2><p>" +
        active.brief +
        "</p>",
    );
    active.steps.forEach((a, i) =>
      html(
        "<p>" +
          (i < state.active.index
            ? "✓ "
            : i === state.active.index
              ? "◆ "
              : "○ ") +
          a[1] +
          "</p>",
      ),
    );
    btn(
      "Stop tracking job",
      "Progress on this job will be lost. You can retry it.",
      "Cancel",
      () => {
        state.active = null;
        close();
        logEvent("Back to the mirror trail");
      },
    );
  } else {
    html(
      "<p class=meta>Select a job to track it. Your mirror story stays available. New work arrives each morning.</p>",
    );
    cfg.jobs.forEach((j, i) => {
      let reason = state.completed.includes(j.id)
        ? "Complete"
        : state.rep < j.rep
          ? "Rep " + j.rep
          : j.story && !done
            ? "Finish story"
            : "";
      btn(
        j.title + " · " + j.client,
        j.brief,
        reason || j.pay + " kr",
        () => {
          state.active = { id: j.id, index: 0 };
          close();
          logEvent(stepTarget().action);
        },
        !!reason,
      );
    });
  }
  html("<div class=foot><small>Garage & lodging</small></div>");
  if (!state.upgrade)
    btn(
      "Studded track",
      "More grip in storms and 28% higher top speed.",
      cfg.upgradePrice + " kr",
      () => {
        state.cash -= cfg.upgradePrice;
        state.upgrade = true;
        close();
        logEvent("Studded track installed");
      },
      state.cash < cfg.upgradePrice,
    );
  else html("<p>✓ Studded track installed</p>");
  if (!active)
    btn(
      "Sleep until morning",
      "Return to town and refresh paid jobs.",
      "Next day",
      () => {
        state.day++;
        state.clock = cfg.start;
        state.completed = [];
        state.heat = 0;
        home();
        logEvent("New shifts");
      },
    );
  html(
    "<p class=meta>F mount or dismount · Space brake · R return with sled · Town limit " +
      cfg.townLimit +
      " km/h · " +
      (saved ? "Autosaves in this browser" : "Browser storage unavailable") +
      "</p>",
  );
  if (state.photos.length)
    html(
      '<div class=foot><small>Ingrid’s photographs · select to save</small><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' +
        state.photos
          .map(
            (a, i) =>
              '<a style="color:white;text-decoration:none" download="Rjukan-' +
              i +
              '.jpg" href="' +
              a.src +
              '"><img style="width:100%;display:block;border-radius:4px" src="' +
              a.src +
              '">' +
              a.caption +
              "</a>",
          )
          .join("") +
        "</div></div>",
    );
  if (state.history.length)
    html(
      "<div class=foot><small>Recent activity</small>" +
        state.history.join("<br>") +
        "</div>",
    );
  panel.scrollTop = 0;
}
$("dispatch").onclick = dispatch;
const radar = $("radar").getContext("2d");
function mapDraw() {
  let c = radar;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = "#132739";
  c.fillRect(0, 0, 320, 320);
  c.translate(160, 160);
  c.save();
  c.scale(6, 6);
  c.translate(-x, -z);
  function rect(a, b, w, h, color) {
    c.fillStyle = color;
    c.fillRect(a, b, w, h);
  }
  rect(-20, -76, 40, 97, "#314a55");
  rect(-12, -73, 24, 53, "#3c615f");
  rect(-28, 15, 56, 4, "#647885");
  rect(-28, -18, 56, 10, "#397aa3");
  for (let a of [0, -10, 10]) rect(a - 1.65, -18, 3.3, 10, "#b3c6cd");
  rect(-5.6, 19, 1.2, 9.4, "#7f949e");
  rect(-1.3, -64, 2.6, 45, "#68878a");
  for (let [u, v, w, h] of blocks)
    if (w > 3) rect(u - w, v - h, 2 * w, 2 * h, "#84969f");
  for (let a of cars)
    rect(a.g.position.x - 1.5, a.g.position.z - 0.6, 3, 1.2, "#cddbe5");
  for (let l of locals) {
    c.fillStyle = "#a1f0da";
    c.beginPath();
    c.arc(l[0], l[1], 0.83, 0, 7);
    c.fill();
  }
  for (let l of mirrors) rect(l.x - 2.5, l.z - 0.6, 5, 1.2, "#b2cbc9");
  valley.radarLayer(c);
  world.drawTrail(c);
  c.restore();
  function icon(u, v, color, rotate) {
    let a = 6 * (u - x),
      b = 6 * (v - z),
      s = max(1, hypot(a, b) / 136);
    c.save();
    c.translate(a / s, b / s);
    c.rotate(rotate);
    c.fillStyle = color;
    c.strokeStyle = "#182737";
    c.lineWidth = 3;
    c.fillRect(-8, -8, 16, 16);
    c.strokeRect(-8, -8, 16, 16);
    c.restore();
  }
  for (let [u, v] of [
    [4.5, 11.2],
    [-3.7, -19.25],
    [2.8, -45],
    [-4, -62.7],
  ])
    if (hypot(x - u, z - v) < 23) icon(u, v, "#df5342", 0);
  if (!driving) icon(...state.park.slice(0, 2), "#ff7347", 0);
  if (target) icon(target.x, target.z, "#ffdb89", pi / 4);
  c.fillStyle = "white";
  c.font = "bold 22px Segoe UI";
  c.fillText(document.documentElement.lang==='he'?'צ':'N', -8, -131);
  c.rotate(yaw);
  c.beginPath();
  c.moveTo(0, -19);
  c.lineTo(13, 14);
  c.lineTo(0, 9);
  c.lineTo(-13, 14);
  c.closePath();
  c.strokeStyle = "#162638";
  c.lineWidth = 4;
  c.stroke();
  c.fill();
}
const footKeys=document.querySelector('footer .row'),walkKeys=footKeys.innerHTML
let wasRiding=false
function hudUpdate(){
 if(wasRiding!==driving){
 wasRiding=driving
 footKeys.innerHTML=driving?'<span><kbd>W S</kbd> Throttle</span><span><kbd>A D</kbd> Steer</span><span><kbd>Space</kbd> Brake</span><span><kbd>V</kbd> Fuel</span><span><kbd>F</kbd> Exit</span>':walkKeys
 }
  let j = job(),
    a = stepTarget(),
    timer = state.active?.left;
  if (a) {
    target = a;
    if (a.d < 2.55) {
      near = a;
      if (j.ride && driving && !modal) {
        advance();
        near = null;
      }
    }
  }
  $("quest").querySelector("small").textContent = j
    ? j.title + " · " + j.pay + " kr"
    : "The winter sun";
  $("goal").textContent = a
    ? a.action + (timer != null ? " · " + Math.ceil(timer) + "s" : "")
    : goalText();
  let mm = (n) => String(Math.floor(n)).padStart(2, "0");
  $("status").innerHTML =
    "<b>" +
    state.cash +
    " kr</b>　 REP " +
    state.rep +
    "<br>" +
    mm(state.clock / 60) +
    ":" +
    mm(state.clock % 60) +
    "　" +
    weather.name +
    (state.heat
      ? "<br><em>Speed alert　" + Math.ceil(state.heat) + "%</em>"
      : "");
  $("ride").textContent = modal
    ? ""
    : driving
      ? Math.round(abs(speed) * 3.6) +
        " km/h　·　" +
        (z > -8 ? "Limit " + cfg.townLimit + "　·　" : "") +
        "F  Dismount"
      : hypot(x - state.park[0], z - state.park[1]) < 3.6
        ? "I  Thor   ·   N  Radio"
        : "";
  $("radar").hidden = !!modal;
  if (!modal) mapDraw();
}

const study = (() => {
  const init = {
    source: 0,
    power: 70,
    path: 2,
    cover: 0,
    mirror: false,
    angle: 15,
    hour: 700,
    aim: 0,
    track: false,
    cloud: false,
    x: 370,
    y: 383,
  };
  let s = { ...init },
    timer = null,
    notes = [],
    topic = 0,
    before = null;
  const select = ["source", "path", "cover"],
    ranges = ["power", "angle", "hour", "aim"],
    names = {
      source: "source",
      power: "output",
      path: "pipe",
      cover: "cover",
      mirror: "junction mirror",
      angle: "angle",
      hour: "time",
      aim: "mountain aim",
      cloud: "cloud",
      track: "tracking",
      x: "meter",
      y: "meter",
    };
  const fmt = (m) => Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0"),
    round = (n) => Math.round(n * 10) / 10;
  function simulate() {
    const sun = s.hour >= 691 && !s.cloud,
      offset = s.track ? 0 : (s.hour - 700 + s.aim) * 3,
      fed = sun && Math.abs(offset) <= 23;
    let input = [s.power, fed ? 82 : 0, s.power, 0][s.source],
      energy = input * [1, 0.91, 0.53, 0][s.cover],
      walls = [];
    function wall(x, y, a, b) {
      walls.push([x, y, a, b]);
    }
    if (s.path === 2) {
      wall(139, 157, 403, 157);
      wall(403, 157, 403, 330);
      wall(139, 223, 337, 223);
      wall(337, 223, 337, 330);
    }
    if (s.path === 1 || s.path === 3) {
      wall(139, 223, 568, 223);
      if (s.path === 1) wall(139, 157, 568, 157);
      else {
        wall(139, 157, 259, 157);
        wall(305, 157, 568, 157);
      }
    }
    const rays = [],
      spread = s.cover === 2 ? 0.38 : s.source === 2 ? 0.2 : 0.045;
    function cast(x, y, angle, p, reflect = true) {
      let dx = Math.cos(angle),
        dy = Math.sin(angle),
        dist = 900,
        bounce = false;
      function hit([a, b, c, d], isMirror) {
        let u = c - a,
          v = d - b,
          den = dx * v - dy * u;
        if (Math.abs(den) < 1e-7) return;
        let t = ((a - x) * v - (b - y) * u) / den,
          q = ((a - x) * dy - (b - y) * dx) / den;
        if (t > 0.001 && q >= 0 && q <= 1 && t < dist) {
          dist = t;
          bounce = isMirror;
        }
      }
      walls.forEach((w) => hit(w, false));
      if (reflect && s.mirror) hit(m, true);
      let X = x + dist * dx,
        Y = y + dist * dy;
      rays.push({ x, y, X, Y, p, dx, dy, dist });
      if (bounce) cast(X, Y, 2 * r - angle, p * 0.86, false);
    }
    let r = (s.angle * Math.PI) / 180,
      a = 31 * Math.cos(r),
      b = 31 * Math.sin(r),
      m = [370 - a, 190 - b, 370 + a, 190 + b];
    if (energy)
      for (let i = -40; i <= 40; i++)
        cast(110, 190, (spread * i) / 40, energy / 81);
    function sample(x, y) {
      let v = 0;
      for (let t of rays) {
        let u = x - t.x,
          w = y - t.y,
          l = u * t.dx + w * t.dy;
        if (l >= 0 && l <= t.dist && Math.abs(u * t.dy - w * t.dx) < 17)
          v += t.p;
      }
      return round(v);
    }
    return {
      walls,
      rays,
      m,
      input,
      energy,
      sun,
      fed,
      offset,
      sample,
      east: sample(646, 190),
      south: sample(370, 383),
      meter: sample(s.x, s.y),
    };
  }

  function diff(a, b) {
    return [
      ...new Set(
        Object.keys(names)
          .filter((k) => a[k] !== b[k])
          .map((k) => names[k]),
      ),
    ];
  }

  const bx = -1.92,
    bz = 8.7,
    scale = 0.00425,
    px = (u) => (u - 380) * scale,
    pz = (v) => (v - 225) * scale;
  const bench = new T.Group();
  bench.position.set(bx, 0, bz);
  S.add(bench);
  block(bx, bz, 3.25, 1.94);
  const mesh = (...args) => flat(bench, ...args),
    brass = new T.MeshPhongMaterial({
      map: scans[3],
      specular: 0xffd794,
      shininess: 40,
    }),
    oak = lit(0x613928),
    castIron = lit(0x263237),
    enamel = lit(0x993822),
    rim = lit(0xddaf67);
  const timber = texture(1024, 512, (c) => {
    c.fillStyle = "#885235";
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 7600; i++) {
      let x = rnd() * 1250 - 250,
        y = rnd() * 512;
      c.strokeStyle =
        rnd() > 0.48 ? "rgba(30,10,7,.14)" : "rgba(252,190,126,.12)";
      c.lineWidth = rnd() * 2.4;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(
        x + 94,
        y - 3 + rnd() * 6,
        x + 80 + rnd() * 350,
        y - 3 + rnd() * 6,
      );
      c.stroke();
    }
    for (let i = 0; i < 10; i++) {
      let y = i * 51.2;
      c.fillStyle = "#180f0c";
      c.fillRect(0, y, 1024, 2);
      c.fillStyle = "#f0bc7577";
      c.fillRect(0, y + 2, 1024, 1);
    }
  });
  mesh(oak, 0.0, 0.85, 0, 3.34, 0.15, 1.99);
  mesh(lit(0xf9f1df, { map: scans[1] }), 0, 0.93, 0, 3.34, 0.035, 1.99);
  mesh(shade, 0, 0.04, 0, 5.5, 3.4, 1, plane).rotation.x = -pi / 2;
  for (let u of [-1, 1]) {
    mesh(castIron, 1.61 * u, 0.936, 0, 0.06, 0.04, 2);
    for (let v of [-1, 1]) {
      mesh(oak, 1.49 * u, 0.42, 0.83 * v, 0.16, 0.84, 0.15);
      mesh(castIron, 1.49 * u, 0.13, 0.83 * v, 0.18, 0.22, 0.17);
      mesh(brass, 1.61 * u, 0.87, 0.996 * v, 0.24, 0.13, 0.018);
      for (let j = 0; j < 5; j++)
        mesh(
          rim,
          1.61 * u,
          0.963,
          v * (j + 0.5) * 0.215,
          0.029,
          0.012,
          0.029,
          pole,
        );
    }
  }
  for (let i = 0; i < 50; i++) {
    let edge = i < 30;
    mesh(
      snow,
      edge ? rnd() * 3.3 - 1.65 : (i % 2 ? 1 : -1) * (1.59 + rnd() * 0.048),
      0.95,
      edge ? -0.965 + rnd() * 0.05 : rnd() * 1.76 - 0.87,
      0.08 + rnd() * 0.25,
      0.032 + rnd() * 0.052,
      0.1 + rnd() * 0.1,
      sphere,
    );
  }
  // Railway lamp
  let lx = -1.36,
    lz = -0.68;
  prop('lantern',bench,lx,.94,lz,.72,.16);
  const lampGlow = new T.Sprite(
    new T.SpriteMaterial({
      map: glow,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  bench.add(lampGlow);
  lampGlow.position.set(lx, 1.25, lz + 0.12);
  lampGlow.scale.setScalar(1.1);
  let bulb = new T.PointLight(0xffa04c, 1.65, 2.6);
  bulb.position.set(lx + 0.13, 1.32, lz + 0.14);
  bench.add(bulb);
  let lightMap = texture(1520, 900, () => {}),
    ctx = lightMap.image.getContext("2d");
  let paint = mesh(
    basic(0xffffff, {
      map: lightMap,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
    0,
    0.953,
    0,
    760 * scale,
    450 * scale,
    1,
    plane,
  );
  paint.rotation.x = -pi / 2;
  let field = mesh(
    basic(0xffffff, {
      map: lightMap,
      transparent: true,
      opacity: 0.48,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
    }),
    0,
    1.051,
    0,
    760 * scale,
    450 * scale,
    1,
    plane,
  );
  field.rotation.x = -pi / 2;
  const kit = new T.Group();
  bench.add(kit);
  const obj = (m, u, y, v, w, h, d, g) =>
    flat(kit, m, px(u), y, pz(v), w, h, d, g);
  const lettering = (txt) =>
    basic(0xffffff, {
      map: texture(384, 96, (c) => {
        c.fillStyle = "#142832";
        c.fillRect(0, 0, 384, 96);
        c.strokeStyle = "#dfa85b";
        c.lineWidth = 4;
        c.strokeRect(5, 5, 374, 86);
        c.font = "bold 40px Georgia";
        c.textAlign = "center";
        c.fillStyle = "#ffe2af";
        c.fillText(localize(txt), 192, 62, 366);
      }),
    });
  for (let [u, v, name] of [
    [646, 240, "SHOP SIGN"],
    [458, 393, "CATCH"],
  ])
    mesh(
      lettering(name),
      px(u),
      0.96,
      pz(v),
      0.425,
      0.106,
      1,
      plane,
    ).rotation.x = -pi / 2;
  let result,
    active = 2,
    running = false,
    acc = 0,
    reading = false,
    toolNames = ["Source", "Cover", "Mirror", "Pipe", "Meter", "Sunlight"],
    labels = [
      ["Torch", "Hand mirror", "Lantern", "Off"],
      ["No cover", "Clear ice", "Cloudy ice", "Stone"],
      [],
      ["Open air", "Straight", "Bent", "Cracked"],
    ];
  let start = { ...init, mirror: false, angle: 15, x: 296, y: 190 };
  state.study ??= { setup: { ...start }, notes: [], prediction: "" };
  s = state.study.setup;
  notes = state.study.notes;
  const story = (state.winter ??= { phase: "invite", trials: [], choice: -1 });
  let testing = false,
    trialTime = 0,
    heat = 0,
    seconds = 0,
    seenLight = 0,
    peak = 0,
    stage = "",
    initial = null;
  const iceGroup = new T.Group();
  bench.add(iceGroup);
  iceGroup.position.set(px(370), 0.955, pz(387));
  const chest = flat(
    iceGroup,
    lit(0xf1ddbb, { map: scans[1] }),
    0,
    0.048,
    0,
    0.43,
    0.095,
    0.21,
  );
  for (let a of [-1, 1])
    flat(iceGroup, brass, 0.16 * a, 0.05, 0, 0.028, 0.106, 0.225);
  const lid = new T.Group();
  iceGroup.add(lid);
  lid.position.set(0, 0.101, 0.105);
  flat(lid, oak, 0, 0.022, -0.105, 0.435, 0.044, 0.216);
  flat(lid, brass, 0, 0.045, -0.105, 0.18, 0.008, 0.105);
  flat(lid, castIron, 0, 0.052, -0.105, 0.094, 0.009, 0.073);
  let ice = flat(
    iceGroup,
    new T.MeshPhongMaterial({
      color: 0xb9eaff,
      transparent: true,
      opacity: 0.8,
      specular: 0xffffff,
      shininess: 52,
    }),
    0,
    0.177,
    0,
    0.25,
    0.15,
    0.19,
    new T.DodecahedronGeometry(0.5, 1),
  );
  const miniature = flat(
    iceGroup,
    basic(0xfff5dd, { map: printPhoto }),
    0,
    0.102,
    0,
    0.32,
    0.17,
    1,
    plane,
  );
  miniature.rotation.x = -pi / 2;
  const strip = flat(
    iceGroup,
    basic(0xffcf71),
    0,
    0.15,
    -0.04,
    0.01,
    0.012,
    0.035,
  );
  function iceView() {
    let h = ["photo", "shown"].includes(story.phase) ? 1 : heat / 100;
    ice.visible = h < 1;
    ice.scale.set(0.235 * (1 - h * 0.7), 0.134 * (1 - h), 0.2 * (1 - h * 0.75));
    ice.position.y = 0.155 + 0.052 * (1 - h);
    lid.rotation.x = h >= 1 ? 1.2 : 0;
    miniature.visible = h >= 1;
    strip.visible = h > 0 && h < 1;
    strip.scale.x = 0.23 * h;
  }
  const hypotheses = [
    "More power will get light around the bend.",
    "A mirror at the bend will redirect the beam.",
    "A hand mirror will work even in shade.",
  ];
  function question() {
    if (reading || modal !== "work") return;
    let el = $("caseStory");
    el.hidden = false;
    el.classList.toggle("compact", story.phase === "free");
    el.replaceChildren();
    const html = (t) => el.insertAdjacentHTML("beforeend", t);
    const add = (name, fn) => btn(el, name, fn);
    if (story.phase === "invite") {
      html(
        '<small>Liv　 /　 Before the exhibition</small><h2>The frozen photograph</h2><p>“My only print of the first winter sun is locked in that case. The brass catch has iced over. Can you warm it with light, without moving the case?”</p><p class="past">In 1913, Rjukan considered bringing sunlight down the mountainside. A century later, three tracking mirrors finally lit the square.</p>',
      );
      add("Make a prediction", () => {
        story.phase = "predict";
        question();
        save();
      });
      add("Explore freely", () => {
        story.phase = "free";
        question();
        save();
      });
    } else if (story.phase === "predict") {
      html(
        "<small>Hypothesis　 /　 Choose a test</small><h2>What could warm the catch?</h2><p>Choose a starting idea. Watch where the light goes, then change your setup.</p>",
      );
      hypotheses.forEach((line, i) =>
        add(line, () => {
          story.choice = i;
          story.phase = "ready";
          heat = 0;
          Object.assign(s, {
            ...init,
            source: i === 2 ? 1 : 0,
            power: i === 0 ? 100 : 70,
            angle: 25,
            mirror: i !== 0,
            hour: i === 2 ? 680 : 700,
            x: 296,
            y: 190,
          });
          choose(i === 0 ? 0 : i === 1 ? 2 : 5);
          draw();
          question();
          save();
        }),
      );
    } else if (story.phase === "free") {
      add("Liv’s frozen photograph", () => {
        story.phase = "invite";
        question();
      });
    } else if (story.phase === "photo" || story.phase === "shown") {
      html(
        "<small>Case open　 /　 " +
          (story.phase === "shown" ? "Exhibited" : "Photograph recovered") +
          "</small><p>" +
          (story.phase === "photo"
            ? "The catch opened! The beam reached it for " +
              story.trials[0].litSeconds +
              " seconds. Aiming changed where the energy arrived. Bring the print to Liv."
            : "Liv’s photograph is on display by the café.") +
          "</p>",
      );
      add("Continue exploring", leave);
    } else if (testing) {
      html(
        "<small>Time left　 " +
          (18 - seconds) +
          " s　 /　 Catch " +
          Math.floor(heat) +
          '%</small><div class="therm"><div style="width:' +
          heat +
          '%"></div></div><p>' +
          stage +
          "</p>",
      );
      add("Stop trial", () => endTrial(false));
    } else {
      html(
        "<small>Liv’s case　 /　 " +
          (story.trials.length
            ? "Attempt " + (story.trials.length + 1)
            : "First attempt") +
          "</small><p>" +
          hypotheses[story.choice] +
          '</p><div class="past">' +
          (stage ||
            "Aim light at the frozen catch for 18 seconds. Adjust the setup as you go. The model clock advances during a trial.") +
          "</div>",
      );
      add("Test my idea", beginTrial);
      add("Revise idea", () => {
        story.phase = "predict";
        stage = "";
        question();
      });
    }
  }
  function beginTrial() {
    running = false;
    testing = true;
    seconds = trialTime = heat = peak = seenLight = 0;
    initial = { ...s };
    stage = "Watch the catch at the end of the pipe.";
    question();
  }
  function endTrial(won) {
    testing = false;
    const outcome = {
      idea: hypotheses[story.choice],
      start: initial,
      end: { ...s },
      seconds,
      litSeconds: seenLight,
      peak,
      thaw: Math.floor(heat),
      won,
    };
    story.trials.unshift(outcome);
    story.trials.length = Math.min(20, story.trials.length);
    notes.unshift({
      state: { ...s },
      reading: result.meter,
      input: result.input,
      sign: result.east,
      path: result.south,
      prediction:
        outcome.idea +
        " · " +
        seenLight +
        " s lit, " +
        outcome.thaw +
        "% thawed.",
    });
    notes.length = Math.min(60, notes.length);
    if (won) {
      story.phase = "photo";
      heat = 100;
      chime(880);
      state.kit.guide = null;
      stage = "";
    } else {
      stage =
        "Last test · " +
        seenLight +
        " s lit, " +
        Math.floor(heat) +
        "% thawed. " +
        (!seenLight
          ? !result.input
            ? "Check whether the source has light."
            : !result.energy
              ? "What is blocking the source?"
              : !s.mirror
                ? "Where did the beam stop? Can power alone turn it?"
                : "Rotate the junction mirror. Watch the end marked CATCH."
          : s.source === 1 && !result.fed
            ? "The sun moved. Can the mountain mirror follow it?"
            : "Keep a concentrated spot on the catch longer.");
      chime(265);
    }
    iceView();
    save();
    question();
  }
  function trialStep(dt) {
    iceView();
    if (!testing || reading) return;
    trialTime += dt;
    if (trialTime < 1) return;
    trialTime -= 1;
    seconds++;
    const light = result.south;
    if (light > 0) seenLight++;
    peak = max(peak, light);
    heat = min(100, max(0, heat + (light * 0.18 - 1.9)));
    stage = !result.input
      ? "No light at the source. Check for shade."
      : !result.energy
        ? "No light past the cover."
        : !light
          ? "The beam misses the catch. Follow the ray."
          : "Catch · " +
            light +
            " units. " +
            (light > 11 ? "The ice is thinning." : "The ice is still cold.");
    if (heat >= 100 || seconds >= 18) return endTrial(heat >= 100);
    s.hour = min(740, s.hour + 1);
    draw();
    readout();
    if (active === 5 && document.activeElement?.type !== "range") controls();
    question();
  }
  iceView();

  function draw() {
    result = simulate();
    for (let item of kit.children) {
      if (![cube, sphere, pole, plane].includes(item.geometry))
        item.geometry.dispose();
      if (![brass, castIron, enamel, rim, oak, amber].includes(item.material))
        item.material.dispose();
    }
    kit.clear();
    const t = result;
    for (let [a, b, c, d] of t.walls) {
      let u = (a + c) / 2,
        v = (b + d) / 2,
        W = abs(c - a) * scale,
        D = abs(d - b) * scale;
      obj(castIron, u, 1.012, v, W + 0.035, 0.128, D + 0.035);
      obj(brass, u, 1.078, v, W + 0.036, 0.015, D + 0.036);
      for (let n of [0.1, 0.9])
        obj(
          rim,
          a + (c - a) * n,
          1.013,
          b + (d - b) * n,
          W ? 0.021 : 0.052,
          0.16,
          D ? 0.021 : 0.052,
        );
    }
    if (s.mirror) {
      let alpha = (-s.angle * pi) / 180;
      obj(brass, 370, 0.976, 190, 0.333, 0.046, 0.333, pole);
      obj(castIron, 370, 1.102, 190, 0.286, 0.226, 0.036).rotation.y = alpha;
      let reflect = basic(0xd1eafa, { map: sky });
      for (let side of [-1, 1])
        obj(
          reflect,
          370 + side * sin(alpha) * 5,
          1.103,
          190 + side * cos(alpha) * 5,
          0.259,
          0.194,
          0.009,
        ).rotation.y = alpha;
      obj(rim, 370, 1.218, 190, 0.295, 0.015, 0.046).rotation.y = alpha;
    }
    if (s.source === 0) {
      for (let [u, d, w, m] of [
        [56, 0.125, 0.32, castIron],
        [23, 0.154, 0.055, brass],
        [92, 0.18, 0.11, brass],
        [104, 0.19, 0.025, castIron],
        [108, 0.145, 0.01, amber],
      ])
        obj(m, u, 1.055, 190, d, w, d, pole).rotation.z = pi / 2;
      for (let j = 0; j < 8; j++)
        obj(oak, 35 + j * 5, 1.055, 190, 0.133, 0.011, 0.133, pole).rotation.z =
          pi / 2;
      obj(enamel, 70, 1.13, 190, 0.067, 0.022, 0.035);
    } else if (s.source === 1) {
      obj(brass, 81, 1.082, 190, 0.066, 0.276, 0.242).rotation.y = -0.62;
      obj(
        basic(0xdcefff, { map: sky }),
        87,
        1.088,
        186,
        0.03,
        0.24,
        0.22,
      ).rotation.y = -0.62;
    } else if (s.source === 2) {
      obj(enamel, 78, 1, 190, 0.22, 0.1, 0.22, pole);
      obj(amber, 78, 1.14, 190, 0.19, 0.24, 0.19, sphere);
      obj(brass, 78, 1.27, 190, 0.22, 0.034, 0.22, pole);
    }
    if (s.cover)
      obj(
        lit([0, 0x94dfef, 0xe7f4fe, 0x545564][s.cover], {
          transparent: s.cover !== 3,
          opacity: [0, 0.4, 0.84, 1][s.cover],
        }),
        124,
        1.1,
        190,
        0.055,
        0.27,
        0.28,
      );
    for (let [u, v, val] of [
      [646, 190, t.east],
      [370, 383, t.south],
    ]) {
      obj(brass, u, 0.968, v, 0.18, 0.03, 0.18, pole);
      obj(val ? amber : castIron, u, 0.991, v, 0.145, 0.02, 0.145, pole);
    }
    obj(castIron, s.x, 1.016, s.y, 0.19, 0.042, 0.19, pole);
    obj(
      basic(0x90e2d2),
      s.x,
      1.045,
      s.y,
      1,
      1,
      1,
      new T.TorusGeometry(0.083, 0.009, 8, 40),
    ).rotation.x = pi / 2;
    obj(basic(0xe7eee2), s.x, 1.04, s.y, 0.085, 0.029, 0.085, sphere);
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 760, 450);
    ctx.globalCompositeOperation = "lighter";
    for (let r of t.rays) {
      for (let [w, a] of [
        [18, 0.018],
        [4, 0.088],
      ]) {
        ctx.lineWidth = w;
        ctx.strokeStyle = "rgba(255,173,62," + r.p * a + ")";
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.X, r.Y);
        ctx.stroke();
      }
    }
    function pool(u, v, r, color) {
      let grad = ctx.createRadialGradient(u, v, 1, u, v, r);
      grad.addColorStop(0, color);
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.fillRect(u - r, v - r, r * 2, r * 2);
    }
    if (t.sun) pool(85, 190 + t.offset, 42, "#ffcc6d");
    if (t.east) pool(646, 190, 60, "#ffb13a");
    if (t.south) pool(370, 383, 60, "#ffb13a");
    lightMap.needsUpdate = true;
  }

  function btn(parent, label, fn, cls = "") {
    let el = document.createElement("button");
    el.type = "button";
    el.className = cls;
    el.textContent = label;
    el.onclick = fn;
    parent.append(el);
    return el;
  }
  function change(patch) {
    Object.assign(s, patch);
    draw();
    controls();
    save();
  }
  function choose(i) {
    active = i;
    controls();
  }
  function controls() {
    $("annotation").hidden = true;
    let a = $("actions");
    a.replaceChildren();
    $("kitbar").replaceChildren();
    $("pins").replaceChildren();
    toolNames.forEach((n, i) => {
      let cl = i === active ? "chosen" : "";
      btn($("kitbar"), i + 1 + "　" + n, () => choose(i), cl);
      btn($("pins"), i + 1, () => choose(i), "toolpin " + cl).title = n;
    });
    let text = (label) => {
      let el = document.createElement("strong");
      el.textContent = label;
      a.append(el);
      return el;
    };
    let button = (name, fn, on) => btn(a, name, fn, on ? "chosen" : "");
    function slider(k, min, max, fmt) {
      let t = text(fmt(s[k])),
        el = document.createElement("input");
      el.type = "range";
      el.min = min;
      el.max = max;
      el.value = s[k];
      el.setAttribute("aria-label", k);
      el.oninput = () => {
        s[k] = +el.value;
        t.textContent = fmt(s[k]);
        draw();
        readout();
      };
      el.onchange = save;
      a.append(el);
    }
    if ([0, 1, 3].includes(active)) {
      let k = ["source", "cover", "", "path"][active],
        list = labels[active];
      const cycle = (d) =>
        change({ [k]: (s[k] + d + list.length) % list.length });
      button("‹", () => cycle(-1));
      text(list[s[k]]);
      button("›", () => cycle(1));
      if (!active && [0, 2].includes(s.source))
        slider("power", 10, 100, (v) => v + "%");
    } else if (active === 2) {
      button(s.mirror ? "Remove mirror" : "Fit mirror", () =>
        change({ mirror: !s.mirror }),
      );
      if (s.mirror) {
        button("−", () => change({ angle: max(-75, s.angle - 1) }));
        slider("angle", -75, 75, (v) => v + "°");
        button("+", () => change({ angle: min(75, s.angle + 1) }));
      }
    } else if (active === 4) {
      for (let [n, u, v] of [
        ["Bend", 363, 190],
        ["Shop sign", 646, 190],
        ["Path", 370, 383],
      ])
        button(n, () => change({ x: u, y: v }), s.x === u && s.y === v);
    } else {
      if (!testing)
        button(running ? "Pause" : "Run", () => {
          running = !running;
          controls();
        });
      slider("hour", 680, 740, fmt);
      button("Cloud", () => change({ cloud: !s.cloud }), s.cloud);
      button("Track", () => change({ track: !s.track }), s.track);
      if (!s.track) slider("aim", -40, 40, (v) => v + "°");
    }
    readout();
  }
  function readout() {
    $("reading").innerHTML =
      "<small>Light meter</small>" + result.meter + " <span>units</span>";
    let msg =
      active === 4
        ? "Click the worktop to move the meter"
        : active === 5 || s.source === 1
          ? !result.sun
            ? "The ridge is in shade"
            : result.fed
              ? "Sunlight reaches the hand mirror"
              : "The patch is outside the hand mirror"
          : active === 1
            ? "Light before cover  " +
              result.input +
              "　·　After  " +
              round(result.energy)
            : "";
    $("annotation").hidden = !msg;
    $("annotation").textContent = msg;
  }
  function capture() {
    notes.unshift({
      state: { ...s },
      reading: result.meter,
      input: result.input,
      sign: result.east,
      path: result.south,
      prediction: state.study.prediction,
    });
    state.study.prediction = "";
    if (notes.length > 60) notes.pop();
    save();
    chime(660);
    notify("Saved to Ingrid’s journal　·　" + result.meter + " units");
  }
  function advice(i) {
    let last = notes[0],
      d = last && diff(last.state, s);
    if (i === 0)
      return result.south
        ? "I can see the path now. Could you keep it lit when the sun shifts?"
        : "My customers can’t see the icy path. Could you get some light around the bend?";
    if (i === 1)
      return !result.input
        ? "Look at the source first. Is any light reaching the mirror?"
        : !result.energy
          ? "Is there light on both sides of your cover?"
          : s.path === 2 && !s.mirror
            ? "The inside wall is bright. What could change the direction of the beam?"
            : "Move the mirror just a degree. Watch how far the spot moves at the other end.";
    return !last
      ? "Save a reading at the bench. Then change one thing."
      : d.length > 1
        ? "You changed " +
          d.join(" and ") +
          ". Try restoring the last reading, then changing one thing."
        : d.length
          ? "You changed " +
            d[0] +
            ". Your last reading was " +
            last.reading +
            " and now it’s " +
            result.meter +
            ". What do you think happened?"
          : "Could you predict what the meter will say if you swap the cover?";
  }
  function journalPage() {
    let el = $("notebook");
    reading = !reading;
    el.hidden = !reading;
    for (let id of ["pins", "actions", "kitbar", "capture", "annotation"])
      $(id).style.visibility = reading ? "hidden" : "";
    if (!reading) {
      question();
      return;
    }
    $("caseStory").hidden = true;
    running = false;
    controls();
    el.innerHTML =
      '<small>Ingrid’s journal　 /　 Town square</small><h2>Borrowed light</h2><p>Can I light the path around a bend? Astrid, Eirik and Liv each have a different idea.</p><input id=prediction maxlength=180 placeholder="My prediction for the next reading…"> ';
    $("prediction").value = state.study.prediction;
    btn(el, "Pin prediction", () => {
      state.study.prediction = $("prediction").value;
      save();
      journalPage();
      notify("Prediction pinned");
    });
    el.insertAdjacentHTML(
      "beforeend",
      "<p>Readings are relative. The bench models the mountain sun on its own clock. The meter samples the outgoing beam.</p>",
    );
    el.insertAdjacentHTML(
      "beforeend",
      "<p>Frozen catch · This accelerated model uses relative energy and cooling. Time to thaw is illustrative. The case and Liv’s photograph are fictional.</p>",
    );
    if (story.trials.length) {
      const summary = document.createElement("section");
      let latest = story.trials[0],
        edits = diff(latest.start, latest.end).filter((k) => k !== "time");
      summary.innerHTML =
        "<small>Last test　 /　 " +
        (latest.won ? "Case opened" : "Case still frozen") +
        "</small><p>" +
        latest.idea +
        "</p><b>" +
        latest.litSeconds +
        " of " +
        latest.seconds +
        " seconds lit　·　" +
        latest.thaw +
        "% thawed</b><p>" +
        (edits.length
          ? "You changed " +
            edits.join(", ") +
            ". Could you repeat the result with just one change?"
          : "You kept the settings steady. What would you change for the next test?") +
        "</p>";
      el.append(summary);
    }
    btn(el, "Back to bench", journalPage);
    btn(el, "Reset setup", () => {
      change(start);
      journalPage();
    });
    if (notes.length)
      btn(el, "Export readings", () => {
        let a = document.createElement("a");
        a.href = URL.createObjectURL(
          new Blob(
            [
              JSON.stringify(
                { units: "relative", labels, notes, trials: story.trials },
                null,
                2,
              ),
            ],
            { type: "application/json" },
          ),
        );
        a.download = "Ingrid-readings.json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      });
    notes.forEach((n, i) => {
      let item = document.createElement("section"),
        p = n.state,
        d = notes[i + 1] && diff(notes[i + 1].state, p);
      item.innerHTML =
        "<small>Reading " +
        (notes.length - i) +
        "　 /　 " +
        fmt(p.hour) +
        "</small><b>" +
        n.reading +
        " units</b>　·　Sign " +
        n.sign +
        "　·　Path " +
        n.path +
        "<p>" +
        [
          labels[0][p.source],
          labels[1][p.cover],
          labels[3][p.path],
          p.mirror ? p.angle + "°" : "No mirror",
        ].join("　·　") +
        "</p>";
      if (n.prediction) {
        let line = document.createElement("p");
        line.textContent = "My prediction　" + n.prediction;
        item.append(line);
      }
      if (d?.length)
        item.insertAdjacentHTML(
          "beforeend",
          "<p>Changed　" + d.join(", ") + "</p>",
        );
      btn(item, "Restore", () => {
        change(p);
        journalPage();
      });
      el.append(item);
    });
    el.scrollTop = 0;
  }
  function open() {
    if (modal || driving) return;
    $("toast").hidden = true;
    modal = "work";
    drag = false;
    document.body.classList.add("working");
    $("access").hidden = true;
    question();
    controls();
  }
  function leave() {
    if (testing) endTrial(false);
    if (reading) journalPage();
    running = false;
    document.body.classList.remove("working");
    close();
    save();
  }
  $("access").onclick = open;
  $("leave").onclick = leave;
  $("fieldnotes").onclick = journalPage;
  $("capture").onclick = capture;
  function key(e) {
    if (!modal && e.code === "KeyL" && canUse()) {
      open();
      return true;
    }
    if (modal !== "work") return false;
    if (e.code === "KeyG" && !reading) equipment.takeTorch();
    if (e.code === "Escape") {
      reading ? journalPage() : leave();
      return true;
    }
    if (e.target?.tagName === "INPUT" && e.target.type !== "range") return true;
    if (e.code === "KeyJ") journalPage();
    else if (!reading && /^Digit[1-6]$/.test(e.code)) choose(+e.key - 1);
    else if (!reading && e.code === "KeyE") capture();
    return true;
  }
  function canUse() {
    return !driving && hypot(x - bx, z - bz) < 4.6;
  }
  function click(e) {
    if (modal !== "work") return false;
    if (reading) return true;
    let ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(
        (e.clientX / innerWidth) * 2 - 1,
        1 - (e.clientY / innerHeight) * 2,
      ),
      C,
    );
    let pt = ray.ray.intersectPlane(
      new T.Plane(new T.Vector3(0, 1, 0), -0.95),
      new T.Vector3(),
    );
    if (!pt) return true;
    let u = Math.round((pt.x - bx) / scale + 380),
      v = Math.round((pt.z - bz) / scale + 225);
    if (u >= 0 && u <= 760 && v >= 0 && v <= 450) {
      if (active === 4) change({ x: u, y: v });
      else
        choose(
          u < 106
            ? 0
            : u < 154
              ? 1
              : abs(u - 370) < 60 && abs(v - 190) < 85
                ? 2
                : u > 560 || v > 340
                  ? 4
                  : 3,
        );
    }
    return true;
  }
  function frame(dt) {
    $("access").hidden = !!modal || !canUse();
    if (modal !== "work") return;
    $("place").textContent = "Borrowed light";
    trialStep(dt);
    if (!reading && !testing && running && (acc += dt) > 0.82) {
      acc = 0;
      if (s.hour >= 740) s.hour = 679;
      s.hour++;
      if (s.hour >= 740) {
        s.hour = 740;
        running = false;
      }
      draw();
      controls();
    }
    let arr = [
      [55, 1.23, 190],
      [128, 1.13, 270],
      [370, 1.32, 190],
      [250, 1.16, 110],
      [s.x, 1.07, s.y],
      [86, 1.39, 50],
    ];
    arr.forEach(([u, y, v], i) => {
      let p = new T.Vector3(bx + px(u), y, bz + pz(v)).project(C),
        b = $("pins").children[i];
      b.style.left = (p.x + 1) * 50 + "%";
      b.style.top = (1 - p.y) * 50 + "%";
    });
  }
  function camera() {
    if (modal === "work") {
      let dist = max(2.43, 3.45 / C.aspect);
      C.position.set(bx, 2.24 + (dist - 2.43) * 0.42, bz + dist);
      C.rotation.set(-0.32, 0, 0, "YXZ");
    }
  }
  draw();
  return {
    camera,
    key,
    click,
    frame,
    advice,
    open,
    openNotes() {
      if (driving) {
        notify("Dismount first");
        return;
      }
      open();
      journalPage();
    },
  };
})();

const equipment = (() => {
  const { tools, requests } = require("./toolkit.json");
  const kit = (state.kit ??= {
    bag: [],
    asked: [],
    fixed: [],
    guide: null,
    torch: false,
  });
  const has = (id) => kit.bag.includes(id),
    missing = (i) =>
      requests[i].need
        .filter((id) => !has(id))
        .map((id) => tools.find((t) => t.id === id));
  const metal = lit(0x2d3c46),
    gold = lit(0xeab660),
    red = lit(0xaf4023);
  let grip = null,
    site = null;
  function toolModel(id) {
    const size={torch:.42,clamp:.43,mirror:.42,lens:.36,frost:.36};
    const turn={torch:1.15,clamp:-1.08,mirror:.1,lens:-1.46,frost:-1.62};
    return prop(id,null,0,0,0,size[id],turn[id]);
  }
  for (let t of tools) {
    let [u, v, h] = t.pos;
    if (!h) {
      h = 0.72;
      block(u, v, 0.85, 0.54, 0.73);
      for(let j=0;j<2;j++)prop('crate',S,u,.36*j,v,[.87,.36,.56]);
    }
    t.g = toolModel(t.id);
    S.add(t.g);
    t.g.position.set(u, h, v);
    t.spark = halo(u, h + 0.2, v, 0.82);
    t.badge = flat(S, basic(0xffdd95), u, h + 0.57, v, 0.078, 0.078, 0.078);
    t.badge.rotation.z = pi / 4;
  }
  for (let [i, r] of requests.entries()) {
    let [u, v] = r.pos;
    block(u, v, 0.3, 0.3);
    flat(S, metal, u, 0.84, v, 0.08, 1.68, 0.08, pole);
    flat(S, metal, u, 0.12, v, 0.32, 0.24, 0.32, pole);
    flat(S, metal, u, 1.86, v, 0.46, 0.11, 0.46, pole);
    flat(S, snow, u, 1.944, v, 0.47, 0.09, 0.47, pole);
    r.shaft = make(
      new T.CylinderGeometry(0.045, 0.31, 1, 32, 1, true),
      basic(0xffc471, {
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
      }),
      0,
      0,
      0,
    );
    r.glass = flat(S, metal, u, 1.64, v, 0.27, 0.36, 0.27, pole);
    flat(
      S,
      label(["BAKERI", "MÅNA", "FOTO"][i]),
      u,
      1.16,
      v + 0.07,
      0.58,
      0.12,
      0.03,
    );
    r.glow = halo(u, 1.68, v + 0.12, i === 2 ? 3.6 : 2.1);
    r.light = new T.PointLight(
      i === 1 ? 0x7ddcff : 0xffb35a,
      0,
      i === 1 ? 5 : 6,
    );
    r.light.position.set(u, 1.62, v + 0.32);
    S.add(r.light);
    r.ring = flat(
      S,
      basic(0xffcf78),
      u,
      0.069,
      v + 1.1,
      1,
      1,
      1,
      new T.RingGeometry(0.41, 0.434, 64),
    );
    r.ring.rotation.x = -pi / 2;
    r.pool = flat(
      S,
      pool.clone(),
      u,
      0.06,
      v + 1.1,
      i === 1 ? 1.3 : 4,
      3,
      1,
      plane,
    );
    r.pool.rotation.x = -pi / 2;
  }
  const beam = new T.SpotLight(0xffefca, 52, 17, 0.22, 0.5, 1.35);
  S.add(beam, beam.target);
  let held = toolModel("torch");
  C.add(held);
  S.add(C);
  held.position.set(0.265, -0.26, -0.53);
  held.scale.setScalar(0.56);
  held.rotation.y = -2.94;
  const hands = {};
  for (const t of tools) {
    if (t.id === "torch") continue;
    const m = toolModel(t.id);
    C.add(m);
    m.position.set(-0.3, -0.27, -0.56);
    m.scale.setScalar(0.5);
    m.rotation.y += 0.5;
    m.visible = false;
    hands[t.id] = m;
  }
  function carry(step = 1) {
    const own = kit.bag.filter((id) => hands[id]);
    if (!own.length) return notify("Nothing to carry yet · pick up a tool with E");
    const order = [...own, null], at = order.indexOf(kit.hand ?? null);
    kit.hand = order[(at + step + order.length) % order.length];
    notify(kit.hand ? "In hand · " + tools.find((t) => t.id === kit.hand).name : "Hands free");
    save();
  }
  function route(key) {
    state.fuelRoute = false;
    kit.guide = key;
    close();
    save();
    notify("Follow the gold marker · K for toolkit");
  }
  function guide() {
    if (!kit.guide || job()) return;
    let [type, id] = kit.guide.split("/"),
      i = +id,
      item = type === "get" ? tools.find((t) => t.id === id) : null;
    let [u, v] = item
      ? item.pos
      : type === "talk"
        ? locals[i]
        : requests[i].pos;
    target = { x: u, z: v, h: item ? 1.47 : 2.22, d: hypot(u - x, v - z) };
    $("quest").querySelector("small").textContent = "Ingrid’s toolkit";
    $("goal").textContent = item
      ? "Collect " + item.name
      : type === "talk"
        ? "Speak to " + locals[i][2]
        : "Repair · " + requests[i].title;
  }
  function grab() {
    if (
      !grip ||
      has(grip.id) ||
      (modal && modal !== "work") ||
      (driving && abs(speed) > 1)
    )
      return;
    let t = grip;
    kit.bag.push(t.id);patrol.event("pickup",{item:t.id});
    if (t.id !== "torch") kit.hand = t.id;
    t.g.visible = t.spark.visible = t.badge.visible = false;
    if (kit.guide === "get/" + t.id) {
      kit.guide = null;
      let n = [...kit.asked]
        .reverse()
        .find((i) => !kit.fixed.includes(i) && requests[i].need.includes(t.id));
      if (n != null)
        kit.guide = missing(n).length ? "get/" + missing(n)[0].id : "fix/" + n;
    }
    grip = null;
    save();
    chime(700);
    notify(t.name + (t.id === "torch" ? " packed　·　H lights it in your hand" : " in your left hand　·　Y swaps what you carry"));
  }
  function talk(i, show) {
    const r = requests[i],
      left = missing(i);
    if (kit.guide === "talk/" + i) kit.guide = null;
    if (kit.fixed.includes(i)) {
      let n = [r.next, requests[r.next].next].find(
        (n) => !kit.fixed.includes(n),
      );
      return show(
        r.thanks +
          (n == null
            ? " You’ve helped all three of us!"
            : " " +
              locals[n][2] +
              " could use those tools too. " +
              requests[n].problem),
        n == null
          ? []
          : [
              [
                "Show me where to find " + locals[n][2] + ".",
                () => route("talk/" + n),
              ],
            ],
      );
    }
    kit.asked = kit.asked.filter((n) => n !== i);
    kit.asked.push(i);
    let owned = r.need
      .filter(has)
      .map((k) => tools.find((t) => t.id === k).name.toLowerCase());
    let line =
      r.problem +
      (owned.length
        ? " You’ve brought " +
          new Intl.ListFormat("en").format(owned.map((n) => "the " + n)) +
          "."
        : "");
    if (left.length) {
      let t = left[0];
      show(line + " Find the " + t.name.toLowerCase() + " " + t.spot + ".", [
        ["Show me where it is.", () => route("get/" + t.id)],
        [
          "What else is missing?",
          () =>
            show(left.map((t) => t.name + " — " + t.spot + ".").join(" "), [
              ["Mark the first item.", () => route("get/" + t.id)],
            ]),
        ],
      ]);
    } else
      show(line + " That’s everything. I’ll show you which lamp needs work.", [
        ["I’ll take my tools over there.", () => route("fix/" + i)],
      ]);
  }
  function menu(title, info, buttons) {
    modal = "tools";
    panel.hidden = false;
    panel.className = "board";
    panel.innerHTML =
      "<div class=head><div><small>Ingrid　 /　 Town square</small><h2>" +
      title +
      "</h2></div><button id=toolClose>Close　Esc</button></div><p>" +
      info +
      "</p>";
    $("toolClose").onclick = close;
    for (let [n, line, act] of buttons) {
      let b = document.createElement("button");
      b.innerHTML =
        "<div><b>" + n + "</b><br>" + line + "</div><strong>›</strong>";
      b.onclick = act;
      panel.append(b);
    }
    panel.scrollTop = 0;
  }
  function inspect(i) {
    let r = requests[i],
      left = missing(i);
    if (kit.fixed.includes(i))
      return menu(r.title, r.thanks, [
        [
          "Visit " + locals[i][2],
          "Ask who needs help next.",
          () => route("talk/" + i),
        ],
      ]);
    if (!kit.asked.includes(i)) kit.asked.push(i);
    if (left.length)
      return menu(
        r.title,
        r.problem,
        left
          .map((t) => [t.name, t.spot, () => route("get/" + t.id)])
          .concat([
            [
              "Ask " + locals[i][2],
              "Get advice from the owner.",
              () => route("talk/" + i),
            ],
          ]),
      );
    function finish() {
      if (kit.fixed.includes(i)) return;
      kit.fixed.push(i);patrol.event("lampRepair",{fixture:i});
      state.rep++;
      kit.guide = null;
      chime(880);
      save();
      close();
      notify(r.title + " restored · +1 reputation · Talk to " + locals[i][2]);
    }
    const spec = r.adjust;
    modal = "repair";
    panel.className = "repair";
    panel.hidden = false;
    panel.innerHTML =
      "<small>" +
      r.title +
      "　/　" +
      spec.name +
      "</small><div>" +
      spec.tip +
      '</div><div class="tune"><input id=tuning aria-label="' +
      spec.name +
      '" type=range min=0 max=100 value=15><span id=signal></span><button id=lock>Fasten</button><button id=stopFix>Leave</button></div>';
    adjusting = i;
    $("toast").hidden = true;
    $("stopFix").onclick = close;
    function adjust() {
      let value = +$("tuning").value;
      r.shift = (value - spec.target) / 100;
      r.quality = max(0, Math.round(100 - abs(value - spec.target) * 2));
      $("signal").textContent = spec.reading + " " + r.quality + "%";
    }
    $("tuning").oninput = adjust;
    adjust();
    $("lock").onclick = () => {
      if (r.quality >= 90) finish();
      else notify(spec.hint);
    };
    $("tuning").focus();
  }
  let adjusting = -1;
  function repairCam() {
    if (modal !== "repair") {
      adjusting = -1;
      return;
    }
    let [u, v] = requests[adjusting].pos;
    C.position.set(u + 0.42, 2.65, v + 4.16);
    C.lookAt(u, 0.15, v + 0.85);
  }

  function kitLeads() {
    if(modal)close();
    let list = [];
    list.push([
      "Snowmobile · " + Math.ceil(state.tank * 4) + "% fuel",
      state.can
        ? "Spare can packed. Press V by the sled."
        : "Press V at the red cans to pack fuel. Show nearest supply.",
      () => {
        close();
        mobility.findFuel();
      },
    ]);
    if(state.festival?.ice)list.unshift(["Ice from the grocer’s pipe",state.festival.faces&&state.festival.steps?"Both lanterns are in place.":"Saved for the festival lanterns by the café.",festival.menu]);
    if (kit.guide || state.fuelRoute || state.winter.mark)
      list.push(["Stop tracking", "Return to the story.", () => routeOff()]);
    if (has("torch"))
      list.push([
        kit.torch ? "Put torch away" : "Hold the torch",
        "Aim by looking around. Press H to toggle.",
        () => {
          close();
          toggle();
        },
      ]);
    for (let [i, r] of requests.entries()) {
      let n = missing(i).length;
      list.push([
        r.title + (kit.fixed.includes(i) ? "　✓" : ""),
        kit.fixed.includes(i)
          ? "Repaired · Ask " + locals[i][2] + " who else needs help."
          : !kit.asked.includes(i)
            ? "Ask " + locals[i][2] + " about this lamp."
            : n
              ? "Still needed · " +
                missing(i)
                  .map((t) => t.name)
                  .join(", ")
              : "All tools packed · Go to the lamp.",
        () =>
          route(
            (kit.fixed.includes(i) || !kit.asked.includes(i)
              ? "talk/"
              : "fix/") + i,
          ),
      ]);
    }
    for (let t of tools)
      if (!has(t.id))
        list.push(["Find " + t.name, t.spot, () => route("get/" + t.id)]);
    menu(
      "Toolkit　" + kit.bag.length + " / " + tools.length,
      (kit.bag.length
        ? tools
            .filter((t) => has(t.id))
            .map((t) => "<b>" + t.name + "</b> · " + t.use)
            .join("<br>")
        : "Look for gold glints on benches and tool chests. Stand nearby and press G to pack an object.") +
        "<br><br>Tools can be reused. Select a lead to track it. Paid jobs keep priority on the compass.",
      list,
    );
  }
  function routeOff() {
    state.fuelRoute = false;
    state.winter.mark = false;
    kit.guide = null;
    close();
    save();
  }
  function toggle() {
    if (!has("torch"))
      return notify("Find the vintage torch near the light bench.");
    kit.torch = !kit.torch;patrol.event("torch",{on:kit.torch});
    save();
  }
  function frame() {
    let open = !modal && (!driving || abs(speed) < 1),
      now = performance.now() * 0.002;
    grip = null;
    site = null;
    for (let t of tools) {
      let visible = !has(t.id);
      t.g.visible = visible;
      t.spark.visible = t.badge.visible = visible && modal !== "work";
      if (!visible) continue;
      t.badge.rotation.y = now;
      t.badge.scale.setScalar(0.043);
      t.badge.position.y = t.g.position.y + 0.51 + 0.045 * sin(now);
      if (open && hypot(x - t.pos[0], z - t.pos[1]) < 2.25) grip = t;
    }
    for (let [i, r] of requests.entries()) {
      let preview = modal === "repair" && adjusting === i,
        done = kit.fixed.includes(i) || preview;
      r.glass.material = done ? amber : metal;
      r.glow.visible = r.pool.visible = done;
      r.light.intensity = done ? 4 : 0;
      let err = preview ? r.shift : 0,
        q = preview ? r.quality / 100 : 1;
      let width = i === 0 ? 1.44 : i === 1 ? 1.1 + (1 - q) * 4 : 1.1 + q * 3;
      r.ring.visible = preview;
      r.pool.position.x = r.pos[0] + (i === 0 ? -err * 2.4 : 0);
      r.pool.scale.set(width, width, 1);
      r.shaft.visible = done;
      if (done) {
        let start = new T.Vector3(r.pos[0], 1.63, r.pos[1] + 0.1),
          end = r.pool.position;
        r.shaft.position.lerpVectors(start, end, 0.5);
        r.shaft.scale.set(width * 0.68, start.distanceTo(end), width * 0.68);
        r.shaft.quaternion.setFromUnitVectors(
          new T.Vector3(0, 1, 0),
          start.sub(end).normalize(),
        );
      }
      r.pool.material.opacity = i === 1 ? 0.12 + 0.88 * q : 0.87;
      r.glow.scale.setScalar(i === 1 ? 1 + q * 2 : i === 2 ? width : 2);
      r.glow.material.opacity = i === 1 ? 0.2 + 0.65 * q : 0.56;
      if (open && hypot(x - r.pos[0], z - r.pos[1]) < 2.25) site = i;
    }
    beam.visible = held.visible = open && !driving && kit.torch;
    for (const id in hands) hands[id].visible = !modal && !driving && kit.hand === id && has(id);
    if (beam.visible) {
      beam.position.copy(C.position);
      beam.target.position
        .set(0, 0, -1)
        .applyQuaternion(C.quaternion)
        .add(C.position);
    }
    $("take").hidden = has("torch") || hypot(x + 1.92, z - 8.7) > 4.6;
    $("bag").hidden = $("how").hidden = !!modal;
    $("bag").textContent = "K　Toolkit　" + kit.bag.length;
    $("pickup").hidden = !grip && site == null;
    $("pickup").innerHTML =
      (grip ? "<kbd>"+(near||busyHere()?"G":"E")+"</kbd> Pack " + grip.name : "") +
      (site != null ? "　<kbd>"+(near||grip||busyHere()?"Q":"E")+"</kbd> Inspect " + requests[site].title : "");
  }
  function key(e) {
    if (modal === "repair") {
      if (e.code === "Escape") close();
      return true;
    }
    if (e.code === "KeyK" && (!modal || modal === "tools")) {
      inventory();
      return true;
    }
    if (modal) return false;
    if (e.code === "KeyG") grab();
    if (e.code === "KeyQ" && site != null) {
      if (driving) speed = 0;
      inspect(site);
    }
    if (e.code === "KeyH") toggle();
    if (e.code === "KeyY") carry();
    return false;
  }
 let preview;
 function inventory(tab='bag'){
   if(modal==="tools")close();if(modal&&modal!=="handbook")return;
   drag=false;keys={};modal='handbook';panel.className='board handbook';panel.hidden=false;
   document.body.classList.add('readingKit');
   panel.innerHTML='<div class="kitHead"><div><small>Ingrid　 /　 Rjukan</small><h2>'+(tab==='keys'?'Controls':'My toolkit')+'</h2></div><div><button id="showTools">K　Toolkit</button><button id="showKeys">?　Controls</button><button id="kitExit">Esc　×</button></div></div>';
   $('kitExit').onclick=close;$('showTools').onclick=()=>inventory();$('showKeys').onclick=()=>inventory('keys');
   $(tab==='keys'?'showKeys':'showTools').classList.add('selected');panel.scrollTop=0;
   const content=document.createElement('div');panel.append(content);
   if(tab==='keys'){
     const groups=[
       ['Explore',[['W A S D','Walk'],['Shift','Hold to run'],['Space','Jump'],['Arrows','Look around or drag'],['E','Talk, use, pick up, board'],['T','Talk to another local']]],
       ['Tools & light',[['G','Pick up a tool (or E)'],['K','Open toolkit'],['H','Toggle torch or headlight'],['Y','Swap the tool in your hand'],['E','Pick up a found object (3 fit in your hands)'],['Q','Inspect a lamp (or E)'],['L','Use the light bench'],['1 2 3 4 5 6','Choose bench controls']]],
       ['Snowmobile',[['F','Mount or dismount'],['W S','Throttle or reverse'],['A D','Steer'],['Space','Brake'],['V','Pack fuel or refill'],['R','Return to town with sled']]],
       ['Festival',[['I','Talk to Thor'],['C','Use festival objects (or E)'],['Z','Change shell or fitting'],['X','Call about a sign'],['P','Record a sign reading'],['N','Road radio & races']]],
       ['Conversations',[['1 2 3 4','Choose a reply'],['Arrows','↑ ↓ Select  ·  ← → Pages'],['Enter','Confirm or save writing'],['Esc','Leave a conversation']]],
       ['Journal & view',[['O','Valley map and routes'],['J','Journal and readings'],['B','Dispatch & photographs'],['M','Toggle sound'],['U','Hide or show display'],['?','Keyboard guide']]]
     ];
     content.innerHTML='<p>Try a key here to see what it does. The game is paused.</p><div id="keyGrid">'+groups.map(([title,rows])=>'<section><h3>'+title+'</h3>'+rows.map(([keys,line])=>'<div data-bind="'+keys+'"><span>'+line+'</span><span>'+keys.split(' ').map(key=>'<kbd>'+key+'</kbd>').join('')+'</span></div>').join('')+'</section>').join('')+'</div>';
     return
   }
   content.innerHTML='<div class="kitMeta">'+kit.bag.length+' of 5 tools packed　 ·　 '+state.tank.toFixed(1)+' s fuel'+(state.can?'　 ·　 Spare can':'')+(state.festival.ice?'　 ·　 Festival ice':'')+'</div><div id="toolGrid"></div><div class="kitBottom"><span>Drag a model to turn it. Press G near a tool to pack it.</span><button id="tasks">Repairs & fuel　›</button></div>';
   $('tasks').onclick=kitLeads;
   if(!preview){
     const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
     renderer.setSize(360,252,false);
     const scene=new T.Scene(),cam=new T.OrthographicCamera(-.78,.78,.546,-.546,.01,20);
     cam.position.set(0,.56,3);cam.lookAt(0,0,0);
     const key=new T.DirectionalLight(0xfff3de,3.1);key.position.set(2,3,4);
     const edge=new T.DirectionalLight(0xcde7ff,3);edge.position.set(-3,2,-3);
     scene.add(key,edge,new T.HemisphereLight(0xffffff,0xccdded,1.7));
     preview={renderer,scene,cam}
   }
   for(const t of tools){
     const ready=has(t.id),card=document.createElement('section');
     const needs=requests.find(r=>r.need.includes(t.id)&&!kit.fixed.includes(requests.indexOf(r)));
     const text=ready?t.use:t.spot[0].toUpperCase()+t.spot.slice(1)+'.';
     const action=!ready?'Track tool':t.id==='torch'?(kit.torch?'Switch off':'Switch on'):needs?'Find repair':'See uses';
     card.innerHTML='<small>'+(ready?'✓ Packed':'To find')+'</small><canvas width="360" height="252" aria-label="'+t.name+'"></canvas><h3>'+t.name+'</h3><p>'+text+'</p><button>'+action+'</button>';
     if(ready)card.classList.add('packed');
     $('toolGrid').append(card);
     card.querySelector('button').onclick=()=>{
       if(!ready)return route('get/'+t.id);
       if(t.id==='torch'){toggle();inventory();return}
       if(needs){const i=requests.indexOf(needs);route((kit.asked.includes(i)?'fix/':'talk/')+i);return}
       kitLeads()
     };
     const canvas=card.querySelector('canvas'),ctx=canvas.getContext('2d');
     const model=t.g.clone();model.visible=true;model.position.set(0,0,0);
     const root=new T.Group();root.add(model);if(t.id==='mirror')model.rotation.y=-.25;
     const box=new T.Box3().setFromObject(model),v=box.getSize(new T.Vector3());
     model.position.sub(box.getCenter(new T.Vector3()));root.scale.setScalar(.91/Math.max(v.x,v.y,v.z,.01));
     const draw=()=>{
       const {renderer,scene,cam}=preview;
       scene.add(root);renderer.render(scene,cam);scene.remove(root);
       ctx.clearRect(0,0,360,252);ctx.drawImage(renderer.domElement,0,0)
     };
     draw();let start;
     canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);start=e.clientX};
     canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){root.rotation.y+=(e.clientX-start)*.023;start=e.clientX;draw()}};
   }
 }
 $('how').onclick=()=>inventory('keys');

  $("bag").onclick = ()=>inventory();
  function takeTorch() {
    if (modal !== "work" || hypot(x + 1.92, z - 8.7) > 4.6 || has("torch"))
      return;
    grip = tools[0];
    grab();
  }
  $("take").onclick = takeTorch;
  return {
    use() {
      if (modal) return false;
      if (grip && !has(grip.id)) { grab(); return true }
      if (site != null) { if (driving) speed = 0; inspect(site); return true }
      return false;
    },
    takeTorch,
    inventory,
    repairCam,
    frame,
    guide,
    key,
    talk,
    option(i) {
      return kit.fixed.includes(i)
        ? "The lamp is working. Who else needs help?"
        : !missing(i).length
          ? "I have the tools for the " + requests[i].title.toLowerCase() + "."
          : requests[i].question;
    },
  };
})();

const exhibit = new T.Group();
S.add(exhibit);
exhibit.position.set(6.62, 0, 1.15);
exhibit.rotation.y = -0.83;
for (let d of [-1, 1])
  flat(exhibit, wood, d * 0.65, 0.84, 0, 0.095, 1.68, 0.09);
flat(exhibit, 0x50382b, 0, 1.53, 0, 1.84, 1.1, 0.09);
flat(exhibit, 0xeee3cd, 0, 1.53, 0.052, 1.75, 1.03, 0.012);
flat(
  exhibit,
  basic(0xfff7eb, { map: printPhoto }),
  0,
  1.59,
  0.068,
  1.61,
  0.76,
  1,
  plane,
);
flat(
  exhibit,
  label("RJUKAN   1913   /   2013"),
  0,
  1.095,
  0.07,
  1.44,
  0.15,
  0.018,
);
exhibit.visible = state.winter.phase === "shown";
const mobility = (() => {
  state.tank ??= 25;
  state.can ??= false;
  let jump = 0,
    vy = 0,
    standing = true,
    walk = 0,
    bob = 0,
    low = false;
  const stops = [
    [4.5, 11.2, "Hotel"],
    [-3.7, -19.25, "North bank"],
    [2.8, -45, "Lookout"],
    [-4, -62.7, "Summit"],
  ];
  for (let [u, v, n] of stops) {
    let h = height(v),
      g = new T.Group();
    S.add(g);
    g.position.set(u, h, v);
    const part = (m, ...args) => flat(g, m, ...args);
    block(u, v, 0.81, 0.6);
    for(let j=0;j<2;j++)prop('crate',g,0,.41*j,0,[.9,.41,.61]);
    part(label("DRIVSTOFF"), 0, 0.54, 0.31, 0.81, 0.155, 0.02);
    for (let i of [-1, 1]) {
      let a = 0.205 * i;
      part(0xb43320, a, 1.06, 0, 0.33, 0.48, 0.24);
      for (let j of [-1, 1])
        part(0x8a2317, a, 1.07, 0.125, 0.028, 0.37, 0.02).rotation.z = j * 0.64;
      part(0x252425, a + 0.11, 1.32, 0, 0.086, 0.06, 0.105);
      part(0xbb3528, a - 0.04, 1.36, 0, 0.16, 0.05, 0.078);
    }
    halo(u, h + 1.43, v, 0.65);
  }
  const dist = ([a, b]) => hypot(x - a, z - b),
    find = () => stops.slice().sort((a, b) => dist(a) - dist(b))[0];
  function fuel() {
    if (driving && abs(speed) > 1) return notify("Brake before refuelling.");
    if (dist(find()) < 2.6 || (kitNear() && state.can)) state.fuelRoute = false;
    if (kitNear() && state.can && state.tank < 24.99) {
      state.tank = 25;
      state.can = false;
      low = false;
      notify("Full tank · 25 seconds of throttle");
      chime(525);
    } else if (dist(find()) < 2.6) {
      if (driving) {
        state.tank = 25;
        low = false;
        notify("Tank full");
      } else if (!state.can) {
        state.can = true;
        notify("Fuel can packed · Press V beside the snowmobile");
      } else notify("One can is already in your toolkit");
    } else
      notify(
        state.can
          ? "Bring the can to the snowmobile."
          : find()[2] + " fuel · " + Math.round(dist(find())) + " m",
      );
    patrol.event("fuel",{tank:state.tank,can:state.can});save();
  }
  const kitNear = () => driving || dist(state.park) < 3.6;
  function burn(dt) {
    const prev = state.tank;
    state.tank = max(0, state.tank - dt);
    if (state.tank <= 5 && prev > 5) notify("Low fuel · Look for a red can");
    if (state.tank === 0) {
      patrol.event("empty");
      speed = 0;
      notify(
        state.can
          ? "Empty · V to refuel"
          : "Empty · F to get off and look for fuel",
      );
      save();
    }
  }
  function floor(u, v) {
    let y = 0;
    for (let [a, b, w, d, t] of blocks)
      if (t && abs(a - u) < w && abs(b - v) < d) y = max(y, t);
    return y;
  }
  function step(dt, f, r, sprint) {
    const foot = floor(x, z);
    if (standing && jump > foot + 0.04) standing = false;
    if (!standing) {
      vy -= 19 * dt;
      jump += vy * dt;
      if (jump <= foot) {
        jump = foot;
        standing = true;
        vy = 0;
      }
    }
    walk += (+(f || r ? 1 : 0) - walk) * min(1, dt * 10);
    bob = standing ? sin(time) * (sprint ? 0.048 : 0.023) * walk : 0;
  }
  function key(e) {
    if (modal) return;
    if (e.code === "KeyV") fuel();
    if (e.code === "Space" && !driving) {
      e.preventDefault();
      if (standing) {
        standing = false;
        vy = 6.75;
      }
    }
  }
  function hint() {
    const f = find(),
      can = dist(f) < 2.6;
    $("fuel").hidden =
      !!modal ||
      !(
        driving ||
        can ||
        state.tank === 0 ||
        (state.can && kitNear() && state.tank < 24.99)
      );
    $("fuel").textContent =
      (driving ? "Fuel " + state.tank.toFixed(1) + " s　" : "") +
      (state.can && kitNear() && state.tank < 24.99
        ? "V　Refuel"
        : can
          ? driving
            ? "V　Fill tank"
            : state.can
              ? "Carrying fuel"
              : "V　Pack fuel can"
          : !state.tank
            ? driving
              ? "F　Dismount"
              : state.can
                ? "Return to sled"
                : "Find fuel · " + f[2]
            : "");
    if ((!state.tank || state.fuelRoute) && !modal) {
      let [a, b] = state.can ? state.park : f;
      target = { x: a, z: b, h: 1.55, d: hypot(x - a, z - b) };
      $("quest").querySelector("small").textContent = state.tank
        ? "Fuel supply"
        : "Out of fuel";
      $("goal").textContent = state.can
        ? "Take the can back to your sled"
        : "Find a red can at the " + f[2].toLowerCase();
    }
  }
  return {
    findFuel() {
      state.fuelRoute = true;
      notify("Red fuel cans · V to collect");
    },
    step,
    burn,
    key,
    hint,
    get feet() {
      return jump;
    },
    get eye() {
      return jump + bob;
    },
    get standing() {
      return standing;
    },
    reset() {
      jump = vy = 0;
      standing = true;
    },
  };
})();

if ((window.RJ_ENTRY === "borrowed" || /Borrowed-Light/i.test(location.pathname)) && !driving && !state.pos)
  study.open();
// Keep snow impressions local to the current walk.
const imprints = (() => {
  const m = basic(0x455876, {
    map: radial("255,255,255"),
    opacity: 0.62,
    transparent: true,
    depthWrite: false,
  });
  const footprints = new T.InstancedMesh(plane, m, 350),
    dummy = new T.Object3D();
  footprints.frustumCulled = false;
  footprints.count = 0;
  S.add(footprints);
  let ux = x,
    uz = z,
    side = 1,
    slot = 0;
  function stamp(u, v, r, w, h) {
    dummy.position.set(u, height(v) + (v < -8 && v > -18 ? 0.051 : 0.038), v);
    dummy.rotation.set(
      -pi / 2 + (v < -19 && v > -61.5 ? 0.3805 : 0),
      0,
      r,
      "XYZ",
    );
    dummy.scale.set(w, h, 1);
    dummy.updateMatrix();
    footprints.setMatrixAt(slot, dummy.matrix);
    slot = (slot + 1) % 350;
    footprints.count = min(350, footprints.count + 1);
    footprints.instanceMatrix.needsUpdate = true;
  }
  return () => {
    let d = hypot(x - ux, z - uz);
    if (d < (driving ? 0.23 : 0.55)) return;
    let a = Math.atan2(x - ux, uz - z);
    if (d < 1.4 && mobility.feet < 0.05) {
      if (driving) {
        for (let j of [-0.5, 0, 0.5])
          stamp(x + j * cos(a), z + j * sin(a), -a, j ? 0.145 : 0.45, 0.97);
      } else {
        side = -side;
        const u = x + 0.108 * side * cos(a),
          v = z + 0.108 * side * sin(a);
        stamp(u, v, -a, 0.21, 0.36);
        stamp(u - 0.12 * sin(a), v + 0.12 * cos(a), -a, 0.18, 0.18);
      }
    }
    ux = x;
    uz = z;
  };
})();
function visitExhibition() {
  modal = "display";
  panel.hidden = false;
  panel.className = "board";
  panel.innerHTML =
    "<div class=head><div><small>Liv’s exhibition　 /　 Rjukan</small><h2>A century to catch the sun</h2></div><button id=backPhoto>Close　Esc</button></div><div id=printView></div><p><b>1913</b>　An idea circulates in Rjukan. Could mirrors on the mountainside send winter sun down to the workers in the valley?</p><p><b>2005</b>　Local artist Martin Andersen revives the idea.</p><p><b>2013</b>　Three computer-controlled mirrors start following the sun, reflecting its light onto the square about 450 metres below.</p><p class=meta>Illustration created for the game. Liv and her photograph are fictional.</p><p>Ingrid, you found a way to warm a tiny catch. What would happen to our patch of sunlight if the mountain mirrors stopped turning?</p>";
  let img = printPhoto.image.cloneNode();
  img.style.width = "100%";
  $("printView").append(img);
  $("backPhoto").onclick = close;
}
const headlamp = new T.SpotLight(0xffdfab, 45, 18, 0.42, 0.56, 1.35);
sled.add(headlamp);
headlamp.position.set(0, 0.83, -1.16);
headlamp.target.position.set(0, 0, -6);
sled.add(headlamp.target);

import routeData from "./route.json";
import gearData from "./toolkit.json";
let challengeHook = null, evidenceHook = null;
const patrol = (() => {
 const {stations,route,limit}=routeData;
 const p=state.patrol??={lamp:true,events:[],serial:0,best:null,track:null,run:null,sites:{}};
 p.seconds??=0;
 const distance=([u,v])=>hypot(u-x,v-z);
 function event(action,data={}){
   const row={seq:++p.serial,action,activeSeconds:+p.seconds.toFixed(2),day:state.day,x:+x.toFixed(2),z:+z.toFixed(2),ride:driving,...data};
   p.events.push(row);
   if(p.events.length>500)p.events.shift();
   evidenceHook?.(row);challengeHook?.(row);
   return row.seq;
 }
 const sites=stations.map(s=>{
   const d=p.sites[s.id]??={mode:0,done:false,idea:null,readings:[],pair:null};
   const [u,v]=s.pos,g=new T.Group();S.add(g);g.position.set(u,height(v),v);
   g.rotation.y=-Math.sign(u)*.28;
   block(u,v,.69,.31);
   flat(g,steel,0,.7,0,.085,1.4,.085);
   flat(g,paint,0,.53,0,.094,.18,.096);
   flat(g,dark,0,1.39,0,1.28,.86,.15);
   flat(g,snow,0,1.86,.06,1.38,.09,.35);
   const beacon=flat(g,new T.MeshBasicMaterial({color:0x35404a}),0,1.98,0,.19,.16,.14);
   const cv=document.createElement('canvas');cv.width=512;cv.height=320;
   const c=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
   flat(g,new T.MeshBasicMaterial({map:tex}),0,1.39,.081,1.21,.76,1,plane);
   return {...s,d,c,tex,beacon};
 });
 function sample(s){
   const [u,v]=s.pos, range=distance(s.pos),angle=Math.atan2(u-x,z-v)-yaw;
   const lamp=driving?p.lamp&&state.tank>0:!!state.kit.torch;
   const aligned=range<12&&cos(angle)>.91&&z>v-.2;
   const input=aligned&&lamp?Math.round((driving?110:76)/(1+.018*range**2)):0;
   const m=s.d.mode,pipe=s.id==='split',cover=s.id==='cover';
   const power=input*(pipe&&m===1?2:1);
   const end=Math.round(power*(pipe?[.94,.94,0][m]:cover?[.62,0,.91][m]:.78));
   const side=pipe&&m===2?Math.round(power*.83):0;
   const edges=!end?'dark':cover&&m===0?'blurred':'sharp';
   return {lamp,aligned,input:power,end,side,edges,mode:m,heading:+yaw.toFixed(3),range:+range.toFixed(2)};
 }
 function draw(s,r){
   const {c,d}=s,key=[r.end,r.side,d.mode,d.done].join('/');
   if(key===s.last)return;s.last=key;
   s.beacon.material.color.set(d.done?0x72ffe0:0x374452);
   if(d.done&&s.id==='return')r={...r,end:85,edges:'sharp'};
   c.fillStyle='#0c1821';c.fillRect(0,0,512,320);
   c.textAlign='center';c.fillStyle=d.done?'#79ffe0':'#fac17b';c.font='bold 28px Arial';c.fillText(localize(s.name.toUpperCase()),256,43,490);
   const light=n=>n?'rgb(255,220,135)':'#1c2932';
   c.save();
   if(s.id==='split'){
     c.lineWidth=9;c.strokeStyle='#82929d';c.strokeRect(48,111,416,66);c.clearRect(222,166,68,16);
     c.fillStyle=light(r.input);c.fillRect(48,136,212,15);
     c.fillStyle=light(r.end);c.fillRect(260,136,204,15);
     c.fillStyle=light(r.side);c.fillRect(248,144,16,92);
     if(d.mode===2){c.translate(256,144);c.rotate(.785);c.fillStyle='#baf5ff';c.fillRect(-44,-5,88,10)}
   }else{
     if(r.edges==='blurred')c.filter='blur(29px)';
     c.globalAlpha=min(1,r.end/78);
     c.fillStyle=light(r.end);c.beginPath();c.moveTo(130,114);for(const [a,b] of [[275,114],[275,65],[390,150],[275,232],[275,183],[130,183]])c.lineTo(a,b);c.fill();
   }
   c.restore();c.fillStyle='#e3edf3';c.font='27px Arial';c.fillText(localize(d.done?'✓  IN SERVICE':s.modes[d.mode]),256,290,490);s.tex.needsUpdate=true;
 }
 const nearest=()=>sites.filter(s=>distance(s.pos)<10&&z>s.pos[1]-.4).sort((a,b)=>(a.id===p.track&&!a.d.done?-1:b.id===p.track&&!b.d.done?1:distance(a.pos)-distance(b.pos)))[0];
 const missing=s=>s.need.filter(id=>!state.kit.bag.includes(id)).map(id=>gearData.tools.find(t=>t.id===id));
 const desc=(s,r)=>s.id==='split'?'End '+r.end+' · side '+r.side:'Return '+r.end+' · '+r.edges;
 function button(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;panel.append(b)}
 function page(name,story){
   if(modal)close();speed=0;keys={};drag=false;modal='patrol';panel.hidden=false;panel.className='conversation';panel.innerHTML='<small>INGRID　 /　 ROAD RADIO</small><h2></h2><p></p>';
   panel.querySelector('h2').textContent=name;panel.querySelector('p').textContent=story;panel.scrollTop=0;
 }
 function point(s){
   const item=missing(s)[0];
   p.track=s.id;state.fuelRoute=false;state.kit.guide=null;
   close();save();notify(item&&s.d.pair?item.name+' · '+item.spot:'Face '+s.name+' from the south · X to call');
 }
 function call(s){
   const d=s.d,last=d.readings.at(-1),local=locals[s.npc][2],here=nearest()===s;
   const hypothesis=p.events.find(e=>e.action==='predict'&&e.site===s.id);
   const observed=d.evidence?.find(t=>s.id==='return'?!t.lamp:t.mode===0);
   let feedback='';
   if(observed&&hypothesis){
     const earlier=hypothesis.seq<observed.seq;
     feedback=(earlier?'You expected “':'You chose “')+s.ideas[hypothesis.choice]+'”. '+(s.id==='return'?'With the beam off':s.modes[0])+' gave '+desc(s,observed)+'. '+(hypothesis.choice===s.answer?'Where else on the trail would that happen?':'What would you change in your explanation?');
   }
   page(s.name,local+' — '+(d.done?s.result+' '+feedback:feedback||s.story));
   if(!d.done){
     const instruction=document.createElement('div');instruction.style.marginBottom='12px';
     instruction.textContent=d.pair?(missing(s).length?'Bring '+missing(s).map(t=>t.name).join(' + '):d.mode!==s.goal?'Z · Set '+s.modes[s.goal]+' before installing.':'Ready to install.'):'H  Light   ·   P  Save reading   '+(s.modes.length>1?'·   Z  Change setup':'·  Compare on and off');
     panel.append(instruction);
     if(d.pair){
       const a=document.createElement('div');a.style.color='#ffda97';
       const records=d.evidence??d.pair.map(id=>d.readings.find(t=>t.seq===id)).filter(Boolean);
       a.textContent=records.map(t=>(s.id==='return'?(t.lamp?'Beam on':'Beam off'):s.modes[t.mode])+' · '+desc(s,t)).join('   →   ');
       panel.append(a);
     }
     if(last&&!d.pair){const line=document.createElement('div');line.textContent='Last test · '+s.modes[last.mode]+' · '+desc(s,last);panel.append(line)}
     if(d.idea===null||d.revise){
       const q=document.createElement('p');q.textContent=s.question;panel.append(q);
       s.ideas.forEach((idea,i)=>button(idea,()=>{
         event(d.idea===null?'predict':'revise',{site:s.id,choice:i,after:last?.seq??null});d.idea=i;d.revise=false;save();call(s)
       }));
     }else button('My prediction · '+s.ideas[d.idea]+'  /  Change',()=>{d.revise=true;call(s)});
     if(here){
       button('Aim at sign and return to the road',()=>{yaw=Math.atan2(s.pos[0]-x,z-s.pos[1]);pitch=-.09;if(driving)state.park=[x,z,yaw];p.track=s.id;close();save()});
       if(d.pair&&d.mode===s.goal&&!missing(s).length)button('Install '+(s.id==='return'?'battery beacon':s.modes[s.goal])+'  ·  +'+s.pay+' kr',()=>{
         d.done=true;state.rep++;state.cash+=s.pay;p.track=null;
         event('install',{site:s.id,evidence:d.pair,tools:s.need,idea:d.idea});save();chime(760);call(s)
       });
     }
     if(!here||missing(s).length&&d.pair)button(d.pair&&missing(s).length?'Locate '+missing(s)[0].name:'Mark the sign',()=>point(s));
     button('Ask '+local+' for a hint',()=>{event('hint',{site:s.id});panel.querySelector('p').textContent=s.tip+(d.pair?' '+missing(s).map(t=>t.name+' · '+t.spot).join(' / '):'');save()});
   }else{
     const next=sites.find(t=>!t.d.done);
     button('How does that connect to Rjukan?',()=>{
       event('history',{site:s.id});
       panel.querySelector('p').textContent=local+' — '+[
         'The mountains cut off direct winter sun here. Our mirrors still need sunlight up on the ridge. What would happen if a cloud covered them?',
         'An idea from 1913 finally reached the square in 2013. Three mirrors above town steer sunlight into the valley. As the sun moves, which way should a mirror turn?',
         'Look at the old crowd in my photograph. They share a patch of light. Would spreading it over the whole square give each person as much light? Try the frosted cover on the bench.'
       ][s.npc]
     });
     button(next?'Follow up with '+locals[next.npc][2]+' · '+next.name:'Try the summit run',()=>next?call(next):radio());
   }
   button('Back to road  ·  Esc',close)
 }
 function record(s){
   const d=s.d,r=sample(s);
   if(d.done)return call(s);
   if(!r.aligned)return notify('Face the sign · X to aim');
   if(driving&&!state.tank)return notify('No power · Find fuel');if(!driving&&!state.kit.bag.includes('torch'))return notify('Grab the torch at the bench or use the sled.');
   const row={...r,site:s.id,idea:d.idea,ride:driving,x:+x.toFixed(2),z:+z.toFixed(2)};
   row.seq=event('measure',row);
   const match=d.readings.findLast(t=>t.x===row.x&&t.z===row.z&&t.ride===driving&&t.heading===row.heading&&
     (s.id==='return'?t.lamp!==r.lamp&&max(t.input,r.input)>0:t.input===r.input&&r.input>0&&min(t.mode,r.mode)===0&&max(t.mode,r.mode)===s.goal));
   d.readings.push(row);if(d.readings.length>40)d.readings.shift();
   if(match){d.pair=[match.seq,row.seq];d.evidence=[match,row];event('compare',{site:s.id,readings:d.pair});chime(580)}
   p.track=s.id;save();
   notify(match?desc(s,match)+' → '+desc(s,row):'Logged · '+desc(s,r)+' · '+(s.id==='return'?'H switch beam':'Z change setup'));
 }
 const reward=()=>80+10*sites.filter(s=>s.d.done).length;
 const gates=route.map(([u,v],i)=>{
   const g=new T.Group();S.add(g);g.position.set(u,height(v),v);
   for(const a of [-1,1]){
     flat(g,paint,a*1.38,1,0,.055,2,.055);
     flat(g,new T.MeshBasicMaterial({color:0xffb253}),a*1.21,1.75,0,.36,.44,.04);
    }
   const arrow=new T.Group();g.add(arrow);
   const glow=new T.MeshBasicMaterial({color:0x92ffdf});
   for(const a of [-1,1])flat(arrow,glow,.21*a,2.35,0,.55,.11,.1).rotation.z=-a*.55;
   g.userData.arrow=arrow;return g
 });
 function cancel(reason){if(p.run){event('runEnd',{reason,...p.run});p.run=null;save()}}
 function radio(){
   page('The morning post','Astrid — The mirror crew is waiting for breakfast. Ride through five amber gates from the square to the summit in '+limit+' seconds. Each sign you fix adds a green guide and 10 kr per run.'+(p.best?'  Best · '+p.best.toFixed(1)+' s':''));
   panel.classList.add('directory');if(p.run)button('Stop the run',()=>{cancel('stopped');close()});
   else button('Start breakfast run  ·  '+reward()+' kr',()=>{
     close();
     if(!driving&&distance(state.park)<3.6)toggleRide();
     if(!driving||z<4||z>12||abs(x)>4)return notify('Start on the sled in the square · R to recall');
     if(!state.tank)return notify('Fill the tank first · V');
     p.run={gate:0,time:0,pay:reward()};yaw=0;pitch=-.055;state.park=[x,z,yaw];speed=0;event('runStart');save();chime(480);
   });
   sites.forEach(s=>button((s.d.done?'✓  ':'')+locals[s.npc][2]+'  ·  '+s.name+'   /   '+s.d.readings.length+' tests',()=>call(s)));
   if(p.track)button('Clear route marker',()=>{p.track=null;close();save()});
   button('Review field notes  ·  '+p.events.length+' events',notes);
   button('Close  ·  Esc',close)
 }
 function notes(){
   page('Field notes','Local to this save. A matched test keeps the source and position fixed while one condition changes.');
   panel.classList.add('directory');for(const s of sites){
     const d=s.d,b=document.createElement('p');b.style.font='15px/1.5 Segoe UI';b.style.whiteSpace='pre-line';
     b.textContent=[s.name+' · '+(d.done?'installed':d.pair?'paired':'exploring'),s.question,'Prediction · '+(s.ideas[d.idea]??'open'),...d.readings.slice(-4).map(t=>'#'+t.seq+' '+s.modes[t.mode]+' · '+(t.lamp?'on':'off')+' · '+desc(s,t))].join('\n');panel.append(b);
   }
   button('Export local evidence  ·  JSON',()=>{
     const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:2,mastery:state.mastery,pack:state.pack,session:state.team?'team':'student',challenge:state.challenge,valley:state.valley,units:'simulated relative light',stations,festival:state.festival,patrol:p,bench:state.study.notes,thaw:state.winter.trials},null,2)],{type:'application/json'}));a.download='Rjukan-field-notes.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
   });button('Back to radio',radio);
 }
 function key(e){
   if(modal==='patrol'){
     if(['Escape','KeyX','KeyN'].includes(e.code))close();
     else if(e.code==='KeyE'||e.code==='ArrowUp'||e.code==='ArrowDown'){
       e.preventDefault();const options=[...panel.querySelectorAll('button')],n=options.indexOf(document.activeElement);
       if(e.code==='KeyE')options[max(n,0)]?.click();
       else options[(n+(e.code==='ArrowUp'?-1:1)+options.length)%options.length]?.focus();
     }
     return true
   }
   if(modal)return false;
   const s=nearest();
   if(e.code==='KeyN')radio();
   else if(e.code==='KeyH'&&driving){p.lamp=!p.lamp;event('headlamp',{on:p.lamp});save()}
   else if(e.code==='KeyX'){if(s)call(s);else radio()}
   else if(s&&e.code==='KeyZ'&&!s.d.done){
     if(s.modes.length===1)return notify('Use H to switch the light source');
     s.d.mode=(s.d.mode+1)%s.modes.length;event('setup',{site:s.id,mode:s.d.mode});save()
   }else if(s&&e.code==='KeyP'){if(abs(speed)>1)return notify('Brake to take a reading');record(s)}
   else return false;
   return true
 }
 const action=document.createElement('button');action.id='road';$('hud').append(action);
 function advance(dt){const run=p.run;
   if(run&&!modal){
     run.time+=dt;
     if(!driving||run.time>limit||!state.tank){
       cancel('interrupted');notify('Breakfast run stopped · N to retry in the square');return
     }
     if(distance(route[run.gate])<1.5&&abs(x-route[run.gate][0])<=1.38){
       event('gate',{gate:++run.gate,seconds:run.time});chime(390+run.gate*75);
       if(run.gate===route.length){
         p.best=min(p.best??Infinity,run.time);const pay=run.pay??80;state.cash+=pay;cancel('delivered');logEvent('Breakfast delivered · '+run.time.toFixed(1)+' s · +'+pay+' kr');return
       }
     }
   }

 }
 function guide(dt){
   if(!modal)p.seconds+=dt;
   const run=p.run;
   gates.forEach((g,i)=>{
     g.visible=!!run&&i>=run.gate;
     const help=sites[i]?.d.done;
     g.userData.arrow.visible=!!help;
     if(g.visible){
       const color=help?0x91ffe0:p.lamp?0xffb253:0x84513c;
       g.children[1].material.color.set(color);g.children[3].material.color.set(color);
     }
   });
   for(const s of sites)draw(s,sample(s));
   const s=nearest(),mount=!driving&&distance(state.park)<3.6&&!(s&&state.kit.torch);
   action.hidden=!!modal||(!mount&&!driving&&!s);
   let msg=mount?'F   Ride snowmobile   ·   '+state.tank.toFixed(1)+' s fuel':driving?'H   Lights '+(p.lamp?'on':'off')+'    /    N   Morning post':'X   Road radio';
   action.onclick=mount?()=>{action.blur();toggleRide()}:radio;
   if(s&&!mount&&!run){
     const d=s.d,r=sample(s);
     const next=d.pair?(missing(s)[0]?'Find '+missing(s)[0].name:d.mode===s.goal?'X install':'Z choose '+s.modes[s.goal]):'P log';
     msg='X   '+s.name+'    /    '+(d.done?'✓ In service':!r.aligned?'Aim beam':(s.modes.length>1?'Z '+s.modes[d.mode]+'  ·  ':'')+'H '+(r.lamp?'on':'off')+'  ·  '+desc(s,r)+'  ·  '+next);
     action.onclick=()=>call(s);
   }
   action.textContent=run?'N   Radio   /   Follow the flags':msg;
   const track=sites.find(t=>t.id===p.track);
   if((run||track&&!job()&&!state.kit.guide)&&state.tank&&!state.fuelRoute){
     const part=!run&&track.d.pair&&missing(track)[0],pos=run?route[run.gate]:part?part.pos:track.pos;
     target={x:pos[0],z:pos[1],h:2.3,d:distance(pos)};
     $('quest').querySelector('small').textContent=run?'Morning post · '+(limit-run.time).toFixed(1)+' s':'Trail repair';
     $('goal').textContent=run?'Gate '+(run.gate+1)+' / '+route.length:part?'G  '+part.name:'X  '+track.name;
   }
 }
 return {advance,key,guide,radio,event,cancel,call:i=>call(sites.find(s=>s.npc===i)),lamp:()=>p.lamp}
})();

import tale from './festival.json';
const festival=(()=>{
 const f=state.festival??={idea:'',started:false,mark:null,pipe:0,ice:false,cover:0,seen:[],steps:false,faces:false,reflection:'',motor:litUp,invited:false};
 const {places,covers}=tale;
 places.keeper=[locals[1][0],locals[1][1],'Talk to Eirik'];
 const nearPlace=id=>hypot(x-places[id][0],z-places[id][1])<3.05;
 const has=id=>state.kit.bag.includes(id);
 const log=(kind,data={})=>{patrol.event('festival.'+kind,data);save()};
 const hud=thorHud($('hud')),{banner,face,resting,button,prize}=hud;
 const caption=document.createElement('p'),speaker=document.createElement('strong'),lineText=document.createTextNode('');
 caption.className='captionLine';caption.setAttribute('aria-live','polite');caption.append(speaker,lineText);
 const actions=document.createElement('div'),cueButton=document.createElement('button'),dismiss=document.createElement('button');
 actions.className='captionActions';dismiss.className='gotIt';dismiss.textContent='Got it';
 face.onclick=menu;button.onclick=()=>world.toggleTrail();hud.active(false);
 dismiss.onclick=()=>{hush();hushVoice();face.focus()};actions.append(button,cueButton,dismiss);banner.append(caption,actions,prize);
 let until=0,clock=0,context='',intro=0,watch=0,said=null,shown=0,thorPage=false;
 function speak(who,line,seconds=8){talk(who,line);speaker.textContent=who+' ·';lineText.textContent=line;caption.scrollTop=0;until=clock+max(seconds,600);said=[x,z];shown=clock}
 function hush(){until=0;said=null}
 function page(who,line){
   if(modal)close();keys={};speed=0;drag=false;modal='festival';
   panel.hidden=false;panel.className='conversation';
   panel.innerHTML='<small>RJUKAN　 /　 WINTER FESTIVAL</small><h2></h2><p></p>';
   thorPage=who.startsWith('Thor');
   panel.querySelector('h2').textContent=who;panel.querySelector('p').textContent=line;panel.scrollTop=0;talk(who,line);
 }
 function reply(label,fn){
   const b=document.createElement('button');b.className='reply';if(autoplay.demo)b.dataset.demoLabel=label;b.textContent=label;b.onclick=fn;panel.append(b)
 }
 function write(placeholder,saveText){
   const field=document.createElement('input');field.type='text';field.maxLength=200;field.placeholder=placeholder;
   field.style.cssText='box-sizing:border-box;width:100%;padding:12px;background:#091b2c;color:white;border:1px solid #b39b70;border-radius:6px;font:16px Segoe UI';
   panel.append(field);field.onkeydown=e=>{if(e.code==='Enter'&&field.value.trim())saveText(field.value.trim());if(e.code!=='Escape')e.stopPropagation()};
   field.placeholder=placeholder+'  ·  Enter to save'
 }
 const V=()=>state.valley?.found||{};
 function found(key,value,first){
   log('valley',{key,value});
   if(f.mark===({ride:'lift',solveig:'solveig',lars:'lars',power:'power',lookout:'lookout'})[key])f.mark=null;
   const line=key==='ride'?(value?tale.valley.ride:tale.valley.shade):tale.valley[key];
   if(line&&first!==false)speak('Thor',line,12)
 }
 function follow(id){
   f.mark=id;f.started=true;until=0;state.kit.guide=null;state.winter.mark=false;state.patrol.track=null;
   if(id==='return')state.patrol.track='return';
   close();log('follow',{id})
 }
 function remember(){
   page('Thor, the mountain troll',tale.introduction);
   const keep=(value,where,line)=>{
     f.idea=value;f.started=true;log('idea',{value,afterSun:litUp});follow(where);speak('Thor',line,12)
   };
   for(const [a,b,c] of tale.ideas)reply(a,()=>keep(a,c,b));
   write('I have another idea…',t=>keep(t,null,'I’ll remember that. Let’s see what happens.'));
   panel.querySelector('input').placeholder='Or write your idea and press Enter'
 }
 function recap(){
   const seen=Object.keys(V()).length;page('Ingrid’s festival journal',(f.idea?'My idea was “'+f.idea+'” ':'')+(seen?'I followed the light to '+seen+' place'+(seen>1?'s':'')+' in the valley. ':'')+'Three mirrors on the north ridge brought sunlight to the square. Their motors follow the sun. What changed your mind, or made you more sure?');
   const picture=state.photos.find(t=>t.caption==='Winter festival · Ingrid’s friends');
   if(picture){let photo=document.createElement('img');photo.src=picture.src;photo.style.cssText='width:70%;display:block;margin:12px auto;transform:rotate(-2deg)';photo.alt='The festival photograph in the square';panel.insertBefore(photo,panel.querySelector('p'))}
   const finish=text=>{f.reflection=text;log('reflection',{text});gather()};
   write('What I noticed…',finish);
   if(f.pipe>=2)reply('The light came through the split. It needed a straight path.',()=>finish('The split showed me the path of the light.'));
   if(f.seen.includes(0))reply('The stone cast a shadow, just like the mountain.',()=>finish('The stone helped me see why the valley was shaded.'));
   if(state.patrol.sites.return.pair)reply('The sign went dark without the beam. Mirrors need a source too.',()=>finish('I tried the reflector with the beam off.'));
   const v=V();
   for(const k of ['ride','solveig','lars','power'])if(k==='ride'?v.ride===true:v[k])reply(tale.reflect[k][0],()=>finish(tale.reflect[k][1]));
   reply(f.warned?'The patch moved. The mirrors have to follow the sun.':'I think the mirrors need to turn as the sun moves.',()=>finish('The mirrors have to follow the sun.'));
   reply('I want to sit in the sun a little longer.',close)
 }
 function gather(){
   const together=f.steps&&f.faces;
   page('Astrid',(V().solveig&&V().lars?'Lars and Solveig ran all the way down from the ridge and the river for this. ':'')+(together?'Look down, Ingrid. Three neighbours, all squinting at once. And look at those little lanterns. When the sun slips behind the ridge tonight, I’ll still be able to find my way home.':'There’s our patch of sunlight. Liv set the timer and ran into the picture! But the ridge will take the sun again. Will you help Lars and Solveig light the steps and the portrait bench for tonight?'));
   if(!together)reply('Let’s get the lanterns ready.',()=>follow(f.ice?'table':'pipe'));
   reply('How did Rjukan get its sun back?',()=>history());
   reply('Stay in the square',close)
 }
 function history(){
   page('Liv’s photograph','1913. Someone here proposed putting a mirror on the mountain. In 1928 the Krossobanen cable car took people up to the light. In 2013 three tracking mirrors finally sent sunlight down to the square. Imagine waiting a hundred winters for this picture.');
   if(f.reflection){let p=document.createElement('p');p.textContent='Ingrid — '+f.reflection;panel.append(p)}
   reply('Back to the festival',menu);reply('Put the photograph away',close)
 }
 function menu(){
   if(!f.idea&&!litUp&&!f.started&&!challenge.pending())return remember();
   page('Thor, the mountain troll',f.reflection?'I remember what you told me. “'+f.reflection+'”':f.idea?'You said “'+f.idea+'” What shall we try next?':'Look at the snow on my ridge, then at the square. How can we bring daylight down here without electric lamps?');
   challenge.offer();
   if(!f.idea&&!litUp)reply('I have an idea.',remember);
   if(done)reply(f.reflection?'See everyone in the square':'What happened to my first idea?',f.reflection?gather:recap);
   if(!f.ice)reply('I heard something crack by the grocer’s.',()=>follow('pipe'));
   if(!f.steps||!f.faces)reply('Where are Lars and Solveig making lanterns?',()=>follow('table'));
   if(!state.patrol.sites.return.done)reply('That sign by the bakery shines without a wire.',()=>follow('return'));
   const v=V();
   if(ridgeUnlocked()&&!v.ride)reply('Where does the sunshine stop? I’ll ride Krossobanen.',()=>follow('lift'));
   if(!v.solveig)reply('Solveig is on the south ridge with her stone.',()=>follow('solveig'));
   if(!v.lars)reply('Lars took his ice over the east bridge.',()=>follow('lars'));
   if(!v.power)reply('What does this valley run on?',()=>follow('power'));
   if(!done)reply(litUp?'Come down to the square.':ridgeUnlocked()?'I want to try something on the ridge.':'What does Eirik need?',()=>follow(litUp?'square':ridgeUnlocked()?'ridge':'keeper'));
   if(litUp||state.winter.phase==='shown')reply('Show me the old photograph.',history);
   if(world.need().length&&!litUp)reply('What does the lantern bench still need?',()=>{const o=world.need()[0];follow('obj:'+o.id);speak('Thor',o.where,12)});
   reply('What have I shown so far?',()=>mastery.view());
   if(world.data.held.length||world.data.sent.length)reply('What am I carrying?',()=>world.pack());
   if(!world.data.pair&&!litUp)reply('We are two players.',()=>world.pairUp());
   reply('I’ll find my own way.',()=>follow(null))
 }
 function local(i,show,options,greeting){
   let [hello,ask,answer]=tale.locals[i];if(i===0&&f.ice){ask='Did you see what we salvaged?';answer=f.steps?'You lit my way home with the very ice that stopped our water.':'Ice from a broken pipe. Wait till Lars sees it. Try each shell with the same candle.'}if(i===2&&f.faces){ask='Did Lars smile for you?';answer='He did. He says the soft light makes his freckles look like stars.'}if(i===1&&litUp){ask='Why did you leave the motors on?';answer='The sun moves across the sky. We keep turning the mirrors so the light stays here.'}
   const q=state.patrol.sites;
   let line=world.mood(i)||hello;
   if(i===0&&q.return.pair)line='I watched you blink those headlights. The arrow vanished! So what will people see when they walk here tonight?';
   if(i===1&&q.split.pair)line='You sent a narrow beam round a corner with that little mirror. Could we do the same thing with the sunlight up there?';
   if(i===2&&q.cover.pair)line='That frosted cover made the letters run together. I’d love that soft light on faces. Could you try it with Lars’s ice?';
   if(f.ice&&!f.steps&&!i)line='You’ve got ice on your sleeves! The children left their lantern shells by the café. I need to see each step when I carry out the coffee.';
   if(f.faces&&i===2)line='I can see every freckle and nobody’s squinting. Lars wants a copy for his mum.';
   if(litUp)line=['Quick, Ingrid. Come stand in the light before the coffee gets cold.','My grandfather took the cable car up for a little winter sun. I just walked into the square.','Hold still. Your shadow’s in the frame this time.'][i];
   if(done&&f.steps&&f.faces)line=['I counted the cups twice. Everybody came.','First the sun on the snow, then the lanterns when it goes. You thought of both.','One picture in daylight, one by candlelight. Which shall I send to Lars?'][i];
   const dest=i===0?(f.ice?'table':'pipe'):i===1?(litUp?'square':'ridge'):'table';
   options.unshift([ask,()=>show(answer,[[i===1?'Show me the way.':'I’ll go and look.',()=>follow(dest)]])]);
   if(!f.idea&&!litUp)options.unshift(['Thor asked how we could bring daylight down here.',remember]);
   if(done)options.unshift(['What do you remember about today?',()=>f.reflection?gather():recap()]);
   return greeting?line:null
 }
 function maker(id){
   let g=new T.Group();S.add(g);let [u,v]=places[id];g.position.set(u,0,v);return g
 }
 const pipe=maker('pipe'),table=maker('table');
 const trailGate=new T.Group();trailGate.position.set(0,height(ridgeBoundary),ridgeBoundary);S.add(trailGate);
 for(const side of [-1,1])flat(trailGate,lit(0x655548),side*2.4,.7,0,.2,1.4,.2);
 flat(trailGate,lit(0xbb8650),0,.93,0,5,.22,.18);
 flat(trailGate,lit(0xe0edfa),0,1.08,0,5,.08,.22);
 const iceMat=new T.MeshPhongMaterial({color:0x99d5f7,transparent:true,opacity:.64,shininess:110});
 const amberMat=basic(0xffd080),snowMat=lit(0xe1ecf8);
 const cylinder=new T.CylinderGeometry(.5,.5,1,24);
 for(const a of [-1,1]){
   flat(pipe,steel,a*.49,.77,0,.34,.92,.34,cylinder).rotation.z=pi/2;
   flat(pipe,dark,a*.86,.77,0,.42,.08,.42,cylinder).rotation.z=pi/2;
   flat(pipe,steel,a*.84,.38,0,.14,.76,.14);
   flat(pipe,snowMat,a*.5,.94,0,.91,.07,.24);
 }
 const leak=new T.Group();pipe.add(leak);
 for(let i=0;i<9;i++)flat(leak,iceMat,(i%3-1)*.23,.12+.08*Math.sin(i),.23+.18*Math.floor(i/3),.29,.32,.28).rotation.z=i;
 const split=flat(pipe,amberMat,0,.77,0,.06,.29,.29,cylinder);split.rotation.z=pi/2;
 const end=flat(pipe,amberMat,.962,.77,0,.29,.03,.29,cylinder);end.rotation.z=pi/2;
 const collar=flat(pipe,paint,0,.77,0,.44,.32,.44,cylinder);collar.rotation.z=pi/2;
 block(...places.pipe.slice(0,2),1.85,.42,.99);
 
 worktable(table,texture,2.35,.86,.87);
 prop('bucket',pipe,-1,.01,.65,.59);
 block(...places.table.slice(0,2),2.35,.87,.86);
 function lantern(parent,u,v,w){
   let g=new T.Group();parent.add(g);g.position.set(u,v,w);
   const setBody=lanternBody(g,texture,scans[0]);
   const flame=flat(g,amberMat,0,.26,0,.095,.26,.095,sphere);
   const aura=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xffb85e,depthWrite:false,blending:T.AdditiveBlending}));
   aura.position.y=.28;g.add(aura);
   const poolMat=pool.clone(),spot=flat(g,poolMat,0,.02,0,2,2,1,plane);spot.rotation.x=-pi/2;
   const candle=flat(g,lit(0xffecbe),0,.15,0,.137,.18,.137,cylinder);
   const wick=flat(g,basic(0xff991c),0,.27,0,.05,.088,.05,sphere);
   return (m,on,show=true)=>{
     g.visible=show;setBody(m,on);wick.visible=candle.visible=on&&m===2;
     flame.scale.set(.062,.16+.024*sin(clock*6),.062);flame.position.y=.33;
     flame.visible=on&&m===2;
     aura.visible=spot.visible=on&&m!==0;
     aura.scale.setScalar((m===1?1.05:1.5)+.06*sin(clock*7));
     poolMat.opacity=m===1?.45:.86
   }
 }
 covers.forEach((c,i)=>{
   const t=texture(384,96,ctx=>{ctx.fillStyle='#202829';ctx.fillRect(0,0,384,96);ctx.fillStyle='#ffe4ae';ctx.textAlign='center';ctx.font='bold 44px Georgia';ctx.fillText(localize(c.maker),192,62,366)});
   flat(table,basic(0xffffff,{map:t}),(i-1)*.73,.795,.439,.46,.1,1,plane).rotation.x=-.18
 });
 const lamps=covers.map((_,i)=>lantern(table,(i-1)*.73,.86,0));
 const footlights=[[-5.6,2],[-5.6,3.6],[5.55,1.9],[5.55,2.85]].map(([a,b])=>lantern(S,a,.02,b));
 const stain=flat(pipe,pool.clone(),0,.03,.76,1.4,2,1,plane);stain.rotation.x=-pi/2;
 const patches=mirrors.map(()=>{let m=flat(S,pool.clone(),0,.046,5,6,6,1,plane);m.rotation.x=-pi/2;return m});
 const comparePipes=()=>pipeLab({page,reply,panel,answers:f.pipeAnswers??={},charge:challenge.charge,log,close})();
 function pipeAction(loss=0){
   if(f.ice){page('The grocer','The water’s running again. The ice you saved should be enough for two lanterns. Take it over to the café.');reply('Find the lantern bench',()=>follow('table'));reply('Compare three pipes',comparePipes);reply('Leave',close);return}
   if(!has('torch')){page('Thor','That crack came from the grocer’s water pipe. The water froze and expanded. Which joint split? The vintage torch is on your workbench.');reply('Find the torch',()=>follow('torch'));reply('I’ll come back.',close);return}
   if(!state.kit.torch){speak('Thor','H to light your torch. Point it into the pipe with C.');return}
   const opts=['All of it reaches the far end.','Some light escapes through the crack.','Hardly any light gets through.'];
   if(f.pipe<2&&(f.guess??={})['pipe'+f.pipe]==null){
     page('Thor',f.pipe===0?'Before you shine it: a thin beam goes into the pipe. Where will the light end up?':'Now you’ll spread the beam wider. Where will the light end up this time?');
     opts.forEach((o,n)=>reply(o,()=>{f.guess['pipe'+f.pipe]=n;const right=n===(f.pipe===0?0:1),loss=challenge.charge([right]);log('predict',{site:'pipe',setting:f.pipe,choice:n,label:o,idea:'straight',right});close();pipeAction(loss)}));
     reply('Compare three pipes',comparePipes);reply('I’ll guess later.',close);return
   }
   if(f.pipe<2){
     yaw=Math.atan2(places.pipe[0]-x,z-places.pipe[1]);pitch=-Math.atan2(.85,Math.max(.7,hypot(x-places.pipe[0],z-places.pipe[1])));f.pipe++;log('pipe',{setting:f.pipe,end:f.pipe===1?81:63,side:f.pipe===1?0:18});
     const g=f.guess['pipe'+(f.pipe-1)],right=f.pipe===1?0:1;
     speak('Thor',(f.pipe===1?'A thin beam. Far end 81, crack 0.':'Far end 63, crack 18! Some rays reached the gap.')+' '+revealAnswer(opts[g],opts[right],g===right,loss)+' '+(f.pipe===1?'What if you spread the beam?':'Can you hold that joint for the plumber?'),10);
     return
   }
   if(!has('clamp')){page('The plumber','That stripe of light showed me where to fit the sleeve. My clamp’s on the chest by the bridge. Bring it over and you can keep the ice.');reply('I’ll get it.',()=>follow('clamp'));reply('Compare three pipes',comparePipes);reply('Leave',close);return}
   f.ice=true;state.patrol.track=null;f.mark='table';chime(620);log('ice');speak('The plumber','Water’s running. Here, take the ice. Lars and Solveig are waiting by the café.',10)
 }
 function tableAction(){
   const lack=world.need();
   if(lack.length){
     page('Lars',(lack.length===3?'We can’t start yet. ':'Nearly there. ')+'The bench still needs: '+lack.map(o=>o.name).join(', ')+'.   '+lack[0].where);
     for(const o of lack)reply('Show me the way to '+o.name,()=>{close();world.toggleTrail(o.id)});
     reply('Test something on the light stand',()=>world.menu());reply('Step away',close);return
   }
   if((f.guess??={}).shell==null){
     page('Lars','One candle, three shells: Solveig’s stone, my cloudy ice, Ingrid’s clear ice. Which will put the most light on the path?');
     covers.forEach((c,n)=>reply(c.name,()=>{f.guess.shell=n;const right=n===2;f.guess.shellLoss=challenge.charge([right]);log('predict',{site:'shell',choice:n,label:c.name,idea:'material',right});tableAction()}));
     reply('I’ll guess later.',close);return
   }
   if(f.seen.length<3){
     page('Lars',f.seen.length?'Keep the candle the same and compare another cover.':'Prediction saved. Move the candle between the covers and compare the light on the path.');
     reply('Move the candle to the next shell   ·   Z',()=>{close();cycle()});
     reply('Step away',close);return;
   }
   const c=covers[f.cover];
   page(c.maker,c.line+'   ·   '+c.reading+' light units on the path.');
   if(!f.ice)reply('Where can we get ice for the other lanterns?',()=>follow('pipe'));
   for(const [key,label,m] of [['steps','bakery steps',2],['faces','portrait bench',1]]){
     if(f[key])continue;
     reply('Try '+c.name.toLowerCase()+' at the '+label,()=>{
       log('tryShell',{place:key,cover:f.cover,reading:c.reading});
       if(f.cover!==m){close();speak(key==='steps'?'Astrid':'Liv',!f.cover?'Look behind the stone. The path’s in shadow, just like this valley.':key==='steps'?'I still can’t see the last step. Try a shell that lets more light through.':'The flame’s making Lars squint. Can you soften it?',10);return}
       if(!f.ice){follow('pipe');speak('Lars','That one works! We need more ice. Try the burst pipe by the grocer’s.');return}
       f[key]=true;state.rep++;chime(750);close();f.mark=f.steps&&f.faces?(litUp?'square':'ridge'):'table';log('place',{key});
       speak(key==='steps'?'Astrid':'Liv',key==='steps'?'Now I can see every step. I’ll bring the coffee.':'That’s it. Soft light right across his cheeks. Thank you.');
       if(done&&f.steps&&f.faces){f.mark=null;gather()}
     })
   }
   reply('Move the candle to the next shell   ·   Z',()=>{close();cycle()});
   reply('Test something on the light stand',()=>world.menu());
   if(f.steps&&f.faces&&!litUp)reply('Why is it still dark at noon?',()=>{follow(litUp?'square':'ridge');speak('Thor','Remember the shadow behind Solveig’s stone? Look up. We live behind a much bigger stone.',12)});
   reply('Step away',close)
 }
 function cycle(){
   if(world.need().length)return tableAction();
   // Z must not test or log a shell reading before Lars's scored prediction.
   if(f.guess?.shell==null)return tableAction();
   f.cover=(f.cover+1)%3;const c=covers[f.cover];
   if(!f.seen.includes(f.cover))f.seen.push(f.cover);
   log('candle',{cover:f.cover,reading:c.reading});
   if(f.seen.length===3&&!f.shellsSeen){f.shellsSeen=true;log('shells')}
   if(f.guess?.shell!=null&&f.seen.length===3&&!f.guess.told){f.guess.told=1;const g=f.guess.shell;speak(c.maker,'Clear ice 86, cloudy ice 43, stone 0. '+(f.guess.shellLoss==null?'':revealAnswer(covers[g].name,covers[2].name,g===2,f.guess.shellLoss)+' ')+'Which shell suits the steps, and which suits faces?',12)}
   else speak(c.maker,c.line+(f.guess?.shell!=null?'   ·   '+c.reading:''),6)
 }
 function aim(i){
   watch=0;
   if(!ridgeUnlocked())return challenge.checkRidge();
   festival.page('Eirik',aligned(i)?'This patch is on the square. Adjust another mirror, or compare fixed mirrors with tracking.':'Move this mirror left or right, then tilt it up or down. Bring the golden patch inside the square marker.');
   const map=document.createElement('div');map.className='mirrorAimMap';map.setAttribute('aria-hidden','true');
   map.style.cssText='position:relative;height:112px;background:#102f47;border:1px solid #849db1;border-radius:8px;margin:12px 0;overflow:hidden;direction:ltr';
   const target=document.createElement('span'),spot=document.createElement('span');
   target.style.cssText='position:absolute;left:50%;top:50%;width:30px;height:30px;border:2px solid #fff;border-radius:50%;transform:translate(-50%,-50%)';
   spot.style.cssText='position:absolute;width:13px;height:13px;border-radius:50%;background:#ffd87b;box-shadow:0 0 9px #ffd87b;transform:translate(-50%,-50%)';
   map.append(target,spot);panel.append(map);
   const status=document.createElement('p');status.setAttribute('role','status');panel.append(status);
   function refresh(){
     const {x,z}=landing(i,f.drift||0);
     spot.style.left=min(96,max(4,50+x*3))+'%';spot.style.top=min(92,max(8,50+(z-5)*2.4))+'%';
     status.textContent=mirrorOnTarget({x,z})?'Patch on target.':x<-3?'Patch is left of the square.':x>3?'Patch is right of the square.':z>5?'Patch is beyond the square.':'Patch is short of the square.';
     controls[0].disabled=mirrorYaw(i)<=-1;controls[1].disabled=mirrorYaw(i)>=1;
     controls[2].disabled=levels[i]<=0;controls[3].disabled=levels[i]>=2;
     compare.disabled=!allAligned();
   }
   function change(yaw,tilt){
     (f.yaw??=[...startMirrorYaw])[i]+=yaw;levels[i]+=tilt;
     f.drift=0;
     const ok=aligned(i),miss=(f.miss??=[0,0,0])[i]+=ok?0:1;
     log('tilt',{mirror:names[i],level:levels[i],yaw:mirrorYaw(i),where:ok?'the square':'off target',miss});
     chime(ok?660:280);refresh();
   }
   const controls=[['Turn left',-1,0],['Turn right',1,0],['Tilt up',0,-1],['Tilt down',0,1]].map(([text,yaw,tilt])=>{
     festival.reply(text,()=>change(yaw,tilt));return panel.lastElementChild;
   });
   festival.reply('Compare fixed mirrors with tracking',motor);const compare=panel.lastElementChild;
   festival.reply('Step away',festival.close);refresh();
 }
 function motor(){watch=0;
   if(!ridgeUnlocked())return challenge.checkRidge();
   if(!allAligned())return festival.note('Eirik','Aim all three patches at the square before using the motors.',12);
   page('Eirik',f.driftObserved?'The patches drifted off the square even though the mirrors stayed still. Start the motors and see whether they hold the light in place.':'All three patches reach the square. Will they stay there if the mirrors stand still?');
   if(!f.driftObserved)reply('Leave them still and watch.',()=>{close();f.drift=1;watch=6;keys={};speed=0;log('hold');speak('Liv','Watch the patches on the snow. Will they stay inside the square?',6)});
   else reply('Let the motors follow the sun.',track);
   reply('Step away',festival.close);
 }
 function track(){
   if(!ridgeUnlocked()||!allAligned()||!f.driftObserved)return;
   f.drift=0;f.motor=true;litUp=true;f.mark='square';state.patrol.track=null;rays.visible=sunshine.visible=true;warm.intensity=78;sun.color.set(0xffd8a1);ring.material.color.set(0xffd389);log('track');close();chime(880);challenge.win();
   say('Liv   ·   From the square','Ingrid, I can see the stitching on Lars’s hat! The patch is staying on the circle. Come down. I want you in this picture too.','ride')
 }
 function location(){
   if(driving)return '';
   if(hypot(x+4.65,z-3.88)<1.85)return 'generator';
   if(nearPlace('pipe'))return 'pipe';
   if(nearPlace('table')||world.close())return 'table';
   if(!litUp&&ridgeUnlocked()&&allAligned()&&z< -60)return 'motor';
   return ''
 }
 function act(){const at=location();if(at==='generator'){
   f.off=!f.off;log('generator',{on:!f.off});chime(f.off?125:540);
   speak('Astrid',f.off?'There go the lights over the square. My lantern’s still burning. Where does its light come from?':'There they are! The generator needs fuel again. Can we bring daylight down here without those bulbs?');
 }else if(at==='pipe')pipeAction();else if(at==='table'){if(world.atStand())world.menu();else tableAction()}else if(at==='motor')motor();else menu()}
 function key(e){
   if(watch&&!modal&&['KeyW','KeyA','KeyS','KeyD','KeyC','KeyE','Escape'].includes(e.code))watch=0;
   if(modal==='festival'){
     if(['Escape','KeyI'].includes(e.code))close();
     else if(['KeyE','ArrowUp','ArrowDown'].includes(e.code)){
       e.preventDefault();const bs=[...panel.querySelectorAll('button:not([hidden]):not(:disabled)')],idx=bs.indexOf(document.activeElement);
       if(e.code==='KeyE')bs[max(idx,0)]?.click();else bs[(idx+(e.code==='ArrowUp'?-1:1)+bs.length)%bs.length]?.focus()
     }return true
   }
   if(modal)return false;
   if(e.code==='Enter'&&clock<until){hush();return true}
   if(e.code==='KeyI')menu();
   else if(e.code==='KeyC')act();
   else if(e.code==='KeyZ'&&location()==='table')cycle();
   else return false;
   return true
 }
 function frame(dt){
   if(!modal)clock+=dt;
   if(!intro&&!modal&&!briefingOpen()&&!driving&&clock>.4&&!context&&!location()){intro=1;if(!f.started&&!litUp&&!f.ice&&!f.pipe)speak('Thor',tale.opening,17)}
   const at=location();
   trailGate.visible=!ridgeUnlocked();
   if(at)$('road').hidden=true;
   if(at!==context){
     context=at;
     if(at==='generator')speak('Thor','That yellow machine is humming. What will go dark if you stop it?',6);
     if(at==='pipe'&&!f.ice){chime(121);speak('Grocer','My water’s stopped. It froze last night. Can you find the split?',6)}
     if(at==='table'){if(world.need().length)speak('Lars','We’re missing things for the lanterns. The light stand next to me tests anything you find.',7);else{speak('Lars','One candle, three shells. Can you light the steps and give Liv a soft glow for her portraits?',7)}}
   }
   if(f.mark==='torch'&&has('torch')||f.mark==='clamp'&&has('clamp'))f.mark='pipe';
   if(f.mark==='return'&&state.patrol.sites.return.done)f.mark=null;
   if(f.mark==='square'&&done)f.mark=null;
   if(f.mark==='ridge'&&!ridgeUnlocked())f.mark='keeper';
   if(!modal&&f.mark&&!job()&&!state.kit.guide&&!state.winter.mark&&!state.patrol.track&&!state.patrol.run&&state.tank&&!state.fuelRoute){
     let [u,v,name]=places[f.mark];
     if(f.mark==='ridge'){
       let missing=mirrors.findIndex((_,i)=>!aligned(i));if(missing>=0)u=(missing-1)*6;
       else {u=x;v=-67;name='C   Follow the sun'}
     }
     target={x:u,z:v,h:1.65,d:hypot(x-u,z-v)};
     $('quest').querySelector('small').textContent='Winter festival';
     $('goal').textContent=name;
   }
   if(f.off!==generator.userData.off){generator.userData.off=f.off;festive.color.set(f.off?0x45505a:0xffdb9a);for(const light of strings)light.visible=!f.off}
   const K=near?'C   ':'E   ',cue=at==='generator'?K+'Switch generator '+(f.off?'on':'off'):at==='pipe'?(f.ice?K+'Grocer':!has('torch')?K+'Examine the pipe':!state.kit.torch?'H   Light torch':f.pipe===0?K+'Shine into pipe':f.pipe===1?K+'Spread the beam':K+'Help the plumber'):at==='table'?(world.atStand()?K+'Light test stand':world.need().length?K+'Lantern bench':'Z   Move candle    /    C   '+covers[f.cover].name+(f.guess?.shell!=null?'   ·   '+covers[f.cover].reading:'')):at==='motor'?K+'Tracking motors':'I   Talk to Thor';
   if(said&&hypot(x-said[0],z-said[1])>14)hush();
   const speaking=clock<until,late=speaking&&clock-shown>3;
   const portraitOnly=modal==='festival'&&thorPage;
   banner.hidden=!!(driving||autoplay.watching||(modal&&!portraitOnly));
   banner.classList.toggle('portraitOnly',portraitOnly);
   face.disabled=portraitOnly;actions.hidden=portraitOnly;resting.hidden=portraitOnly||speaking;
   caption.hidden=portraitOnly||!speaking;dismiss.hidden=!late;
   cueButton.hidden=!at;
   if(cueButton.textContent!==cue)cueButton.textContent=cue;
   cueButton.onclick=at?act:menu;
   split.visible=stain.visible=!f.ice&&f.pipe===2&&state.kit.torch&&at==='pipe';
   end.visible=!f.ice&&f.pipe>0&&state.kit.torch&&at==='pipe';collar.visible=f.ice;leak.visible=!f.ice;
   lamps.forEach((l,i)=>l(i,i===f.cover&&world.has('candle'),i===2||world.has(i?'cloudy':'stone')));footlights.forEach((l,i)=>l(i<2?2:1,i<2?f.steps:f.faces));
   const all=allAligned();
   if(f.drift&&!modal&&all)f.drift=min(9,f.drift+dt*1.6);
   rays.visible=ridgeUnlocked()&&(litUp||z<ridgeBoundary||mirrors.some((_,i)=>aligned(i)));
   patches.forEach((m,i)=>{
     const {x:u,z:v}=landing(i,f.drift||0);
     m.visible=rays.visible&&!litUp;
     m.position.set(u,height(v)+.06,v);
     const b=rays.children[i];b.visible=true;
     const a=mirrors[i].g.position,v3=new T.Vector3(u,m.position.y,v),direction=a.clone().sub(v3);
     b.position.lerpVectors(a,v3,.5);
     b.scale.y=direction.length()/b.geometry.parameters.height;
     b.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());
   });
   if(!litUp&&all&&f.drift>6&&!f.driftObserved){
     f.driftObserved=true;f.warned=true;log('drift');
     speak('Liv','The light’s slipping away from my boots. Can you make the mirrors follow the sun?',12);
   }
 }
 function join(i,dt,l){
   if(!litUp||i===1&&!done)return false;
   let [u,v]=[[-2.45,4.25],[2.65,4],[1.55,2.18]][i];
   if(i===1&&l[1]<-7.75){u=0;v=l[1]<-18.5&&abs(l[0])>1?-19:-7.5}
   if(i===2&&l[0]<-5&&l[1]<0){u=-7;v=1}
   const d=hypot(u-l[0],v-l[1]);
   if(d>.02){const s=min(1,dt*1.28/d);l[0]+=(u-l[0])*s;l[1]+=(v-l[1])*s}
   return true
 }
 function portrait(){
   const cam=new T.PerspectiveCamera(41,1.6,.05,600);
   cam.position.set(0,1.7,10.8);cam.lookAt(0,1.47,2.8);
   const keep=faces.map(a=>[a.position.clone(),a.rotation.y]),sledVisible=sled.visible;
   sled.visible=false;
   faces.forEach((a,i)=>{
     const [u,v]=[[-1.5,4.65],[1.55,4.55],[0,4.28]][i];
     a.position.set(u,i===1?.93:.88,v);a.rotation.y=0
   });
   const backdrop=bg.position.clone();bg.position.copy(cam.position);peaks.position.copy(cam.position);
   R.render(S,cam);
   const frame=document.createElement('canvas');frame.width=880;frame.height=600;
   const ctx=frame.getContext('2d');ctx.fillStyle='#f3eee0';ctx.fillRect(0,0,880,600);
   ctx.drawImage(R.domElement,15,15,850,531);ctx.fillStyle='#364050';ctx.font='italic 23px Georgia';ctx.fillText(localize('Rjukan    /    Our winter sun                                       Winter festival'),28,581);
   faces.forEach((a,i)=>{a.position.copy(keep[i][0]);a.rotation.y=keep[i][1]});
   bg.position.copy(backdrop);peaks.position.copy(backdrop);sled.visible=sledVisible;
   state.photos.unshift({src:frame.toDataURL('image/jpeg',.87),caption:'Winter festival · Ingrid’s friends'});state.photos.length=min(6,state.photos.length);
 }
 function finish(){f.mark=null;portrait();log('sunlight');recap()}
 function camera(dt){
   if(!watch)return;
   if(modal){watch=0;return}
   watch=Math.max(0,watch-dt);
   C.position.set(2.5,8.5,13);C.lookAt(2.5,0,4);
 }
 return {key,frame,join,aim,motor,local,menu,finish,camera,act,found,bench:tableAction,note:speak,page,reply,follow,hud,guide:id=>{f.mark=id},close:()=>close(),lessonSite:location,here:()=>!driving&&!!location()}
})();

import stationData from './stations.json';
const valley=(()=>{
 const journal=state.valley??={visits:[],pin:null,experiments:{},trips:0};journal.found??={};
 const found=(key,value=true)=>{const first=journal.found[key]==null;journal.found[key]=value;festival.found(key,value,first);save()};
 const sites=stationData.map(([id,name,u,v,info,group,dx,dy])=>({id,name,u,v,info,group,dx,dy}));
 const entry=id=>sites.find(s=>s.id===id);
 const dist=s=>hypot(x-s.u,z-s.v);
 const tools=gearData.tools;
 tools.forEach((t,i)=>sites.push({id:'kit'+i,name:t.name,group:'Supplies',u:t.pos[0],v:t.pos[1],info:t.use+' Find it '+t.spot+'. Press G to pack it.',dx:[-73,-58,-90,-84,54][i],dy:[30,0,-23,-20,-16][i]}));
 [[4.5,11.2,'Hotel'],[-3.7,-19.25,'North bank'],[2.8,-45,'Lookout'],[-4,-62.7,'Summit']].forEach(([u,v,name],i)=>sites.push({id:'fuel'+i,name:name+' fuel',u,v,info:'V packs a spare can on foot. Stop the sled here to refill directly.',group:'Supplies',dx:i%2?-55:55,dy:i===1?15:0}));
 const peopleSites=locals.map(([u,v,name],i)=>({id:'friend'+i,u,v,name,info:'Find '+name+' and press E to talk. This marker follows their daily walk.',group:'People',dx:i===1?70:-95,dy:0}));
 sites.push(...peopleSites);
 function sync(){peopleSites.forEach((p,i)=>{p.u=locals[i][0];p.v=locals[i][1]})}
 let selected=entry(journal.pin)||entry('mirrors'),category='Valley',plan=[],auto=false,walkTime=0,ride=null,trial=null,lastRoute=0,prevD=0;
 const X=u=>320+u*9,Y=v=>31+(v+74)*4.6;
 const color=s=>s.id===selected?.id?'#ffcc74':journal.visits.includes(s.id)?'#a1e0cf':'#edf7ff';
 const here=s=>dist(s)<(s.id==='square'?1.5:2.05);
 const range=d=>d<2.05?'Here':d<7?'Very close':d<17?'Nearby':d<36?'A short walk':'Far away';
 const compass=s=>['north','north-east','east','south-east','south','south-west','west','north-west'][(Math.round(Math.atan2(s.u-x,z-s.v)*4/pi)+8)%8];
 const vector=(a,b)=>[X(a),Y(b)].join(',');
 // Walkable half-metre grid, shared with the world collision tests.
 function routeTo(s){
   const w=77,N=w*245,cell=(a,b)=>Math.round((a+19)*2)+w*Math.round((b+74)*2);
   const xy=n=>[(n%w)*.5-19,Math.floor(n/w)*.5-74];
   let queue=[cell(x,z)],parent=new Int32Array(N).fill(-2),closest=queue[0],best=Infinity;
   parent[closest]=-1;
   for(let k=0;k<queue.length;k++){
     const n=queue[k],[a,b]=xy(n),d=hypot(a-s.u,b-s.v);
     if(d<best){best=d;closest=n;if(d<.65)break}
     for(const step of [1,-1,w,-w,w+1,w-1,-w+1,-w-1]){
       const q=n+step;if(parent[q]!==-2)continue;
       const [u,v]=xy(q);
       if(abs(a-u)>.51||!valid(u,v)||!valid((u+a)/2,(v+b)/2))continue;
       if(a!==u&&b!==v&&(!valid(a,v)||!valid(u,b)))continue;
       parent[q]=n;queue.push(q);
     }
   }
   if(best>1.85)return [];
   let arr=[];for(let n=closest;n!==-1;n=parent[n])arr.push(xy(n));
   arr.reverse();
   let line=[],start=[x,z];
   for(let i=1;i<arr.length;){
     let j=i;
     for(let q=i+1;q<Math.min(i+19,arr.length);q++){
       const [a,b]=arr[q],n=Math.ceil(hypot(a-start[0],b-start[1])/.13);
       let pass=true;for(let l=1;l<=n;l++)if(!valid(start[0]+(a-start[0])*l/n,start[1]+(b-start[1])*l/n)){pass=false;break}
       if(!pass)break;j=q
     }
     start=arr[j];line.push(start);i=j+1
   }
   return line
 }
 const mapButton=document.createElement('button');mapButton.id='expandMap';mapButton.textContent='O　Valley map';$('hud').append(mapButton);
 const radarNode=$('radar');radarNode.title='Open valley map (O)';radarNode.style.pointerEvents='auto';radarNode.style.cursor='pointer';
 mapButton.onclick=radarNode.onclick=()=>open();
 const art=()=>{
   let svg='<defs><pattern id="pines" width="27" height="25" patternUnits="userSpaceOnUse"><path d="M3 12l4-8 4 8h-3l4 6H2l4-6Z M16 23l4-9 4 9Z" fill="#9ccaba" opacity=".18"/></pattern><linearGradient id="hill" x2="0" y2="1"><stop stop-color="#547586"/><stop offset=".5" stop-color="#294956"/><stop offset=".7" stop-color="#1e3644"/><stop offset="1" stop-color="#436577"/></linearGradient></defs><rect width="640" height="624" fill="#102534"/><path d="M142 6H476L530 164 490 343 534 420 482 615H138L114 493 134 372 106 233Z" fill="url(#hill)"/><rect x="112" y="12" width="401" height="597" fill="url(#pines)"/>';
   for(let i=0;i<19;i++)svg+='<path d="M90 '+(18+i*31)+'q110 -35 220 0t240 -8" fill="none" stroke="#b7d0e5" opacity=".09"/>';
   svg+='<path d="M0 292 Q130 278 205 290 T430 289 T640 284 L640 334 Q520 326 410 335 T200 336 T0 338Z" fill="#2479a0"/><text x="40" y="315" class="riverWord">MÅNA</text>';
   for(let a of [-10,0,10])svg+='<rect x="'+(X(a)-9)+'" y="282" width="18" height="59" rx="3" fill="#bed1d1" stroke="#253e49" stroke-width="4"/>';
   svg+='<path d="M320 69V285 M230 280V300 M320 332V448H275V578 M230 332V390H410V332 M165 448H488" fill="none" stroke="#9ab5bb" stroke-width="10" opacity=".6"/><path d="M230 80V277" stroke="#ffc775" stroke-width="3" stroke-dasharray="6 5"/><path stroke="#ebce9a" stroke-width="5" d="M250 58h32m22 0h32m22 0h32"/>';
   for(const [u,v,w,h] of blocks)if(w>3&&abs(u)<20)svg+='<rect x="'+X(u-w)+'" y="'+Y(v-h)+'" width="'+(18*w)+'" height="'+(9.2*h)+'" rx="5" fill="#8098a2" stroke="#3b5262" stroke-width="3"/>';
   svg+='<g fill="#bad4df" text-anchor="middle" font-size="11" letter-spacing="3"><text x="318" y="21">NORTH LEDGE</text><text x="320" y="606">SOUTH RIDGE</text></g><path d="M45 55l8-23 8 23-8-6Z" fill="#e8f3ff"/><text x="49" y="26" fill="white">N</text>';
   return svg
 };
 function open(which){
   if(modal&&modal!=='map'||ride)return;
   sync();if(which){selected=entry(which);category=selected.group}
   modal='map';keys={};drag=false;auto=false;panel.hidden=false;panel.className='atlas';document.body.classList.add('mapOpen');
   panel.innerHTML='<div class="atlasTop"><div><small>Telemark　 /　 Norway</small><h2>Rjukan valley</h2></div><div id="atlasTabs"></div><button id="atlasClose">Esc　×</button></div><div class="atlasBody"><svg id="valleyMap" viewBox="0 0 640 624" aria-label="Select a destination on the map"></svg><aside><div id="mapCard"></div><div id="stationList"></div></aside></div>';
   $('atlasClose').onclick=close;
   for(const title of ['Valley','Town','People','Supplies']){
     const b=document.createElement('button');b.textContent=title;b.dataset.group=title;b.onclick=()=>{category=title;selected=sites.find(s=>s.group===title);refresh()};$('atlasTabs').append(b)
   }
   refresh()
 }
 function refresh(){
   const svg=$('valleyMap'),s=selected,group=sites.filter(t=>t.group===category);
   const path=routeTo(s);
   for(const b of $('atlasTabs').children)b.classList.toggle('chosen',b.dataset.group===category);
   let out=art();
   if(path.length)out+='<polyline fill="none" stroke="#ffca70" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" points="'+[vector(x,z),...path.map(p=>vector(...p))].join(' ')+'"/>';
   const used=[];
   for(const t of group){
     let a=X(t.u),b=Y(t.v),dx=t.dx,dy=t.dy,tx=a+dx,ty=b+dy,tw=t.name.length*7.4+18,left=dx<0?tx-tw:tx;
     left=Math.min(635-tw,Math.max(5,left));ty=Math.min(594,Math.max(36,ty));
     for(let n=0;n<15&&used.some(([u,v,w])=>abs(v-ty)<25&&u<left+tw&&left<u+w);n++)ty+=26;
     used.push([left,ty,tw]);
     out+='<g class="mapPoint" data-id="'+t.id+'" tabindex="0" role="button" aria-label="'+t.name+'"><path d="M'+a+' '+b+'L'+(left+(dx<0?tw:0))+' '+ty+'" stroke="'+color(t)+'" stroke-width="1.25"/><circle cx="'+a+'" cy="'+b+'" r="'+(t===s?8:6)+'" fill="'+color(t)+'" stroke="#162734" stroke-width="2"/><rect x="'+left+'" y="'+(ty-11.5)+'" width="'+tw+'" height="23" rx="6" fill="'+(t===s?'#ffd184':'#0d2131')+'"/><text x="'+(left+tw/2)+'" y="'+(ty+4.5)+'" fill="'+(t===s?'#122635':color(t))+'" text-anchor="middle">'+t.name+'</text></g>';
   }
   svg.innerHTML=out+'<g pointer-events="none" transform="translate('+X(x)+' '+Y(z)+') rotate('+yaw*180/pi+')"><circle r="11" fill="#077f94" stroke="white" stroke-width="2"/><path d="M0 -9 L6 6 0 3 -6 6Z" fill="white"/></g>';
   $('stationList').replaceChildren();
   for(const t of group){
     const el=document.createElement('button');el.className=t===s?'chosen':'';el.dataset.id=t.id;
     const got=t.id.startsWith('kit')&&state.kit.bag.includes(tools[+t.id.slice(3)].id);
     el.innerHTML='<span>'+(got?'✓ ':journal.visits.includes(t.id)?'● ':'○ ')+t.name+'</span><span>'+(got?'Packed':range(dist(t)))+'</span>';
     el.onclick=()=>{selected=t;refresh()};$('stationList').append(el)
   }
   svg.onclick=e=>{
     const id=e.target.closest('[data-id]')?.dataset.id;
     if(id)selected=entry(id);
     else{
       const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
       const a=(pt.x-320)/9,b=(pt.y-31)/4.6-74;
       if(!valid(a,b))return;
       selected={id:'custom',u:a,v:b,name:'Snow marker',info:'A place you marked in the valley.',group:category}
     }
     refresh()
   };
   svg.onkeydown=e=>{if(e.key==='Enter'&&e.target.dataset.id){selected=entry(e.target.dataset.id);refresh()}};
   const length=path.reduce((n,p,i)=>n+hypot(p[0]-(i?path[i-1][0]:x),p[1]-(i?path[i-1][1]:z)),0);
   $('mapCard').innerHTML='<small>'+range(dist(s))+'　·　'+(here(s)?'Arrived':compass(s))+'</small><h3>'+s.name+'</h3><p>'+s.info+'</p><div><button id="pin">Mark route</button><button id="walkTo">Walk · '+Math.ceil(length)+' m</button></div><button id="clearPin">Clear route</button>';
   $('clearPin').hidden=!journal.pin;$('clearPin').onclick=()=>{reset();save();close()};
   $('pin').onclick=()=>start(s,path,false);
   $('walkTo').disabled=driving||!path.length||!mobility.standing;
   if(driving)$('walkTo').textContent='Dismount to walk';
   $('walkTo').onclick=()=>start(s,path,true)
 }
 let custom=journal.custom;
 const destination=()=>journal.pin==='custom'?custom:entry(journal.pin);
 function reset(){plan=[];auto=false;journal.pin=null}
 function start(s,path,walk){
   if(s.id==='custom')journal.custom=custom=s;
   journal.pin=s.id;plan=path;auto=walk;prevD=dist(s);lastRoute=elapsed;close();keys={};save();
   notify(walk?'Walking to '+s.name+' · WASD to take over':s.name+' · '+range(prevD)+' · '+compass(s))
 }
 function step(dt){
   if(!auto||modal)return false;
   if(driving||!plan.length){auto=false;return false}
   const [a,b]=plan[0],d=hypot(a-x,b-z);
   if(d<.07){plan.shift();return true}
   const k=min(1,4.35*dt/d),u=x+(a-x)*k,v=z+(b-z)*k;
   if(!valid(u,v)){auto=false;notify('Path blocked · O to reroute');return false}
   let delta=Math.atan2(a-x,z-b)-yaw;yaw+=Math.atan2(sin(delta),cos(delta))*min(1,dt*9);pitch+=(-.1-pitch)*min(1,dt*4);
   x=u;z=v;time+=dt*9;mobility.step(dt,1,0,false);
   return true
 }
 function radarLayer(c){
   c.save();c.strokeStyle='#fcd288';c.lineWidth=.44;c.beginPath();c.moveTo(x,z);plan.forEach(([a,b])=>c.lineTo(a,b));c.stroke();
   for(const t of sites.filter(s=>s.group==='Valley'||s.id==='lars'||s.id==='solveig')){
     c.fillStyle=journal.visits.includes(t.id)?'#80cfbe':'#ffe6a5';c.beginPath();c.arc(t.u,t.v,.63,0,7);c.fill()
   }
   c.restore()
 }
 const base=entry('lower'),top=entry('upper');
 const stationWood=lit(0xd6a482,{map:scans[2]});
 function hut(s,turn){
   const group=new T.Group();S.add(group);group.position.set(s.u,height(s.v),s.v);group.rotation.y=turn;
   for(const a of [-1,1])for(const b of [-1,1])flat(group,stationWood,1.52*a,1.7,b*1.25,.23,3.8,.23);
   flat(group,dark,0,3.53,0,3.85,.28,3.66);
   flat(group,snow,0,3.74,0,3.95,.19,3.76);
   flat(group,label(s===base?'KROSSOBANEN':'GVE­PSEBORG'),0,2.95,1.39,3.25,.55,.06);
   flat(group,stationWood,0,-.25,0,3.55,.52,2.9);
   for(const a of [-1,1])flat(group,amber,1.54*a,2.32,1.36,.28,.42,.28);
 }
 hut(base,0);hut(top,pi);
 const cabin=new T.Group();S.add(cabin);
 const red=lit(0xb13322);
 for(const a of [-1,1]){
   flat(cabin,red,a*1.05,.5,0,.1,1,2.1);flat(cabin,red,0,.5,a*1.05,2.1,1,.1);
   flat(cabin,steel,0,1.04,a*1.05,2.14,.1,.12);
   flat(cabin,label('KROSSOBANEN'),0,.6,a*1.11,1.86,.32,.02).rotation.y=a===1?0:pi;
   for(const b of [-1,1])flat(cabin,red,a*1.05,1.53,b*1.05,.11,1.15,.11);
 }
 flat(cabin,dark,0,.01,0,2.18,.12,2.18);flat(cabin,red,0,2.12,0,2.29,.2,2.29);
 flat(cabin,steel,0,2.62,0,.21,1.01,.21);
 const windowLight=flat(cabin,basic(0xffde85),0,1.04,-1.05,1.87,.034,.14);
 const line=(u,v)=>{const a=new T.Vector3(u,height(base.v)+3.35,base.v),b=new T.Vector3(u,height(top.v)+3.35,top.v);
 const beam=flat(S,dark,u,(a.y+b.y)/2,(a.z+b.z)/2,.039,.039,a.distanceTo(b));beam.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),a.sub(b).normalize())};
 line(-10);line(-10.45);line(-9.55);
 const carAt=t=>cabin.position.set(-10,height(base.v)+.09+(height(top.v)-height(base.v))*t,base.v+(top.v-base.v)*t);
 carAt(0);
 function board(s){
   if(s===base&&!ridgeUnlocked())return challenge.checkRidge();
   if(driving)return notify('Brake and press F to board on foot.');
   auto=false;keys={};drag=false;speed=0;mobility.reset();
   ride={from:s,up:s===base,time:0,tap:null};modal='lift';reset();yaw=ride.up?0:pi;pitch=-.13;panel.hidden=true;
   patrol.event('liftBoard',{station:s.id})
 }
 function travel(dt){
   if(!ride){carAt(dist(base)<dist(top)?0:1);return}
   ride.time=min(9,ride.time+dt);
   const t=ride.time/9,e=t*t*(3-2*t),fraction=ride.up?e:1-e;
   carAt(fraction);C.position.copy(cabin.position);C.position.y+=1.58;
   const sunlit=fraction>=.6;ride.sunlit=sunlit;
   windowLight.material.color.set(sunlit?0xffdb79:0x405978);red.emissive.set(sunlit?0x772c08:0);
   const b=$('rideNote');b.hidden=false;b.textContent=(ride.up?'Krossobanen ↑':'Krossobanen ↓')+'   ·   '+Math.round(fraction*100)+'%   ·   '+(ride.tap!==null?ride.tap?'Sunlight recorded':'Shadow recorded':'Space   Mark sunlight on the rail')+'   ·   Esc   Arrive';
   if(t>=1){
     const dest=ride.up?top:base;
     x=-8.02;z=dest.v;state.clock+=20;
     yaw=ride.up?.88:pi;pitch=-.08;
     patrol.event('liftArrive',{destination:dest.id,observedSun:ride.tap});journal.trips++;
     if(ride.tap!==null)found('ride',ride.tap);
     notify(ride.tap?'The rail caught light above the valley shadow.':ride.tap===false?'That was shade. Compare the rail on your return.':dest.name);
     b.hidden=true;ride=null;close();keys={};red.emissive.set(0);save()
   }
 }
 const kidsTexture=photo("FESTIVAL_KIDS_ATLAS");
 const kids=['lars','solveig'].map((id,i)=>{
   const site=entry(id),h=height(site.v),tex=kidsTexture.clone();tex.repeat.set(.5,1);tex.offset.x=i/2;
   const actor=make(plane,basic(0xeff6ff,{map:tex,alphaTest:.56}),site.u,h+.698,site.v);actor.scale.set(.75,1.5,1);
   const sh=flat(S,shade,site.u,h+.03,site.v,1.2,.7,1,plane);sh.rotation.x=-pi/2;
   const g=new T.Group();S.add(g);g.position.set(site.u-1.3,h,site.v);prop('crate',g,0,0,0,[.84,.46,.52]);
   const lamp=prop('lantern',g,0,.46,0,.7);
   const spread=flat(g,pool.clone(),0,.035,.92,1,1,1,plane);spread.rotation.x=-pi/2;
   const screen=flat(g,lit(0x64747f,{map:scans[0]}),.52,.72,0,.14,.5,.46);
   screen.visible=!!i;
   const guard=flat(g,new T.MeshPhongMaterial({color:0xc8ecf8,transparent:true,opacity:.62}),0,.75,0,.45,.56,.45,pole);guard.visible=!i;
   const shadow=flat(g,shade.clone(),.93,.044,0,1,.55,1,plane);shadow.rotation.x=-pi/2;shadow.visible=!!i;
   const data=journal.experiments[id]??={v:15,tests:[],idea:null,won:false};
   const signals=[.83,1.38].map(a=>flat(g,dark,a,.125,.57,.045,.25,.045));
   const goal=flat(g,red,1.36,.18,.57,.16,.12,.035);
   function update(){
     const f=data.v/100;
     guard.material.opacity=.12+.78*f;
     spread.scale.set(i?3:.9+f*2.65,i?2.15:.9+f*2.65,1);
     spread.material.opacity=i?.8:1-.62*f;
     screen.position.x=.21+f*.65;
     shadow.position.x=screen.position.x+(.45+.4*f)/2;
     shadow.scale.x=.45+.4*f;
     const edge=i?shadow.position.x+shadow.scale.x/2:spread.scale.x/2;
     const light=i?0:Math.round(97-76*f);
     const ok=i?abs(edge-1.36)<.099:edge>=1.36&&light>=34;
     goal.material=ok?amber:dark;
     return {edge:+edge.toFixed(2),light,ok}
   }
   update();
   return {site,actor,g,data,update,i}
 });
 function meet(k){
   const {site,data,i}=k;
   if(driving)return notify('Stop and dismount with F.');
   trial=k;modal='experiment';keys={};drag=false;auto=false;
   panel.className='conversation';panel.hidden=false;
   const label=i?'Solveig':'Lars';
   const question=i?'The sunshine keeps sliding off my stone. I’m making a shadow clock. Can you get the tip of the shadow to touch the brass peg?':'My ice is full of bubbles. I need to spread light to the last peg, and still have enough to read the names on our festival invitations.';
   panel.innerHTML='<small>Winter festival　 /　 '+(i?'South ridge':'East crossing')+'</small><h2>'+label+'</h2><p>'+question+'</p>';
   const choices=i?['Move the stone farther from the lamp.','Bring the stone closer.','I think the shadow stays put.','Let me try it.']:['Try thicker ice.','Try thinner ice.','I think only the brightness changes.','Let me try it.'];
   choices.forEach((t,n)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{data.idea=t;patrol.event('predict',{site:site.id,choice:n,after:data.tests.length});experiment(k)};panel.append(b)});
 }
 function experiment(k){
   const {site,data,i}=k;modal='field';panel.className='board fieldTrial';
   panel.innerHTML='<div class="head"><small>'+site.name+'　 /　 '+(i?'Shadow clock':'Ice lantern')+'</small><button id="fieldClose">Esc　×</button></div><p>'+(i?'Move the stone until the shadow ends at the peg, 1.36 m away.':'Reach the 1.36 m peg and keep at least 34 light units for reading.')+'</p><label>'+(i?'Stone position':'Ice thickness')+'<input id="fieldSlider" min="0" max="100" type="range" value="'+data.v+'"></label><div id="measure"></div><button id="checkField">Test with '+site.name.split(' ·')[0]+'</button><div id="fieldReply"></div>';
   function change(){
     data.v=+$('fieldSlider').value;const r=k.update();
     $('measure').textContent=(i?'Shadow tip  ':'Light radius  ')+r.edge.toFixed(2)+' m'+(i?'':'   ·   '+r.light+' units')
   }
   change();$('fieldSlider').oninput=change;$('fieldClose').onclick=close;
   $('checkField').onclick=()=>{
     const r=k.update(),row={...r,value:data.v,idea:data.idea};
     const before=data.tests.at(-1);data.tests.push(row);if(data.tests.length>36)data.tests.shift();
     if(r.ok&&!data.won){state.rep++;chime(720);data.won=true;found(i?'solveig':'lars')}
     patrol.event('test',{site:site.id,...row});save();
     $('fieldReply').textContent=(before?'Last time '+before.edge+' m. ':'')+(r.ok?i?'Solveig — Right on the peg! The mountain casts a shadow across town like my stone. Go see what Lars did with ice.':'Lars — I can read every name! Try that soft glow for Liv’s portrait by the café.':i?r.edge<1.36?'It stops short. Which way did the tip move?':'We passed the peg. Try a smaller change.':r.light<34?'Now the light reaches me, but I can’t read the names.':'The page is bright up close. How can we spread light farther?');
   }
 }
 function camera(dt){
   travel(dt);
   kids.forEach(k=>k.actor.rotation.y=Math.atan2(C.position.x-k.actor.position.x,C.position.z-k.actor.position.z));
   if(modal==='field'&&trial){
     const g=trial.g.position;C.position.set(g.x+.52,g.y+2.35,g.z+2.84);C.lookAt(g.x+.52,g.y+.28,g.z+.89)
   }
 }
 function action(){
   if(near?.type!=='valley')return false;
   const s=near.place,k=kids.find(k=>k.site===s);
   if(k)meet(k);
   else if(s===base||s===top)board(s);
   else if(s.id==='home')say('A note on Ingrid’s window','Ingrid, I left the candle burning. Lars has taken his cloudy ice across the east bridge. Solveig took her stone up the southern ridge. Which one will leave a shadow?  — Gran');
   else if(s.id==='power'){found('power');say('Vemork power hall','Water falls hundreds of metres from the plateau to the turbines here. In 1911 this was the biggest power station in the world, and the town grew around it. The steep valley that makes the waterfall also keeps the winter sun off the square.')}
   else if(s.id==='lookout'){found('lookout');say('Lookout','Turn around. The square sits deep in the valley. The sun is low in winter, and the ridge to the south stands in its way. Up here, behind you, the mirror ledge is in sunlight.')}
   else if(s.id==='ridge'){found('ridge');say('South ridge','Look across the rooftops. From up here the mirror ledge catches daylight while the square stays in shade. Solveig has a way to make a mountain small enough to move.')}
   return true
 }
 function guide(){
   sync();mapButton.hidden=!!modal;
   if(modal)return;
   for(const s of sites)if(here(s)&&!journal.visits.includes(s.id))journal.visits.push(s.id);
   const s=destination();
   if(s&&!state.patrol.run){
     if(!plan.length||!auto&&elapsed-lastRoute>1.4){plan=routeTo(s);lastRoute=elapsed}
     while(!auto&&plan.length&&hypot(x-plan[0][0],z-plan[0][1])<1.35)plan.shift();
     const [a,b]=plan[0]||[s.u,s.v],d=dist(s);
     if(here(s)){
       if(s.id==='ridge')yaw=pi;
       if(s.id==='mirrors'){yaw=0;pitch=.28}
       notify('Arrived · '+s.name);reset();save()
     }else{
       target={x:a,z:b,d:hypot(x-a,z-b),h:1.5};
       $('quest').querySelector('small').textContent=(auto?'Walking':'Route')+' · '+range(d)+' · '+Math.round(d)+' m';
       $('goal').textContent=s.name
     }
   }
   const p=[entry('lars'),entry('solveig'),base,top,entry('home'),entry('ridge'),entry('power'),entry('lookout')].filter(t=>dist(t)<2.65).sort((a,b)=>dist(a)-dist(b))[0];
   if(p&&near?.type!=='contract'&&(!near||dist(p)<near.d||p===base||p===top)){
     near={type:'valley',place:p,action:p===base||p===top?'Ride Krossobanen '+(p===top?'down':'up'):p.id==='home'?'Read Gran’s note':p.id==='ridge'?'Look across the valley':p.id==='power'?'Look over Vemork':p.id==='lookout'?'Look back at the town':'Talk to '+p.name.split(' ·')[0]}
   }
   if(z>29)$('place').textContent='South Ridge';
   else if(dist(base)<3||dist(top)<3)$('place').textContent='Krossobanen';
 }
 function key(e){
   if(ride){e.preventDefault();if(e.code==='Space'&&ride.tap===null)ride.tap=!!ride.sunlit;if(e.code==='Escape')ride.time=9;return true}
   if(modal==='map'){if(['Escape','KeyO'].includes(e.code))close();return true}
   if(modal==='field'){if(e.code==='Escape')close();return true}
   if(!modal&&e.code==='KeyO'){open();return true}
   if(!modal&&auto){auto=false;if(e.code==='Escape')return true}
   return false
 }
 return {guide,key,action,step,camera,radarLayer,reset,open,routeTo,sites,board:()=>board(base),meet:id=>meet(kids[id==='solveig'?1:0]),get journal(){return journal},get riding(){return !!ride}}
})();


import plan from './challenge.json';
// ---- Spoken dialogue (browser text-to-speech). Every line also stays on screen as text. ----
// voice.js ranks each browser's voices, prefers the natural English ones, paces
// lines in short sentences and stays silent without errors where no voice exists.
import {speakLine,stopSpeech} from './voice.js';
function hushVoice(){stopSpeech()}
function talk(who,line){
  if(muted||state.voiceOff||!line)return;
  try{speakLine(who,localize(line),who.startsWith('Thor')?festival.hud.talking:undefined)}catch(e){}
}
// ---- Background music: a slow generated winter theme, no audio files. ----
const music=(()=>{
  let on=false,timer=0,bar=0,bus=null;
  const chords=[[146.83,220,293.66,349.23],[116.54,174.61,233.08,293.66],[174.61,220,261.63,349.23],[130.81,196,261.63,329.63]];
  const bells=[587.33,698.46,880,1046.5,1174.66];
  function note(freq,start,length,level,type='triangle'){
    const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;
    g.gain.setValueAtTime(0.0001,start);g.gain.linearRampToValueAtTime(level,start+Math.min(1.2,length*.3));
    g.gain.exponentialRampToValueAtTime(0.0001,start+length);o.connect(g);g.connect(bus);o.start(start);o.stop(start+length+.1)
  }
  function play(){
    if(!on||!audio)return;
    const t=audio.currentTime+.05,hurry=challenge.hurry(),length=hurry?3.2:5.2,chord=chords[bar++%4];
    chord.forEach((f,i)=>{note(f,t,length*1.15,.05);note(f*1.003,t,length*1.15,.03,'sine')});
    for(let i=0;i<(hurry?4:2);i++)note(bells[(bar*3+i*2)%5],t+length*(i+.5)/(hurry?4:2.4),1.6,.035,'sine');
    if(hurry)for(let i=0;i<4;i++)note(73.42,t+i*length/4,.25,.09,'sine');
    timer=setTimeout(play,length*1000)
  }
  return {
    start(){if(on||!audio)return;on=true;bus=audio.createGain();bus.gain.value=state.musicOff?0:.9;const f=audio.createBiquadFilter();f.frequency.value=1800;bus.connect(f);f.connect(volume);play()},
    fanfare(){if(!on||muted)return;const t=audio.currentTime;[261.63,329.63,392,523.25,659.25].forEach((f,i)=>note(f,t+i*.16,2.4,.08))}
  }
})();
// The first key or click turns sound on, unless the player already chose with M.
function wake(){removeEventListener('keydown',wake,true);removeEventListener('pointerdown',wake,true);if(muted&&!state.soundChosen){sound()}}
addEventListener('keydown',wake,true);addEventListener('pointerdown',wake,true);

// ---- The challenge: one visible goal, a countdown to dusk, time for useful actions, help when stuck. ----
function ridgeUnlocked(){return litUp||state.challenge?.ridgeUnlocked===true}
const challenge=(()=>{
  const c=state.challenge??={left:plan.minutes*60,started:false,ideas:{},paid:{},arrived:{},hints:0,extensions:0,bonus:0,misses:0,won:null,idle:0,level:0};
  const ids=plan.ideas.map(i=>i.id);
  const observationText={
    generator:'I switched off the generator and the lantern stayed lit.', reflector:'The sign lost its shine when its beam was switched off.',
    cover:'I covered the test lamp and checked what happened to my object.', pipe:'I compared where a narrow and a wide beam reached in the pipe.',
    pipeLayout:'I tested where light reached in a pipe.', corner:'I compared the beam at the corner.', aside:'I moved an object out of the beam and checked the screen.',
    shells:'I compared all three lantern covers.', covers:'I compared how two covers changed the light.', shadow:'I used Solveig’s stone to make a shadow.',
    ice:'I tested cloudy ice with Lars.', sample:'I tested how much light a sample let through.'
  };
  for(const id of ids){
    const st=c.ideas[id]??={passed:false,tries:0};
    st.observations??={};
    st.explained??=!!(st.passed&&!st.tries);
    st.ready=Object.keys(st.observations).length>0;
  }
  function rememberObservation(row){
    const match=observationKind(row);
    if(!match)return;
    const [id,kind]=match,st=c.ideas[id];
    st.observations[kind]??={seq:row.seq,text:observationText[kind]};
    const first=!st.ready;st.ready=true;return first?id:null;
  }
  for(const row of state.patrol.events){
    rememberObservation(row);
    if(row.action==='challenge.transfer'&&row.right===true)c.transfer??={seq:row.seq,object:row.object};
  }
  const requirements=()=>ridgeRequirements(ids,c.ideas,mastery.data.score,c.transfer,model.unlock);
  if(litUp&&c.won==null)c.won=c.left;
  const places=tale.places,start=[x,z];
  const passed=()=>ids.filter(id=>c.ideas[id].insight).length;
  const next=()=>plan.ideas.find(i=>!c.ideas[i.id].insight)|| (ridgeUnlocked()?plan.finale:{...plan.finale,place:'keeper',hints:['Talk to Eirik at the trail to check your diary.']});
  const clock=s=>Math.floor(max(0,s)/60)+':'+String(Math.floor(max(0,s)%60)).padStart(2,'0');
  // HUD: the lighthouse bar
  const bar=document.createElement('div');bar.id='lighthouse';
  bar.innerHTML='<button id="lhGoal" title="What should I do next?"><b></b><small></small></button><span id="lhClock" title="Time until dusk"></span><button id="lhHint">Hint</button><details><summary>Steps</summary><div id="lhIdeas"></div></details><span id="lhGain" hidden></span>';
  $('hud').append(bar);
  const voiceButton=document.createElement('button');voiceButton.id='lhVoice';voiceButton.title='Spoken dialogue on or off';$('hud').append(voiceButton);
  const dusk=document.createElement('div');dusk.id='dusk';$('hud').prepend(dusk);
  bar.querySelector('b').textContent='☀  '+plan.lighthouse;
  const badges=[...plan.ideas,plan.finale].map((idea,n)=>{
    const b=document.createElement('button');b.className='lhIdea';b.onclick=()=>{bar.querySelector('details').open=false;card(idea)};$('lhIdeas').append(b);return b
  });
  $('lhGoal').onclick=()=>card(next());$('lhHint').onclick=()=>hint(false);
  $('lhVoice').onclick=()=>{state.voiceOff=!state.voiceOff;if(state.voiceOff)hushVoice();save()};
  let gainUntil=0,since=0;
  function pay(key,seconds,label){
    if(c.paid[key])return;c.paid[key]=1;c.idle=0;
    if(c.won!=null)return;
    seconds=Math.round(seconds*mastery.factor());c.left+=seconds;c.bonus+=seconds;
    const g=$('lhGain');g.textContent='+'+clock(seconds)+'  ·  '+label;g.hidden=false;gainUntil=since+3.5;
    if(!muted)chime(990)
  }
  function on(row){
    if(row.action==='challenge.hint'||row.action==='challenge.dusk')return;
    if(!c.started)c.started=true;
    const extra=practiceBonus(c,row);
    const reward=plan.rewards.find(r=>r.action===row.action&&(!r.how||r.how===row.how));
    if(reward){
      const key=row.action+':'+(reward.per?reward.per.split('+').map(k=>row[k]).join('/'):'');
      pay(key,reward.seconds+extra,reward.label+(extra?' + practice bonus':''));
    }else if(extra)pay('practice:'+c.practice.awards,extra,'Extra daylight for experimenting');
    if(row.action==='challenge.transfer'&&row.right===true)c.transfer??={seq:row.seq,object:row.object};
    const ready=rememberObservation(row);
    if(ready){
      const idea=plan.ideas.find(i=>i.id===ready);
      c.level=0;setTimeout(()=>{if(!c.ideas[ready].insight&&!modal)festival.note('Thor',idea.ready,14)},1200);
    }
  }
  challengeHook=on;
  const recovery={
    source:['You shine a torch on foil, then switch the torch off. Why does the foil go dark?','The foil needs light from the torch to send back.','The foil ran out of its own light.','The foil is making invisible light.'],
    straight:['A lamp is beside a doorway, but its light does not reach behind the wall. Why?','The wall blocks the straight path from the lamp.','Light always turns at doorways.','The doorway absorbs all the light.'],
    material:['A clear cover dazzles a reader. Why try a cloudy cover instead?','It lets some light through without the same glare.','It blocks all the light.','It makes more light than the lamp.']
  };
  function cite(idea){
    const st=c.ideas[idea.id];
    if(!st.ready||!st.explained||st.insight)return card(idea);
    festival.page('Thor, the mountain troll','Which test did you actually see? Choose it to save your explanation in the diary.');
    for(const row of Object.values(st.observations))festival.reply(row.text,()=>{
      st.insight={seq:row.seq,text:row.text};
      patrol.event('challenge.insight',{id:idea.id,observation:row.seq});save();
      festival.page('Thor, the mountain troll','Diary insight saved. Your explanation now points to something you saw.');
      festival.reply('Back to the valley',festival.close);
    });
    festival.reply('Back to the valley',festival.close);
  }
  function reExplain(idea){
    const [question,right,...other]=recovery[idea.id],st=c.ideas[idea.id];
    festival.page('Thor, the mountain troll',question);
    for(const choice of [other[0],right,other[1]])festival.reply(choice,()=>{
      if(choice===right){st.explained=true;save();cite(idea);return}
      festival.page('Thor, the mountain troll','Think back to your test. What did you actually see? This practice does not cost daylight.');
      festival.reply('Try this practice case again',()=>reExplain(idea));
      festival.reply('Back to the valley',festival.close);
    });
    festival.reply('Back to the valley',festival.close);
  }
  function ask(idea){
    const st=c.ideas[idea.id];
    if(!st.ready||st.insight)return card(idea);
    if(st.explained)return cite(idea);
    if(st.passed)return reExplain(idea);
    festival.page('Thor, the mountain troll',idea.ask);
    idea.options.forEach((o,n)=>festival.reply(o,()=>{
      if(st.passed)return;
      const right=n===idea.right;
      st.passed=true;st.explained=right;
      const loss=chargeAnswers(c,[right]);
      if(right){chime(880);patrol.event('challenge.idea',{id:idea.id,tries:0,grade:'first'})}
      else{st.tries++;patrol.event('challenge.miss',{id:idea.id,choice:n})}
      save();
      festival.page('Thor, the mountain troll',revealAnswer(o,idea.options[idea.right],right,loss)+' '+idea.why.replace(/^Yes! /,''));
      if(right)festival.reply('Save this explanation with an observation',()=>cite(idea));
      else festival.reply('Practice on a different example',()=>reExplain(idea));
      festival.reply('Back to the valley',festival.close);
    }));
    festival.reply('Back to the valley',festival.close);
  }
  function transferTrial(){
    festival.page('Eirik','Try a new setup: my toolbox casts a shadow over this signal. The lamp is already on. How will you get light to the signal?');
    festival.reply('Move the toolbox into the beam',()=>{
      festival.page('Eirik','The signal is still in shadow. Look for the path between the lamp and the signal.');
      festival.reply('Try a different setup',transferTrial);
      festival.reply('Back to the valley',festival.close);
    });
    festival.reply('Slide the toolbox clear of the beam',()=>{
      const seq=patrol.event('challenge.transfer',{idea:'straight',object:'toolbox',right:true});
      c.transfer??={seq,object:'toolbox'};save();
      festival.page('Eirik','The signal lights up. The toolbox is no longer blocking the path.');
      festival.reply('Check my diary with Eirik',checkRidge);
    });
    festival.reply('Back to the valley',festival.close);
  }
  function checkRidge(){
    if(ridgeUnlocked()){
      festival.page('Eirik','The trail and cable car are open. Aim the three mirrors so their patches meet in the square.');
      festival.reply('Show me the trail',()=>festival.follow('ridge'));
      festival.reply('Back to the valley',festival.close);return;
    }
    const status=requirements();
    if(status.ready){
      c.ridgeUnlocked=true;patrol.event('challenge.ridgeUnlocked',{});save();checkRidge();return;
    }
    festival.page('Eirik','How do you know? Show me a diary explanation for each idea, enough evidence, and an answer from a new setup.');
    for(const id of status.explanations){
      const idea=plan.ideas.find(i=>i.id===id),st=c.ideas[id];
      festival.reply((st.ready?'Explain with Thor: ':'Find evidence: ')+idea.title,()=>{
        if(st.ready){ask(idea);return;}
        festival.follow(idea.place);festival.note('Eirik',idea.hints[0],14);
      });
    }
    if(!status.enoughEvidence)festival.reply('Find another test at the light stand',()=>festival.follow('table'));
    if(!status.transfer&&!status.explanations.length)festival.reply('Try Eirik’s toolbox test',transferTrial);
    festival.reply('Back to the valley',festival.close);
  }
  function card(idea){
    if(modal&&modal!=='festival')return;
    if(idea===plan.finale){
      festival.page(plan.lighthouse,c.won!=null?'The mirrors follow the sun and the square is lit.':passed()<3?plan.plan+' You know '+passed()+' of 3 ideas.':'You know all 3 ideas. '+next().hints[0]);
      if(c.won==null)festival.reply(passed()<3?'Show me the next idea.':ridgeUnlocked()?'Show me the way to the mirrors.':'Show me the way to Eirik.',()=>festival.follow(next().place));
      festival.reply('What have I shown so far?',()=>mastery.view())
    }else{
      const st=c.ideas[idea.id],n=plan.ideas.indexOf(idea)+1;
      if(st.insight){festival.page('Idea '+n+'  ·  '+idea.title,idea.rule+'     '+(st.tries?'Answer reviewed · ':'')+mastery.band(idea.id)+'.');festival.reply('What have I shown so far?',()=>mastery.view())}
      else if(st.ready)return ask(idea);
      else{festival.page('Idea '+n+'  ·  '+idea.title,'You haven’t found this one yet. '+idea.hints[0]);festival.reply('Show me the way.',()=>festival.follow(idea.place))}
    }
    festival.reply('Back to the valley',festival.close)
  }
  function hint(auto){
    if(c.won!=null||modal)return;
    const n=next(),st=n.id&&c.ideas[n.id];
    // A hint may say where to go and what to do there, but it never explains
    // the science first. Until the qualifying test makes the idea "ready"
    // (the same st.ready that invites the student to explain it to Thor),
    // the ladder stops one step short of the explanation, so the answer is
    // never spoken before the student has run the test that shows it.
    const tested=!st||st.ready;
    let floor=st?(st.tries>=2?2:st.tries>=1||c.extensions&&mastery.score(n.id)<15?1:0):0;
    // The BKT estimate adapts where Thor starts: when the model reads the
    // student as unlikely to already know the idea, and it has checked
    // answers to judge by, he begins one step more supportive. Without
    // checked answers the hint ladder stays exactly as it was.
    if(n.id&&mastery.observations(n.id)>0&&mastery.pKnown(n.id)<0.35)floor=min(2,floor+1);
    if(!tested)floor=min(1,floor);
    const level=min(max(c.level,floor),tested?2:1);
    // Some goals (Eirik's gate before the ridge) carry a single-step hint;
    // the ladder repeats it instead of running past the end of the list.
    const line=st&&st.ready?n.ready:n.hints[min(level,n.hints.length-1)];
    if(!(st&&st.ready))c.level=min(tested?2:1,level+1);
    c.hints++;c.idle=0;festival.guide(n.place);c.lastLevel=level;
    patrol.event('challenge.hint',{for:n.id||'mirrors',level,auto});festival.note('Thor',line,16);save()
  }
  // Help stays optional. The first nudge after a stretch of stillness does
  // not spend a hint: Thor marks the next place with a modest gold
  // spotlight, says one result-free line the student can dismiss (or
  // answer with the optional trail), and leaves the text ladder where it
  // was. Only a second stretch of stillness draws a real hint.
  const spot=spotlight(S,height);
  function offer(auto){
    if(c.won!=null||modal)return;
    c.idle=0;
    if(c.idleOffers){hint(true);return}
    c.idleOffers=1;
    const n=next(),[u,v]=places[n.place];
    spot.set([u,v]);festival.guide(n.place);festival.hud.offer(true);
    patrol.event('challenge.hint',{for:n.id||'mirrors',level:0,auto,offer:true});
    festival.note('Thor','Not sure where to look next? I put a gold light on the place to try. Press Hint when you want a suggestion, or keep exploring.',14);save()
  }
  function frame(dt){
    since+=dt;
    if(!c.started&&hypot(x-start[0],z-start[1])>1.5)c.started=true;
    const running=c.started&&c.won==null&&!modal&&!valley.riding&&!briefingOpen();
    if(running){
      c.left-=dt;c.idle+=dt;
      const n=next(),[u,v]=places[n.place];
      if(!c.arrived[n.place]&&hypot(x-u,z-(n.place==='ridge'?-64:v))<4){c.arrived[n.place]=1;patrol.event('challenge.arrive',{place:n.place})}
      if(c.left<=0){
        c.left=plan.extensionSeconds;c.extensions++;c.level=max(c.level,1);patrol.event('challenge.dusk',{extensions:c.extensions});
        // At dusk Thor repeats the step he just gave, never a deeper one:
        // the level that was capped in hint(), so the science stays behind
        // the test even when the light is running out.
        hint(true);const dn=next();
        festival.note('Thor',plan.dusk+'   '+dn.hints[min(c.lastLevel??c.level-1,dn.hints.length-1)],18)
      }else if(c.idle>plan.idleHelpSeconds)offer(true)
    }
    // The idle spotlight fades by itself; turning the highlight off here
    // keeps the offer strictly visual and strictly optional.
    if(!spot.frame([x,z],!running||document.body.classList.contains('clearview'),dt))festival.hud.offer(false);
    if(litUp&&c.won==null)win();
    bar.hidden=dusk.hidden=!!modal&&modal!=='festival'||document.body.classList.contains('clearview');
    $('lhClock').textContent=c.won!=null?'✓ Lit':'◔ '+clock(c.left);
    $('lhClock').className=c.won!=null?'won':c.left<plan.warnSeconds?'warn':'';
    bar.querySelector('small').textContent=c.won!=null?'You won · The square is lit.':passed()+' of 3 explained · Next: '+next().title;
    badges.forEach((b,n)=>{
      const idea=plan.ideas[n],st=idea&&c.ideas[idea.id];
      const state=idea?st.insight?'passed':st.ready?'ready':'todo':c.won!=null?'passed':ridgeUnlocked()?'ready':'locked';
      const text=idea?(st.passed?'✓ ':'')+(n+1)+'  '+idea.short:(c.won!=null?'✓ ':'')+'◆  Mirrors';
      if(b.dataset.s!==state+text){b.dataset.s=state+text;b.className='lhIdea '+state;b.textContent=text;b.title=idea?idea.title:plan.finale.title}
    });
    if(since>gainUntil)$('lhGain').hidden=true;
    $('lhHint').hidden=c.won!=null;
    $('lhVoice').textContent=state.voiceOff?'Voice off':'Voice on';$('lhVoice').hidden=!!modal;
    dusk.style.opacity=c.won!=null?0:max(0,min(.42,(150-c.left)/150*.42))
  }
  function win(){
    if(c.won!=null)return;c.won=c.left;patrol.event('challenge.won',{left:Math.round(c.left),bonus:c.bonus,hints:c.hints,extensions:c.extensions,misses:c.misses});
    music.fanfare();festival.note('Thor',plan.finale.won.replace('{time}',clock(c.left)),14);save()
  }
  return {
    frame,win,ask,hint,card,
    charge:answers=>chargeAnswers(c,answers),
    open:ridgeUnlocked,checkRidge,pay,passed,
    pending:()=>plan.ideas.some(i=>c.ideas[i.id].ready&&!c.ideas[i.id].insight),
    hurry:()=>c.started&&c.won==null&&c.left<plan.warnSeconds,
    locked:checkRidge,
    offer(){
      for(const idea of plan.ideas){const st=c.ideas[idea.id];if(st.ready&&!st.insight)festival.reply('I can explain idea '+(plan.ideas.indexOf(idea)+1)+': '+idea.title.toLowerCase()+'.',()=>ask(idea))}
      if(c.won==null)festival.reply('What should I do next?',()=>{festival.close();hint(false)})
    },
    get data(){return c}
  }
})();

let last = performance.now();
// ======================= Version 5 =======================
// Evidence-centered design: evidence.json holds the competency model and the scoring rules.
// Every logged action passes through here and may move one mastery estimate.
import model from './evidence.json';
// bkt.js holds the Bayesian knowledge tracing model. It runs beside the points:
// same actions, separate bookkeeping, and it only moves on answers whose
// outcome the game checked — never on passive actions.
import {create as bktCreate, observationFromEvent as bktObservation, percent as bktPercent, PARAMS as BKT_PARAMS} from './bkt.js';
const mastery=(()=>{
  const m=state.mastery??={score:{},levels:{},log:[],count:{},wrong:{},seen:{}};
  m.bkt??={};
  const bkt=bktCreate(m.bkt,BKT_PARAMS);
  for(const c of model.competencies){m.score[c.id]??=0;m.levels[c.id]??={}}
  const band=id=>[...model.bands].reverse().find(b=>m.score[id]>=b.min).label;
  const ideas=model.competencies.filter(c=>c.id!=='inquiry').map(c=>c.id);
  const average=()=>ideas.reduce((a,id)=>a+m.score[id],0)/ideas.length;
  function on(row){
    // BKT first: one Bayesian update per checkable answer. bktObservation
    // returns null for events without a checked outcome, so walking,
    // collecting, testing without a prediction or asking for a hint can
    // never move this estimate.
    const obs=bktObservation(row);
    if(obs)bkt.observe(obs.id,obs.correct);
    for(const r of model.rules){
      if(!Object.entries(r.when).every(([k,v])=>row[k]===v))continue;
      const id=r.idea[0]==='$'?row[r.idea.slice(1)]:r.idea;
      if(!(id in m.score))continue;
      const key=r.label+'|'+id+'|'+(r.per?r.per.split('+').map(k=>row[k]).join('/'):'');
      const n=m.count[key]=(m.count[key]||0)+1;
      if(n>(r.max||1))continue;
      m.score[id]=max(0,min(100,m.score[id]+r.points));
      if(r.level)m.levels[id][r.level]=true;
      m.log.push({idea:id,label:r.label,points:r.points,at:row.activeSeconds,seq:row.seq});
      if(m.log.length>150)m.log.shift()
    }
    // Derived evidence: a better guess after a worse one, and how the mirror tries went.
    if(/predict$/.test(row.action)&&row.idea&&row.right!=null){
      if(row.right&&m.wrong[row.idea]&&!m.seen['up'+row.idea]){m.seen['up'+row.idea]=1;patrol.event('evidence.improved',{idea:row.idea})}
      if(!row.right)m.wrong[row.idea]=1
    }
    if(row.action==='festival.tilt'&&!m.seen.mirrors&&allAligned()){
      m.seen.mirrors=1;const misses=(state.festival.miss||[]).reduce((a,b)=>a+b,0);
      patrol.event('evidence.mirrors',{grade:misses<=3?'converged':'wandered',misses})
    }
  }
  evidenceHook=on;
  function report(name){
    return {version:2,product:'Rjukan Festival v5',session:state.team?'team':'student',student:name||'',pair:state.pack?.pair||null,saved:new Date().toISOString(),
      competencies:model.competencies.map(c=>({id:c.id,name:c.name,score:m.score[c.id],band:band(c.id),levels:Object.fromEntries(Object.keys(c.levels).map(k=>[k,!!m.levels[c.id][k]])),levelNames:c.levels,evidence:m.log.filter(e=>e.idea===c.id),
        // Separate from the points: a Bayesian knowledge tracing estimate of
        // P(the student already knows it), shown with the number of checked
        // answers behind it. estimateNote says how to read it.
        estimate:{model:'bayesian knowledge tracing',pKnown:+bkt.pKnown(c.id).toFixed(4),likely:bktPercent(bkt.pKnown(c.id)),observations:bkt.observations(c.id)}})),
      estimateNote:'Each competency also carries estimate.pKnown, a Bayesian knowledge tracing probability that the student already knows it. It is separate from the points: only answers with a checked outcome move it (predictions compared with the result, explanations to Thor, a revision after a wrong guess, mirror tries that converge), and it is always shown with estimate.observations, the number of such answers. With few observations it mostly reflects the model assumptions. It is a guide for conversation, not a grade.',
      challenge:state.challenge,findings:state.valley?.found||{},tested:state.pack?.tested||{},objectNames:Object.fromEntries([...worldData.objects,...worldData.finds].map(o=>[o.id,o.name])),reflection:state.festival.reflection||'',firstIdea:state.festival.idea||'',
      activeSeconds:Math.round(state.patrol.seconds),events:state.patrol.events}
  }
  function download(name){
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(report(name),null,1)],{type:'application/json'}));
    a.download='Rjukan-evidence'+(name?'-'+name.replace(/[^\w֐-׿-]+/g,'_'):'')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    patrol.event('evidence.export',{})
  }
  const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  function view(){
    festival.page('What you have shown','Each idea grows when you guess, test and explain. The points show exactly what you did; the model estimate turns your checked answers into a probability. This page is also for your teacher.');
    for(const c of model.competencies){
      const box=document.createElement('div');box.className='evidence';
      const head=document.createElement('h3');head.textContent=c.name;const chip=document.createElement('span');chip.className='band b'+model.bands.findIndex(b=>b.label===band(c.id));chip.textContent=band(c.id)+'  ·  '+Math.round(m.score[c.id]);head.append(chip);box.append(head);
      const lv=document.createElement('p');lv.textContent=Object.entries(c.levels).map(([k,t])=>(m.levels[c.id][k]?'✓ ':'○ ')+t).join('     ');box.append(lv);
      // The BKT estimate, kept visibly separate from the points and always
      // with the number of checked answers behind it.
      const n=bkt.observations(c.id),est=document.createElement('p');
      est.textContent=n?'Model estimate: '+bktPercent(bkt.pKnown(c.id))+'% likely known already (Bayesian knowledge tracing) · from '+n+' checked '+(n===1?'answer':'answers')+'. Separate from the points, and still only an estimate.':'Model estimate: no checked answers yet, so none. The points above still show what you did.';
      est.style.color='#cbb68a';est.style.fontSize='13px';est.style.margin='2px 0';box.append(est);
      const rows=m.log.filter(e=>e.idea===c.id).slice(-6);
      if(rows.length){const ul=document.createElement('ul');for(const e of rows){const li=document.createElement('li');li.textContent=(e.points>0?'+':'')+e.points+'   '+e.label+'   ·   '+clock(e.at);ul.append(li)}box.append(ul)}
      panel.append(box)
    }
    const field=document.createElement('input');field.type='text';field.maxLength=40;field.placeholder='Name or initials for the file (optional)';field.className='evidenceName';
    field.onkeydown=e=>{if(e.code!=='Escape')e.stopPropagation()};panel.append(field);
    festival.reply('Save my evidence file for the teacher',()=>{download(field.value.trim());festival.note('Thor','Saved to your downloads. Give the file to your teacher.',8)});
    festival.reply('Back to the valley',festival.close)
  }
  return {
    view,report,band,average,score:id=>m.score[id]??0,
    pKnown:id=>bkt.pKnown(id),observations:id=>bkt.observations(id),
    shown:id=>m.score[id]>=model.unlock||!!m.levels[id].transferred,
    factor:()=>model.timeFactor.find(t=>average()<t.below).times,
    get data(){return m}
  }
})();

// The world of light: world.json gives every found object one light tag, and one rule table
// decides what light does when it meets that tag. Nothing here is scripted per object.
import worldData from './light.json';
// The collectibles are crafted models — painted textures, turned glass and stone, cut ice —
// built once per object in shapes.js and shared by every copy the game keeps of each one.
import {craft} from './shapes.js';
const world=(()=>{
  const w=state.pack??={held:[],square:[],sent:[],where:{},tested:{},guess:{},stand:[],aside:false,covered:false,finds:{},seed:1+Math.floor(Math.random()*1e9),pair:null,told:false};
  // Surprise finds are ordinary tagged objects: which ones exist, and what each is worth, is drawn once per save.
  let seed=w.seed;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
  const pool5=[...worldData.finds];for(let i=pool5.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool5[i],pool5[j]]=[pool5[j],pool5[i]]}
  const finds=pool5.slice(0,worldData.findsActive).map(f=>({...f,find:true,seconds:worldData.findSeconds[Math.floor(rnd()*worldData.findSeconds.length)]}));
  const objs=[...worldData.objects,...finds],by=id=>objs.find(o=>o.id===id),rule=o=>({...worldData.rules[o.tag],...(o.rule||{})});
  const has=id=>w.square.includes(id),status=id=>w.held.includes(id)?'held':has(id)?'square':w.sent.some(s=>s.id===id)?'sent':(by(id)?.find&&!w.finds[id])?'hidden':'world';
  const spot=o=>w.where[o.id]||o.pos,square=tale.places.square,bench=tale.places.table;
  const short=o=>o.name.replace(/^.*’s /,'').toLowerCase(),the=o=>/’s /.test(o.name)?o.name:'the '+o.name.toLowerCase();
  for(const o of objs)tale.places['obj:'+o.id]=[...o.pos,'Find '+o.name];
  function shape(o){
    // candle, pot, ice, jar, disc, sheet, board, tile, lamp, tin, mitten:
    // each is a crafted lifelike model from shapes.js, standing on the ground at y = 0.
    return craft(o,{texture,scans,chrome})
  }
  // Things lying around the valley
  for(const o of objs){
    const g=new T.Group();S.add(g);o.g=g;
    const m=shape(o);m.scale.setScalar(1.5);m.position.y=.34;g.add(m);o.model=m;
    prop('crate',g,0,0,0,[.6,.34,.44]);
    o.spark=new T.Sprite(new T.SpriteMaterial({map:glow,depthWrite:false,blending:T.AdditiveBlending,opacity:o.rare?.9:.6}));o.spark.scale.setScalar(o.rare?1.5:1);o.spark.position.y=.62;g.add(o.spark);
    o.inHand=shape(o);C.add(o.inHand);o.inHand.position.set(-.3,-.36,-.6);o.inHand.scale.setScalar(.62);o.inHand.visible=false
  }
  // A find only shows a glimmer until the player walks up to it.
  for(const o of objs)if(o.find){
    o.beacon=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xfff2c0,depthWrite:false,blending:T.AdditiveBlending,opacity:.75}));
    o.beacon.position.set(o.pos[0],height(o.pos[1])+.25,o.pos[1]);o.beacon.scale.setScalar(.55);S.add(o.beacon)
  }
  // The light stand beside the lantern bench
  const [su,sv]=worldData.standAt,stand=new T.Group();S.add(stand);stand.position.set(su,0,sv);
  worktable(stand,texture,1.5,.7,.62);block(su,sv,1.5,.62);
  const flame=flat(stand,basic(0xffc35a),-.6,.86,0,.07,.16,.07,sphere),flameGlow=new T.Sprite(new T.SpriteMaterial({map:glow,depthWrite:false,blending:T.AdditiveBlending}));flameGlow.position.set(-.6,.88,0);flameGlow.scale.setScalar(.7);stand.add(flameGlow);
  flat(stand,lit(0xffecbe),-.6,.75,0,.08,.1,.08,pole);
  const hood=flat(stand,lit(0x2a323c),-.6,.84,0,.2,.3,.2,pole);
  flat(stand,lit(0xf3f1ea),.64,.98,0,.04,.56,.56);
  const patchMat=basic(0xffb85a,{transparent:true,opacity:0}),lightPatch=flat(stand,patchMat,.615,.98,0,.44,.44,1,new T.CircleGeometry(.5,28));lightPatch.rotation.y=-pi/2;
  const bounce=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xffd9a0,depthWrite:false,blending:T.AdditiveBlending}));stand.add(bounce);
  const own=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xfff0c0,depthWrite:false,blending:T.AdditiveBlending}));stand.add(own);
  const onStand=Object.fromEntries(objs.map(o=>{const m=shape(o);m.visible=false;stand.add(m);return [o.id,m]}));
  const sign=texture(256,64,ctx=>{ctx.fillStyle='#202829';ctx.fillRect(0,0,256,64);ctx.fillStyle='#ffe4ae';ctx.textAlign='center';ctx.font='bold 30px Georgia';ctx.fillText(localize('LIGHT TEST'),128,42,246)});
  flat(stand,basic(0xffffff,{map:sign}),0,.665,.315,.44,.073,1,plane);
  // Everything you bring to the square waits on the delivery crate beside the stand.
  const bin=new T.Group();S.add(bin);bin.position.set(su+1.35,0,sv+.15);
  prop('crate',bin,0,0,0,[.95,.58,.72]);block(su+1.35,sv+.15,.95,.72);
  dressStand(stand,bin,texture);
  const dropGlow=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xffd9a0,depthWrite:false,blending:T.AdditiveBlending,opacity:.45}));dropGlow.position.set(0,.95,0);dropGlow.scale.setScalar(1.1);bin.add(dropGlow);
  const onCrate=Object.fromEntries(objs.map(o=>{const m=shape(o);m.scale.setScalar(.72);m.visible=false;bin.add(m);return [o.id,m]}));
  const lampOn=()=>!w.covered&&(has('candle')||has('lamp')||state.kit.torch);
  function reading(line=w.aside?[]:w.stand.map(by)){
    let beam=lampOn()?100:0,back=0,self=0;
    line.forEach((o,n)=>{const r=rule(o);if(n===0)back=Math.round(beam*r.back/100);self=max(self,r.own);beam=beam*r.through/100+r.own});
    return {screen:Math.round(min(100,beam)),back,own:self}
  }
  // Requested trails are session-only and never change payouts or the saved objective.
  const trail=objectTrail(S,height,valid);
  let trailObject=null;
  function stopTrail(){trailObject=null;trail.clear();festival.hud.active(false)}
  function toggleTrail(id){
    if(trailObject&&!id){stopTrail();return}
    stopTrail();
    const available=o=>status(o.id)==='world';
    const nearest=list=>list.filter(available).sort((a,b)=>distance(a)-distance(b))[0];
    const distance=o=>{const [u,v]=spot(o);return hypot(x-u,z-v)};
    const o=id?by(id):nearest(need())??nearest(objs.filter(o=>!o.find));
    if(!o||!available(o)){festival.note('Thor','There are no more marked objects to look for right now.');return}
    if(!trail.set([x,z],spot(o))){trail.clear();festival.note('Thor','I can’t mark a walkable path from here. '+o.where);return}
    trailObject=o;
    festival.hud.active(true);
    festival.note('Thor','Follow the golden dots to '+the(o)+'. '+(w.where[o.id]?'Look for it where you last set it down.':o.where));
  }
  // Carrying
  let grip=null;
  const cue=document.createElement('div');cue.id='packCue';cue.hidden=true;$('hud').append(cue);
  const chip=document.createElement('button');chip.id='packHud';chip.hidden=true;$('hud').append(chip);chip.onclick=()=>pack();
  function take(o){
    w.held.push(o.id);delete w.where[o.id];chime(700);
    patrol.event('collect',{item:o.id,rare:!!o.rare,find:!!o.find,far:Math.round(hypot(o.pos[0]-square[0],o.pos[1]-square[1]))});
    if(!o.find)challenge.pay('collect:'+o.id,o.seconds,(o.rare?'Rare find':'Useful find')+'  ·  '+o.name);
    if(state.festival.mark==='obj:'+o.id)festival.guide(need().length&&need()[0]?'obj:'+need()[0].id:'table');
    if(!w.told){w.told=true;festival.note('Thor',worldData.firstPickup,14)}else notify(o.name+'  ·  in your hands  '+w.held.length+' of '+worldData.slots);
    if(trailObject===o){stopTrail();festival.hud.celebrate(the(o))}
    save()
  }
  function drop(id){w.held=w.held.filter(i=>i!==id);w.where[id]=[x+.5*sin(yaw+1),z-.5*cos(yaw+1)];patrol.event('putDown',{item:id})}
  function pick(o){
    if(w.held.length<worldData.slots)return take(o);
    festival.page('Your hands are full','You can carry '+worldData.slots+' things. What will you put down to take '+the(o)+'?');
    for(const id of w.held)festival.reply('Put down '+the(by(id)),()=>{drop(id);festival.close();take(o)});
    festival.reply('Leave '+the(o)+' here',festival.close)
  }
  function deliver(id,how){
    w.held=w.held.filter(i=>i!==id);w.sent=w.sent.filter(s=>s.id!==id);if(!has(id))w.square.push(id);
    patrol.event('deliver',{item:id,how});chime(760)
  }
  function pack(){
    if(modal&&modal!=='festival')return;
    festival.page('What you carry',w.held.length?w.held.map(id=>by(id).name).join('  ·  ')+'   ('+w.held.length+' of '+worldData.slots+')':'Your hands are free. Look for things that shine, glow or cast a shadow.');
    // Pre-action loadout: the hand limit is visible, so the trip is planned before the walk back.
    const loadout=document.createElement('div');loadout.className='loadout';
    for(let i=0;i<worldData.slots;i++){const s=document.createElement('div');s.className='slot'+(w.held[i]?' filled':'');s.textContent=w.held[i]?by(w.held[i]).name:'empty';loadout.append(s)}
    panel.append(loadout);
    const plan=document.createElement('p');plan.className='loadoutPlan';
    plan.textContent=need().length?'The lantern bench still needs '+need().map(o=>short(o)).join(' and ')+'. Choose which '+worldData.slots+' things the next test needs before you walk back.':'Everything the bench needs is on the crate. Plan the beam before you set out again.';
    panel.append(plan);
    const far=hypot(x-square[0],z-square[1])>8;
    for(const id of w.held){
      if(far)festival.reply('Send '+the(by(id))+' to the square by sled  ·  about a minute',()=>{w.held=w.held.filter(i=>i!==id);w.sent.push({id,at:state.patrol.seconds+worldData.sledSeconds});patrol.event('send',{item:id});festival.close();notify(by(id).name+'  ·  on its way to the square');save()});
      festival.reply('Put down '+the(by(id))+' here',()=>{drop(id);festival.close();save()})
    }
    if(w.sent.length){const p=document.createElement('p');p.textContent='On the sled: '+w.sent.map(s=>by(s.id).name).join('  ·  ');panel.append(p)}
    if(w.square.length){const p=document.createElement('p');p.textContent='On the crate by the light stand: '+w.square.map(id=>by(id).name).join('  ·  ');panel.append(p)}
    festival.reply('Close',festival.close)
  }
  const need=()=>objs.filter(o=>o.bench&&!has(o.id));
  // Rising challenge, in its own module: two things only share the beam after their combined
  // result is predicted. The single-object tests below stay untouched. Points already earned
  // (challenge bonus) and the objects already tested raise the level. In peer mode
  // both players guess privately before the beam reveals both results.
  const combo=(()=>{
    const keyOf=(a,b)=>'pair:'+a.id+'+'+b.id;
    // Level 0 names the outcome, level 1 asks for a numeric band, level 2 cannot be skipped.
    const tier=()=>min(2,Math.floor((state.challenge?.bonus||0)/120)+(Object.keys(w.tested).length>=3?1:0));
    const options=t=>t?[
        ['bright','Bright. 70 to 100 on the screen.'],
        ['half','Half. 30 to 69 on the screen.'],
        ['faint','Faint. 1 to 29 on the screen.'],
        ['dark','Dark. 0 on the screen.']
      ]:[
        ['bright','Bright. Nearly all the light gets through.'],
        ['dim','A dim glow. Some light gets through.'],
        ['dark','Dark. No light reaches the screen.']
      ];
    const truth=(f,t)=>f.screen===0?'dark':f.screen>=70?'bright':!t?'dim':f.screen>=30?'half':'faint';
    // The feedback after a pair test: each thing in the line explains its share of the beam.
    function explain(firstId,o,r){
      const steps=[lampOn()?'the lamp sends 100':'the lamp is covered, so the beam starts dark'];
      let beam=lampOn()?100:0;
      for(const t of [by(firstId),o]){
        const q=rule(t),before=Math.round(beam);
        steps.push(q.own?'the '+short(t)+' adds its own light ('+Math.round(min(100,beam*q.through/100+q.own))+' by itself)':q.through?'the '+short(t)+' passes '+q.through+' in every hundred ('+before+' → '+Math.round(before*q.through/100)+')':'the '+short(t)+' blocks what reaches it ('+before+' → 0)');
        beam=beam*q.through/100+q.own
      }
      return 'Two things in the line. '+steps.join(', then ')+'. So the screen shows '+r.screen+'.'+(r.back?' '+r.back+' bounced back toward the lamp.':' Nothing bounced back toward the lamp.')+(r.own?' Something here shines by itself.':'')+' What gets past the first must also pass the second.'
    }
    function reveal(a,o,k,f,t,picks){
      const opts=options(t),label=id=>opts.find(x=>x[0]===id)[1],right=picks.map(p=>p===truth(f,t));
      w.guess[k]={picks,level:t,peer:!!w.pair};
      patrol.event('stand.pairPredict',{pair:a.id+'+'+o.id,level:t,peer:!!w.pair,choices:picks,right,screen:f.screen,back:f.back});
      if(right.some(Boolean))challenge.pay('combo:'+a.id+'+'+o.id,15,'Pair predicted  ·  '+short(a)+' + '+short(o));
      const loss=challenge.charge(right),correct=label(truth(f,t));
      const note=w.pair
        ?'   '+w.pair.a+': '+label(picks[0])+' '+(right[0]?'✓':'✗')+' · '+w.pair.b+': '+label(picks[1])+' '+(right[1]?'✓':'✗')+' · Correct answer: '+correct+(loss?' −'+loss+' seconds of daylight.':'')+' Discuss what the beam did.'
        :mark(label(picks[0]),correct,right[0],loss);
      save();place(o,true,note)
    }
    function ask(a,o){
      const k=keyOf(a,o)+(w.pair?':peer':'')+(w.covered?':covered':''),t=tier();
      if(w.guess[k]!=null)return place(o,true,'');   // this pair was already predicted
      const f=reading([a,o]),opts=options(t);
      const question='The lamp is '+(w.covered?'covered':'on')+'. With '+the(a)+' first and '+the(o)+' behind it, how bright will the screen be?';
      if(!w.pair){
        festival.page('Light test stand',question);
        festival.reply('Two of us are playing  ·  we guess one each',()=>world.pairUp(()=>ask(a,o)));
        opts.forEach(([id,text])=>festival.reply(text,()=>reveal(a,o,k,f,t,[id])));
        if(t<2)festival.reply('I’ll guess later.',()=>choose(o,true));
        festival.reply('Back to the stand',()=>menu());
        return
      }
      const p=w.pair,askBoth=question;
      festival.page('Two at the stand',p.a+' first. '+p.b+', look away. '+askBoth);
      opts.forEach(([id,text])=>festival.reply(text,()=>{
        festival.page('Two at the stand','Chosen. Pass the screen to '+p.b+'. '+p.a+', no hints. '+askBoth);
        opts.forEach(([id2,text2])=>festival.reply(text2,()=>{
          reveal(a,o,k,f,t,[id,id2])
        }));
        festival.reply('Back to the stand',()=>menu())
      }));
      festival.reply('Back to the stand',()=>menu())
    }
    return {ask,explain}
  })();
  // The stand: guess first, then the rule table answers.
  function menu(msg){
    if(!(has('candle')||has('lamp')||state.kit.torch)){
      festival.page('Light test stand','The stand needs a light before it can test anything. '+by('candle').where+' A lit torch works too.');
      festival.reply('Show me the way to the candle',()=>festival.follow('obj:candle'));festival.reply('Step away',festival.close);return
    }
    const r=reading(),line=w.stand.map(by);
    festival.page('Light test stand',(msg?msg+'     ':'')+(line.length?'In the beam: '+line.map(o=>o.name).join(', then ')+(w.aside?' (slid aside)':'')+'.   Lamp '+(w.covered?'covered':'on')+'.   Screen '+r.screen+'   ·   Sent back '+r.back+(r.own?'   ·   Own light '+r.own:''):'Put something you found into the beam. Guess first, then see what the light does.'));
    const rest=w.square.filter(id=>!w.stand.includes(id)).map(by).sort((p,q)=>(w.tested[p.id]||0)-(w.tested[q.id]||0));
    if(line.length)festival.reply(w.aside?'Slide it back into the line':'Slide it out of the line',aside);
    if(line.length)festival.reply(w.covered?'Uncover the lamp':'Cover the lamp',cover);
    for(const o of rest.filter(o=>!w.tested[o.id]))festival.reply('Test '+the(o),()=>choose(o,false));
    if(line.length===1&&!w.aside&&rest.length)festival.reply('Add a second thing behind '+the(line[0]),()=>{festival.page('Light test stand','What goes behind '+the(line[0])+'? Predict the combined beam first, then test.');for(const o of rest)festival.reply(o.name,()=>combo.ask(line[0],o));festival.reply('Back',()=>menu())});
    for(const o of rest.filter(o=>w.tested[o.id]))festival.reply('Test '+the(o)+' again',()=>choose(o,false));
    if(line.length)festival.reply('Clear the stand',()=>{w.stand=[];w.aside=false;w.covered=false;save();menu()});
    const out=objs.filter(o=>status(o.id)==='world').sort((a,b)=>a.seconds-b.seconds)[0];
    if(out)festival.reply('Where can I find more things to test?',()=>{festival.follow('obj:'+out.id);festival.note('Thor',out.where+(out.seconds>=50?' It is a long walk. Mind the daylight.':''),12)});
    festival.reply('Go to the lantern bench',()=>{festival.close();festival.bench()});
    festival.reply('Step away',festival.close)
  }
  const mark=(guess,correct,right,loss)=>'   '+revealAnswer(guess,correct,right,loss);
  function choose(o,add){
    if(w.guess[o.id]!=null)return place(o,add,'');
    // A scored prediction about how much light gets passed along needs a lit lamp:
    // with the lamp covered there is no beam, so the screen answer would contradict
    // the outcome text. Sources are their own baseline and stay testable while covered.
    if(w.covered&&o.tag!=='source'){
      festival.page('Light test stand','The lamp is covered, so there is no light for '+the(o)+' to pass along or send back. Uncover the lamp, then predict what it does with the beam.');
      festival.reply('Uncover the lamp',cover);
      festival.reply('Back to the stand',()=>menu());
      return
    }
    festival.page('Light test stand','Before it goes in the beam: what will '+the(o)+' do with the light?');
    for(const tag of worldData.outcomes)festival.reply(worldData.rules[tag].outcome,()=>{
      w.guess[o.id]=tag;const right=tag===o.tag;
      const loss=challenge.charge([right]);
      patrol.event('stand.predict',{object:o.id,kind:'tag',idea:rule(o).idea,choice:tag,right});
      place(o,add,mark(worldData.rules[tag].outcome,rule(o).outcome,right,loss))
    });
    festival.reply('I’ll guess later.',()=>menu())
  }
  function place(o,add,note){
    const first=add?w.stand[0]:null;w.stand=add?[first,o.id]:[o.id];w.aside=false;w.tested[o.id]=1;
    const r=reading();patrol.event('stand.test',{object:o.id,idea:rule(o).idea,tag:o.tag,screen:r.screen,back:r.back,own:r.own,behind:first,lit:!!lampOn()});
    if(add)patrol.event('stand.combine',{pair:first+'+'+o.id,screen:r.screen});
    save();
    menu((add?combo.explain(first,o,r):rule(o).says)+note)
  }
  function aside(){
    const o=by(w.stand[0]),q=worldData.asidePrediction,flip=(n,loss)=>{
      w.aside=!w.aside;patrol.event('stand.aside',{on:w.aside,object:o.id,lit:!!lampOn()});save();
      const result=w.covered?'The lamp is covered, so changing the path cannot restore its beam.':w.aside?q.result[0]:'The object is back in the beam. Compare the screen reading.';
      menu(result+(n==null?'':mark(q.options[n],q.options[q.right],n===q.right,loss)))
    };
    if(!lampOn()||w.aside||w.guess.aside!=null)return flip();
    festival.page('Light test stand',q.ask.replace('{name}',short(o)));
    q.options.forEach((t,n)=>festival.reply(t,()=>{w.guess.aside=n;const right=n===q.right,loss=challenge.charge([right]);patrol.event('stand.predict',{object:'aside',kind:'aside',idea:'straight',choice:n,right});flip(n,loss)}));
    festival.reply('I’ll guess later.',()=>menu())
  }
  function cover(){
    const q=worldData.coverPrediction,o=w.stand.map(by).find(o=>['source','reflective'].includes(o.tag)),flip=(n,right,loss)=>{
      const lit=!!lampOn();
      w.covered=!w.covered;patrol.event('stand.cover',{on:w.covered,object:w.aside?null:o?.id||null,lit});save();
      menu(w.covered?q.result[o?o.tag:'other']+(n==null?'':mark(q.options[n],q.options[o.tag==='source'?0:1],right,loss)):'The lamp is shining again.')
    };
    if(!lampOn()||!o||w.guess['cover:'+o.id]!=null)return flip();
    festival.page('Light test stand',q.ask.replace('{name}',short(o)));
    q.options.forEach((t,n)=>festival.reply(t,()=>{const right=(n===0)===(o.tag==='source');w.guess['cover:'+o.id]=n;const loss=challenge.charge([right]);patrol.event('stand.predict',{object:o.id,kind:'cover',idea:'source',choice:n,right});flip(n,right,loss)}));
    festival.reply('I’ll guess later.',()=>menu())
  }
  // The town answers the player's progress: stalls open, neighbours come out, the square warms up.
  // The stand's beam adds its own light on top, so a test is felt in the square immediately.
  const level=()=>min(3,challenge.passed())+(litUp?1:0);
  const hearth=new T.PointLight(0xffc27a,0,18);hearth.position.set(0,3.2,6);S.add(hearth);
  // The stand lights the square itself: the beam is the feedback, not a message.
  const standLight=new T.PointLight(0xffd9a0,0,17);standLight.position.set(su-.3,1.6,sv);S.add(standLight);
  const shadowMat=basic(0xffffff,{map:radial("6,12,22"),transparent:true,depthWrite:false,opacity:.4});
  const stalls=worldData.stalls.map(s=>{
    const g=new T.Group();S.add(g);g.position.set(s.pos[0],0,s.pos[1]);block(s.pos[0],s.pos[1],1.5,.8);
    marketStall(g,texture,s.color);
    const shutter=flat(g,lit(0x3a2c22),0,1.35,.38,1.5,.95,.05);
    const lantern=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xffc070,depthWrite:false,blending:T.AdditiveBlending}));lantern.position.set(0,1.75,.45);lantern.scale.setScalar(1.3);g.add(lantern);
    const goods=[-.45,0,.45].map((a,i)=>flat(g,lit([0xd9a441,0xc9553a,0xf1e3c0][i]),a,.98,.1,.22,.16,.22,sphere));
    return {s,shutter,lantern,goods,open:0}
  });
  // Use the existing winter portrait art; the imported 3D crowd is not used.
  const folk=worldData.neighbours.map((n,i)=>{
    const g=new T.Group(),h=1.66+i%3*.055;
    const figure=flat(g,faces[i%faces.length].material,0,h/2,0,h*.5,h,1,plane);
    S.add(g);g.position.set(n.pos[0],height(n.pos[1]),n.pos[1]);g.visible=false;
    const sh=flat(S,shadowMat,n.pos[0],height(n.pos[1])+.03,n.pos[1],.6,1.4,1,plane);sh.rotation.x=-pi/2;sh.visible=false;
    return {n,g,figure,sh}
  });
  const slope=flat(S,basic(0xffc98a,{transparent:true,opacity:.2,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}),0,0,0,60,1,1,plane);
  let shown=-1,minute=99,sinceTown=0,lastScreen=-1,react=0;
  function town(dt){
    const g=level(),c=challenge.data,screen=reading().screen,bright=min(1,g/4*.8+screen/100*.45);sinceTown+=dt;
    if(screen!==lastScreen){if(lastScreen>=0&&abs(screen-lastScreen)>=20)react=1.1;lastScreen=screen}
    react=max(0,react-dt);
    if(g!==shown){if(shown>=0&&g>shown&&!muted){chime(523);setTimeout(()=>chime(784),180)}shown=g}
    for(const t of stalls){const want=g>=t.s.opensAt||(t.s.beam&&screen>=70)?1:0;t.open+=(want-t.open)*min(1,dt*1.5);t.shutter.position.y=1.35+t.open*.62;t.shutter.scale.y=.95*(1-t.open*.85);t.lantern.material.opacity=(.05+.8*t.open)*(.55+bright*.45);t.goods.forEach(m=>m.visible=t.open>.5)}
    // Townspeople come out with the light, turn to the stand when it changes, and their shadows swing with it.
    folk.forEach(({n,g:fg,figure,sh},i)=>{
      fg.visible=g>=n.opensAt||(n.beam&&screen>=70);
      if(fg.visible){
        fg.rotation.y=react>0?Math.atan2(su-fg.position.x,sv-fg.position.z):Math.atan2(x-fg.position.x,z-fg.position.z);
        figure.rotation.z=.018*sin(sinceTown*1.3+i);
        const dx=n.pos[0]-su,dz=n.pos[1]-sv,d=hypot(dx,dz)||1,len=.35+bright*1.35,sway=sin(sinceTown*.05+i*1.7)*.45;
        sh.visible=bright>.07;
        sh.position.set(n.pos[0]+dx/d*len*.45+cos(sway)*.18,height(n.pos[1])+.03,n.pos[1]+dz/d*len*.45+sin(sway)*.18);
        sh.scale.set(.55+len*.35,len,1)
      }else sh.visible=false;
    });
    shadowMat.opacity=.1+bright*.45;
    standLight.intensity=lampOn()?.35+screen/100*7.2:0;
    hearth.intensity=litUp?0:g*5;
    // The clock is in the world: the band of sunlight on the north slope climbs away, the sky cools, the bell counts the last minutes.
    const left=c.won!=null?999:c.left,late=max(0,min(1,(200-left)/200)),top=-61,edge=-24-36*min(1,max(0,1-left/(plan.minutes*60)));
    slope.visible=c.won==null&&edge>top+1;
    if(slope.visible){const len=(edge-top)*1.077;slope.scale.set(60,len,1);slope.position.set(0,height((edge+top)/2)+.12,(edge+top)/2);slope.rotation.set(-pi/2+Math.atan(.4),0,0)}
    const q=c.won!=null||!c.started?0:min(1,max(0,1-left/(plan.minutes*60)))**1.5;
    if(q>0){S.children[0].intensity*=1-.4*q;sun.intensity*=1-.55*q;const k=bg.material.color;k.r*=1-.55*q;k.g*=1-.45*q;k.b*=1-.22*q}
    const mins=Math.ceil(left/60);
    if(c.started&&c.won==null&&mins<minute&&mins<=3&&!muted)for(let i=0;i<mins;i++)setTimeout(()=>chime(196),i*900);
    minute=mins
  }
  function frame(dt){
    trail.frame([x,z],!!(modal||driving||document.body.classList.contains('clearview')));
    grip=null;
    if(!modal&&!driving){
      let best=1.9;for(const o of objs)if(status(o.id)==='world'){const [u,v]=spot(o),d=hypot(x-u,z-v);if(d<best){best=d;grip=o}}
      for(const f of finds)if(status(f.id)==='hidden'&&hypot(x-f.pos[0],z-f.pos[1])<1.5){
        w.finds[f.id]=f.seconds;patrol.event('find',{item:f.id,seconds:f.seconds});challenge.pay('find:'+f.id,f.seconds,f.name);
        notify(f.name+'  ·  '+f.line+'  ·  E to pick it up');chime(1175);save()
      }
      if(w.held.length&&(hypot(x-bench[0],z-bench[1])<3.6||hypot(x-su,z-sv)<2.3)){
        const ids=[...w.held];ids.forEach(id=>deliver(id,'carried'));
        festival.note('Lars','You brought '+ids.map(id=>the(by(id))).join(' and ')+'! '+(need().length?'Still missing: '+need().map(o=>short(o)).join(' and ')+'.':'Now we have everything. Try each shell with the candle.'),10);save()
      }
    }
    for(const s of [...w.sent])if(state.patrol.seconds>=s.at){deliver(s.id,'sled');notify(by(s.id).name+'  ·  arrived at the crate by the light stand');save()}
    for(const o of objs){
      const st=status(o.id);o.g.visible=st==='world';
      if(o.g.visible){const [u,v]=spot(o);o.g.position.set(u,height(v),v);o.model.rotation.y+=dt*.8;o.g.children[1].visible=!w.where[o.id]}
      if(o.beacon)o.beacon.visible=st==='hidden';
      o.inHand.visible=!modal&&!driving&&!state.kit.hand&&w.held.at(-1)===o.id
    }
    // stand visuals come straight from the reading
    const r=reading(),on=lampOn(),lit2=has('candle')||has('lamp')||state.kit.torch;
    flame.visible=flameGlow.visible=on;hood.visible=w.covered&&lit2;
    patchMat.opacity=r.screen/100*.95;
    w.stand.forEach((id,n)=>{const m=onStand[id];m.position.set(-.22+n*.34,.7,w.aside?.34:0)});
    for(const id in onStand)onStand[id].visible=w.stand.includes(id);
    const waiting=w.square.filter(id=>!w.stand.includes(id));
    dropGlow.visible=waiting.length>0;
    const columns=waiting.length<=6?3:waiting.length<=12?4:5;
    const rows=Math.ceil(waiting.length/columns);
    waiting.forEach((id,n)=>{
      const m=onCrate[id],row=Math.floor(n/columns),count=min(columns,waiting.length-row*columns);
      m.visible=true;m.scale.setScalar(min(.76,2.25/columns,1.72/rows));
      m.position.set((n%columns-(count-1)/2)*.9/columns,.596,((rows-1)/2-row)*.64/rows);
      m.rotation.y=-.16+.12*(n%3)
    });
    for(const id in onCrate)if(!waiting.includes(id))onCrate[id].visible=false;
    bounce.visible=r.back>5;bounce.position.set(-.42,.9,w.aside?.34:0);bounce.scale.setScalar(.25+r.back/100*.9);
    own.visible=r.own>0&&!w.aside;own.position.set(-.22,.92,0);own.scale.setScalar(.9+.06*sin(sinceTown*7));
    town(dt);
    cue.hidden=!grip;if(grip)cue.textContent='E   Pick up '+grip.name;
    chip.hidden=!!modal||(!w.held.length&&!w.sent.length&&!w.square.length);
    const text='Hands  '+w.held.length+' of '+worldData.slots+(w.held.length?'  ·  '+w.held.map(id=>short(by(id))).join(', '):'')+(w.sent.length?'  ·  sled '+w.sent.length:'');
    if(chip.textContent!==text)chip.textContent=text
  }
  return {
    frame,pack,menu,need,has,by,level,toggleTrail,drawTrail:trail.drawRadar,
    act(){if(!grip||modal)return false;pick(grip);return true},
    atStand:()=>hypot(x-su,z-sv)<hypot(x-bench[0],z-bench[1]),
    close:()=>hypot(x-su,z-sv)<2.3,
    mood:i=>worldData.moods[reading().screen>=70?4:min(3,level())]?.[i],
    give(id){if(!has(id))w.square.push(id)},
    pairUp(resume){
      const q=worldData.pair;festival.page('Two players',q.ask);
      const one=name=>{festival.page('Two players',q.ask2);field(n2=>{w.pair={a:name,b:n2,swaps:0};patrol.event('pair',{});save();if(resume)return resume();festival.close();festival.note('Thor','Welcome, '+name+' and '+n2+'. '+name+' walks. '+n2+' guesses first. I’ll tell you when to swap.',12)})};
      const field=fn=>{const f=document.createElement('input');f.type='text';f.maxLength=20;f.placeholder='First name  ·  Enter';f.className='evidenceName';f.onkeydown=e=>{if(e.code==='Enter'&&f.value.trim())fn(f.value.trim());if(e.code!=='Escape')e.stopPropagation()};panel.append(f);f.focus()};
      field(one);festival.reply('Not now',festival.close)
    },
    swapLine(){if(!w.pair)return '';[w.pair.a,w.pair.b]=[w.pair.b,w.pair.a];w.pair.swaps++;return worldData.pair.swap.replace('{a}',w.pair.b).replace('{b}',w.pair.a)},
    get data(){return w},get reading(){return reading()},
    light:()=>({screen:reading().screen,level:level(),lamp:lampOn(),covered:w.covered}),
    spots:()=>finds.map(f=>({id:f.id,name:f.name,tag:f.tag,pos:f.pos,found:!!w.finds[f.id],status:status(f.id)}))
  }
})();

function tick(now) {
  let dt = max(0, min(0.08, (now - last) / 1000));
  const wall=document.hidden?0:min(1,max(0,(now-last)/1000));last = now;
  if(!guideDialog?.open)guideDialog?.update(modal?'':festival.lessonSite(),litUp);
  if(guideDialog?.open||(autoplay.watching&&autoplay.paused)){requestAnimationFrame(tick);return}
  let k = (s) => +!!keys[s];
  const steps=Math.max(1,Math.ceil(wall/.05));
  for(let frame=0;frame<steps;frame++){
    const dt=wall/steps;
    if (autoplay.watching && dt) autoplay.frame(dt);
    updateWorld(modal ? 0 : dt);
    if(modal){if(autoplay.watching)continue;break}
    yaw += (k("ArrowRight") - k("ArrowLeft")) * dt * 1.75;
    pitch += (k("ArrowUp") - k("ArrowDown")) * dt;
    pitch = min(1.48, max(-1.5, pitch));
    let f = k("KeyW") - k("KeyS"),
      r = k("KeyD") - k("KeyA"),
      s =
        (dt * (keys.ShiftLeft || keys.ShiftRight ? 7.4 : 3.3)) /
        max(1, hypot(f, r)),
      a = x + (sin(yaw) * f + cos(yaw) * r) * s,
      b = z + (sin(yaw) * r - cos(yaw) * f) * s;
    if (driving) drive(dt,k,f,r);
    else if (!(f || r) && valley.step(dt));
    else {
      if (valid(a, z)) x = a;
      if (valid(x, b)) z = b;
      if (f || r) time += s * 2.35;
      mobility.step(dt, f, r, keys.ShiftLeft || keys.ShiftRight);
    }
    patrol.advance(dt);
  }
  C.position.set(x, height(z) + 1.62 + mobility.eye, z);
  C.rotation.set(pitch, -yaw, 0, "YXZ");
  headlamp.visible = driving && state.tank > 0 && patrol.lamp();
  imprints();
  positionRide();
  study.camera();
  equipment.repairCam();festival.camera(wall);valley.camera(wall);
  C.updateMatrixWorld();
  bg.position.copy(C.position);
  peaks.position.copy(C.position);

  faces.forEach(
    (a) => (a.rotation.y = Math.atan2(x - a.position.x, z - a.position.z)),
  );
  mirrors.forEach(({ g, light, flare }, i) => {
    g.rotation.x +=
      ([0.39, 0.16, -0.14][levels[i]] - g.rotation.x) * min(1, dt * 5);
    g.rotation.y += (.15*mirrorYaw(i)-g.rotation.y)*min(1,dt*5);
    flare.visible = ridgeUnlocked()&&mirrorOnTarget(landing(i,state.festival?.drift||0));
    light.color.set(flare.visible ? 0xffca64 : 0x82dfff);
  });
  for (let i = 0; i < flakes.length; i += 3) {
    flakes[i] += dt * weather.wind;
    flakes[i + 1] -= dt * (0.5 + (i % 5) * 0.17);
    for (let j = 0; j < 3; j++) {
      let d = flakes[i + j] - [x, C.position.y, z][j];
      if (abs(d) > 13) flakes[i + j] -= Math.sign(d) * 26;
    }
  }
  flurry.frustumCulled = false;
  dust.attributes.position.needsUpdate = true;
  ui(wall);
  if (!autoplay.demo) autoplay.frame();
  study.frame(dt);
  equipment.frame();
  R.render(S, C);
  requestAnimationFrame(tick);
}
// Hooks for the AMIT review kit (team tools). Students never see them; the class copy has no kit.
window.RJ_API = {
  get state() { return state }, get levels() { return levels }, get correct() { return correct },
  get litUp() { return litUp }, get done() { return done }, get modal() { return modal },
  get pos() { return [x, z] },
  go(a, b, turn, tilt) { if (driving) toggleRide(); x = a; z = b; if (turn != null) yaw = turn; if (tilt != null) pitch = tilt; keys = {}; ui(0) },
  press(code, demo = false) { onkeydown({ code, demo, key: code.slice(-1), target: document.body, preventDefault() {} }); onkeyup({ code }) },
  close() { if (modal) close() }, save() { save() },
  valid(a, b) { return valid(a, b) },
  snap(px, py, pz, tx, ty, tz) { C.position.set(px, py, pz); C.lookAt(tx, ty, tz); C.updateMatrixWorld(); R.render(S, C); return R.domElement.toDataURL("image/jpeg", 0.7) }, get world() { return world }, get mastery() { return mastery }, get challenge() { return challenge },
  get autoplay() { return autoplay },
};
// The scripted demo session hooks in here: it needs the live game internals,
// and it drives the real input path (keys, clicks, movement) instead of a mock.
autoplay.wire({
  valid,
  world,
  panel,
  press(code) { window.RJ_API.press(code,true) },
  chapter(a,b,turn,tilt) { if(autoplay.demo)window.RJ_API.go(a,b,turn,tilt) },
  get won() { return litUp&&challenge.data.won!=null },
  get ideas() { return challenge.passed() },
  get aligned() { return mirrors.filter((_,i)=>aligned(i)).length },
  get driftObserved() { return !!state.festival.driftObserved },
  checkRidge() { if(autoplay.demo)challenge.checkRidge() },
  hold(code, down) { keys[code] = down },
  get modal() { return modal },
  get x() { return x },
  get z() { return z },
  get yaw() { return yaw }, set yaw(v) { yaw = v },
  get pitch() { return pitch }, set pitch(v) { pitch = v },
});
if(!autoplay.demo)guideDialog=learningGuide({
  pause(){if(modal)close();keys={};drag=false;hushVoice()},
  diary:()=>({first:state.festival.idea,notes:state.diary?.notes||[],reflection:state.diary?.reflection,insights:plan.ideas.flatMap(i=>{const insight=challenge.data.ideas[i.id].insight;return insight?[{title:i.title,observation:insight.text}]:[]})}),
  addNote(text){const diary=state.diary??={notes:[]};diary.notes.push(text);save()},
  reflect(reflection){const diary=state.diary??={notes:[]};diary.reflection=reflection;save()},
  guide:place=>festival.guide(place),
  story:()=>openBriefing(()=>{state.festival.briefed=BRIEFING_VERSION;save()}),
  demoUrl:document.querySelector('#demoLaunch a').href,
  rememberLesson(id){const lessons=state.lessons??={};if(!lessons[id]){lessons[id]=true;save()}},
  progress:()=>({count:challenge.passed(),won:litUp,ideas:challenge.data.ideas,events:state.patrol.events,lessons:state.lessons||{},
    unlocked:ridgeUnlocked(),weak:plan.ideas.find(idea=>!challenge.data.ideas[idea.id].insight)}),
});
document.addEventListener("amit:team", () => { state.team = true; save() });
if (window.DEV && DEV.on && DEV.on()) state.team = true;
localizeView();
manager.onLoad = () => requestAnimationFrame(tick);
// A new player meets the story, the goal and the rules before the square asks
// anything of them. The flag is part of the save, so the briefing appears once
// per playthrough and never interrupts a demo or the other entry points.
if(!autoplay.demo&&state.festival.briefed!==BRIEFING_VERSION&&(window.RJ_ENTRY==='festival'||/Rjukan-Festival/i.test(location.pathname)))
  openBriefing(()=>{state.festival.briefed=BRIEFING_VERSION;save()});
