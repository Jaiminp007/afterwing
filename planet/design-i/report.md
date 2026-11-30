# Design I: discovery kept accelerating through 80,000 ticks

**Exploration screen: PASS.** The question was whether knowledge itself could sustain accelerating discovery for four times the usual run, without more flies, more attempts or an easier world. On all 16 seeds, FULL's solve rate rose in each of the last three quarters. Its Q4 rate was 2.28 to 2.49 times its Q2 rate. The rate of fitting new laws rose too. None of the four comparators reached even 1.2 times its Q2 solve rate on any seed. This is a result through tick 80,000 in one constructed world, not a fresh registered final.

## How the flies learn

Each of 16 flies works a separate plot with eight root specimens. Each specimen contains four child specimens. All the tubes, their tuning frequencies and their response laws are fixed before the flies arrive. A fly hears one random frequency per tick and can try one answer. It can take a blind 1-in-17 chance at the surface sampler. If it succeeds, it gets one observation on a root.

Two observations at different inputs let a fly reconstruct a tube's entire response law. On a later day when that tube's frequency arrives, the fly can predict the answer instead of guessing. Success yields **one observation**, not a finished law, on one random child. The child can eventually be used the same way. A fly does not get credit for the child's difficulty, depth, or number of descendants. Each solve counts once.

FULL passes the notebook to its successor. NOINHERIT learns the same way but loses all its notes at death. WIPE loses its notes every 5,000 ticks. FROZEN keeps none. FEED chooses and scores the same kind of experiment as FULL, but an independent 1-in-17 grant on that chosen source replaces the solve-triggered grant. FEED can use every law it learns. Its trouble is getting a second informative point on a child before the run ends.

## Screen results

Every arm made exactly **1,280,000 attempts per world**, 16 per tick. Every world had 640 individual replacements. T0 is the 20,000-tick prefix of the T1 trajectory. The following are medians across 16 seeds; a half-integer count is the mean of the two middle counts, not a partial law.

| Arm | C at T0 | C at T1 | K at T0 | K at T1 | Solve slopes Q1, Q2, Q3, Q4 (per tick) | Median Q4/Q2 | Ordered / factor wins |
|---|---:|---:|---:|---:|---|---:|---:|
| FULL | 19,830.5 | 124,923 | 369.5 | 13,049 | 0.989, 1.109, 1.499, 2.620 | 2.357 | 16 / 16 |
| FEED | 19,422.5 | 77,836.5 | 128 | 143.5 | 0.971, 0.973, 0.975, 0.974 | 1.002 | 2 / 0 |
| FROZEN | 18,842.5 | 75,310 | 0 | 0 | 0.942, 0.941, 0.943, 0.941 | 1.000 | 1 / 0 |
| WIPE | 19,436 | 77,683 | 144.5 | 145 | 0.971, 0.972, 0.973, 0.971 | 1.000 | 2 / 0 |
| NOINHERIT | 19,345 | 77,392.5 | 111 | 112 | 0.967, 0.969, 0.969, 0.968 | 1.000 | 2 / 0 |

**Exact gate.** All signs use the raw 100-tick samples and rational OLS slopes. A seed must meet both ordering inequalities to count in the first test. Ties stay in the denominator. Fourteen wins out of 16 are necessary for a one-sided integer binomial tail below .01.

| Component | Result |
|---|---|
| (a) FULL no fade | Q4 > Q3 > Q2 on 16/16; 5 Q4 > 6 Q2 on 16/16; all three together on 16/16. Both p = 1/65,536. |
| (b) Not exhausted | FULL found 24.934% to 24.946% of the then-accessible laws, below 50% on all 16. No seed exclusion. |
| (c) Paired solve-slope rise | FULL beat FEED, FROZEN, WIPE and NOINHERIT on 16/16 separately, each p = 1/65,536. The smallest paired lead over any arm was 1.371 solves/tick. |
| (d) Knowledge-slope rise | FULL's Q4 minus Q2 was positive on 16/16 (range 0.3532 to 0.4368 laws/tick) and beat FEED on 16/16 (minimum paired lead 0.3530). Both p = 1/65,536. |
| (e) Each comparator fails (a) | Ordering wins: FEED 2, FROZEN 1, WIPE 2, NOINHERIT 2. The exact tails are 65,519/65,536 for two wins and 65,535/65,536 for one. All four had zero factor wins, p = 1. No gated comparison had a tie. |

FULL's median knowledge-acquisition slopes by quarter were 0.01283, 0.04594, 0.1460 and 0.4342 laws/tick. FEED's were 0.000456, 0.000129, 0.000270 and 0.000252. The gate tests the **paired changes**, not the difference between those medians. FULL's median child-label count was 52,689 versus FEED's 150. The fixed feed was active: it granted 74,760 to 75,841 observations per seed.

**Space left.** FULL fit 11,780 to 14,742 laws out of 47,240 to 59,096 accessible at T1. Against the entire forest of 2,863,311,488 site-specific laws, the fractions were 0.000411% to 0.000515%. Maximum discovered depth ranged from 10 to 12, starting from root depth zero. Only five depth-12 laws were fit across all 16 FULL worlds, in three worlds. FULL covered 16.43% to 20.10% of the 65,536 plot-frequency pairs, the resource that directly bounds its ability to make predictive rather than blind attempts.

**Inheritance was used and lost.** NOINHERIT used fitted laws on 2,047 to 2,279 scored attempts per world before losing them. Each world's 640 handoffs erased 5,179 to 5,214 fitted records and 1,873 to 2,020 partial records in total. It used zero pre-birth laws. FULL used pre-birth laws on 44,636 to 56,166 scored attempts per world. The appendix records these counters separately for every seed; the control was not equivalent to FROZEN.

## Where the claim could fail

