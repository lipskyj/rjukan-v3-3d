# Rjukan v3: what is missing for the next version (2026-12-08)

**Evidence:** 6 bot plays with `?rec` (2 careful, 2 explorer, 2 guesser, 8 min each, 1280x631), plus 1 scripted full playthrough (start to the end of part 3, 312 s, 86 tries). All local, all recorded with `?rec`. Raw data: `raw/persona/`, `raw/play/1280`.

**Read this first (limits):** the bots cannot read instructions or operate the experiment tools, so every persona stalled at `p1.explore` (the first big step). Anything after that comes only from the scripted playthrough, which is a competent player and not a child. None of this is pupil data. It shows where the game gives a player no way in, and where it lets a player through without learning. Real pupils are still needed to tell which of these actually hurt.

## What the plays show

### 1. Orientation: the first explore step does not say what to do (strongest signal)
- All 6 bots reached `p1.explore` in 4 to 69 seconds and then spent 361 to 428 seconds there with **0 results recorded** (no try, no result event).
- The task line says "מה מואר בעיירה? · 0/7" ("what is lit in the town?"). It gives a count but not an action: nothing says "click the sparkles", and the 7 hotspots are small stars on a dark scene (screenshot `raw/persona/careful-1/08-stuck-p1.explore.jpg`). One hotspot ("הירח") sits half-hidden under the top bar.
- The bulbs card (`explorer-1/10-stuck`) has a task line that says "click the cable" while a card covering the middle of the screen asks something else (a prediction). Two instructions at the same time.
- Idle hints fire after 25 to 40 s, but the bots stayed stuck for minutes, so the hint did not move them.

### 2. Measure step: the meter is already in hand, the task tells you to aim it
- At `p1.measure` the lux meter is already on screen showing "2.3", yet the line says "נכוון את מד האור אל הכיכר, ונלחץ כדי למדוד" ("aim the meter at the square and click to measure"). A hotspot card ("פסגות ההרים") opens on top of it (`careful-1/06-stuck-p1.measure.jpg`). Careful bots needed 69 s here, explorers 28 s, guessers 14 s.
- The lux step before it only worked for the bots once I taught them to drag the slider. A pupil who does not find the drag has no hint that it is a drag.

### 3. Rapid guessing passes every why-question
- In the scripted run, **all 41 wrong picks were followed by another pick within 1.5 s** (about 0.3 s apart). Wrong pick, hint text, next pick: the hint cannot be read in that time. 86 tries for 12 findings and 9 why-questions means about 3 clicks per answer, which is the 3 options clicked in order.
- Guesser bots clicked option buttons 3 times per second (rage clusters at 68 s on the prediction options "אהשלט…", "אהעיניים…", `changed=true`). The game accepts this and carries on.

### 4. The recorder misses the interesting part
- The persona runs recorded only `start, in, film, beat, idea`, although the guesser bots clicked prediction options (א/ב) over 1000 times. The recorder has a `guess` event, so either those clicks do not commit a guess, or they are not logged. NOT VERIFIED which; worth a look. Hotspot opens are not recorded at all, so a stuck pupil leaves almost no trace except time on the beat.
- No event for rapid repeated clicks, no `src=` tag to separate bot, Duzz and real plays.
- Only the first idea is validated by nothing: `idea` accepts any text.

### 5. Films cost the first minute
- 6 films in the scripted run, all skipped (2 to 12 s watched). Careful bots watched 17 to 25 s of the first film. We have no data on how long real pupils watch before skipping, but the intro/prologue are the first screens everyone sees.

### 6. Same mechanic repeated
- Step shapes in the scripted run: explore (49 tries across 12 findings), pipes (18), bench (13), plus practice. The loop is the same: open card, pick, hint, pick. Part 2 and 3 are about 45 s and 60 s of play each in the scripted run; the variety people asked for ("not as good as we can") is probably here, but a bot cannot judge fun.

## What to change in the next version (ordered)

1. **Make the first explore step self-explaining.** Task line: "לחצו על הניצוצות כדי לגלות מה מאיר" (proposal, Nitzan to confirm). Pulse the nearest unvisited hotspot after 20 s. Keep "0/7" but add the verb. Move "הירח" away from the top bar.
2. **One instruction on screen at a time.** When a hotspot card opens, hide or replace the task line (the cable/prediction conflict).
3. **Fix the measure line.** If the meter is already in hand, say "כוונו אל הכיכר ולחצו" only after the aim step; otherwise start with the meter in the toolbox. Close hotspot cards when the measure step begins.
4. **Pause after a wrong pick** (about 1.5 s with the options disabled and the hint visible), so the hint is read. This is the one change that makes the why-questions teach.
5. **Record what is missing:** `src=` tag, a rapid-click event (3 clicks in 1 s on one spot), the prediction choice, hotspot opens, and time from card open to first answer. Show a "learning" table on the data page (first-try correct per question).
6. **Validate the first idea** (at least some words and not "אני לא יודע").
7. **Shorten or fold the first minute:** one film instead of intro + prologue, or auto-continue.
8. **QA habit:** run the probes (`qa-fixes/card-probe.mjs`, `overlap-probe.mjs`) on every build and use 1280x630 as the main size.

