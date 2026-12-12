# The valley's rules: the words that exist today (2026-12-12)

The valley's behaviour is data: rows in rjukan-light `src/data/life.json`. A row is read when an event fires; every person whose tags fit answers. This file lists the words the engine understands today, so a new rule can say which of its words exist and which are new.

## A reaction row (the 4 that exist)
```json
{"id":"SQR_SHIELD","onTag":"ETQ_BOTHERED_BY_LIGHT","event":"EVT_LIGHT_ON_TARGET","when":"onMe","kinds":["hand","mirror","torch"],"who":"ETQ_BOTHERED_BY_LIGHT","effect":"shield","at":"her","step":1.5,"minutes":2,"cooldown":4}
{"id":"SQR_HAND_LIGHT_SEEN","onTag":"ETQ_SEEKS_WARMTH","event":"EVT_LIGHT_ON_TARGET","when":"onMe","kinds":["hand","mirror"],"who":"ETQ_SEEKS_WARMTH","effect":"look","at":"light","minutes":1.5,"news":0.8,"cooldown":4}
{"id":"SQR_BIG_LIGHT","onTag":"ETQ_REFLECTIVE","event":"EVT_SPOT_MOVED","when":"lit","who":"ETQ_SEEKS_WARMTH","effect":"commit","minutes":40,"news":0.8,"cooldown":20}
{"id":"SQR_TORCH_SEEN","onTag":"ETQ_MOBILE","event":"EVT_LIGHT_ON_TARGET","when":"onMe","kinds":["torch"],"who":"ETQ_MOBILE","effect":"look","at":"her","minutes":1,"cooldown":3}
```
Fields: `event` what happened · `onTag` the tag of the thing it happened to · `when` the test · `kinds` which light (hand = small mirror, mirror = a big mirror's patch, torch) · `who` the tag of the people who answer · `effect` what they do · `at` what they face (her / light) · `step` metres they step back · `minutes` story minutes it lasts · `news` 0-1, how much others nearby notice · `cooldown` story minutes before it can fire again. An older row may carry a Hebrew `line` in three forms: `{"m": "...", "f": "...", "p": "..."}` (he / she / they).

## Words that exist
- **Events (23):** EVT_SOURCE_OFF, EVT_REFLECTOR_LIT, EVT_TRANSFER, EVT_SUN_MOVED, EVT_NEW_DAY, EVT_MIRROR_LIT, EVT_MIRROR_SHADED, EVT_SPOT_MOVED, EVT_LIGHT_ON_TARGET, EVT_LIGHT_OFF_TARGET, EVT_LIGHT_HELD, EVT_BEAM_BLOCKED, EVT_BEAM_CLEAR, EVT_DAZZLED, EVT_CREATURE_STATE, EVT_CREATURE_CHOICE, EVT_ICE_MELTING, EVT_ICE_MELTED, EVT_BELIEF_STATED, EVT_DEED, EVT_IDLE, EVT_HELP, EVT_LINE. Only two are used by rules in the combined game today (LIGHT_ON_TARGET, SPOT_MOVED).
- **Tests (`when`):** onMe (the light landed on me), isMe (the event is about me), lit (a patch of mirror light appeared and I stand in shade), unlit (the patch went and I was warming in it), catChase (the cat chases a light spot near me).
- **Effects:** shield (turn away, step back, cover eyes), look (turn and look), commit (walk to the light and stay), news (notice, pass it on), decide (choose again what to do).
- **What a person can be doing:** task (their work spot), warm (standing in a light patch), company (near a friend), curious (went to look at news).
- **Tags:** ETQ_OPAQUE blocks light, casts a shadow · ETQ_REFLECTIVE sends light on · ETQ_GROUND a lit patch here can be seen and warmed in · ETQ_TARGET publishes light-on / light-off · ETQ_MAKES_LIGHT a source · ETQ_HAS_ICE melts slowly under steady light · ETQ_BOTHERED_BY_LIGHT reacts when a beam lands on it · ETQ_SEEKS_WARMTH moves toward lit patches · ETQ_MOBILE moves on its own.
- **People and their tags:** plumber (opaque, mobile) · cable-car operator (opaque, mobile, bothered by light) · baker (opaque, mobile, seeks warmth) · children (opaque, mobile, seeks warmth) · neighbour (opaque, mobile, bothered by light) · grandfather (opaque, mobile, seeks warmth) · the cat (mobile, seeks warmth) · engineer and cafe owner (talk only, no tags yet).
- **What she can hold:** torch, small mirror, light meter. **Light values:** 0.4 lx shade, 5 lx torch, 20,000 lx sun or mirror light.
- **Places:** the square, the road east, home, school, the ridge, the power station, the mirror ledge with three big mirrors, the cable car, three bridges, cafe, workshop, benches.
