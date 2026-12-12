# Rjukan: v3's square + the open world outside it (brief for loop 2, 2026-12-10)

## Jonatan's words (after playing open-world playable 1, relayed by the round-22 chat)
"BUT NOW NOTHING HAPPENS - NO PLACES, NO INTERACTIONS AS V3 -- ORIGINAL SQUARE WAS OK, BUT 360 - AND WHEN GOING OUT OF THE SQUARE YOU USE THE OLD GTA -- USE THE MAP ALWAYS"

Reading (round-22 chat's; confirm in one line when you show him the playable):
1. **The square is v3's square** with all its places, pins and interactions, as in the square merge, which already turns 360°. That build is local and not staged: `flow/` (walk.js, walk.css, p1.js, p3.js, run.js, core.json) → `node build3.mjs` → `public/flow.js`; served with `AB_DIR=raw/engine-dist-r21b node qa-fixes/serve.mjs 5287`. Its state is at the end of docs/merge-build_2026-12-10.md (playtest fixes 1-7 done: one-click doors, the snow marker, faster camera, every place reachable, the cable car "come back" line).
2. **Leaving the square** (the streets out, e.g. the road to the cable car) hands over to the open world for free GTA walking; coming back into the square returns to v3's square.
3. **The map always:** the open version's map (radar, rjukan-light `src/open/radar.js`) on screen all the time, in the square and outside.

## What already exists for the outside half (open-world playable 1, docs/openworld-build_2026-12-10.md)
- The open world without its own day: rjukan-light `?open=1&intro=0&v3=1` (`src/open/v3flag.js`, `v3frame.js`; build `npx vite build --outDir dist-ow`). Its radar is on screen there already.
- One site for both pages: `node tools/ow-serve.mjs 5300` (world at /rjukan/world/, v3 at /rjukan/v3/ from `ow-build/` over `public/`). For this shape, point its v3 folder at the square-merge build (`public/` + `raw/engine-dist-r21b` engine) instead of `ow-build/`.
- A proven hand-over: one page shows the other in a full-screen frame over itself, paused, and a `postMessage` brings her back (`v3frame.js` ↔ `flow-ow/ow.js`; probe `qa-fixes/ow/door-probe.mjs`, 9/9). For this shape the direction flips: v3's square page is the main page; walking out of an exit opens the world in the frame (start spot = the street she left by), and walking back to the square's edge in the world closes it and puts her at that exit in v3's square.

## Loop 2 playable (rough is fine)
- v3's square from the merge build, unchanged in its interactions.
- One exit (the road to the cable car) → the open world, walking free; back into the square by the same road.
- The map always on in both: in the world it is there; in v3's square add the same radar (port radar.js or draw it from the same map data; her dot and the square's places).
- Give Jonatan the local link + a playtest page (copy qa-fixes/ow/playtest/, db collection ow2, `declare_capabilities` db + user), and a one-line note of the reading above.

## Rules (unchanged from docs/openworld-brief_2026-12-10.md)
Nitzan's document fixed; quota only (stop at 85%, no extra usage, no paid services); no git commits; back up before the first change of a file (raw/night-backup/<name>-2026-12-10/); headless muted browsers, at most 3; typed helpers only, a fix list of 3+ items goes to fixer; loops close only on his sign-off in docs/merge-PLAN.md; deploy only on his yes; log in docs/openworld-build_2026-12-10.md. The square-merge finish chat (local_2acfbdf4) may still be writing flow/ and port 5287: check it is idle before editing flow/.
