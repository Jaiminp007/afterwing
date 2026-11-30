# Design R exploration: does a fly benefit from knowing it was wrong?

**Recommend R for independent pre-freeze review.** On home exploration seeds 8517..8564, FULL passed every I2 component and beat every named comparator on both paired slope differences, 48/48. Both non-home toy families passed the same gate on 16 seeds. CLOCK nevertheless solved more attempts by tick 80,000 on **every** paired seed in all four screens. These results distinguish growth rates, not overall superiority. No registered seeds or blind draws were run. Operational full RSI has not been shown.

## What changed

A tube's affine law can drift. A correct parent answer calibrates a child reading; a wrong answer leaves the parent's phase error in that reading. The fly learns from points, not coefficients. Feedback lets FULL discard a refuted parent and start over. A stale model is not necessarily wrong on every input. The evaluator counts a law in `K` only if both coefficients are current.

Everything, including the reference offset, is common across arms except the specified interventions. The source-only and all-grant arms receive their readings even when wrong, but no outcome bit. FEED and VMFEED get independent grants **and retain the ability to refute**. CLOCK installs exact current laws at evenly spaced times, breadth-first, with the same number of fit events per plot as FULL, including repeated fits. Replacing earned grants with unlimited grants does not by itself buy correct calibration. See [definitions](definitions.md) for the contract.

## Home, 48 seeds

The unit is a world seed, not a fly, attempt, or sample. `D` is the Q4 minus Q2 solve slope (solves/tick); `A` is the analogous difference in current-correct-fit slopes (fits/tick). The median columns are display values. The gate compares the exact differences **within a seed** before counting wins.

| Arm | Own strict order /48 | Own factor /48 | Own A>0 /48 | Median D | Median A | FULL wins D /48 | FULL wins A /48 |
|---|---:|---:|---:|---:|---:|---:|---:|
| FULL | 48 | 48 | 48 | 0.60101 | 0.14774 | n/a | n/a |
| FEED | 7 | 0 | 28 | -0.00032 | 0.00007 | 48 | 48 |
| FROZEN | 6 | 0 | 0 | 0.00043 | 0 | 48 | 48 |
| WIPE | 6 | 0 | 29 | -0.00070 | 0.00010 | 48 | 48 |
| NOINHERIT | 7 | 0 | 22 | -0.00083 | -0.00001 | 48 | 48 |
| VMFEED | 6 | 0 | 30 | 0.00006 | 0.00008 | 48 | 48 |
| SRCONLY | 48 | 13 | 48 | 0.16938 | 0.04283 | 48 | 48 |
| ALLGRANT | 48 | 18 | 48 | 0.17903 | 0.04376 | 48 | 48 |
| CLOCK | 48 | 48 | 5 | 0.42695 | -0.00968 | 48 | 48 |

| Gate component | Home result on 8517..8564 |
|---|---|
| (a) | Joint strict ordering 48/48; factor 48/48. FULL `s4/s2` ranged from 1.4954 to 1.7055 (required >1.2). |
| (b) | 48/48 met the bound. Ever fitted / structurally accessible: 26.48%..27.10% (limit 50%). Even subtracting 16 children for every currently wrong held record, the largest fraction was 30.17% rounded up. |
| Headroom | 48/48; occupied 6.59%..9.37% of plot-frequency slots (limit strictly below 50%). Median occupied slots at the four quarter ends: 250, 632, 1,759.5, 4,960.5 out of 65,536. |
| Late | 48/48; the last 10k ticks added 2,928..4,381 more solves than the previous 10k. The two increment ranges were 13,824..15,821 and 17,065..20,202. |
| (c) | 48/48 separately against each of FEED, FROZEN, WIPE, NOINHERIT and VMFEED on D. |
| (d) | FULL A>0, FULL A>FEED A and FULL A>VMFEED A each won 48/48. |
| (e) | All four controls failed (a). None reached the factor threshold on any of 48 seeds. |
| Part 2 | 48/48 on D and 48/48 on A against **each** of SRCONLY, ALLGRANT, CLOCK and VMFEED. Smallest paired D margin over CLOCK: 0.13576 solves/tick (rounded). |
| Integrity | 432/432 arm-seed runs used exactly 1,280,000 attempts. Both per-plot vector matches held on 48/48. NOINHERIT erased 5,126..5,173 fits, made 2,045..2,208 keyed attempts and had zero pre-birth uses on every seed. |

