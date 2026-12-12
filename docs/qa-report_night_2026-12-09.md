# Rjukan v3: QA report for the night round (2026-12-08 22:10 to 2026-12-09 02:59)

**Goal of this version:** the game Nitzan wrote, unchanged in its steps, questions and texts, with the gaps the audit found closed. A version for Jonatan to look at; staged locally in `deploy-stage/rjukan/v3/`, **not deployed**.

**Not verified, said up front:** sound; a real child; a real Chromebook (every frame and start-up number is from a headless browser on this PC); the data page against the real server; the `?atlas=splat` mode; how hover and pressed button states look.

## QA table

| # | Check | Method | Result |
|---|---|---|---|
| 1 | Nitzan's texts are unchanged | `node qa-fixes/text-diff.mjs`, staged build against the `v3-fixes` preview build (`qa-fixes/final/textdiff.log`) | **PASS**: the only differences are my own finding cards (`journal.cards.*`), the first-idea note (`p0.idea.need`) and the explore line (`p1.mission.chip`), all three already in the preview Jonatan saw or listed below as proposals for Nitzan |
| 2 | No step strands the player | `kids-deadend-probe`; `thorwait-sweep` (clicks a pin while Thor waits, every step with live pins, `qa-fixes/final/sweep.log`); `shield-probe` | **FIXED**: the sweep passed, but the scripted play showed that a click on another pin or on Back while a finding card was half filled closed the card and lost the finding. Now the scene waits until the card is saved (see below) |
| 3 | Every step loads | Jump to each step at 1280x631 (`qa-fixes/final/sweep.log`) | **PASS**: 36 steps, world ready, right step, no page error (the list has 36 steps; p3.tetris is out of the flow) |
| 4 | Parts 1 to 3 can be played through | `tools/play3d.mjs 1280 631 p3` on the staged build | **FIXED**: stuck 3 of 3 runs on the first staged build (the bot left the bulbs card half filled). After the fix: PART 1 DONE 223 s, PART 2 DONE 298 s, PART 3 DONE 380 s, no page errors (`qa-fixes/final/play-shield.log`) |
| 5 | Nothing is cut off or covered | `cards-fit-probe`, `overlap-probe` (69), `card-probe` (137) at 1280x631, 1366x768, 1920x1080 | **PASS** on the staged build after the last fix (`qa-fixes/final/*-shield.log`) |
| 6 | Earlier fixes still hold | `round20-probe` (22), rerun after the last fix | **PASS** |
| 7 | Each fix of the night does what it says | `works-probe`, `p4-aim-probe`, `kids-deadend-probe`, `qa-fixes/data/probe.mjs` (27) | **PASS** (works, kids-deadend and shield rerun after the last fix); not done items listed below |
| 8 | Look changes are better, not only different | Before and after pairs in `qa-fixes/look/` (`L1-pair.jpg` to `L9r-pair.jpg`), looked at once; pictures inside the real steps in `qa-fixes/final/`; frame rate and start-up against the old engine | **PASS**: pairs read better in every scene kept; 14 pictures inside the real steps looked at (`qa-fixes/final/sheet.jpg`); 60 frames a second at p1.explore and end.final; start-up 10.2 s cold (old engine 11.9 s). Headless only |
| 9 | Bare code shapes | `scan-shapes.py` (`qa-fixes/final/shapes.log`) | **LISTED**: 149 shapes, 48 bare, 88 textured. The bare ones are mostly the cellar pipes and brackets, the festival and square props, the candle and Vemork. None replaced tonight except the cat nook (five Library props) |
| 10 | The staged build is the tested build | `cmp` of the built files against `deploy-stage/rjukan/v3/` | **PASS**: identical, checked again after the last fix. Nothing deployed |
| 11 | Fresh testers | Skipped: the audit ran a fresh-child pass on this flow on 2026-12-08 and the night changed no step | Stated |
| 12 | Sound, a real child, a real Chromebook | Cannot be checked at night | **NOT VERIFIED** |

## What changed tonight

