# Bounded fly-RSI log

<img src="img/ladder.png" alt="The L0 to L3 ladder: L0, L1 and L2 shown; L3 not shown" width="100%">


Goals and gates: [FLY_RSI_GOALS.md](FLY_RSI_GOALS.md).

## Designs ruled out before L2 (headroom, practice seeds 101–116, Δ flies vs SELF)

| World | Best oracle | Fake-state oracle | Verdict |
|---|---|---|---|
| Sense drift, sign flips (`senseDrift`, switch .004, every 40); memory / prune / z oracles | +.77 | −.38 | no headroom |
| Sense drift, channel permutation (switch .002, every 150) | −.54 | — | no headroom |
| Brain cost switching, ×1 / ×12, switch .004 | +3.69 | +1.78 | headroom, but a narrow gap |
| Brain cost switching, ×1 / ×20, switch .002 | +2.98 | +.44 | — |
| **Brain cost switching, ×1 / ×12, switch .001** | **+3.05** | **−.83** | chosen and frozen |

(A first sense-drift run had a perception bug: the odor codes are ±1 arrays, not integers. It was caught by the fingerprint check; its numbers are discarded.)

## L2 and L3 practice (48 seeds: 101–116 and 301–332)

Attempt 1, means: META 44.73, SHAM 41.18, EVO-R 41.61, FIXED 41.09, NOREV 32.74.

| Attempt | META rule | META − FIXED | L1 gain ratio (L3 bar 1.5) |
|---|---|---|---|
| 1 | Lean package while costly | **+3.64** (vs EVO-R +3.12, vs SHAM +3.55; all ≥ 41/48) | 1.44 |
| 2 | Lean taste only | +1.49 | 1.18 |
| 3 | Lean movement only | +1.50 | 1.18 |
| 4 | Attempt 1 plus a 300-tick fast-regrowth phase | +3.17 | 1.38 |
| 5 | Lean, but keep strong features (prune 2 / 1) | +3.26 | 1.39 |

**L2.** Attempt 1 clears every margin, so it goes to the one final.

**L3** fails on practice in all 5 attempts (best 1.44 < 1.5), so **L3 is not shown** and gets no final. The final leaves out the NOREV arm, so no fresh-seed L3 number is produced.

## L2 final (fresh seeds 95001–95048, run once; commit a8e5e6b) — PASSED

<img src="img/l2-final.png" alt="L2 final, 48 fresh worlds: per-world differences vs evolution, matched sham and no tuning" width="100%">


Mean flies: META 44.83, SHAM 41.96, EVO-R 41.19, FIXED 41.67. Raw data: `evidence/microverse/fly-rsi-l2-final-95001-95048.json`.

| Gate | Δ flies | Seeds positive | p (200k sign flips) | Bar | Result |
|---|---|---|---|---|---|
| META − EVO-R | +3.64 | 44/48 | < .00001 | ≥ 1.0, p < .01 | pass |
| META − SHAM | +2.87 | 39/48 | < .00001 | ≥ 1.0, p < .01 | pass |
| META − FIXED | +3.16 | 43/48 | < .00001 | > 0, p < .01 | pass |

**L2 PASSED: the flies improve their own improver.** In life, each fly retunes the genes that control its own level-1 self-revision (feature caps, pruning, and the evidence threshold, for taste and for movement) from the brain cost it feels. That beats evolution of the same genes, a matched sham and no tuning, on fresh worlds.

**Labels:**
- The meta-rule is hand-written, and the two gene packages come from the headroom oracle.
- The world was built so that the best reviser setting changes during life, and the felt signal is noise-free.

## Bounded fly-RSI: status

<img src="img/l3-attempts.png" alt="Ten L3 practice designs, all below the registered 1.5x bar; best 1.444x" width="100%">


| Level | Status |
|---|---|
| L0: learning helps | **shown** (G4) |
| L1: flies improve their own learning program | **shown** (G5, G7c) |
| L2: flies improve their own improver | **shown** (this final) |
| L3: compounding (L1 pays ≥ 1.5× more with L2) | **not shown**: practice best 1.44 in 5 attempts; no final |

## L3b practice (world `brainSwitch` mul [1, hi], switch .001; 48 practice seeds)

| Attempt | Change | META − FIXED | vs EVO-R | vs SHAM | L1 ratio (bar 1.5) |
|---|---|---|---|---|---|
| 1 | hi 20 | +3.78 | +3.09 | +4.39 | 1.372 |
| 2 | hi 50 | +.63 | +.60 | +6.00 | 1.026 |
| 3 | hi 30 | +1.58 | +2.59 | +4.33 | 1.106 |
| 4 | hi 20; lean package also revises every step (fast shedding); same packages for EVO-R | +4.02 | +3.60 | +4.85 | 1.395 |
| 5 | as 4, plus 300 ticks of frequent revision after costs fall (fast regrowth) | +4.52 | +4.09 | +5.12 | 1.444 |

**L3b FAILED on practice** (5 attempts, best 1.444 < 1.5); no final was run.

A costlier world raises level-1 revision's value for every arm, so it lowers the ratio. Partly this is because NOREV keeps accumulating mutated movement features it can never prune. Changes to the rule form gave steady progress (1.372 → 1.395 → 1.444).

## L3c practice (world mul [1, 20], switch .001; 48 practice seeds)

| Attempt | Rule | META − FIXED | vs EVO-R | vs SHAM | L1 ratio | L3 d > 0 | L3 p |
|---|---|---|---|---|---|---|---|
| 1 | Dormant features (park / unpark added features) | +4.61 | +3.92 | +7.05 | 1.453 | 20/48 | .59 |
| 2 | + park weak single-odor features (\|w\| < 1) | +7.59 | +6.90 | +14.48 | 1.746 | 30/48 | .041 |
| 3 | + park singles with \|w\| < 2 | +7.91 | +7.22 | +13.95 | **1.778** | 34/48 | **.017** |

**L3c STOPPED after attempt 3; no final was run.** Seeds 97001–97048 stay untouched. The two remaining attempt slots were not used, by decision. They would only park more *founder* features, which a fly can switch off without L1 discovering anything. That would make any pass less, not more, about compounding. This decision was frozen before looking at the META-OFF diagnostic.

