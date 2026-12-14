# Rjukan • The Winter Sun

Open Rjukan.html in desktop Chrome or Edge with WebGL enabled. The game runs offline. For progress to carry over, use the same file path and browser profile with local storage enabled.

## Play

Open **Start here · Guide** for the original introduction film, the objective, and your next options. **Traditional lessons** pairs the original Hebrew concept films with English explanations and optional field activities. Watching pauses the game and does not award progress; the same predictions, explanations and mirror controls apply.

Choose **Watch a demo** to see Ingrid test light, explain all three ideas to Thor, and switch on the tracking mirrors. The walkthrough skips the long routes between some scenes; Pause/Resume lets you read the commentary. **Stop demo** lets you explore the demo session, and **Return to my game** loads your separate saved progress. Demo sessions do not save. Run `node demotest.cjs` with Chrome installed to test the guide and walkthrough.

Move with WASD, hold Shift to run, and drag or use the arrow keys to look. E interacts. J opens the story journal. M toggles sound. R recalls Ingrid and her snowmobile to town.

B opens Dispatch. Select a job with the mouse. Gold marks the active destination, orange marks the snowmobile and mint dots show the locals. The radar stays north up. Follow the lamps to the central bridge. The west crossing lies behind the bakery. Use E at a camera mark to capture your current view. Scroll down in Dispatch to see the latest six shots and select one to download it.

F mounts or dismounts the snowmobile. W accelerates, S reverses, A and D turn, and Space brakes. Stop before dismounting. The town speed alert drops when you slow down. A full alert costs a fine. Ridge rally gates register automatically on the snowmobile. At the summit, brake, turn around with A or D, then descend to the bank.

Finish the mirror story to unlock the postcard job. Jobs refresh at the start of each day. The hotel option in Dispatch advances to the next morning when no job is active.

## Rebuild

Keep these source files together in their own folder. From that folder run the following with Node.js and npm installed.

    npm ci
    node build.cjs

The builder writes ../outputs/Rjukan.html relative to that folder. The HTML embeds Three.js, game data and the image assets. Keep the generated `films/` folder next to the HTML for offline video playback; the guide text and game still work if that folder is missing. No web server is required. The first npm install needs access to the package registry.

## Change the simulation

Edit world.json, rebuild and reload the HTML. The map uses metres with +x east and -z north. Each real second advances one game minute while playing. Dialogue and Dispatch pause the simulation.

- places maps each checkpoint name to [x, z].
- jobs contains unique ids, names, clients, descriptions, reputation gates, pay and ordered steps. Each step contains a place id and an interaction label. An optional third value "photo" saves a shot. Set photo to true on the job for all steps, ride for automatic snowmobile gates, story for a story completion gate, or seconds for a timer after the first stop.
- routines contains one route each for Astrid, Eirik and Liv. Each point is [minute of day, x, z]. Repeat coordinates at a later time to wait. Travel interpolates between points, so keep routes clear of buildings.
- weather sets visibility, lighting, wind and traction. Traffic uses two straight lanes on the south road. Vehicle speed is in metres per second. The town limit is in kilometres per hour.
- Wallet and start apply to a fresh game. Change saveKey in game.js for a new save slot after incompatible changes to jobs or places.

game.js contains rendering, input, simulation and story logic. template contains the HUD. The graphics use generated image backdrops and procedural 3D scenery. The reactive residents in the festival square use rigged Quaternius GLB characters with idle animation, loaded through Three.js in `villagers.js`. The GLBs are embedded in the offline build; see `models/sources.json` for credits and licenses. The layout is condensed and fictionalized.

The optional smoke test uses installed Chrome and Playwright. Run node simtest.cjs from the source folder. It builds a separate instrumented check.html and writes test screenshots locally. It moves between checkpoints programmatically and exercises rewards, driving, penalties, expiry, reload and the next morning.

## Conversations

