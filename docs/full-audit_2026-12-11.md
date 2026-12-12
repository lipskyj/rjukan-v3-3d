# Rjukan: the whole game against the goal (2026-12-11)

Asked by Jonatan after playing playable 5 (port 5310): "LOOKS BETTER BUT I COULDT MOVE OUTSIDE THE SQUARE, ALSO INGRID DISAPPEARED IN A MOMENT --- ALSO I WAS GIVEN THE VIDEO AFTER FINDING THE 7 ELEMTNS IN THE WRONG TIME, I DIDNT FIND,,AND THE VIDEO POP UP -I WANT YOU TO TAKE A LOOK AT THE FULL GAME, WITH FRESH EYES ... CHECK ALL WE HAVE AGAINS THE /goal". Later the same hour: "WE ALSO WANTED THE INTERACTION WITH OTHER CHARACTHERS - IVE SEEN SOMETHING, AND THE INTEGRATION OF THE 2 WORLDS LOOKS QUITE WELL - ALMOST NOT FEELING THE DIFFERENCES, JUS TTHE BUILDINGS OF THE GPT WORLD ARE 2D WE MIGHT BUILD THIS FROM SCRATCH AS WE ALREADY TRIED IN THE PAST BUILDING BUILDINGS WITH CODE".

The goal: pupils understand the light ideas, can always tell what to do next, and we can see from real plays where it fails (docs/duzz-goal-note_2026-12-07.md). The vision: the square is the heart, its streets lead to an open valley and back, the map is always on screen, one place (docs/merge-PLAN.md loop 1). "An integrative experience, not pieces of experiments apart" (Jonatan, 10 Dec).

How it was checked: one helper replayed his three faults with hand-like input; one ran the existing bots through the whole game; one fresh reviewer (no knowledge of the build) went through every step; the main chat read the Wharton make-game method (C:\Dev\_ext\gamedev-skillset) against how we worked. Evidence: qa-fixes/full-audit_2026-12-11/ (faults/, play/, critic/). Nothing was fixed. All of it is bot and reviewer evidence; only Jonatan's own three faults come from a person.

## 1. His three faults

| Fault | Reproduced | What happens | Where in the code |
|---|---|---|---|
| Could not leave the square | Yes | Holding the right arrow or D, she slides along the road edge and stops in a pocket at about (16.5, 17) m, 2 m short of the exit line (x 18.4 m). No message. No other street leads out. Clicking the "אל העמק" mark on the round map does take her out. Nothing on screen says the east road is the way: the tag shows only when east is in view, and Thor talks about the cable car there. | flow/sw.js (SW_ZONE), the walk area in flow/walk.js |
| The video at the wrong time | Yes | With 0 of 7 lights found, one click on the grocery tag starts the bang film and part 2; one click on the three children starts part 3 and its Sun Festival film. In the walking square the parts start in any order, by one click, with no question. The bang film is the one the story places after the seven lights. | flow/walk.js: doorGo(..., hubPick('p2' / 'p3')); line 166 for the children |
| Ingrid disappeared | Partly | (a) When any part starts from the square (the row above), the walking square and her figure are taken away at once. (b) With old saved progress that holds all seven lights, the walking square shows for 0.35 s and is replaced by the "7 of 7" card; she does not come back until part 1's last steps end. (c) In 60 s of plain walking in the square she never vanished. (d) In the valley: NOT CHECKED, the probe could not read the valley's camera. | flow/walk.js walkHub (the 400 ms check) and walkOff |

A step link keeps saved progress (key rjukan-v2-r2-1), so a playtest link plays differently in his browser than in a bot's clean one. Whether his browser held old progress is not known.

## 2. The whole game against the goal (fresh reviewer)

