# R2 exploration: does cheaper repair make growth transfer?

This experiment tests a single change to R: learn from the lineage's own reading pairs when to reuse a site's slope. The decision to use R's home, the threshold (more supporting than contrary pairs), the two depth classes, and the accounting rule were fixed before the 9301..9316 screen. No parameter, comparator, forest, or gate was changed in response to its results.

**Verdict: do not freeze this candidate as a generality improvement.** It passed both parts on three of eight distinct exploration forests: home, estuary, and scree. It passed the separate 48-seed home run but none of the three exposed families passed the full gate. Two other stress regimes failed. Neither that 0/3 nor the home pass is a round-2 registered result. Round 1 remains not shown; no new blind family was drawn or tested here.

## What improved, and what did not

- **Family 5: repair works without compounding.** FULL made a median 4,107.5 one-label installations and confirmed 4,047.5 with a later distinct label. Against R on the same seeds, R2 gained a median 227 solves, with a gain on 16/16. It gained a median 9.5 correct records at the horizon, but improved D on only 5/16 and A on 6/16. Its median Q4/Q2 was 1.003, nowhere near 1.2. About 94% of FULL's readings still came from roots, and its median deepest fitted level was five. Cheaper repairs did not remove the access bottleneck.
- **Family 3: little change.** R2 gained a median 13 solves over R and only 0.5 correct records at the horizon. D improved on 8/16 and A on 5/16. FULL's own quarter ordering held on all seeds, but it missed the factor on all seeds. Mixed drift produced more changed-slope than same-slope votes.
- **Family 4: growth without structural headroom under (b).** The solve-rate factor held 16/16, and part 2 passed. But `2*ever<=reachable` held on 0/16. The median ratio was 0.680, above the allowed 0.5. This is not band saturation: the separate occupied-band headroom test passed on every seed. The numerator includes old addresses whose parents are no longer held; this is why a ratio can even exceed one, as in family 5. The registered denominator stays unchanged.
- **Home and stress regimes.** The home extension passed, including 46/48 paired D wins against ALLGRANT. FULL made only two one-label installations per seed at the median, both at home and in uniform drift. Home therefore provides little evidence that the new shortcut explains its pass. In uniform drift FULL beat SRCONLY, ALLGRANT, and CLOCK on both measures, but missed the factor 16 times and beat VMFEED on A on only 7/16 seeds. Late and (b) also failed. Pilot home passed part 1 and beat CLOCK on both measures 16/16, but beat ALLGRANT on D only 10/16.
- **Clocks.** Linear CLOCK solved more attempts in total on every screened seed. FULL beat CLOCK3 on D on 10/48 home-extension seeds and on 0/16 in every non-home forest. A home growth win over linear CLOCK does not establish an advantage over arbitrary fixed schedules.

## Limits

The rule helps only after a site has been fitted at least once. A new interior still needs two distinct labels, and a matching parent still gets only one opportunity per selected wind ticket. The association between sparse interior readings and poor growth is measured; no intervention here isolates access as the only cause. Even where drift is purely in the intercept, a two-label vote can see two different epochs. The unweighted lifetime counts can adapt slowly after a regime change. The exposed worlds informed the design, and the known home was tuned in R. Sixteen-seed screens have a coarse 14-win cutoff; sharing the seeds across families does not make those families independent draws. The rule is fixed code over inherited history, not self-modifying code. The field has 289 possible affine laws, the population can solve at most 16 attempts per tick, and the data stop at tick 80,000.

## What ran

- **Development, seeds 1..5.** `check.mjs` ran twice: the first pass included seed 1 (ten-arm switching-root fixture, 80k), seed 2 (estuary FULL deterministic replay twice, 20k), and seed 3 (ten-arm offset-shift symmetry fixture, 20k). The second pass repeated those fixtures, plus seed 4 (ALLGRANT prior reversal, 20k) and seed 5 (one R2 CLOCK and one R CLOCK on family 4, 20k). All passed. The reversal fixture requires exactly 17 trial installations and 29 total installations per plot. After removing the five new zero-valued diagnostics, the clocks matched at every sample and counter.
- **Guard tests do not simulate.** Invalid inputs, unapproved seed ranges, and reserved ranges were rejected. Synthetic trajectories use seed IDs 9301..9308 without running a world. The negative forest tests and structural validation use only dev seeds 1 and 2.
- **Validation.** The structural validator passed on home, estuary, scree, exposed families 3..5, and the two reconstructed review regimes. R home is identical to home. `screen/structural.txt` records the fresh validation of scree and families 3..5 after resumption.
- **Full screen, 9301..9316 inclusive.** Ten arms, 80,000 ticks, in R2 home, R home, estuary, scree, exposed families 3, 4 and 5, uniform drift 20..60, and pilot home. R home was run separately with the original factory. It tests exact replay, not a ninth independent forest. Family 4 uses all 16 seeds.
- **Home extension, 9317..9364 inclusive.** All ten arms on a disjoint 48-seed exploration bank. This is not a registered stage B or final.
- **Post-screen diagnosis, 9301..9316 inclusive.** On the two motivating forests only (3 and 5), R's unchanged FULL arm ran once per seed to permit paired R2-minus-R comparisons. This was chosen after seeing the initial screen failures. It did not change the learner or any verdict. `compare-r.mjs` records the raw R rows. Historical `results/r/{3,5}-B.json` were read, not simulated, and their seeds are not pooled with exploration.

