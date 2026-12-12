# Rjukan · square + world round 8: the world answers (brief, 2026-12-11)

Jonatan, 2026-12-11, after playing playable 7: "AMAZING IMPROVEMENTS - STILL SOME BUILDINGS HAVE A 2D IMAGE THAT IS GLITCHING WITH THE DESIGN WE WANT --- ALSO STILL THE GAME HAS A VERY STRUCTURED DYNAMICS, OF STATIONS, OF WHAT FIRST... NOTHING HAPPENS IN THE MIRRORS, ALMOST NOTHING HAPPENS WHEN MEETING PEOPLE --- TIME TO MAKE THIS MEANINGFUL IMPROVEMENT". With it he pasted the systems note: a few laws written once, and the world answers whatever the pupil does (a mirror turned, and people, a cat, ice and a window react with no extra code); "in Rjukan it adds no content: Nitzan's document stays fixed, and the system would only change how existing things respond".

Reading (Claude): the buildings are the houses chat's job (round 2, separate). This round is the other three: the mirrors, the people, and the feeling of stations.

## What was found before writing this (files seen, not played)
The valley (`C:\Dev\rjukan-light`) already has the whole systems layer. It is switched off in the square + world game, because that mode skips the valley's missions and the missions are what hand her the tools.
- Data: `src/data/objects.json` (34 objects with tags), `tags.json` (9 tags: reflective, opaque, target, makes light, has ice, bothered by light, seeks warmth, mobile, ground), `events.json` (23 events), `light.json` (the light rule's numbers).
- Event bus with a cause and evidence on every event: `src/open/bus.js`; the light watcher `src/open/lightevents.js` (a mirror lit or shaded, the spot moved, light on a target, light held, beam blocked, dazzled, a creature changed state).
- One light rule: `src/open/light-core.js`, `light.js` (`light.reading(p)` = sun / mirror / torch / shade). Tools: `src/open/tools.js` (the torch throws a patch up to 30 m; the small mirror sends on the light that reaches her hand, sun or a big mirror's patch, and gives nothing in the shade). Three big mirrors in `src/world.js` (`W.mirrors`, `W.onMirror`).
- People with a brain: `src/life/brain.js`, `src/life/square.js`, `src/data/life.json` (routines with traits for warmth, task, company, curiosity; a reactions table: light arrives, light noticed, light gone, dazzled, the cat plays; one perception: sees a light patch). It runs only as the living-square preview, `?square=1`, built 1 Dec. Notes: `docs/living-square_2026-12-01.md`, `docs/living-square-brief_2026-12-01.md`.
- A dialogue engine (the most specific line wins): `src/dlg/`, data in `src/data/dlg/`. Used only with the hub.
- Round 7 measured (ROUND 7 in `docs/square-world-build_2026-12-10.md`): the sun is pinned to the square's 1 Dec 10:12, and at that minute the mirror ledge is in shade by the rule. So the big mirrors have no light to send. The town's veil hides everything of the valley within 51.5 m of the square's middle.
- v3 gives her the meter, a torch, binoculars and a microscope. v3 has no hand mirror.

## Systems check (the row in CLAUDE.md)
Data layer: yes, the valley's. Tags and rules: yes. Event bus with a reactions table: yes (`life.json`). Reacting people: yes, switched on by this round. Lab panel: not this round; `?devlog=1` already lists the events.
The shared kit (`AMIT-Work\Resources\Starter-Kits\systems`, v0.1) is NOT linked this round: the valley's own layer is older and richer (causes, evidence), and two buses in one game would fight.

## Decisions (Claude's, for Jonatan's play to judge; he said "you decide" on the last one of this kind)
1. **One layer.** Use the valley's own bus, light rule, tags, reactions and brain. Add laws as data (a tag, a row in the reactions table), never as code for one named thing.
2. **Light in her hand.** In the valley she can use a torch and the small mirror by the valley's own rule. The torch is v3's torch once she has it. The small mirror is the valley's: she finds it in the world and takes it with a click, with no card. Flag for Nitzan and for the playtest page: a hand mirror is not in v3.
3. **The sun moves out in the valley.** Past the veil the valley's sun follows round 7's story clock, and eases back to the square's 10:12 as she walks home (the way the lens eases). First measure at which story minutes the ledge is in sun. If the street-match check at the line breaks, fall back to one fixed valley hour with the ledge lit, and say so.
4. **The big mirrors obey the rule from the start.** In sun they send a patch that lands on the valley outside the veil, never on the square (that is part 4's goal). The patch drifts as the clock moves. Standing in it, the meter reads mirror light and her small mirror can send it on. A click on a big mirror shows where its light goes. She cannot turn them yet.
5. **After part 4 the world remembers.** The big mirrors are hers: she can turn them, and the valley's own "square is lit" state holds (the baker, the children and the chairs come out). The baked picture of the square itself cannot change; say so, do not relight the scan.
6. **People answer the light and her.** The brain drives them in this mode: they notice a patch, walk to the warm spot, shield their eyes when dazzled, go back when it is gone; the cat too. Reactions without words come first. A click on a person gives the most specific existing line for the moment (what she holds, where the light is, her progress).
7. **The order of the parts stays.** Nitzan's document is written in one order, and round 6's locks answer fault 3. What changes is everything between: nothing in the valley is a station, nothing that reacts carries a marker, and no card opens.
8. **Text.** No new string. Every valley string that can show in this mode goes into one list for Nitzan (id, text, where it shows, reviewed or not: see `src/data/dlg/lines-review.tsv`). A gap is a proposal on that list, not a line in the game.

## Slices (build one, run it, then the next)
0. **Reproduce and measure, no change.** Fresh play with real keys and clicks: walk to the mountain mirrors and click; meet each person; write what happens. Open part 4 by link in this mode and check it runs (his "nothing happens in the mirrors" may be either place). Run the `?square=1` preview and list what the brain does there. Measure the ledge's sun by story minute. One table in the round log.
1. **Light in her hand + reactions.** Torch and small mirror in the valley, the reactions table on, the people of round 7 and the cat driven by the brain near the road spot (57 to 61 m out).
2. **Sun, big mirrors, relay, after part 4.** Decisions 3 to 5.
3. **Talk by state.** Decision 6's click line. Only if the limits and the context allow; else it is next round's first item.

## Premortem
1. Checks pass on page state and nothing is seen (round 7's fault: the veil, layer 31) → every check reads the picture (a pixel region or a viewed half-size shot) or a mesh's drawn position, never a flag alone.
2. The brain's people fight round 7's placing, or walk into the veil or a wall → one owner for positions (the brain), goals kept outside 53 m and off house fronts, a stuck check (no move for 3 s while walking).
3. Patches, rays and ray tests cost frames → the same valley walk against `?nolife` and against round 7, within the noise (about 5).
4. The houses chat edits and builds in the same folder at the same time → touch only this round's files, build into this round's own folder, and if a build fails on a file that is not yours, wait and retry once.

## Rules (all of them hold)
Quota only, no paid credits; read the limits first and at each slice; stop at 85% of any window and tell Jonatan the percent and reset. Close the round at about 250k context with notes. Opus builds; a fix list of 3 or more goes to `fixer`; checks to `checker`; never a bare generic helper. Everything behind `SQ`; the valley's own mode and `?square=1` must read as before. Back up each file before its first change into `raw/night-backup/round8-2026-12-11/` (in the repo it lives in). No git commit, no deploy. Browsers headless and muted, at most 3; never leave the game open in the browser pane. Port 5310 is Jonatan's play server: test on your own port with `WORLD_DIR` pointing at your own build folder (`tools/sw-serve.mjs` reads it); copy into `dist-sw` only when a slice passes, and keep round 7's build as `dist-sw-r7`. Never write the data page's team code anywhere. `node qa-fixes/text-diff.mjs` at the end. Do not change `C:\Dev\rjukan-world-of-light`.

## Done means
- Playable 8 on `http://127.0.0.1:5310/?fresh#s=p1.explore`, with slices 1 and 2 passing a human-path probe (real keys and real clicks, both window sizes 1366x768 and 1366x650) that asserts what is drawn.
- "Win without the idea" on the small mirror: in the shade it gives nothing at 10 of 10 spots; in a big mirror's patch it does.
- Playtest page 8, private, db collection `ow8`, tap questions: do the people answer the light; does a mirror do something; does it still feel like stations; the small mirror in the story (keep / take out); the big mirrors before part 4 (as now / let her turn them).
- ROUND 8 in `docs/square-world-build_2026-12-10.md`, a dated line in `docs/merge-PLAN.md`, the hand-over note, the text list for Nitzan, and NOT VERIFIED said first (a person playing, sound, 1920x1080, a Chromebook).

## Cost (estimate)
4 to 7M new tokens, Opus with Sonnet helpers: about 8 to 13% of the week at this week's measured scale (1% is about 0.53M). Money: $0.
