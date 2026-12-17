// The collectibles, made by hand. Every object the light test can pick up — Gran's candle,
// Solveig's stone pot, Lars's cloudy ice, the shutter, the jar, the headlamp, the wax tin,
// the ticket, the coin, the feather, the plate, the mitten, the bottle glass — is built here
// as a small crafted model: canvas-painted textures, lathe-turned glass and stone, cut ice,
// knitted wool. Nothing is downloaded; every texture is painted and every shape generated,
// in the spirit of the rest of the build. The game keeps four copies of each object (in the
// snow, in the hand, on the stand, on the crate), so each kit builds its geometries,
// materials and textures once and every copy reuses them — a new copy costs only meshes.
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const pi = Math.PI, sin = Math.sin, cos = Math.cos, min = Math.min;
let s = 20261210; // only the textures draw from this; the world keeps its own seed
const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);

// One kit per object id. craft() is the whole interface the game needs.
const kits = new Map();
export function craft(o, env) {
  let make = kits.get(o.id);
  if (!make) kits.set(o.id, (make = build(o, env)));
  return make();
}

// a mesh with position, scale and rotation set in one stroke
function put(g, geo, mat, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.rotation.set(rx, ry, rz, "YXZ");
  g.add(m);
  return m;
}
const phong = (o) => new T.MeshPhongMaterial(o),
  lambert = (o) => new T.MeshLambertMaterial(o),
  lathe = (pts, n = 32) =>
    new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), n),
  ring = (r, t = 0.06, n = 30) => new T.TorusGeometry(r, t, 10, n);

// ============================== the painters ==============================

function waxTex(texture) {
  return texture(64, 128, (c, w, h) => {
    c.fillStyle = "#f2e7cf";
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 30; j++) {
      // runs of melted wax down the sides, each headed by a bead
      const x = rnd() * w, top = rnd() * h * 0.5, drop = 1 + rnd() * 2.5;
      c.fillStyle = `rgba(219,201,172,${0.25 + rnd() * 0.3})`;
      c.fillRect(x, top, drop, h - top);
      c.beginPath();
      c.arc(x + drop / 2, top + 4 + rnd() * 60, drop * 1.7, 0, 7);
      c.fill();
    }
    for (let j = 0; j < 170; j++) {
      c.fillStyle =
        rnd() < 0.5 ? "rgba(255,250,235,.5)" : "rgba(188,168,138,.3)";
      c.fillRect(rnd() * w, rnd() * h, 1, 1);
    }
  });
}

function woodTex(texture) {
  return texture(256, 256, (c, w, h) => {
    c.fillStyle = "#7c5c3e";
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 34; j++) {
      // the grain: long wavering growth lines
      c.strokeStyle = `rgba(${52 + (rnd() * 26) | 0},${34 + (rnd() * 16) | 0},${20 + (rnd() * 10) | 0},${0.35 + rnd() * 0.35})`;
      c.lineWidth = 0.6 + rnd() * 1.4;
      const y = rnd() * h;
      c.beginPath();
      c.moveTo(0, y);
      for (let x = 16; x <= w; x += 16)
        c.lineTo(x, y + sin(x * 0.05 + j) * 3 + (rnd() - 0.5) * 2);
      c.stroke();
    }
    for (let j = 0; j < 3; j++) {
      // knots
      const x = rnd() * w, y = rnd() * h;
      for (let r = 1; r < 7; r++) {
        c.strokeStyle = `rgba(40,26,14,${0.5 - r * 0.06})`;
        c.beginPath();
        c.ellipse(x, y, r * 2.4, r * 1.7, 0.4, 0, 7);
        c.stroke();
      }
    }
    for (let j = 0; j < 26; j++) {
      // weathering
      c.fillStyle = `rgba(198,186,166,${0.06 + rnd() * 0.1})`;
      c.fillRect(rnd() * w, rnd() * h, 20 + rnd() * 60, 6 + rnd() * 20);
    }
  });
}

function streakTex(texture) {
  return texture(64, 128, (c, w, h) => {
    // the wavering seams of moulded glass, so the glass shows by what it mirrors
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 14; j++) {
      c.strokeStyle = `rgba(190,215,225,${0.22 + rnd() * 0.3})`;
      c.lineWidth = 1 + rnd() * 2;
      const x = rnd() * w;
      c.beginPath();
      c.moveTo(x, 0);
      for (let y = 16; y <= h; y += 16) c.lineTo(x + sin(y * 0.1 + j) * 3, y);
      c.stroke();
    }
  });
}

// ============================== the models ==============================