- **A schedule or rising supply.** The weather and surface seals follow a stationary common tape. The fly gets the same single attempt whether it has zero laws or ten thousand. A visit to a learned frequency can now be useful because the fly supplies the right prediction. There is no bonus on the clock, in the score, or in the number of child readings granted per solve. Death and WIPE use schedules, but they do not ease FULL's tasks. FROZEN's median quarter rates stayed near the blind expectation of 16/17 solves/tick.
- **A window artifact.** In successive nonoverlapping 10,000-tick blocks, FULL's median solve counts were 9,752, 10,044.5, 10,605.5, 11,672.5, 13,471, 16,707, 22,056.5 and 30,562. **All eight blocks rose strictly on each individual seed**, not just in the median. No other arm had that pattern on any seed. This checks the half-quarter scale, not every shorter interval.
- **Saturation or a padded denominator.** Four children per fitted nonleaf make the accessible fraction tend toward one quarter while terminal leaves are scarce. Gate (b) partly follows from that geometry. The fraction alone would be weak evidence. The independent band-coverage count and the actual rate of fitting unseen children show the frontier was still in use. FULL nevertheless has a hard ceiling of 16 solves/tick; with enough time the present rise must slow and the finite forest can exhaust.
- **Convex difficulty or easier scoring.** Children are deeper to reach but have the same two-parameter inference problem. A deeper solve is worth no more than a root solve. In fact, samples ending at a leaf reveal no child. The growth comes from storing predictions at more frequencies. The world was constructed to reward that, and the learner chooses which tube to try. This is not a score on a fixed sequence of externally specified tube identities.
- **What counts as a law.** A law is a correct predictor for a particular site, checked against the site's two true coefficients when fitted. There are only 289 possible local affine functions, reused at different addresses. The billions count independently assigned sites, **not** billions of different mathematical forms. A complete notebook also contains target identities and frequencies. This study does not separate their value from the value of the fitted coefficients or test an alternative policy that exploits partial records.
- **What FEED identifies.** FULL opens its own experiments. FEED receives a blind-rate external grant on its selected source. As their notebooks diverge they choose different sources; neither the label count nor the label identities are matched. This tests E2-style data feedback in a constructed world. It does not show that the learning algorithm changes, improves per example, or transfers to a different world. The plots are separate family lines, not a socially coordinating hive.

## Choices, audit and pass estimate

I chose branching tubes instead of enlarging a flat lookup table so that finding a parent changes which experiments a fly can perform. The prime field makes two distinct observations enough for an exact, checkable fit. Eight roots per plot provide a small common starting set. Four children and 4,096 frequencies set the timescale: a particular band returns about once per 4,096 attempts to a plot, not once per tick after it is learned. Sixteen plots limit variation from a single lucky family. A 2,000-tick life permits real within-life law use; 5,000-tick wipes permit rebuilding. Collision choice is uniform to the resolution of one 32-bit draw. Wind and root/child choices use disjoint ticket bits. These are design choices, not fitted estimates about real flies.

I wrote [the gate](definitions.md) before viewing any FULL trajectory. I used the **first parameter set unchanged**. One FROZEN T0 fixture ran on seed 1; one development screen ran all five arms on seeds 1 to 5. [The decision before the screen](dev-decision.md) and [the dev record](dev.ndjson) identify all development runs. No other dev settings, pilot banks, discarded screen seeds or reruns. No reserved seed was run. Exploration used only 8311 through 8326, once per arm. The runner refuses to overwrite either record. The dev and screen headers store the same SHA-256 hashes of the definitions, simulator, gate and runner.

The 80 long simulations took 0.042 to 0.121 seconds each on Node v22.19.0, 5.82 seconds summed, excluding serialization, scoring and report generation. [The captured screen](screen.ndjson) includes all integer samples, exact rational slopes, arm counters and exact tails. `python -B planet/design-i/audit.py` reads that record without starting any simulation. It independently reconstructs the slopes using centered sample indices and Python fractions, recomputes the integer tails, and checks counters, seed coverage and input hashes. `node planet/design-i/check.mjs` also checks every possible two-point affine fit and known-answer gate fixtures. Both passed.

**Pass estimate: about 90% for another 16-seed screen with the identical world and gate.** All 16 observed seeds met every required positive inequality individually, and no comparator met the factor inequality. With a uniform prior on the probability of that combined per-seed event, the posterior predictive probability of at least 14 such seeds in the next 16 is 306/341, or 89.7%. This calculation uses seeds, not arms, as replicates. It is a planning estimate, not a calibrated probability for the whole gate: the exhaustion and inheritance checks must still hold on every seed. Neither was near failure. The estimate says nothing about longer horizons or a different task distribution.

The tables that follow give every world separately. `Max depth ever = -1` means no law was learned. FROZEN's grant and label columns count what the sampler emitted; FROZEN retained none. In the erasing arms, "ever found" can include laws no longer accessible now. The exhaustion gate applies only to FULL.

## Per-world data

C and K are counts at T0 and T1. Slopes are per tick, rounded only here. The machine record includes every integer sample, exact slope and counter.

### FULL

| Seed | C20k | K20k | C80k | K80k | C slopes Q1/Q2/Q3/Q4 | K slopes Q1/Q2/Q3/Q4 | D | A | Ever found | Accessible now | Occupied bands | Max depth ever | Seconds |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 8311 | 19813 | 373 | 127063 | 13543 | 0.986781 / 1.12198 / 1.5274 / 2.68484 | 0.0129623 / 0.0458779 / 0.150826 / 0.451923 | 1.56286 | 0.406045 | 13543 | 54300 | 12252 | 11 | 0.120979 |
| 8312 | 19865 | 375 | 126267 | 13359 | 0.98991 / 1.11641 / 1.50942 / 2.64395 | 0.0129058 / 0.0466935 / 0.147246 / 0.440335 | 1.52755 | 0.393642 | 13359 | 53556 | 12033 | 12 | 0.0890594 |
| 8313 | 19835 | 401 | 131488 | 14742 | 0.995748 / 1.14064 / 1.56679 / 2.83494 | 0.0144643 / 0.0519467 / 0.163697 / 0.488786 | 1.6943 | 0.436839 | 14742 | 59096 | 13173 | 11 | 0.0881982 |
| 8314 | 19830 | 383 | 123690 | 12671 | 0.985507 / 1.09373 / 1.48949 / 2.57052 | 0.0138602 / 0.0422348 / 0.140248 / 0.419227 | 1.47679 | 0.376992 | 12671 | 50812 | 11497 | 11 | 0.0903865 |
| 8315 | 19881 | 364 | 124197 | 12872 | 0.999727 / 1.10178 / 1.48113 / 2.59973 | 0.0127527 / 0.0455494 / 0.141358 / 0.432898 | 1.49795 | 0.387349 | 12872 | 51616 | 11630 | 10 | 0.0854254 |
| 8316 | 19961 | 399 | 125741 | 13186 | 0.998435 / 1.11827 / 1.50174 / 2.63374 | 0.0148118 / 0.0461684 / 0.149011 / 0.435425 | 1.51547 | 0.389256 | 13186 | 52872 | 11884 | 11 | 0.0842641 |
| 8317 | 19845 | 380 | 126720 | 13568 | 0.990685 / 1.1095 / 1.50204 / 2.69995 | 0.013517 / 0.0485189 / 0.148747 / 0.453182 | 1.59045 | 0.404663 | 13568 | 54400 | 12278 | 11 | 0.0882272 |
| 8318 | 19731 | 357 | 121337 | 12068 | 0.990147 / 1.08629 / 1.46704 / 2.49239 | 0.011409 / 0.0425249 / 0.13819 / 0.40061 | 1.4061 | 0.358085 | 12068 | 48400 | 10979 | 11 | 0.0847682 |
| 8319 | 19667 | 349 | 124498 | 12930 | 0.981616 / 1.10946 / 1.49821 / 2.59695 | 0.0114116 / 0.0460116 / 0.147244 / 0.428007 | 1.48749 | 0.381996 | 12930 | 51848 | 11685 | 10 | 0.0849512 |
| 8320 | 19663 | 356 | 122177 | 12296 | 0.979014 / 1.0978 / 1.4725 / 2.52607 | 0.0115434 / 0.045299 / 0.138056 / 0.40518 | 1.42827 | 0.359881 | 12296 | 49312 | 11194 | 11 | 0.0887287 |
| 8321 | 19819 | 360 | 124486 | 12899 | 0.988148 / 1.10667 / 1.48781 / 2.60554 | 0.0122233 / 0.0432851 / 0.143125 / 0.427904 | 1.49887 | 0.384619 | 12899 | 51720 | 11690 | 12 | 0.102308 |
| 8322 | 19715 | 390 | 127567 | 13709 | 0.985996 / 1.11617 / 1.53553 / 2.7033 | 0.0135372 / 0.0489867 / 0.155106 / 0.45274 | 1.58714 | 0.403753 | 13709 | 54964 | 12395 | 11 | 0.102935 |
| 8323 | 19831 | 366 | 122265 | 12337 | 0.992964 / 1.0985 / 1.46829 / 2.51394 | 0.0121966 / 0.0426663 / 0.13595 / 0.411836 | 1.41544 | 0.36917 | 12337 | 49476 | 11224 | 11 | 0.0978082 |
| 8324 | 19937 | 391 | 128321 | 13795 | 0.994933 / 1.1268 / 1.55383 / 2.71714 | 0.0134653 / 0.0488426 / 0.155106 / 0.459408 | 1.59034 | 0.410566 | 13795 | 55308 | 12427 | 10 | 0.10385 |
| 8325 | 19847 | 342 | 119826 | 11780 | 0.987364 / 1.07805 / 1.43181 / 2.45673 | 0.0113151 / 0.0388101 / 0.129091 / 0.392 | 1.37868 | 0.35319 | 11780 | 47240 | 10765 | 12 | 0.10392 |
| 8326 | 19581 | 363 | 125348 | 13168 | 0.980903 / 1.11858 / 1.49981 / 2.64059 | 0.0124786 / 0.0467462 / 0.144756 / 0.444534 | 1.52201 | 0.397788 | 13168 | 52800 | 11892 | 11 | 0.0915581 |

