# Rjukan one game · version 0.1, closed 12 Dec 2026

Jonatan, 12 Dec evening: "I need something in one hour max, then we plan how to continue." This is that version: what exists, frozen, no new features. It runs on his PC only (his choice: "No, my PC is enough").

## How to open
- Play: http://127.0.0.1:5310/?fresh#s=p1.explore
- The frozen copy of the valley build: `C:\Dev\rjukan-light\dist-v0.1-2026-12-12` (never overwrite). The play link serves `dist-sw`, which later rounds replace.
- Fallback, the build before the seam fix (build 10): `C:\Dev\rjukan-light\dist-sw-r10`.
- Source is NOT committed in either repo (v3 `flow/`, `public/flow.*`; rjukan-light `src/`). Changed files are backed up under `raw/night-backup/round9..round11-2026-12-12/` in each repo.

## What is in it
- The square (v3) and the valley (rjukan-light) play as one place: she walks out of the square into the valley and back.
- The valley lives: 8 people and the cat on a day clock; they react to her mirror light and torch (4 reaction rules), and each speaks by state (lit, shaded, after a part), 50 lines.
- The big mirrors: click the light patch, she walks to it; after part 4 she can drag it.
- The lesson's parts themselves are the released v3 screens.
- Pages: rule book https://claude.ai/artifact/S3wn64Rjfpet4gBBM9gKCA · plan https://claude.ai/artifact/W85Zuqg4BJ7aeV4tiTgMtu

## Known problems
- The seam at the street mouth (the smeared town) is fixed in this build (round 11): contact-sheet tiles with a big smear went from 6 of 16 on the walk and 11 of 18 on the turns to 0, at 1366x768 and 1864x897. What remains: thin purple streaks on the blue house's side wall, 0.1 to 1% of the picture, when she stands 34 to 42 m out and looks back. They were there before the fix.
- How the fix works: in the street, looking and walking west, the square takes her back at 34 m instead of 17 m (`SW_BACK` in v3 `flow/sw.js`), and the street's scan is hidden while the camera is outside the town near the street's east end (`sq.mouth` in `life.json`). Evidence: `qa-fixes/sw/round11/seam/checks.md`.
- Not run for the seam: the tiles at 1366x650, and a look by a person at the dissolve (checked by frames only).

- People speak but she cannot answer.
- The power station, the cable car and the mirror ledge have nothing to do yet.
- The bag has the mirror and the torch only; scraper, lens, cloth and wrench are not in the combined game.
- Torch on the children at 1366x768: 1 miss in 7 tries, cause not found.
- Astra's 30 rules and Astra's pictures are in the repo, not in the game.

## Not verified
- Checked by bots only. No pupil and no teacher has played it.
- 173 new Hebrew strings are unreviewed text.
- Never run from a web link.

## Next (to plan with Jonatan)
See `docs/one-game-plan_2026-12-12.md` (five moves) and `docs/whats-left_2026-12-12.md`. Round 12 (part 4 on the mountain) has started in its own chat. Astra is writing a goal for every station, then talk with replies (`raw/astra-in/FEEDBACK.md`).