- Understands, knows what next, plays show where it fails: **partly**. The experiments are well written (guess, act, measure, why, guess against result). "What next" breaks in the walking square. Recording of plays was not checked.
- The square as the heart, out to the valley and back, the map always on, one place: **partly**. Out and back works by a click on the tag; the valley has nothing to do in it; the round map was missing in the cellar, bench and mountain screens seen.
- One integrated experience: **partly, closer to no**. The free order in the square cuts the story the texts were written for, and the game has six different looks.

The five biggest, in order:
1. **Free order against a story written in one order** (p1.explore). One click starts another part and its film. The three children stand in the square with lit ice lanterns from the first second, though the story gives them ice only at the end of the cellar. Same content, better: walking stays free and the story opens the doors. The grocery already has its line "המכולת סגורה עדיין"; the children can answer with one line until the plumber has brought the ice.
2. **The road to the valley** (row 1 of the table above), and outside: no task line, no place to go, Thor still says "רמז: להיכנס למסעדה".
3. **The next target is named but not shown.** The task line says "לחצו על הניצוצות ונגלה · 0/7 → המסעדה"; after 2.5 s of walking the restaurant tag has left the screen; Thor's hint gives no direction. The only pointer is the round map (about 176 px, icons with no names). Better: the target's tag at the screen edge on its side, and marked on the round map.
4. **Two minutes of film before the first action**, in a look and with a host that never come back; two separate skips; no captions seen in the first film.
5. **Two maps and a part number that disagree with the free square.** The header says "חלק 1" wherever she walks; the journey map is a different drawing with stops 1 to 6 and no "you are here"; the cable-car message names what is left by part titles the pupil never saw on a door.

More, by size:
- Every "why" and practice question can be passed by retries with no cost. Only recorded first tries can show understanding.
- Six looks: cartoon film, photo-real night square, painted cellar, the bench scene, a cut-through diagram, a blocky model town.
- The pupil-like bots stalled at the first idea screen (never pressed "בואו נתחיל") and at the bent-pipe drawing card (Save stays grey; the card does not say to drag). Bot limits, but a pupil who only clicks could stall there too.
- The girl is never introduced; Thor says "we".
- Walking toward the valley triggers the cable-car lock message every time (the two are side by side).
- Step links for p1.stamp, p3.tetris and end.compare do not open their step.
- In p3.bench the same instruction shows in two boxes at once.
- Smeared houses at the valley's edge near the town.

What works: the knowing-the-answers bot played the whole game to the end in 565 s at 1366x768 with no page error (33 stars, 5 stamps, quiz 10 of 10); the square looks real; out and back by the tag takes about 5 s each way.

## 3. Other characters (Jonatan: "we also wanted the interaction with other characters")

From the code only, not played: the valley has villagers who keep hours (the plumber, the cable-car operator, the baker, the school children, a neighbour; rjukan-light src/open/people.js) and can be hovered and clicked (pick.js). In the square + world mode the valley's clock and missions are switched off, so they stand where the frozen hour puts them and their day never runs. In the square the only ones who answer are Thor and the three children (who start part 3). So today there is almost no talking to people. To bring: the valley people's own existing reactions in this mode, and a line from the square's people when their part is not open yet.

## 4. The valley's flat houses (Jonatan: "the buildings of the GPT world are 2D")

Two earlier code-built sets exist: the colour-block street kit (rjukan-light src/look/kit.js and streetbuild.html, 2 Dec) and the gabled wooden houses of "Rjukan: World of Light" (palette and shapes noted in docs/city-look_2026-12-10.md; he liked its homes on 10 Dec). The flat ones are the valley's town rows and the houses by the cable car (world.js front(), look/r7b.js photos).

## 5. Our way of working against the Wharton method