## What I could not get
- Anything after `p1.explore` from the personas. To get it, the bots need to learn the tools (toolbox, map, journal). That is a day of bot work and still only a bot; real pupils with `?rec&src=pupil` would be better.
- Time on film, real reading time, sound use, voice answers.

## Status
The rebuilt finding card and layout fixes are done locally and in `deploy-stage` only after the next stage step; **not yet deployed to a preview**. `data/index.html` also needs staging for the new "ממצא" label.

## Done in round 20 (2026-12-08, same day)
- Explore task line now says what to press: "מה מואר בעיירה? לחצו על הניצוצות ונגלה · 0/7" (`p1.json` mission.chip, a proposal for Nitzan). After 20 s with nothing open, the nearest door with an open light pulses (repeats every 25 s).
- Pins never sit under the top bar (the moon did). Fixed in the pin placement, `core.js`.
- While the meter waits for its reading, a star no longer opens a card on top of it; the task line repeats the measure instruction.
- After a wrong pick the options rest for 1.5 s, so the hint can be read (`untilRight`, used by the why-questions, the finding card, the challenge/support questions and the practice questions).
- The first idea needs at least 3 letters, two different ones, and not "I don't know"; a one-word idea like "מראות" is accepted. A note shows why Save is locked.
- Recorder: `start` carries `src` (from `?src=`), new `rapid` event (3 clicks on one spot within 1 s, at most one per 4 s) and `hot` event (which pin was opened).
- Check: `qa-fixes/round20-probe.mjs` (13 checks, all pass).
- Not done: shorten the first films (a design decision), a learning table on the data page, the guess-event gap on hotspot prediction cards (not verified).

## A/B test and audit (2026-12-08, evening)

**What was compared.** A = the build on the `v3-fixes` preview. B = the new local build (round 20). Same bots, same sizes, 5 minutes each, two passes; plus B bots started at later steps; plus one scripted full play on each. Raw: `raw/ab/` (`node tools/ab-report.mjs` prints the table).

**What the A/B shows (bots, not pupils):**
- Measure step: careful bot 69 s in A, 34 s in B (same in both passes). Explorer 33 s in A, 21 s in B.
- Wrong pick followed by another pick inside 1.5 s (scripted play): 41 of 41 in A, 0 of 36 in B. The hint now stays up long enough to read.
- The explore line in B names the action, and no pin sits under the top bar.
- No bot finished one experiment in the first explore step in 5 minutes, in A or in B. They stop at steps that need a tool deed: "reconnect the generator", "drag the curtain over the window", "measure by the sign, switch the car lights off, measure again", "take the torch out of the toolbox". The bots cannot do these, so this is not proof for pupils, but each is a multi-step deed explained by one line of text.
- New risk in B: the first-idea gate. A bot that typed one letter stayed 274 s on the first card. The note shows, but there is no other way on. A weak writer could stop here.
- B explorer: 16 clicks on pins that sparkle but are switched off during an experiment.
- Later steps in B: the bots stop at the pipe drawing, at "measure on the path by the lantern" (88 pin opens, 27 rapid-click events) and at turning the mirror (287 arrow clicks, no hit). Blind clicking does not pass these three.