Every required positive home sign test had exact tail `1/281474976710656`; 33 wins would suffice at n=48. FULL refuted 1,145..1,291 records per seed, and had no shifted child labels. It received 72,941..74,422 root labels and 19,202..27,506 child labels. SRCONLY received 39,185..47,120 shifted child labels, ALLGRANT 39,511..48,008. CLOCK received 5,723..7,669 perfect law installations, and ended with 106,431..126,381 solves versus FULL's 93,196..101,429. Its ability to pass (a) alone is why paired tests matter.

## Robustness

The same code and gate ran on the initial home screen and two independently specified **registrant-written**, not blind, toys. Estuary has twelve roots, ternary branching, sibling slope inheritance, and offset-only tidal drift. Scree has nine roots, variable fan-out, dead ends, uneven frequency density, and fast-changing sites at every depth. Neither toy was changed or replaced after its run. The screens share seeds and therefore are not 48 independent draws of forest families.

| Family, seeds 8501..8516 | FULL order / factor / A>0 | (b) / headroom / late | FULL D / A vs **each** of the other eight | (e) / integrity | FULL median D / A | FULL `s4/s2` range | Smallest paired D margin vs CLOCK |
|---|---|---|---|---|---|---|---:|
| Home | 16/16 each | 16/16 each | 16/16 each | 4/4 controls fail (a); 16/16 intact | 0.60019 / 0.14676 | 1.519..1.703 | 0.17010 |
| Estuary | 16/16 each | 16/16 each | 16/16 each | 4/4; 16/16 | 1.16360 / 0.26141 | 1.957..2.133 | 0.16718 |
| Scree | 16/16 each | 16/16 each | 16/16 each | 4/4; 16/16 | 0.36347 / 0.05071 | 1.308..1.387 | 0.02824 |

Own-arm wins are `joint order / factor / positive A`, each out of 16. In all three screens the exact one-sided tail of each required positive sign test was `1/65536`. Ties were retained.

| Arm | Home | Estuary | Scree |
|---|---|---|---|
| FULL | 16 / 16 / 16 | 16 / 16 / 16 | 16 / 16 / 16 |
| FEED | 0 / 0 / 11 | 1 / 0 / 12 | 0 / 0 / 10 |
| FROZEN | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 |
| WIPE | 0 / 0 / 6 | 0 / 0 / 7 | 0 / 0 / 9 |
| NOINHERIT | 0 / 0 / 9 | 0 / 0 / 6 | 0 / 0 / 9 |
| VMFEED | 0 / 0 / 11 | 1 / 0 / 11 | 0 / 0 / 8 |
| SRCONLY | 16 / 2 / 16 | 16 / 14 / 16 | 16 / 15 / 16 |
| ALLGRANT | 16 / 3 / 16 | 16 / 15 / 16 | 16 / 16 / 16 |
| CLOCK | 16 / 16 / 3 | 16 / 16 / 0 | 16 / 16 / 0 |

## Seed exposure and design decisions

- **Pilot, dev 1:** home initially used ordinary four-way heap addresses, surface periods `4+h%9` and all deeper periods `100+h%700`, with the current phase and law redraw. All nine arms ran for 80k ticks. D/A (rounded): FULL .66237/.16262, FEED -.00249/.00053, FROZEN -.00497/0, WIPE -.00211/.00028, NOINHERIT -.00331/-.00007, VMFEED -.00175/.00064, SRCONLY .08993/.02820, ALLGRANT .10476/.03205, CLOCK .63434/-.01208. FULL won every pair; a one-seed pilot cannot pass a sign test.
- **Pilot, dev 2..5:** only FULL and matched CLOCK ran at 80k. Per seed FULL D / CLOCK D: 2 .73231/.69155, 3 .67564/.66660, 4 .67822/.64749, 5 .64750/.65325. FULL won 3/4 here on D and 4/4 on A. The loss on seed 5 prompted the basin design. No gate or comparator changed.
- **Revised home, dev 1..5:** slower surface drift and persistent exposure differences between root basins; FULL can repeatedly use sheltered tubes while breadth-first coverage includes exposed ones. FULL, CLOCK, SRCONLY and ALLGRANT ran at 80k on all five. FULL won all three paired D and A comparisons on each seed; no other arms ran in this pilot. Per seed FULL D / CLOCK D: 1 .6329/.4511, 2 .6931/.4477, 3 .6106/.4030, 4 .6241/.4101, 5 .6538/.4601. This was outcome-informed design, not confirmation.
- **Fixtures and validation, dev 1 and 2:** the one-root switching fixture ran all nine arms on seed 1; FULL refuted and replaced all 16 wrong root records, SRCONLY retained all 16, and CLOCK delivered at the specified ticks. The seed-2 estuary T0 run replayed identically. The fixture suite ran twice, once after adding the delivery-time assertions. Missing-budget checks on seed 1 stopped before a simulation. Positive/tie gate rows use synthetic seed labels 8501..8508 without drawing any forest. Structural validation at seeds 1 and 2 only: home and both toys passed; constant-law, invalid-law and duplicate-root fixtures were rejected.
- **Screens, 8501..8516 inclusive:** all nine arms on each seed of each of the three families, no exclusions. Every listed seed had positive FULL order, factor, A and late window, passed (b), headroom and integrity, and won all eight paired D and all eight paired A comparisons. The preceding tables report the controls' own results. Each screen passed.
- **Home 48, 8517..8564 inclusive:** all nine arms, no exclusions, no change to the simulation, comparators or gate. **Every individual seed** had the same FULL all-wins outcome just specified; all controls failed their stage-level (a). The raw trajectories and exact individual comparisons are in the archives. No other seeds were used.

