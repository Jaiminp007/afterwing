# Design C: The Written Hive, report

**Seeds and run settings**
- Seeds: exploration seeds 7301–7316 only. All 16 seeds were used for every arm.
- Run length: T = 20000 ticks, with capability sampled every 25 ticks.
- Speed: each run takes at most 0.83 s.

**To reproduce**
- `node screen.mjs` writes `screen.json`.
- `node one.mjs <seed> <ARM> [cfg-json]` runs one simulation.
- `node diag.mjs <seed>` dumps a trajectory.

## Design in plain words

- **Crafts and techniques.** The hive has 6 crafts. Each craft is an open-ended ladder of techniques. Technique L+1 is one hidden symbol out of 2000, found by trial and error. A fly may try for it only when it holds techniques 1..L in its head.
- **The comb (built world).** A discovered technique is written as a comb cell on top of the last cell, and it persists after its writer dies. Each cell feeds the hive with φ = 0.35 food per tick, and population follows food.
- **Reading.** Newborns know nothing. To reach the frontier, a fly reads the comb at one chunk per 4 ticks, into a head that holds at most 24 chunks, over a 400-tick life. Read raw, a comb of length L costs L chunks, so the frontier would cap near Lf/r.
- **Language (the flies' invention).** A fly holding B = 4 aligned chunks of tier j can coin a tier-(j+1) summary cell on top of them, under a new arbitrary word. A fly that knows the word reads the whole block as one chunk. A fly that reads the block piece by piece while the summary exists learns the word by association.
- **Inheritance.** A child is taught its parent's vocabulary (word → comb position), but not its techniques. With words, reading L techniques costs O(log₄ L) chunks.
- **Capability.** The mean comb level over crafts.

**Controls**
- **NOLEARN:** heads never change. There is no reading, no trial memory, no word learning and no coining.
- **NOINHERIT:** children start with an empty vocabulary.
- **SHUFFLE:** a child gets the parent's words permuted across the parent's comb positions. The count is the same, and a wrong word wastes a read.
- **WIPE:** every 2000 ticks, every comb cell and summary is destroyed. Heads survive.

## Definitions (fixed before any run; `definitions.md` is unchanged)

- **Capability:** C(t) is the mean comb level over the (hive, craft) slots.
- **Smoothed capability:** C̄(t) is the mean of the samples in (t − T/12, t], with C̄(0) = 0.
- **Curve:** C̄ at t = iT/6.
- **Growth:** G1 = C̄(T/3), G3 = C̄(T) − C̄(2T/3), G5 = C̄(T) − C̄(4T/5).
- **Acceleration:** G3 > G1 on a seed. At the arm level, an exact one-sided sign test gives p < .01.
- **Plateau:** G5 < 0.10·C̄(T) on a seed. An arm is "not plateaued" when an exact one-sided sign test gives p < .01.
- **A control stops the compounding** when both conditions hold:
  - paired across seeds, FULL's (G3−G1) exceeds the control's at sign-test p < .01;
  - the control's median G3−G1 is ≤ 0, or its median G5/C̄(T) is < 0.10.

## Disclosure: one design change made after seeing FULL's curve

**What failed.**
- The committed `world.mjs` (8bb1210) let flies coin summaries only at the frontier.
- On seed 7301, FULL plateaued: C̄ stalled at 178. By t = 19000, no fly was at the frontier, and 307 flies were stuck with full heads.
- Their heads were full of tier-1 chunks that no summary covered, so a skipped summary became a permanent hole.

**The one rule I added.** A fly in the middle of reading that holds B aligned chunks, with no summary above them, may coin the missing summary at the same pCoin. Nothing else changed: no constants and no definitions.

**The original code on the screen.** I ran FULL only, with the original code, while writing this report. FULL accelerates on 4 of 16 seeds and is not plateaued on 6 of 16. C̄(T) ranges from 165 to 228. Per-seed C̄(T) / (G3−G1), seeds 7301–7316:

> 178/−34, 190/−30, 170/−30, 210/−10, 165/−42, 213/3, 228/14, 200/−2, 171/−12, 224/11, 206/−7, 188/−10, 225/25, 169/−33, 196/−15, 191/−14

**Under the original code, FULL fails criterion 1.** I chose the patch while looking at 7301, an exploration seed. So every result below is post hoc with respect to that one design choice.

## Screen results (patched code, 16 seeds per arm)

| Arm | Mean curve, C̄ at T/6 … T | Median G1 | Median G3 | Median G5 | Median C̄(T) | Accel (sign test) | Not plateaued (sign test) | Paired FULL > arm on G3−G1 | Arm fails accel or plateau | Stops? |
|---|---|---|---|---|---|---|---|---|---|---|
| FULL | 20.7, 56.8, 104.2, 163.8, 233.2, 311.5 | 57.1 | 148.0 | 92.4 | 313.0 | 16/16, p = 1.5e-5 | 16/16, p = 1.5e-5 | – | – | – |
| NOLEARN | 1.0 at all six | 1.0 | 0.0 | 0.0 | 1.0 | 0/16, p = 1 | 0/16, p = 1 | 16/16, p = 1.5e-5 | yes | **yes** |
| NOINHERIT | 19.9, 47.4, 69.2, 83.7, 91.8, 96.1 | 47.9 | 12.3 | 5.6 | 96.1 | 0/16, p = 1 | 0/16, p = 1 | 16/16, p = 1.5e-5 | yes | **yes** |
| SHUFFLE | 19.8, 45.5, 63.1, 73.3, 78.2, 80.5 | 46.1 | 7.3 | 3.0 | 80.4 | 0/16, p = 1 | 0/16, p = 1 | 16/16, p = 1.5e-5 | yes | **yes** |
| WIPE | 7.1, 8.0, 9.0, 6.8, 8.3, 9.0 | 8.0 | 2.4 | −0.4 | 8.9 | 0/16, p = 1 | 3/16, p = .998 | 16/16, p = 1.5e-5 | yes | **yes** |

p = 1.5e-5 (2⁻¹⁶) is the smallest p a sign test can reach with 16 seeds.

## Verdict on the three criteria (exploration screen only)

### 1. Open-ended compounding: passes on the screen, with qualifiers

**The screen result.** FULL accelerates on all 16 seeds, with G3/G1 ≈ 2.6. It is far from a plateau: G5/C̄(T) ≈ 0.30, where a straight line gives 0.20.

**Longer horizons.** At longer horizons the rate keeps rising, but more and more slowly. Here is the growth per sixth of the run; seeds 7301–7303 agree within 2%:

| Horizon | Growth per sixth | G1 | G3 |
|---|---|---|---|
| T = 40000 | 102, 143, 174, 191, 195 | 151 | 386 |
| T = 60000 | 192, 262, 292, 315, 339 | 275 | 654 |

G3 > G1 still holds at both horizons, but growth is levelling off toward near-linear. I did not show acceleration without bound.

**Where the acceleration comes from.** With φ = 0, population cannot grow with the comb, and growth becomes linear:

| Seed | G3 | G1 |
|---|---|---|
| 7301 | 43.3 | 41.2 |
| 7302 | 46.3 | 41.1 |
| 7303 | 42.0 | 41.6 |

G5/C̄(T) is about 0.20 in these runs. **So the acceleration comes entirely from population growing with the built world. Language turns what would be a plateau into sustained growth, but it does not itself accelerate.**

### 2. A built world: passes

The comb persists and accumulates, and so do the summaries and words that index it. Later generations depend on it outright:
- WIPE holds C̄ at about 9 (median C̄(T) 8.9, against 313 for FULL).
- Inherited words point at comb positions, so they are useless without the comb.

### 3. Necessity: passes for all four controls, at the smallest p a sign test can reach

**NOLEARN is degenerate.** A fly that cannot read never reaches the frontier, so C̄ stalls at 1.0. The control fails by construction of the recipe rule, not through a subtle loss.

**NOINHERIT and SHUFFLE are the informative controls.**
- Both keep the comb and association learning, yet both plateau, at about 96 and about 80.
- The reason: without inherited words, a newborn has to relearn the language from the comb within one lifetime.
- SHUFFLE is worse than NOINHERIT, because wrong words waste reads. Inheritance with its information destroyed actively hurts.

**WIPE: rebuilding is slow, not instant.** Cells cannot build on themselves, which is lesson 3 of the brief.

## Sensitivity (FULL, seeds 7301–7303, T = 20000)

| Change | C̄(T) | G1 → G3 | G5/C̄(T) |
|---|---|---|---|
| Hcap = 16 | 311–324 | ≈ 58 → 148 | 0.30 |
| pCoin = .01 | 306–321 | ≈ 58 → 147 | 0.29–0.30 |
| B = 3 | 320–330 | ≈ 59 → 155 | 0.30–0.31 |
| φ = .15 | 198–204 | ≈ 47 → 86 | 0.25–0.27 |
| Lf = 250 | 258–271 | ≈ 50 → 123 | 0.29–0.30 |
| φ = 0 | 127–131 | ≈ 41 → 44 | 0.19–0.22 (linear) |

FULL passes criterion 1 at every non-zero φ I tried. Once the hole-patching rule exists, the result is insensitive to the language constants.

## Weaknesses

- **Post-hoc patch.** I added the mid-read coining rule after FULL failed on 7301. The rule is natural, since a missed summary should be repairable, but it was chosen on an exploration seed.
- **The acceleration is driven by population.** The increasing returns come from food rising with comb level, and population rising with food. The brief lists this mechanism as defensible. But the language only removes the reading ceiling. A skeptic can describe the dynamics as a logistic population chasing a carrying capacity that grows linearly.
- **The acceleration weakens at longer horizons.** At T = 40000, the second differences of the per-sixth growth are +41, +31, +17, +4. Criterion 1 holds as defined, but "getting better at getting better" is clearly fading by T ≈ 40000.
- **Seeds vary little.** C̄(T) varies about 2–3% across seeds, so every sign test is unanimous. That shows the effects are large, not that the world is diverse.
- **NOLEARN is degenerate.** See criterion 3.
- **Runtime.** T = 60000 takes 42–48 s, which is over budget. T = 20000 takes under 1 s.

## Estimate for a registered fresh final

The setup: freeze the patched `world.mjs`, T = 20000, these definitions and 16 fresh seeds. I put the chance that every criterion passes, as defined, at about **90%**. The seed spread is tiny and all the margins are wide.

The main risk is not the numbers. It is whether a reviewer accepts three things:
- the post-hoc patch;
- acceleration that is driven by population;
- a degenerate NOLEARN control.

A longer-horizon final would very likely still pass G3 > G1, because the margin grows. It would also expose the flattening rate.

## Per-seed numbers (patched code, T = 20000)

### FULL

| seed | C̄ at T/6 … T | G1 | G3 | G5 | G3−G1 | G5/C̄(T) | pop | vocab | wrong reads |
|---|---|---|---|---|---|---|---|---|---|
| 7301 | 20.4, 60.1, 106.6, 166.7, 234.7, 315.0 | 60.1 | 148.4 | 94.8 | 88.3 | 0.301 | 709 | 564 | 0 |
| 7302 | 21.8, 57.0, 107.4, 170.8, 238.7, 322.0 | 57.0 | 151.2 | 98.3 | 94.2 | 0.305 | 717 | 573 | 0 |
| 7303 | 21.9, 58.0, 106.8, 162.7, 232.7, 313.3 | 58.0 | 150.5 | 95.1 | 92.5 | 0.303 | 703 | 563 | 0 |
| 7304 | 22.9, 59.9, 107.7, 165.4, 236.2, 312.7 | 59.9 | 147.3 | 91.8 | 87.4 | 0.294 | 702 | 562 | 0 |
| 7305 | 23.7, 59.9, 106.0, 171.8, 240.6, 319.4 | 59.9 | 147.6 | 92.8 | 87.8 | 0.291 | 715 | 575 | 0 |
| 7306 | 20.4, 55.2, 108.3, 168.8, 239.7, 316.1 | 55.2 | 147.2 | 91.0 | 92.0 | 0.288 | 708 | 573 | 0 |
| 7307 | 21.6, 59.7, 109.8, 170.9, 243.6, 324.0 | 59.7 | 153.1 | 95.3 | 93.3 | 0.294 | 715 | 585 | 0 |
| 7308 | 19.0, 56.2, 99.1, 154.1, 222.8, 301.0 | 56.2 | 146.9 | 92.5 | 90.7 | 0.307 | 679 | 539 | 0 |
| 7309 | 18.6, 52.1, 93.8, 153.7, 221.5, 295.6 | 52.1 | 141.9 | 88.2 | 89.8 | 0.298 | 673 | 531 | 0 |
| 7310 | 19.4, 57.1, 104.0, 162.0, 229.0, 303.9 | 57.1 | 141.9 | 88.1 | 84.7 | 0.290 | 685 | 548 | 0 |
| 7311 | 21.9, 58.9, 104.3, 162.6, 229.2, 305.8 | 58.9 | 143.2 | 90.9 | 84.4 | 0.297 | 680 | 550 | 0 |
| 7312 | 19.2, 52.3, 98.4, 159.2, 228.8, 309.5 | 52.3 | 150.3 | 94.7 | 98.0 | 0.306 | 692 | 552 | 0 |
| 7313 | 18.6, 52.5, 97.3, 156.7, 224.4, 306.4 | 52.5 | 149.7 | 95.7 | 97.2 | 0.312 | 693 | 549 | 0 |
| 7314 | 20.2, 56.3, 105.2, 162.4, 230.9, 308.6 | 56.3 | 146.2 | 92.1 | 89.9 | 0.298 | 692 | 558 | 0 |
| 7315 | 21.5, 57.7, 107.9, 166.2, 238.7, 315.9 | 57.7 | 149.8 | 92.2 | 92.1 | 0.292 | 698 | 566 | 0 |
| 7316 | 20.8, 56.5, 104.2, 166.5, 239.0, 315.2 | 56.5 | 148.8 | 90.6 | 92.2 | 0.288 | 703 | 568 | 0 |

### NOLEARN

| seed | C̄ at T/6 … T | G1 | G3 | G5 | G3−G1 | G5/C̄(T) | pop | vocab | wrong reads |
|---|---|---|---|---|---|---|---|---|---|
| 7301 | 1.0, 1.0, 1.0, 1.0, 1.0, 1.0 | 1.0 | 0.0 | 0.0 | -1.0 | 0.000 | 86 | 0 | 0 |
| 7302 | 1.0, 1.0, 1.0, 1.0, 1.0, 1.0 | 1.0 | 0.0 | 0.0 | -1.0 | 0.000 | 89 | 0 | 0 |
| 7303 | 1.0, 1.0, 1.0, 1.0, 1.0, 1.0 | 1.0 | 0.0 | 0.0 | -1.0 | 0.000 | 85 | 0 | 0 |
| 7304 | 1.0, 1.0, 1.0, 1.0, 1.0, 1.0 | 1.0 | 0.0 | 0.0 | -1.0 | 0.000 | 90 | 0 | 0 |
| 7305 | 1.0, 1.0, 1.0, 1.0, 1.0, 1.0 | 1.0 | 0.0 | 0.0 | -1.0 | 0.000 | 90 | 0 | 0 |
| 7306 | 1.0, 1.0, 1.0, 1.0, 1.0, 1.0 | 1.0 | 0.0 | 0.0 | -1.0 | 0.000 | 91 | 0 | 0 |
| 7307 | 1.0, 1.0, 1.0, 1.0, 1.0, 1.0 | 1.0 | 0.0 | 0.0 | -1.0 | 0.000 | 90 | 0 | 0 |
| 7308 | 1.0, 1.0, 1.0, 1.0, 1.0, 1.0 | 1.0 | 0.0 | 0.0 | -1.0 | 0.000 | 86 | 0 | 0 |
| 7309 | 1.0, 1.0, 1.0, 1.0, 1.0, 1.0 | 1.0 | 0.0 | 0.0 | -1.0 | 0.000 | 89 | 0 | 0 |
| 7310 | 1.0, 1.0, 1.0, 1.0, 1.0, 1.0 | 1.0 | 0.0 | 0.0 | -1.0 | 0.000 | 86 | 0 | 0 |
| 7311 | 1.0, 1.0, 1.0, 1.0, 1.0, 1.0 | 1.0 | 0.0 | 0.0 | -1.0 | 0.000 | 78 | 0 | 0 |
| 7312 | 1.0, 1.0, 1.0, 1.0, 1.0, 1.0 | 1.0 | 0.0 | 0.0 | -1.0 | 0.000 | 95 | 0 | 0 |
| 7313 | 1.0, 1.0, 1.0, 1.0, 1.0, 1.0 | 1.0 | 0.0 | 0.0 | -1.0 | 0.000 | 94 | 0 | 0 |
| 7314 | 1.0, 1.0, 1.0, 1.0, 1.0, 1.0 | 1.0 | 0.0 | 0.0 | -1.0 | 0.000 | 86 | 0 | 0 |
| 7315 | 1.0, 1.0, 1.0, 1.0, 1.0, 1.0 | 1.0 | 0.0 | 0.0 | -1.0 | 0.000 | 85 | 0 | 0 |
| 7316 | 1.0, 1.0, 1.0, 1.0, 1.0, 1.0 | 1.0 | 0.0 | 0.0 | -1.0 | 0.000 | 98 | 0 | 0 |

### NOINHERIT

| seed | C̄ at T/6 … T | G1 | G3 | G5 | G3−G1 | G5/C̄(T) | pop | vocab | wrong reads |
|---|---|---|---|---|---|---|---|---|---|
| 7301 | 19.5, 49.2, 72.3, 84.3, 92.8, 96.3 | 49.2 | 12.0 | 4.9 | -37.1 | 0.051 | 264 | 15 | 0 |
| 7302 | 21.0, 48.2, 69.7, 85.8, 93.5, 96.6 | 48.2 | 10.7 | 4.6 | -37.5 | 0.047 | 266 | 15 | 0 |
| 7303 | 21.4, 48.9, 71.1, 85.2, 93.3, 96.2 | 48.9 | 11.0 | 4.0 | -37.8 | 0.042 | 266 | 15 | 0 |
| 7304 | 21.7, 49.1, 72.1, 84.1, 91.6, 95.9 | 49.1 | 11.7 | 5.6 | -37.4 | 0.058 | 263 | 15 | 0 |
| 7305 | 22.8, 48.9, 69.2, 83.3, 91.2, 95.7 | 48.9 | 12.4 | 5.8 | -36.5 | 0.060 | 266 | 16 | 0 |
| 7306 | 19.4, 45.2, 70.6, 86.3, 93.3, 97.5 | 45.2 | 11.2 | 5.5 | -34.0 | 0.056 | 275 | 15 | 0 |
| 7307 | 20.7, 48.8, 71.1, 85.7, 92.4, 96.3 | 48.8 | 10.6 | 5.0 | -38.2 | 0.052 | 262 | 16 | 0 |
| 7308 | 18.6, 47.7, 69.3, 82.6, 90.6, 94.8 | 47.7 | 12.2 | 5.6 | -35.5 | 0.060 | 265 | 15 | 0 |
| 7309 | 17.8, 44.3, 64.3, 80.3, 88.5, 93.9 | 44.3 | 13.5 | 6.7 | -30.7 | 0.072 | 260 | 15 | 0 |
| 7310 | 18.6, 47.3, 71.2, 84.0, 91.6, 96.9 | 47.3 | 12.9 | 7.0 | -34.4 | 0.072 | 263 | 15 | 0 |
| 7311 | 21.1, 49.1, 70.7, 83.8, 91.5, 96.0 | 49.1 | 12.2 | 5.7 | -36.9 | 0.059 | 267 | 15 | 0 |
| 7312 | 18.5, 45.0, 66.0, 82.1, 90.3, 96.0 | 45.0 | 14.0 | 6.9 | -31.0 | 0.072 | 275 | 15 | 0 |
| 7313 | 17.9, 44.8, 65.4, 81.8, 90.3, 95.3 | 44.8 | 13.5 | 6.1 | -31.3 | 0.064 | 265 | 15 | 0 |
| 7314 | 19.5, 47.0, 67.6, 83.0, 92.9, 97.2 | 47.0 | 14.2 | 5.6 | -32.8 | 0.058 | 266 | 15 | 0 |
| 7315 | 20.6, 48.4, 68.6, 84.4, 93.1, 97.5 | 48.4 | 13.1 | 5.6 | -35.3 | 0.058 | 264 | 15 | 0 |
| 7316 | 19.4, 46.7, 68.6, 83.0, 92.6, 95.7 | 46.7 | 12.6 | 4.6 | -34.0 | 0.048 | 261 | 15 | 0 |

### SHUFFLE

| seed | C̄ at T/6 … T | G1 | G3 | G5 | G3−G1 | G5/C̄(T) | pop | vocab | wrong reads |
|---|---|---|---|---|---|---|---|---|---|
| 7301 | 19.9, 47.6, 65.9, 74.9, 78.7, 80.5 | 47.6 | 5.6 | 2.0 | -42.0 | 0.024 | 237 | 117 | 136584 |
| 7302 | 20.8, 46.5, 63.0, 74.0, 79.6, 81.5 | 46.5 | 7.5 | 2.4 | -39.0 | 0.030 | 239 | 112 | 132170 |
| 7303 | 21.5, 47.1, 63.8, 74.1, 78.5, 80.6 | 47.1 | 6.5 | 2.5 | -40.6 | 0.031 | 241 | 117 | 133280 |
| 7304 | 21.6, 47.5, 65.6, 75.4, 79.7, 80.9 | 47.5 | 5.5 | 2.0 | -42.0 | 0.025 | 242 | 114 | 133803 |
| 7305 | 22.8, 47.0, 63.6, 72.2, 77.5, 80.7 | 47.0 | 8.5 | 3.9 | -38.5 | 0.048 | 235 | 115 | 132063 |
| 7306 | 19.4, 43.4, 64.0, 74.9, 80.0, 82.9 | 43.4 | 8.0 | 3.7 | -35.4 | 0.045 | 239 | 114 | 129039 |
| 7307 | 20.8, 46.6, 64.4, 74.5, 78.9, 81.1 | 46.6 | 6.7 | 2.9 | -40.0 | 0.035 | 236 | 119 | 135745 |
| 7308 | 18.4, 45.9, 62.9, 72.9, 77.2, 79.7 | 45.9 | 6.8 | 3.1 | -39.2 | 0.039 | 227 | 113 | 129636 |
| 7309 | 17.5, 42.5, 60.0, 70.7, 77.0, 79.9 | 42.5 | 9.2 | 3.7 | -33.3 | 0.046 | 234 | 115 | 124719 |
| 7310 | 18.3, 44.8, 63.5, 74.4, 78.6, 80.2 | 44.8 | 5.9 | 2.2 | -38.9 | 0.028 | 239 | 117 | 132253 |
| 7311 | 20.9, 47.2, 64.8, 72.6, 76.9, 79.7 | 47.2 | 7.1 | 3.5 | -40.1 | 0.044 | 234 | 119 | 134730 |
| 7312 | 18.7, 43.6, 59.9, 72.3, 78.0, 79.8 | 43.6 | 7.6 | 2.4 | -36.1 | 0.030 | 230 | 116 | 128363 |
| 7313 | 17.5, 43.2, 59.8, 72.0, 77.5, 79.8 | 43.2 | 7.8 | 3.2 | -35.4 | 0.040 | 231 | 114 | 125897 |
| 7314 | 19.6, 44.7, 62.2, 72.5, 77.6, 80.3 | 44.7 | 7.9 | 3.4 | -36.8 | 0.042 | 236 | 114 | 129111 |
| 7315 | 20.4, 46.2, 63.0, 71.5, 77.5, 80.6 | 46.2 | 9.1 | 4.0 | -37.1 | 0.049 | 231 | 116 | 131055 |
| 7316 | 19.3, 44.8, 62.9, 73.9, 78.7, 80.1 | 44.8 | 6.2 | 1.9 | -38.6 | 0.024 | 239 | 116 | 132040 |

### WIPE

| seed | C̄ at T/6 … T | G1 | G3 | G5 | G3−G1 | G5/C̄(T) | pop | vocab | wrong reads |
|---|---|---|---|---|---|---|---|---|---|
| 7301 | 7.2, 8.0, 9.7, 6.3, 8.7, 8.6 | 8.0 | 2.3 | -0.8 | -5.7 | -0.090 | 116 | 25 | 4443 |
| 7302 | 8.4, 7.6, 10.3, 7.4, 10.0, 10.1 | 7.6 | 2.8 | -1.3 | -4.8 | -0.127 | 115 | 30 | 5131 |
| 7303 | 8.0, 8.9, 9.6, 6.7, 8.2, 8.4 | 8.9 | 1.6 | -1.3 | -7.3 | -0.150 | 110 | 30 | 4359 |
| 7304 | 7.3, 7.6, 10.1, 6.8, 6.7, 8.2 | 7.6 | 1.4 | 0.6 | -6.2 | 0.068 | 114 | 28 | 4558 |
| 7305 | 8.6, 8.3, 8.3, 6.5, 9.5, 10.6 | 8.3 | 4.0 | -0.2 | -4.3 | -0.016 | 121 | 29 | 5148 |
| 7306 | 7.1, 7.7, 10.4, 6.7, 7.5, 9.5 | 7.7 | 2.8 | 1.3 | -4.9 | 0.142 | 112 | 27 | 4563 |
| 7307 | 7.7, 7.1, 9.9, 7.0, 8.3, 9.1 | 7.1 | 2.1 | -0.1 | -5.0 | -0.014 | 119 | 28 | 4478 |
| 7308 | 5.7, 8.9, 8.7, 6.0, 7.4, 8.4 | 8.9 | 2.4 | 0.3 | -6.5 | 0.032 | 108 | 26 | 4046 |
| 7309 | 6.1, 7.3, 7.8, 5.8, 8.6, 8.8 | 7.3 | 3.0 | -0.8 | -4.3 | -0.089 | 117 | 27 | 3923 |
| 7310 | 6.4, 8.8, 9.9, 6.6, 7.8, 8.0 | 8.8 | 1.4 | -0.6 | -7.5 | -0.077 | 113 | 28 | 4336 |
| 7311 | 8.0, 8.3, 6.8, 6.4, 6.8, 9.1 | 8.3 | 2.6 | 1.6 | -5.7 | 0.180 | 112 | 27 | 4316 |
| 7312 | 6.3, 8.2, 8.7, 7.1, 9.3, 9.4 | 8.2 | 2.2 | -0.9 | -6.0 | -0.100 | 112 | 26 | 4447 |
| 7313 | 5.7, 8.0, 9.2, 6.6, 8.0, 10.5 | 8.0 | 3.8 | 1.4 | -4.2 | 0.133 | 117 | 24 | 4313 |
| 7314 | 6.5, 7.3, 7.9, 8.2, 8.4, 9.1 | 7.3 | 0.8 | 0.0 | -6.4 | 0.001 | 118 | 26 | 4442 |
| 7315 | 6.9, 7.4, 7.7, 8.3, 9.0, 7.8 | 7.4 | -0.6 | -3.4 | -8.0 | -0.444 | 107 | 27 | 4350 |
| 7316 | 7.1, 8.0, 9.7, 6.0, 9.0, 8.5 | 8.0 | 2.4 | -1.3 | -5.6 | -0.150 | 110 | 25 | 4243 |