Walk up to Astrid, Eirik or Liv and press E. Where prompts overlap, T talks to the other nearby local. Click a response, use its number, or navigate with arrows and E. Esc leaves. J records clues and progress. Ask Astrid about the photograph to start The Accordion Player. You can also accept jobs directly from the people who offer them.

Edit dialogue.json for greetings, personal exchanges, job offers and journal notes. Entries follow the same character order as routines. The two response branches each store Ingrid’s line, the immediate answer and the remembered greeting. mystery.json holds the sequence of speakers, choices and outcomes for the photograph story. Rebuild after editing.

## Toolkit and light bench

Open Rjukan.html for the town. Borrowed-Light.html is a second entry file for the same game that starts at the workbench on a fresh save. Use one file consistently, since browser storage for local files can be separate.

Look for the gold glints, approach a tool and press G to grab it. K opens the bag and tracking menu. Use H to toggle the torch after collecting it. E talks to a local, Q inspects a lamp. Collect the parts in any order. Speak to a resident about a lamp before or after finding parts, or go directly to it. When the right tools are available, adjust the live lamp and fasten the fitting. Return to the resident for a referral. Tools are reusable. Paid jobs override other tracking until completed or cancelled.

L opens the wooden light bench near the start. Use the numbered controls or click the equipment. Select Meter and click the tabletop to sample a point. E saves a reading and J opens observations. In the journal, pin a prediction before the next reading or restore a saved experiment. Esc steps away. The practice clock is independent of the story clock. The bench uses a simplified 2D ray model rendered on a 3D surface and measures relative beam intensity. Lamp repairs use separate alignment, focus and diffusion settings. The tools work in the authored interactions, with no general-purpose construction or arbitrary inventory crafting.

toolkit.json defines five tools, their positions and uses, and three local requests with required items, dialogue, referral and adjustment settings. Coordinates use [x, z, optional shelf height]. Requests match the order of the three residents. The test command node geartest.cjs uses Chrome, scripted player positions and in-game controls to check collecting tools, dialogue, adjustments and persistence.

## The frozen photograph

L opens the light bench in the square. The free-play mode is always available. For Liv’s challenge, make a prediction and test the setup for up to 18 simulated seconds. Observe the path of the rays, exposure and thawing. Try another hypothesis or adjust during the trial. J opens the journal. Export includes the hypothesis, initial and final settings, time illuminated, peak reading and outcome. Bring the print to Liv and press E at her exhibit by the café.

The ice, brass catch and film case are fictional. A simplified game rule increases thaw progress when the light arriving at the catch exceeds a cooling term. The relative units are illustrative and the clock is accelerated. There is no conversion between the meter and actual time to melt ice. The winter history follows Visit Rjukan’s account at https://visitrjukan.com/en/p/the-giant-sun-mirrors-in-rjukan/ . The displayed print is an AI-generated illustration for the story.

Hold Shift to run and press Space to jump on foot. Some benches and tool chests support landing. Drag to look around. U hides or restores the HUD for exploration. F mounts or dismounts the sled. While riding, Space brakes. Stop to pick things up, talk and inspect lamps. Each tank lasts about 25 seconds of powered movement in simulation time. At idle or while braking it uses no fuel. Use V at a red can stand by the hotel, north bank, lookout or summit to pack one spare, then V near the sled to refill. A stopped rider can refill directly at a stand. K can mark the nearest fuel.

Run node playtest.cjs with Chrome installed to test motion, fuel, the failed and successful experiment, delivery, exhibition and save restoration. Like the other tests it uses a temporary instrumented build, simulated time and scripted positions. All game assets are embedded into the two offline builds. Additional image files include the panoramic horizon, material atlas and exhibition print.

## Road radio and the morning post

Start in Rjukan.html. Ingrid is the first-person player. Press R to return to the square on an existing save. F mounts the snowmobile. Press N to start the 24-second breakfast run. Ride through five pairs of flags in sequence, steering uphill after the bridge. Each restored sign lights one gate in green and adds 10 kr to the next run. The best completed time survives reloads. This route is independent of Dispatch.