- **The bots do not play the human path.** Playables 1, 2 and 5 each passed 14 to 17 probe checks and failed in his hands within minutes. The probes use a clean browser, the known exit and test shortcuts. The method's law: a bot pass on input, orientation and recovery is provisional until a person plays. From now each playable gets a human-path probe (fresh and old progress, keys only, mouse only, no shortcuts) and the playtest page asks the method's ten human-gate questions.
- **Look work inside the rough-playable loop.** Rounds 3 to 5 matched the sun, the sky and the town's outer walls while the feel was not signed off. The method forbids that. His verdict on the join today ("looks quite well") lets the look rounds on it stop.
- **Reproduce before guessing.** The main chat's first guess for the video fault (old saved progress) was wrong; the replay found the real cause.
- **A reset must be a real reset.** Playtest links should start clean.
- **Two games are open and both wait for his play:** this one, and part 1 of the one game on World of Light (published 10 Dec, its playtest page empty).

## 6. One fix list, in order

A. Play blockers (the rough-playable loop; nothing else before these):
1. Leaving the square by walking: no pocket on the east road, the exit triggers from keys alone, and the "אל העמק" tag shows at the screen edge when it is out of view.
2. Starting a part: by Jonatan's answer (story order, or any order with a question first). Until he answers, no door may start a film on one click.
3. Entering with all seven lights already done: the square stays until she has walked a step, then the "7 of 7" card. Playtest links start clean.
4. Ingrid in the valley: a probe that can see the valley's camera, then fix what it finds.

B. Knowing what to do next: the target's tag at the screen edge and on the round map; Thor's hint with a direction; in the valley the task line stays and the hint points back; the cable-car message not on the way to the valley, and by door names.

C. One place: a reason to be in the valley inside part 1 (the existing moon and mountain-top looks); the round map indoors; one map with door names and "you are here"; the people (section 3).

D. Look, after A to C are signed off: the valley's houses built in 3D by code (section 4); one skip for the two opening films.

E. Teaching: the existing support question after a wrong first try on every "why"; a visible "drag" cue on the pipe drawing.

F. Small: the three step links; the double instruction in p3.bench.

Wording changes to pupil texts (the task line "לחצו על הניצוצות") are Nitzan's: listed for her, not changed.

## NOT VERIFIED
- A person's play beyond Jonatan's three faults. Sound, voices and all films. 1920x1080, a Chromebook, a trackpad.
- The reviewer played only the opening, the square and the road by hand; every step inside the restaurant, street, red house, cellar, bench and mountain was opened by link and judged from one screen and its texts.
- Ingrid vanishing in the valley, and the walk back into the square in the faults replay.
- The people's behaviour (read from the code).
- Whether real plays are recorded and readable.
- The learn page's "0 of 3 findings proven" tile in the bot's play (may be a bot artifact).

## 7. Decisions after the check (2026-12-11)

- **How parts start from the square.** Asked of Jonatan; his words: "YOU DECIDE - WE HAVE MADE A DEEP RESEARCH ON GTA, ON MINECRAFT - THE IDEA IS WE BRING THE GAMING TO THE GANE = WE ALSO HAVE LEARNT ABOUT THE MECHANISMS OF DATA BUILDING, DO YOU REMEMEBR?" (with the master build prompt pasted again). Claude's decision, by that research (game-design-references.md, GTA list F4 and F5; docs/systems-perspective_2026-12-10.md), for his play to judge: walking stays free; a part starts only when she stands at its door or person and enters; a part whose story moment has not come answers in the world and says what opens it (the grocery's "המכולת סגורה עדיין" until the seven lights, the children one line until the ice, the cable car as now); inside part 1 the three places stay in any order. This replaces "parts 1-3 in any order" for the three authored parts. Sent to round 6.
- **Bringing the gaming to this game.** The valley already has the systems (people who keep hours, the light and beam events, the meter, the day: rjukan-light src/open/people.js, light-core.js, lightevents.js, day.js), but the square + world mode switches its clock and missions off, so outside the square nothing answers her. Decision: no new systems are built in this game; the next round after the play faults switches the valley's existing ones back on in this mode (people who move and react, the meter read anywhere, light that answers), without the valley's own mission cards. The full systems game of the master prompt stays the World of Light line. Round 7, proposed as a card.
