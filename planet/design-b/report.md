# Planet design B: combinatorial invention. Screen report

Seeds: tuning used 7201–7204 only. The screen ran on 7201–7216. Seeds 7205–7216 were untouched by tuning and are reported separately.
Files: `world.mjs` (simulator), `tune.mjs`, `screen.mjs` (screen and exact Wilcoxon), `screen-results.json` (all raw numbers), `screen-log.txt` (timings), `posthoc-S16.txt` (post-hoc capacity diagnostic), `prereg.md`.

## Design in plain words

- **World.** A torus of 128×128 cells with 8 object slots per cell. Primitive objects (10 kinds) appear at random. Every object wears out (mean life 1500 ticks), so anything built has to be kept up.
- **Hidden chemistry.** Each type has one of 8 visible "kinds". Two types combine only if their kinds are compatible (a per-world 8×8 mask at density 0.5) and a per-world hash gate passes (17% of pairs that involve an invented type). The first time a working pair is tried, a new type is invented. That pair then always makes that type. Each invention adds new pairs to try, which is the adjacent possible.
- **Physical presence.** A fly can combine only types that have an instance within radius 2 of it. Capability is the set of invented types that physically exist, so the built world is the capability.
- **The flies' learning.** Each fly keeps a recipe book of triples it has seen work, plus success/fail counts over kind-pairs that guide exploration. With probability 0.5 a fly re-makes a recipe whose ingredients are at hand but whose product is missing (maintenance). Otherwise it tries the most promising local pair (exploration).
- **Inheritance.** A child copies its parent's book and kind-pair counts.
- **Increasing returns, and where they come from.** (i) Combinatorial: n types give about n² candidate pairs. (ii) Population grows with the built world: the carrying capacity is 400 + 0.3·C(t), so more existing artifacts support more flies. There is no exponent on skill.
- **Controls.**
  - NOLEARN: book and counts never update.
  - NOINHERIT: a child starts empty.
  - SHUFFLE: a child gets the same number of triples and the same count table, with the triples' ingredient types randomly permuted and the kinds permuted.
  - WIPE: every invented instance is destroyed every 2000 ticks. Primitives stay, and fly knowledge stays.
- **Run length.** 24 000 ticks, mean fly lifespan 600, so about 40 generations. Run time is 1–26 s per run; the maximum is 25.8 s, on FULL 7211.

## Definitions (fixed in `prereg.md` before any FULL curve was seen, unchanged)

- **C(t)** is the number of distinct invented types with at least one instance present at t. Checkpoints are T/6 … T with C(0) = 0.
- **G1** = C(T/3) − C(0). **G3** = C(T) − C(2T/3). **L5** = C(T) − C(4T/5).
- **Acceleration:** G3 > G1.
- **Plateau:** L5 < 0.5·C(T)/5.
- **Criterion 1:** acceleration and no plateau on at least 14 of 16 seeds (at least 7/8 of seeds for a subset).
- **Criterion 3, per control X:** FULL > X on C(T) and on G3, each by an exact one-sided paired Wilcoxon test with p < .01.
- **Criterion 2:** (a) WIPE stops the compounding; (b) the median FULL fraction of invented invention-inputs built before the inventing fly was born is at least 0.5.

## Changes made while resuming (all before the screen, on tuning seeds only)

1. **Capacity (requested by the orchestrator).** The smoke CFG (64×64×4 = 16 384 slots) ran FULL 7201 into the ceiling, with fill above 98% by t = 16k. I enlarged the world to 128×128×8 = 131 072 slots, 8× the capacity. I scaled the starting population (100→400), primitive supply (3→12 per tick) and birth cap (20→80) by the 4× area. To keep growth inside the bigger world I also changed kindDensity .3→.5, beta .5→.3 and maxAge 300→600.
   - On tuning seeds 7201–7204, the maximum fill was 0.31–0.48.
   - **This did not hold on the fresh seeds** (see Weaknesses).
2. **WIPE phase.** The wipe now fires at t ≡ 1 (mod 2000), not t ≡ 0. Before this change it fired just before the checkpoint in the same tick, which measured WIPE at its lowest point. Now every T/6 checkpoint is taken at the end of a full 2000-tick rebuild window, which is the setting most favourable to WIPE.
3. **Prereg addendum implemented.** The prebuilt fraction now counts invented inputs only. The old code counted primitives too.
4. **Checkpoint spacing.** Every 800 ticks, so that 4T/5 is a checkpoint.