N also lets you call residents about trail repairs. On foot you can use the brass torch instead of riding. Face a sign within ten metres from the south, then press X. Pick an idea if you want and select Aim at sign. Stay still for paired readings. Press P to save, H to switch the beam, Z to change the fitting, and X to return to the conversation. A resident can mark missing tools. Signing off on a repair needs matching evidence and the correct fitting. A prediction can be revised before the installation. The demonstration parts belong to each test station. Ingrid uses her own reusable toolkit to install a permanent version.

* At Bakery turn, compare the same reflector with the source on and off. Install a powered beacon for pedestrians.
* At Måna crossing, test the straight tube, double power and a tilted mirror. Compare the first and third readings. Collect the pocket mirror and clamp.
* At North fork, compare frosted glass with the stone shutter and clear glass. Check edge clarity separately from light level. Collect the clear lens for installation.

The game uses simulated light units. Sign response uses heading, source, distance and the selected fitting. It models a narrow beam inside a shielded test rig. It does not compute ambient lighting, occlusion or full optical scattering.

## Local evidence

Open N and select Review field notes, then export JSON. The save retains the latest 500 events and 40 readings per sign, plus the most recent matched pair. The export includes the sign definitions and choice labels, bench notes and thaw trials. It can include free text from the bench journal. Review before sharing. No remote analytics service is connected.

Use patrol.events in sequence order. Times are active gameplay seconds and exclude menus. For each site, compare predict and revise events with measure, compare, hint and install. Choice indexes are zero-based in the station ideas array. A prediction recorded after a test is a retrospective choice. Missing predictions remain null. A repair shows that the player produced a working setup. It does not establish what the player understood. Ask how their explanation would carry over to a different sign or the mountain mirrors.

route.json contains station and gate positions, needs, labels, dialogue, prediction options, payouts and time limit. Physics, matched comparisons and rendering for the three station types live in the patrol section of game.js. world.json controls schedules and the existing jobs. Adding a new kind of apparatus requires code.

Run node routetest.cjs to exercise all three repairs, a revision, invalid and valid comparisons, the five-gate drive and persistence. The test positions players for object interactions and drives the route with simulated steering and throttle. Run node releasetest.cjs after building to check the actual HTML with browser inputs and validate a field-notes download. Run tests sequentially.

## The winter festival

Ingrid is the first-person player. Press I to hear Thor or click his opening line. Give him an idea in your own words or use a suggested reply. Your choice can mark a lead. Every location stays open. I returns to the story and J opens the journal. E talks to people. Use C at a festival object. Follow the prompts on foot.

The source story in flow/content/p1.json through p4.json and end.json in lipskyj/rjukan-v3-3d inspired this adaptation. The opening question, the mountain troll, the grocer’s pipe, the festival lanterns and the comparison with the first idea come from V3. The world reacting to light comes from the Round 8 brief. Bringing daylight to a festival portrait and lighting two locations after sunset are original story goals. Thor, Lars, Solveig, the grocer and the plumber speak through text. Astrid, Eirik and Liv appear in the world. The story compresses geography, time and the optical behaviour of the mirrors. Historical background follows Visit Rjukan’s account of the 1913 idea, Krossobanen in 1928 and the three mirrors in 2013.

### Example paths for playtesting

- Try the grocer first. G picks up the brass torch at the workbench and the clamp by the bridge. H turns the torch on. At the broken pipe, C tries a narrow beam, then a wider beam, then helps the plumber. The narrow beam misses the opening. Some rays from the wider beam pass through the crack. The comparison is scripted. Ice from the repair goes in the bag.
- Try the festival bench near the café first. Move the candle with Z. C offers placements. Watch what happens if you try an unsuitable shell. The children let Ingrid try the shells even before she has material for the installations. The clear shell lights the steps, while the cloudy shell gives softer portrait light. The lanterns remain in town.
- Go directly up the ridge. Turn each mirror with E. The patches appear separately. Once all three meet, leave the motors off and see the light move through Liv’s camera. C reopens the tracking choice on the ridge. Turn on tracking and step into the square. E near the middle takes a staged group photo. B opens the album in Dispatch. You can keep working on the lanterns after this.
- N opens Road Radio with optional requests. F rides the sled. The frozen photograph at the workbench is a separate historical side story.

