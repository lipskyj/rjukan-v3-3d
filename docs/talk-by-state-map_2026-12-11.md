# Talk by state: the line map (round 9, item 1)

2026-12-11. Read-only pass: grep and short reads. No file of the game was changed. Every Hebrew line below was copied from the file named next to it.

## What was NOT checked
- Nothing was run or seen on screen. No build, no server, no browser, no probe.
- Which people are really drawn on the road at a given story minute was not checked. I read the code (`LF.last[id] === 'square'`), not a play.
- Whether the café and workshop rooms open from a click in this mode was not checked (`pick.js:157` calls `rooms().enter(...)` with no `SQ` test; the grandfather branch at line 155 does have one).
- Whether the snow scooter ride (plumber) and the glove (grandfather) exist in this mode was not checked. I treated both as absent.
- "Seven people": I found eight clickable people in the valley (below). The seven in the brief most likely match the greeting list at `sqframe.js:187`. I mapped all eight; the neighbour is the extra one.
- Ids not found: none missing. One thing has no id: v3's p2 lines are addressed by path (`p2.end[0].t`), not by a key.
- Source marks: every valley and café line used below is `D` (developer draft) in `openSources`, and every row of `lines.json` has `reviewed: no`. Only the two v3 lines marked V3 come from Nitzan's document. The brief says "existing", so I used them, but Jonatan should know almost none of this is Nitzan's text.

## The people (8) and where their lines live
Files used:
- **CJ** = `C:\Dev\rjukan-light\content\rjukan.content.json`, key under `ui.open.day.` (shown here as `open.day.<key>`)
- **DLG** = `C:\Dev\rjukan-light\src\data\dlg\lines-review.tsv` (same words as `lines.json`; its `key` column is a content key)
- **V3** = `C:\Dev\rjukan-v3-3d\flow\content\p2.json`

Click line today: ONE line per person, `open.day.r6b.hi.<id>` (CJ). Nothing else is said on a click. The same key is the approach greeting (`sqframe.js:192`).

| Person | Today's click line (CJ `r6b.hi.*`) | Has a mind (moves, reacts to light) | Reacts to light with |
|---|---|---|---|
| plumber | בוקר טוב, אינגריד! היום אני מתקן צינורות במרתף. | yes | looks at her torch |
| operator | מכאן הרכבל עולה אל ההר, אל השמש. | yes | shields (dazzle tag) |
| baker | לחמניות חמות! תעברי לטעום אחר כך. | yes | looks, walks to a big patch |
| kids | אינגריד! בואי לשחק איתנו בשלג! | yes | looks, walks to a big patch |
| grandfather | אה, אינגריד! בואי, שבי לידי רגע. | yes | looks, walks to a big patch |
| neighbour | שלום אינגריד, קר היום, נכון? | yes | shields (dazzle tag) |
| engineer | שלום! בואי, אני פותח לך את הסדנה. | no | none |
| cafe owner | ברוכה הבאה! בואי, אני פותחת לך את הדלת. | no | none |

(Tags: `C:\Dev\rjukan-light\src\data\objects.json` lines 22 to 27. Reactions: `life.json` `sqReactions`. The engineer and the café owner have no `person:` object, so no light state exists for them.)

