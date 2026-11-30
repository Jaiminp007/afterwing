# Design E: The Almanac of Omens, report

**Verdict on the screen.** The registered gate PASSES on exploration seeds 7701–7716:
- FULL accelerates on 16/16 seeds and is not plateaued on 16/16.
- All four controls stop the compounding, each at p = 1.5e-5, which is the floor for 16 seeds.
- The registered secondary measure (law count accelerates) also passes for FULL.

**Two findings limit what this pass shows.**
1. **The gate cannot tell RSI-2 from plain accumulation.** A diagnostic arm, FEED, has methods that accumulate but cannot speed up their own discovery. FEED also passes G1 and the secondary measure, 16/16 each.
2. **Only a post-hoc test separates FULL from FEED.** It asks whether law-finding speeds up between the middle third and the last third. It does in FULL (16/16, median ×2.15) and not in FEED (7/16, median ×0.99).

So the improver improves here, but the registered gate does not show it by itself.

**Seeds and run settings**
- Screen seeds: 7701–7716 only, all 16 seeds for every arm.
- Dev seeds: 1–3, used for all tuning.
- T = 20000 ticks, with capability sampled every 25 ticks.
- Speed: at most 1.4 s per run (NOINHERIT and SHUFFLE); FULL at most 0.27 s.

**To reproduce**
- `node gate2.mjs 7701-7716 gate2-screen-7701-7716.json` runs the gate, all arms plus FEED.
- `node diag.mjs 7701-7716 diag-flywheel-7701-7716.json` runs the post-hoc flywheel diagnostic.
- `node one.mjs <seed> <ARM> [cfg-json]` runs one trajectory.

## Design in plain words

- **Hidden nature, drawn per world.** A puzzle shows 8 public feature bits x. Its answer has n = 1024 hidden *aspects*. Each aspect obeys a hidden law: y_i = x[a_i] ⊕ c_i ⊕ y_{i−g_i}.
  - The parent gap g_i is 0 with probability .25, and otherwise is 1–3.
  - So most aspects depend on an earlier aspect, and the laws form chains.
- **Discoveries.** Each fly holds a puzzle that asks for the answer on a random mask of r = 10 aspects. Every tick it makes one guess. A blind guess succeeds with probability 2⁻¹⁰.
- **Fixed population.** P = 128 flies, each with a lifespan of 500. A dead fly is replaced by a newborn. Food and capacity play no part.
- **Capability.** C(t) is cumulative discoveries.
- **Methods are owned by the hive and written in the built world.** The *almanac* holds two things:
  - one law per aspect, which is a hypothesis (a, g, c) out of 64;
  - a ledger of refuted hypotheses.
  A law is *usable* only if its parent's law is usable, because you can't predict y_i from y_{i−g} without predicting y_{i−g}. On usable aspects a fly follows the almanac 90% of the time. Everywhere else it guesses.
- **How methods improve: trial and error by experiment.** Every solved puzzle is an experiment. Its revealed answer tests the hive's current candidate hypothesis for each unlawed aspect in the mask.
  - A candidate is testable only if its parent can be predicted. This is the **adjacent possible over methods**: deeper laws can't even be tried until their parents are known.
  - A mismatch refutes the candidate, and the next one in the hive's fixed order is tried.
  - Ten straight matches turn the candidate into a law.
  - A usable law that mismatches a solution is removed.
- **The flywheel: why the improver improves.** Each law makes puzzles that contain its aspect twice as easy, so more puzzles get solved. More solves mean more experiments per tick, and more usable laws make deeper candidates testable. So the rate of finding laws rises with the number of laws already found, at a fixed population.
- **Inheritance.** Inheritance runs through the built world. The almanac outlives its writers, and newborns use it at once.