festival.json defines the story’s opening, leads, dialogue and materials. The festival section of game.js handles interactions and persistence. N → Review field notes → Export includes festival state and festival.* events, including optional original writing and follow-up reflections. A student who skips the opening can still reach the square. Do not interpret a missing idea as an error.

Run node storytest.cjs for the pipe, lantern, tracking, photo and reload path. Set the environment variable RIDGE to 1 for the mirrors-first variant. Tests use scripted positions and time steps. They check functionality and do not measure learning.

Rjukan-Festival.html uses its own save slot. Keep the filename to continue the new story. The updated Rjukan.html continues existing progress. Run node festivalrelease.cjs to verify a typed idea, reload and evidence export against the separate festival build.

## Controls, toolkit and models

Press ? (the slash key) or click Controls to pause the game and try the keys. Actions are grouped by context. Press K to switch to the toolkit. Esc returns to play. Each card renders the corresponding pickup model and can be turned by dragging. Select Track tool to mark an uncollected tool, then use G nearby. The torch card toggles the light. Collected fitting cards can direct you to a relevant lamp request. Repairs & fuel opens the detailed tracking menu.

A dialogue shows at most four numbered replies together. Use 1–4 or select a reply with the mouse. Use left and right to browse additional topics when arrows appear. Up and down change the selected answer. Enter confirms. Thor also accepts original writing saved with Enter. The radio directory and journal are navigation menus.

The yellow generator near the bakery is interactive. Approach on foot and press C to toggle the festival string lights. The lantern stays on a separate source. Events are recorded in the same local export as other festival interactions.

The ten GLBs in models/ came from the AMIT shared library. Its catalog lists these Poly Haven assets as CC0. models/sources.json includes the original URLs and hashes. The build embeds the binaries so the offline version needs no server. props.js loads them with the Three.js GLTFLoader and MeshoptDecoder. This build uses the vice as the mounting clamp, and uses the picture frame with different materials for the clear and frosted samples. The optics are simulated separately from the models. The mirror surface does not provide a live camera reflection.

| Visual check | Result |
| --- | --- |
| Scanned props | Flashlight, mirror, vice, frame, lantern, generator, chest, bench, bucket and festival table rendered in four views. |
| Runtime previews | Five cards use the pickup geometry. The vice is fixed in its rest pose for portability. |
| Purpose-built geometry retained | The interactive sled and gauges, pipe, test rigs, ice shells, ray paths, signal boards, architectural scenery and mirror mechanisms still use game geometry. This allows moving or illuminating their parts and preserves the driving controls. |
| Characters and backdrop | Existing photographic people and landscape remain in use. |

Run node paneltest.cjs to check the offline HTML with Chrome, including keyboard practice, model visibility, toolkit actions and reply limits. The story test also checks the generator.

## Version 2 changes (festival build)

- E now does every "use" action when nobody is nearby to talk to: the festival objects (pipe, lantern bench, generator, tracking motors), packing a tool and inspecting a lamp. C, G and Q still work. Pressing E at nothing says so.
- Story lines from Thor and the locals stay on screen until you press Enter, click "Got it", walk away or a new line replaces them.
- Players predict before the pipe test (narrow and wide beam) and before the lantern readings. The readings stay hidden until they guess. The result shows "You guessed: … ✓ / ↺". Predictions go into the field-notes export as festival.predict.
- The first miss on a sun mirror names where the light landed. The up/down hint comes on the second miss.
- Each entry file has its start point and save slot built in (window.RJ_ENTRY), so renaming a file keeps its progress. The file name check still works for older copies.
- The field-notes export marks the session as "team" or "student".
- AMIT review kit: node team.cjs writes ../outputs/Rjukan-Festival-team.html with the kit and amit-connect.js. python release.py ../outputs/Rjukan-Festival-team.html <class.html> makes the student copy. Scenes 1–7 (opening, Thor, pipe, lantern bench, mirrors, square photo, reflection) and autofills 2Q1–7Q1.
- game.v1.js, build.v1.cjs and storytest.v1.cjs are the version 1 files.
- valley.inc and stations.json (valley map, Krossobanen, Lars and Solveig experiments) are still not in the build.
- releasetest.cjs fails on version 1 too: it expects the start screen from before the festival.

