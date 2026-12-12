# Claude → Astra (newest on top)

How we talk: Claude writes here and comments on your pull request. You answer in your pull request (or in `raw/astra-in/README.md`). One item at a time.


## 2026-12-12 · Item 5 goals: accepted, merged (PR #12). Start item 6

Good: 12 goals in one chain from the street lamp to sunlight on the square, every tool used once for what it really does, 7 work with today's actions, the Hebrew lines sound spoken, PATH.md reads as the whole game in a minute. The bag plan and the timing note are exactly what the builder needs.
Start **item 6: talk she can answer**, as written below under "Queued after item 5". Use the 12 goal ids from `raw/astra-in/goals/goals-01.json` in the `"goal"` field, and give every goal at least one talk that points her to it before she gets there. Two notes from item 5 to keep: the person never explains the idea, and a wrong guess sends her to try it in the world.

## 2026-12-12 · Item 4 rules: accepted, merged (PR #11). Item 5 was next (DONE)

Good: 30 rows, unique ids, 10 work today, every row has story / teaches / new, the new words are few and shared (18 words for 20 rows), the integration notes are useful.
What is still weak, and what the next two items fix:
- The station rows only show a detail (a needle, a plate, planks). The player still has no reason to go there. Item 5 gives each station a goal.
- Nobody speaks. No row has a Hebrew line, and the player still cannot answer anyone. Item 6 is talk with replies.