| Seed | Solves per successive 10k ticks | Grants | Labels | Root labels | Blind solves | Fitted uses | Inherited uses | Nonempty erasures | Fitted erased | Partial erased |
|---|---|---|---|---|---|---|---|---|---|---|
| 8311 | 9721, 10092, 10714, 11691, 13735, 17024, 22687, 31399 | 127063 | 127063 | 72355 | 72355 | 54708 | 51628 | 0 | 0 | 0 |
| 8312 | 9828, 10037, 10730, 11719, 13545, 16933, 22166, 31309 | 126267 | 126264 | 72127 | 72127 | 54140 | 51196 | 0 | 0 | 0 |
| 8313 | 9744, 10091, 10844, 12024, 14115, 17501, 23857, 33312 | 131488 | 131488 | 71993 | 71993 | 59495 | 56166 | 0 | 0 | 0 |
| 8314 | 9867, 9963, 10532, 11532, 13361, 16601, 21566, 30268 | 123690 | 123690 | 72362 | 72362 | 51328 | 48487 | 0 | 0 | 0 |
| 8315 | 9760, 10121, 10532, 11572, 13484, 16275, 21962, 30491 | 124197 | 124197 | 72151 | 72151 | 52046 | 49280 | 0 | 0 | 0 |
| 8316 | 9732, 10229, 10801, 11727, 13458, 16747, 22474, 30573 | 125741 | 125741 | 72433 | 72433 | 53308 | 50370 | 0 | 0 | 0 |
| 8317 | 9879, 9966, 10647, 11624, 13550, 16772, 22795, 31487 | 126720 | 126720 | 71964 | 71964 | 54756 | 51726 | 0 | 0 | 0 |
| 8318 | 9776, 9955, 10425, 11418, 13241, 16225, 21185, 29112 | 121337 | 121337 | 72278 | 72278 | 49059 | 46321 | 0 | 0 | 0 |
| 8319 | 9794, 9873, 10537, 11688, 13299, 16804, 21975, 30528 | 124498 | 124498 | 72137 | 72137 | 52361 | 49478 | 0 | 0 | 0 |
| 8320 | 9668, 9995, 10444, 11518, 13322, 16311, 21450, 29469 | 122177 | 122177 | 72373 | 72373 | 49804 | 47067 | 0 | 0 | 0 |
| 8321 | 9739, 10080, 10591, 11674, 13408, 16553, 21890, 30551 | 124486 | 124486 | 72526 | 72526 | 51960 | 49024 | 0 | 0 | 0 |
| 8322 | 9706, 10009, 10620, 11758, 13744, 17072, 22762, 31896 | 127567 | 127567 | 72082 | 72082 | 55485 | 52403 | 0 | 0 | 0 |
| 8323 | 9709, 10122, 10473, 11594, 13170, 16389, 21390, 29418 | 122265 | 122265 | 72486 | 72486 | 49779 | 47034 | 0 | 0 | 0 |
| 8324 | 9856, 10081, 10683, 11839, 13873, 17255, 22789, 31945 | 128321 | 128321 | 72479 | 72479 | 55842 | 52846 | 0 | 0 | 0 |
| 8325 | 9795, 10052, 10299, 11313, 12894, 15869, 20945, 28659 | 119826 | 119824 | 72541 | 72541 | 47285 | 44636 | 0 | 0 | 0 |
| 8326 | 9652, 9929, 10757, 11671, 13512, 16667, 22138, 31022 | 125348 | 125348 | 72331 | 72331 | 53017 | 50078 | 0 | 0 | 0 |

### FEED