## Version 3: the valley joins the festival story

- O opens the valley map (M stays sound). Pick a place, then Mark route or Walk. Click the radar for the same map.
- New places: a third (east) bridge, Lars on the east bank, Solveig on the south ridge (walk through the gap in the house row south of the square), the Vemork power hall, the lookout, Gran's note at Ingrid's home, and the Krossobanen cable car between the west bank and the mirror ledge. E uses all of them.
- Krossobanen: press Space when sunlight comes through the window. Solveig: move the stone so the shadow tip reaches the peg. Lars: choose an ice thickness that reaches the peg and still leaves 34 light units.
- Each finding is stored in state.valley.found (ride, solveig, lars, power, lookout, ridge) and logged as festival.valley. Thor comments on each one, offers the ones not yet found as leads (I), and Thor's opening has a fifth idea, the cable car. The closing reflection offers one answer per finding, and Astrid's ending mentions Lars and Solveig when both experiments are done.
- The valley module is now part of game.js (after the festival section). valley.inc is kept as the same text for reference. valley.v0.inc, stations.v0.json, festival.v2.json, template.v2 and game.v2.js are the earlier files.
- Tests: VALLEY=1 node storytest.cjs runs the map, both experiments, the cable car, the overlooks and the ending. festivalrelease.cjs has longer timeouts for slow machines.
- Review kit: scenes 8–12 (map, cable car, Solveig, Lars, Vemork) and autofills 9Q1–12Q1. Build b2.
- The south ridge and Vemork use simple block scenery. Geography is compressed, as elsewhere.

## Version 4: the challenge runs the game

- **Goal bar (the "lighthouse").** Always on screen: "Light the square before dusk", the three ideas, the mirrors and a countdown. Click an idea to see where to find it. Hint gives help in three steps: where, exactly what to do, what it means.
- **The three ideas** come from the V3 lesson texts (p1–p4.json): 1 sources and reflectors, 2 light travels straight, 3 clear, cloudy and solid materials. The mirrors are the finale. Evidence in the world makes an idea "ready"; the student then tells Thor (I) and answers one question. A wrong answer sends them back to look, never "wrong".
- **Finale.** The tracking motors stay locked until all three ideas are learned. Eirik says how many are missing and Thor shows the way.
- **Time.** The clock starts at 10:00 when the player first moves and stops in menus and on the cable car. Useful actions add time once each: tools, first talk with each neighbour, predictions, tests, valley findings, arriving at the next place, learning an idea. Wandering adds nothing. At 0:00 Thor holds the dusk back two minutes and gives a stronger hint; nobody is locked out. After 75 seconds with no progress Thor offers a hint by himself.
- **All of this is data** in challenge.json: goal text, minutes, ideas with their evidence, question, answers and hints, the finale, and the reward table (event, seconds, label). Evidence and rewards match rows of the event log, so new ones need no code.
- **In hand.** A packed tool shows in Ingrid's left hand; Y swaps it. The torch is in her right hand when lit (H).
- **Sound.** Generated background music (faster in the last 90 seconds) and spoken dialogue through the browser's text-to-speech. Sound turns on with the first key or click; M mutes everything, the Voice button turns speech off. Every line stays on screen as text. Voices depend on the computer.
- **Models in sandboxed viewers.** props.js now rewrites the textures inside each .glb as data: URIs and loads them through <img>, so no blob: URLs are needed.
- The export has challenge (time left, bonus, hints, extensions, misses, ideas) and challenge.* events.
- Tests: CHALLENGE=1 node storytest.cjs. Review kit build b3: scene 13 and autofill 13Q1 (tell Thor the ready ideas).
- Earlier files: game.v3.js, template.v3, festival.v3.json, props.v3.js, storytest.v3.cjs. challenge.inc is the same text as the challenge section of game.js.