## Runtime and replay

Node v22.19.0, Windows, Core i7-13700F. `sec/seed` is the sum of the nine measured arm durations per seed. Stage wall and process CPU cover all simulations, scoring, and the verdict, excluding final JSON serialization and optional archive compression. The three 16-seed processes ran concurrently. The 48-seed stage used a single simulation process. CPU and wall times are close to one core's worth of execution. These are measured on this machine, not a laptop guarantee.

| Family / seeds | Arm runs | Stage seconds | CPU seconds | Nine-arm seconds/seed, min..max |
|---|---:|---:|---:|---|
| Home 8517..8564 | 432 | 115.39 | 113.56 | 2.25..2.56 |
| Home 8501..8516 | 144 | 41.24 | 41.39 | 2.41..2.92 |
| Estuary 8501..8516 | 144 | 48.23 | 48.27 | 2.80..3.25 |
| Scree 8501..8516 | 144 | 38.19 | 38.94 | 2.25..2.61 |

The gzip archives are lossless copies of the stage JSON, verified byte-for-byte on decompression. Each contains the 800 raw samples per arm-seed, per-plot matching counts, exact slope pairs, tail fractions and timing. `audit.mjs` independently used centered equally spaced OLS weights on the integer samples, checked every saved slope by cross multiplication, and reproduced all own and paired win counts. It also checked pairing, attempts, coverage endpoints, matching and NOINHERIT. Run from repository root (Git Bash):

```sh
node planet/design-r/check.mjs
node planet/design-r/audit.mjs planet/design-r/explore-*.json.gz
```

| Stage archive | SHA-256 of compressed bytes |
|---|---|
| `explore-home48.json.gz` | `a4e61748943c1791d71fb84955d32a289e59e66665622389c86d89cbc9f36b7f` |
| `explore-home.json.gz` | `4974a2d08538ee18c1fc62f70e1b87a61f966a378d1bf19f7c352c830035eab6` |
| `explore-estuary.json.gz` | `f85a1e95cc3e6ac900fa9bafa0e0a6717521cd3285700a992e49a4c156bbdbd2` |
| `explore-scree.json.gz` | `f6d15d4bee7ccb87828d009743ef76347aed7fe86d07a8932d69403e1bbc7ab0` |

## Risks before registration

Scree's narrowest D margin over CLOCK was 0.02824, and the pilot home actually lost one such pair. A blind family with very slow drift, short paths, rapid decorrelation between successive readings, or frequencies concentrated on a few bands can erase the observed advantage. The validator tests structure and a drift witness, not suitability for passing. It cannot prove the entire lazy forest valid.

The difference from the source-only controls tests **the bundle** of contingent grants, error-driven refutation, and the physical reference offset. It does not isolate a sufficient cause among those three. The outcome-blind learners do not age out stale models or revise held fits on contradictory labels. These are the named controls, not all possible fixed strategies. The site count is not a count of distinct functions; only 289 coefficient pairs exist. Neither the finite horizon nor the two authored toys establish open-ended improvement or transfer to blind draws. The home design and brief still need review and freezing before the registered sequence in the goals document.