## Results

### Summary

| | all 16 seeds | fresh 7205–7216 (n=12) |
|---|---|---|
| FULL: accel and no plateau | **15/16** (accel 15, no plateau 16) | **11/12** |
| FULL median C(T) | 4829 | 10 006 |
| FULL median G1 → G3 | 702 → 3272 | 784 → 8074 |
| FULL median L5 | 2559 | 7127 |
| median prebuilt fraction (FULL) | 0.94 | 0.93 |
| NOLEARN p(C(T)), p(G3) | 1.5e-5, 1.5e-5 | 2.4e-4, 2.4e-4 |
| NOINHERIT p(C(T)), p(G3) | 1.5e-5, 1.5e-5 | 2.4e-4, 2.4e-4 |
| SHUFFLE p(C(T)), p(G3) | 1.5e-5, 1.5e-5 | 2.4e-4, 2.4e-4 |
| WIPE p(C(T)), p(G3) | 1.5e-5, 1.5e-5 | 2.4e-4, 2.4e-4 |
| seeds where the control itself passes accel and no plateau | NOLEARN 1, NOINHERIT 3, SHUFFLE 3, WIPE 0 | NOLEARN 1, NOINHERIT 3, SHUFFLE 3, WIPE 0 |

Every p is the smallest value the exact test can give (2^-n). FULL beat every control on both measures on every seed.

### Median curves (C at 0, T/6, …, T)

| arm | all 16 | fresh 12 |
|---|---|---|
| FULL | 0, 383, 703, 1086, 1558, 2464, 4829 | 0, 400, 784, 1255, 1933, 3299, 10007 |
| NOLEARN | 0, 270, 336, 390, 385, 382, 391 | 0, 297, 416, 459, 493, 491, 500 |
| NOINHERIT | 0, 324, 426, 496, 500, 528, 560 | 0, 373, 529, 653, 658, 713, 748 |
| SHUFFLE | 0, 307, 404, 438, 429, 440, 440 | 0, 309, 476, 555, 595, 582, 593 |
| WIPE | 0, 219, 231, 243, 266, 260, 274 | 0, 230, 238, 269, 289, 274, 274 |

### Verdict

- **Criterion 1 (open-ended compounding): passes as defined.**
  - 15/16 seeds and 11/12 fresh seeds meet the threshold. Only FULL 7208 fails, a sparse-chemistry world that tops out around 260.
  - It is not clean: see the capacity problem below.
- **Criterion 2 (built world): (a) passes and (b) passes.**
  - (b) does not discriminate. The prebuilt fraction is 0.81–0.93 in every control too, because invented inputs are almost always older than the fly using them in any arm.
  - The real evidence for 2 is (a). WIPE keeps all fly knowledge yet stays flat (median C(T) 274 against 4829), so the books are worthless without the physical artifacts they name.
