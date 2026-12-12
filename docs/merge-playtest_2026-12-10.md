# Rjukan merge: Jonatan's 10-minute playtest (the human gate), 2026-12-10

Source: the MIT-licensed repo wharton-generative-ai-labs/gamedev-skillset (cloned to C:\Dev\_ext\gamedev-skillset, read only, nothing run): skills/make-game/checklists/human-path-gate.md, templates/questionnaire-bank.md, templates/answer-to-change-mapping.md, agents/questionnaire.md, docs/GAME-LESSONS.md. Paper: Dwivedi, Meincke, Mollick and Mollick, "Pre-Obsoleted Report 1" (SSRN 7797879).

## Why
Their game HITOFUDE passed every bot and review check and could not be played by a person: the bot wrote its moves straight into the game's input, so it never used a person's path (human-path-gate.md). WobbleWood: the auto-connect distance passed the simulated play and was nearly impossible with a mouse (paper p.6). In GustHolm a person's play, recorded, gated every phase.

## The rule for this merge
- The first playable goes to Jonatan before the bot matrix. Until his answers are in, every pass is "provisional (bot only)" in docs/merge-build_2026-12-10.md.
- His answers come from the page https://claude.ai/artifact/2wwmg9VAGvMLgzZLDEN1o4 (slug 0fc50e3c-7ca3-4d61-b503-bf65c9d3aec7), collection `playtest`. Read them with db_list before asking him anything.
- Each answer maps to one change below. Make the change, log old → new value, rebuild, and give him the same playable again. Never tune feel from bot numbers.
- A "didn't work" on the controls question or the doors question blocks the build. Other answers are fixed going forward.
- The rest of the gate, run by a person, not the bot: keys and click on real input; Back / Esc gets out of every screen; after a wrong door she knows where she is and can go on; text readable over every background.

## Questions and the change each answer makes
Values are factors on what walk.js uses today (the repo's Unity mapping, translated to our web code).

| # | Question | Answer → change |
|---|---|---|
| 1 | Controls: did keys and clicking (on the snow, on a far door) move her? | all worked → none · keys yes, click no (or the other way) → fix that input path, blocker · neither → blocker |
| 2 | How did starting and stopping feel? | sluggish → acceleration ×1.25 · right → none · twitchy → acceleration ×0.85, or smooth the input |
| 3 | Walking speed? | too slow → speed ×1.3 · a bit slow → ×1.15 · right → none · too fast → ×0.85 |
| 4 | Did the camera keep her in view as she walked? | lost her → follow faster (lag to 70%) · right → none · jumpy → follow slower (lag ×1.3) |
| 5 | Camera view? | too close → zoom out ×1.15 · right → none · too far → zoom in ×0.9 |
| 6 | Finding the doors and people that start an experiment? | at once → none · after looking around → stronger door glow when near, larger click area · needed help or could not → blocker: doors visible from the start, Thor points to the nearest |
| 7 | The Space key? | clear what it shows → none · saw it, unclear → tip once more when she first stops, stronger highlight · didn't find it → tip at the start, on screen until used once |
| 8 | Knowing what to do next? | always → none · mostly → task line names the nearest open door · often lost → Thor's idle line after 20 s instead of 30 s, the next door pulses |
| 9 | The locked cable car? | understood why → none · unclear → the lock line says what is left (which parts) · didn't notice it → a lock mark on the station from the start |
| 10 | Does walking add to the game? | adds → keep · neutral → keep, shorter distances between doors · gets in the way of the learning → talk before changing: a design question for Jonatan |
| 11 | The one thing to change first (open) | ranked first in the next fix list |
| 12 | Walking feel: lock it? | lock it → feel signed off · one more tweak → apply, replay · keep working → apply, replay, ask again |