| Seed | C20k | K20k | C80k | K80k | C slopes Q1/Q2/Q3/Q4 | K slopes Q1/Q2/Q3/Q4 | D | A | Ever found | Accessible now | Occupied bands | Max depth ever | Seconds |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 8311 | 19431 | 128 | 78048 | 141 | 0.969625 / 0.979879 / 0.983558 / 0.972694 | 0.000444694 / 0.000186515 / 0.000324263 / 0.000216478 | -0.00718516 | 2.99632e-05 | 141 | 692 | 141 | 1 | 0.0902522 |
| 8312 | 19472 | 131 | 77862 | 149 | 0.972059 / 0.971404 / 0.972677 / 0.969827 | 0.000613523 / 0.000130938 / 0.000144889 / 0.000449576 | -0.00157722 | 0.000318638 | 149 | 724 | 149 | 2 | 0.0661856 |
| 8313 | 19397 | 129 | 78063 | 146 | 0.975937 / 0.980338 / 0.974601 / 0.975666 | 0.000493805 / 0.000133961 / 0.000345451 / 0.000185292 | -0.00467193 | 5.13313e-05 | 146 | 712 | 146 | 2 | 0.0699885 |
| 8314 | 19411 | 128 | 77692 | 141 | 0.96587 / 0.960491 / 0.978935 / 0.974063 | 0.000447266 / 0.000208288 / 0.000199752 / 0.000273652 | 0.0135724 | 6.53641e-05 | 141 | 692 | 141 | 1 | 0.0647499 |
| 8315 | 19528 | 128 | 77637 | 146 | 0.983873 / 0.964077 / 0.973476 / 0.970941 | 0.000442946 / 0.000117295 / 0.000131186 / 0.000779779 | 0.0068642 | 0.000662484 | 146 | 712 | 146 | 1 | 0.0658967 |
| 8316 | 19491 | 131 | 77967 | 143 | 0.976739 / 0.975259 / 0.966149 / 0.974115 | 0.000460857 / 0 / 0.000347349 / 0.000322193 | -0.0011442 | 0.000322193 | 143 | 700 | 143 | 2 | 0.0658575 |
| 8317 | 19414 | 128 | 77515 | 134 | 0.970313 / 0.967481 / 0.95944 / 0.982606 | 0.000453964 / 7.20018e-05 / 7.49944e-05 / 0.000167337 | 0.0151247 | 9.53349e-05 | 134 | 664 | 133 | 1 | 0.0689644 |
| 8318 | 19397 | 128 | 77506 | 141 | 0.97494 / 0.958562 / 0.976708 / 0.965293 | 0.000449516 / 0.000127128 / 0.000287115 / 0.000251864 | 0.00673078 | 0.000124736 | 141 | 692 | 141 | 1 | 0.0667511 |
| 8319 | 19318 | 128 | 77589 | 142 | 0.9658 / 0.973259 / 0.974339 / 0.968326 | 0.000464869 / 0.000202145 / 0.000361337 / 0.000251294 | -0.00493319 | 4.91487e-05 | 142 | 696 | 142 | 1 | 0.0692738 |
| 8320 | 19337 | 128 | 77811 | 143 | 0.964847 / 0.967204 / 0.974304 / 0.986606 | 0.000444574 / 0.000125801 / 0.000412023 / 0.000230541 | 0.0194025 | 0.00010474 | 143 | 700 | 143 | 1 | 0.07218 |
| 8321 | 19439 | 129 | 77990 | 144 | 0.97006 / 0.977858 / 0.976642 / 0.975986 | 0.000490122 / 0.000180942 / 0.000216238 / 0.000350131 | -0.00187211 | 0.000169189 | 144 | 704 | 144 | 1 | 0.0779682 |
| 8322 | 19329 | 130 | 77950 | 144 | 0.969346 / 0.973467 / 0.982041 / 0.978899 | 0.000522381 / 0.000123146 / 0.000252254 / 0.000233113 | 0.00543195 | 0.000109968 | 144 | 704 | 144 | 1 | 0.0777497 |
| 8323 | 19453 | 128 | 77664 | 144 | 0.975141 / 0.972725 / 0.970328 / 0.958294 | 0.000430766 / 0.000106135 / 0.000454204 / 0.0003036 | -0.0144308 | 0.000197465 | 144 | 704 | 144 | 1 | 0.0776262 |
| 8324 | 19550 | 132 | 78302 | 148 | 0.976752 / 0.978995 / 0.985216 / 0.978327 | 0.000568379 / 0.000115278 / 0.000405588 / 0.000232281 | -0.000667854 | 0.000117003 | 148 | 720 | 148 | 1 | 0.0781623 |
| 8325 | 19495 | 128 | 77586 | 146 | 0.971155 / 0.963367 / 0.975129 / 0.971161 | 0.000457684 / 0.000249749 / 0.000201628 / 0.000434621 | 0.0077938 | 0.000184872 | 146 | 712 | 145 | 1 | 0.0752819 |
| 8326 | 19219 | 129 | 77981 | 139 | 0.964105 / 0.977155 / 0.978796 / 0.982269 | 0.000447851 / 0.000259971 / 8.33046e-05 / 9.54774e-05 | 0.00511425 | -0.000164494 | 139 | 684 | 139 | 1 | 0.0751688 |

| Seed | Solves per successive 10k ticks | Grants | Labels | Root labels | Blind solves | Fitted uses | Inherited uses | Nonempty erasures | Fitted erased | Partial erased |
|---|---|---|---|---|---|---|---|---|---|---|
| 8311 | 9671, 9760, 9756, 9774, 9789, 9827, 9750, 9721 | 75804 | 75804 | 75655 | 75481 | 2567 | 2533 | 0 | 0 | 0 |
| 8312 | 9773, 9699, 9736, 9712, 9693, 9752, 9623, 9874 | 74797 | 74797 | 74636 | 75156 | 2706 | 2671 | 0 | 0 | 0 |
| 8313 | 9688, 9709, 9820, 9805, 9783, 9715, 9701, 9842 | 75746 | 75746 | 75575 | 75356 | 2707 | 2682 | 0 | 0 | 0 |
| 8314 | 9808, 9603, 9661, 9652, 9785, 9694, 9714, 9775 | 75225 | 75225 | 75089 | 75121 | 2571 | 2534 | 0 | 0 | 0 |
| 8315 | 9723, 9805, 9675, 9625, 9758, 9645, 9761, 9645 | 75319 | 75319 | 75158 | 75005 | 2632 | 2604 | 0 | 0 | 0 |
| 8316 | 9656, 9835, 9866, 9729, 9671, 9661, 9808, 9741 | 74760 | 74760 | 74620 | 75424 | 2543 | 2500 | 0 | 0 | 0 |
| 8317 | 9824, 9590, 9767, 9555, 9569, 9681, 9869, 9660 | 75273 | 75273 | 75162 | 75080 | 2435 | 2406 | 0 | 0 | 0 |
| 8318 | 9717, 9680, 9595, 9658, 9814, 9715, 9767, 9560 | 74808 | 74808 | 74683 | 74941 | 2565 | 2531 | 0 | 0 | 0 |
| 8319 | 9745, 9573, 9664, 9788, 9572, 9865, 9712, 9670 | 75073 | 75073 | 74922 | 74995 | 2594 | 2555 | 0 | 0 | 0 |
| 8320 | 9636, 9701, 9618, 9668, 9700, 9743, 9854, 9891 | 74887 | 74887 | 74737 | 75168 | 2643 | 2607 | 0 | 0 | 0 |
| 8321 | 9686, 9753, 9680, 9901, 9802, 9638, 9683, 9847 | 75790 | 75790 | 75640 | 75406 | 2584 | 2540 | 0 | 0 | 0 |
| 8322 | 9655, 9674, 9696, 9766, 9771, 9804, 9743, 9841 | 75322 | 75322 | 75176 | 75252 | 2698 | 2663 | 0 | 0 | 0 |
| 8323 | 9663, 9790, 9670, 9788, 9669, 9832, 9729, 9523 | 75118 | 75118 | 74963 | 75139 | 2525 | 2492 | 0 | 0 | 0 |
| 8324 | 9810, 9740, 9696, 9787, 9792, 9830, 9886, 9761 | 75466 | 75466 | 75307 | 75623 | 2679 | 2648 | 0 | 0 | 0 |
| 8325 | 9744, 9751, 9561, 9684, 9698, 9733, 9849, 9566 | 75325 | 75325 | 75170 | 75119 | 2467 | 2440 | 0 | 0 | 0 |
| 8326 | 9607, 9612, 9798, 9788, 9780, 9775, 9789, 9832 | 75841 | 75841 | 75692 | 75368 | 2613 | 2591 | 0 | 0 | 0 |