- **Criterion 3 (necessity): passes for all four controls** at the floor p on both the 16 seeds and the 12 fresh seeds.
  - The secondary "strict stop" (fewer than half of a control's seeds compound on their own) also holds for every control.

## Weaknesses (read these)

1. **The capacity ceiling was not removed on the fresh seeds.**
   - FULL on 7207, 7211, 7212 and 7214 reached 99–100% slot fill, and 7213 reached 0.85. On those seeds the last segment is compressed by capacity. 7211's L5 of 38 443 against a G3 of 97 195 shows the bend.
   - Saturation can only *lower* FULL's late growth, so it biases against criterion 1 and against FULL in criterion 3, not for them. All four saturating seeds still pass. But the orchestrator's requirement "never nears capacity" is **not met** on 5/12 fresh seeds.
   - A post-hoc diagnostic with doubled slots (S=16, FULL only, `posthoc-S16.txt`, not part of the screen) still saturated 7211 and 7214. The cause is structural: population ∝ built world and inventions ∝ population × pairs is a positive loop with super-exponential growth. Any finite world fills on the fast seeds.
   - This is lesson 1 (finite-time blowup) reappearing through population, not through a skill exponent.
2. **Huge seed-to-seed spread.** FULL C(T) ranges from 261 to 126 966. The world's random chemistry, through compatible-kind density and the gate draw, decides whether a seed is linear-ish (about 2k) or explosive (about 100k). The acceleration criterion is therefore met by very different curve shapes.
3. **Controls are not always flat.**
   - NOINHERIT and SHUFFLE compound on their own on the three richest seeds (7211, 7212, 7214), and NOLEARN on 7214.
   - On a rich enough world, the physical artifacts plus local trial and error carry enough to compound without inheritance or learning. So in those worlds the built world, more than inherited culture, is the engine.
   - The paired test still separates them by 1–2 orders of magnitude.
4. **WIPE's L5 is positive** (median 110). This is a phase artifact: 4T/5 = 19 200 is 1200 ticks after a wipe, while T is 2000 ticks after one. The gate uses C(T) and G3, which are both taken at end-of-window, so it is unaffected.
5. **The design was tuned to the smoke-run constraint by hand.** Seven parameters changed (listed above). All changes were made on seeds 7201–7204 only, before the screen.

## Estimate that a registered fresh final would pass

- **Criterion 3 and criterion 2 as written:** about 95%. FULL beat every control on every one of the 16 seeds.
- **Criterion 1 at 14/16:** about 80%. The screen failure rate is 1/16. With a true rate around 1/16 to 1/8, P(at most 2 failures out of 16) is about 0.7–0.9.
- **Overall: about 75%**, if capacity saturation on fast seeds is accepted and disclosed.
- If "never nears capacity" is a hard requirement, the current design fails it on roughly a third to half of seeds, and the estimate is about 0% until the population feedback is bounded. Bounding it, for example with a sublinear carrying capacity, would remove the blowup but would need a fresh tuning round and a new screen.

## Per-seed numbers (* = tuning seed)

**FULL**

| seed | C at t=0,4k,8k,12k,16k,20k,24k | G1 | G3 | L5 | accel | plateau | max fill |
|---|---|---|---|---|---|---|---|
| 7201* | 0, 414, 819, 1307, 1921, 3147, 6669 | 819 | 4748 | 3783 | yes | no | 0.48 |
| 7202* | 0, 344, 492, 810, 963, 1306, 1750 | 492 | 787 | 550 | yes | no | 0.31 |
| 7203* | 0, 379, 661, 1007, 1524, 2459, 4617 | 661 | 3093 | 2327 | yes | no | 0.41 |
| 7204* | 0, 352, 596, 857, 1188, 1520, 2106 | 596 | 918 | 701 | yes | no | 0.31 |
| 7205 | 0, 342, 610, 995, 1491, 2162, 3784 | 610 | 2293 | 1830 | yes | no | 0.38 |
| 7206 | 0, 329, 612, 798, 1132, 1415, 1923 | 612 | 791 | 533 | yes | no | 0.31 |
| 7207 | 0, 549, 1099, 2226, 5271, 25463, 97842 | 1099 | 92571 | 81216 | yes | no | 1.00 |
| 7208 | 0, 83, 137, 177, 210, 256, 261 | 137 | 51 | 35 | no | no | 0.23 |
| 7209 | 0, 288, 539, 767, 1009, 1387, 1913 | 539 | 904 | 655 | yes | no | 0.30 |
| 7210 | 0, 387, 744, 1135, 1461, 2025, 3215 | 744 | 1754 | 1306 | yes | no | 0.37 |
| 7211 | 0, 818, 2034, 5513, 29771, 102649, 126966 | 2034 | 97195 | 38443 | yes | no | 1.00 |
| 7212 | 0, 582, 1227, 2313, 4980, 24253, 96748 | 1227 | 91768 | 81235 | yes | no | 1.00 |
| 7213 | 0, 529, 1019, 1580, 2486, 5244, 22279 | 1019 | 19793 | 17847 | yes | no | 0.85 |
| 7214 | 0, 697, 1523, 3062, 8319, 50363, 118141 | 1523 | 109822 | 81184 | yes | no | 1.00 |
| 7215 | 0, 413, 823, 1375, 2275, 4128, 14972 | 823 | 12697 | 11463 | yes | no | 0.69 |
| 7216 | 0, 310, 646, 1037, 1591, 2469, 5041 | 646 | 3450 | 2790 | yes | no | 0.42 |

**NOLEARN**

| seed | C at t=0,4k,8k,12k,16k,20k,24k | G1 | G3 | L5 | accel | plateau | max fill |
|---|---|---|---|---|---|---|---|
| 7201* | 0, 272, 330, 363, 379, 391, 411 | 330 | 32 | 40 | no | yes | 0.18 |
| 7202* | 0, 125, 119, 119, 107, 111, 111 | 119 | 4 | -4 | no | yes | 0.16 |
| 7203* | 0, 233, 286, 295, 302, 287, 293 | 286 | -9 | 1 | no | yes | 0.17 |
| 7204* | 0, 178, 231, 228, 210, 254, 231 | 231 | 21 | -15 | no | yes | 0.17 |
| 7205 | 0, 267, 341, 386, 363, 352, 361 | 341 | -2 | 15 | no | yes | 0.17 |
| 7206 | 0, 187, 244, 254, 291, 250, 276 | 244 | -15 | 20 | no | yes | 0.17 |
| 7207 | 0, 492, 714, 785, 839, 1000, 988 | 714 | 149 | 1 | no | yes | 0.19 |
| 7208 | 0, 91, 104, 100, 107, 113, 110 | 104 | 3 | -4 | no | yes | 0.16 |
| 7209 | 0, 209, 262, 263, 269, 249, 255 | 262 | -14 | -4 | no | yes | 0.17 |
| 7210 | 0, 278, 381, 427, 446, 441, 450 | 381 | 4 | 9 | no | yes | 0.18 |
| 7211 | 0, 580, 964, 1255, 1618, 1982, 2554 | 964 | 936 | 655 | no | no | 0.22 |
| 7212 | 0, 505, 821, 1075, 1570, 1918, 2384 | 821 | 814 | 535 | no | no | 0.21 |
| 7213 | 0, 437, 659, 827, 985, 1048, 992 | 659 | 7 | -81 | no | yes | 0.19 |
| 7214 | 0, 690, 1097, 1730, 2457, 3846, 7544 | 1097 | 5087 | 4062 | yes | no | 0.28 |
| 7215 | 0, 315, 450, 491, 540, 540, 550 | 450 | 10 | 7 | no | yes | 0.18 |
| 7216 | 0, 230, 328, 393, 391, 373, 370 | 328 | -21 | -17 | no | yes | 0.18 |

**NOINHERIT**

| seed | C at t=0,4k,8k,12k,16k,20k,24k | G1 | G3 | L5 | accel | plateau | max fill |
|---|---|---|---|---|---|---|---|
| 7201* | 0, 354, 474, 557, 636, 654, 652 | 474 | 16 | -25 | no | yes | 0.21 |
| 7202* | 0, 193, 220, 209, 213, 239, 214 | 220 | 1 | -12 | no | yes | 0.19 |
| 7203* | 0, 280, 357, 443, 438, 498, 513 | 357 | 75 | 46 | no | yes | 0.20 |
| 7204* | 0, 304, 376, 371, 367, 417, 385 | 376 | 18 | -10 | no | yes | 0.20 |
| 7205 | 0, 291, 383, 413, 467, 454, 421 | 383 | -46 | -40 | no | yes | 0.20 |
| 7206 | 0, 220, 323, 342, 325, 388, 364 | 323 | 39 | -15 | no | yes | 0.20 |
| 7207 | 0, 512, 814, 1023, 1153, 1246, 1223 | 814 | 70 | -18 | no | yes | 0.23 |
| 7208 | 0, 96, 106, 123, 104, 117, 113 | 106 | 9 | -4 | no | yes | 0.18 |
| 7209 | 0, 214, 274, 295, 283, 296, 327 | 274 | 44 | 43 | no | no | 0.20 |
| 7210 | 0, 344, 468, 548, 533, 557, 607 | 468 | 74 | 17 | no | yes | 0.21 |
| 7211 | 0, 749, 1263, 1786, 2450, 3429, 5660 | 1263 | 3210 | 2462 | yes | no | 0.31 |
| 7212 | 0, 629, 1097, 1577, 2354, 3387, 7148 | 1097 | 4794 | 4047 | yes | no | 0.33 |
| 7213 | 0, 419, 598, 823, 926, 1056, 1018 | 598 | 92 | 6 | no | yes | 0.22 |
| 7214 | 0, 632, 995, 1604, 2022, 2656, 3760 | 995 | 1738 | 1273 | yes | no | 0.29 |
| 7215 | 0, 401, 589, 757, 783, 868, 888 | 589 | 105 | 36 | no | yes | 0.22 |
| 7216 | 0, 242, 357, 371, 416, 430, 384 | 357 | -32 | -48 | no | yes | 0.20 |

**SHUFFLE**

| seed | C at t=0,4k,8k,12k,16k,20k,24k | G1 | G3 | L5 | accel | plateau | max fill |
|---|---|---|---|---|---|---|---|
| 7201* | 0, 282, 356, 420, 391, 440, 429 | 356 | 38 | -2 | no | yes | 0.18 |
| 7202* | 0, 148, 190, 221, 210, 209, 190 | 190 | -20 | -10 | no | yes | 0.17 |
| 7203* | 0, 327, 422, 423, 407, 442, 433 | 422 | 26 | -14 | no | yes | 0.18 |
| 7204* | 0, 306, 378, 333, 362, 322, 298 | 378 | -64 | -15 | no | yes | 0.18 |
| 7205 | 0, 308, 386, 440, 426, 435, 449 | 386 | 23 | 2 | no | yes | 0.18 |
| 7206 | 0, 287, 409, 473, 471, 440, 447 | 409 | -24 | -13 | no | yes | 0.18 |
| 7207 | 0, 553, 797, 973, 1257, 1218, 1188 | 797 | -69 | -56 | no | yes | 0.20 |
| 7208 | 0, 85, 89, 84, 91, 86, 77 | 89 | -14 | -13 | no | yes | 0.17 |
| 7209 | 0, 220, 263, 274, 308, 267, 306 | 263 | -2 | 23 | no | yes | 0.18 |
| 7210 | 0, 300, 398, 436, 420, 391, 393 | 398 | -27 | -26 | no | yes | 0.18 |
| 7211 | 0, 685, 1254, 1845, 2468, 3137, 4918 | 1254 | 2450 | 1905 | yes | no | 0.25 |
| 7212 | 0, 544, 927, 1287, 1682, 2073, 3071 | 927 | 1389 | 1120 | yes | no | 0.23 |
| 7213 | 0, 387, 767, 907, 1153, 1215, 1228 | 767 | 75 | 2 | no | yes | 0.20 |
| 7214 | 0, 725, 1225, 2012, 3023, 5398, 21767 | 1225 | 18744 | 17214 | yes | no | 0.42 |
| 7215 | 0, 310, 542, 636, 719, 724, 737 | 542 | 18 | 49 | no | yes | 0.19 |
| 7216 | 0, 263, 381, 397, 432, 376, 429 | 381 | -3 | 56 | no | no | 0.18 |

**WIPE**

| seed | C at t=0,4k,8k,12k,16k,20k,24k | G1 | G3 | L5 | accel | plateau | max fill |
|---|---|---|---|---|---|---|---|
| 7201* | 0, 212, 255, 269, 271, 267, 315 | 255 | 44 | 135 | no | no | 0.23 |
| 7202* | 0, 211, 183, 185, 181, 211, 204 | 183 | 23 | 62 | no | no | 0.22 |
| 7203* | 0, 205, 214, 236, 260, 253, 293 | 214 | 33 | 126 | no | no | 0.22 |
| 7204* | 0, 200, 216, 218, 230, 226, 235 | 216 | 5 | 82 | no | no | 0.22 |
| 7205 | 0, 226, 231, 235, 247, 237, 263 | 231 | 16 | 110 | no | no | 0.22 |
| 7206 | 0, 201, 230, 229, 247, 275, 266 | 230 | 19 | 79 | no | no | 0.23 |
| 7207 | 0, 296, 335, 336, 389, 388, 382 | 335 | -7 | 117 | no | no | 0.23 |
| 7208 | 0, 74, 81, 76, 82, 84, 79 | 81 | -3 | 10 | no | no | 0.21 |
| 7209 | 0, 171, 195, 217, 230, 230, 211 | 195 | -19 | 58 | no | no | 0.22 |
| 7210 | 0, 234, 231, 288, 289, 243, 282 | 231 | -7 | 109 | no | no | 0.22 |
| 7211 | 0, 426, 456, 463, 502, 491, 538 | 456 | 36 | 216 | no | no | 0.23 |
| 7212 | 0, 385, 360, 350, 377, 369, 411 | 360 | 34 | 163 | no | no | 0.23 |
| 7213 | 0, 299, 290, 288, 288, 307, 302 | 290 | 14 | 112 | no | no | 0.22 |
| 7214 | 0, 367, 421, 415, 456, 474, 462 | 421 | 6 | 141 | no | no | 0.23 |
| 7215 | 0, 225, 245, 249, 296, 273, 264 | 245 | -32 | 67 | no | no | 0.22 |
| 7216 | 0, 190, 198, 199, 247, 235, 229 | 198 | -18 | 71 | no | no | 0.23 |