Situations used, most specific first. A row only exists if it can really happen for that person:
1. **dazzled** (only operator and neighbour: the only ones with the dazzle tag; any light of hers that lands on them makes them shield)
2. **lit by her torch or small mirror**
3. **stands in a big mirror's patch**
4. **she holds the torch**
5. **she holds the small mirror**
6. **she holds the meter**
7. **after part 4**
8. **after part 1**
9. nothing special = the fallback (today's line above)

Rule for the builder: take the first row that matches. For the café owner and the engineer, rows 4 to 6 count only before part 1 is done.

## Per person

### Plumber
| Situation | Best existing line | Why |
|---|---|---|
| lit by torch or small mirror | none (gap) | |
| in a big patch | none (gap) | |
| holds torch | none (gap). Candidate rejected: CJ `open.day.x.scooter.ask` "אני צריך פנס בשביל הצינור. תשאילו לי את שלכם, ואקפיץ אתכם באופנוע השלג עד תחנת הרכבל העליונה." Fits the torch, but promises a ride this mode does not have | |
| holds small mirror | none (gap) | |
| holds meter | none (gap) | |
| after part 4 | none (gap) | |
| after part 1 | none (gap) | |
| (extra) after part 2 | V3 `p2.json` `p2.end[0].t`: "שלום! תיקנתי את הצנרת. והנה כל הקרח שהוצאתי מהצינורות." | his own line when the pipes are fixed. Needs a part-2 flag (see builder section) |

Fallback: `open.day.r6b.hi.plumber`.

### Operator
| Situation | Best existing line | Why |
|---|---|---|
| dazzled | none (gap). Candidate rejected: CJ `open.day.x.dazzle.op` "אאוץ'! קרן אור חזקה סנוורה אותי בקרון. אני עוצר את הרכבל לעשרים דקות!" The cable car and the 20 minutes are false in this mode | |
| holds torch / small mirror / meter | none (gap x3) | |
| after part 4 / after part 1 | none (gap x2) | |

Fallback: `open.day.r6b.hi.operator`.

### Baker
| Situation | Best existing line | Why |
|---|---|---|
| lit by small mirror | CJ `open.day.x.baker.1`: "השמש שהופיעה הבוקר במטבח שלי, זה הייתם אתם? כל הבצק שלי זרח!" | light reached her, and she asks "was it you?". Mentions the kitchen: small mismatch. Torch-lit: no fit (the line says sun), use the fallback |
| in a big patch | CJ `open.day.x.baker.1` (same line) | sun appeared on her; same small kitchen mismatch |
| holds torch | none (gap) | |
| holds small mirror | none (gap). `open.day.x.n.flash` is a journal note, not speech | |
| holds meter | none (gap) | |
| after part 4 | CJ `open.day.x.baker.2`: "בתור תודה, אגלה לכם סוד: שביל היער מתחיל מאחורי הכיכר ועולה ישר אל מדף המראות." | thanks after the mirrors work, points to the mirror shelf |
| after part 1 | none (gap) | |

Fallback: `open.day.r6b.hi.baker`. Not usable: `open.day.x.alive.wait` ("אתמול בשעה {t} היה פה אור...") needs a time value.

### Kids
| Situation | Best existing line | Why |
|---|---|---|
| lit by torch or small mirror | none (gap) | |
| in a big patch | CJ `open.day.x.tag.1`: "הפסקה! משחקים תופסת צללים: מי שדורכים לו על הצל, נתפס!" | in sun there are shadows to step on. (`x.tag.top` says "up here", wrong place) |
| holds torch / small mirror / meter | none (gap x3) | |
| after part 4 | none (gap) | |
| after part 1 | none (gap) | |
| (extra) after part 2 | V3 `p2.json` `p2.end[1].t`: "קרח?! מעולה! בדיוק חסר לנו קרח לפנסים של פסטיבל החורף הערב!" | their answer to the plumber's ice. Needs a part-2 flag |

Fallback: `open.day.r6b.hi.kids`. Warning: v3 `p3.kids.clear.t` has a child who says "אני אינגריד", the same name as the player. Do not use it.

### Grandfather
All seven rows: none (gap). Candidates rejected: the glove lines `open.day.r5.gf.hint` / `open.day.r5.gf.done` / `open.day.r5.gf.idea` (the glove is not in this mode; his talk card is switched off by `if (!SQ)` at `pick.js:155`). The DLG file has no grandfather line ("lines come in slice (b)", `characters.json`).
Fallback: `open.day.r6b.hi.grandfather`.

### Neighbour
| Situation | Best existing line | Why |
|---|---|---|
| dazzled (any light of hers) | CJ `open.day.x.complain.1`: "היי! מי שולח לי שמש חזקה ישר לחלון? כמעט התעוורתי!" | exactly what she does after a bright beam. "to my window" is a small mismatch on the road |
| holds torch / small mirror / meter | none (gap x3) | |
| after part 4 / after part 1 | none (gap x2) | |

Fallback: `open.day.r6b.hi.neighbour`.

### Engineer (no light state; before part 1 for the "holds" rows)
| Situation | Best existing line | Why |
|---|---|---|
| holds small mirror | CJ `open.day.r5.job.ws.ask`: "אני לא רואה את החוטים בגב הרדיו: הלוח מסתיר את האור. ואת המנורה אי אפשר להזיז." | his own mirror job; the click then walks her to his door |
| holds torch | none (gap) | |
| holds meter | none (gap) | |
| after part 4 / after part 1 | none (gap x2). `open.day.r5.job.ws.again` is about the radio, not these parts | |

Fallback: `open.day.r6b.hi.engineer`. Better default when she holds no mirror: `open.day.r5.job.ws.none`, "אני לא רואה את החוטים בגב הרדיו, ואת המנורה אי אפשר להזיז." (builder's choice).

### Café owner (no light state; "holds" rows only before part 1)
| Situation | Best existing line | Why |
|---|---|---|
| holds torch | DLG `CAFE_TORCH_BACK` (key `hub.cafe.cat.back`): "הבאתם פנס! האירו לתוך הפינה, והזיזו אותו לאט." | she came with the torch; the click walks her to the door |
| holds small mirror | CJ `open.day.r5.job.cafe.ask`: "המנורה מאירה את הדלפק, אבל לוח התפריט נשאר בחושך." | the owner's mirror job |
| holds meter | DLG `CAFE_IN` (key `hub.t.in`): "הבאתם את מד האור! קודם נמדוד כשהנורות דולקות: גררו אותו מהסרגל למטה אל השולחן, ליד הנר." | she brought the meter |
| after part 4 | none (gap) | |
| after part 1 | DLG `SQ_AGAIN` (key `hub.cafe.again`): "נר על כל שולחן, והחתול כבר יצא מהפינה. תודה על העזרה!" | the café task is done. Its DLG slot is already `square` ("a line on the square") |

Fallback: `open.day.r6b.hi.cafe`. Also in DLG: `SQ_REMIND_TORCH` (`hub.cafe.remindTorch`) "הפנס של אינגריד בבית שלה. עם הפנס נמצא את החתול." fits "no torch yet, before part 1", but needs the bag test (`bagTorch=no`).

## Gaps and proposals
All lines here are **PROPOSAL FOR NITZAN, NOT IN THE GAME.** Plural or neutral, no gendered address.

| # | Person, situation | PROPOSAL FOR NITZAN, NOT IN THE GAME |
|---|---|---|
| 1 | plumber, lit by her light | אה, אור! עכשיו רואים מה מתקנים. |
| 2 | plumber, in a big patch | בתוך הכתם הגדול לא קר. אפשר לעבוד כאן. |
| 3 | plumber, torch | פנס! אפשר להאיר איתו לתוך הצינור. |
| 4 | plumber, small mirror | מראה קטנה לא מאירה בעצמה. היא רק שולחת הלאה אור שכבר יש. |
| 5 | plumber, meter | מד אור! נמדוד כמה אור יש ליד הצינורות. |
| 6 | plumber, after part 4 | הכיכר מוארת מהמראות. כך עובדים הרבה יותר טוב. |
| 7 | plumber, after part 1 | מחפשים מה מאיר בעיירה? גם אני סקרן. |
| 8 | operator, dazzled | אוי, האור הזה חזק מדי! נזוז רגע לצל. |
| 9 | operator, torch | פנס! למעלה, ליד ההר, יש הרבה שמש. |
| 10 | operator, small mirror | מראה קטנה יכולה לשלוח שמש רחוק, אם יש לה שמש לשלוח. |
| 11 | operator, meter | מד אור? למעלה, ליד הרכבל, המספר יהיה גדול בהרבה. |
| 12 | operator, after part 4 | המראות הגדולות שולחות אור אל העיירה. יפה לראות מכאן. |
| 13 | operator, after part 1 | שמעתי שמחפשים מה מאיר בעיירה. כבר מצאתם? |
| 14 | baker, torch | פנס! הוא מאיר, אבל החום בא מהשמש. |
| 15 | baker, small mirror | מראה קטנה? אם יש כתם אור קטן, אני אבוא אליו. |
| 16 | baker, meter | מד אור! נראה כמה אור יש כאן, ליד הדוכן. |
| 17 | baker, after part 1 | בבוקר ליד הדוכן חשוך וקר. כל אור יעזור. |
| 18 | kids, lit by her light | וואו, כתם אור! תופסים אותו! |
| 19 | kids, torch | פנס! נשחק באורות ובצללים? |
| 20 | kids, small mirror | מראה! אפשר לשלוח איתה אור לכל מקום, כמו משחק. |
| 21 | kids, meter | מה זה? כמה אור יש כאן? |
| 22 | kids, after part 4 | יש שמש בכיכר! עכשיו יש גם צללים, אפשר לשחק תופסת. |
| 23 | kids, after part 1 | כבר מצאתם מה מאיר בעיירה? אנחנו מחפשים גם. |
| 24 | grandfather, lit by her light | אה, אור! זה מחמם קצת את הידיים. |
| 25 | grandfather, in a big patch | כאן בכתם אפשר לשבת כמו בקיץ. |
| 26 | grandfather, torch | פנס מאיר, אבל החום בא מהשמש. |
| 27 | grandfather, small mirror | מראה קטנה. אם תפנו אותה אל השמש, אבוא להתחמם. |
| 28 | grandfather, meter | מד אור? נראה מה הוא אומר על הספסל שלי. |
| 29 | grandfather, after part 4 | כבר חצי שנה לא ישבתי בשמש. תודה. |
| 30 | grandfather, after part 1 | מחפשים אור בעיירה? תבדקו גם ליד הספסל שלי. |
| 31 | neighbour, torch | פנס? רק שלא ייכנס ישר לעיניים. |
| 32 | neighbour, small mirror | מראה קטנה? תזהרו לאן מכוונים אותה. |
| 33 | neighbour, meter | מה המספר? אצלי בבית חשוך בבוקר. |
| 34 | neighbour, after part 4 | אור בכיכר! רק תכוונו בזהירות, שלא יסנוור. |
| 35 | neighbour, after part 1 | קר היום. טוב שמישהו חוקר את האור. |
| 36 | engineer, torch | פנס מאיר בקו ישר. מה שעומד בדרך חוסם אותו. |
| 37 | engineer, meter | מד אור מראה כמה אור יש בכל מקום. כדאי למדוד גם כאן. |
| 38 | engineer, after part 4 | המראות על ההר מחזירות אור לכיכר. הזווית שלהן קובעת לאן. |
| 39 | engineer, after part 1 | מצאתם מה מאיר בעיירה? עכשיו נבדוק מה מאיר בעצמו ומה רק מחזיר אור. |
| 40 | café owner, after part 4 | שמעתי שיש אור בכיכר. תודה לכם! |

Notes for Nitzan: lines 4, 10, 14, 26 and 38 state the game's own rule (a mirror only returns light; a torch lights but does not warm; warmth comes from sun or mirror, `life.json` `sq.warmFrom`). Check them against the lesson wording. Line 24 (grandfather warmed by light) is right for the small mirror or a patch; when only the torch lights him, the picker should skip it and the fallback or line 26 applies.

## For the builder (round 9)

**Where the choice is made today.** `C:\Dev\rjukan-light\src\open\pick.js`, function `click(p)`, the villager branch, lines 150 to 159:
- line 155: grandfather: `say(p.id, plain('r6b.hi.grandfather'))`
- line 157: engineer and café owner: `say(p.id, plain('r6b.hi.' + p.id))`, then walks to the door and enters the room
- line 158: everyone else: `say(p.id, plain('r6b.hi.' + p.id))`
The approach greeting at `sqframe.js:192` uses the same key (once per visit). Leave it.
There is already a hook pattern: line 140, `api.onMirror?.(p.id)`, set by `sqbig.js`. A matching `api.onPerson?.(p.id)` that returns a content key (or nothing) before line 152 would keep `pick.js` free of game state.

**Which state is readable at that moment**
| State | Readable now? | Where |
|---|---|---|
| holds torch | yes | `day.tools.held === 'torch'` (`tools.js:197`; `sqlife.js:96` copies v3's torch into it) |
| holds small mirror | yes | `day.tools.held === 'mirror'` |
| holds meter | yes, but not from `day.tools`: v3 holds it. Use `parent.__swHeld?.()`, which gives 'meter', 'torch' or null (`sw.js:36`, read in `sqlife.js:93`). `sqlife.js:99` puts the valley's own tool away when v3 holds the meter | |
| light at the person | for the six people with minds, yes: `minds[id].light` ('sun', 'mirror', 'torch', 'shade'), refreshed every 0.5 s (`sqlife.js:114, 145`), only while they are on the road. For the engineer and café owner: no | |
| small mirror vs big patch | not from `.light` (both say 'mirror'). `light.at(...)` also returns `source`; `sq.kindOf` in `life.json` maps source to 'hand', 'torch' or 'mirror'. `sample()` throws the source away: keep it | `light.js:110-115`, `sqlife.js:114` |
| dazzled | yes, operator and neighbour only: `minds[id].act === 'shield'` and `holdUntil > T` (`sqlife.js:183`) | |
| after part 1, after part 4 | yes: `LF.p1`, `LF.p4`, also `LF.finds` 0 to 7 (`sqframe.js:160-161`, filled from v3's `story`, `sw.js:28`). `sqframe.clock` (line 219) exposes only `m, p1, finds`, not `p4` | |
| after part 2 / part 3 | **no**. v3's `story` carries only `finds`, `p1`, `p4`. Add `p2` and `p3` from `st.partsDone` at `sw.js:28` and in `LF.enter` | |

How the picker reaches `LF` and `minds` today: only through the probe object `window.__sqLife` (`sqlife.js:236`). Use the `onPerson` hook above and have `sqlife.js` set it, since it already holds `LF`, `minds`, `tools`.

**Smallest data shape.** One new table in `C:\Dev\rjukan-light\src\data\life.json`, next to `sqReactions`, read by one generic picker (no person's name in code):
```json
"sqTalk": [
  { "id": "SQT_BAKER_MIRROR_LIT", "who": "person:baker", "light": "hand", "key": "x.baker.1" },
  { "id": "SQT_BAKER_P4",         "who": "person:baker", "progress": "p4", "key": "x.baker.2" },
  { "id": "SQT_KIDS_PATCH",       "who": "person:kids",  "light": "mirror", "key": "x.tag.1" },
  { "id": "SQT_NEIGH_DAZZLED",    "who": "person:neighbour", "light": "dazzled", "key": "x.complain.1" },
  { "id": "SQT_ENG_MIRROR",       "who": "person:engineer", "hold": "mirror", "before": "p1", "key": "r5.job.ws.ask" }
]
```
- fields: `who` (game id), optional `hold` (torch, mirror, meter), `light` (dazzled, hand, torch, mirror = big patch), `progress` (p1, p4; later p2), `before` (p1: the row only counts while part 1 is not done), `key` (content key under `open.day.`, text read from `content/rjukan.content.json`; v3's two p2 lines would need their own content keys first)
- order of the rows is the priority (first match wins); no match gives `r6b.hi.<id>`
- a new line from Nitzan later is one more row, no code change
- the 10 rows with a line are listed above: baker x3, kids x1, neighbour x1, engineer x1, café owner x4 (torch, mirror, meter, after part 1)

**Order to decide a row** (matches the situation order at the top): dazzled, lit by her light, in a big patch, torch, small mirror, meter, after part 4, after part 1, fallback. Café owner and engineer: the progress rows come first, and the "holds" rows apply only before part 1.

## Counts
- People: 8 clickable (6 with minds, 2 in doors). Brief said 7.
- Situations considered: 50.
- With an existing line: 10 (baker 3, kids 1, neighbour 1, engineer 1, café owner 4). Two more (plumber and kids after part 2) have a V3 line but cannot be read yet.
- Gaps: 40, each with a proposal above.
- Lines I looked at and rejected for the wrong promise: plumber `x.scooter.ask`, operator `x.dazzle.op`, grandfather's glove lines.
