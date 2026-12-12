# Rjukan v3: round 21 fix list (Jonatan played the preview, 2026-12-09 midday)

His words, in order: "in restaurant, cat not working immediately, not clear what to do, and how. Also candle not necessary, skip. Lights use the generator only, no turn on/off with the lights, just with generator, bring to front to see it. When part is finished, bring user to square; if user has not finished, help him what to do." Then: "don't let the user click 2/3/4 times, one choice a time; we show him the right answer, but we want him to think once, not to try clicking. Add a gentle music background." Then: "in market we use the lantern, I don't want also take the measurement from the toolbox; automatically we alternate, or lantern or measurement; don't need to say יש לנו פנס בארגז; make it automatic, one or the other in the hand." Asked about the candle he chose: **the candle joins the generator** (one experiment, both finds saved, the candle has no steps of its own, seven finds stay).

Rules that still hold: no string in `flow/content/*.json` is edited or added (everything below uses existing strings; check with `node qa-fixes/text-diff.mjs`, it must print the same summary line as before: "1166 strings before, 1237 now · changed 1 · added 135 · removed 64"). Headless and muted browsers only (`--mute-audio`), at most 3 at once, none under 4 GB free memory. No deploy, no git. Backup `flow/`, `tools/play3d.mjs` and `qa-fixes/*.mjs` to `raw/night-backup/r21-before/` first. Stop any server you start. Do not put the data page team code in any file.

Work in this order. Build with `node build3.mjs` after each item and run its check before the next.

## 1. One pick per question (flow/core.js `untilRight`, used by the why card, the level questions, the finding-card gaps, the practice questions)
- The pupil picks once. Right pick: as today.
- Wrong pick: the picked option gets `.bad`, the right option gets `.good` (so the right answer is shown), all options are disabled, and the feedback line shows the question's `ok` text with a leading "נכון!" removed (if nothing is left, show no text; the green option is the answer). No hint, no "try again" (`U.tryAgain`), no second pick. `untilRight` returns 1. One `try` event (ok: 0) as today; keep the readings pulse (`.evr`).
- Callers go on exactly as after a right pick (their Next button, or the next gap). In `evCard` the wait after a gap is 1600 ms when that gap was missed (the right words are seen going into the sentence), 550 ms when right. The saved line is built from the right options as today; `miss` counts the missed gaps.
- Practice: `star(...)` only when the pick was right. Check that no gate, medal or step needs every star; report what you find, change nothing else.
- The lantern table's "what do we see" pick (flow/p3.js, the loop added on 2026-12-08): also one pick; a pick that does not fit shows the fitting one the same way and goes on.
- Not changed: guess (prediction) cards, the sort and fill games, the free-text boxes.
- Probes that assert the old rule (card-probe "a wrong pick is refused", "picking every wrong option never unlocks Save"; round20-probe and works-probe rest checks; play3d helpers) are rewritten to assert the new rule. List every check you changed.

## 2. The right tool comes to hand by itself (all parts)
- Wherever a step needs the meter, the torch or another tool the pupil already owns, it is drawn automatically (`draw(k)`; a different tool in hand is swapped). Today `needTool(k, text)` and the idle hints tell the pupil to take it from the toolbox: no such line is shown any more ("יש לנו פנס בארגז הכלים" `IT.cat.hintDraw`, and the same kind of line for the meter and the others).
- Part 3 (the lantern table and the path, "market"): torch or meter alternate by themselves as the step needs; the pupil never opens the toolbox to go on. Part 2 pipes: same (the meter already comes by itself after lighting; make the torch come by itself too). Part 1: the meter comes to hand when a measurement is the next deed.
- The toolbox itself stays and still works by hand. First-time tool gifts (`giveTool`) stay.
- Check: a probe or the play script goes through p1.explore (one measured item), p2.pipes (one pipe) and p3.bench (one lantern) without ever clicking the toolbox.