The full screen and extension contain 1,920 arm-seed rows, including the 160-row exact home replay. Each has 1,280,000 attempts and 800 samples. No registered simulation, final runner, freeze, or commit was made.

**Interrupted run.** On November 30, the original family-4 process printed completion for seeds 9301..9314. Its trailing log bytes were unreadable; 9315..9316 may have started. The stage writes trajectories only on completion, so no scored rows or timings survived. At resumption on December 7 (December 8 UTC), the process and original shell were gone. Both the log and the zero-byte placeholder were preserved under `screen/family4-interrupted.*`. Only family 4 was repeated, over the original 16 seeds, with no design change. The incomplete attempt contributes no wins and no extra seeds. The eight other completed screens and both paired baselines were read from their original archives. The previously unstarted home extension ran alongside the family-4 replay. The structural-validation batch in flight at interruption also had no surviving terminal result; that first attempt is not counted as a verified pass. No exact runtime was recorded for dev fixtures or the interrupted work.

## Reading the results

`D` is the difference in cumulative-solve slopes between quarters 4 and 2. `A` is the same difference for currently correct held laws. A win is strict; ties stay in the denominator. A sign test needs 14/16 or 33/48. The non-exhaustion and headroom columns count seeds satisfying the predicate, but require **all** seeds. The four controls' own (a) failures are bank-level decisions. CLOCK3 is descriptive. A `P` or `F` reports a bank decision, not a number of per-seed passes.

The paired table includes every gated comparison plus the other pairings available from R. The own-wins table includes all controls, not just those that failed. For repair use, counts are medians of FULL seed totals across the 16 plots; a confirmation column counts distinct second labels, not score bits. In the R2-minus-R table the number outside parentheses is the median **paired difference**; the parenthesized count is the number of positive differences. `D` and `A` are in units per tick. Decimal rounding is for display only.

The tables at the end give all gate counts, paired baselines, and timings. `node planet/design-r2/audit.mjs` regenerates them from the archives. It checks exact seed coverage, one row per arm, per-plot budgets, trajectory summaries, the original frozen verdict, and every reported OLS slope against a separate centered-integer calculation. It also compares all untimed home and R-home fields seed by seed.

## Reproduce

From the repo root, with Node 22:

```sh
node planet/design-r2/check.mjs
node planet/design-r2/validate.mjs home
node planet/design-r2/stage.mjs home 9301-9316 planet/design-r2/home-replay.json.gz
node planet/design-r2/audit.mjs
```

The stage takes `home`, `uniformDrift`, `pilotHome`, or a forest module path. Use the original forest paths in `audit.mjs` for other rows. Use a new output path; the stage refuses to overwrite. The `screen/` archives contain each arm's raw trajectory, exact rational metrics, counters, timing, and the full gate including sign-test ties, tails, and denominators. `screen/r-baseline-{3,5}.json.gz` contain R FULL trajectories, not a ten-arm gate. The CLI `.log` files give the seed completion list and summary. Wall and process CPU times in the tables cover simulation and verdict, not final compression; per-seed times sum the ten arm timers and exclude gate and I/O. Up to four family stages ran concurrently, so their wall times are not additive.

## Audited tables

### Frozen gate components

