# Rjukan open world with v3 behind the doors: build log (started 2026-12-10)

Brief: docs/openworld-brief_2026-12-10.md. Loops: docs/merge-PLAN.md. Method: make-game (C:\Dev\_ext\gamedev-skillset, read only).

## Where things are
- **v3 for the open world:** `flow-ow/` = a copy of the live round-22 flow (from raw/night-backup/merge-2026-12-10/flow, before the square merge) + `flow-ow/ow.js` + 3 hooks in `flow-ow/p1.js`. Build: `node build-ow.mjs` → `ow-build/flow.js` + `flow.css`. Before the hooks it rebuilt to sha1 a1eb7840 = live v3, so the text is Nitzan's, unchanged. `flow/` and `public/` (the stopped square merge) are not touched.
- **The world:** rjukan-light, behind `?open=1&intro=0&v3=1`: `src/open/v3flag.js`, `src/open/v3frame.js`; hooks in `src/open/index.js`, `day.js`, `rooms.js`, `open.css`. Build: `npx vite build --outDir dist-ow` (in C:\Dev\rjukan-light). Backups: rjukan-light `raw/night-backup/openworld-2026-12-10/`.
- **One site:** `node tools/ow-serve.mjs 5300` → http://127.0.0.1:5300/ (world at /rjukan/world/, v3 at /rjukan/v3/, as on Netlify under /rjukan/; /api/ answers 200).
- **Probe:** `node qa-fixes/ow/door-probe.mjs 1366 768` (headless, muted; screens in qa-fixes/ow/shots-*).

## How a door works (loop 2)
The world opens v3 in a full-screen frame over the paused world (`?ow=restaurant#s=p1.explore`): v3 jumps to part 1's explore step and goes straight into the place (no square, no mission card). v3's Back from the place (Thor's leave question when finds wait) posts `ow-exit` with the seven finds; the world hides the frame, puts Ingrid outside the door facing away, and draws the seven finds as a row at the top ("?" until found, a tick when done). The frame stays loaded: the next door is a message (`ow-enter`), no page load.

## Log
- 2026-12-10 · Read the brief, PLAN, playtest rules and answers, the square-merge hand-over, make-game loop 2 and the human-path gate.
- 2026-12-10 · Decision (mine, rough is fine in loop 2): a frame over the paused world instead of navigating between pages. Why: no world reload on return (she is where she stood), the second door has no page load (premortem 1), one origin keeps one saved state.
- 2026-12-10 · Decision: the open version's own day is off under ?v3=1: no minutes (spend, costOf), no place cards (hub, arrive), no day intro (begin); its clock strip, today list and minute notes hidden. The workshop door is shut; the café door is v3's restaurant. Its people, radar, walking and camera stay.
- 2026-12-10 · Probe 1366x768: 9/9 PASS, no page errors. World load 7.6 s; first door 12-13 s to v3 ready (v3's own loading veil shows); second door 1.5 s; out: frame hidden, she stands at the café's outside spot (0.2 m from where she pressed), a real S key moves her again.
- 2026-12-10 · Fixed from the screens: radar minute notes and the door's "לא עולה זמן" hidden; the progress row moved under the place name; finds not yet found show "?" (as v3's tray), not their pictures.
- 2026-12-10 · Encoding check 0 in flow-ow/*.js and the new world files. Text: no new strings (v3 content files are the live ones).
- 2026-12-10 · Server started in the Terminal tab "Rjukan open world" (port 5300). Playtest page for Jonatan: https://claude.ai/artifact/XxmxDj1goYzxg1oqH8TQiE (slug fabbc514-3ac6-409d-bc40-6042ef0eae13, db collection `ow1`). Asked him to play. Loop 2 stays open until his answers.

## Waiting for later loops (not done in loop 2, on purpose)
- Loop 3: the other doors (street, red house, cellar → part 2, kids → part 3, cable car with Thor's come-back line); where v3's opening goes (film, first idea, Thor gives the meter, lux scale, measuring the square): likely the game starts in v3 and its mission card opens the world, which also means v3 is loaded before the first door; what happens after the seventh find (sort, concept, practice, stamp) and after parts 2-3; v3's journey map and restart inside the frame; reading v3's save on a fresh world load; done marks on the doors; the door's word ("בית הקפה" in the world, "המסעדה" in v3: a text question for Nitzan's document).
- Loop 3/4: the open version's own prompts still in the world (Grandfather, signposts, the plumber) may pull her into the old content: decide keep, hide or turn into v3's people.
- Loop 5: sound when both pages could play at once (not checked by ear).
