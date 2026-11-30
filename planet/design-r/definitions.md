# Design R: sounding tubes with changing tuning

R keeps I2's wind, budget, two-point fit, notebook handoff and 80,000-tick horizon. It changes one physical assumption: a tube's tuning can change while its address and frequency stay fixed. A child reading is measured relative to the parent. A mistaken parent prediction can therefore affect the next experiment as well as the score on this one.

## One attempt

There are 16 plots, with one living fly on each. Lifetimes are 2,000 ticks, staggered as in I2. The newborn stays on the same plot. Each plot gets exactly one attempt per tick. The exogenous ticket supplies the uniform call frequency (0..4095), source-choice draw, challenge input `x`, blind guess and seal, and reading input `px`. The whole ticket and an independent 1/17 feed coin are drawn even on branches that ignore them. Each arm uses its own notebook and the same exogenous streams on a given seed. The same ticket need not produce the same target across arms.

At tick `t`, the world uses `epoch = floor((t-1)/1000)`. A site's law in that epoch is `L(x) = a*x + b (mod 17)`. A fit is an address and both coefficients, not a frequency-wide law. On a matching frequency, a fly selects uniformly among its held records for that frequency and predicts with the selected record. Otherwise it attempts a surface seal (`guess == seal`, odds 1/17). Every correct answer adds exactly one solve. The fly does not know the epoch, schedule, seed, true coefficients or evaluator's counts.

A surface grant supplies one absolute labeled point on a root. A nonleaf source grant supplies one labeled point on a child in that source's frame. At input `px` the recorded value is

```
childLaw(px) + parentLaw(x) - submittedParentAnswer   (mod 17).
```

A correct parent answer at this `x` removes the reference offset even if the whole fitted law is wrong. A wrong parent answer shifts the reading. A leaf grant still counts and has no reading. The payload reports target, frequency, `px` and the measured value, never the offset, parent truth or child coefficients. This measurement rule is the same for external and earned grants. It models a tuned instrument, not independent access to an unbiased child oracle.

The notebook keeps the first labeled point and interpolates a line through the next distinct input. (Amendment R1) In every learning arm, a new label that contradicts a held fit drops that fit, and the label starts a new one. A new label at the same input as an unfitted point replaces that point. This uses labels only, never the score. With mixed epochs or shifted readings the line can still be wrong. A fly with outcome feedback discards its selected record after a wrong keyed answer. It gets no corrected label from the failure. The address must collect two new points to be fitted again. The fly retains descendants and other records in the same band. Death normally transfers partial and fitted records together.

## Interventions

| Arm | Grant source and notebook difference |
|---|---|
| FULL | A correct answer grants the reading. The fly can refute its own wrong keyed answer. |
| FEED | Replace the grant decision with the independent 1/17 coin on the fly's own source. Otherwise FULL, including refutation. |
| FROZEN | Same earned grants, but never store a reading. |
| WIPE | FULL; clear partial and fitted records before ticks 5,001, 10,001, ... . The 80,000 sample precedes the next wipe. |
| NOINHERIT | FULL during life; clear the notebook before the newborn's first attempt. |
| VMFEED | Replace grants with FULL's realized per-plot grant totals placed uniformly without replacement among ticks on a separate tape. No FULL timestamps, targets, laws or answers. As in FEED, the fly may use its own outcome to refute. |
| SRCONLY | Grant every keyed visit, right or wrong. At the surface use the independent 1/17 tape. No score feedback and no refutation. |
| ALLGRANT | Grant every attempt, using the same source and measurement rule. No score feedback and no refutation. |
| CLOCK3 | Reported only, never gated (review change 5). The same as CLOCK, but back-loaded: by tick `t` it has made `floor((t/T1)^3 * N[i])` deliveries. |
| CLOCK | Learn nothing from play. After attempt `t` on plot `i`, bring the number of curriculum deliveries to `floor(t*N[i]/T1)`. `N[i]` is FULL's number of fit **events**, including refits, not its final count of correct laws. Each delivery installs the exact law current at that tick at the next breadth-first address (root order, then child index order). Cycle on exhaustion, refreshing on revisit. No outcome-dependent refresh, no FULL target or fit time. |

Each intervention uses the same source choice, response code, law field, wind tape, lifetimes and solve score. FEED and VMFEED isolate grant allocation without additionally withholding error feedback. The two source-only controls withhold that feedback by definition. ALLGRANT may receive far more data than FULL. Matched budgets give the external controls seed-specific information in totals only. CLOCK receives perfect laws and spends its whole budget even if FULL repeatedly fitted the same address. Equality of attempts does not imply equality of labels or of CPU work.

## Measurements and decision

Samples follow all 16 attempts and notebook updates on ticks 100, 200, ... , 80,000, using the epoch of the scored tick. `C(t)` counts cumulative solves. `K(t)` counts held address records whose **two coefficients** both equal their site's current law. It can fall due to drift, erasure or replacement. Only the evaluator performs this census. `held`, `ever` and `fitsPerPlot` count, respectively, currently held records, distinct addresses ever fitted, and cumulative fit events per plot. Those counts include fits that are wrong.

`gate.mjs` uses the I2 arithmetic. Each quarter covers the samples in `(0,20000]`, `(20000,40000]`, `(40000,60000]`, or `(60000,80000]`. Compute OLS slopes with intercept on integer sample times: `s1..s4` for `C`, `k1..k4` for `K`. `D = s4-s2`, `A = k4-k2`. Use exact BigInt rational slopes and cross-products. A win is strict. The one-sided sign test uses all `n` paired seeds; ties are non-wins. With `w` wins, pass iff `100 * sum(choose(n,i), i=w..n) < 2^n`. Display decimals never decide a result. A registered stage has 48 seeds.