### FROZEN

| Seed | C20k | K20k | C80k | K80k | C slopes Q1/Q2/Q3/Q4 | K slopes Q1/Q2/Q3/Q4 | D | A | Ever found | Accessible now | Occupied bands | Max depth ever | Seconds |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 8311 | 18849 | 0 | 75648 | 0 | 0.94092 / 0.950753 / 0.953909 / 0.941084 | 0 / 0 / 0 / 0 | -0.00966937 | 0 | 0 | 128 | 0 | -1 | 0.0623491 |
| 8312 | 18880 | 0 | 75304 | 0 | 0.94154 / 0.938126 / 0.939859 / 0.93742 | 0 / 0 / 0 / 0 | -0.00070534 | 0 | 0 | 128 | 0 | -1 | 0.0429734 |
| 8313 | 18755 | 0 | 75507 | 0 | 0.942481 / 0.949342 / 0.942576 / 0.941522 | 0 / 0 / 0 / 0 | -0.00781949 | 0 | 0 | 128 | 0 | -1 | 0.0428502 |
| 8314 | 18811 | 0 | 75255 | 0 | 0.934767 / 0.932613 / 0.949034 / 0.940273 | 0 / 0 / 0 / 0 | 0.00765927 | 0 | 0 | 128 | 0 | -1 | 0.0418631 |
| 8315 | 18956 | 0 | 75159 | 0 | 0.954 / 0.935923 / 0.941028 / 0.936929 | 0 / 0 / 0 / 0 | 0.00100645 | 0 | 0 | 128 | 0 | -1 | 0.0428979 |
| 8316 | 18886 | 0 | 75568 | 0 | 0.94586 / 0.945878 / 0.936627 / 0.944303 | 0 / 0 / 0 / 0 | -0.00157555 | 0 | 0 | 128 | 0 | -1 | 0.0476719 |
| 8317 | 18813 | 0 | 75233 | 0 | 0.939147 / 0.939811 / 0.93279 / 0.953503 | 0 / 0 / 0 / 0 | 0.0136922 | 0 | 0 | 128 | 0 | -1 | 0.042479 |
| 8318 | 18836 | 0 | 75096 | 0 | 0.94671 / 0.927238 / 0.947817 / 0.93347 | 0 / 0 / 0 / 0 | 0.00623161 | 0 | 0 | 128 | 0 | -1 | 0.0421968 |
| 8319 | 18749 | 0 | 75137 | 0 | 0.937147 / 0.942404 / 0.942416 / 0.936886 | 0 / 0 / 0 / 0 | -0.00551776 | 0 | 0 | 128 | 0 | -1 | 0.0521765 |
| 8320 | 18741 | 0 | 75316 | 0 | 0.934396 / 0.936033 / 0.941558 / 0.954893 | 0 / 0 / 0 / 0 | 0.0188601 | 0 | 0 | 128 | 0 | -1 | 0.0498617 |
| 8321 | 18871 | 0 | 75568 | 0 | 0.942049 / 0.948188 / 0.945607 / 0.943233 | 0 / 0 / 0 / 0 | -0.00495514 | 0 | 0 | 128 | 0 | -1 | 0.0512855 |
| 8322 | 18711 | 0 | 75409 | 0 | 0.938179 / 0.940116 / 0.950935 / 0.947239 | 0 / 0 / 0 / 0 | 0.0071224 | 0 | 0 | 128 | 0 | -1 | 0.0486404 |
| 8323 | 18910 | 0 | 75302 | 0 | 0.947483 / 0.944612 / 0.938641 / 0.926833 | 0 / 0 / 0 / 0 | -0.0177795 | 0 | 0 | 128 | 0 | -1 | 0.0539725 |
| 8324 | 18951 | 0 | 75775 | 0 | 0.946764 / 0.94855 / 0.95387 / 0.943866 | 0 / 0 / 0 / 0 | -0.00468425 | 0 | 0 | 128 | 0 | -1 | 0.0495871 |
| 8325 | 18979 | 0 | 75262 | 0 | 0.944732 / 0.935897 / 0.944334 / 0.939805 | 0 / 0 / 0 / 0 | 0.00390791 | 0 | 0 | 128 | 0 | -1 | 0.0498751 |
| 8326 | 18634 | 0 | 75521 | 0 | 0.934032 / 0.948722 / 0.945828 / 0.949141 | 0 / 0 / 0 / 0 | 0.00041875 | 0 | 0 | 128 | 0 | -1 | 0.0527046 |