**The audit (helper `critic`, four lenses, frozen copy of B).** Scores: pedagogy 5, design 5, UX 6, story 4. 44 findings, 11 opportunities. Files: `docs/audit-2026-12-08/` (findings.json, opportunities.json, scores.json, play.md, story.md); all screenshots in `C:\Dev\_rjukan-frozen14\qa\audit-2026-12-08\`.

Its verdict: a solid, working build; the weakest part is the one that matters most, the mirror and the moment the square gets its sun. A pupil can finish by elimination and never own the solution.

**Fixed right away:** the dead end in part 3. Clicking a child while Thor's first line still waited stranded the step for good (only a reload helped). Confirmed in the code (`flow/p3.js`, the child click hid Thor and his button). Now the click answers the line. Check: `qa-fixes/kids-deadend-probe.mjs` (passes). This bug is also in the `v3-fixes` preview and most likely in the live `v3`. Not yet checked: the same pattern in other steps where pins are live while Thor waits.

**The ten most damaging findings (audit):**
1. Dead end in part 3 (fixed, see above).
2. The mirror idea is handed to her by Thor and a card before she thinks of anything.
3. Aiming the mirror is 17 seconds of arrow buttons with no prediction; part 1 gets 165 s. The hardest idea gets the least play.
4. The square is never lit in the world. The ending stands in blue shade under the title "the lit town".
5. Every question falls to three clicks, and the star is still given. (The 1.5 s rest slows this, it does not stop it.)
6. The candle finding says "more light near than far", which she never measured. (From the audit; I did not re-check the text.)
7. 101 seconds of film before the first deed.
8. The "why" card covers the result within 150 ms, so the evidence is on screen for a moment only.
9. Six unrelated art styles; the forest backdrop reads as TV static.
10. Pins that sparkle while switched off (also seen by the bots); two cards cut off (history card at 1280x631, final card at 1366x768).

**New opportunities: NOT TO BE USED (Jonatan, 2026-12-08: "I don't want to use the best new opportunities, this will change the document I got from Nitzan").** Kept here only as a record of what the audit proposed. The same holds for the audit findings that need new content (the mirror idea, the mirror task, lighting the square, fewer films): they are not on the fix list.

The list as the audit gave it:
1. **A periscope in the cellar.** After the bent pipe stops the light, she uses the pocket mirror to get it round the bend. The mirror becomes her own idea two parts before the mountain. (medium)
2. **A snow model of the valley** on the festival table: two snow mountains, a toy house, a candle as the sun. (medium)
3. **A ray lens:** a tool that draws the paths of light in any scene, from the source to the thing to her eye. (large)
4. **Drag the year:** she drags a calendar wheel and watches the shadow climb the church wall; she finds the sunless dates herself. (medium)
5. **Children who believe the wrong thing:** she convinces each one by choosing which of her findings to show. Replaces the practice questions. (medium)
6. **Light the festival herself:** on the lit square she lays out the lantern path with the three covers. An ending she made, before the test. (large)
7. **The meter works everywhere**, with a long light scale in the journal (moon 0.3, classroom 500, sunny day 100,000). (medium)
8. **The surprise list:** "we predicted 14 times, five times the world surprised us". A wrong prediction becomes the proud part. (small)
9. **A class picture for the teacher** from the play record: first-try wrong answers, dead clicks, split predictions. (large)
10. **A meter that can be heard:** ticks faster as light rises. Sound was not judged, check what exists first. (small)
11. **Her mirror against the real one:** real photos and numbers of the Rjukan mirrors. (small)

**From the bots, two more:**
- A way through the first-idea card for a child who cannot write: three starter chips, or the microphone shown next to the box.
- Each tool deed (generator, curtain, car lights, torch) shown once by Thor's hand instead of told in one line.

**Not verified:** sound and narration (all runs muted); a real child, a real lesson, a real Chromebook on a school network; hover states; the eight audit lenses not sent (functional, audio, lines, accessibility and performance, accuracy, assets, teacher, data).

**Status:** the new build (round 20 plus the dead-end fix) is staged locally in `deploy-stage`; nothing is deployed.

## Improve what we have (Jonatan, 2026-12-08: "but we do can improve what we have")

The rule for the next round: Nitzan's document stays as it is (steps, questions, texts, story). Everything that makes the existing content look, read and work better is wanted. The 44 audit findings sorted by that rule (numbers are the ids in `docs/audit-2026-12-08/findings.json`):

**In the fix round running now (small):** 1 dead end in part 3 (done), 6 candle finding sentence (my own sentence, not Nitzan's), 8 hold the world before the "why" card, 11 switched-off pins that sparkle, 12 two cards cut off; plus a first-idea card that can no longer block a child for good.

**Improve what we have, no content change (next round):**
- How it works: 18 chips, pin labels and toasts hidden while a card or film is open; 19 one place that says what to do now (old Thor lines clear when the step changes); 26 the object itself is clickable, not only its pin; 33 the hint boxes show what they are; 34 the meter number sits on the square in the valley cut; 37 the card at the end comparison does not cover the town; 31 the fly-in to a building no longer jolts; 42 one back button in the jar close-up; 44 "כ־1 שעות" becomes "כשעה"; 36 the interface grows on a 1920 screen.
- How it looks: 13 the forest backdrop (reads as TV static); 16 Thor gets one fixed home with a ground and a shadow; 17 the lantern test shows light on the path and a shadow behind the stone cover; 24 the mirror is a real heliostat and the beam is soft light; 4 after the aim succeeds the square is seen in sunlight, and the ending stands on the lit square; 9 the valley cut and the mirror mountain in the same look as the square; 30 the cat nook; 32 restaurant and street props; 43 the girl's room wall and the jar; 35 the seven-of-seven moment shown on the square, not on a black frame.
- Under the hood: 39 record clicks that hit nothing and tries per question; 40 first load (24 MB before the world is ready); 41 fonts shipped with the game, smallest text 15 px.

**Changes Nitzan's document, so not without her (out of the round):** 2 the mirror idea is handed to her; 3 the mirror task itself; 5 questions that fall to elimination (beyond the rest already added); 7 the films before the first deed; 10 how the lantern terms are given; 14 the game-show frame; 15 a new Thor question after a wrong prediction; 20 the moon claim; 21 the motor button; 22 long explaining cards; 23 people in the town; 25 the same loop for seven objects; 27 parts that end on cards; 28 a new case to solve; 29 what a failed test changes; 38 the pipe burst. These are worth showing to Nitzan as questions, not as changes.

**Status 2026-12-09 02:20:** the night round is closed. Done: the "in the round" learning and how-it-works items, three look rounds, the data page learning view, a guard so a half-filled finding card cannot be lost. Staged locally in `deploy-stage/rjukan/v3/`, not deployed. Full table, not done items and the questions for Nitzan: `docs/qa-report_night_2026-12-09.md`; log: `docs/night-round_2026-12-09.md`.
