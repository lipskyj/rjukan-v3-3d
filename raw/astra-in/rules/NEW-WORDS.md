# Proposed vocabulary for rules 01

| Word | Meaning | Rows |
|---|---|---|
| ETQ_POWER | The power station’s inspection gauge is a light target and a reaction recipient. | SQR_POWER_DETAIL, SQR_POWER_SHADE, SQR_GAUGE_CHECK |
| ETQ_CABLE | The cable car’s route plate is a light target and a reaction recipient. | SQR_CABLE_DETAIL, SQR_CABLE_SHADE, SQR_ROUTE_CHECK |
| ETQ_LEDGE | Each mirror frame on the ledge has its own alignment scale that receives light events. | SQR_LEDGE_DETAIL, SQR_LEDGE_SHADE |
| ETQ_BRIDGE | Each of the three bridges has its own deck surface that receives light events. | SQR_BRIDGE_DETAIL, SQR_BRIDGE_SHADE, SQR_CROSSING_CHECK |
| reveal | Show the target’s existing surface detail under incident light until the last qualifying beam leaves. | SQR_POWER_DETAIL, SQR_CABLE_DETAIL, SQR_LEDGE_DETAIL, SQR_BRIDGE_DETAIL |
| fade | Restore the target’s ambient appearance when no qualifying beam remains. | SQR_POWER_SHADE, SQR_CABLE_SHADE, SQR_LEDGE_SHADE, SQR_BRIDGE_SHADE |
| ETQ_ENGINEER | Register the engineer as a reaction recipient with position and facing. | SQR_GLARE_WITNESS, SQR_GAUGE_CHECK |
| ETQ_HOST | Register the café owner as a reaction recipient with position and facing. | SQR_WARM_WITNESS, SQR_CROSSING_CHECK |
| EVT_PERSON_ACTION | Publish the actor, tags, position and action once on entering a sustained action, excluding looks and news. | SQR_WARM_WITNESS, SQR_GLARE_WITNESS, SQR_FRIEND_RETURN, SQR_CURIOUS_WITNESS, SQR_WARM_WATCH, SQR_GLARE_WATCH |
| nearOther | Match another visible person within 8 m doing the specified action, excluding the responder. Face the actor by default. | SQR_WARM_WITNESS, SQR_GLARE_WITNESS, SQR_FRIEND_RETURN, SQR_CURIOUS_WITNESS, SQR_WARM_WATCH, SQR_GLARE_WATCH |
| action | Required action of the event source at entry, using the existing activity names. | SQR_WARM_WITNESS, SQR_GLARE_WITNESS, SQR_FRIEND_RETURN, SQR_CURIOUS_WITNESS, SQR_WARM_WATCH, SQR_GLARE_WATCH |
| ETQ_CAT | Route these rows to the existing town cat controller, only when the cat is present. | SQR_CAT_FOLLOW, SQR_CAT_SUN, SQR_CAT_REST |
| nearSpot | Match a reachable ground spot within 4 m of the cat, using the live hit point. Recheck on range crossings even on the same terrain. | SQR_CAT_FOLLOW, SQR_CAT_SUN |
| lostSpot | Match loss of the particular ground spot the cat is following, including a spot moving out of reach. | SQR_CAT_REST |
| pursue | Use the existing cat chase motion to follow the selected spot until lost. | SQR_CAT_FOLLOW |
| bask | Walk the cat to the selected patch and settle in it while it remains lit. | SQR_CAT_SUN |
| settle | End the cat’s pursuit or basking and sit at the current safe position. | SQR_CAT_REST |
| nearTarget | Match a visible target within 12 m of the responder and supply its position for the look. | SQR_GAUGE_CHECK, SQR_CROSSING_CHECK, SQR_ROUTE_CHECK |

## Integration checks

- Append after the four sqReactions, ahead of the preview rows. Keep the specific tags ahead of mobile fallbacks. CHASE_WATCH includes news so a first match still carries the older curiosity effect.
- For each station surface, bind its own targetGame to its recipient ID for onMe. Publish on first illumination and off on last loss across sources. Use the target position for nearTarget. Only people answer that test.
- For the cat, supply the actual spot position and source on EVT_SPOT_MOVED. Track one source at a time, release it before acquiring another and reuse the existing chase controller.
- For social looks, emit one event per action change. A look never emits an action change. New recipients need a world position before activation.