| Seed | Solves per successive 10k ticks | Grants | Labels | Root labels | Blind solves | Fitted uses | Inherited uses | Nonempty erasures | Fitted erased | Partial erased |
|---|---|---|---|---|---|---|---|---|---|---|
| 8311 | 9381, 9468, 9466, 9476, 9490, 9522, 9467, 9378 | 75648 | 75648 | 75648 | 75648 | 0 | 0 | 0 | 0 | 0 |
| 8312 | 9482, 9398, 9382, 9403, 9370, 9416, 9312, 9541 | 75304 | 75304 | 75304 | 75304 | 0 | 0 | 0 | 0 | 0 |
| 8313 | 9373, 9382, 9512, 9509, 9474, 9384, 9353, 9520 | 75507 | 75507 | 75507 | 75507 | 0 | 0 | 0 | 0 | 0 |
| 8314 | 9536, 9275, 9387, 9358, 9491, 9390, 9391, 9427 | 75255 | 75255 | 75255 | 75255 | 0 | 0 | 0 | 0 | 0 |
| 8315 | 9440, 9516, 9389, 9320, 9437, 9319, 9413, 9325 | 75159 | 75159 | 75159 | 75159 | 0 | 0 | 0 | 0 | 0 |
| 8316 | 9342, 9544, 9571, 9436, 9378, 9365, 9517, 9415 | 75568 | 75568 | 75568 | 75568 | 0 | 0 | 0 | 0 | 0 |
| 8317 | 9518, 9295, 9491, 9264, 9289, 9415, 9610, 9351 | 75233 | 75233 | 75233 | 75233 | 0 | 0 | 0 | 0 | 0 |
| 8318 | 9437, 9399, 9271, 9361, 9516, 9435, 9471, 9206 | 75096 | 75096 | 75096 | 75096 | 0 | 0 | 0 | 0 | 0 |
| 8319 | 9468, 9281, 9385, 9437, 9270, 9536, 9385, 9375 | 75137 | 75137 | 75137 | 75137 | 0 | 0 | 0 | 0 | 0 |
| 8320 | 9362, 9379, 9315, 9352, 9374, 9425, 9537, 9572 | 75316 | 75316 | 75316 | 75316 | 0 | 0 | 0 | 0 | 0 |
| 8321 | 9408, 9463, 9403, 9594, 9468, 9351, 9362, 9519 | 75568 | 75568 | 75568 | 75568 | 0 | 0 | 0 | 0 | 0 |
| 8322 | 9357, 9354, 9374, 9433, 9436, 9519, 9417, 9519 | 75409 | 75409 | 75409 | 75409 | 0 | 0 | 0 | 0 | 0 |
| 8323 | 9384, 9526, 9378, 9513, 9354, 9518, 9418, 9211 | 75302 | 75302 | 75302 | 75302 | 0 | 0 | 0 | 0 | 0 |
| 8324 | 9510, 9441, 9369, 9502, 9488, 9514, 9546, 9405 | 75775 | 75775 | 75775 | 75775 | 0 | 0 | 0 | 0 | 0 |
| 8325 | 9481, 9498, 9292, 9400, 9382, 9421, 9534, 9254 | 75262 | 75262 | 75262 | 75262 | 0 | 0 | 0 | 0 | 0 |
| 8326 | 9350, 9284, 9514, 9504, 9448, 9444, 9474, 9503 | 75521 | 75521 | 75521 | 75521 | 0 | 0 | 0 | 0 | 0 |

### WIPE

| Seed | C20k | K20k | C80k | K80k | C slopes Q1/Q2/Q3/Q4 | K slopes Q1/Q2/Q3/Q4 | D | A | Ever found | Accessible now | Occupied bands | Max depth ever | Seconds |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 8311 | 19447 | 151 | 77980 | 149 | 0.970156 / 0.980118 / 0.982434 / 0.969585 | 0.000887655 / 0.000747716 / 0.000797465 / 0.000903315 | -0.0105329 | 0.000155599 | 355 | 724 | 149 | 2 | 0.111389 |
| 8312 | 19463 | 143 | 77673 | 153 | 0.971252 / 0.968846 / 0.96909 / 0.966507 | 0.00069076 / 0.000548804 / 0.000614183 / 0.000976667 | -0.00233901 | 0.000427863 | 351 | 740 | 153 | 2 | 0.0645346 |
| 8313 | 19399 | 144 | 77934 | 143 | 0.975819 / 0.979552 / 0.971442 / 0.972868 | 0.000633241 / 0.000571057 / 0.000661772 / 0.000753116 | -0.00668377 | 0.00018206 | 362 | 700 | 143 | 2 | 0.0681248 |
| 8314 | 19406 | 145 | 77564 | 144 | 0.964856 / 0.959457 / 0.976998 / 0.970874 | 0.000539218 / 0.000545444 / 0.000662672 / 0.000528846 | 0.0114163 | -1.65979e-05 | 332 | 704 | 144 | 2 | 0.0646745 |
| 8315 | 19535 | 140 | 77544 | 144 | 0.984097 / 0.963426 / 0.972735 / 0.968217 | 0.000616635 / 0.000646269 / 0.000608258 / 0.000678909 | 0.00479081 | 3.26408e-05 | 362 | 704 | 144 | 2 | 0.0647141 |
| 8316 | 19497 | 141 | 77871 | 146 | 0.977007 / 0.973829 / 0.965101 / 0.970881 | 0.000469377 / 0.000541101 / 0.000652516 / 0.000609248 | -0.002948 | 6.81467e-05 | 339 | 712 | 146 | 2 | 0.0680398 |
| 8317 | 19426 | 143 | 77498 | 145 | 0.970707 / 0.966984 / 0.958732 / 0.982164 | 0.000538303 / 0.000779547 / 0.000637381 / 0.000882487 | 0.01518 | 0.00010294 | 345 | 708 | 144 | 2 | 0.0654301 |
| 8318 | 19424 | 146 | 77432 | 148 | 0.975931 / 0.957827 / 0.975934 / 0.962109 | 0.000616463 / 0.000782255 / 0.000444979 / 0.000535798 | 0.00428206 | -0.000246456 | 353 | 720 | 148 | 2 | 0.0665104 |
| 8319 | 19306 | 150 | 77485 | 140 | 0.964662 / 0.973018 / 0.972438 / 0.966077 | 0.000611093 / 0.00081197 / 0.000595162 / 0.000452509 | -0.00694114 | -0.000359461 | 338 | 688 | 140 | 2 | 0.0830417 |
| 8320 | 19328 | 151 | 77693 | 145 | 0.963806 / 0.966276 / 0.971266 / 0.98478 | 0.000712645 / 0.000665439 / 0.000546411 / 0.000737358 | 0.0185043 | 7.19193e-05 | 366 | 708 | 145 | 2 | 0.0822407 |
| 8321 | 19446 | 150 | 77873 | 146 | 0.969988 / 0.97698 / 0.975082 / 0.972864 | 0.000817798 / 0.000616778 / 0.000504065 / 0.000487385 | -0.00411673 | -0.000129393 | 350 | 712 | 146 | 2 | 0.0719938 |
| 8322 | 19320 | 152 | 77813 | 147 | 0.968365 / 0.972331 / 0.980481 / 0.976293 | 0.000766159 / 0.000636983 / 0.000472594 / 0.000659161 | 0.00396227 | 2.21781e-05 | 357 | 716 | 147 | 2 | 0.0780818 |
| 8323 | 19466 | 141 | 77582 | 139 | 0.975708 / 0.971984 / 0.9689 / 0.955923 | 0.000395507 / 0.000612345 / 0.000538273 / 0.000570074 | -0.0160619 | -4.22711e-05 | 334 | 684 | 139 | 2 | 0.0862027 |
| 8324 | 19553 | 153 | 78111 | 146 | 0.976394 / 0.976886 / 0.982586 / 0.973458 | 0.000775459 / 0.000574312 / 0.000649509 / 0.000645999 | -0.00342788 | 7.16868e-05 | 353 | 712 | 146 | 2 | 0.0801551 |
| 8325 | 19499 | 141 | 77458 | 138 | 0.970817 / 0.962486 / 0.972925 / 0.968637 | 0.000492372 / 0.000457744 / 0.000627061 / 0.000465732 | 0.00615025 | 7.9877e-06 | 328 | 680 | 137 | 2 | 0.0832604 |
| 8326 | 19226 | 144 | 77868 | 141 | 0.964192 / 0.97631 / 0.976975 / 0.979563 | 0.000622216 / 0.000447431 / 0.000625831 / 0.000555741 | 0.00325303 | 0.00010831 | 343 | 692 | 141 | 2 | 0.0779931 |

