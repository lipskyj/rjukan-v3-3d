# Rjukan v3: QA checklist for the night round (2026-12-08 to 09)

**Goal of this version:** the game Nitzan wrote, unchanged in its steps, questions and texts, with the gaps the audit found closed: a pupil can always tell what to do next, nothing strands or covers her, results are seen, and the weak-looking places look finished. A version for Jonatan to look at in the morning; staged locally, not deployed.

| # | Check | How | Pass when |
|---|---|---|---|
| 1 | Nitzan's texts are unchanged | Script: every string in the built content against the `v3-fixes` preview build (`raw/ab/A-build/flow.js`) | The only differences are the listed ones (finding cards, first-idea note, explore line, candle gap) |
| 2 | No step strands the player | Probes: `kids-deadend-probe`, and a sweep that clicks a pin while Thor waits in every step with live pins | Every step still moves on |
| 3 | Every step loads | Script: jump to each of the 37 steps at 1280x631 | World ready, right step, no page error |
| 4 | Parts 1 to 3 can be played through | `tools/play3d.mjs 1280 631` | "PART 3 DONE", no page errors |
| 5 | Nothing is cut off or covered | `cards-fit-probe`, `overlap-probe`, `card-probe` at 1280x631, 1366x768, 1920x1080 | All pass |
| 6 | Earlier fixes still hold | `round20-probe` | All pass |
| 7 | Each fix of the night does what it says | One probe check per fix, named in the report | Pass, or listed as not done |
| 8 | Look changes are better, not only different | Before and after picture of each changed scene at half scale, looked at once; frame rate on the square against the build before | Reads better; frame rate not more than 10% lower |
| 9 | Bare code shapes | `scan-shapes.py` on the game folder | Listed in the report (replaced only where a look fix covers them) |
| 10 | The staged build is the tested build | `cmp` of `public/` against `deploy-stage/rjukan/v3/` | Identical; nothing deployed |
| 11 | Fresh testers | Skipped: the audit ran a fresh-child pass on this flow today, and the night changes no step | Stated in the report |
| 12 | Sound, a real child, a real Chromebook | Cannot be checked at night | Reported as NOT VERIFIED |

Report: `docs/qa-report_night_2026-12-09.md`.
