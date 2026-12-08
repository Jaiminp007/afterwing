# R3 exploration: does a paid return visit speed discovery?

R3 tests whether a lineage can acquire **new** interior sites before their readings go stale. The first reading still requires access through the parent. Afterward, another matched wind can power one return through the same held parent. A plot chooses which child to read using the value of known outlets and calls observed among siblings. It never sees a law, drift schedule, future wind or score at the return reference.

**Decision: do not freeze. Zero of nine forests passed, including zero of the three exposed families.** All nine 16-seed screens completed. Eight forests passed part 2; none passed part 1. The fixed stopping rule required six full passes including two exposed passes. No 48-seed home extension, registered stage, blind draw, freeze or commit. Round 1 remains not shown; round 2 is **not shown (no design reached the generality screen)**.

## What failed

- **Families 3 and 4 failed only (b).** FULL exceeded the 1.2 factor on 16/16 in each forest. The median fourth-to-second quarter solve-rate ratios were 1.458 and 2.269. FULL also beat every gated comparator on both D and A on 16/16. But `ever/reachable` exceeded 0.5 on every seed (medians 0.855 and 0.618). An address remains in `ever` after its fit is lost. At the horizon the median `ever/held` ratios were 1.696 and 1.291, while `reachable/held` was only 2.013 and 2.093. The faster growth did not leave enough unused structural reach.
- **Family 5 failed on growth as well as (b).** Its median solve-rate ratio was 1.019, and no seed reached 1.2. Median `ever/reachable` was 1.239. Final occupied calls used only 1.02% of band slots at the median; this was not frequency saturation. FULL beat linear CLOCK on D on 0/16 and on A on 2/16.
- **The other six forests failed only band headroom.** R3 reached half the available calls on all 16 seeds in R3 home, R home, estuary and pilot home. Even in scree and uniform drift, where median occupancy stayed below 50% (48.71% and 47.94%), three and two seeds respectively crossed or reached the limit. The rule requires every seed to stay below it.
- **The matched clock still solved more in total on all 144 forest-seeds.** Eight part-2 passes concern growth between quarters, not total solves. FULL also lost all 16 paired D comparisons to the back-loaded CLOCK3 in six forests. The rate and order of a fixed curriculum matter.

The stopping decision was knowable before the campaign finished. Families 3 and 5 already failed (b) on 9401 (`9807/11129` and `1593/1261` ever/reachable). No later seed could repair an every-seed failure. All remaining screens continued with the original code.

## What ran

The experiment uses Node v22.19.0 at repository base `8545d48dfcc867a75f08a100e889203013cbf08b`. The candidate, nine forest modules, comparators and decision rule were fixed before the first exploration seed. No per-forest settings.

| Simulation or check | Seeds | Scope |
|---|---|---|
| `check.mjs` | 1 | All ten arms, 80k, single switching root. Checks grant, prediction, revision, erasure and clock budgets. |
| Same invocation | 2 | Estuary FULL twice at 20k, exact trajectory and counter replay. Missing-budget calls reject before creating plots. |
| Same invocation | 3 | All ten arms at 20k on four offset-drifting roots. Checks that label-only arms acquire and use the same repair prior. |
| Same invocation | 4 | ALLGRANT at 20k on a reversing slope-persistence regime. |
| Same invocation | 5 | CLOCK and CLOCK3 at 20k on a three-root fixture; both deliver two distinct calls. FULL at 80k on a changing-root relay fixture. Successful wind-source answers sometimes route shifted child readings through other parents. |
| Structural validation | 1, 2 | All nine forest factories on all 16 plots. No attempts, learning, or scores. Negative fixtures also run in `check.mjs`. |
| Nine-forest screen | 9401..9416 | Same 16 paired seeds in every forest; ten arms per seed, 16 plots, 80k ticks per plot. Each arm has 1,280,000 attempts and 800 samples. |

The fixture invocation took 5.921 s wall time. The structural checks took 1.103 s (R3 home), 1.014 s (R home), 0.790 s (estuary), 1.086 s (scree), 3.806 s (family 3), 30.266 s (family 4), 0.919 s (family 5), 0.985 s (uniform drift) and 1.017 s (pilot home). Synthetic gate rows use IDs 9401..9408 but run no world. Numeric seed-guard tests reject values in and outside the reserved bank before any simulation. No registered seed was simulated.

