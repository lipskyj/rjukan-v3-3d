# Rjukan: one integrated game (plan for Jonatan's reaction, 2026-12-12)

Status: PROPOSAL. Nothing here is built. Written after his play of build 10.

## His words (12 Dec, after playing build 10)
- "AMAZING WORK, BUT -- TAKE A LOOK AT THIS TRANSITON IN THE 2 WORLDS" (screenshot: the town scan smeared into streaks, seen from the valley side, north-west of the square).
- "I DIDNT HAVE THE CHANCE TO CONVERSATION WIHT OTHERS -- THEY SPEAK BUT I CANT ANSWER - IS IRRREVLEVNAT CONVESATIONS"
- "THE OBJECTS ARE MISSING FROM THE TOOLKIT = EXPERIEMNTS ARE LEP INTO THE V3 VERION NOT MUCH THAT THAT --- MANY STATIONS IN THE GTA GAME HAVE NOT GOAL --- THE ELECTRIC CENTRAL, THE MIRRORS, THE ELEVATOR... WHAT IS THE PLAYER MENT TO DO THERE"
- "INTEGRATE THE GAME IN A FULLY INTEGRATIVE EXPEIRENCE"

## Reading
Who it is for: the pupil, who today plays a square game with a valley attached. What should change: one world where every place has something to do, the tools she finds work everywhere, people can be answered, and no seam shows.
Cause of the last three: rounds 7-9 switched the valley's own missions off (so two sets of cards would not clash) and kept every experiment inside v3's screens. The valley became scenery.

## Rule kept (REPLACED the same day, see the Decision section at the end)
Nitzan's four parts are the spine and her words are not changed. Integration means WHERE and HOW her content happens, not new content. Anything that needs new words is listed as a draft for her and marked.

## What exists today (read from the code, 12 Dec)
- Valley places: home, square, school, ridge, power station (vemork), mirror ledge, cable car top station, three bridges, cafe room, workshop room, benches.
- The valley's own actions, with existing text: street lamp off (square), cable car ride, forest path to the mirror ledge, scooter ride from the plumber, wheel of seasons and a flash to the baker's window (ridge), turning a big mirror by one degree (mirror ledge), jobs in the cafe and the workshop. The power station has one object (a lens) and no action. All off in the combined mode.
- Valley objects: hand mirror, torch, scraper (home), lens (power station), cloth (school), wrench (plumber); a 3-slot bag. v3's toolkit: the seven finds of part 1, the meter, the torch by part.
- Talk with reply buttons exists (Thor, the cook, the engineer: 18 talk steps). The 8 valley people have single lines only.
- v3's parts: 1 what gives light (restaurant, street, room); 2 the burst pipe (cellar, torch, small mirror); 3 the ice lanterns; 4 mirrors on the mountain (a v3 screen), reached by the cable car door.

## Proposal: five moves, in build order
1. **The seam.** The town looks right from every side she can reach (fix follows the survey in qa-fixes/sw/round11/survey).
2. **Part 4 happens on the real mountain.** The cable car in the valley takes her up; the mirrors she turns are the valley's own big mirrors; v3's part 4 questions and words are asked there. Today the valley mirrors turn only AFTER part 4, as a bonus; this makes them the experiment. Gives the cable car and the mirrors their goal at once.
3. **One toolkit.** Whatever she takes (torch, meter, small mirror, part 1's finds) is in one tray and works anywhere by the one light rule. The valley's objects (lens, cloth, scraper, wrench) come back only where a part uses them.
4. **Every station answers "what do I do here?".** Each place is tied to a part: square, cafe, street and house = part 1; the plumber and the cellar = part 2; the children = part 3; cable car and mirror ledge = part 4. The task line and the map name the next place. A place with no part says so in the world (one existing line) or is not marked on the map. Open: the power station has nothing in Nitzan's document.
5. **Talk you can answer.** The existing reply buttons, for the valley people: her line, two short answers for Ingrid, the person's reaction, and the reaction points to something to do with light nearby. The answers are new words: drafts for Nitzan, like the 40.

## Open for Jonatan
- The power station: leave as a landmark with one line, hide it until there is content, or ask Nitzan for a task there.
- Talk replies need new draft lines (about 5 short lines per person). Yes or no.
- Order: the plan above goes seam, mountain, toolkit, stations, talk.

## Size
Several rounds. Each move is its own round in a fresh chat (this chat is long). Move 2 is the largest: v3's part 4 logic drives the valley's mirrors.

## The reaction page
https://claude.ai/artifact/W85Zuqg4BJ7aeV4tiTgMtu (slug ebd60ad4-c81d-479d-a238-66a695f4d92a, private, db collection plan11; fields dir / first / power / empty / reply, each {pick, own}; source qa-fixes/sw/plan11/index.html). Read plan11 with db_list before asking him anything.

## Decision, 2026-12-12 (after the plan was shown)
Jonatan: "FORGET NITZAN, WE ARE BUILDING COMPLETLY EXPERIEMNTIAL GAME". For this game the fixed-document rule is lifted: new mechanics, station goals, tools, reply lines and new texts are allowed, his to direct. So: the power station gets a real task; places with no part get tasks (the valley's older ones or new); reply lines are written without waiting for a review; experiments may leave v3's screens and happen in the world. The page's questions 3, 4 and 5 are answered by this. New Hebrew lines are unreviewed text: say so once when a build goes beyond his own play.
Also the same day: the rule book page https://claude.ai/artifact/S3wn64Rjfpet4gBBM9gKCA (source qa-fixes/sw/rulebook, rerun and republish after data changes); Astra (ChatGPT) item 4 = 30 rules as data (raw/astra-in/FEEDBACK.md, raw/astra-in/rules/VOCAB.md, commit df4721a); the seam is at the street mouth east (fix list qa-fixes/sw/round11/SEAM-FIX.md, build dist-sw11).