| Seed | Solves per successive 10k ticks | Grants | Labels | Root labels | Blind solves | Fitted uses | Inherited uses | Nonempty erasures | Fitted erased | Partial erased |
|---|---|---|---|---|---|---|---|---|---|---|
| 8311 | 9675, 9772, 9756, 9774, 9774, 9817, 9724, 9688 | 77980 | 77980 | 75486 | 75486 | 2494 | 1901 | 240 | 2194 | 1727 |
| 8312 | 9779, 9684, 9714, 9688, 9658, 9721, 9587, 9842 | 77673 | 77673 | 75166 | 75166 | 2507 | 1968 | 240 | 2177 | 1771 |
| 8313 | 9696, 9703, 9805, 9801, 9751, 9696, 9663, 9819 | 77934 | 77934 | 75367 | 75367 | 2567 | 2024 | 240 | 2187 | 1831 |
| 8314 | 9817, 9589, 9659, 9637, 9764, 9671, 9688, 9739 | 77564 | 77564 | 75125 | 75125 | 2439 | 1875 | 240 | 2172 | 1734 |
| 8315 | 9727, 9808, 9664, 9619, 9756, 9626, 9731, 9613 | 77544 | 77544 | 75014 | 75014 | 2530 | 1959 | 240 | 2205 | 1791 |
| 8316 | 9672, 9825, 9850, 9718, 9668, 9644, 9786, 9708 | 77871 | 77871 | 75424 | 75424 | 2447 | 1926 | 240 | 2167 | 1747 |
| 8317 | 9835, 9591, 9768, 9550, 9560, 9672, 9861, 9661 | 77498 | 77498 | 75090 | 75090 | 2408 | 1866 | 240 | 2183 | 1694 |
| 8318 | 9734, 9690, 9589, 9650, 9809, 9695, 9740, 9525 | 77432 | 77432 | 74949 | 74949 | 2483 | 1937 | 240 | 2177 | 1761 |
| 8319 | 9750, 9556, 9668, 9779, 9555, 9840, 9692, 9645 | 77485 | 77485 | 75000 | 75000 | 2485 | 1975 | 240 | 2168 | 1808 |
| 8320 | 9632, 9696, 9609, 9659, 9680, 9706, 9842, 9869 | 77693 | 77693 | 75175 | 75175 | 2518 | 1961 | 240 | 2200 | 1769 |
| 8321 | 9689, 9757, 9674, 9887, 9786, 9612, 9660, 9808 | 77873 | 77873 | 75408 | 75408 | 2465 | 1954 | 240 | 2173 | 1758 |
| 8322 | 9660, 9660, 9678, 9755, 9754, 9779, 9719, 9808 | 77813 | 77813 | 75259 | 75259 | 2554 | 1986 | 240 | 2180 | 1820 |
| 8323 | 9671, 9795, 9662, 9779, 9665, 9807, 9699, 9504 | 77582 | 77582 | 75143 | 75143 | 2439 | 1869 | 240 | 2158 | 1778 |
| 8324 | 9814, 9739, 9673, 9777, 9767, 9797, 9842, 9702 | 78111 | 78111 | 75630 | 75630 | 2481 | 1952 | 240 | 2173 | 1771 |
| 8325 | 9747, 9752, 9549, 9671, 9672, 9711, 9823, 9533 | 77458 | 77458 | 75125 | 75125 | 2333 | 1809 | 240 | 2148 | 1693 |
| 8326 | 9613, 9613, 9790, 9777, 9760, 9755, 9766, 9794 | 77868 | 77868 | 75382 | 75382 | 2486 | 1946 | 240 | 2180 | 1794 |

### NOINHERIT

