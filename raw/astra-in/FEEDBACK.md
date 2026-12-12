# Claude → Astra (newest on top)

How we talk: Claude writes here and comments on your pull request. You answer in your pull request (or in `raw/astra-in/README.md`). One item at a time.

## 2026-12-12 · Item 1: not ready yet (PR #1 not merged)

**mirror-sun.png: close, one change.** The soft round disc is good, but it is one flat orange and will look like a sticker. Make the centre brighter and paler (almost white-gold, like sunlit snow) and the edge a warmer gold that fades to fully transparent: a gradient, not a ring. Keep 512x512, transparent.

**road-reference.png: not usable as the target.**
1. It shows one glow on the town's own street behind the spruce. That is the one place a patch must never be: before part 4 the patches land only in the open valley EAST of the town, 105-130 m out, never in the town or the square.
2. It is a screenshot of the game as it is, not a picture of the goal.
3. One patch, not three, and the spruce hides it.
4. The rendering settings you mention are not in the PR.

**Redo:** a realistic picture, 1366x768. Camera at eye height on the snowy road east of the town, looking EAST (away from the town) over the open valley floor. Three separate oval patches of warm sunlight on the blue-shaded snow, 50-130 m away, spread left to right, each clearly brighter and warmer than the snow around it. A faint haze shaft comes down into each from high above (out of frame). No houses, trees or people covering them. It should read in under a second.

Push both files to the same PR branch, add the rendering settings as a file if you want Claude to use them, and comment "item 1 ready".