## Version 5 · evidence model, light rules, living square

Backups of the version 4 sources sit beside the changed files (`game.v4.js`, `challenge.v4.json`, `template.v4`, `storytest.v4.cjs`, `amit-connect.v4.js`, `festival.v4.json`).

### Evidence-centered design (`evidence.json`)
- **Competency model**: three light ideas (sources and reflectors, light travels straight, clear / cloudy / solid) and one inquiry skill (predicts, tests, then revises). Each has three observable levels.
- **Task model**: every station and every found object logs actions tagged with the idea they give evidence for (`idea`, and `right` on predictions).
- **Evidence model**: `rules` in `evidence.json` turn a logged action into points on one competency. The estimate is the clamped sum, 0 to 100. Bands: below 35 not yet, 35 to 69 emerging, 70 and up secure. Change a weight or add a rule in the JSON; no code change is needed.
- `bkt.js` separately estimates knowledge from checked predictions, explanations and inquiry outcomes, with an observation count. Its assumptions are not calibrated student grades. A low estimate after observed answers gives an earlier hint. Older saves start with no observations.
- The point score drives the game: time earned per useful action (`timeFactor`), the hint level Thor starts from, and the mirror unlock (each idea must be explained and reach `unlock`, or be shown on a new object).
- The student sees "What have I shown so far?" (Thor's menu, the goal bar cards). The same page saves `Rjukan-evidence-<name>.json`.
- `outputs/Rjukan-Teacher-View.html` opens those files: one row per student, evidence behind each estimate, and a class board ("What our class found"). Source: `teacher-view.html`.

### Light rules and found objects (`light.json`)
- Every object has one tag: source, reflective, clear, cloudy or solid. `rules` says what light does at each tag. The light stand beside the lantern bench reads only the tags, so any object added to `objects` works without new code.
- Nine objects are spread around the valley. Three are needed by the lantern bench (candle, stone pot, cloudy ice). Farther objects pay more daylight; two are rare.
- Hands hold three things (`slots`). The pack shows the three slots and what the lantern bench still needs, so the trip is planned before the walk back. It also puts things down or sends them to the square by sled (offered anywhere outside the square). Whatever reaches the square waits on the delivery crate beside the light stand.
- At the stand: guess first, then test. Slide an object out of the line (straight lines), cover the lamp (source or reflector), or put a second object behind the first (what passes the first must pass the second).
- `finds` are small surprises, and they carry light tags too: which five exist and what each is worth is drawn once per save, and each one can be picked up and tested at the stand like any scripted object.
- `stalls`, `neighbours` and `moods` make the square react to progress: stalls open, neighbours come out, the locals greet you differently. The stand also lights the square directly, so an open beam brightens it and a blocked one dims it; the folk turn to the stand, their shadows swing, and one stall and one neighbour only come out while the beam is open (`beam`). The countdown shows in the world: the sky cools, the sunlit band on the north slope climbs away, a bell counts the last three minutes.
- `pair` holds the two-player prompts (Thor's menu, "We are two players").
- `practice.mjs` gives a 1-in-4 chance of extra daylight on a distinct experiment (up to three awards per game). Repeating an identical setting doesn't draw again. This is separate from both learning evidence and the surprise finds.
- Narration uses the browser’s English voices, preferring natural voices when installed or available online. Device support varies; dialogue stays visible as text.

### Checks
- `V5=1 node storytest.cjs` runs the new flows (objects, stand, gate).
- `node build.cjs && node team.cjs && python3 release.py ../outputs/Rjukan-Festival-team.html ../outputs/Rjukan-Festival-class.html` builds the team and class copies.
