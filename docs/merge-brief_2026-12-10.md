# Rjukan: v3 + walking, built once end to end (brief, 2026-12-10)

Jonatan, 2026-12-10: "merge cheap but also meaningfully, having all the elements we had in v3 + option to walk, decide where and what to do, discover - and must be a one time building, end to end, not 20 hours of fixing broken parts."

Status: APPROVED by Jonatan 2026-12-10 ("ok - lets build this - but keep the original v3 videos, and pedagogy"). Nothing is built yet.

## Hard rules for the build
- **v3's films and pedagogy stay as they are**: every film (opening, prologue, part films, topic videos, end film), every prediction, why card, support and challenge question, finding card, practice game and the end quiz, word for word and in the same loop. Only the order of parts 1-3 becomes free, and what lies between the experiments changes.
- Nitzan's document: no new content beyond the short lines listed under "For Nitzan". Hidden text stays in flow/content/*.json. text-diff (`node qa-fixes/text-diff.mjs`) may change only by those lines; list them.
- Quota only, no paid credits. Read the limits (`get_usage`) before starting and at each checkpoint; stop at 85% of any window and tell Jonatan the percent and reset time. Close the chat round past about 300k context, with notes.
- Browsers headless and muted, at most 3 at once. Route `**/api/plays**` to a fake 200 in every test play. No git commits. Back up every file before its first change into `raw/night-backup/merge-<date>/`. No deploy without Jonatan's yes (deploy from the Terminal panel, cwd C:\Dev\rjukan-light, see round-21 file).
- Hebrew encoding check before staging: `grep -c "׳³\|ג€" src/*.js flow/*.js` must be 0.

## Step 0: the square on paper (half an hour, before code)
A 2D plan of v3's square in metres from the engine's own coordinates (W3.square, the house positions in src/): where Ingrid can walk, where each door or person stands (restaurant, street, house, cellar, the kids, the cable-car station), the compass landmarks. One picture into docs/, no review stop.

## Premortem (three ways it fails, and the check for each)
1. The hand-over between walking and v3's camera flight into a place leaves the camera, the pins or the task line in a wrong state → the walking bot enters and leaves every door twice, and checks pins, task line and camera after each return.
2. A part started from a door depends on state an earlier part used to set (tools in hand, Thor's lines, stars) → the bot plays 3 random orders, including 3 → 2 → 1, to the end.
3. Walking collisions in the square trap Ingrid or let her walk into houses → the bot walks the square's edge and every door path; a stuck check (no move for 3 s while keys are held) fails the run.

## The decision in one line
Walking comes INTO v3. v3's experiments stay exactly as they are; only what lies between them changes.

## Why this way (measured 2026-12-10)
- v3's experiments talk to their 3D through about 33 engine calls (rooms, square, valley cut, close-ups). Moving them to the open village means rebuilding all of those: the costly road.
- The walking code of the open version (walk.js 219 lines, figure.js 55, places.js 194, path.js 73: about 540 lines) needs only the terrain functions H, normalAt and rayTerrain, and v3's src/world.js already exports the same three (both engines come from the same world.js). So walking moves with small changes.
- The fix tails of earlier rounds came from changing the inside of steps, from plays that stopped before the end, and from bugs Jonatan found by eye. Here the inside of every experiment stays untouched, and a bot that plays every order to the end is the gate.

## What the child gets
1. **Walk** in Rjukan's square and the streets around it, as Ingrid (the open version's walking, keys and drag).
2. **Decide where and what.** The doors and people around the square start the experiments of parts 1 to 3 in any order: the restaurant, the street and the house (part 1's seven lights), the cellar with the pipes (part 2), the kids with the lanterns (part 3). Entering a door hands over to v3's existing scene; leaving returns her to the square where she stood.
3. **Discover.** A focus key (hold Space) lights what can be measured or tried. Strong at first, fading later, never on by default. The lux reading appears where she measured. A compass with landmarks (church, mountain, river); no mini-map.
4. **A hidden order.** The cable car to the mountain (part 4, the mirrors) stays locked until parts 1 to 3 are done, and the lock says what opens it. The end as today.
5. **Thor as a friend** (already approved, built in the father chat): steps in on stuck, quick guessing and leaving early; asks before she leaves a place with work left.
6. **Everything v3 had stays:** the films, predictions, the lux meter, the why cards, the support and challenge questions, the finding cards, the journal, stars, the recorder, the data page, the end quiz.

## What is left out, to keep it cheap
No new look or new pictures. No people with daily routines, no clock. No "tools work everywhere" (each experiment keeps its own code). No radar or mini-map. No new scenes: the cellar and the lantern square are entered through a door, as places.

## Built once: the method
1. **Test first.** Before any code, extend tools/play3d.mjs into a walking bot: it walks to a door, plays that part to the end, comes back, and does all parts in a random order. It runs at 1366x768, 1366x650, 1174x845 and 1000x600 (real windows), muted and headless, and clicks a pin while Thor waits in every step (the dead-end check).
2. **One builder, one checker.** No parallel builders on the same files.
3. **One checkpoint inside the build, not a stop for Jonatan:** walking in the square plus one door (the restaurant) must pass the bot before the rest is built.
4. **Done means:** the bot passes 3 random orders to the end with no page error, text-diff shows only the approved new lines, the leave check and the locks work, frame rate is no worse than today's v3. Then one preview for Jonatan.

## For Nitzan (before the build)
- A free order changes how her document is put together, not its words. Lines that say "next" or point back to an earlier part need checking (a first look found few).
- New lines: the lock on the cable car, the compass names, the focus-key tip. Proposals for her.

## Cost (estimates, from the measured round costs)
- Walking moved into v3: 3-6M new tokens. The square as the start point, doors, free order and the lock: 4-8M. Focus key, compass, reading at the spot: 2-4M. The walking bot and the checks: 2-4M.
- Total about 11-22M new tokens, about 15-28% of one week of the plan. Money: $0 inside the plan limits.
- Risks: the square's collisions (where she can walk) and the hand-over between walking and v3's camera flights into a place. The checkpoint in step 3 is there to catch both early.