| Run | n | Order | Factor | b | Headroom | Late | A+ | c/d/e/integrity | Part 1/2/all |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| home | 16 | 16 | 16 | 16 | 16 | 16 | 16 | P/P/P/P | P/P/P |
| rhome | 16 | 16 | 16 | 16 | 16 | 16 | 16 | P/P/P/P | P/P/P |
| estuary | 16 | 16 | 16 | 16 | 16 | 16 | 16 | P/P/P/P | P/P/P |
| scree | 16 | 16 | 16 | 16 | 16 | 16 | 16 | P/P/P/P | P/P/P |
| family3 | 16 | 16 | 0 | 0 | 16 | 12 | 0 | P/F/P/P | F/F/F |
| family4 | 16 | 16 | 16 | 0 | 16 | 16 | 15 | P/P/P/P | F/P/F |
| family5 | 16 | 5 | 0 | 0 | 16 | 5 | 1 | F/F/P/P | F/F/F |
| uniform | 16 | 16 | 0 | 1 | 16 | 13 | 6 | P/F/P/P | F/F/F |
| pilot | 16 | 16 | 16 | 16 | 16 | 16 | 16 | P/P/P/P | P/F/F |
| home48 | 48 | 48 | 48 | 48 | 48 | 48 | 48 | P/P/P/P | P/P/P |

### Paired wins, FULL D / FULL A

| Run | n | FEED | FROZEN | WIPE | NOINHERIT | VMFEED | SRCONLY | ALLGRANT | CLOCK | CLOCK3 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| home | 16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 14/16 | 16/16 | 4/16 |
| rhome | 16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 14/16 | 16/16 | 4/16 |
| estuary | 16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 0/16 |
| scree | 16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 0/0 |
| family3 | 16 | 16/1 | 16/0 | 16/1 | 16/1 | 16/1 | 16/14 | 16/15 | 0/16 | 0/0 |
| family4 | 16 | 16/15 | 16/15 | 16/15 | 16/15 | 16/15 | 16/16 | 16/16 | 16/16 | 0/0 |
| family5 | 16 | 15/1 | 13/1 | 15/1 | 15/0 | 15/1 | 0/12 | 2/14 | 0/2 | 0/0 |
| uniform | 16 | 16/7 | 16/6 | 16/6 | 16/6 | 16/7 | 16/16 | 16/16 | 16/16 | 0/0 |
| pilot | 16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 10/16 | 16/16 | 0/16 |
| home48 | 48 | 48/48 | 48/48 | 48/48 | 48/48 | 48/48 | 48/48 | 46/48 | 48/48 | 10/48 |

### Comparator own wins, order / factor / A positive

| Run | n | FEED | FROZEN | WIPE | NOINHERIT | VMFEED | SRCONLY | ALLGRANT | CLOCK | CLOCK3 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| home | 16 | 4/0/11 | 4/0/0 | 4/0/10 | 5/0/11 | 5/0/14 | 16/16/16 | 16/16/16 | 16/16/2 | 16/16/16 |
| rhome | 16 | 4/0/11 | 4/0/0 | 4/0/10 | 5/0/11 | 5/0/14 | 16/16/16 | 16/16/16 | 16/16/2 | 16/16/16 |
| estuary | 16 | 4/0/14 | 4/0/0 | 4/0/11 | 4/0/11 | 6/0/14 | 16/16/16 | 16/16/16 | 16/16/0 | 16/16/16 |
| scree | 16 | 4/0/13 | 4/0/0 | 4/0/6 | 2/0/12 | 5/0/12 | 16/16/16 | 16/16/16 | 16/16/0 | 16/16/16 |
| family3 | 16 | 1/0/6 | 4/0/0 | 4/0/7 | 3/0/12 | 2/0/6 | 15/0/0 | 15/0/0 | 16/0/0 | 16/16/16 |
| family4 | 16 | 5/0/7 | 4/0/0 | 4/0/11 | 4/0/11 | 7/0/7 | 16/16/0 | 16/16/0 | 16/16/0 | 16/16/16 |
| family5 | 16 | 4/0/8 | 4/0/0 | 5/0/9 | 4/0/11 | 5/0/7 | 6/0/0 | 6/0/0 | 16/16/8 | 16/16/16 |
| uniform | 16 | 4/0/4 | 4/0/0 | 3/0/9 | 5/0/11 | 4/0/6 | 16/0/0 | 16/0/0 | 8/0/0 | 16/16/16 |
| pilot | 16 | 5/0/12 | 4/0/0 | 3/0/9 | 5/0/11 | 5/0/14 | 16/16/16 | 16/16/16 | 16/16/0 | 16/16/16 |
| home48 | 48 | 9/0/28 | 8/0/0 | 9/0/21 | 7/0/30 | 10/0/36 | 48/48/48 | 48/48/48 | 48/48/6 | 48/48/48 |