function candle({ texture }) {
  const body = phong({ color: 0xffefcd, map: waxTex(texture), shininess: 26, specular: 0x6b4a33 }),
    melt = phong({ color: 0xf6e3ba, shininess: 52, specular: 0x9c7248 }),
    wick = lambert({ color: 0x241a12 }),
    char = new T.MeshBasicMaterial({ color: 0x181008 }),
    flameOut = new T.MeshBasicMaterial({ color: 0xffa63c, transparent: true, opacity: 0.72 }),
    flameIn = new T.MeshBasicMaterial({ color: 0xfff3c8 }),
    cyl = new T.CylinderGeometry(1, 1, 1, 24),
    ball = new T.SphereGeometry(1, 20, 14),
    drips = [[0.4, 0.05, 0.09], [2.3, 0.11, 0.06], [4.1, 0.08, 0.12], [5.4, 0.14, 0.05]];
  return () => {
    const g = new T.Group();
    put(g, cyl, body, 0, 0.1, 0, 0.095, 0.2, 0.095);
    put(g, cyl, melt, 0, 0.196, 0, 0.098, 0.02, 0.098); // the soft shoulder where it has burned
    put(g, cyl, melt, 0, 0.203, 0, 0.075, 0.012, 0.075); // the sunken pool around the wick
    for (const [a, y, len] of drips)
      put(g, ball, body, cos(a) * 0.049, y + len / 2, sin(a) * 0.049, 0.011, len, 0.011);
    put(g, cyl, wick, 0, 0.218, 0, 0.008, 0.03, 0.008);
    put(g, ball, char, 0, 0.235, 0, 0.006, 0.006, 0.006); // the charred tip
    put(g, ball, flameOut, 0, 0.268, 0, 0.017, 0.03, 0.017);
    put(g, ball, flameIn, 0, 0.258, 0, 0.01, 0.02, 0.01);
    return g;
  };
}

function pot({ scans }) {
  // the stone pot photo surfaces use is the same scan the old pot wore, here wrapping a
  // turned bowl: the profile climbs the outside, folds over the rim and comes back down inside
  const stone = phong({ color: 0x93a0ad, map: scans[0], shininess: 14, specular: 0x2f3338, side: T.DoubleSide }),
    light = phong({ color: 0xbcc7d1, map: scans[0], shininess: 30, specular: 0x555b60 }),
    bowl = lathe([
      [0, 0], [0.16, 0], [0.165, 0.014], [0.15, 0.05], [0.135, 0.1],
      [0.145, 0.16], [0.155, 0.21], [0.148, 0.228], [0.115, 0.224],
      [0.1, 0.18], [0.088, 0.12], [0.05, 0.1], [0, 0.095],
    ]),
    rim = ring(0.148, 0.007),
    pebble = new T.DodecahedronGeometry(1, 0);
  return () => {
    const g = new T.Group();
    put(g, bowl, stone, 0, 0, 0, 1, 1, 1);
    put(g, rim, light, 0, 0.226, 0, 1, 1, 1, pi / 2, 0, 0); // the worn lip
    put(g, pebble, light, 0.19, 0.012, 0.05, 0.018, 0.012, 0.016, 0.3, 0.8, 0.1); // gravel it stood in
    put(g, pebble, stone, 0.17, 0.008, -0.08, 0.012, 0.009, 0.013, 1.4, 0.2, 0.6);
    return g;
  };
}

