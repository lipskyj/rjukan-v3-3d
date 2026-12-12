# Rjukan: the open world with v3 behind the doors (brief, 2026-12-10)

Jonatan's choices on 2026-12-10, in the Rjukan round-22 chat:
- **Route:** "one agent + their skills", the paper's winning shape. One main chat builds (Opus) with the Wharton make-game method; a Fable critic does the one review.
- **World (loop 1 of the make-game PLAN, signed off):** the open version's GTA-style world, with v3's experiments behind its doors. His words: "I do want the full interaction we had in GTA style."
- **The square merge** inside v3 stops. Its door code and Thor's leave question may be reused.

## What the child gets
1. **The open version's world** (`C:\Dev\rjukan-light`, `src/open/*`): Ingrid walks the village freely with the camera behind her, among the people and places of the open version. Preview of that version: https://claude.ai/artifact/GrHLaNetEjNDX1iK8W3gai.
2. **Doors load v3 straight into the experiment:**
   - restaurant: candle, bulbs, cat
   - street: car, sign
   - red house: moon, plankton
   - cellar: the pipes (part 2)
   - the kids: the lanterns (part 3)
   v3's films, predictions, lux meter, why cards, finding cards, practice games and end quiz are kept word for word. GTA itself loads its interiors.
3. **Back out:** when the experiment there is done, or she leaves early after Thor's question, she returns to the world where she stood. Done places show as done in the world.
4. **The cable car, GTA style:** she can walk there any time. With parts left, Thor says to come back when she has finished (v3's existing walk.lock line, no new text). With parts 1-3 done, it opens part 4 (v3's mirrors), then v3's end.
5. **Progress is one saved state.** Both pages are served from one site (the v3 Netlify site, under `/rjukan/`), so they share the browser storage. v3 already saves its state there and can start at any step by link (`#s=<step>`, `flow/run.js` `jumpTo`). The open version saves its own state the same way (`src/open/state.js`).

## Measured facts to start from (2026-12-10)
- v3's experiments depend on about 33 calls into v3's own engine (rooms, square, close-ups), so they stay in v3 and are loaded, not ported.
- The open version already has walking, a camera behind her, people, rooms and a radar. A café slice there (`?hub=1`, `src/hub/`) re-made v3's candle and cat inside that engine. With doors into v3 it is not needed; leave it off.
- New v3 code needed: start directly inside one place (a link that skips the square, for example `#s=p1.explore&place=restaurant`), and a "return to the world" exit that writes what was done and goes back to the open page with her spot.
- The square merge (`docs/merge-build_2026-12-10.md`) built Thor's leave question and toHub hooks in `flow/p1.js`; reuse what fits.

## How it is built: their skills, one agent
- **Method:** make-game in C:\Dev\_ext\gamedev-skillset (MIT, read only, nothing there is run): read `skills/make-game/SKILL.md`, `loops/loop-1` to `loop-6`, `checklists/human-path-gate.md`, `templates/questionnaire-bank.md`, `templates/answer-to-change-mapping.md` and `docs/GAME-LESSONS.md`. Adapt to a web game whose content already exists: loops 3-5 mostly connect and check rather than make.
- **State:** `docs/merge-PLAN.md` holds the loops' Status table (loop 1 signed 10 Dec). Every loop closes only on Jonatan's sign-off, recorded there. Work for a later loop waits for it.
- **Human gate:** the first playable goes to Jonatan before any bot matrix, with a playtest page like https://claude.ai/artifact/2wwmg9VAGvMLgzZLDEN1o4 (rules in `docs/merge-playtest_2026-12-10.md`). Bot passes stay "provisional (bot only)" until he plays. Bots use real keys and clicks.
- **The lessons to hold** (GAME-LESSONS.md):
  - Check what is on screen after every door, back and restart, not the state flags.
  - Try to win without the idea early.
  - Ask a person what each sign meant.
  - Give each core value a floor in the PLAN.
  - Click every button.
  - What is taught must work every time.
- **One agent:** the main chat holds the design. Helpers do only narrow jobs: `checker` runs the scripts, `fixer` applies a written list of 3+ items, `reader` reads big files, and `critic` does one review at the end.

## Hard rules
- **Nitzan's document is fixed:** no new content. A new short line is a proposal and is listed. `node qa-fixes/text-diff.mjs` changes only by listed lines.
- **Quota only:** read the limits at the start and at each loop's end, stop at 85% of any window, never extra usage, no paid services. Close the chat round past about 300k context, with notes.
- **Browsers:** headless and muted, at most 3 at once. Route `**/api/plays**` to a fake 200 in test plays. Kill old node bots before a rerun (memory: stopped tasks leave node alive).
- **Files:**
  - No git commits.
  - Back up each file before its first change into `raw/night-backup/openworld-<date>/` (in each repo touched).
  - Encoding check before staging: `grep -c "׳³\|ג€" src/*.js flow/*.js` = 0.
  - Log each step as a dated line in a new `docs/openworld-build_<date>.md`.
- **Deploy:** no deploy without Jonatan's yes. Deploy from the Terminal panel; the commands are in the round-21 file.

## Premortem
1. **Load time per door is too long.** Measure the first and the repeat door load. If the repeat load is over about 4 s, keep v3 loaded across doors or preload it while she walks.
2. **The two saved states disagree.** Example: done in v3 but not shown done in the world. One record is the source: v3's state. The world reads it on every return. The bot checks it after each door.
3. **Two looks clash at the door.** v3's interiors are rooms, so the change is natural inside a building. Loop 4 checks the moment of passing a door and the outdoor experiments (the street, the kids).

## Cost (rough guess)
About 8-15M new tokens, mostly Opus; a share of about 10-20% of the weekly all-models window. Money: $0 inside the plan limits.
