# v3 data collection: plan (2026-12-01, waiting for Jonatan's yes)

Why: Jonatan, 2026-12-01: "so if i play in v3 the data is collected?" (answer: no, everything stays in the browser) → "Yes, plan data collection".
The team's list is Nitzan's sheet "יסודיים איסוף דאטה" (https://docs.google.com/spreadsheets/d/1ZKr0QG60i3TymhxDmBvGgJ2NRz3ebKGenQIlAotPSUM), 14 lines.

## Nitzan's 14 questions → where v3 gets each one
| # | Her line | Source in v3 |
|---|---|---|
| 1 | Time in the game | session start/end + active time (tab visible) |
| 2 | How many finished all tasks | `st.finished` + last beat reached |
| 3 | Answers to tasks, practice and the final check | every "why?" try (right/wrong, which option), guesses, results, conclusions, sort mistakes, challenge/support questions, quiz answers (`why()`, sort, `st.guesses/results/concl/quiz`) |
| 4 | Skip clicks | film "דילוג" button (`film()`, `introFilm()`). The step/part skips exist only in ?DEMO, which is never collected |
| 5 | Sound off, and when | `#vBtn` toggle + the beat it happened in |
| 6 | Hint clicks | v3 has no hint button: hints appear by themselves (after a wrong answer, after 10-12 s idle). We record "hint shown" + which beat |
| 7 | Like/dislike at the end of each part and of the game | NEW: 👍/👎 on each part's end screen and the final screen |
| 8-9 | Opening films: skipped? how long watched | `film()`: seconds watched, length, skipped |
| 10-11 | Help videos: clicks, how long watched | concept video button `#cvBtn` (C.concepts): opens, seconds watched |
| 12 | Guesses, results, conclusions vs the final check | analysis in the export: per player, guesses right % and "why" first-try % against the quiz score |
| 13 | Time per part | beat start/end in `run()` |
| 14 | Time per practice | the practice beats (p1.practice, p2.practice…) from the same timing |

## Design (proposed defaults)
- **Only class links collect.** A teacher gets `…/rjukan/v3/?class=<code>`. The plain link, ?DEMO, studio drafts (?draft, ?v=N) never send anything.
- **Anonymous.** A random player id per browser, no name, no login. The class code is the only grouping.
- **Free text** (the first idea, typed sentences) is collected; voice recordings and drawings never.
- **Sending:** small batches at the end of each step, plus one on leaving the page (keepalive). If the network fails, it is kept and sent later.
- **Server:** a Netlify function `/api/plays` on its own blob store `rjukan-v3-plays`, one record per play. Writes are public (from the game); reads are team-only (team code).
- **Team view:** a data page `…/rjukan/v3/data/#t=<team code>`: per class, Nitzan's 14 answers as tables and charts, plus a CSV download. A Google Sheet export into Jonatan's Drive on request.
- **Delete:** a whole class's data can be deleted from the data page (team code + confirm).
- **Cost:** inside the Netlify Pro plan's included functions and blobs; about 40 small calls per play. No paid services.
- **Consent:** children's data; the school or the pilot teacher confirms consent before a class link is used. Not a technical step.

## Spoken reflection (Jonatan asked 2026-12-01: "shall we collect also voice?")
Recommended: yes to speaking, no to keeping voices. At each part's end, next to 👍/👎: "מה היה קשה? מה היה מעניין?", optional, with a press-to-talk mic or typing.
The browser turns speech into text (Chrome speech recognition, he-IL; the audio goes to Google for that). Only the text is sent, like typed text. No audio files are stored.
The mic never opens without a press, never records in the background, and never blocks the game.
Keeping the audio itself (children's voices) would need signed parental consent and probably the ministry's research approval.
**Update, Jonatan 2026-12-01: "we are running at home, with our own kids".** The parents are the testers, so consent is theirs. New defaults:
- Keep the audio AND the text: each spoken answer is saved as a short audio clip (webm/opus, about 60 KB per 30 s) next to its transcript. The data page plays it. Team-only, deletable.
- No per-child link (Jonatan: "why need kid? just save sessions"). Each play is one session (date, time, length, device), and the data page lists sessions. A browser keeps its random id, so plays from one computer can still be grouped.
- School use later would go back to the anonymous, text-only defaults above.

## Build order (thin slices)
1. Recorder in v3 + `/api/plays` + test against an in-memory store (headless, muted).
2. Like/dislike buttons on the part ends and the final screen.
3. Data page with the 14 answers + CSV.
4. Preview deploy (alias), one real test play, then the v3 link.

## Built (2026-12-01)
Recorder `flow/rec.js` (+ `rec.css`, REC hooks in core/p1-p4/end/run), API `rjukan-light/netlify/functions/plays.mjs` (store `rjukan-v3-plays`), data page `data/index.html` → `deploy-stage/rjukan/v3/data/`. Preview: `v3-data--` alias, all headless checks pass. The thumbs are line icons (the game has no emoji). The first idea's voice clip is saved too. Transcript of speech: not verified headless.