The detached campaign ran from `2026-12-08T01:11:19.626Z` to `01:31:21.929Z` (20 min 2.303 s). It produced 144 seed archives and 1,440 arm-seed rows. Each archive contains ten trajectories, exact rational scores, diagnostics and timers. A singleton verdict in an archive is not a forest verdict. `audit.mjs` combined the 16 matched seeds before deciding each forest. It checked against the original R gate, recomputed every OLS slope from centered integer samples and compared paired wins, budgets, summaries and conservation against the raw rows. `screen/banks.json` contains the combined verdicts, including exact tails and ties.

Physical time uses one grant per label, not one CPU operation. The stage times are wall and process CPU seconds per **seed**, aggregated within forest. Timers exclude compression and final output; seed wall times cannot be added to infer elapsed campaign time because six stages run concurrently. Exact per-arm times are in the archives.

## Fair comparison and limits

- The selectors, return slot, sibling estimates, audits, old-slope repair votes and label contradictions are the same code in all learning arms. Only the registered interventions differ. FROZEN has no stored state. Erasing a notebook erases the discovery policy's evidence and reservation as well as fitted laws.
- FULL does not get a free check of its return parent. Its wind source can score correctly while its return parent shifts the next label. FULL and outcome-blind controls must detect these errors with ordinary evidence.
- CLOCK receives true laws in breadth-first order at an exactly matched per-plot installation count. Within each layer it covers unseen calls first, then repeats. Giving it the static layout makes it a stronger comparator for call coverage than a ticket or address-order cutoff. This is not an optimal schedule for all drift processes. CLOCK3 tests a fixed back-loaded schedule and never decides a pass.
- The exposed families informed the design; none is blind evidence. The same seeds across forests do not give nine independent statistical replications. R3 home and R home differ in sibling call correlations, not in topology or drift. Even a qualifying screen would not show operational full RSI.
- This is one combined intervention. It does not isolate the effects of directed selection, return physics and the strengthened CLOCK order. Historical R2 results used different seeds and do not furnish paired treatment effects. The rules that interpret the inherited evidence are fixed code; the field has 289 possible laws, and the population cannot solve more than 16 attempts per tick.

## Reproduction

From the repository root:

```sh
node planet/design-r3/check.mjs
node planet/design-r3/validate.mjs blind/r-world-4.mjs
node planet/design-r3/campaign.mjs screen
node planet/design-r3/audit.mjs
```

The campaign skips complete seed archives and rejects unreadable ones. To reproduce from scratch, use a clean copy with an empty `planet/design-r3/screen/`. The stage refuses to overwrite an archive. The campaign's `extension` command requires the full nine-forest screen to qualify. The notebook implementation SHA-256 was `aab8c4cb52a1fc6d06bc5a6ed2bba6af9868cf72af313a92131bc7b9f050c83e` at launch. The gate and validator are byte-identical to R2.

## How to read the tables

Order, factor, late and A+ count FULL sign-test wins; 14/16 are needed for each. Both (b) and headroom require 16/16. The two order/factor tests together define (a); (e) requires each of FEED, FROZEN, WIPE and NOINHERIT to fail its own (a). The three final marks are part 1, part 2 and their conjunction.

Each paired cell counts strict FULL wins, first on D, then on A. A tie is a non-win. CLOCK3 is descriptive. The access figures are medians over seeds, each seed aggregating 16 plots. A first interior visit is a new address observed in the notebook; a cross-parent return uses a different reference from the wind source. A shift is an evaluator diagnostic, never a learner input.

### Gate components

| Forest | n | Order | Factor | b | Headroom | Late | A+ | c/d/e/integrity | Part 1/2/all |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| home | 16 | 16 | 16 | 16 | 0 | 16 | 16 | P/P/P/P | F/P/F |
| rhome | 16 | 16 | 16 | 16 | 0 | 16 | 16 | P/P/P/P | F/P/F |
| estuary | 16 | 16 | 16 | 16 | 0 | 16 | 16 | P/P/P/P | F/P/F |
| scree | 16 | 16 | 16 | 16 | 13 | 16 | 16 | P/P/P/P | F/P/F |
| family3 | 16 | 16 | 16 | 0 | 16 | 16 | 16 | P/P/P/P | F/P/F |
| family4 | 16 | 16 | 16 | 0 | 16 | 16 | 16 | P/P/P/P | F/P/F |
| family5 | 16 | 14 | 0 | 0 | 16 | 8 | 1 | P/F/P/P | F/F/F |
| uniform | 16 | 16 | 16 | 16 | 14 | 16 | 16 | P/P/P/P | F/P/F |
| pilot | 16 | 16 | 16 | 16 | 0 | 16 | 16 | P/P/P/P | F/P/F |

### Paired wins (D/A)