**External review** (GPT-6.2 Astra, advice only: [thread](t3-thread://v2/bad08e28-8c88-40fe-af57-ced9fd1ccf77/mcp:8e44d7f6-3728-4075-bccc-d22ecd4da085)). It found two things:
- **Heavy tails.** In attempt 2, a single seed (113, where FIXED went extinct; d = +59.6) contributes +1.24 of the +2.51 mean d.
- **A confound.** Parking founder singles saves energy even without L1. A META-OFF arm (the same controller, with structural revision disabled) measures that direct benefit.

**Diagnostic rule (frozen before running):** META-OFF on practice is descriptive only. It cannot select an attempt, change a threshold, or decide publication.

**Scorer note.** The runner's Monte Carlo sign-flip uses `r * 1103515245` in floating point, which loses integer precision, and it reports `p: 0` instead of (exceed + 1) / (draws + 1). Old results are not rescored. New tests use a corrected, validated scorer.

## META-OFF diagnostic (L3c attempt 3, 48 practice seeds; descriptive only, per the frozen rule)

| Quantity | Value |
|---|---|
| META-OFF mean flies | 21.75 (NOREV 26.90) |
| Direct effect of the controller without L1 (META-OFF − NOREV) | **−5.15** (positive on 16/48) |
| Old L3 d | +2.83 (34/48) |
| Factorial amplification, d − (META-OFF − NOREV) | **+7.97** (positive on 32/48) |

**Reading.** The controller is not a free energy saving: without L1 it *hurts*.
- **Likely cause:** offspring born while singles are parked inherit only the active masks, and with no L1 the lineage cannot re-add them.
- **Consequence:** part of the factorial gain is L1 repairing damage the controller causes. It is not purely L1 being more productive.

The next registration (L3-I) must therefore keep parked features out of what offspring inherit, or restore them at birth, so that META-OFF has no lineage-damage channel.

## L3-I screen 1 (parking, the L3c attempt-3 setting; inheritance law on; 48 practice seeds) — MISSED

Mean flies: META 45.07, SHAM 34.23, EVO-R 37.31, FIXED 37.07, NOREV 26.90, METAOFF 30.26.

| Gate | Value | Pass |
|---|---|---|
| META − EVO-R / − SHAM / − FIXED | +7.76 / +10.84 / +8.00 (each p ≈ 5e-6) | yes |
| Original L3 d | +2.92, p .0108 | **no** |
| Factorial mean | **−.45**, p .58 | **no** |
| Factorial sign | 19/48 | **no** |
| L1 gain (FIXED − NOREV) | +10.17 | yes |

The direct effect (METAOFF − NOREV) is **+3.36** (p .005). Extinctions: FIXED 1, NOREV 2, METAOFF 2.

**Reading** (corrected after review). With parked features inherited properly, the controller's own direct benefit is positive (+3.36). That accounts for the apparent margin *above the 1.5× gate*, not for META's whole advantage.

The observed L1 gain was 14.81 flies with the controller (META − METAOFF) against 10.17 without it (FIXED − NOREV), i.e. **1.46× on practice**. The factorial −.45 is the shortfall against 1.5×; it is not an estimate of zero interaction. This is not promoted to a finding by testing a lower bar after the fact.

Screen 1 is closed: it missed the pre-registered magnitude and the typical-world requirement. By protocol, screen 2 follows.

## L3-I screen 2 (RewriteCost): preflight and stage A — MISSED at stage A

**Preflight (passed).**
- The default fingerprint is unchanged (bdaca307…).
- **Lockstep 1:** L1-on with hurdle NEVER vs swap disabled, seed 101, 20,000 ticks. Zero divergent ticks, 0 commits, 0 fee charged. The swap instrument observes without changing the live path.
- **Lockstep 2:** METAOFF vs NOREV, seed 101, 20,000 ticks. Zero divergent ticks, 0 checks, 0 swaps, 0 fee.

**Stage A** (hidden challengers, seeds 101–116, hurdle NEVER). Bar: at least 12/16 seeds with ≥ 20 checks and a win rate ≥ 10%.

**Result: 0/16 qualify.** The accounting identity holds on every seed. Per seed:
- **Blocked full-cap checks:** only 5–36 in a whole 20,000-tick run.
- **Cancellations:** most nominations were cancelled by a live edit within 16 tastings.
- **Wins:** 2 in total, both on seed 114 (rate .133, with only 15 checks).

**Reading** (corrected after review). The specific bottleneck that RewriteCost was built to relieve, a capacity-bound program with a better challenger waiting, is rare. Eligible checks are few, and most trials are interrupted by an ordinary live edit, which is not evidence that the challenger was bad.

This retires the operator. It is **not** a measurement that L1 is at its ceiling. By the registration, screen 2 stops at its first miss.

## L3 status after L3, L3b, L3c and L3-I (screens 1 and 2): NOT SHOWN

| Test | Result |
|---|---|
| L3 | practice ratio 1.44 < 1.5 |
| L3b | best 1.444 |
| L3c | best 1.778, p .017; stopped, no final |
| L3-I screen 1 (parking) | L1 gain ratio 1.46× on practice; the controller's direct benefit explains the margin above 1.5×; factorial −.45, 19/48 |
| L3-I screen 2 (RewriteCost) | the targeted bottleneck is rare (0/16 at stage A) |
| L3-II (attention) | oracle routing beats every static allocation, but not the cue-blind scheduler by the bar (+1.37 vs 2.0 flies; 10/16 vs 12) |

No final has been run for any L3 variant. The reserved banks 97001–97048 and 763001–763048 are untouched.

## L3-II (attention-limited structural revision): integrity checks and stage A — MISSED at stage A

**Integrity (passed).**
- **F1:** a routed bite changes exactly 15 correlations in its bank and 0 outside it.
- **F2:** L0 weights are identical across different routes and corruption.
- **F3:** METAOFF vs NOREV lockstep on seed 101, 20,000 ticks, 0 divergence.
- The default fingerprint is unchanged.

**Stage A** (seeds 101–116; population plus tape assay; every seed × arm value finite). Mean flies / tape loss (nats per bite):

| Arm | Population | Tape loss |
|---|---|---|
| ORACLE | 58.29 | .5654 |
| S0 | 50.72 | .6712 |
| S25 | 55.56 | .6766 |
| S50 (locked FIXED) | 56.00 | .6712 |
| S75 | 55.56 | .6781 |
| S100 | 51.80 | .6727 |
| BLIND | 56.91 | .6338 |

**Post-mortem** (per the frozen budget; from the original artifact only):

| ORACLE vs | Tape-loss advantage (bar ≥ .01) | Population advantage (bar ≥ 2.0) | Population wins |
|---|---|---|---|
| S0 | .1058 | +7.56 | — |
| S25 | .1112 | +2.73 | — |
| S50 (FIXED) | .1059 | +2.28 | 12/16 (bar ≥ 12) |
| S75 | .1128 | +2.73 | — |
| S100 | .1074 | +6.48 | — |
| **BLIND** | **.0684** | **+1.37 — missed by .63** | **10/16 — missed by 2** |

**Reading.** Every static allocation clears every bar. The miss is against BLIND alone, on population, both in mean (+1.37 against 2.0) and in win count (10 against 12).

Oracle routing improved prediction on common bites against every comparator, but did not buy enough flies over the cue-blind evidence scheduler. **"Correct features arrived too late"** cannot be established from this artifact. Mechanism telemetry was not retained.

L3-II stops at stage A. No stage B.

## L3-III (evidence-routed attention): integrity and stage A (FIXED re-lock)

**Integrity (passed, before stage A; `scratch/l3iii-fixtures.mjs`).**
- META reproduces former BLIND on 600 scripted tastings, including ties and 60 exploratory choices against utility. It has 0 route differences and 0 state differences, every gene write is correct, and the context RNG ends in the same state. Over a 20,000-tick world on seed 101, the ecology is identical.
- Offspring of a META parent are born at attentionA .5, and the parent is not reset. EVO-R offspring keep the real allele (51/60) or mutate only when their EVO stream fires (9/60); there were 0 bad cases.
- **SHAM wiring.**
  - S1: z′ was unchanged by the recipient's observation on 50/50 bites.
  - S2: changing the donor changed z′ on 300/300 bites but never changed the recipient's real L0 or L1 state (0 divergences).
  - S3: with identical scripted histories, z′ = META's z on 500/500 bites.
- METAOFF vs NOREV lockstep on seed 101 for 20,000 ticks: 0 divergence, and the world RNG ended equal.
- The fingerprint is unchanged.

**Stage A** (seeds 301–316; five static allocations; 0 extinctions). Mean late flies: S0 52.44, S25 55.49, S50 55.05, **S75 55.88 (locked as FIXED)**, S100 51.08. No META result entered the selection.

**Stage B (feasibility; seeds 317–332; META, FIXED = S75, NOREV; 0 extinctions): MISSED. L3-III stops.**

| Quantity | Value | Bar |
|---|---|---|
| mean g = FIXED − NOREV (ordinary L1 gain) | **+13.39** flies | > 0 (pass) |
| mean m = META − FIXED | +0.88 flies | none |
| mean d = m − .5g | **−5.81** | > 0 (**miss**) |
| seeds with d > 0 | **1/16** | ≥ 9 (**miss**) |

Mean late flies: META 55.74, S75 54.85, NOREV 41.46.

**Reading.**
- Ordinary L1 revision is worth about 13 flies in this world. Compounding would need the routing controller to add about 6.7 more on top of the best fixed split. It adds about 0.9, much the same small premium seen in L3-II practice (+0.91).
- Astra's predicted failure mode, a stage-B stop, is what happened.
- Telemetry (descriptive only; it changes no gate): META's true-bank match rate is .530, against .500 for S75. Its mean route run is 4.68 tastings, against 2.65 for S75. Bank admissions are 5,196 A / 5,321 B for META, against 3,826 / 1,635 for S75.
- So the evidence scheduler barely tracks the receptor state. Its premium comes from runs of same-bank sampling and balanced admissions, not from finding the reliable bank.

The registration's stop rule applies: no stage C and no final. Bank 874001–874048 stays untouched.

## L3-IV-H0 (four-bank routing headroom screen): integrity

These checks passed before any measurement (`scratch/l3iv-fixtures.mjs`). The fingerprint is unchanged.
- **Static menu:** 39 distinct allocations, each summing to 1.
- **Rule:** the `quadBankPairs` rule places one pair in each of the four banks. Flipping a bit of any bank's target pair changes valence (720 / 744 / 767 / 755 of 2,000 random odors, for banks 0–3).
- **Banks 2 and 3 matter downstream:**
  - prediction changes when a single bank-2 or bank-3 bit flips;
  - replay features match the mask list;
  - scripted clean bank-3 evidence gets a bank-3 pair admitted (12288 = bits 12, 13).
- **Routing:** for each of the four labels, a routed bite updates exactly 15 correlations in its bank and 0 outside it. L0 weights are identical across routes.
- **Corruption:** the reliable bank is never flipped. The unreliable bits flip at rate .5002, and the covariance between unreliable bits is −.0004, so the 12 draws are independent. ORACLE routes follow the true state exactly.
- **Allocation:** static routing frequencies match the gene ([.501, .248, 0, .251] for [.5, .25, 0, .25]), and BLIND routes to all four banks.
- **World:** codes are 16 bits, and NOREV runs.

Implementation:
- **Evidence:** 64 slots (60 used), indexed by bank × 16 + local mask; no 65,536-entry array.
- **Mutation prior:** 1/256 null, 30/256 within-bank, 225/256 masks spanning two or more banks.

**H0 result (seeds 101–116; both pre-registered toxin batches; 0 extinctions in every arm): MISSED at both toxin levels. L3-IV stops; no noisy-cue fly is built.**

| | toxin .60 | toxin .85 |
|---|---|---|
| NOREV | 42.40 | 31.26 |
| Best static F (of 39) | 48.27 (S10 = [0, .5, .25, .25]) | 41.74 (S20 = uniform) |
| ORACLE | 51.69 | 45.07 |
| BLIND | 49.15 | 42.45 |
| TRUE_ORACLE (diagnostic) | 63.19 | 55.02 |
| mean g = F − NOREV (bar ≥ 3) | **+5.87 pass** | **+10.48 pass** |
| mean dO = (ORACLE − F) − .5g (bar ≥ 4; > 0 on ≥ 13) | **+0.49, 8/16: miss** | **−1.91, 4/16: miss** |
| mean b = ORACLE − BLIND (bar ≥ 4; > 0 on ≥ 12) | **+2.54 (13/16): miss** | **+2.62 (13/16): miss** |
| α (reported only) | .28 | .44 |

**Telemetry** (descriptive only; at .60, averaged per seed):
- **ORACLE:** bank-match 1.000, 1,981 admissions, 637 correct-pair admissions.
- **BLIND:** match .278, 975 admissions, 212 correct.
- **F (S10):** match .250, 664 admissions, 102 correct.
- **Masks at the end:** about 23 of the 24 cap in every arm.

**Reading:**
- Four banks did make perfect routing much better at *finding* the rule: about 6× as many correct-pair admissions as the best static allocation.
- That bought only +3.4 flies, against the +2.9 needed merely to match half of L1's gain. The bar needed +7 or more.
- TRUE_ORACLE shows a large gap (+15 over F at .60). So knowing the rule is valuable, but in this world it is not limited by where structural evidence is collected.
- Every arm ends near its feature cap, so how the fly *uses and keeps* features may be the binding constraint. This is a hypothesis from telemetry, not a tested result.
- Both batches count toward the line budget. Per the registration, there is no third toxin, no rerun and no alternate bank count.

**Post-hoc diagnosis (Gemini 4 Neon; exploratory read-only runs on new practice seeds 501–504; not registered; not a test).** At toxin .60, mean late flies:

| Arm | Flies |
|---|---|
| NOREV | 41.55 |
| S10 | 46.77 |
| BLIND | 48.74 |
| ORACLE | 49.88 |
| TRUE_21 (bias + 16 founder singletons + 4 true pairs) | 53.29 |
| TRUE_5 (bias + 4 true pairs) | 62.71 |

**Most of the TRUE_ORACLE gap comes from feature count, not rule knowledge.** Every ordinary fly carries 16 unprunable founder singletons, which are uninformative under `quadBankPairs`. Adding them to TRUE_5 costs 9.4 flies:
- about 4.2 flies of maintenance energy;
- about 5.3 flies of L0 overfitting, since 21 features chase 16 food kinds that are redrawn every 100 ticks.

Even TRUE_21 would only reach dO ≈ +3.9 against S10, short of the bar of 4.

**The cap-crowding hypothesis is not supported.**
- ORACLE was at its cap on only 5% of fly-ticks.
- Raising the cap to 40 (49.97), turning mutation off (47.29), pruning harder (49.57) and raising the admission bar (46.21) did not help ORACLE.

**A world without founder singletons fails the other way.** Started from `[0]` (direct within-bank candidates, cap 10), NOREV collapses to 16.96 (0 at toxin .85). So the 1.5× bar would need more than god-mode TRUE_5 achieves.

**Movement L1 helps the static allocation much more than ORACLE.**
- Taste-only runs: ORACLE beats S10 by 5.70.
- With movement L1 on: S10 gains +3.74, ORACLE only +1.15.

**Gemini's verdict.** This ecology is structurally hostile to an honest 1.5× L3 pass: about 5–15% odds without contrived world changes. The reasons:
- the concave starvation-cliff / carrying-capacity curve;
- the 16-kind representation trap;
- population-wide search through inherited masks, which washes out gains from a better reviser.

Gemini proposes no ninth screen.

## L3-V (learned proposal grammar, constructed world): **L3 SHOWN in this world**

Registration [FLY_RSI_GOALS.md](FLY_RSI_GOALS.md), section "L3-V". It was committed at `675fc81` before any registered measurement, and the code is unchanged since then. Design: Gemini 4 Neon, converging with GPT-6.2 Astra / GPT-5.6 Sol. Astra/Sol's adversarial review required six changes, and all were applied. Implementation: Claude (Opus 5.5).

**Stage A** (919001–919016; `fly-rsi-l3v-stageA.json`, lock at `367b1fb`):
- FIXED = FIXED_DECK, 56.38 flies, against 55.51 for uniform.
- EVO-R = J50, 57.50 flies, the best of 8 variants. Evolution beats the fixed search.

**Stage B** (48 practice seeds 101–116 and 301–332, partly selection-exposed; `fly-rsi-l3v-stageB*.json`, `bb376b5`): every gate passes.
- Ratio 2.11×.
- d +5.26 (44/48, p 3.6e-12).
- L2 margins: +8.79 over EVO-R, +10.00 over SHAM, +9.59 over FIXED, each 48/48.

**Final** (918001–918048, run once; `fly-rsi-l3v-final.json`, `fly-rsi-l3v-final-score.json`): every gate passes. Exact one-sided sign-flip on integer contrasts.

| Gate | Mean (flies) | 95% CI | Seeds | p |
|---|---|---|---|---|
| META − EVO-R ≥ 1 | +7.91 | [6.93, 8.88] | 48/48 | 3.6e-15 |
| META − SHAM ≥ 1 | +8.72 | [7.85, 9.60] | 48/48 | 3.6e-15 |
| META − FIXED ≥ 1 | +8.49 | [7.61, 9.40] | 48/48 | 3.6e-15 |
| **d = (META − NOREV) − 1.5 (FIXED − NOREV) > 0** | **+4.28** | [3.33, 5.25] | **46/48** | 3.7e-12 |
| f = d − (METAOFF − NOREV) > 0, on ≥ 33/48 | +4.28 | [3.33, 5.25] | 46/48 (sign p 4.2e-12) | 3.7e-12 |
| FIXED − NOREV > 0 | +8.42 | [7.93, 8.96] | 48/48 | 3.6e-15 |

**Ratio (META − NOREV)/(FIXED − NOREV) = 2.01×; on taste discrimination, 1.93×.** The anti-cliff check agrees, so this is not a population-saturation artifact. There were 0 extinctions in every arm, and METAOFF = NOREV on every seed.

Mean late flies: NOREV 48.72, FIXED 57.14, **META 65.63**, SHAM 56.91, EVO-R 57.72, META_RESET 59.45, REUSE 61.28, SHAM_PERM 56.87, ORACLE_L2 85.22, TRUE_ORACLE 126.90.

**Interpretation, per the registered rules:**
- **Inheritance helps.** META − META_RESET = +6.18 (47/48, p 1.1e-14). The inherited, experience-updated prior beats relearning it from scratch each generation.
- **META beats REUSE** (+4.35, 44/48, p 2.6e-12). As registered, this does not by itself establish a generalizing grammar, because transfer to never-validated pairs was not measured.
- **Mechanism (descriptive).** META's effective proposal share on the true subset S is .60 (uniform is .33), and its correct admissions per evidence bite are about 2.2× FIXED's. ORACLE_L2 shows large remaining headroom: dO +23.9.

**Execution notes.**
- The first stage B batch was killed by the 30-minute tool limit before it wrote any output.
- The first final launch was killed about 1 minute in by a T3 server restart, also before it wrote any output.
- Both were restarted unchanged. No partial result existed or was seen, and no seed or arm was rerun after its result was observed.

**Verdict.** L3 (bounded compounding) is **SHOWN in the L3-V constructed world**.
- **What passed:** an inherited, experience-updated search prior, learned by each fly's L2 from its own L1's validated edits, makes L1 self-revision pay **2.0×** as much as the best locked fixed search, beyond the tested mutation-only priors and an information-neutral sham.
- **Caveats:**
  - the world was constructed so that L1's bottleneck is where it searches;
  - the L2 update rule is hand-written;
  - inheritance is Lamarckian;
  - the design (the inherited-alpha law) was chosen after exploratory runs on other seeds;
  - it is not open-ended.
- **L3 in the default microverse remains NOT SHOWN** (L3 through L3-IV above). The reserved banks 97001–97048, 763001–763048, 852001–852048 and 874001–874048 are untouched.

## L4 (improver of the improver), exploration on DESKTOP-ESS5J5U: **L4 NOT SHOWN; no design reached registration**

*2026-11-27. Every number below is exploratory and comes from seeds disclosed in `docs/L3V_STATUS.md`. No registered bank was run. The 48 practice seeds (101–116, 301–332) were never run in any L4 world, and banks 936001–936048 and 937001–937016 are unused. The 1.5× bar never moved.*

**Gate.** Mean (META3 − FIXED) ≥ 1.5 × (L2best − FIXED). After the L4-A review, **L2best must include equally informed single-level learners**. These have the same inputs, memory and probe budget, and they use the learned statistic directly in proposals instead of rewriting L2.

| Design | Source | Exploration seeds | Strongest same-information challenger | Result |
|---|---|---|---|---|
| L4-A: pair memory G rewrites L2's credit rule (3 hidden modules) | Gemini | 2001–2016; review 2201–2209; Claude 2301–2316 | PAIRX (G read directly in proposals) | META3 − PAIRX −1.84 (4/16). META3F with PAIRX as its base: 1.28×. **Withdrawn before freeze** |
| L4-B: credit translation between odor frames | Astra/Sol | 2501–2516 (held-out 2509–2516) | DIRECT (same rule scores, read when proposing) | held-out d₄ −4.83, 0.55×, 1/8 |
| L4-B: meta-credit over the 11 matchings of K₁₂ | Gemini | 2401–2416; Claude 2601–2616 | DIRECT_P40 (same u scores; boosts the predicted pairs directly) | 2.47× vs Gemini's 11 challengers, but **1.13× vs DIRECT_P40** (d₄ −2.09, 5/16) |
| L4-C: randomized L2 write, credited by causal yield | Astra/Sol | 2701–2716 (held-out untouched) | DIRECT using the same yield statistics | **the oracle itself fails**: d₄ −1.89, 0.83×, 3/16 |
| L4-C: randomized write, 7 write-rule worlds plus a causal prototype | Gemini | 2801–2816; held-out 2817–2832 run once | DIRECT / PAIRX | best oracle 1.21× across 7 worlds; held-out META3 vs L2best d₄ −1.78, 0.54×, 5/16, p .995 |

**Disclosed incident.** Astra/Sol's first L4-C batch on 2701–2716 (448 cells) was invalid: a yield array overwrote a movement coordinate, so flies could not feed. Those rows are kept separately and none of them is reported above.

**Verdict.** In this ladder's interface, L2's only output is a proposal prior over exogenous targets. Two things follow:
- Any statistic that lets L3 choose an L2 write rule either shows up in L1's validation transitions or directly defines an equal or better proposal rule.
- So an equally informed single-level reader (PAIRX or DIRECT) matches or beats every L3 tested. Forgetting-rate worlds are the one family that DIRECT cannot invert, and there a single constant decay captures ≥ 82% of the oracle's gain.

Both advisors and the L4-A review reached this conclusion independently. It is also a general fact: a fixed program over the joint (L2, L3) state always reproduces META3. A defensible L4 claim therefore needs a **changed architecture**, for example:
- L2 controls an internal, multi-step optimization or representation state that L1 cannot bypass; or
- a declared, interface-constrained protocol that names its comparators in advance.

Beating an unrestricted same-information learner in this interface is not possible. **L3 stays SHOWN in the L3-V world, and L4 is NOT SHOWN.**

### L4 phase 2 and independent judgment (2026-11-27)

**Phase 2, architecture change, authorized by the user.**
- **L4-D, step-size hierarchy (Astra/Sol, tuning 3101–3116; held-out untouched).** The meta-rate oracle reaches 74.81 against BAYES-DIRECT's 81.85: 0.23×, 0/16.
- **L4-E, equal budget (Astra/Sol, tuning 3201–3216; held-out untouched).** The oracle reaches 1.28× against a same-budget Bayesian reader, and META3 is byte-identical to a flat DIRECT learner. Under an equal budget, the hierarchy is a member of the flat class, so beating every flat learner is unsatisfiable by construction.

**Independent conceptual judgment: Claude Fable 5.2 via Devin, read-only** (the Claude-proxy Fable run failed on usage credits).
1. **Verdict.** L4 is **NOT SHOWN** under the strict standard. That standard asks whether L3's gain must pass through L2, which is what "improver of the improver" asserts. The verdict is a real negative result.
2. **Attribution.** In Gemini's meta-credit design, the learned rule-score statistic is worth ~2.47× over the best L2 that lacks it. Routing it through L2 is worth only 1.13× (+0.71 flies, 10/16, p .13), and DIRECT recovers ~89% of the gain.
3. **No relabeled L4.** Re-registering that design as L4 with DIRECT demoted would be moving the goalposts. The "lacks u" boundary was drawn after seeing which side wins. A fresh-bank test is licensed only as a separately named information claim, with DIRECT gated or co-headlined. It may never be called "L4 shown" or "RSI completed".
4. **L3-V caveat.** L3-V showed that a learned, inherited prior beats fixed, mutation-only and sham priors. At depth 2 no bypass exists (alpha's only consumer is L1), so whether a hierarchy is *necessary* cannot be tested there. Its pass stands with that narrower meaning.
5. **One final attempt with a hard stop.** A "lineage-tempo" mediation world: L3's learned object has no target-level content, and its signal is L2's realized on-policy outcome. An oracle screen comes first, and the line stops if it fails. Fable's odds: ≤10–15%.

### L4 closed: NOT SHOWN (hard stop, 2026-11-27)

- **L4-F, lineage tempo, the final attempt (Astra/Sol, tuning 3301–3316).** The oracle screen fails: the tempo oracle reaches 68.13 against finite-history Bayes 77.63 → 0.32×, 0/16.
- **L4-D, orthogonal-frame step-size hierarchy (Gemini).**
  - It passed its own held-out screen: d₄ +1.64, 2.68×, 13/16 on 3017–3032, against Autostep/IDBD/RMS/covariance learners and an oracle-frame DIRECT.
  - Astra/Sol's adversarial attack broke it before registration. A flat block Kalman, with no inheritance and less state, beats META3 on all 16 held-out seeds (3417–3432): 102.73 vs 92.22, d₄ −17.72, 0.27×, p 1.
  - Q carries reward directions, so Fable's mediation criterion fails.
  - The inherited representation-learning gain over FIXED (+3.94, replicated) stands as a narrower result.

**Summary of L4.**
- Ten designs were tried; none reached registration. No registered bank was spent, and the 1.5× bar never moved.
- In every case an equally informed flat learner with the same budget (PAIRX, DIRECT, Bayes, Kalman) matched or beat the hierarchy. Each time, the choice of comparator decided the verdict.
- A fixed program over the joint state can always reproduce a hierarchy. So a defensible L4 needs three things:
  - a learned object with no target-level content;
  - feedback from L2's *realized* performance;
  - a pre-declared comparator budget.
- No world built here met them. **Final ladder state: L2 shown; L3 shown in the L3-V world, where hierarchy necessity cannot be tested at depth 2; L4 NOT SHOWN.**


## L4-H (blind-world depth test): FAILED at stage B (2026-11-27)

The run followed Fable's one accepted form, blind worlds (`scratch/judge-fable-l4g/ruling.md`):
- The learner library was frozen and committed (`1343120`) before any world existed. The blind adversary, Astra+Sol, added 21 Class F configs and 7 fixes.
- A third party, Devin GPT-6.2 Sol, wrote the world family without reading any arm code (`7af0c94`). It has three types: ripening, succession and seasons.

| Stage | FIXED | L2BEST | META3 | SHAM_NOWRITE | SHAM_RANDSIGN | EVOR |
|---|---|---|---|---|---|---|
| A (tuning, 16 seeds) | 79.65 | 79.58 | 79.40 | – | – | 79.64 |
| B (48 practice seeds) | 80.80 | 80.80 | 80.83 | 80.66 | 80.75 | 80.70 |

**Stage B:** L2 gain 0.00, so the 1.5× ratio is undefined. d₄ +0.06 flies, 25/48, p .37. **GATE FAIL; no final run; bank 938001–938048 unused.**

The failure is upstream of L3. In this family, adaptive learning dynamics (L2) add nothing over a tuned fixed-gain Kalman. An improver of L2 therefore has no headroom. A blind world cannot guarantee the precondition L4 needs, a world where L2 itself matters. Forecasts before the run were 3% (adversary) and about 5% (Fable).


## L4-I (blind worlds with L2 admissibility): NOT SHOWN, all draws inadmissible (2026-11-27)

The registration (`04ef2cc`) adopted Fable's four amendments and two additions:
- a family counts only if L2BEST − FIXED ≥ 1 fly at p < .01 on its tuning seeds, with an interior optimum;
- a futility screen;
- a ±6 static sweep;
- a paired-shadow META3P candidate;
- at most 3 independent blind draws, each written by a different third party from an identical brief that names no learner.

| Draw | Author | FIXED | L2BEST | Gain (flies) | p | Verdict |
|---|---|---|---|---|---|---|
| 1 | Devin Claude Opus 5.5 | 78.34 | 79.31 | 0.97 | .011 | inadmissible |
| 2 | Devin Gemini 4 Neon | 92.56 | 92.75 | 0.20 | .16 | inadmissible |
| 3 | Devin GPT-6 Sol | 90.10 | 90.47 | 0.36 | .0093 | inadmissible |

No L3 arm was run on any draw. The final bank 938001–938048 is unused.

**Pattern across L4-H and all three L4-I draws (four independent blind families).** A tuned fixed-gain Kalman (KALRW) is within 0–1 fly of the best adaptive depth-2 learner. In this ecology, adapting learning dynamics buys under 1 fly, so the precondition for L4, that L2 matters, does not occur in blind-drawn worlds.


## L4 closed: NOT SHOWN (second closure, 2026-11-27, after the user's `/goal` reopening)

- **Designs since the reopening:**
  - L4-G: rejected before build.
  - L4-H: registered; failed at stage B.
  - L4-I: registered; 3 of 3 blind draws inadmissible.
  - The memory route: screened and stopped at about 0.5%.
- **Totals:** 13 L4 designs; 2 registered; no final bank spent; the 1.5× bar unmoved.
- **What was measured.** In blind worlds there is headroom: a current-rule oracle reaches +13 to +23 flies. It is not reachable by adapting learning dynamics. Rate-adaptive L2 gains 0 to 1 fly. The largest blind gain found is flat parent-weight inheritance, +2.6 to +3.8. A third level on top of the best depth-2 learner has at most 0.25 to 0.64 flies of hindsight room, against a required 1.3 to 1.9.
- **May be claimed:**
  - L2 shown.
  - L3 shown in the constructed L3-V world, with its caveats.
  - L4 NOT SHOWN for this learner class in this microverse.
- **May not be claimed:**
  - "L4 shown" or "RSI completed".
  - "Hierarchies cannot help".
  - "L2 never matters in blind worlds".
- **Per Fable:** further designs are at 1–3% each. A loop run until something passes ends in a chance pass, or in a world with the result built in.


## L4-J (parallel design round, the user's "keep trying long shots"): no design passes the oracle screen (2026-11-27)

| Designer | L2 headroom | L3 room (need) | Oracle L3 vs strongest flat | Verdict |
|---|---|---|---|---|
| Astra+Sol | +8.62 (16/16) | 1.77 (4.48) | d₄ −11.57 (0/16) against a product-state filter | stopped |
| Opus (ORBIT) | +2.91 (p .017) | 1.46 (1.45) | flat fixed-share MIX3W 91.25 > best ORACLE3 89.23 (tuning) | stopped |
| Neon | – | – | – | incomplete (Devin weekly quota exhausted) |

**Structural reading.** When L2 has headroom, the L3 object is a choice among L2 settings made by realized performance. A flat learner reproduces that choice within the same compute, by mixing the outputs of L2 copies at fixed settings (fixed-share) or by filtering over the joint state. L3 escapes only if the setting space is too large to mix and does not factorize. In that case, L3's own search from noisy realized performance suffers too. This is the joint-state theorem from phase 1, now measured with oracles.

The Devin quota is exhausted, so no named advisor is available until it resets.


## L3-X: L3 beyond its constructed world. **L3 SHOWN in 1 of 2 blind-drawn world families** (2026-11-29)

The frozen L3-V learner (`microverse/l3x.mjs`, `l3v.mjs` verbatim with a pluggable food rule; bit-identical without a module, 13 fixtures) was run under L3-V's own unchanged gate and scorer. The world families were written by independent third parties who never saw the learner. The only scope given to them was that nutritiousness depends on time-varying interactions between pairs of odor bits. Registration: FLY_RSI_GOALS.md, section L3-X.

| Family | Author | Stage A lock | Stage B (48 practice seeds) | Final |
|---|---|---|---|---|
| draw 2, `l3x-world-2.mjs` (seasonal, drift, punctuated, flipping, rotating, mixed) | Devin Claude Opus 5.5 | FIXED_U 50.86, EVO-R J50 52.98 | **all gates pass**, ratio 3.54× | **all gates pass** on 959001–959048 (run once) |
| draw 1, `l3x-world-1.mjs` (punctuated-sparse, seasonal, core-periphery, drift, keystone, mosaic) | Devin Gemini 4 Neon | FIXED_DECK 50.19, EVO-R J25 51.01 | **fails** the d gate: +0.62, 29/48, p .074 (ratio 1.89×) | not run; bank 958001–958048 unused |

**Draw 2 final** (`results/l3x/d2-F-gates.json`):

| Gate | Result |
|---|---|
| Ratio | 2.71× |
| d = (META − NOREV) − 1.5 (FIXED − NOREV) | +3.09 flies, 35/48, p 7.8e-6 |
| f (factorial) | +3.09, 35/48 |
| META − EVO-R | +1.46, 34/48, p 6.2e-5 |
| META − SHAM | +4.26, 34/48, p 1.6e-6 |
| META − FIXED | +4.36, 37/48, p 1.8e-7 |
| FIXED − NOREV | +2.55, p 4.9e-5 |

Descriptive means: META 55.09, REUSE 54.86, EVO-R 53.63, META_RESET 51.26, SHAM 50.83, FIXED 50.73, NOREV 48.18.

**Claim.** L3, an inherited, experience-updated proposal prior beating fixed, mutation-only and sham search at the 1.5× bar, **is shown in one independently drawn, blind world family**. It is not shown in the other, where the margins were positive but d missed significance. So this is not "everywhere". It is one blind family out of two, beyond the world L3-V was built for. The L3-V caveat still applies: at depth 2, the necessity of the hierarchy is not tested. In family 2, REUSE (re-proposing cached validated masks) came within 0.23 flies of META, so much of the gain may come from remembering validated structure.


## L4-D2: **L4 SHOWN AT THE L3 STANDARD (named comparators)** (2026-11-29)

**This is not the strict L4.** The strict gate, beating any same-information flat learner, is unachievable by any design (`docs/L4_INLINING_ARGUMENT.md`; Fable, `scratch/judge-fable-inlining/ruling.md`). This result uses the named-comparator standard that L3-V passed under. Registration: FLY_RSI_GOALS.md, section L4-D2 (`scratch/l4d-reg.md`).

- **World:** Gemini's orthogonal-frame microverse (`microverse/l4d.mjs`).
- **Design changes:** the audit's fair complaints were fixed before freeze. Gemini's punitive permuted sham was replaced by a sign-ablation sham (SHAM_SIGN) and a founder-frame control (SHAM_FRAME). Fair same-channel DIRECT readers were added, and oracle-frame readers dropped.
- **Pre-freeze review:** Astra+Sol required three fixes, all applied (`scratch/review-astra-l4d2/report.md`).
- **Stage A** (955001–955016): FIXED α .05; L2BEST = AUTO μ .18, which won the full named L2 grid, DIRECT included; META3 η₃ .18, qHalf 8; EVO-R locked E0.

| | FIXED | L2BEST = AUTO | META3 | SHAM_SIGN | SHAM_FRAME | EVO-R | RESET | Ratio | d₄ |
|---|---|---|---|---|---|---|---|---|---|
| Stage B (48 practice seeds) | 87.86 | 89.43 | 91.71 | 89.17 | 88.64 | 89.43 | 89.88 | 2.45× | +2.98, 43/48, p 2.3e-9 |
| **Final (938001–938048, run once)** | **87.68** | **89.22** | **91.64** | **88.93** | **88.38** | **89.22** | **89.87** | **2.58×** | **+3.31, 43/48, p 5.5e-12** |

**Final gates, all PASS:**

| Gate | Result |
|---|---|
| L2BEST − FIXED | +1.53, 47/48, p 7.1e-15 |
| META3 − AUTO | +2.42, 48/48, p 3.6e-15 |
| META3 − SHAM_SIGN | +2.71, 48/48 |
| META3 − SHAM_FRAME | +3.26, 48/48 |
| META3 − EVO-R | +2.42, 48/48 |
| META3 − RESET | +1.77, 47/48 |

Output: `results/l4d/FINAL-gate.txt`.

**Claim.** In this world, an inherited, experience-updated L3 frame makes L2's step-size learning pay off **2.58×** as much as the best constant same-channel L2 does. The ratio is measured against the fixed learner, on a fresh bank. It beats plain L2, a sign-ablated sham, a founder-frame control, evolution and no-inheritance.

**Caveats** (each must accompany the claim):
1. **The flat learners still win.** A flat block Kalman (102.73 vs 92.22) and a full raw Kalman (93.36) matched or beat this hierarchy on the earlier review holdout. The hierarchy is shown to help L2, not to be *necessary*.
2. **SHAM_FRAME failed** the pre-declared noninferiority rule: −0.84 against AUTO, lower CI bound −1.15. Beating it supports no mechanism claim. META3 > AUTO carries the result.
3. **EVO-R locked E0,** which is identical to AUTO. That contrast duplicates META3 − AUTO and is not independent evidence.
4. **Mediation:** the inherited frame Q carries reward-direction information, per the audit's point 4.
5. **Exposure:** Gemini's design and its constants were tuned on 3001–3016. The practice seeds were used in other L4 worlds.

## Ladder state (2026-11-29)

| Level | Status |
|---|---|
| L2 | shown |
| L3 | shown in the constructed L3-V world, and in 1 of 2 blind-drawn families (L3-X draw 2) |
| L4 at the L3 standard | **shown** (L4-D2) |
| Strict L4 | not achievable as specified |


## Generality round (2026-11-29): L4 at the L3 standard is shown in 0 of 2 blind families; L3 is shown in 1 of 3

The protocols were frozen before any world existed: L4-X (`scratch/l4x-reg.md`) and L3-X (`scratch/l3x-reg.md`). Every world was written by a third party who never saw the learner.

**L4-X.** The frozen L4-D2 learner and gate were run in two blind linear-feature families.

| Family | Author | Stage A locks | Stage B (48 practice seeds) | Verdict |
|---|---|---|---|---|
| draw 1, `l4x-world-1.mjs` (patch shifts, seasons, succession) | Devin GPT-6.2 Sol | FIXED .03 81.38; L2BEST = AUTO .1 82.40; META3 82.29 | FIXED 83.74, L2BEST 84.66, META3 84.76; ratio 1.12×; d₄ −0.70 (19/48) | **fails at B**; no final; bank 961001–961048 unused |
| draw 2, `l4x-world-2.mjs` (drift, switch, seasonal, rotate, sparse-flip, core-mix) | Claude Opus 5.5 via Claude Code (replaced a Devin Opus author cancelled at the user's request) | FIXED .03 89.95; L2BEST = COVDW .005 93.57; META3 93.41 | FIXED 89.37, L2BEST 93.02, META3 91.87; ratio 0.68×; d₄ −5.96 (13/48) | **fails at B**; no final; bank 963001–963048 unused |

In both blind families, META3 roughly ties or slightly beats plain Autostep: +0.11 flies in draw 1 and +0.30 in draw 2. It does not beat the best same-channel L2 by the 1.5× margin. In draw 2, a matrix-preconditioned L2 (COVDW) outperformed META3 outright. **The L4-D2 pass does not generalize to these blind families.** It holds only in the world it was designed for.

**L3-X draw 3** (`l3x-world-3.mjs`, Devin Astra+Sol: seasonal mixtures and pair turnover):
- **Stage A:** FIXED_U 52.77, EVO-R SV25 56.79.
- **Stage B** (`results/l3x/d3-B-gates.json`): the positive margins pass (META − EVO-R +1.28, − SHAM +3.93, − FIXED +4.23, all p < .01), but d = +2.35 has p .011 and f wins 24/48 against the 33 required.
- **Verdict:** **fails at B**; no final; bank 965001–965048 unused.

## Ladder state (2026-11-29, after the generality round)

| Level | Status |
|---|---|
| L2 | shown |
| L3 | shown in its constructed world (L3-V) and in **1 of 3** blind-drawn families (L3-X draw 2). Two blind families failed at stage B, both with positive margins. |
| L4 at the L3 standard | shown **only in its constructed world** (L4-D2: final 2.58×, with caveats); **0 of 2** blind families |
| Strict L4 | not achievable as specified (inlining argument) |

**Honest reading.** Bounded self-improvement is real but narrow here. L3's inherited search prior transfers to some outside worlds, not most. L4's frame-learning gain is specific to the world it was designed in. A strong flat or matrix L2 matches it elsewhere. Devin calls used this round: 2 (Sol, Astra+Sol). The Devin Opus call was cancelled.


## Planet goal: **all three criteria pass in a registered fresh final**, design C "the written hive" (2026-11-30)

**What was claimed, in plain words.**
- Flies find technique symbols by trial and error and write each one into a persistent comb.
- Newborns must read the comb to reach the frontier, with a limited head and lifespan.
- Flies coin words that compress blocks of comb, and parents teach their vocabulary to their children.
- The comb feeds the hive, so the population grows with what has been built.

**Process.**
- Three Claude Code designers worked from one brief. Design A stopped at the rate limit.
- **Screens:** design C passed its screen on 7301–7316, with a rule added after seeing data (disclosed). Design B passed its screen with heavy caveats.
- **Pre-freeze review** (Astra+Sol, `scratch/review-astra-planet/report.md`):
  - C's original acceleration formula passes a straight line, so it was replaced by OLS slopes;
  - B's reuse count and its "stops" test were flawed, so **B was withdrawn before its final**.
- **Amended gate:** exploration on 7501–7516, where every gate passed. Frozen at `2e5db2c`.
- **Final:** `planet/final.mjs` on bank **981001–981048**, run once (`results/planet/final-c.json`).

| Arm (48 fresh seeds) | Accelerates (slope of last third > slope of first third) | Not plateaued (last-fifth slope ≥ .5 × run mean) | Median capability C(T) | Median slope ratio | Stops compounding (paired vs FULL, and fails on its own) |
|---|---|---|---|---|---|
| **FULL** | **48/48**, p 3.6e-15 | **48/48**, p 3.6e-15 | **329.0** | **2.32** | – |
| NOLEARN | 0/48 | 0/48 | 1.0 | 0.00 | yes, 48/48, p 3.6e-15 |
| NOINHERIT | 0/48 | 0/48 | 96.7 | 0.19 | yes, 48/48, p 3.6e-15 |
| SHUFFLE | 0/48 | 0/48 | 80.5 | 0.11 | yes, 48/48, p 3.6e-15 |
| WIPE | 19/48, p .94 | 48/48 | 0.0 | 0.48 | yes, 48/48, p 3.6e-15 |

**Verdict:** C1 open-ended compounding, **pass**. C2 built world, **pass**. C3 necessity, **pass**. **All three criteria of the planet goal pass in the registered fresh final.**

**Label.** "RSI in a constructed world, of a bounded kind." In the reviewer's narrower terms: *population-amplified comb growth enabled by inherited vocabulary*.

**Caveats, which must travel with the claim:**
1. **The acceleration comes from population growing with the built comb.** With the comb's food set to zero, growth is linear. The search and compression rules are fixed; what compounds is the built world and the inherited language that keeps it readable.
2. **"Open-ended" means no plateau within the registered run** (T = 20000). At 40000 ticks the acceleration fades toward linear. Unbounded growth is not shown.
3. **A rule was added after seeing exploration data:** a fly mid-read may write a missing summary.
4. **Two controls are weak.** NOLEARN cannot read at all, so it is trivial. WIPE is a joint reset of the comb and of some flies' memory. NOINHERIT and SHUFFLE are the informative controls.
5. **Small seed variation:** about 2–3% across worlds.

## Ladder state (2026-11-30)

| Level | Status |
|---|---|
| L2 | shown |
| L3 | shown in its constructed world, and in 1 of 3 blind families |
| L4 at the L3 standard | shown in its constructed world only (0 of 2 blind families) |
| Strict L4 | not achievable as specified |
| **Planet goal** | **all three criteria pass on fresh seeds** (written hive; bounded and constructed, with the caveats above) |

## RSI-2 final verdict (design E2, fresh bank 969001–969048): PASS

Run on 2026-11-30 on this Windows machine with Node v22.19.0, at frozen commit `fcc0cc5`. The run id is `e9e04f42`; results are in `results/rsi2/e2-final.*`. Stage B (968001–968048, run `02d16b25`) had passed every component at 48/48 before the final was opened. The final was run once.

| Component | Result |
|---|---|
| G1: FULL accelerates (s3 > s1) and is not plateaued | 48/48 and 48/48, p 3.6e-15 each |
| M1: FULL's K* slope rises from the middle third to the last | 48/48, p 3.6e-15 |
| M2: A_FULL > A_FEED, paired | **48/48, p 3.6e-15**. FEED's own A > 0 on 28/48 (p .16) |
| M3: FULL's capability acceleration > FEED's, paired | 48/48, p 3.6e-15 |
| G2: each control weaker than FULL on acceleration and fails its own G1 | FROZEN, NOINHERIT, SHUFFLE and WIPE all yes; FULL ahead 48/48 on each |

**Descriptive results** (not gated):
- Median C(T): FULL 5431 (range 4196–7903), FEED 3791, FROZEN 2511, WIPE 2553.
- Median K*(T): FULL 351, FEED 155.
- FULL beat FEED on every seed on C(T), on K*(T) and on the last-third K* slope.
- No world was exhausted.
- Joint capability counts: FULL 48, FEED 48, FROZEN, NOINHERIT and SHUFFLE 26 each, WIPE 29.

**Claim (the narrow label registered in amendment 1).** At a fixed population, FULL's slope of certified-correct usable predictors rose from the middle to the last third of the run. That rise, and the rise in FULL's capability slope, both exceeded those of FEED, a learner trained on a blind-rate external stream. The improvement is feedback through acquired data: solved puzzles are the experiments that find further laws, and laws make further solves likelier.

**What this does not show:**
- The learning algorithm never changes. There is no meta-level and no selection among methods.
- Better learning per example was not tested. FEED also labels different puzzles from FULL.
- The world is bounded (1024 laws), constructed and GF(2)-affine. Planet-goal caveats still apply.
- NOINHERIT and SHUFFLE are degenerate. They produced the same capability numbers as FROZEN, because no law formed within a 500-tick life. SHUFFLE moved refutations and confirmations but no law, and no scrambled law was ever used. WIPE is the informative inheritance control.

**Exposure and process disclosures:**
- Design E was tuned on dev seeds after seeing FULL's curves.
- The K*-slope test was motivated by a post-hoc diagnostic on E's screen.
- The amended code saw exploration seeds 8811–8826 and 8831–8846.
- There were three Astra/Sol reviews: the design review, the compliance check, and a re-check. Amendment 2's two fixes were **not** independently re-reviewed before stage B. The new SHUFFLE fixture was validated by reproducing the re-checker's 27 violations on the reverted code.
- Design D was not registered (NO-GO).
- No execution incidents occurred.

**Status.** RSI-2 is SHOWN in this bounded form: a data flywheel at fixed population, beating a fixed-rate-feed comparator. It is not "the learning algorithm improves itself"; that would be RSI-3.

## RSI-3 pre-freeze review: designs F and G both NO-GO (2026-11-30; no registered bank run)

The Astra/Sol review is in `scratch/review-astra-rsi3/report.md`. Both designs passed their own exploration screens: F on 7801–7816 and G on 7901–7916. Neither separates *a better learning procedure* from *a growing store of useful knowledge*.

- **F, the method foundry.**
  - **DATA-MATCHED got the same number of labels but different examples.** On 8531 only 133 of 144,000 label rows matched.
  - **BEST-FIXED could not accumulate modules.**
  - **A fixed-order accumulator** keeps FULL's libraries, composition rule and budgets, and fixes only the ordering and mentor choice. It improved on 16/16 fresh review worlds (8531–8546). FULL beat it on improvement on 7/16 and on late efficiency on 12/16.
  - **In the same-knowledge shadow test** (8551–8566), FULL's learned ordering beat a fixed ordering on 11/16 worlds, p ≈ .105. That is 11,662 vs 11,582 certified laws, a gain under 1%.
- **G, route instructions.**
  - **A fixed archive interpreter makes identical survey predictions to FULL's** by construction: FULL *is* that interpreter.
  - **WIPE matched DATA-MATCHED** on all 768 world-generation rows.
  - **NOINHERIT was absent.**

**What this teaches.** Neither design's learned procedure does measurable work once knowledge is held fixed. Both screens are re-labeled as "accumulating reusable knowledge under a fixed procedure lowers labels per new law". That is a real effect, but it is an RSI-2-type result, not RSI-3. G is kept as a positive control for how far a fixed learner with accumulating knowledge can go. The next design must beat a **knowledge-matched fixed rule** on a common example tape.

## RSI-3 conclusion: "the learning procedure improves beyond its knowledge" is not separable (2026-11-30; no registered bank run)

Design F2, the context-routed foundry (`planet/design-f2/`), passed its own screen on 8111–8126 at 16/16 in every component. At an equal library it was 8× more efficient than KM-FIXED. The Astra/Sol review (`scratch/review-astra-rsi3/f2-report.md`) then built a fixed, fly-local history reader. On 16 fresh worlds it **matched FULL exactly**:
- all 82,944 live decisions;
- all 16,384 exam queues;
- every acquisition endpoint;

with no extra observations or inherited state. The 8× advantage was over a comparator given the modules but not their context history. **FULL is that fixed rule.**

**Conclusion.** This repeats the L4 inlining argument (`docs/L4_INLINING_ARGUMENT.md`). If a learned procedure's update rule is fixed code, it is a fixed rule over the history it has read, and its "improvement" is accumulated knowledge. Learning the update rule as well only moves the fixed rule one level up. So RSI-3 as a superiority claim over every fixed history-reading rule is **not achievable in any design**. The reviewer: "an unrestricted RSI-3 superiority registration is a no-go regardless of seed". It joins strict L4 as a proven limit, not a failed experiment.

**What F2 does support** (not registered): remembering which circuits worked in which contexts helps flies solve new laws and discover higher-level circuits.

Designs F, G and F2 are kept as exploration evidence. RSI-2 (data flywheel) remains the strongest registered fixed-population result.

## Milestone 6 final verdict (design I2, fresh bank 977701–977748): PASS

Run on 2026-11-30 on this Windows machine with Node v22.19.0, frozen commit `23f0428`, run id `baa0ba86`; results in `results/m6/i2-final.*`. Stage B (977601–977648, run `5a5e20dc`) had passed every gated component at 48/48 before the final was opened. The final was run once.

| Component | Result |
|---|---|
| (a) no fade: s(Q4) > s(Q3) > s(Q2), and s(Q4) > 1.2·s(Q2) | 48/48 and 48/48, p 3.6e-15 |
| late window: last 10k increment > the previous 10k | 48/48 |
| (b) not exhausted, and operational headroom | all 48 seeds (accessible fraction found 0.249–0.250; band coverage 0.160–0.192) |
| (c) FULL's D beats FEED, FROZEN, WIPE, NOINHERIT and VMFEED, paired | 48/48 each |
| (d) FULL A > 0; FULL A beats FEED and VMFEED | 48/48 each |
| (e) FEED, FROZEN, WIPE and NOINHERIT fail (a) on their own | yes (their factor test was 0/48 for every one) |
| integrity: VMFEED grants equal FULL's per plot; budgets exact | yes |

**Descriptive.**
- FULL's solve rate in Q4 was 2.22–2.44× its Q2 rate (median 2.34). The Q4 rate was 2.41–2.74 solves per tick, out of a ceiling of 16.
- **SHUFFLE-type near-match, reported:** SRCONLY passed (a) on 48/48. FULL beat it on D on only 21/48 and on A on 21/48.
- FEED and VMFEED each raised their own knowledge slope (A > 0 on 44/48 and 47/48), but neither passed (a).

**Claim (frozen in the registration).** Through 80,000 ticks, 16 fixed-attempt lineages increased their solve rate and their rate of acquiring certified site predictors. Both rises exceeded those under a blind, independent grant and under an equal-volume, outcome-independent grant. Inherited notebooks determine which sites a lineage can access.

**Not claimed:**
- that correctness-contingent grants are necessary (SRCONLY ties FULL);
- that every external budget fails (a fixed curriculum passes (a));
- that new mathematical forms are discovered;
- that the rise persists beyond T1. The reviewer's 320k probe reached the 16-per-tick ceiling. With fixed effort, "never fades" is impossible in principle.

**Disclosed process.**
- The headroom and late-window gates were motivated by that probe.
- H was NO-GO.
- I was screened on 8311–8326, and I2 explored on 8411–8426.
- There were no execution incidents.

**Status.** Milestone 6, "no fade", is SHOWN in this bounded form: through 4× the standard horizon, in a constructed world.

## Milestone 7, family 2 ("five habitats", blind Claude Opus author): FAILS at stage B (stage B bank 978601–978648)

Stage B ran once (run `a3e5b10b`) with the unchanged I2 learner and gate. Results are in `results/m7/f2-B.*`.

- **(a) fails.** The ordering Q2 < Q3 < Q4 held on 48/48 seeds, but the factor test, s(Q4) > 1.2·s(Q2), held on only 17/48 (p .98); median Q4/Q2 1.16, range 1.06–1.49.
- **(b) fails.** On some worlds FULL fitted more than half of the accessible sites (2 of 48 seeds; maximum fraction 0.648, median 0.278): the small, shallow "meadow" forests and the "repertoire" plots are exhaustible.
- **Passed:** headroom, the late window (48/48), (c) (FULL's D beat every control at 48/48), (d) and (e).

By its frozen protocol, family 2's final (979401–979448) is **not run**. Family 2 is reported as a failure for milestone 7.

**Reading.** In this outsider's worlds the flies still keep getting faster: the rate rose every quarter on every seed, and FULL beat every control. But the speed-up is too small and runs out of forest on some worlds, so the registered claim does not transfer.

## Milestone 7, family 1 ("macro-biome forests", blind Gemini Neon author): FAILS at stage B (stage B bank 977901–977948)

Stage B ran once (run `214aacc4`) with the unchanged I2 learner and gate. Results are in `results/m7/f1-B.*`.

- **(a) fails.** The ordering held on 41/48 seeds (p 3e-7), but the factor test held on only 28/48 (p .16). Median Q4/Q2 was 1.25, range 1.00–2.14.
- **(b) fails.** FULL fitted more than half of the accessible sites on 9 of 48 seeds (median fraction 0.395, maximum 0.791).
- **Passed:** headroom, the late window (41/48), (c) (FULL's D beat every control at 48/48), (d) and (e).
- SRCONLY again tied FULL.

The final (978501–978548) is **not run**.

## Milestone 7 verdict: NOT SHOWN (0 of 2 blind families)

Neither blind family passed stage B, so neither final was run.

**What transferred:**
- In both outsiders' universes, FULL beat every control on paired acceleration (48/48 in each family).
- Its knowledge-acquisition slope rose (48/48 and 45/48).
- Its solve rate mostly kept rising quarter on quarter (48/48 and 41/48).

**What did not:**
- The registered size of the speed-up, 1.2× from Q2 to Q4 (17/48 and 28/48).
- Non-exhaustion: outsiders often drew small, shallow or law-repetitive forests that a lineage nearly uses up within 80,000 ticks.

Milestone 6's "no fade" therefore depends on a world with deep, open-ended structure, which the constructed tube forest has. Of the forests these blind authors drew, some had that structure and many did not. This mirrors L3-X (1 of 3) and L4-X (0 of 2).

Banks 978501–978548 and 979401–979448 were never run.

## Full RSI, home (design R): parts 1 and 2 PASSED (fresh final)

**Result.** Stage B (983001–983048) passed. The fresh final (983101–983148) **passed every component**: (a), (b), headroom, late, (c), (d), (e), integrity, and part 2.

| Measure (final, 48 seeds) | Result |
|---|---|
| FULL's own order / factor / A > 0 | 48 / 48 / 48 |
| FULL beats FEED, FROZEN, WIPE, NOINHERIT, VMFEED on D and on A | 48/48 each |
| Controls passing (a) on their own | none (at most 9/48 seeds on order, 0/48 on factor) |
| Part 2: FULL beats SRCONLY on D / A | 48 / 48 |
| Part 2: FULL beats ALLGRANT on D / A | 44 / 48 |
| Part 2: FULL beats CLOCK on D / A | 48 / 48 |
| Part 2: FULL beats VMFEED on D / A | 48 / 48 |
| Reported only: FULL beats CLOCK3 (back-loaded fixed curriculum) on D / A | 5 / 48 |

**Caveats, part of the claim.**
- **Matched schedules can out-grow FULL.** A fixed external curriculum that is back-loaded (CLOCK3) out-grows FULL on D, and the constant-rate CLOCK solves more in total. FULL's growth beats a constant-rate oracle with the same budget, not every fixed schedule.
- **Fixed update rules (inlining).** FULL's update rules are fixed code.
- **Home was tuned.** It was tuned after a pilot loss and works in a narrow range of drift regimes.
- **Bounded world.** There are 289 affine maps, an 80k horizon, and a ceiling of 16 solves per tick.

**What is still open.** Part 3, the blind worlds, is still to run. Full RSI is not yet shown.

## Full RSI, blind worlds (part 3): blind families 3 and 5 FAIL stage B. Full RSI is NOT SHOWN.

- **Family 5** (bellstone shafts, blind GPT-6.2 Astra via Devin), stage B 983401–983448: **FAIL.**
  - FULL's own factor test held on 0/48 seeds and its order test on 10/48.
  - (b) failed: some seeds were exhausted.
  - Late window and (d) failed.
  - Part 2 failed: FULL beat SRCONLY and ALLGRANT on D on only 4/48 and 6/48 seeds, and CLOCK on D on 0/48.
- **Family 3** (stratified reef and kelp-vein forests, blind Gemini 4 Neon), stage B 983201–983248: **FAIL.**
  - FULL's own order test held on 48/48 seeds, but the factor test on 0/48.
  - (b) and (d) failed.
  - In part 2, FULL beat CLOCK on D on only 1/48 seeds, though it beat SRCONLY and ALLGRANT on D 48/48.
- **Neither family's final was run.** The banks 983501–983548 and 983701–983748 are unused.
- **Family 4** (clade-season forests, blind Claude Opus): stage B is still running and will be reported. Part 3 needs at least 2 of 3 families to pass, so it can no longer pass.
- **Incident.** The first draw-5 author, GPT-6.2 Astra via Pi, failed on an expired OAuth token before writing anything. The same model was re-drawn through Devin.

**Verdict.**
- **Operational full RSI is NOT SHOWN.** Parts 1 and 2 passed at home (fresh final), and part 3 fails.
- **What part 3 found.** R's no-fade-plus-learning advantage depends on its home world's drift regime. In both failed blind worlds, FULL's solve rate grew too little: it never reached the required 1.2× speed-up between quarters, and it did not out-grow a constant-rate handout schedule.
- **Count so far.** The blind count is 0 of 2 decided, with 1 still running; across milestones 6–7 it is 0 of 4 decided.

### Incident: round 1, family 4, stage B aborted (no result)

Family 4's stage B (983901–983948) started at 2026-11-30T18:17Z. A tool time limit and a server restart killed its process after 16 of 48 seeds had printed "done". The result file is empty, with no metrics, no verdict and no completion record, so no outcome was seen. The start record stays in place, and the runner refuses to start the stage again.

**Decision.** It is not rerun.
- Round 1's verdict (**not shown**) was already fixed by families 3 and 5.
- Rerunning past the guard would need an amendment for a result that cannot change anything.

Family 4 is reported as **undecided (aborted)**. Round 1's blind count is 0 passes of 2 decided, with 1 aborted.

**Lesson for round 2.** Any stage expected to run longer than about 20 minutes is launched as a detached process that tool time limits cannot stop.

### Full RSI round 2: design R2 explored and NOT frozen

R2 lets each plot learn, from its own history, whether a site's slope tends to survive drift, and then repairs a fit from one label. The same machinery is given to every learning arm. Exploration only, on dev seeds 1–5 and 9301–9364; no registered bank was touched.

**Result.** The full gate passed in 3 of 8 exploration forests: R2 home, estuary and scree. That is 0 of the 3 exposed former blind families. Uniform drift and pilot home failed too. The report is `planet/design-r2/report.md`.

**Diagnosis.**
- Faster repair does not speed up the acquisition of *new* interior sites. A new site still needs two labels, and labels arrive only when the wind matches its frequency.
- Family 4 fails (b), the exhaustion bound: the median share of reachable sites that had ever been fitted was 0.68, above the 0.5 limit.

**Decision.**
- R2 is not frozen, and no blind draw is made for it.
- **One further design iteration (R3) is allowed, with a stopping rule fixed now.** R3 may be frozen only if one fixed design passes the full gate on exploration seeds in at least 6 of the 9 screened forests, including at least 2 of the 3 exposed former blind families. Otherwise round 2 ends without a freeze, is reported as **not shown (no design reached the generality screen)**, and is returned to the user.
- The bar, the gate and the banks are unchanged.

## Full RSI round 2: design R3 fails the stopping rule. Round 2 is NOT SHOWN, and full RSI is not shown.

R3 adds directed discovery: the lineage chooses which child to read and reserves a paid return reading, and every learning arm gets identical machinery. Exploration only, on 9401–9416; no registered bank was touched.

**Result.**
- The full gate passed in **0 of 9 forests**, including 0 of the 3 exposed families. The stopping rule required 6 of 9, with 2 of those 3.
- Part 2 passed in 8 of 9 forests, and part 1 failed in all 9.
- The failures were mostly structural, not lost growth:
  - **Band headroom** failed in the non-exposed forests: FULL occupied at least half of all plot-frequency slots.
  - **Exhaustion (b)** failed in families 3 and 4: the median share of reachable sites that had ever been fitted was 0.855 and 0.618.
  - **Family 5** also failed on growth.
- Linear CLOCK still solved more in total on all 144 forest-seeds.

**Verdict.**
- Per the stopping rule fixed in advance, **round 2 ends NOT SHOWN (no design reached the generality screen)**.
- No round-2 bank was used, and banks 984201–986848 are unused.
- Across both rounds, **operational full RSI is not shown**.

**What the rounds found.**
- **Round 1 (R).** The design compounded only in its home drift regime.
- **Round 2, R2.** Faster repair did not speed up discovery.
- **Round 2, R3.** Once discovery was fast enough to keep accelerating in blind worlds, the lineage saturated the finite frequency bands or the reachable forest within 80k ticks, which breaks the bar's no-exhaustion and headroom conditions.

In these ecologies, accelerating improvement and open-ended headroom over 80k ticks were not achieved together by any design tried. No further round is started without an explicit request.