| Component | Requirement |
|---|---|
| (a) | Two FULL sign tests: `s4>s3 && s3>s2`; separately `5*s4>6*s2`. |
| (b) | On **every** FULL seed, `2*ever <= reachable`. Keep I2's structural denominator: roots plus all children of currently held parents, counted once by unique parentage. Keep ever-fitted sites, including later refutations, in the numerator. Structural reach counts a source even if its model is stale; it is not the number of calibrated samples available this instant. |
| Headroom | On every FULL seed, `2*occupiedBands < 16*4096` at T1. Occupancy includes stale predictions. |
| Late | FULL solves in `(70000,80000]` exceed those in `(60000,70000]`, sign test. |
| (c) | Paired FULL D beats FEED, FROZEN, WIPE, NOINHERIT, and VMFEED separately. |
| (d) | FULL A is positive and beats FEED A and VMFEED A separately. |
| (e) | FEED, FROZEN, WIPE, and NOINHERIT each fail their own (a). |
| Integrity | Every arm makes `16*80000` attempts. Every NOINHERIT seed erases fits, makes keyed predictions, and has zero pre-birth uses. On every seed the complete 16-element VMFEED grant vector and CLOCK fit-event vector match FULL plot by plot, with totals agreeing with the counters. |
| Part 2 | FULL beats each of SRCONLY, ALLGRANT, CLOCK, and VMFEED on paired D and paired A. All eight tests pass. |

PASS requires every component. One missing or repeated arm/seed row is an error, not an exclusion. The higher-level claim also requires the independent home and blind registrations in the frozen goals document. A pass here does not measure whether the learner changes its update rule.

## Forest and replay

The pluggable interface and structural sample are in `blind/r-draw-brief.md`. Home has eight roots per plot, four children per nonleaf, and depth 12. Each of the 2,863,311,488 addresses has a fixed hashed frequency. All sites can drift. In epochs, reset periods are 8..20 at the surface, 8..19 below exposed basins, and 100..799 below sheltered basins; periods and phases vary by site. About a third of root basins are exposed. An interval can contain no change, and a redraw can repeat a law. Rates do not ramp up or slow down with the simulation clock.

From the repository root:

```sh
node planet/design-r/check.mjs
node planet/design-r/validate.mjs home
node planet/design-r/validate.mjs planet/design-r/toy-family.mjs
node planet/design-r/stage.mjs home 8501-8516 planet/design-r/my-replay.json
```

The stage refuses to overwrite an existing output. `home` selects the built-in family; otherwise the argument is a module path relative to the caller or absolute. It writes raw trajectories, exact metrics, per-arm counters and wall times, the seed list, and the verdict. Like m7, `run` rejects seeds 960000..999999 unless `opts.registered === true`. The CLI sets that flag only for a nonempty `R_RUN_ID`. That flag is a guard, not authority to start a registered bank.

## Pre-freeze amendments (review: `scratch/review-r/report.md`, verdict GO WITH REQUIRED CHANGES)

1. **Symmetric contradiction revision (R1).** Before R1, the notebook ignored every new label for a held fit. Outcome-blind arms therefore stayed stuck on epoch-0 roots, and a 2-line, label-only revision rule beat FULL 0/16. R1 gives that rule to every learning arm, FULL included. FEED and VMFEED no longer read a child through a source refuted on the same tick.
2. **Validator.** A fresh instance re-reads every value in reverse order, and a deep walk follows each root's first and last child. A stateful forest whose answers depend on call order is rejected (negative fixture).
3. **Guards.**
   - The verdict refuses rows whose summary fields disagree with their trajectory.
   - `R_RUN_ID` is trimmed.
   - The reserved seed range has negative fixtures.
   - `planet/final-r.mjs` and `frozen.json` were added.
4. **Brief.** The learner-feedback sentence and the leading example of clustered disturbance were removed. Drift regimes are listed symmetrically, and the depth requirement is stated in terms of the size of the run.
5. **Mandatory disclosures, part of every claim from R:**
   - **CLOCK is a constant-rate breadth-first curriculum.** It solves more attempts in total than FULL on every screened seed. A fixed back-loaded curriculum, CLOCK3 with the cube ramp, matches or beats FULL on D. In the rescreen, FULL beat CLOCK3 on D on only 12/48 home seeds, 0/16 estuary and 0/16 scree. A pass therefore shows faster growth than a constant-rate oracle with the same budget. It does not show faster growth than every fixed schedule. Any growth curve can be reproduced by an external schedule chosen after the fact.
   - **Inlining.** FULL's refutation and fitting rules are fixed code. A pass does not show a learner that changes its own update rule.
   - **Bounds.** There are 289 affine maps, an 80k-tick horizon, and a ceiling of 16 solves per tick.
   - **Home tuning.** The exposed/sheltered basin split was adopted after pilot seed 5 lost to linear CLOCK. Without it, the pilot home failed against CLOCK (12/16) in review, and uniform moderate drift (20–60 epochs) broke FULL's own flywheel. R works in a narrow range of drift regimes. Part 3 (blind worlds) is the guard.
6. **Rescreen after the amendments (exploration seeds, all 10 arms, unchanged gate).** Every component passed:

   | Screen | FULL paired D wins over ALLGRANT | FULL paired D wins over CLOCK3 (reported) |
   |---|---|---|
   | home, 9201–9248 | 44/48 | 12/48 |
   | estuary toy, 9201–9216 | 16/16 | 0/16 |
   | scree toy, 9201–9216 | 16/16 | 0/16 |

   Logs are in `planet/design-r/rescreen/`.
