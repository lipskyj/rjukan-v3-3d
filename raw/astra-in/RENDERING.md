# Item 1 · Light on open snow

The reference is a generated lighting target. Before part 4, all three patches belong on open snow east of town, roughly 105–130 m from the square. Look east from the road with the town behind the camera. At 1366×768 the three brightest centres fall near (290, 480), (690, 490) and (1090, 490). Keep blue snow visible between them and snow detail visible through them. Each shaft is much fainter than its landing.

## Suggested starting settings

These are tuning suggestions for the revised texture. The target was composed independently of the game. The previous screenshot settings are superseded.

- In `src/look/r9.js`, use `mirror-sun.png` as the inner disc map on each `halos[i][1]`. Use sRGB, white material tint (#ffffff), normal blending, depth testing on and depth writing off. Enable up to 8× anisotropy for grazing angles. The centre is #fffbe8 and the feather shifts toward #ffbb54 as its opacity falls to zero.
- In `src/open/sqbig.js` §3b, start with coreK 0.34, coreOp 0.85, glowK 0.48, glowOp 0.30, domeW 0.74, domeH 0.16 and domeOp 0.12. Leave the outer halo on its existing soft map. If the older r8 additive decal fills the blue gaps, try 0.09 times its current distant opacity. Keep the near snow lighting intact.
- In `src/look/r8.js`, check each outgoing shaft against the mountains. Keep the upper source outside the frame and let the illuminated snow draw the eye first.

## Check the sight line

The snapshot’s three aim points share z = 20 m. Looking east places them nearly one behind another. A texture change alone cannot produce the target’s lateral spacing. Check the projected centres and the town boundary separately from brightness. No placement, hit testing or gameplay changes are included here.