### Repair use and growth

| Run | Median Q4/Q2 | Range | Trial installs | Second label confirms | Score refutes trial | Same votes | Changed votes | CLOCK solves more (seeds) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| home | 1.785 | 1.607..1.881 | 2 | 0 | 0 | 59 | 1002 | 16 |
| rhome | 1.785 | 1.607..1.881 | 2 | 0 | 0 | 59 | 1002 | 16 |
| estuary | 2.443 | 2.388..2.554 | 2302.5 | 1778.5 | 146.5 | 1893 | 172.5 | 16 |
| scree | 1.39 | 1.359..1.415 | 2 | 0 | 1 | 56.5 | 1083.5 | 16 |
| family3 | 1.06 | 1.034..1.084 | 290.5 | 99 | 21 | 998.5 | 2246.5 | 16 |
| family4 | 1.378 | 1.335..1.413 | 1121 | 599 | 109 | 1600.5 | 2658.5 | 16 |
| family5 | 1.003 | 0.986..1.029 | 4107.5 | 4047.5 | 37.5 | 4378.5 | 691 | 16 |
| uniform | 1.083 | 1.06..1.115 | 2 | 0 | 0 | 37.5 | 737.5 | 16 |
| pilot | 2.096 | 1.984..2.159 | 2 | 0 | 0 | 85 | 1542.5 | 16 |
| home48 | 1.783 | 1.612..1.944 | 2 | 0 | 0.5 | 56.5 | 1011.5 | 48 |

### Paired R2 minus R, FULL only

| Run | Final K | Held | Solves | D | A | R wall s | R CPU s |
| --- | --- | --- | --- | --- | --- | --- | --- |
| family3 | 0.5 (8/16) | 0 (7/16) | 13 (13/16) | 9.9377e-7 (8/16) | -0.000039848 (5/16) | 9.73 | 9.89 |
| family5 | 9.5 (14/16) | 15 (15/16) | 227 (16/16) | -0.00048754 (5/16) | -0.00019173 (6/16) | 5.578 | 5.532 |

### FULL access at the horizon, seed medians

| Run | Correct K | Held | Ever | Reachable | Ever/reachable | Root labels (%) | Deepest fitted level |
| --- | --- | --- | --- | --- | --- | --- | --- |
| home | 7059.5 | 7169.5 | 7691.5 | 28806 | 0.266 | 70.155 | 10 |
| rhome | 7059.5 | 7169.5 | 7691.5 | 28806 | 0.266 | 70.155 | 10 |
| estuary | 14778 | 15099.5 | 15721.5 | 45490.5 | 0.346 | 52.533 | 12 |
| scree | 3382 | 3607 | 4695 | 11980.5 | 0.393 | 78.587 | 10 |
| family3 | 973.5 | 1156.5 | 2503.5 | 3425.5 | 0.749 | 86.998 | 8.5 |
| family4 | 5256 | 5810 | 8990.5 | 13248.5 | 0.68 | 62.444 | 10 |
| family5 | 360 | 431.5 | 918.5 | 882 | 1.043 | 94.303 | 5 |
| uniform | 872.5 | 1046 | 2268 | 4312 | 0.534 | 89.126 | 9 |
| pilot | 10303.5 | 10428 | 10918 | 41836 | 0.261 | 62.41 | 10 |
| home48 | 7023 | 7132.5 | 7647.5 | 28658 | 0.266 | 70.32 | 11 |

### Runtime

| Run | n | Stage wall s | CPU s | Median s/seed | Range s/seed |
| --- | --- | --- | --- | --- | --- |
| home | 16 | 75.832 | 77.063 | 4.704 | 4.417..5.384 |
| rhome | 16 | 76.942 | 78.093 | 4.728 | 4.387..5.443 |
| estuary | 16 | 115.093 | 119.375 | 6.962 | 5.934..9.729 |
| scree | 16 | 66.989 | 66.734 | 4.099 | 3.527..5.873 |
| family3 | 16 | 79.319 | 79.547 | 4.92 | 4.689..5.448 |
| family4 | 16 | 400.786 | 387.812 | 25.215 | 20.927..29.043 |
| family5 | 16 | 65.099 | 64.594 | 4.011 | 3.864..4.3 |
| uniform | 16 | 64.086 | 64 | 3.999 | 3.582..4.613 |
| pilot | 16 | 79.756 | 82.203 | 4.844 | 4.133..5.994 |
| home48 | 48 | 227.873 | 220.547 | 4.475 | 3.916..8.564 |