## 3. Restaurant: lights only from the generator; the candle joins it (flow/p1.js `restaurant()`)
- A bulb tap never switches a bulb. It does what the first tap does today: `found('bulbs')` once, the task line `IT.bulbs.hint`, the generator pin pulses.
- The candle pin: first click `found('candle', b)` and its story the way a found item shows it today, no guess, no measuring. Then the task line `IT.bulbs.hint` and the generator pin pulses (while the bulbs are not done). Remove the candle's own experiment (guess, before and after readings, `candleStep`, the half-dark branch, `candleHint`, `bulbsLeft`). A meter click in the restaurant is a free reading as elsewhere.
- Generator click: find and guess as today. Then the camera brings the generator to the front (`W3.closeTo(R3.genAt, …)`, like the jar close-up in the same file; pick dist and lift so the whole generator is seen at 1366x768 and 1280x631), and the generator card opens at the side, not over the generator. Back returns to the room view.
- Unplug: lights off, the camera returns to the room view (`W3.go('room', …)`) so the dark room is seen: bulbs dark, candle burning. The card stays at the side; its button (`IT.bulbs.plug`) is disabled for 2.5 s so the dark room is looked at. Task line as today (`genOffTxt`).
- Plug back: lights on, then `closeItem('bulbs', IT.bulbs.result, …)` as today.
- After the bulbs' finding card is saved, the candle is saved with it (only if not done): tray picture and tick (`found` if needed, `finish('candle')`), `st.results.candle = { text: IT.candle.result }` and the journal line, and `st.cards.candle` saved without a card, its line = starter + `EV.items.candle.s[0]` + `EV.items.candle.gaps[0].o[0]` + "." (no meter words, none was used), `miss: 0`, `auto: 1`. One toast (`EV.saved`) at most. Then `placeDone()`.
- A saved game that has a candle guess but no candle result must not get stuck: treat the candle as not started.
- Check: probe drives bulb tap (no switch), candle click (no guess card), generator (close-up picture, card not over the generator), unplug (picture of the dark room with the candle burning), plug, why, finding card; after it `st.done.bulbs` and `st.done.candle` are set and both tray slots are ticked. Pictures at 1366x768 to `qa-fixes/r21/`.

## 4. The cat (flow/p1.js `restaurant()` and `corner()`)
- A click on the dark nook without the torch: do not enter. Task line `IT.cat.hintTorch`, the torch pin pulses. When the torch has been taken (after `giveTool`), go into the nook by itself.
- In the nook the guess opens on arrival as today. When it is saved the torch comes to hand by itself and the cat's pin pulses. No toolbox line.
- The eyes glow as soon as the beam is on the cat (hover) or on a click, as today. The step closes when the eyes were lit for at least 700 ms in all and then dark for 800 ms, or lit without a break for 3 s (today: only 1.5 s after the light leaves, so holding the torch on the cat never ended it).
- Check: probe from a fresh p1.explore: nook click without torch stays in the restaurant; taking the torch enters the nook; guess; torch in hand without the toolbox; hover lights the eyes; the step closes in both ways (move away; hold).