**Learning (inside Nitzan's steps, no text of hers changed)**
- Part 1 "what did we see", "why" and finding cards show an evidence strip: her two meter readings, her prediction, and whether it matched. The cards open at the side so the scene stays in view.
- After a wrong pick the readings pulse and the card rests 1.5 s, so guessing fast no longer works. The same rest is in the sort and fill games.
- The prediction is shown again in the 1.8 s after a measurement, before the card opens.
- At the lantern table the "what do we see" pick must fit the lantern on the table (before, any pick passed).
- The "because" box at the end comparison needs a real sentence (before, one character passed); it relaxes after 20 s.
- Seven absurd wrong options on my own finding cards became believable wrong ideas; the candle card's second gap was rebuilt.
- The data page has a learning tab: per question, right on first try, average tries, the most picked wrong option; per step, entered, finished, time, where plays ended.

**How it works**
- While a finding card is open the scene waits: pins, tools and Back cannot be clicked until the card is saved (found by the final QA pass at 01:50; probe `qa-fixes/shield-probe.mjs`). The "why" card before it can still be closed by a click on another pin; not changed tonight, see known issues.
- The dead end at the lantern kids is fixed (a click on a child while Thor's first line waits now answers the line).
- Nothing talks over an open card; a click near a pin counts; pins that are not part of a step are hidden; hint boxes act like buttons; one back button in the jar close-up; the meter number sits on the square in the valley; the end comparison card is narrow.
- Clicks on nothing are recorded, and every try carries the question and the picked option.

**Look**
- Warm sun pool, shadows and contact shadows at the ending; the forest "static" on the slopes is gone; the heliostat shows the sky and soft beams; the doubled light at the mirror is removed; lantern pools and the stone's shadow; warm lit snow; contact shadows under kids, car and townsfolk; rooms open without the long freeze; the cat nook is dressed and the cat shows two eyes under the torch.

## Not done
- A look at the lit square after the aim succeeds (part 4 build): needs an engine helper, not a small change.
- Evidence strip in parts 2 and 3 (no readings are stored there).
- Fonts shipped with the game, first-load size, interface scaling on 1920.
- Every audit item that would change Nitzan's document.

## Known issues
- A click on another pin while a part 1 "why" card is open closes it, and the experiment has to be done again. This is older than tonight; the finding card got a guard, the "why" card did not (it needs a careful look at the support step that can come before it).
- On the data page the finding-card questions show as ids ("card:bulbs:0") and not as readable text.
- The opaque lantern on the table reads as a wooden bucket more than as stone (`qa-fixes/final/bench-stone.jpg`).
- The rooms warm up in the background: one frame gap of about 450 ms roughly 3 s after start (during the opening film) and about ten frames of 100 ms. A pupil who enters a room before it is warmed sees about 1.7 s of black fade. Entering the lantern table keeps a 500 ms gap under black.
- The data page sample has no finished plays and no "click on nothing" events, so those columns were only tested with made-up rows.

## What Jonatan should look at himself
1. Part 1, the candle: measure, then the "why" card with the evidence strip at the side. Does the strip help or crowd?
2. The lantern table (part 3): a wrong "what do we see" pick now sends her back to look.
3. Part 4 build: the mirror, the beams and the warm patch on the square.
4. The ending on the square, and the cat nook with the torch.
5. The data page, tab "למידה".

## Questions for Nitzan (nothing was changed)
- The end comparison accepts any finding card and has no mirror card.
- p4.real praises any answer.
- The p4.path and p3.fill sentences give the answer away.
- Practice questions that repeat the card just shown (p3.practice 2, p1.practice 1, p2.practice 1); the hint of p4.practice 2 is the answer.
- Hints that give the answer (p2.pipes crack "why", p1 bulbs "why").
- Wrong options no pupil would believe (the moon "made of fire", the cat "so it is quiet").
- p4.sustain lists "air pollution" under "what it saves".
- end.quiz 7 is a table read.
- Runs of Next: 9 presses between part 2's practice and the first deed at the lantern table.
- My own texts, still proposals: the finding cards, the first-idea note, the explore line.
