// round 18 texts, inserted as text so the file keeps its hand layout (CRLF, compact lines)
const fs = require('fs');
const p = 'C:/Dev/rjukan-v3-3d/flow/content/core.json';
let s = fs.readFileSync(p, 'utf8');
const NL = s.includes('\r\n') ? '\r\n' : '\n';
const a = `"mp4": "films/rjukan-sun.mp4",${NL}    "title": "השמש של רָיּוּקָן"${NL}   }`;
if (s.split(a).length !== 2) throw new Error('films end not found once');
const film = (m, t) => `,${NL}   {${NL}    "mp4": "films/${m}",${NL}    "title": "${t}"${NL}   }`;
if (!s.includes('c1-straight-line')) s = s.replace(a, () => a + film('c1-straight-line.mp4', 'האור מתקדם בקו ישר') + film('c2-transparent-opaque.mp4', 'שקוף, שקוף למחצה, אטום') + film('c3-mirror.mp4', 'מראה מחזירה את האור'));
const b = `${NL} "ui": {`;
if (s.split(b).length !== 2) throw new Error('ui not found once');
if (!s.includes('"concepts"')) s = s.replace(b, () => `${NL} "concepts": {${NL}  "_note": "Header offer after each experiment (round 18, 2026-11-20). btn is WAITING for Jonatan's OK. Titles = the approved concept videos.",${NL}  "btn": "צפו בסרטון",${NL}  "p2": { "mp4": "films/c1-straight-line.mp4", "title": "האור מתקדם בקו ישר" },${NL}  "p3": { "mp4": "films/c2-transparent-opaque.mp4", "title": "שקוף, שקוף למחצה, אטום" },${NL}  "p4": { "mp4": "films/c3-mirror.mp4", "title": "מראה מחזירה את האור" }${NL} },` + b);
JSON.parse(s); fs.writeFileSync(p, s, 'utf8'); console.log('json ok');