## 5. Done here: back to the square. Not done: say what is left (flow/p1.js `placeDone`, hub)
- Check that each place (restaurant with nook, street, room) returns to the square by itself when all its finds are done, and that the explore step ends by itself when all seven are done. Fix what does not.
- When a find closes and the place still has open finds: the task line shows the existing clue for the next open find of that place (the same text its tray "?" slot shows; if that text points somewhere else, the item's own `hint`), its pin pulses, and after 12 s idle Thor says the same line.
- On the square with finds left: the pins of places that still have open finds pulse; after 15 s idle Thor shows the tray clue of the next open find.
- Entering a place that has open finds: the same line and pulse right away (never an empty task line while something is left to do there).
- Report the exact text shown in each case so it can be read.

## 6. Gentle background music (new file in flow/, added to `build3.mjs`'s file list)
- No audio file: made in the browser with Web Audio. A soft pad: chords Dmaj7, Bm7, Gmaj7, A6, 8 s each, crossfaded over 2 s; three or four slightly detuned sine and triangle voices per chord through a lowpass near 900 Hz; sparse single bell notes from D major pentatonic (sine, fast attack, 2.5 s decay), one every 2 to 5 s at random; a feedback delay (0.45 s, feedback 0.35) for space. Master gain 0.07.
- Starts on the first click or key (autoplay rules). Never under `?muted` or `window.__muted`. Follows the game's existing sound button (off means off, and it is remembered the way that button already is).
- Drops to gain 0.025 while a voice clip plays, and is silent while a film or video plays and during the boom; fades (0.6 s) in every change. Suspends when the page is hidden.
- Check by machine: with sound allowed in a headless muted browser, an AnalyserNode (or an offline render of 30 s) shows signal, peak under 0.3, no NaN; silent under `?muted`; silent while a film plays; lower while a voice clip plays.

## 7. Scripts and the final check
- Update `tools/play3d.mjs` and the probes to the new restaurant, the one-pick rule and the automatic tools.
- Then on the final build: `round20-probe`, `card-probe`, `overlap-probe`, `cards-fit-probe`, `works-probe` (it needs a server on 5287), `kids-deadend-probe`, `shield-probe`, `thorwait-sweep`, `qa-fixes/data/probe.mjs`, `text-diff`, and the full play `QS='?muted&rec' node tools/play3d.mjs 1280 631 p3` (PART 3 DONE, no page errors). Serve with `AB_DIR=raw/engine-dist` so the new engine is the one loaded.
- Do not stage and do not deploy. Hand back: per item DONE / NOT DONE with the probe line, the files and lines changed, the checks you rewrote, the texts chosen in item 5, pictures in `qa-fixes/r21/`, and anything you were unsure about.

## 8. Adaptive video (added 13:00; Jonatan: "if we see student has not managed to answer well the questions we are showing him the video of the topic ... if made several wrong answers in the game, for example -60%")
Do this after item 1 (it needs the one-pick result of every question) and before item 7.
- Keep a score per part in the saved state: `st.score[part] = { ok, n }`, counted in `untilRight` (every option question: why cards, level questions, finding-card gaps, practice questions) and the lantern "what do we see" pick. The part is the current step's part (p1, p2, p3, p4). Guess cards and the sort and fill games do not count.
- At the start of each part's closing step, before the stamp (`p2.end`, `p3.end`, `p4.stamp`; the topic videos are `C.concepts.p2 / p3 / p4`, see `cvOffer` in flow/core.js): if the part has at least 4 counted questions, fewer than 60% of them were right, the part's video is on the server (`FILMOK`) and it was not watched yet (`st.flags.cvSeen[part]`), then the topic video is shown by the game itself.
- How: one small card first, so the film does not start out of nowhere: its text is the existing strings only, `C.concepts.btn + ': ' + C.concepts[part].title`, with one button (an existing label, the one the game uses to go on). The button plays the film with the same call the header button uses (`film({ mp4, skip, keep })`), marks `cvSeen`, and records `REC.ev('cvAuto', { part, ok, n })`. After the film the step goes on to the stamp as today.
- With 60% or more, or after the video was already watched, nothing changes: the header offer stays an offer.
- Part 1 has no topic video in `C.concepts`: do nothing there and say so in the hand-back.
- Add the KIND label for `cvAuto` on the data page only if a fitting existing string is there; otherwise leave the data page alone and report.
- Check: a probe sets `st.score.p2 = { ok: 1, n: 5 }` and jumps to `p2.end`: the card shows, the button starts the film (video element playing, muted run), the stamp follows. With `{ ok: 4, n: 5 }`: no card. With `cvSeen.p2`: no card. Same for p3 and p4 in one pass. And one real check that a wrong pick in p2 raises `st.score.p2.n` but not `.ok`.
- DECISION (Jonatan, 2026-12-09 13:10): part 1 stays without the adaptive video; the rule runs in parts 2 to 4 only.

## 9. Nothing on top of anything (added 13:20; Jonatan sent a screenshot of the lantern table: "too many overlapping here, check no other like this")
Picture: `docs/r21-overlap-jonatan.png` (p3.bench, after a lantern was saved). Four boxes sit on each other at the top of the screen: Thor's bubble with the line `P3.bench.place` ("נגרור את הפנס אל השולחן..."), the callout `.call3.down` with the SAME line (flow/p3.js line 42), the three kids' reading boxes (Solvi, Lars, Ingrid, line 36), and the green toast "נשמר ביומן המסע" over the callout. Thor's head also covers the reading boxes.
- One line, one place: when the callout `.call3` shows a line, Thor does not say the same line (and the other way round). Pick the callout at the table (it points at the place); Thor speaks only lines the callout does not show. Apply the same rule wherever Thor and the task line or a callout show the same text at once (check every step).
- The toast never covers another box: it waits until the callout or Thor's bubble is gone, or it is placed in free space. Use the existing `toastWait` route if it fits.
- Thor's bubble and Thor himself never cover the kids' reading boxes, the tray, the task line or a callout. If there is no room, Thor waits (his line goes to the task line).
- The overlap probe did not catch this, because it looks at fixed moments. Extend `qa-fixes/overlap-probe.mjs` (or a new `overlap-sweep.mjs`): in every step with a deed, take the step to each of its states (after the first click, while Thor speaks, right after a save when the toast shows, with a card open) and assert that no two visible boxes of this set intersect by more than 4 px: `.thor .bub`, `.thor` (the body), `.task3d`, `.hint3d`, `.call3`, `.toast`, `.pop`, `#tray`, `.readBox`, the kids' reading boxes, `.tbx`, `#backBtn`, `.hud`. At 1280x631, 1366x768 and 1920x1080. Run the lantern table state of the screenshot first (it must fail before the fix and pass after).
- Hand back: the list of every overlap the sweep found (step, size, which two boxes), what was fixed, and pictures of p3.bench in the screenshot's state before and after in `qa-fixes/r21/`.
Do item 9 after item 4 and before item 5 (it is a fault on the live preview).

## 10. A line said twice (added 13:30; Jonatan's screenshot `docs/r21-repeat-jonatan.png`: "this repeats twice")
- p3.end (flow/p3.js about lines 126-128): Thor says `P3.exit[1]` ("אבל תסתכלו למעלה: הפסגות מוארות בשמש!...") while the camera tilts up, then says the same line again with the button `P3.exitBtn` ("יוצאים להר"). Say it once: drop the first `thor(P3.exit[1], { pose: 'point' })`, keep Thor quiet during the tilt, and show the line once with the button after the camera looks up (the peaks are in view when he says "look up"). Its voice clip plays once.
- Find the others: in the item 9 sweep (and the full play), record every Thor line and every task-line text as it appears; flag the same text shown twice in a row in one step, or Thor and the task line or a callout showing the same text at the same moment. Fix each the same way (say it once, at the moment it fits) and list them in the hand-back.

## 11. The valley cut view: stuck (added 13:50; Jonatan: "here not clear", "game stuck there", screenshot of p4.valley with the sun low, the X on the ridge and the meter number "2.0 lx" on the square)
Not yours: the mountain names showed as broken characters. That was the engine (src/main3d.js was saved with broken Hebrew at night); fixed by me, engine rebuilt to raw/engine-dist-r21. Serve with AB_DIR=raw/engine-dist-r21 from now on.
The step (flow/p4.js `valley()` and beat `p4.valley`) has three waits a pupil can miss: put the meter on the square; drag the sun until its light reaches the square; then, with the sun LOW again, click it (a click without moving) to open the strength slider and raise it above 2. Only the hidden click-without-drag on a low sun ends the last wait. Make every wait obvious, without new text:
- Meter: covered by item 2 (the meter comes to hand by itself when the step asks for it).
- Drag the sun: the sun pulses, and after 5 s without a drag a ghost hand (the same hand the game already uses for drag hints, if there is one; else a soft arrow along the arc) shows the drag up along the arc, repeating every 6 s until the sun has been dragged. Thor's line stays on screen (`V.placed`) until the light reaches the square.
- Strength: when `V.tryBoost` is said, the sun glides back low by itself (along the arc, about 1.2 s), and the strength slider opens by itself at the sun, its handle pulsing. Raising it above 2 ends the wait as today. If the pupil drags the sun up again while the slider is open, nothing breaks: the wait still needs a low sun, and the sun glides back low once when she lets go.
- The meter number on the square (`sqBadge`, mine from last night) sits on top of the pin label "הכיכר" ("2.0 lx" printed over it). Put the number under the pin's star, never over its label; include `.sqlux` and the pin label in the item 9 overlap set.
- Check: a probe that plays p4.valley start to end with real mouse moves only (no state set from the page), and a picture at each wait in qa-fixes/r21/.

## Jonatan's own content decisions (2026-12-09, 14:00 to 14:20, while playing the preview)
These change Nitzan's document on Jonatan's word. Do not delete any string from flow/content/*.json: stop showing it in code, so the strings stay for Nitzan to see. Note each in the hand-back.

## 12. Mirrors on the mountain (p4.build, flow/p4.js about lines 341-365): no cloud, no snow, the motor made clear
Jonatan: "the clouds / the snow story is irrelevant; the use of the motor should be more clear".
- Remove the cloud event (`events.cloud`, `S.s.cloud`, `say('cloud')`) and the snow event (`events.snow`, `S.s.snow`, `snowOn`, `say('snow')`, the ledge's snow cleaning) from p4.build. Nothing waits on them any more.
- The motor: when the spot leaves the square (`lost`), the motor switch (`#motB`) appears and pulses, and the task line shows the end of the `lost` line as today. When the pupil presses it, the day runs by itself: the hour slider glides from the current hour to about 15:00 over about 6 s (`S.s.running`), the mirrors turn with the sun, the spot stays on the square, and Thor says `MT4.motor` ("המנוע מסובב את המראה לאט, יחד עם השמש. הכתם נשאר בכיכר.") during the run. The camera, or the existing inset, shows a mirror turning while it runs. When the run ends the step closes (`held`), with no further hour drag needed. Pressing the motor off during the run stops it and the spot runs away again, as today.
- Re-aiming by hand still works but no longer ends the step on its own; the line `MT4.hand` still points to the motor.
- Check: probe from p4.build: place a mirror, aim, move the hour until lost, press the motor: the hour runs, hits stay above 0 during the whole run, the step ends; no cloud and no snow at any time.

## 13. The end comparison (end.compare) is taken out of the flow
Jonatan, on the card "הרעיון הראשון שלנו / הרעיון שלנו השתנה / איזה גילוי הכי השפיע": "this is irrelevant too". The game goes from the step before end.compare straight to the step after it; the map, the jump menu, the data page step list and the recorder do not list it as a step to play. p0.idea (writing the first idea) stays as it is; say in the hand-back what in the game still points to the comparison (journal tab, texts), changing nothing else.

## 14. The end film: no "next journey" slide
Jonatan: "אנרגיה חשמלית is irrelevant". The last slide of the end slideshow (flow/content/end.json, tag "המסע הבא", h "אנרגיה חשמלית", "מאיפה מגיע החשמל של רָיּוּקָן?...") is not shown; the slideshow ends on the slide before it, and its timing still works.

## 15. Free walk after the last card (end.final)
Jonatan: "let player close last window and walk in the city freely" (screenshot: the card "סיימנו את המסע!" with the rating, "רוצים להמשיך לשחק?" and the two links).
- The final card gets the usual close X (after the rating was picked, or at once; pick at once).
- Closing it leaves the pupil in the lit square, free to walk and look around as in the square hub (same controls, the same walking), with no task line, no pins, no Thor, no tray prompts. The header (map, journal, video, sound, stars) stays.
- A way back to the card: the existing journey map button, or a click on the stars counter, reopens the final card; use an existing label only.
- Check: probe: end.final, close the card, walk (arrow keys or drag) and see the camera move, no page error, reopen the card.
- 2026-12-09 14:45 (Jonatan's yes): two Thor lines re-recorded with ElevenLabs Fin (D38z5RcWu1voky8WS1ja, eleven_v4, full niqqud): 86f6e278bca4 "פתרנו! הכיכר מוארת בשמש." (was said pitarnu; old clip in raw/voice/r21/old/) and 45c679ceb296 the new strength line. 153 characters. Gemini check: patarnu, no problems. In public/voice and on the preview.

## 2026-12-09 16:10: round 21 done and staged (not yet on the preview)
- Helper finished items 1-15; its probes pass (r21, round20, card, overlap, cards-fit, works, kids-deadend, shield, thorwait, data). Report summary: see chat; files changed: flow/core.js, p1-p4.js, end.js, cards.css, music.js (new), build3.mjs, tools/play3d.mjs and qa-fixes probes.
- Main chat found one overlap left: the tray tip ("כל מה שמוצאים עולה לכאן") sat on the corner of the generator card at 1366. Fixed in core.js trayHelp + settle: the tip waits while a card is open or a box is under it, and the task line steps aside for its 7 s. r21-probe section 3 has a new check; it passes.
- Staged: public/flow.js + flow.css copied to deploy-stage/rjukan/v3 (old ones in raw/night-backup/r21-stage-before). Engine unchanged (index-ciSGHhbU.js).
- Deviations to tell Jonatan: day ends 13:45 (south ridge shades the mirrors after ~14:10); "walk freely" = look around the lit square, not walking; music not heard by Claude (NOT VERIFIED by ear).
- Open for Jonatan: add "cvAuto: 'סרטון הסבר'" label on the data page? (helper did not touch the data page).
- 16:50 main-chat QA on the staged build: a full scripted play now passes to the end (parts 1-4, end quiz 10/10, no page errors). Two real faults found and fixed first:
  1. tray tip over the generator card (see above);
  2. p4.build stuck after the motor: Thor's "פתרנו!" line and its button were invisible because the fade of his previous line kept running. thor() in core.js now stops any running fade and shows him at full opacity. The helper's play had stopped at part 3, so it never reached this.
- Script fix: tools/play3d.mjs checks the part 4 video offer without clicking it (the bot clicks the reflection card, so the end film starts at once). Re-run after the fixes: r21-probe sections 3 and 5, overlap-sweep, round20-probe and thorwait-sweep all PASS.
- Staged in deploy-stage/rjukan/v3 (flow.js, flow.css). Waiting for Jonatan's yes before the preview is updated.
- 17:00 review page for Jonatan: https://claude.ai/artifact/7qiBbXM19t5jL8P4iEavvS (source qa-fixes/r21/review/)
- 17:20 Jonatan: opening video not loading on the preview. Cause: Chrome blocks a film with sound before the first click; the intro sat on a black frame with tiny native controls under the skip button. Fix: core.js filmPlay() shows one big play button (icon, aria-label 'צפו בסרטון'), used by film() and p1 introFilm(). Tested fresh load: button shows, one click plays with sound, skip works. Staged with round 21; not on the preview yet.
- 17:45 HOTFIX DEPLOYED to v3-fixes preview: the old live build + the big play button only (raw/hotfix-play/). Live flow.js sha1 61cc5fc4 verified; headless fresh load of ?rec: button shows, one click plays the intro with sound, no page errors. deploy-stage/rjukan/v3 put back to round 21 (+ play button) right after.
- 18:10 Jonatan: generator not in front (hidden behind a chair and table in the back corner). Moved in src/rooms.js to (0.55, 0, 0.25) in front of the main table, turned to the player; cable now runs on the floor to the right wall and up to the beam. Engine rebuilt: raw/engine-dist-r21b (index-Ozw4gv8_.js), staged in deploy-stage (old index.html in raw/night-backup/r21-gen-move). Clash check: nothing touches the generator or cable. Also verified: one pick on the generator why card works in round 21 (wrong pick locks all options, right one marked).
- 18:30 DEPLOYED to v3-fixes preview on Jonatan's words ("I want to see if it works", "generator and all previous 15/15"): round 21 + play button + generator in front. Live flow.js sha1 b4b5e9ad, engine index-Ozw4gv8_.js verified; live headless: opening plays after the play button, generator pin in front of the table, no page errors.
- 18:50 Jonatan: adaptive topic video must not be skippable. core.js cvAuto: film noSkip (no 'סגירה' button; it comes back only 20 s past the video's length if it never ends), cvSeen set only at the end. Header-button videos keep their close button. Tested p2 headless; deployed to v3-fixes (flow.js sha1 61f2806f).
- 19:15 Jonatan: "clean DB". All 18 recorded sessions (1 Dec to 9 Dec, test plays) saved to raw/plays-backup/plays-2026-12-09.json, then deleted from the store; op=all now returns [].