function ice(o, { texture }) {
  const cloud = texture(256, 256, (c, w, h) => {
    c.fillStyle = "#cfe2ef";
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 90; j++) {
      // the fog of micro-bubbles Lars's ice is cloudy with
      c.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.2})`;
      c.beginPath();
      c.ellipse(rnd() * w, rnd() * h, 6 + rnd() * 30, 2 + rnd() * 8, rnd() * pi, 0, 7);
      c.fill();
    }
    for (let j = 0; j < 7; j++) {
      // hairline fracture streaks
      c.strokeStyle = "rgba(255,255,255,.34)";
      c.lineWidth = 1;
      const x = rnd() * w;
      c.beginPath();
      c.moveTo(x, 0);
      c.bezierCurveTo(x + 30 - rnd() * 60, h * 0.33, x + 30 - rnd() * 60, h * 0.66, x + 40 - rnd() * 80, h);
      c.stroke();
    }
    for (let j = 0; j < 400; j++) {
      c.fillStyle = `rgba(255,255,255,${rnd() * 0.5})`;
      c.fillRect(rnd() * w, rnd() * h, 1, 1);
    }
  });
  const shell = phong({ color: o.color || 0xebf3ff, map: cloud, transparent: true, opacity: 0.78, shininess: 130, specular: 0xffffff }),
    core = phong({ color: 0xffffff, transparent: true, opacity: 0.5, shininess: 40 }),
    glint = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.34, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false }),
    block = new RoundedBoxGeometry(0.28, 0.23, 0.28, 3, 0.03),
    heart = new RoundedBoxGeometry(0.17, 0.15, 0.17, 2, 0.02),
    pane = new T.PlaneGeometry(0.24, 0.18);
  return () => {
    const g = new T.Group();
    put(g, block, shell, 0, 0.115, 0, 1, 1, 1);
    put(g, heart, core, 0, 0.11, 0, 1, 1, 1); // the cloudier heart of the block
    put(g, pane, glint, 0, 0.115, 0, 1, 1, 1, 0.5, 0.9, 0.6); // inner fracture faces that catch the eye
    put(g, pane, glint, 0, 0.115, 0, 1, 1, 1, 0.9, 0.2, 0.35);
    return g;
  };
}

function glassJar(o, { texture }) {
  const glass = phong({ color: 0xd7ecf7, map: streakTex(texture), transparent: true, opacity: 0.3, shininess: 90, specular: 0xaac7d6, side: T.DoubleSide }),
    ripple = phong({ color: 0xd7ecf7, transparent: true, opacity: 0.5, shininess: 90, specular: 0xaac7d6 }),
    lidWood = lambert({ color: 0xa87c4e, map: woodTex(texture) }),
    lidEdge = lambert({ color: 0x6f4c2c, map: woodTex(texture) }),
    seal = lambert({ color: 0x2a2d31 }),
    wall = lathe([
      [0, 0], [0.11, 0], [0.115, 0.012], [0.108, 0.03], [0.105, 0.2],
      [0.085, 0.212], [0.078, 0.224], [0.083, 0.23], [0.083, 0.26],
      [0.07, 0.26], [0.07, 0.21], [0.06, 0.16], [0.03, 0.13], [0, 0.125],
    ], 36),
    cyl = new T.CylinderGeometry(1, 1, 1, 24),
    ball = new T.SphereGeometry(1, 18, 12);
  return () => {
    const g = new T.Group();
    put(g, wall, glass, 0, 0, 0, 1, 1, 1);
    put(g, ring(0.106, 0.004), ripple, 0, 0.06, 0, 1, 1, 1, pi / 2, 0, 0); // the mould ripples
    put(g, ring(0.106, 0.004), ripple, 0, 0.14, 0, 1, 1, 1, pi / 2, 0, 0);
    put(g, cyl, seal, 0, 0.272, 0, 0.09, 0.014, 0.09); // the rubber seal under the lid
    put(g, cyl, lidEdge, 0, 0.284, 0, 0.098, 0.02, 0.098);
    put(g, cyl, lidWood, 0, 0.3, 0, 0.094, 0.022, 0.094);
    put(g, ball, lidWood, 0, 0.317, 0, 0.021, 0.015, 0.021); // the knob
    return g;
  };
}

function bottle(o, { texture }) {
  // sea-green bottle glass: a whole little bottle keeps its thick base and broken shine
  const glass = phong({ color: o.color || 0x9fd8c0, map: streakTex(texture), transparent: true, opacity: 0.55, shininess: 120, specular: 0xffffff, side: T.DoubleSide }),
    deep = phong({ color: 0x3f7a63, transparent: true, opacity: 0.75, shininess: 100, specular: 0xffffff }),
    cork = lambert({ color: 0xb08a5a, map: woodTex(texture) }),
    wall = lathe([
      [0, 0], [0.09, 0], [0.096, 0.02], [0.09, 0.06], [0.072, 0.1],
      [0.045, 0.15], [0.026, 0.185], [0.026, 0.235], [0.03, 0.242],
      [0.022, 0.245], [0.022, 0.23],
    ], 30),
    base = new T.CylinderGeometry(1, 1, 1, 24),
    lip = ring(0.027, 0.004);
  return () => {
    const g = new T.Group();
    put(g, wall, glass, 0, 0, 0, 1, 1, 1);
    put(g, base, deep, 0, 0.016, 0, 0.082, 0.032, 0.082); // the thick pressed base
    put(g, lip, glass, 0, 0.228, 0, 1, 1, 1, pi / 2, 0, 0); // the moulded ring at the neck
    put(g, base, cork, 0, 0.256, 0, 0.021, 0.034, 0.021);
    put(g, base, cork, 0, 0.276, 0, 0.023, 0.01, 0.023); // the cork, proud of the lip
    return g;
  };
}

function reflector(o, { texture }) {
  const honey = texture(128, 128, (c, w, h) => {
    // the prismatic honeycomb that throws light straight back
    c.fillStyle = "#e0453a";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(96,16,12,.85)";
    c.lineWidth = 2;
    const r = 9, dx = r * 1.74, dy = r * 1.5;
    for (let y = -1; y < h / dy + 1; y++)
      for (let x = -1; x < w / dx + 1; x++) {
        const px = x * dx + (y % 2 ? dx / 2 : 0), py = y * dy;
        c.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * 2 * pi;
          k ? c.lineTo(px + cos(a) * r, py + sin(a) * r) : c.moveTo(px + cos(a) * r, py + sin(a) * r);
        }
        c.closePath();
        c.stroke();
        c.fillStyle = "rgba(255,120,100,.45)";
        c.fillRect(px - 1, py - 1, 2, 2);
      }
    for (let j = 0; j < 300; j++) {
      c.fillStyle = `rgba(60,10,8,${rnd() * 0.3})`;
      c.fillRect(rnd() * w, rnd() * h, 2, 2);
    }
  });
  const lens = phong({ color: o.color || 0xcc3333, map: honey, shininess: 80, specular: 0xffffff }),
    bezel = phong({ color: 0x1d2126, shininess: 40, specular: 0x444a50 }),
    disc = new T.CylinderGeometry(1, 1, 1, 28),
    tab = new T.BoxGeometry(1, 1, 1);
  return () => {
    const g = new T.Group();
    put(g, tab, bezel, 0, 0.015, 0, 0.06, 0.03, 0.05); // the lump it stands on
    put(g, disc, bezel, 0, 0.115, 0, 0.115, 0.036, 0.115, 0, 0, pi / 2); // the black case
    put(g, disc, lens, 0.014, 0.115, 0, 0.1, 0.03, 0.1, 0, 0, pi / 2); // the red face, just proud front
    put(g, disc, lens, -0.014, 0.115, 0, 0.1, 0.03, 0.1, 0, 0, pi / 2); // and back
    put(g, tab, bezel, 0, 0.245, 0, 0.028, 0.05, 0.04, 0, 0, 0.3); // the bracket tab
    put(g, tab, new T.MeshBasicMaterial({ color: 0x08090b }), 0, 0.262, 0, 0.013, 0.013, 0.013); // its bolt hole
    return g;
  };
}

function bolt(o, { chrome }) {
  const steel = phong({ color: o.color || 0xaab6c6, shininess: 150, specular: 0xffffff }),
    dark = lambert({ color: 0x333a44 }),
    mirror = chrome || phong({ color: 0xcfd8e2, shininess: 220, specular: 0xffffff }),
    hex = new T.CylinderGeometry(1, 1, 1, 6),
    cyl = new T.CylinderGeometry(1, 1, 1, 20),
    face = new T.CircleGeometry(1, 24);
  return () => {
    const g = new T.Group();
    put(g, cyl, dark, 0, 0.015, 0, 0.05, 0.03, 0.05); // the setting it stands in
    put(g, cyl, steel, 0, 0.1, 0, 0.02, 0.14, 0.02); // the shaft
    put(g, ring(0.028, 0.005), steel, 0, 0.177, 0, 1, 1, 1, pi / 2, 0, 0); // the washer
    put(g, hex, steel, 0, 0.2, 0, 0.052, 0.045, 0.052); // the head
    put(g, face, mirror, 0, 0.2235, 0, 0.038, 0.038, 1, -pi / 2, 0, 0); // the polished mirror face set into it
    return g;
  };
}

function coin(o, { texture }) {
  const face = texture(128, 128, (c, w, h) => {
    const g0 = c.createRadialGradient(64, 58, 10, 64, 64, 66);
    g0.addColorStop(0, "#ecc76e");
    g0.addColorStop(1, "#c39a46");
    c.fillStyle = g0;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(122,90,34,.75)";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(64, 64, 57, 0, 7);
    c.stroke();
    for (let k = 0; k < 48; k++) {
      // the beaded rim
      const a = (k / 48) * 2 * pi;
      c.fillStyle = "rgba(122,90,34,.5)";
      c.fillRect(64 + cos(a) * 57 - 1, 64 + sin(a) * 57 - 1, 2, 3);
    }
    c.textAlign = "center";
    c.fillStyle = "rgba(101,74,28,.9)";
    c.font = "bold 44px Georgia";
    c.fillText("1", 64, 78);
    c.font = "17px Georgia";
    c.fillText("KRONE", 64, 100);
    c.fillStyle = "rgba(255,238,190,.5)"; // the emboss highlight, a hair up and left
    c.font = "bold 44px Georgia";
    c.fillText("1", 62.5, 76.5);
    for (let j = 0; j < 200; j++) {
      c.fillStyle = `rgba(110,84,36,${rnd() * 0.3})`;
      c.fillRect(rnd() * w, rnd() * h, 1, 1);
    } // pocket wear
  });
  const metal = phong({ color: o.color || 0xd9b45a, map: face, shininess: 170, specular: 0xffffff }),
    snow = lambert({ color: 0xeaf2ff }),
    disc = new T.CylinderGeometry(1, 1, 1, 40),
    ball = new T.SphereGeometry(1, 18, 12);
  return () => {
    const g = new T.Group();
    put(g, ball, snow, 0, 0.006, 0, 0.085, 0.028, 0.07); // the snow it was found in
    put(g, disc, metal, 0, 0.098, 0, 0.1, 0.016, 0.1, -0.16, 0, pi / 2); // the krone, leaning where it settled
    return g;
  };
}

function plainDisc(o) {
  // any disc not yet given its own story still gets a polished one
  const metal = phong({ color: o.color || 0xaab6c6, shininess: 200, specular: 0xffffff }),
    dark = lambert({ color: 0x333a44 }),
    disc = new T.CylinderGeometry(1, 1, 1, 36),
    box = new T.BoxGeometry(1, 1, 1);
  return () => {
    const g = new T.Group();
    put(g, box, dark, 0, 0.02, 0, 0.05, 0.04, 0.05);
    put(g, disc, metal, 0, 0.11, 0, 0.1, 0.02, 0.1, 0, 0, pi / 2);
    return g;
  };
}

function paper({ texture }) {
  const parchment = texture(256, 256, (c, w, h) => {
    c.fillStyle = "#fff7e2";
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 40; j++) {
      // the grease blushes of baking paper
      c.fillStyle = `rgba(216,192,150,${0.05 + rnd() * 0.1})`;
      c.beginPath();
      c.ellipse(rnd() * w, rnd() * h, 8 + rnd() * 40, 6 + rnd() * 24, rnd() * pi, 0, 7);
      c.fill();
    }
    c.strokeStyle = "rgba(190,166,124,.35)";
    c.lineWidth = 1;
    for (const [a, b] of [[w * 0.3, h * 0.1], [w * 0.55, h * 0.8]]) {
      c.beginPath();
      c.moveTo(a, 0);
      c.lineTo(b, h);
      c.stroke();
    } // folds
    for (let j = 0; j < 500; j++) {
      c.fillStyle = `rgba(200,180,140,${rnd() * 0.25})`;
      c.fillRect(rnd() * w, rnd() * h, 1, 1);
    }
  });
  const mat = phong({ color: 0xfff6e0, map: parchment, transparent: true, opacity: 0.88, side: T.DoubleSide, shininess: 6 }),
    sheet = new T.PlaneGeometry(0.3, 0.27, 10, 9),
    pos = sheet.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    // it never lies quite flat
    const x = pos.getX(i), y = pos.getY(i);
    pos.setZ(i, 0.012 * sin(x * 21 + y * 9) + 0.02 * sin(y * 7));
  }
  sheet.computeVertexNormals();
  return () => {
    const g = new T.Group();
    put(g, sheet, mat, 0, 0.02, 0, 1, 1, 1, -pi / 2, 0, 0.5);
    return g;
  };
}

function ticket(o, { texture }) {
  const print = texture(512, 256, (c, w, h) => {
    c.fillStyle = "#e8dec0";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#a5311f";
    c.lineWidth = 4;
    c.strokeRect(14, 14, w - 28, h - 28);
    c.lineWidth = 1.5;
    c.strokeRect(26, 26, w - 52, h - 52);
    c.fillStyle = "#22303c";
    c.textAlign = "center";
    c.font = "bold 46px Georgia";
    c.fillText("KROSSOBANAN", w / 2, 92);
    c.font = "26px Georgia";
    c.fillText("TUR · RETUR", w / 2, 136);
    c.fillText("15 KR", w / 2, 172);
    c.setLineDash([6, 6]);
    c.strokeStyle = "#8a2418";
    c.beginPath();
    c.moveTo(w - 120, 20);
    c.lineTo(w - 120, h - 20);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = "#3a2f22";
    c.beginPath();
    c.arc(60, 60, 10, 0, 7);
    c.fill(); // the conductor's punch
    for (let j = 0; j < 30; j++) {
      // finger marks
      c.fillStyle = `rgba(150,110,60,${rnd() * 0.16})`;
      c.beginPath();
      c.arc(rnd() * w, rnd() * h, 3 + rnd() * 12, 0, 7);
      c.fill();
    }
  });
  const mat = phong({ color: 0xffffff, map: print, side: T.DoubleSide, shininess: 24, specular: 0x333333 }),
    card = new T.PlaneGeometry(0.26, 0.13, 8, 4),
    pos = card.attributes.position;
  for (let i = 0; i < pos.count; i++)
    pos.setZ(i, 0.006 * sin(pos.getX(i) * 40) + 0.01 * sin(pos.getY(i) * 30));
  card.computeVertexNormals();
  return () => {
    const g = new T.Group();
    put(g, card, mat, 0, 0.016, 0, 1, 1, 1, -pi / 2, 0, 0.4);
    return g;
  };
}

function feather(o, { texture }) {
  const vane = texture(128, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const cx = w / 2;
    c.save();
    c.beginPath(); // the silhouette: pointed at the tip, rounded at the base
    c.moveTo(cx, 2);
    c.bezierCurveTo(w * 0.92, h * 0.22, w - 2, h * 0.5, cx + 3, h - 4);
    c.bezierCurveTo(cx - 3, h - 4, 2, h * 0.5, w * 0.08, h * 0.22);
    c.closePath();
    c.clip();
    c.fillStyle = "#f4f3ec";
    c.fill();
    for (let y = 8; y < h - 6; y += 2.5) {
      // barbs sweeping toward the tip, split apart in places
      const t = y / h,
        reach = (w / 2 - 3) * sin(min(1, t * 1.35) * pi * 0.5) + 3;
      for (const s of [-1, 1]) {
        if (rnd() < 0.12) continue;
        c.strokeStyle = `rgba(${238 + (rnd() * 12) | 0},236,226,.9)`;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(cx, y);
        c.lineTo(cx + s * reach, y - 5);
        c.stroke();
      }
    }
    c.strokeStyle = "rgba(214,208,190,.95)";
    c.lineWidth = 2.5;
    c.beginPath(); // the rachis
    c.moveTo(cx, h - 4);
    c.quadraticCurveTo(cx - 2, h / 2, cx, 2);
    c.stroke();
    for (let j = 0; j < 14; j++) {
      // winter plumage: a few dark flecks
      c.fillStyle = `rgba(50,48,44,${0.25 + rnd() * 0.4})`;
      c.beginPath();
      c.ellipse(cx + (rnd() - 0.5) * w * 0.8, rnd() * h * 0.7, 1 + rnd() * 2, 3 + rnd() * 5, 0, 0, 7);
      c.fill();
    }
    c.restore();
  });
  const mat = phong({ color: o.color || 0xf2f2ec, map: vane, transparent: true, alphaTest: 0.4, side: T.DoubleSide, shininess: 8 }),
    quill = lambert({ color: 0xece7d6 }),
    vaneGeo = new T.PlaneGeometry(0.11, 0.24),
    stem = new T.CylinderGeometry(1, 1, 1, 8);
  return () => {
    const g = new T.Group();
    put(g, vaneGeo, mat, 0, 0.01, 0, 1, 1, 1, -pi / 2, 0, 0.3);
    put(g, stem, quill, 0, 0.006, 0.14, 0.0035, 0.0035, 0.08, pi / 2, 0, 0); // the bare quill
    return g;
  };
}

function shutter({ texture }) {
  const wood = woodTex(texture),
    plankMat = phong({ color: 0x8a6a48, map: wood, shininess: 8, specular: 0x222 }),
    battenMat = lambert({ color: 0x5c4028, map: wood }),
    iron = phong({ color: 0x2c3138, shininess: 60, specular: 0x555c66 }),
    box = new T.BoxGeometry(1, 1, 1);
  return () => {
    const g = new T.Group();
    for (let i = 0; i < 3; i++) {
      // three boards, each a little out of true
      put(g, box, plankMat, 0, 0.012 + i * 0.002, (i - 1) * 0.102, 0.36, 0.02 + (i % 2) * 0.004, 0.098);
      for (const x of [-0.155, 0.155])
        put(g, box, iron, x, 0.03, (i - 1) * 0.102, 0.012, 0.012, 0.012); // the nail heads
    }
    for (const x of [-0.13, 0.13]) {
      // the cross battens that hold it together
      put(g, box, battenMat, x, 0.03, 0, 0.026, 0.016, 0.33);
      for (const z of [-0.12, 0, 0.12]) put(g, box, iron, x, 0.042, z, 0.01, 0.01, 0.01);
    }
    for (const z of [-0.12, 0.12]) {
      // pintle hinges on one edge
      put(g, box, iron, -0.19, 0.03, z, 0.018, 0.012, 0.03);
      put(g, box, iron, -0.19, 0.048, z + 0.02, 0.012, 0.03, 0.012);
    }
    return g;
  };
}

function mirrorTile({ chrome }) {
  const mirror = chrome || phong({ color: 0xd6dee8, shininess: 240, specular: 0xffffff }),
    frame = phong({ color: 0x33383f, shininess: 60, specular: 0x555c66 }),
    screw = lambert({ color: 0x23262c }),
    box = new T.BoxGeometry(1, 1, 1),
    pane = new T.PlaneGeometry(0.3, 0.28),
    corners = [[-0.14, -0.12], [0.14, -0.12], [-0.14, 0.12], [0.14, 0.12]];
  return () => {
    const g = new T.Group();
    put(g, box, frame, 0, 0.01, 0, 0.32, 0.02, 0.3); // the dark setting
    put(g, pane, mirror, 0, 0.021, 0, 1, 1, 1, -pi / 2, 0, 0); // the silvered face
    for (const [x, z] of corners) put(g, box, screw, x, 0.026, z, 0.014, 0.014, 0.014);
    return g;
  };
}

function plate(o, { texture }) {
  const brass = texture(512, 256, (c, w, h) => {
    const g0 = c.createLinearGradient(0, 0, 0, h);
    g0.addColorStop(0, "#d9c58c");
    g0.addColorStop(0.5, "#c3ab6e");
    g0.addColorStop(1, "#d2bd85");
    c.fillStyle = g0;
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 300; j++) {
      // the brush finish
      c.strokeStyle = `rgba(${rnd() < 0.5 ? "255,244,214" : "96,80,48"},${rnd() * 0.12})`;
      const y = rnd() * h;
      c.beginPath();
      c.moveTo(rnd() * w, y);
      c.lineTo(rnd() * w, y + (rnd() - 0.5));
      c.stroke();
    }
    c.textAlign = "center";
    c.font = "bold 74px Georgia";
    c.fillStyle = "rgba(58,44,20,.92)";
    c.fillText("VEMORK", w / 2, 118); // the engraving: dark cuts
    c.fillStyle = "rgba(255,244,210,.4)";
    c.fillText("VEMORK", w / 2 + 2, 121); // with a bright lower lip
    c.font = "30px Georgia";
    c.fillStyle = "rgba(58,44,20,.85)";
    c.fillText("KRAFTSTATION · 1911", w / 2, 170);
    for (const [x, y] of [[36, 36], [w - 36, 36], [36, h - 36], [w - 36, h - 36]]) {
      // slotted rivets
      c.fillStyle = "#8a7550";
      c.beginPath();
      c.arc(x, y, 11, 0, 7);
      c.fill();
      c.fillStyle = "rgba(255,246,220,.8)";
      c.beginPath();
      c.arc(x - 3, y - 3, 4, 0, 7);
      c.fill();
      c.strokeStyle = "#5c4a2c";
      c.lineWidth = 2;
      c.beginPath();
      c.arc(x, y, 11, 0, 7);
      c.stroke();
    }
    for (let j = 0; j < 40; j++) {
      // a breath of verdigris
      c.fillStyle = `rgba(78,138,118,${rnd() * 0.22})`;
      c.beginPath();
      c.arc(rnd() * w, rnd() * h, 2 + rnd() * 9, 0, 7);
      c.fill();
    }
  });
  const mat = phong({ color: o.color || 0xc9b98a, map: brass, shininess: 90, specular: 0xffffdd }),
    back = lambert({ color: 0x4e4432 }),
    box = new T.BoxGeometry(1, 1, 1);
  return () => {
    const g = new T.Group();
    put(g, box, back, 0, 0.004, 0, 0.31, 0.008, 0.2); // the plate it hangs from
    put(g, box, mat, 0, 0.01, 0, 0.3, 0.016, 0.19);
    return g;
  };
}

function headlamp({ texture }) {
  const shell = texture(64, 64, (c, w, h) => {
    c.fillStyle = "#262b31";
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 300; j++) {
      c.fillStyle = `rgba(${rnd() < 0.5 ? "140,150,160" : "10,12,14"},${rnd() * 0.2})`;
      c.fillRect(rnd() * w, rnd() * h, 1, 1);
    }
  });
  const rubber = phong({ color: 0x2b3037, map: shell, shininess: 34, specular: 0x44484e }),
    metal = phong({ color: 0x4a525c, shininess: 90, specular: 0x888e96 }),
    strap = lambert({ color: 0x574636, map: shell }),
    lensGlass = phong({ color: 0x9db2c4, transparent: true, opacity: 0.5, shininess: 140, specular: 0xffffff }),
    glow = new T.MeshBasicMaterial({ color: 0xffd68a }),
    housing = new RoundedBoxGeometry(0.15, 0.15, 0.13, 3, 0.02),
    cyl = new T.CylinderGeometry(1, 1, 1, 24),
    ball = new T.SphereGeometry(1, 18, 12),
    box = new T.BoxGeometry(1, 1, 1);
  return () => {
    const g = new T.Group();
    put(g, housing, rubber, 0, 0.09, 0, 1, 1, 1);
    put(g, cyl, metal, 0.075, 0.09, 0, 0.032, 0.05, 0.032, 0, 0, pi / 2); // the bezel, facing out like the old bulb
    put(g, cyl, lensGlass, 0.098, 0.09, 0, 0.028, 0.012, 0.028, 0, 0, pi / 2);
    put(g, ball, glow, 0.086, 0.09, 0, 0.014, 0.014, 0.014); // the warm filament
    put(g, box, strap, 0, 0.18, 0, 0.014, 0.016, 0.19); // the head strap, front to back
    put(g, box, strap, 0, 0.18, 0, 0.2, 0.016, 0.014); // and across
    put(g, box, rubber, 0.03, 0.185, 0.02, 0.012, 0.018, 0.012); // the switch on top
    put(g, box, metal, -0.083, 0.06, 0, 0.02, 0.05, 0.06); // the bracket at the back
    put(g, ball, rubber, 0, 0.09, -0.078, 0.03, 0.03, 0.03); // the adjuster knob on the hinge
    return g;
  };
}

function tin(o, { texture }) {
  const label = texture(512, 256, (c, w, h) => {
    c.fillStyle = "#1d3c53";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#e9dfc6";
    c.fillRect(0, 150, w, 46); // the ivory band the name sits on
    c.textAlign = "center";
    c.fillStyle = "#e9dfc6";
    c.font = "bold 84px Georgia";
    c.fillText("SKI·VOKS", w / 2, 110);
    c.fillStyle = "#1d3c53";
    c.font = "bold 34px Georgia";
    c.fillText("NORGE · BLÅ", w / 2, 184);
    for (let k = 0; k < 9; k++) {
      // hand-drawn snowflakes
      const x = 30 + k * 52, y = k % 2 ? 32 : 232;
      c.strokeStyle = "rgba(233,223,198,.8)";
      c.lineWidth = 2;
      for (let d = 0; d < 6; d++) {
        const a = (d / 6) * 2 * pi;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + cos(a) * 11, y + sin(a) * 11);
        c.moveTo(x + cos(a) * 7, y + sin(a) * 7);
        c.lineTo(x + cos(a + 0.5) * 12, y + sin(a + 0.5) * 12);
        c.moveTo(x + cos(a) * 7, y + sin(a) * 7);
        c.lineTo(x + cos(a - 0.5) * 12, y + sin(a - 0.5) * 12);
        c.stroke();
      }
    }
    for (let j = 0; j < 60; j++) {
      // rust creeping around the rim
      c.fillStyle = `rgba(148,86,44,${rnd() * 0.25})`;
      c.beginPath();
      c.arc(rnd() * w, h - rnd() * 30, 2 + rnd() * 7, 0, 7);
      c.fill();
    }
    for (let j = 0; j < 40; j++) {
      // shelf wear
      c.fillStyle = "rgba(10,16,20,.18)";
      c.fillRect(rnd() * w, rnd() * h, 8 + rnd() * 30, 2);
    }
  });
  const lid = texture(128, 128, (c, w, h) => {
    c.fillStyle = "#b9c3cf";
    c.fillRect(0, 0, w, h);
    for (let r = 58; r > 8; r -= 8) {
      // the pressed grooves of the lid
      c.strokeStyle = `rgba(70,80,92,${0.3 + rnd() * 0.2})`;
      c.lineWidth = 2;
      c.beginPath();
      c.arc(64, 64, r, 0, 7);
      c.stroke();
    }
    const g0 = c.createRadialGradient(52, 50, 4, 64, 64, 60);
    g0.addColorStop(0, "rgba(255,255,255,.5)");
    g0.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g0;
    c.fillRect(0, 0, w, h);
  });
  const body = phong({ color: 0xffffff, map: label, shininess: 24, specular: 0x333333 }),
    metal = phong({ color: o.color || 0xb8c4d0, map: lid, shininess: 110, specular: 0xffffff }),
    rim = phong({ color: 0x808a96, shininess: 60, specular: 0x666 }),
    cyl = new T.CylinderGeometry(1, 1, 1, 28);
  return () => {
    const g = new T.Group();
    put(g, cyl, body, 0, 0.08, 0, 0.125, 0.16, 0.125);
    put(g, ring(0.126, 0.008, 36), rim, 0, 0.15, 0, 1, 1, 1, pi / 2, 0, 0); // the rolled rim
    put(g, cyl, metal, 0, 0.162, 0, 0.128, 0.024, 0.128); // the pressed lid
    put(g, cyl, rim, 0, 0.007, 0, 0.126, 0.014, 0.126);
    return g;
  };
}

function mitten(o, { texture }) {
  const wool = texture(64, 64, (c, w, h) => {
    c.fillStyle = "#ffffff"; // the yarn tint comes from the material
    c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 3) {
      // knit ribs
      c.fillStyle = `rgba(${rnd() < 0.5 ? "0,0,0" : "255,255,255"},${0.05 + rnd() * 0.08})`;
      c.fillRect(x, 0, 1.5, h);
    }
    for (let j = 0; j < 200; j++) {
      // the fibrous halo of wool
      c.fillStyle = `rgba(255,255,255,${rnd() * 0.3})`;
      c.fillRect(rnd() * w, rnd() * h, 1, 1);
    }
  });
  const knit = phong({ color: o.color || 0xb03a32, map: wool, shininess: 14, specular: 0x3a2222 }),
    snowMat = lambert({ color: 0xeaf2ff }),
    ball = new T.SphereGeometry(1, 20, 14),
    cyl = new T.CylinderGeometry(1, 1, 1, 20);
  return () => {
    const g = new T.Group();
    put(g, ball, knit, 0, 0.052, -0.02, 0.092, 0.056, 0.105); // the palm
    put(g, ball, knit, 0, 0.058, 0.085, 0.08, 0.05, 0.062); // the rounded tip
    put(g, ball, knit, 0.068, 0.048, -0.02, 0.032, 0.03, 0.05, 0, 0, -0.5); // the thumb, sprung off the palm
    put(g, cyl, knit, 0, 0.046, -0.135, 0.075, 0.075, 0.05, pi / 2, 0, 0); // the ribbed cuff
    put(g, ball, snowMat, 0.03, 0.026, 0.1, 0.02, 0.012, 0.025); // snow caught in the wool
    put(g, ball, snowMat, -0.05, 0.072, -0.05, 0.014, 0.008, 0.018);
    return g;
  };
}

function generic(o) {
  // a shaped stand-in, in case a new object arrives without its own story
  const m = phong({ color: o.color || 0xcccccc, shininess: 80, specular: 0x888888 }),
    box = new T.BoxGeometry(0.2, 0.2, 0.2);
  return () => {
    const g = new T.Group();
    put(g, box, m, 0, 0.1, 0, 1, 1, 1);
    return g;
  };
}

function build(o, env) {
  switch (o.shape) {
    case "candle": return candle(env);
    case "pot": return pot(env);
    case "ice": return ice(o, env);
    case "jar": return o.id === "glass" ? bottle(o, env) : glassJar(o, env);
    case "disc":
      return o.id === "reflector" ? reflector(o, env)
        : o.id === "bolt" ? bolt(o, env)
        : o.id === "coin" ? coin(o, env)
        : plainDisc(o);
    case "sheet":
      return o.id === "ticket" ? ticket(o, env)
        : o.id === "feather" ? feather(o, env)
        : paper(env);
    case "board": return shutter(env);
    case "tile": return o.id === "plate" ? plate(o, env) : mirrorTile(env);
    case "lamp": return headlamp(env);
    case "tin": return tin(o, env);
    case "mitten": return mitten(o, env);
    default: return generic(o);
  }
}
