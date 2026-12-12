# Round 22 · Thor ready for every situation (fix list, 2026-12-10)

Jonatan, 2026-12-10: "i need thor to be more active, if plankton is touched, tell kid to move... if he has the microscope offer to use it - if he doesn't have the microscope, we suggest to find, and use it... thor ready for every situation".

Rules for every item below:
- **Existing lines only.** Add no new string to `flow/content/*.json`. After `node build3.mjs`, `node qa-fixes/text-diff.mjs` must still print "added 138" with "changed 2" and "removed 64".
- **Tool-aware.** A needed tool not owned → say where it is. Owned but not in hand → offer it with `p1.toolHint` ("יש לנו כלים בארגז הכלים. נשלוף את {tool}?", `{tool}` = `TOOLS[k].label`), with one button that runs `swapTool(k)`, or the item's own "use" line followed by an automatic swap. Already in hand → say how to use it.
- **Hints repeat.** Replace the one-shot flags (`saidB`, `S.s.said`, `saidM` and similar) with "at most once per 20 s". A pupil who ignored a hint gets it again.
- **No talking over other things.** Never call `thor()` while `thorWait` is set, a `.pop` or `.full` card is open, or the camera is moving.
- Keep the code style of the file. Every change gets a short comment: `// round 22 (Jonatan 2026-12-10: thor ready for every situation): ...`.

## Fixes (part 1 = flow/p1.js, unless noted)
1. **Plankton, the jar tapped:**
   - Before the shake: chip and Thor `plankton.hint` / `plankton.closer`, as today.
   - After the shake, microscope not owned: Thor `plankton.microHint` ("ואיך זה נראה מקרוב? על השולחן יש מיקרוסקופ."), and the microscope pickup pin pulses.
   - After the shake, microscope owned but not in hand: Thor `plankton.microUse` ("נשלוף את המיקרוסקופ ונלחץ על הצנצנת."), then `swapTool('micro')`.
   - Microscope in hand and the pupil drags the jar instead of tapping it: chip `plankton.microUse`.
   - A tap on the jar in close-up does nothing today. It should repeat the matching line above.
   - In the close-up, 12 s with no shake: `plankton.microDo` / `plankton.hint` again (repeatable).
   - Inside the microscope view, 12 s idle: the item's hint again.
2. **Moon:**
   - After the guess, a tap on the moon without binoculars: `moon.binocHint` (not owned) or `moon.binocUse` + swap (owned).
   - Binoculars in hand but clicked off the moon: `moon.binocUse` again, and the moon pulses.
   - Make `saidB` repeatable (20 s).
3. **Sign found before the car:** the sign tap says the car's tray clue (`ui.tray.clue` + where), and the car pin pulses. `clueFor` must not say `ui.tray.found` ("now guess") for the sign while the car is not found.
4. **Cat:**
   - `needTool('torch')` gets `whereHint` `cat.hintTorch`.
   - Owned but not in hand: Thor `cat.hintDraw` ("יש לנו פנס בארגז הכלים.") + swap.
   - Torch in hand and no eye hit for 10 s: Thor `cat.hint` (or the existing torch-aim line), repeatable. Today the idle hint is cancelled once the torch is drawn.
5. **Part 2 pipes:** torch clicked off a pipe mouth → chip `pipes.X.draw` / `p2.measureHint` (whichever fits the state). `needTool('torch')` gets `p2.torchHint` as its whereHint everywhere.
6. **Part 4:** after the first mirror, 14 s idle → the current step's existing note (the same line the first idle hint uses for the current state), repeatable.
7. **Free meter readings** in a place with an open find: after the reading, the chip shows that place's `placeClue` text (no Thor bubble).

## Done when
- `node build3.mjs` runs, and `node --check public/flow.js` passes.
- text-diff is unchanged (no new strings).
- The probes pass: `node qa-fixes/r22-probe.mjs 8791` (with `node qa-fixes/serve.mjs 8791` running), and the full play `URL0=http://127.0.0.1:8791/ QS='?muted&rec' node tools/play3d.mjs 1366 768 end` reaches the end with 4 parts, no page errors and no STUCK line.
- Each fix is logged in one line, with file:line, at the bottom of this file.

## Log (2026-12-10, fixer)
Shared helpers (p1.js:35-45): `say22` (Thor speaks only if no waiting button, no `.pop`/`.full`, no camera flight; one key at most once per 20 s), `thorFree`, `due22`, `toolStep22` (in hand / owned: "use" line then swap 2.2 s later / not owned: where line); `needTool` now says its whereHint through `say22`. `chipTell(t, keep)` in core.js:383 lets a "use it" line stay in the task line while the tool is in hand (the stale-line guard would blank it). No string added: `P1.toolHint` was not needed, every item had its own use line.
1. Plankton, p1.js:428-451 (`jarAdvise`, `jarTick`, jar pointerdown, shake timer, `microTry`): before the shake hint/closer; after it microHint + micro pin pulses (not owned, and the close-up steps back out), microUse then swap (owned), chip microUse (in hand, also when she drags the jar); a tap in the close-up repeats the line (p1.js:426); idle 12 s repeats (p1.js:436), in the microscope view the chip says microDo and the left circle nudges (no Thor: a card is open). Close-up idle before the shake says hint, or microDo when the microscope is in hand.
2. Moon: tap without binoculars p1.js:409; binoculars in hand but off the moon p1.js:394-395 (chip binocUse kept, moon pulses); `saidB`/`saidO`/`saidM` now 20 s timestamps, p1.js:477-479 (the owned-binoculars case used to swap and then have Thor refuse his own stale line; now line first, swap after).
3. Sign before car: `clueFor` p1.js:68, `placeClue` pin p1.js:75, `signClick` p1.js:363 (chip + car pin pulse + Thor once per 20 s), `carClick` p1.js:358 clears the pulse.
4. Cat: p1.js:336-340 (`startHint`, repeating 1 s tick): torch in hand and no eye lit for 10 s says `cat.hintTorch` (key `cat.hint` does not exist and there is no torch-aim line for the cat, so the nearest existing cat line is used); out of hand 12 s: owned `cat.hintDraw` then swap, not owned `cat.hintTorch`.
5. Part 2: torch off a mouth p2.js:21 (chip: lit pipe `p2.measureHint`, else next pipe's `pipes.X.draw` if not drawn yet, else `p2.pipeHint`); `needTool('torch', P2.torchHint)` at p2.js:91, 92, 107.
6. Part 4: p4.js:349-352, idle 14 s repeating from the first idle (current step: doMirrors / timeAsk / lost-line / motor / hand), reset on a click, silent while the motor runs; the one-shot cancel on "lit" removed.
7. Free readings: `placeChip` p1.js:79 called at p1.js:273 (restaurant), :355 (street, not when the sign experiment is open), :393 (room, not the open moon reading); the chip shows `clueFor` of the next open find, no Thor.