| Forest | FEED | FROZEN | WIPE | NOINHERIT | VMFEED | SRCONLY | ALLGRANT | CLOCK | CLOCK3 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| home | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 |
| rhome | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 |
| estuary | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 0/16 |
| scree | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 0/16 |
| family3 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 0/0 |
| family4 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 0/0 |
| family5 | 16/1 | 16/1 | 16/1 | 16/3 | 16/1 | 7/3 | 6/5 | 0/2 | 0/0 |
| uniform | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 |
| pilot | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 16/16 | 0/16 |

### Comparator own wins (order/factor)

| Forest | FEED | FROZEN | WIPE | NOINHERIT | VMFEED | SRCONLY | ALLGRANT | CLOCK | CLOCK3 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| home | 1/0 | 1/0 | 1/0 | 2/0 | 15/0 | 16/16 | 16/16 | 16/16 | 16/16 |
| rhome | 1/0 | 1/0 | 1/0 | 2/0 | 16/0 | 16/16 | 16/16 | 9/16 | 16/16 |
| estuary | 3/0 | 1/0 | 3/0 | 1/0 | 16/16 | 16/16 | 16/16 | 2/16 | 16/16 |
| scree | 4/0 | 1/0 | 1/0 | 1/0 | 14/0 | 16/16 | 16/16 | 16/16 | 16/16 |
| family3 | 3/0 | 1/0 | 0/0 | 1/0 | 2/0 | 14/0 | 12/0 | 14/10 | 16/16 |
| family4 | 12/0 | 1/0 | 2/0 | 1/0 | 16/0 | 16/16 | 16/16 | 16/16 | 16/16 |
| family5 | 1/0 | 1/0 | 1/0 | 1/0 | 1/0 | 16/0 | 14/0 | 16/16 | 16/16 |
| uniform | 1/0 | 1/0 | 1/0 | 1/0 | 1/0 | 16/16 | 16/16 | 0/0 | 16/16 |
| pilot | 2/0 | 1/0 | 1/0 | 2/0 | 16/6 | 16/16 | 16/16 | 0/16 | 16/16 |

### Access and drift in FULL

| Forest | Q4/Q2 median | Q4/Q2 range | Ever/reachable median | First interior visits | Cross-parent returns | Shifted returns | Correct laws at end | CLOCK solves more, seeds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| home | 5.676 | 5.403..6.015 | 0.263 | 86378.5 | 81757 | 80 | 77001 | 16 |
| rhome | 7.046 | 6.849..7.282 | 0.262 | 128131.5 | 120510.5 | 113.5 | 113738 | 16 |
| estuary | 6.302 | 6.083..6.437 | 0.344 | 153711.5 | 147281.5 | 10 | 138595.5 | 16 |
| scree | 4.102 | 4.000..4.249 | 0.347 | 55886 | 59943.5 | 342.5 | 41842 | 16 |
| family3 | 1.458 | 1.384..1.517 | 0.855 | 11236 | 14549 | 159.5 | 5492 | 16 |
| family4 | 2.269 | 2.232..2.320 | 0.618 | 41364.5 | 49556.5 | 231.5 | 27609 | 16 |
| family5 | 1.019 | 1.000..1.040 | 1.239 | 1502.5 | 1741 | 82.5 | 608 | 16 |
| uniform | 4.013 | 3.887..4.184 | 0.339 | 59824.5 | 61595 | 472.5 | 37132.5 | 16 |
| pilot | 7.097 | 7.016..7.309 | 0.259 | 155263 | 146028 | 108 | 138299 | 16 |

### Simulation time in seconds

| Forest | n | Sum seed wall | Sum seed CPU | Median seed wall | Range seed wall |
| --- | --- | --- | --- | --- | --- |
| home | 16 | 581.424 | 598.188 | 35.416 | 27.022..54.198 |
| rhome | 16 | 814.107 | 837.074 | 51.113 | 42.602..60.671 |
| estuary | 16 | 1020.655 | 1042.800 | 63.298 | 54.564..79.817 |
| scree | 16 | 584.729 | 601.513 | 35.128 | 28.566..43.534 |
| family3 | 16 | 327.138 | 341.970 | 20.501 | 17.645..22.271 |
| family4 | 16 | 2049.984 | 1984.841 | 128.324 | 119.812..142.652 |
| family5 | 16 | 82.240 | 92.734 | 5.161 | 4.634..5.919 |
| uniform | 16 | 603.117 | 623.264 | 38.163 | 29.015..47.374 |
| pilot | 16 | 970.001 | 993.096 | 61.133 | 46.468..76.875 |

Qualifies: false ; screen passes: none