**Arms**
- **FROZEN:** no experiments, so the almanac never changes. Flies search blind, with the starting method.
- **NOINHERIT:** each law and each refutation dies with the fly that wrote it. Contemporaries still share them, but nothing outlives its writer.
- **SHUFFLE:** when the writer dies, its laws and refutations are passed on scrambled. Each law becomes a random wrong hypothesis for the same aspect. Each refutation is moved to a random hypothesis of the same aspect. The amount stays the same, but the content is useless.
- **WIPE:** every 6667 ticks (T/3), the whole almanac is destroyed: laws, ledger and confirmation counts.
- **FEED (diagnostic, not gated):** experiments come from an external stream at the fixed blind rate, P·2⁻¹⁰ per tick, instead of from the hive's own solves. Methods accumulate exactly as in FULL, but better methods can't speed up the experiments. FEED was added after the dev runs and before the screen. It uses its own random stream.

## Disclosures: what was tuned, and on what

Every change below was made on dev seeds 1–3, after seeing FULL's dev curves. None of them used a screen seed.

1. **n went from 96 to 1024.** At n = 96 the hive learned every law by t ≈ 2000, after which capability was a straight line. At n = 576 and n = 768, all laws were found around t = 13000–17000. At n = 1024 laws are still climbing at T, so I chose n = 1024 so that methods are not exhausted within the run.
2. **The WIPE period went from 2000 to T/3.** At 2000, WIPE never produced a single law, so it was degenerate. At T/3, each epoch replays FULL's first third and learns 6–20 laws, which makes it informative. A period that divides T/3 also avoids a phase artifact in the OLS thirds.
3. **The secondary measure was amended.** It was quartile times of K, which can't be computed when K(T) < n/2. It is now the K-slope rule. The amendment is recorded in `definitions.md`. The PASS gate was never changed.
4. **`diag.mjs` was written after the screen,** once FEED was seen to pass the secondary. Its middle-third vs last-third test is post hoc.

## Screen results (16 seeds per arm, T = 20000)

| Arm | Mean C at T/6 … T | Median s1 | Median s3 | Median s3/s1 (range) | Accelerates | Not plateaued | Median C(T) | Median laws K(T) | Paired FULL > arm on s3−s1 | Fails G1 on its own | Stops? |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **FULL** | 408, 836, 1362, 2086, 3213, 5398 | .125 | .462 | **3.65** (2.81–5.38) | **16/16, p 1.5e-5** | **16/16, p 1.5e-5** | **5326** | 354 | – | – | – |
| FROZEN | 408, 823, 1243, 1664, 2077, 2495 | .124 | .124 | 0.99 (0.93–1.11) | 8/16, p .60 | 16/16 | 2495 | 0 | 16/16, p 1.5e-5 | yes | **yes** |
| NOINHERIT | 408, 826, 1249, 1670, 2086, 2504 | .124 | .124 | 0.99 (0.93–1.10) | 7/16, p .77 | 16/16 | 2502 | 0 | 16/16, p 1.5e-5 | yes | **yes** |
| SHUFFLE | 408, 825, 1245, 1663, 2069, 2483 | .124 | .121 | 0.99 (0.92–1.08) | 7/16, p .77 | 16/16 | 2482 | 30 (mostly wrong) | 16/16, p 1.5e-5 | yes | **yes** |
| WIPE | 408, 836, 1258, 1691, 2105, 2531 | .125 | .126 | 1.00 (0.93–1.09) | 8/16, p .60 | 16/16 | 2524 | 11 | 16/16, p 1.5e-5 | yes | **yes** |
| FEED (diag.) | 408, 834, 1352, 1996, 2802, 3829 | .125 | .272 | 2.24 (1.91–2.41) | 16/16, p 1.5e-5 | 16/16 | 3815 | 156 | 16/16, p 1.5e-5 | **no, it passes G1** | no |

- **Verdict:** `{"G1_fullCompounds":true, "G2_controlsStop":{all four true}, "PASS":true, "secondary_methodsAccelerate_FULL":true}`.
- **Every control fails on acceleration, not on plateau.** Each one is a straight line at the blind rate, about 0.124 discoveries per tick, and a straight line ties s3 = s1.
- **Laws that survive but are wrong:** FULL ends with 0–4 functionally wrong usable laws per seed out of about 350, and SHUFFLE with 2–8.

### Post-hoc flywheel diagnostic (`diag-flywheel-7701-7716.json`)

