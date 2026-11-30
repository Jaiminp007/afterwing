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

The notebook keeps the first labeled point and interpolates a line through the next distinct input. It ignores further labels for a held fit. With mixed epochs or shifted readings the line can be wrong. A fly with outcome feedback discards its selected record after a wrong keyed answer. It gets no corrected label from the failure. The address must collect two new points to be fitted again. The fly retains descendants and other records in the same band. Death normally transfers partial and fitted records together.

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