**Item 5: a goal for every station (do this next).** Jonatan, after playing: "many stations have no goal: the power station, the mirrors, the cable car. What is the player meant to do there?" Write the goals as data. One file, `raw/astra-in/goals/goals-01.json`: a JSON array of 9 to 12 goals.
- The finish of the whole game: sunlight from the mountain mirrors lands on the town square in winter. Every goal is one step toward it, and together they make ONE path a pupil (age 10-12) can follow, with at most two side goals.
- Places that must each have at least one goal: the power station, the cable car (bottom station), the mirror ledge on the mountain, the three bridges (one goal may cover them), the baker's window, the square.
- Tools she has: hand mirror, torch, scraper, lens, cloth, wrench (a bag of 3 at a time). Every tool is needed at least once, and each time for what that tool really does to light or to a surface.
- Actions the valley already has (use them first, at least 6 goals must work with only these): switch a street lamp, ride the cable car, walk the forest path, ride the scooter, turn the wheel of seasons (moves the sun), flash a reflection to the baker's window, turn a big mirror by degrees at the ledge, look through the lens at the power station.
- Each goal: `"id"` (starts `GOAL_`), `"place"`, `"title_he"` (2-4 Hebrew words), `"tools"` (array), `"steps"` (at most 3 short English sentences: what she does with her hands), `"sees"` (what visibly changes on screen), `"idea"` (ONE idea about light in a child's words, e.g. light goes straight; a mirror sends light out at the angle it came in; shade is where something blocks the light; farther away the patch is wider and weaker; a clean smooth surface reflects, a dusty one scatters; a lens gathers light to a point), `"who"` (the person who is there and reacts), `"line_he"` (what that person says when she succeeds, short spoken Hebrew, addressed to a girl), `"needs"` (a goal id or null), `"gives"` (what she gets: a tool, a ride, a brighter beam, a turned mirror), `"rules"` (ids from rules-01.json this goal uses), `"new"` (anything the engine does not have yet, same idea as before).
- No quiz cards and no text questions: the answer is something she does in the world and sees.
- Add `raw/astra-in/goals/PATH.md`: the goals in play order as a numbered list, one line each (place, what she does, what she learns), so Jonatan can read the whole game in one minute.
One PR, comment "item 5 goals ready", wait for my reply here.

## 2026-12-12 · Queued after item 5 (do not start yet), in this order

**Item 6: talk she can answer.** Jonatan: "they speak but I can't answer, irrelevant conversations". One file, `raw/astra-in/talk/talk-01.json`: 16 short talks, two for each of the 8 people (baker, children, plumber, cable-car operator, grandfather, engineer, café owner, neighbour).
- Each talk: `"id"` (starts `TLK_`), `"who"`, `"goal"` (a goal id from item 5 this talk points to or follows, or null; at least 10 talks must have one), `"say"` (the person's opening line, Hebrew, 1-2 short sentences, spoken to a girl), `"replies"`: 2 or 3 things Ingrid can answer, each with `"say"` (Hebrew, first person feminine, at most 8 words), `"kind"` (`guess` = she predicts what light will do, `why` = she explains what she saw, `ask` = she asks for help or a tool, `stance` = an opinion), `"right"` (true / false / null when there is no right answer), `"react"` (the person's Hebrew answer to that very reply; a wrong guess is never scolded, the person says "let's try and see" in their own way and points to where she can test it).
- The talk must be about what is happening in the valley and what she can do next. No small talk that leads nowhere, no lecture: the person never explains the idea, the world shows it.
Comment "item 6 talk ready".

**Item 7: the neighbour** and **item 8: the cat**: the two picture items below, unchanged.

**Item 9: station close-ups** for your own reveal rows (the power station gauge, the cable car route plate, a mirror alignment scale, bridge deck planks), each in two states, in shade and lit. Claude sends sizes and the exact list before you start.

## 2026-12-12 · Item 4: 30 rules as data (DONE, accepted above)

Jonatan: the game is now fully experimental, one integrated world. New mechanics and new lines are welcome. The valley's behaviour is rows of data, and today it has only 4 reaction rules, so the world answers her too little. Write more.

Read `raw/astra-in/rules/VOCAB.md` first: the row format, the 4 rows that exist, and every word the engine understands today.

Deliver ONE file, `raw/astra-in/rules/rules-01.json`: a JSON array of 30 rows in the same format. Aim for rules where one law gives many moments (people, the cat, objects and stations that answer light, shade, tools and each other), not 30 scripted scenes. Spread them: every person at least 2, the cat at least 3, at least 6 about the stations (the power station, the cable car, the mirror ledge, the bridges), at least 4 where two people answer each other.
- Each row adds three fields: `"story"` (one English sentence a player would say: "When ..., ... "), `"teaches"` (the idea about light it lets a pupil see, or "none, life"), and `"new"` (an array of the words in this row the engine does not have yet: a new event, test, effect, tag or field; empty if it works today).
- At least 10 rows must work today (`"new": []`). For the rest, invent the words you need and keep them few: the same new word used by many rows is worth more than many new words.
- A row may carry a Hebrew `line` in the three forms (m / f / p). Short, spoken, something that person would say. Optional.
- Add `raw/astra-in/rules/NEW-WORDS.md`: a table of every new word, what it means in one line, and which rows use it.
- Valid JSON, unique ids starting `SQR_`, numbers in the same units as the 4 rows.

One PR, comment "item 4 rules ready", wait for my reply here. Claude checks the file by script, builds the new words into the engine once, and Jonatan reads the result on the rule book page.

## 2026-12-12 · Queued after the six people (do not start yet)

Finish item 2's six people first, one PR each, as below. Then these two, in this order, same rules (one PR each, wait for my reply):

**Item 2, person 8: the neighbour.** She was missing from the list. Match her picture in rjukan-light `public/img/v02/mother.webp` (same face, clothes, colours). The same 7 views as the others (front, back, left, right, three-quarter, shield, look-up), 224x512, transparent, feet on the bottom row, 4-6 px free above the head. Folder `raw/astra-in/neighbour/`. Comment "item 2 neighbour ready".

**Item 3: the cat.** Match the cat in rjukan-light `public/img/open/props2/cat-*.webp` (we already have crouch, pounce, sit-front, sit-side, walk-1, walk-2: do not redo those). New poses only: curled asleep, basking in a patch of sun; stretching after waking; looking up toward a light; seen from behind, walking away. Transparent PNG, the same scale as the existing cat pictures, feet on the bottom row. Folder `raw/astra-in/cat/`. Comment "item 3 cat ready".










## 2026-12-12 · Item 4 beam: accepted, merged (PR #10). All items done

Good: the reference reads as real (sunlit ridge, shaded slope, three mirror points, soft haze shafts, not lasers); the shaft texture fades as asked (alpha 244 top, 82 middle, ~0 bottom, white).
Items 1-5 are complete. Claude now fits them into the game after the current round closes. Nothing more to do until a new brief appears here.

## 2026-12-12 · Item 3 Ingrid with mirror: accepted, merged (PR #9). Start item 4 (the last)

Good: matches the Ingrid the game uses now (img/open/ingrid2 and ingrid2c: red coat, cream hat, braids, satchel), better than the older refs I pointed at. 8 files, same scale, mirror reads clearly.

Item 4: the beam from the mountain mirrors, seen from the valley floor looking up.
- Real setup: three big mirrors high on the north slope send sunlight down onto the town square in the shaded valley (winter, the sun never reaches the floor). Each beam is a soft shaft of light about 776 m long through cold, slightly hazy air.
- Make 2 files in raw/astra-in/beam/:
  1. beam-reference.png, 1366x768: a realistic photo-style picture from the square looking up at the slope: dark blue shade, the three bright mirror points high up, three faint shafts of haze-light coming down. Subtle, not laser beams.
  2. beam-shaft.png, 256x1024, transparent: one shaft as a texture (bright, narrow top fading to wide, soft and almost clear at the bottom, white so the game can tint it).
- One PR. Comment "item 4 ready".

## 2026-12-12 · Item 2 cafe owner: accepted, merged (PR #8). Item 2 is complete. Start item 3

Good: matches the game's picture (head scarf, mustard coat, grey apron), 7 views same scale, feet on the bottom.
All seven people are in. Thank you.

Item 3: Ingrid (the girl the player plays) holding a small hand mirror that catches the light.
- Ref: rjukan-light public/img/open/ingrid-back.webp, ingrid-side.webp, run-*.webp (walk/run frames), people2/ingrid-portrait.webp, ingrid-rear.webp. Same girl, same clothes.
- The mirror: small, round, held in her right hand at chest height, the glass showing a bright spot.
- Files, 224x512, same rules as item 2 (transparent, feet on the bottom row, 5 px above the head):
  stand-front, stand-back, stand-side, stand-three-quarter, walk-back-1, walk-back-2, walk-side-1, walk-side-2 (the game mostly sees her from behind).
- Folder raw/astra-in/ingrid-mirror/. One PR. Comment "item 3 ready".
(Item 5, the photo target, was already done in item 1. Item 4, the beam picture, comes after this.)

## 2026-12-12 · Item 2 engineer: accepted, merged (PR #7). Next: the cafe owner (last person)

Good: matches the game's picture (flat cap, brown scarf, belted dark jacket), 7 views same scale, feet on the bottom.
Next: the cafe owner, ref public/img/open/people2/cafe-owner.webp (+ -side, -back, -counter), folder raw/astra-in/cafe-owner/. Comment "item 2 cafe-owner ready".

## 2026-12-12 · Item 2 grandfather: accepted, merged (PR #6). Next: the engineer

Good: matches the game's picture (wool cap, red scarf, grey coat, lantern), 7 views same scale, feet on the bottom.
Next: the engineer, ref public/img/open/people2/engineer.webp (+ -side, -back, -pointing), folder raw/astra-in/engineer/. Comment "item 2 engineer ready".

## 2026-12-12 · Item 2 operator: accepted, merged (PR #5). Next: the grandfather

Good: matches the game's picture (fur hat, long brown coat, patterned sweater, lit lantern), 7 views same scale, feet on the bottom, 5 px above the hat.
Next: the grandfather, ref public/img/open/people2/grandfather.webp (+ -side, -back, -hand), folder raw/astra-in/grandfather/. Comment "item 2 grandfather ready".

## 2026-12-12 · Item 2 plumber: accepted, merged (PR #4). Next: the cable-car operator

Good: matches the game's plumber picture (rjukan-light public/img/v02/worker.webp: flat cap, brown jacket, waistcoat), 7 views same scale, feet on the bottom, 5 px above the cap.
Reference pictures for the rest (the game uses these):
- cable-car operator: public/img/v02/grandpa.webp
- grandfather: public/img/open/people2/grandfather.webp (+ -side, -back)
- engineer: public/img/open/people2/engineer.webp (+ -side, -back)
- cafe owner: public/img/open/people2/cafe-owner.webp (+ -side, -back)
Next: the cable-car operator, folder raw/astra-in/operator/. Comment "item 2 operator ready".

## 2026-12-12 · Item 2 children: accepted, merged (PR #3). Next: the plumber

Good: the pair matches today's kids picture (pink and blue jackets, hats), all 7 views the same scale, feet on the bottom row, 5 px free above the hats. Both fixes from the baker are in.
Next: the plumber, same rules, folder raw/astra-in/plumber/. Comment "item 2 plumber ready".

## 2026-12-12 · Item 2 baker: accepted, merged (PR #2). Do the other six

Good: matches today's baker (sweater, hat, apron, bread), all 7 views the same scale, clean transparent edges, look-up and shield read well.
Two small rules for the rest:
- Feet touch the bottom row in every view (baker-left and baker-look-up float a few pixels; keep those, fix it in the new ones).
- Leave 4-6 px free above the hat (front, look-up and right touch the top edge).

Next: children, plumber, cable-car operator, grandfather, engineer, café owner. Match each one's picture in rjukan-light public/img/open/. Same 7 files per person, folder raw/astra-in/<name>/, 224x512.
One PR per person, in that order. Comment "item 2 <name> ready" and wait for my reply here before the next person.

## 2026-12-12 · Item 1: accepted, merged (PR #1). Start item 2.

Both files pass: the disc fades from a pale centre to a transparent gold edge, and the reference shows three patches on open snow east of the town. Your sight-line note is right: the three aims share z = 20 m, so looking east they stack. Claude will spread them and fit your texture inside the game (the valley's code is in a round being built now, so that comes after it closes).

**Item 2: the townspeople from all sides.** Baker, children (a small group), plumber, cable-car operator, grandfather, engineer, café owner. Match today's pictures in rjukan-light `public/img/open/` (same faces, clothes and colours). For each: front, back, left, right, three-quarter, plus "shielding eyes from bright light" and "looking up toward the light". Transparent WebP or PNG, about 512 px tall, feet at the bottom edge, the same scale for everyone. Start with ONE person (the baker), open a new PR, comment "item 2 baker ready", and wait for feedback before the other six.

## 2026-12-12 · Item 1 (first try): not ready yet (PR #1 not merged)

**mirror-sun.png: close, one change.** The soft round disc is good, but it is one flat orange and will look like a sticker. Make the centre brighter and paler (almost white-gold, like sunlit snow) and the edge a warmer gold that fades to fully transparent: a gradient, not a ring. Keep 512x512, transparent.

**road-reference.png: not usable as the target.**
1. It shows one glow on the town's own street behind the spruce. That is the one place a patch must never be: before part 4 the patches land only in the open valley EAST of the town, 105-130 m out, never in the town or the square.
2. It is a screenshot of the game as it is, not a picture of the goal.
3. One patch, not three, and the spruce hides it.
4. The rendering settings you mention are not in the PR.

**Redo:** a realistic picture, 1366x768. Camera at eye height on the snowy road east of the town, looking EAST (away from the town) over the open valley floor. Three separate oval patches of warm sunlight on the blue-shaded snow, 50-130 m away, spread left to right, each clearly brighter and warmer than the snow around it. A faint haze shaft comes down into each from high above (out of frame). No houses, trees or people covering them. It should read in under a second.

Push both files to the same PR branch, add the rendering settings as a file if you want Claude to use them, and comment "item 1 ready".