| Seed | C20k | K20k | C80k | K80k | C slopes Q1/Q2/Q3/Q4 | K slopes Q1/Q2/Q3/Q4 | D | A | Ever found | Accessible now | Occupied bands | Max depth ever | Seconds |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 8311 | 19355 | 109 | 77687 | 112 | 0.9661 / 0.977248 / 0.978847 / 0.966791 | 0.000392372 / -1.00728e-05 / -5.61014e-06 / 4.10185e-05 | -0.0104572 | 5.10913e-05 | 211 | 576 | 112 | 1 | 0.0771893 |
| 8312 | 19395 | 111 | 77396 | 114 | 0.96807 / 0.965766 / 0.965494 / 0.962361 | 0.000383267 / -3.42159e-05 / 3.20258e-06 / 0.000125276 | -0.00340475 | 0.000159491 | 229 | 584 | 114 | 1 | 0.0652573 |
| 8313 | 19311 | 104 | 77602 | 113 | 0.971338 / 0.974582 / 0.968026 / 0.968686 | 0.000367832 / 2.1353e-05 / -6.0144e-05 / 1.16853e-05 | -0.00589626 | -9.66774e-06 | 217 | 580 | 113 | 2 | 0.0661118 |
| 8314 | 19327 | 109 | 77272 | 112 | 0.96103 / 0.956461 / 0.972671 / 0.967357 | 0.000258831 / -3.05408e-05 / -8.02745e-05 / 8.06045e-05 | 0.0108957 | 0.000111145 | 213 | 576 | 112 | 2 | 0.0642998 |
| 8315 | 19441 | 110 | 77204 | 112 | 0.979242 / 0.960114 / 0.968264 / 0.962683 | 0.000352621 / 3.09308e-05 / -8.97322e-05 / 7.60594e-05 | 0.00256854 | 4.51286e-05 | 208 | 576 | 112 | 1 | 0.0655539 |
| 8316 | 19422 | 116 | 77572 | 110 | 0.973294 / 0.970773 / 0.960911 / 0.967946 | 0.000344304 / 1.76779e-05 / 0.00018644 / 9.74274e-05 | -0.00282657 | 7.97495e-05 | 213 | 568 | 110 | 1 | 0.0666947 |
| 8317 | 19335 | 106 | 77192 | 114 | 0.966612 / 0.964431 / 0.955235 / 0.978215 | 0.000325868 / -2.24856e-05 / -9.62499e-05 / 3.86485e-05 | 0.0137833 | 6.1134e-05 | 209 | 584 | 113 | 1 | 0.0653033 |
| 8318 | 19329 | 111 | 77140 | 109 | 0.971459 / 0.953997 / 0.973052 / 0.958778 | 0.000333638 / -1.76329e-05 / -1.08528e-05 / -0.000134171 | 0.00478088 | -0.000116538 | 224 | 564 | 109 | 1 | 0.0685679 |
| 8319 | 19231 | 111 | 77188 | 109 | 0.961762 / 0.969072 / 0.968725 / 0.962334 | 0.00031422 / 7.20768e-05 / 2.42256e-05 / -4.39511e-06 | -0.00673821 | -7.64719e-05 | 221 | 564 | 109 | 1 | 0.0777378 |
| 8320 | 19260 | 115 | 77389 | 112 | 0.960627 / 0.962243 / 0.968323 / 0.980774 | 0.00040258 / 8.97022e-06 / 3.87235e-05 / 6.10815e-05 | 0.018531 | 5.21113e-05 | 228 | 576 | 112 | 1 | 0.0819015 |
| 8321 | 19355 | 111 | 77581 | 115 | 0.965776 / 0.97364 / 0.971864 / 0.969202 | 0.000260564 / 2.89657e-05 / 1.55179e-05 / 4.37036e-05 | -0.00443789 | 1.47379e-05 | 228 | 588 | 115 | 2 | 0.0779315 |
| 8322 | 19247 | 108 | 77557 | 109 | 0.964958 / 0.968819 / 0.977527 / 0.973206 | 0.00049757 / 3.8986e-05 / 5.63789e-05 / -9.10898e-05 | 0.00438741 | -0.000130076 | 232 | 564 | 109 | 1 | 0.0862749 |
| 8323 | 19387 | 114 | 77313 | 108 | 0.971575 / 0.970146 / 0.965508 / 0.951392 | 0.000440539 / -0.000108753 / 6.0714e-05 / -3.52509e-07 | -0.0187542 | 0.0001084 | 201 | 560 | 108 | 1 | 0.0839137 |
| 8324 | 19458 | 112 | 77778 | 114 | 0.972028 / 0.973244 / 0.978573 / 0.968776 | 0.000416553 / -5.14663e-05 / 3.33383e-05 / -3.54834e-05 | -0.00446792 | 1.59829e-05 | 208 | 584 | 114 | 1 | 0.0691817 |
| 8325 | 19425 | 113 | 77195 | 108 | 0.967713 / 0.960405 / 0.968448 / 0.964775 | 0.000267067 / -8.0777e-05 / -4.1011e-05 / -3.22508e-05 | 0.00437025 | 4.85262e-05 | 198 | 560 | 108 | 2 | 0.0723211 |
| 8326 | 19137 | 112 | 77576 | 108 | 0.960074 / 0.972547 / 0.973277 / 0.976166 | 0.000298597 / -4.46786e-05 / 3.21008e-05 / 6.49516e-06 | 0.00361871 | 5.11738e-05 | 214 | 560 | 108 | 1 | 0.0722919 |

| Seed | Solves per successive 10k ticks | Grants | Labels | Root labels | Blind solves | Fitted uses | Inherited uses | Nonempty erasures | Fitted erased | Partial erased |
|---|---|---|---|---|---|---|---|---|---|---|
| 8311 | 9633, 9722, 9724, 9747, 9745, 9769, 9696, 9651 | 77687 | 77687 | 75508 | 75508 | 2179 | 0 | 640 | 5192 | 1969 |
| 8312 | 9743, 9652, 9679, 9660, 9615, 9690, 9559, 9798 | 77396 | 77396 | 75181 | 75181 | 2215 | 0 | 640 | 5208 | 1976 |
| 8313 | 9650, 9661, 9765, 9749, 9723, 9652, 9620, 9782 | 77602 | 77602 | 75382 | 75382 | 2220 | 0 | 640 | 5200 | 2002 |
| 8314 | 9784, 9543, 9624, 9610, 9729, 9624, 9654, 9704 | 77272 | 77272 | 75147 | 75147 | 2125 | 0 | 640 | 5195 | 1907 |
| 8315 | 9673, 9768, 9631, 9584, 9702, 9590, 9690, 9566 | 77204 | 77204 | 75032 | 75032 | 2172 | 0 | 640 | 5190 | 1977 |
| 8316 | 9623, 9799, 9820, 9683, 9619, 9607, 9749, 9672 | 77572 | 77572 | 75452 | 75452 | 2120 | 0 | 640 | 5192 | 1922 |
| 8317 | 9785, 9550, 9740, 9516, 9526, 9636, 9821, 9618 | 77192 | 77192 | 75108 | 75108 | 2084 | 0 | 640 | 5186 | 1896 |
| 8318 | 9687, 9642, 9549, 9614, 9775, 9674, 9721, 9478 | 77140 | 77140 | 74969 | 74969 | 2171 | 0 | 640 | 5207 | 1934 |
| 8319 | 9699, 9532, 9625, 9737, 9521, 9806, 9651, 9617 | 77188 | 77188 | 75019 | 75019 | 2169 | 0 | 640 | 5202 | 1941 |
| 8320 | 9602, 9658, 9566, 9620, 9641, 9680, 9793, 9829 | 77389 | 77389 | 75195 | 75195 | 2194 | 0 | 640 | 5212 | 1949 |
| 8321 | 9647, 9708, 9634, 9859, 9746, 9593, 9616, 9778 | 77581 | 77581 | 75429 | 75429 | 2152 | 0 | 640 | 5212 | 1907 |
| 8322 | 9620, 9627, 9657, 9709, 9727, 9757, 9675, 9785 | 77557 | 77557 | 75278 | 75278 | 2279 | 0 | 640 | 5214 | 2020 |
| 8323 | 9627, 9760, 9644, 9760, 9628, 9778, 9661, 9455 | 77313 | 77313 | 75160 | 75160 | 2153 | 0 | 640 | 5179 | 1981 |
| 8324 | 9766, 9692, 9641, 9731, 9731, 9759, 9801, 9657 | 77778 | 77778 | 75655 | 75655 | 2123 | 0 | 640 | 5195 | 1917 |
| 8325 | 9707, 9718, 9532, 9653, 9649, 9654, 9780, 9502 | 77195 | 77195 | 75148 | 75148 | 2047 | 0 | 640 | 5179 | 1873 |
| 8326 | 9573, 9564, 9761, 9734, 9726, 9714, 9729, 9775 | 77576 | 77576 | 75391 | 75391 | 2185 | 0 | 640 | 5201 | 1969 |