| | Mean laws K at T/6 … T | Median K-slope, last third / middle third | Seeds with ratio > 1 | Median K(T) | Median C(T) |
|---|---|---|---|---|---|
| FULL | 0.2, 12.8, 55.8, 118.6, 211.6, 354.7 | **2.15** | **16/16, p 1.5e-5** | 354 | 5326 |
| FEED | 0.2, 11.7, 44.6, 83.8, 121.7, 156.2 | 0.99 | 7/16, p .77 | 156 | 3815 |

Paired across seeds, FULL beats FEED on the K ratio, on K(T) and on C(T), each 16/16 with p 1.5e-5.

**The reading.** With a fixed rate of experiments (FEED), laws accumulate linearly once the slow start is over. When the experiments come from the methods' own successes (FULL), the law rate itself rises. That is the "improver improves" signature. Law depth, the longest usable chain, grows from 1 to 3–4 by T.

### Longer horizon (FULL, dev seeds 1–2, T = 40000, about 7 s per run)

- K(T) by sixths: 14, 125, 309, **1024**, 1024, 1024 (seed 1), and 17, 131, 448, **1024**, 1024, 1024 (seed 2).
- Every law is found between t ≈ 20000 and t ≈ 26000, in a burst, and depth reaches 15–16.
- After that, capability is a straight line at the maximum rate: P·0.95¹⁰ ≈ 77 per tick, about 600 times the blind rate.
- **This world is bounded.** The flywheel ends in exhaustion of the 1024 laws, just after T.

### Sensitivity (FULL, dev seeds 1–3, T = 20000; each cell is s3/s1 · s5 over the mean slope · K(T))

| Change | seed 1 | seed 2 | seed 3 |
|---|---|---|---|
| none | 3.36 · 2.07 · 309 | 4.42 · 2.40 · 448 | 4.34 · 2.40 · 406 |
| r = 9 | 221 · 4.14 · 1024 | 268 · 3.31 · 1024 | 252 · 3.85 · 1024 |
| r = 11 | 1.52 · 1.39 · 85 | 1.52 · 1.42 · 88 | 1.43 · 1.36 · 85 |
| Lf = 1000 | 3.15 · 1.99 · 319 | 3.91 · 2.36 · 400 | 3.69 · 2.23 · 392 |
| Lf = 250 | 4.03 · 2.29 · 346 | 6.79 · 2.81 · 596 | 4.59 · 2.55 · 415 |
| m = 6 | 3.14 · 1.97 · 389 | 5.96 · 2.80 · 626 | 5.00 · 2.50 · 542 |
| m = 14 | 2.24 · 1.79 · 198 | 2.35 · 1.88 · 209 | 2.24 · 1.77 · 209 |
| P = 64 | 1.32 · 1.24 · 69 | 1.24 · 1.18 · 72 | 1.16 · 1.16 · 56 |
| P = 256 | 504 · 2.44 · 1024 | 456 · 2.24 · 1024 | 500 · 2.33 · 1024 |
| pGap0 = .5 | 249 · 5.45 · 1024 | 233 · 5.44 · 1024 | 273 · 5.44 · 1024 |
| eps = .2 | 3.22 · 2.05 · 316 | 3.62 · 2.13 · 392 | 3.10 · 2.05 · 323 |

- **Every setting I tried accelerates** and is far from a plateau.
- **What the parameters change is the clock:** where in the run the burst falls.
  - When it falls inside T (r = 9, P = 256, pGap0 = .5), the methods are exhausted within the run.
  - When it falls far beyond T (r = 11, P = 64), FULL only just accelerates, with s3/s1 of 1.2–1.5.
- **Lifespan hardly matters,** because the methods live in the almanac, not in heads.

## Why a flat learner with a fixed method can't match it

- **A fixed method stays at the blind rate.** The laws (a_i, g_i, c_i) are drawn afresh for each world. Any fixed guessing rule that ignores experience therefore succeeds at the blind rate, 2⁻¹⁰ per guess on average over worlds. Within one world its success rate is stationary, so C(t) is a straight line. FROZEN is exactly this: s3/s1 = 0.99, median C(T) 2495 against 5326 for FULL.
- **Only the methods can change the rate.** The population is fixed and so is effort, at one guess per fly per tick. The only way to raise the discovery rate is to predict aspects, which means knowing the world's laws. Those can only be found by experiments, and the experiments are the discoveries themselves.
- **A learner that improves at a fixed pace falls behind too.** FEED, with experiments at the blind rate, finds about 156 laws by T, roughly linearly. FULL finds about 354, at a rising rate. The gap grows with time, because FULL's experiment rate is set by its own methods and FEED's is not.

## Weaknesses (please read these before relying on the pass)

1. **The registered gate does not isolate RSI-2.**
   - FEED, a learner whose improver does *not* improve, passes G1 (16/16) and the registered secondary (16/16). Accumulating laws already make C convex, because each law doubles success on its aspect. And the slow start of the ledger makes any learner's K "accelerate" from the first third to the last.
   - The evidence that the improver itself improves is the post-hoc diagnostic: FULL's K-slope rises from the middle third to the last, and FEED's doesn't. A final would have to register that test, plus a FULL > FEED paired gate, before its claim could say "RSI-2".
2. **Three controls are degenerate.**
   - FROZEN, NOINHERIT and SHUFFLE all sit at the blind rate. NOINHERIT and SHUFFLE find almost nothing.
   - The reason: the ledger needs about 5000 ticks of collective experiments before the first law appears, and nothing outlives a 500-tick life under those arms.
   - So they show that methods must be built *across generations*. They don't show "learning that exists but doesn't compound".
   - WIPE is the informative control: each epoch learns 6–20 laws, then loses them.
   - SHUFFLE's wrong laws do little harm, because most of them never become usable.
3. **The world is bounded.** It has 1024 laws, and at T = 40000 they are all found by t ≈ 26000. After that, growth is linear at the maximum rate. "Not plateaued" holds only within T = 20000, and n was chosen (on dev seeds) so that exhaustion falls just after T.
4. **The learning procedure is fixed.** The enumerate-and-refute rule never changes. What improves is the set of laws, the predictors, and through them the rate and reach of experiments: a data flywheel plus an adjacent possible over methods. There is no learned learning algorithm, no meta-level and no variation or selection among methods. The improver speeds up because its own outputs feed it. It does not become a different algorithm.
5. **It is one hive mind.** The almanac and the ledger are shared by all flies. Individual flies are parallel experimenters, not owners of distinct methods.
6. **The world is constructed.** The laws are XOR-affine over only 8 features, with local parents and a 64-hypothesis space per aspect, and a confirmed law is exact. The structure was made to be learnable by exactly this procedure.
7. **The capability gain within T is modest.** FULL's C(T) is about 2.1× FROZEN's, and the final rate is about 4–5× blind. The dramatic part (×600) comes just after T. The clock depends on r and P: at P = 64, the s3/s1 ratio is only 1.2–1.3.
8. **Parameters were tuned after seeing dev curves:** n, the WIPE period and the secondary measure (see Disclosures). The screen seeds were untouched until the gate was frozen, but this is not a registered final.
9. **Seed spread is wider than in design C:** FULL's C(T) ranges from 4491 to 6885. Every sign test is still unanimous.

## Pass estimate

**Registered gate, frozen code, 48 fresh seeds: about 95% to pass.**
- FULL's s3/s1 minimum is 2.81, and its s5 is about 4.7× the 0.5·mean threshold, so G1 failing is very unlikely.
- The main risk is a control passing G1 by chance. Each control is a straight line with s3/s1 ≈ 1, so its acceleration sign test is a coin flip. On 48 seeds, a single control reaches p < .01 (33 of 48 or more) with probability 0.66%, or about 2.6% for any of the four. The paired gates are at the floor.

**A gate that also registers the flywheel test** (FULL's K-slope last/middle > 1, and FULL > FEED paired): **about 90%.** The screen margins are 16/16 at a median of 2.15 against 0.99, but this test is post hoc and has not been checked on fresh seeds.

**Reviewer acceptance is the bigger risk than the numbers,** because of weaknesses 1–4. Honest label for a pass: *"a fixed-population hive whose written laws generate the experiments that find further laws; law-finding accelerates (data flywheel + adjacent possible), in a bounded, constructed world."*
