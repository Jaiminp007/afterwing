# L3-V status (working file for the autonomous loop)

Goal: bounded compounding (L3), then L4 (improver-of-improver compounding), under the ladder's rules. The 1.5× bar stays fixed. Each plan is registered before any measurement, SHAM and EVO-R controls are kept, each final runs once on a fresh bank, and every result is logged.

## State (2026-11-26)

- [x] Branch `l3-continue` created from origin/main `277a717`.
- [x] Astra/Sol advice received. Top pick **L3-V-A: learned edit-family prior** (45–60%). Backups: B, founder-pruning threshold (15–25%); C, inheritable proposal program (10–20%).
  - Exploratory headroom (seeds 701–716; standalone foraging assay `scratch/advice-astra/headroom.mjs`, not the microverse ecology): family-only oracle d = +7.99, 16/16, min +4.20; hindsight bound d ≤ +24.17. No META run yet.
  - Caveat: a fly needs only about one useful edit to identify its home family, so META may reduce to "last successful family first". Register that as an explicit comparator.
- [x] Gemini 4 Neon advice. Design 1, learned bit-affinity proposal grammar, 65–75%. Its exploratory runs on 601–616 with inherited alpha: 2.06×, d +4.78, 14/16.
- [x] Advice merged. Chosen design: Gemini's Design 1, which converges with Astra's A, plus Astra's REUSE challenge and a fair EVO-R grid. Gemini's original EVO-R scored below FIXED.
- [x] Implementation: `microverse/l3v.mjs`, `l3v-run.mjs`, `l3v-fixtures.mjs`. All 19 fixtures pass, and the module reproduces Gemini's prototype exactly on 601–602.
- [x] Bank 918001–918048 audited clean (`scripts/bank-audit.mjs`).
- [x] Registration committed at `675fc81`, with all six of the Astra/Sol review's required changes applied.
- [x] Stage A (919001–919016) locked FIXED = FIXED_DECK (56.38) and EVO-R = J50 (57.50); committed at `367b1fb`.
- [x] Stage B (48 practice seeds): **all gates pass**, committed at `bb376b5`.
  - Ratio 2.11×; d +5.26, 44/48, p 3.6e-12.
  - L2 margins: +8.8 over EVO-R, +10.0 over SHAM, +9.6 over FIXED, each 48/48.
  - META − META_RESET +7.0 (48/48); META − REUSE +5.6 (47/48).
  - The first batch was killed by the 30-minute tool limit before it wrote any output. It was restarted unchanged.
- [x] **Final 918001–918048, run once: ALL GATES PASS. Ratio 2.01×, d +4.28 (46/48, p 3.7e-12). L3 SHOWN in the L3-V world.**
- [x] Logged in FLY_RSI_LOG.md.
- [ ] **NEXT: L4**, compounding of the improver-of-the-improver: design with the Devin advisors, register, run the same way. Handoff to DESKTOP-ESS5J5U.

## L4 (on DESKTOP-ESS5J5U, Windows, Node v22.19.0, 10 cores)

Gate (fixed, by analogy with L3's d): d₄ = 2(META3 − FIXED) − 3(META − FIXED) > 0, i.e. META3's L2 gain ≥ 1.5× META's, plus SHAM, EVO-R and factorial controls at p < .01, then one fresh final.

- [x] Machine check (2026-11-26): HEAD = `fcc1290`; `l3v-fixtures.mjs` 33/33 PASS at l3v.mjs sha256 1fbb5b2eb105. Committed stage-A row 919001 FIXED_DECK reproduced bit-for-bit (popSum 5566), a determinism check only, informing no choice. Note: the SV25 founder fixture prints 57 distinct genotypes here, where GOALS says 56 (the check only needs > 30; the reproduced row says the RNG streams agree, so 56 is likely a doc slip).
- [x] Advisors available here: Devin `gemini-4-neon-high` and `fusion-gpt-6-2-astra-high-sidekick-gpt-5-6-sol-high`.
- [ ] (1) L4 design advice from both advisors (exploration seeds: Gemini 2001–2016, Astra 2101–2116).
  - [x] Astra/Sol (864 cells, 2101–2116 only; `scratch/advice-astra-l4/`): **no prototype passes against a tuned constant L2.** Best: *credit map* (hidden bit-partner matching that drifts; META3 scores 5 candidate L2 credit rules on paired tastes). META3 69.97 vs best constant META 68.25 vs FIXED 61.68 → d₄ −3.12, 4/16 (ratio 1.26×); vs *frozen* L3-V META it is +6.45, 16/16. The comparator choice reverses the verdict, so **lock the best constant L2 in stage A** (frozen META descriptive only). The oracle-map version reaches d₄ +3.84 (12/16), so headroom exists. Forgetting-rate and cue-routing designs fail even with oracles (<1%). Fairness requirements: donor-replay SHAM3, EVO-R3 with standing variation that includes the best constant, factorial 2(P11−P01)−3(P10−P00). Disclosure: the advisor added recency and retuned challengers after inspecting early rows (exploration only).
  - [x] Gemini Neon (2001–2016 only; `scratch/advice-gemini-l4/`): top pick **META3_UPD, a learned L2 credit kernel in a modular-partition world.** Per seed, the 12 bits split into 3 hidden 4-bit modules; S switches module every 1,500 ticks, and the pair inside S every 250. L3 keeps an inherited 12×12 co-validation matrix G, learned from L2's own validated masks. G rewrites L2's update: it spreads boosts to module partners, suppresses non-partners, and raises alpha decay as G matures. L1 still reads only alpha. On 2001–2016, vs the best constant L2 from its in-sample grid (M_D060: decay .06, boost 20, cap 60): META3 64.11, M_D060 59.38, FIXED 55.98 → d₄ +3.02, 12/16, p 9.8e-4, ratio 2.39×. Beats SHAM3 by +6.73 and the EVO-R3 variants by +4.72 / +6.77, each 16/16. Without G inheritance, M3_UPD_RESET is 59.77, so the gain needs inheritance. Oracle G: 66.09. **Exposure:** Gemini tuned META3's constants (gDecay .0002, hiDecay .18, suppression .65, thresholds .25/.5) on these seeds; the forgetting/plasticity and alternating-regime designs failed there (≤1.46× and ≤1.23× even with an oracle).
- [x] Merge: both advisors converge on *learning L2's credit-assignment map*. Astra's drifting map fails against tuned constant L2; Gemini's fixed-per-seed hidden partition clears it in exploration. **Chosen: L4-A = Gemini's META3_UPD**, plus Astra's controls: a stage-A-locked constant-L2 grid as META, with frozen L3-V META descriptive; a donor-replay SHAM3; EVO-R3 with standing variation and an E0 that equals locked META; factorial f₄ = 2(P11−P01)−3(P10−P00).
- [x] (1) Advice done.
- [x] (2) L4-A draft registration (`c02d596`): `microverse/l4.mjs` reproduces Gemini's prototype exactly on 2001 (7 arms); runner, scorer and 37 fixtures all pass (l4.mjs sha 92a1fe418d00, seed 2901). Banks audited clean: final 936001–936048, stage A 937001–937016.
- [x] (3) Astra/Sol pre-freeze review: **7 required changes**. (1) Gate the same-information challenger PAIRX and narrow the claim. (2) Use a matched factorial with META:D060B20 as P10, and gate META3 − META3_RESET. (3) Hard-enforce bank, arm set and content hashes in the runner and scorer; lock from the raw A artifact; nonzero exit on a miss. (4) Use a deterministic label-neutral SHAM, averaging the 10 post-clip outcomes. (5) Let EVO-R3 run on the locked L2 background, plus SV0. (6) Correct the exposure and inference language. (7) Fix the oracle telemetry. Forecast with the changes: 20% for B, 10% for B and C.
- [x] Exploration on fresh seeds 2301–2316: META3 − PAIRX −1.84 (4/16); META3F − PAIRX +2.74 (13/16), but d₄ with PAIRX as the L2 base is −2.10 (1.28×). **L4-A WITHDRAWN before freeze**; never measured on a registered seed; banks released.
- [ ] **L4-B:** new design advice from both advisors (Gemini 2401–2416, Astra 2501–2516). Constraints: the "L2 without L3" class must include same-information learners (PAIRX), and L3 should learn from L2's outcomes. Carry over all 7 of the review's required changes.
  - [x] Astra/Sol L4-B (2501–2516 only; tuned locks on 2501–2508, held out 2509–2516; `scratch/advice-astra-l4b/`). **Frame-translation design fails.** META3 learns which of 11 credit translations is right (73.5% of its write mass on the true one), but DIRECT, which reads the same scores and tickets directly in proposals, wins: held-out DIRECT 59.48, META3 57.17, FIXED 54.42 → d₄ −4.83, 1/8 (ratio 0.545×). Against PAIRX alone, the pooled sign would flip to +1.70 (13/16), so the comparator decides the verdict again. Even the oracle translation reaches only d₄ +1.70 (6/8). Pass estimate <1%. Backup: a randomized L2 write, an intervention test of whether the write caused better yields; 5–10%, unmeasured. **Claim boundary:** one fixed transition on the joint (L2, L3) state always reproduces META3. The defensible claim is only that using L2's measured performance to rewrite a specified L2 update beats named, equally informed alternatives under the same budget.
  - [x] Gemini L4-B (2401–2416, tuned in-sample; `scratch/advice-gemini-l4b/`). **Meta-credit over the 11 perfect matchings of K₁₂.** The hidden matching changes every 4,800 ticks. META3 scores the 11 candidate L2 credit rules by whether each newly validated mask was predicted from the previous one, then rewrites alpha with the best rule. Result vs the best of 11 tuned single-level L2s (scalar, PAIRX, transition memory TX): d₄ +1.44, 1.93×, 12/16, p .0125.
  - [x] **Claude DIRECT check (fresh 2601–2616; `scratch/explore-claude-l4b/`).** META3 62.60, FIXED 56.30. Against Gemini's L2s it passes again (vs TX_S015_H05: d₄ +2.47, 2.47×, 14/16). But **DIRECT_P40**, which has the same u scores and menu, keeps the alpha rule scalar and boosts the three predicted pairs of the last validated mask directly in proposals, reaches **61.89 → d₄ −2.09, 1.13×, 5/16.** The bit-level DIRECT_G variants reach 59.6–59.8 (META3 ≈1.8× over them). u is learned from L1's validation sequence (the hit test needs only lastVal and m), not from what L2 did. So an equally informed single-level reader nearly matches META3. **Gemini's L4-B fails the same-information test; not registered.**
- **Pattern after three designs (L4-A, Astra's L4-B, Gemini's L4-B):** each time, the L3 gain is matched by a single-level learner that reads the same learned statistic directly. The only design whose L3 signal is L2's own *causal* outcome is Astra's randomized-write intervention (5–10%, unmeasured). That is next: L4-C exploration.
  - [x] Astra/Sol L4-C (tuning 2701–2716 only; held-out 2717–2732 **untouched**; `scratch/advice-astra-l4c/`). **Stopped at the oracle screen.** Even the season oracle (57.09) loses to the best challenger, DIRECT 57.57 (FIXED 54.74) → oracle d₄ −1.89, 0.83×, 3/16. The reuse-vs-exclusion season did not reliably reverse which write paid off, and only 163 of 2,984 probe windows yielded a newly validated mask. Pass estimate <1%. **Disclosed incident:** an earlier 448-cell attempt on the same seeds was invalid (a yield array overwrote a movement coordinate); its rows are kept separately.
  - [x] Gemini L4-C (2801–2816 tune; 2817–2832 held out, run once; `scratch/advice-gemini-l4c/`). It screened 7 write-rule worlds; no oracle reaches 1.5× against DIRECT/PAIRX/scalar (best 1.21×). Held-out causal prototype: META3 vs L2best (PAIRX) d₄ −1.78, 0.54×, 5/16. <1%.
- [x] **Loop stopped (2026-11-27): L4 NOT SHOWN.** Five designs, none registered; every one is matched by an equally informed single-level learner. Logged in FLY_RSI_LOG.md. Next requires an **architecture change** (L2 controls internal state that L1 cannot bypass), or a declared, interface-constrained claim. This is the user's decision.
- [ ] (4) Fixtures; commit registration before any registered measurement.
- [ ] (5) Stage A lock; stage B (48 practice seeds).
- [ ] (6) Final, once, only if B passes.
- [ ] (7) Log result.

## Seeds used for exploration (not finals)

- 601–616 (Gemini advice)
- 701–716 (Astra advice)
- 801–808 (Astra review checks)
- 901 (fixtures)
- Spent or reserved for L3-V: 919001–919016 (stage A), 918001–918048 (final, spent)
- L4 exploration: 2001–2016 (Gemini), 2101–2116 (Astra), 2201–2232 (Astra review), 2301–2316 (Claude, PAIRX check), 2901 (L4 fixtures); 2401–2416 (Gemini, L4-B), 2501–2516 (Astra, L4-B). L4-A banks 936001–936048 and 937001–937016 were never run (L4-A withdrawn); free for L4-B.

## L4 handoff notes (for the next loop, on DESKTOP-ESS5J5U)

- **Goal.** L4 = compounding of the improver of the improver. A level-3 controller improves L2 (the alpha learner) from the fly's own experience, e.g. it adapts alphaBoost, alphaDecay or valThresh to how often L2's predictions pay off. Gate, by analogy: L2's gain with L3 must be ≥ 1.5× L2's gain without it, i.e. (META3 − FIXED) ≥ 1.5 (META − FIXED), plus SHAM, EVO-R and factorial controls at p < .01, then one fresh final.
- **Base world.** Start from the L3-V world, `microverse/l3v.mjs`. Make L2 the bottleneck by adding a regime where the best L2 settings change (e.g. the S redraw period alternates between fast and slow), so that a fixed L2 is sub-optimal.
- **Process.** Get advice from both Devin advisors (delegate_task provider `acpRegistry_devin`, models `gemini-4-neon-high` and `fusion-gpt-6-2-astra-high-sidekick-gpt-5-6-sol-high`). Run exploration on new seeds only; then registration, adversarial review, fixtures, a stage A lock, stage B on 48 practice seeds, and one final.
- **Seeds and banks.** Use new 6-digit banks, audited with `scripts/bank-audit.mjs`. Do not reuse anything listed above. Practice seeds 101–116 and 301–332 are fine to reuse in a new world, but disclose that.
- **Running long jobs.** Run them detached (nohup) with a waiter. Tool calls time out at 30 minutes, and server restarts kill attached jobs.
- **GitHub.** Push as `jaiminp007` to the branch `l3-continue` (not `main`).

## L4, phase 2: architecture change (authorized by the user 2026-11-27: "change it up ... don't stop until RSI is completed")

The bar and integrity rules are unchanged. The new constraint follows from phase 1: **L2's output channel must not be a proposal prior that an equally informed single-level learner can read directly.** Candidates: L2 sets L1's internal learning dynamics (per-feature step sizes, IDBD-style), or L2 controls a representation or multi-step internal search that L1 cannot bypass. The "L2 without L3" class must still include the strongest single-level learners using the same statistics through the same output channel.

- [ ] (1) Architecture-change design advice (Gemini 3001–3032, Astra 3101–3132; first half tune, second half held out).
  - [x] Astra/Sol L4-D, step-size hierarchy (tuning 3101–3116 only; held-out 3117–3132 **untouched**; `scratch/advice-astra-l4d/`). **The oracle gate fails.** ORACLE3, which controls only L2's meta-rate, reaches 74.81. BAYES-DIRECT, a single-level learner using the public world model and observed tastes, reaches **81.85**; IDBD reaches 73.15 and FIXED 72.71 → oracle d₄ −11.62, 0.23×, 0/16. Against IDBD alone the oracle would look like 4.82×, so the comparator reverses the verdict again. Pass estimate <1%. **Lesson:** a Bayes-optimal single-level learner given the world model dominates any fixed hierarchy. A hierarchy can only be expected to win under a **declared equal resource budget** (state and compute per fly) or when the world model is not available to any fixed learner.
  - [ ] Gemini L4-D: pending.
  - [x] Astra/Sol L4-E, equal budget (16 controller bits and a fixed per-bite operation budget for every arm; tuning 3201–3216 only; held-out **untouched**; `scratch/advice-astra-l4e/`). **The oracle gate fails.** ORACLE3 86.04, while the 12-taste Bayesian reader within the same budget reaches 82.68, FIXED 70.77 → oracle d₄ −2.60, 1.28×, 0/16. Matched META3 is byte-identical to a hard DIRECT learner: 0.35×. **Structural finding:** under an equal budget, the hierarchy is itself a program inside the flat class, so "beat every same-budget single-level learner" cannot hold for META3 by construction. Disclosed: the selected FIXED rule equals NOREV, so this design could never pass the L1 gate anyway.

- [x] Fable 5.2 (Devin) judgment: **L4 NOT SHOWN** under the strict standard. Do not relabel Gemini's design as L4: the information is worth ~2.47×, the extra level 1.13×. Add the L3-V caveat (hierarchy necessity untestable at depth 2). Logged.
- [x] **FINAL L4 attempt (L4-F, lineage-tempo mediation world), hard stop: FAILED at step 0** (tuning 3301–3316; held-out untouched; `scratch/advice-astra-l4f/`). The tempo oracle reaches 68.13 against finite-history Bayes 77.63, constant L2 67.83 and FIXED 63.70 → oracle d₄ −16.46, 0.32×, 0/16, p 1. Against the constant alone, knowing the tempo adds only 0.30 flies (1.07×). No META3 run.
  - Original item: Step 0 is an oracle screen: the per-deme oracle must reach ≥ 1.5× over the best of the declared class (constant grid; EVO-R3 with standing variation and deme selection; surprise-reset, IDBD and finite-history Bayes L2s; donor-deme SHAM3; RESET). If it fails, L4 closes as NOT SHOWN. Seeds: tune 3301–3316, held-out 3317–3332.
- [x] **Gemini L4-D: orthogonal-frame step-size hierarchy. PASSES its own held-out screen** (tuning 3001–3016, held-out 3017–3032 run once; `scratch/advice-gemini-l4d/`). Hard stop **not** triggered.
  - **World:** D = 16 odor bits in two 8-bit blocks, each with a hidden orthogonal basis. Valence = one slow mode plus one fast-switching mode, with sensory noise σ 1.
  - **Levels:** L1 is LMS taste weights. L2 is per-coordinate step sizes (Autostep). L3 is an inherited orthogonal frame Q in which L2 adapts. Q is rotated by kurtosis steps on L2's weight innovations, gated by L2's step-size spread. w = Qᵀu is preserved exactly, so **L3 has zero direct effect on L1**: META3OFF = FIXED bit for bit.
  - **Held-out:** FIXED 88.15; L2best = DIRECT (DIR_Q_DIAG, which gets the oracle frame) 89.54; best of IDBD/AUTO/RMS/COV 89.47; META3 91.88; SHAM3 87.87; EVO-R3 89.44; RESET 90.27; ORACLE3 96.07. **d₄ +1.64 [1.08, 2.23], 2.68×, 13/16, p 1.2e-4.** META3 beats L2best, SHAM3, EVO-R3 and RESET by +2.3/+4.0/+2.4/+1.6, each 16/16.
  - **Exposure:** all constants tuned on 3001–3016 (exp1–exp20 on 3001–3008).
- [x] **Adversarial attack (Astra/Sol, tuning 3401–3416, held-out 3417–3432 run once; `scratch/review-astra-l4d/`): L4-D BROKEN; not registered.**
  - **Challenger:** a flat block Kalman with no inheritance and 161 doubles of state (META3's frame alone is 256) reaches **102.73** on held-out. META3 92.22, ORACLE3 96.55, FIXED 88.28 → **d₄ −17.72, 0.27×, 0/16, p 1.** Even a full raw-space Kalman that does not know the two-block model gives d₄ −3.67 (0/16), and ungated ICA + Autostep with frame inheritance reaches 94.01 (d₄ −4.65).
  - **Audit:**
    - DIR_Q_DIAG was a weak reader of the oracle frame.
    - Q carries reward directions, so the mediation criterion fails.
    - META3OFF equals FIXED in population, but not bit for bit in skill.
    - SHAM3 was punitive: −1.93 vs plain AUTO on 16/16 seeds.
  - **What stands:** the inherited representation-learning gain over FIXED (+3.94) replicates. It stands only as a narrower result, not as L4.
- [x] **HARD STOP (Fable ruling): the L4 line closes as NOT SHOWN.** The loop is stopped. Banks 936001–936048 and 937001–937016 and the practice seeds remain unused for L4.
  - Original item: Astra/Sol builds the strongest flat challengers (online ICA/PCA plus Autostep as one learner, full-matrix preconditioners, Bayes) on fresh seeds 3401–3432, plus a code audit. Then register as L4-D with banks 936/937, run stage A and B, and one final.

## L4, phase 3 (reopened by the user 2026-11-27, `/goal`): L4-H blind-world depth test

- [x] Fable ruling on L4-G (`scratch/judge-fable-l4g/ruling.md`): **definition 1 and world 2 rejected.** An inherited task-family prior is an L3-type claim. My abstract screen (`scratch/explore-claude-l4g/`, seeds 5001–5006) agrees: a Kalman given the inherited prior (0.445; oracle 0.490) beats frame-based META3 (0.370; oracle 0.410). Fable accepts one form: blind worlds with a declared depth-limited Class F library (about 5%). Neon's L4-G task was cancelled because its brief used the rejected class.
- [x] L4-H harness, library, runner, scorer and fixtures (83 checks) written. The blind adversary (Astra+Sol, `scratch/adversary-astra-l4h/`) added 21 Class F configs and 7 required fixes, all applied. Registered in FLY_RSI_GOALS.md. **Frozen and committed before any world family exists.**
- [x] Blind world family written by a third party (Devin GPT-6.2 Sol, which read no arm code), committed (`microverse/l4h-worlds.mjs`) before any run. Types: ripening (drifting additive cues; fast/slow spans alternate), succession (abrupt switches; short/long stands; pair products), seasons (two recurring profiles; marker-bit reversals).
- [x] Stage A (tuning 939001–939016; `results/l4h/lock*.json`). A1: FIXED = KALRW q .001 R 2 (79.65); best depth 2 = REPEATQR carryR .05 (78.92). **Every adaptive depth-2 learner is at or below the fixed Kalman.** A2: the static sweep's best is offset −3 (79.58). A3: META3_g0 79.40; EVOR_g9 79.64. Disclosed: a first A1 launch was aborted after about 45 unseen rows (a pipe risk) and restarted from scratch.
- [x] **Stage B (practice seeds 101–116 and 301–332): L4-H FAILS; no final.** FIXED 80.80, L2BEST 80.80, META3 80.83. L2 gain 0.00, so the ratio is undefined. d₄ +0.06 flies, CI [−0.29, 0.41], 25/48, p .37. META3 − L2BEST +0.03 (p .32). META3 − SHAM_NOWRITE +0.17 (p .025). META3 − SHAM_RANDSIGN +0.08 (p .17). META3 − EVOR +0.14 (p .073). Full output: `results/l4h/B-gate.txt`. Final bank 938001–938048 unused.
- **Lesson.** In the blind family, food rules change slowly enough relative to the bite rate that a well-tuned fixed-gain Kalman is already near the ceiling. Nothing about learning dynamics needed adapting, so neither L2 nor L3 had headroom. A blind world cannot guarantee that L2 matters, and L4 requires it.

### L4-I (blind worlds + L2 admissibility; Fable ruling `scratch/judge-fable-l4i/ruling.md`, ~3%)
- [x] Registered and frozen before the first draw: `l4i-arms.mjs` (±6 sweep, clamp = sweep, META3P paired-shadow candidate), `l4i-score.mjs` (admit/futility, L2-gain test), 86 fixtures.
- [x] **Draw 1 (Devin Claude Opus 5.5, `l4i-world-1.mjs`, regime-switching worlds; tuning 940001–940016): INADMISSIBLE.** FIXED = KALRW q .001 R .5 (78.34). L2A = REPEATQR carryR .05 (78.99). L2BEST = static offset −1 (79.31). L2BEST − FIXED 0.97 flies, p .011 (needs ≥ 1 and p < .01). Interior optimum; per-seed static room 0.78. No L3 arm was run. Logged; next draw.
- [x] **Draw 2 (Devin Gemini 4 Neon, `l4i-world-2.mjs`, six volatility-regime types; tuning 941001–941016): INADMISSIBLE.** FIXED = KALRW q .001 R .5 (92.56). L2A = SHAREKF (92.61). L2BEST = static offset −2 (92.75). L2BEST − FIXED 0.20 flies, p .16. No L3 arm was run.
- [x] **Draw 3 (Devin GPT-6 Sol, `l4i-world-3.mjs`, paced seasons/succession/blooms; tuning 942001–942016): INADMISSIBLE.** FIXED = KALRW q .001 R .5 (90.10). L2A = SHAREKF (90.40). L2BEST = static offset −1 (90.47). L2BEST − FIXED 0.36 flies, p .0093 (the gain is under 1).
- [x] **L4-I ends NOT SHOWN, by its registered rule: 3 of 3 blind draws inadmissible.** No META3 arm was run on any family. Final bank 938001–938048 unused.
- [x] Fable checkpoint 3 (`scratch/judge-fable-checkpoint3/ruling.md`): **recommends stopping; L4 NOT SHOWN.** The one exception it allowed was an oracle ceiling screen. **The screen does not close the class** (`scratch/ceiling-l4/`, exposed tuning seeds only). Every fly given the current best linear weights reaches 92.84 / 98.12 / 115.38 / 111.95 flies, against FIXED 79.65 / 78.34 / 92.56 / 90.10: +13 to +23 flies, where the closure threshold was <5. Headroom exists, but rate-adaptive L2 captures none of it; the gap is in tracking the current rule. Next: scope Fable's least-bad route, memory of recurring rules (about 1%).
- [x] Memory-route scoping (Astra+Sol, `scratch/scope-astra-memory/report.md`, exposed tuning seeds only, 1,092 runs). **Stop.**
  - LAST, a flat learner inheriting only the parent's latest weights, adds +2.63 / +2.79 / +3.77 / +3.26 flies over FIXED, winning 16/16 in every family. The best fixed-gate FIFO adds at most +0.03 on top.
  - With LAST as L2, L3 would need +1.33 to +1.88 flies. Per-world hindsight-best gates leave only 0.25 to 0.64.
  - Even true-fit retrieval misses the gate on tuning seeds (p .24, .27). Estimate: about 0.5%.
- [x] **L4 line closed NOT SHOWN (2026-11-27), on the checkpoint-3 ruling plus measurement.** 13 designs total; 2 registered (L4-H, L4-I), neither reached a final. Banks 938001–938048 (final) and 936xxx/937xxx unused. The bar never moved.
- [ ] **L4-J (the user chose "keep trying long shots" over closing, 2026-11-27).** Parallel design round (`scratch/l4j-design-brief.md`) by Neon, Astra+Sol and Opus. Each runs an objective screen built from all past failure modes: (a) L2 headroom over FIXED and LAST; (b) per-regime L3 room ≥ 0.5 × the L2 gain; (c) ORACLE3 d₄ > 0 on held-out seeds against the strongest Class F learner. Exploration seeds 951001–951032, 952001–952032 and 953001–953032 (audited clean). A design is registered only if it passes (c).
  - **Astra+Sol:** L2 +8.62 (16/16). L3 room 1.77 against 4.48 needed. Oracle d₄ −11.57 (0/16) against a product-state flat filter. Stopped.
  - **Opus (ORBIT):** L2 +2.91 (p .017). Room 1.46 against 1.45 needed. Screen (c) fails on tuning: the flat fixed-share mix 91.25 beats the best ORACLE3, 89.23. Stopped. The designer hit the Devin quota; the orchestrator scored its finished batches.
  - **Neon:** incomplete because of the Devin quota.
  - **Round result: no design passed screen (c).** In every case where L2 had headroom, a flat learner (a fixed-share mixture over L2 settings, or a product-state filter) matched or beat an *oracle* L3. That is the joint-state argument made concrete: choosing among L2 settings by realized performance is reproduced by mixing their outputs, within the same compute.
- [x] **Paused 2026-11-27; resumed 2026-11-29** (quota back; the user said "devin is back u can use it and continue"). Was: The user chose to wait rather than use stand-in models. Resume with the named advisors (Neon, Astra+Sol, Sol, Fable) once the quota resets or is topped up. The structural reading from L4-J stands: any next design must beat a flat fixed-share mixture over L2 settings *with an oracle L3*.
- [ ] **L4-K** (brief `scratch/l4k-design-brief.md`, which adds lesson 5, mixture equivalence). Designers: Astra+Sol (seeds 954001–954032, audited clean) and Neon (resuming its L4-J work on 951001–951032; possible tuning exposure disclosed). Required escape condition: an L2 setting space too large to mix within 3× compute, non-factorizing, and searchable by L3.
  - **Astra+Sol L4-K** (`scratch/design-astra-l4k/report.md`, seeds 954001–954032). The L2 setting space has 2.7M coupled settings that do not factorize.
    - **The oracle L3 passes for the first time:** d₄ +9.31, 16/16, against the strongest Class F learner.
    - **The learned META3 fails:** d₄ −3.28, 0/16; it is 1.12 flies below the best flat learner.
    - **A flat raw-likelihood fit reproduces META3 exactly:** identical trajectories on all 16 worlds. Astra proved the L2-performance gradient equals the raw-data gradient.
    - **(a) also fails:** the wrapped L2 is 1.62 below a contextual FIXED learner.
  - **Neon L4-K:** cancelled to save Devin credit (the user asked to limit usage).
  - **Principle (L4-K).** L2's realized performance is a function of the observations, so any signal L3 learns from can be computed directly by a flat learner within the same budget. Against a functionally defined "strongest same-information flat learner", META3 is itself a member of the flat class, and the gate cannot be won except by a budget asymmetry. This is the joint-state theorem, now with a constructive identity.
- [x] **Fable ruling on the inlining argument (`scratch/judge-fable-inlining/ruling.md`, 2026-11-29): L4 as specified is not achievable in any world, by any design.**
  - The conclusion stands, but step 2 of the proof was wrong: a component is a property of dataflow, not of source layout.
  - No principled reading of the Class F exclusion removes the twin. Excluding by depth fails because depth belongs to a description, not a function.
  - The blind-world-plus-library form, and its 5%, are **withdrawn**.
  - Any measured pass could come only from an omitted comparator, and would be voided at review.
  - **Report: L4 NOT SHOWN, bar unmoved.** Exploratory L4-K finding: the third level learns, +1.55 flies over its no-write and EVO-R arms (16/16).
  - Any passable L4 needs a new gate authorized by the user. Only "less design or tuning effort" escapes the identity, and it is unassessed.
- [x] **L4-S (self-tuning, a new labeled gate; the user delegated the choice).** Defaults were frozen before any run (`scratch/l4s-defaults.md`). **Feasibility screen: NO-GO** (16 exposed seeds, 4 per blind family; `results/l4s/screen-*.ndjson`).

  | Arm | Flies |
  |---|---|
  | FIXED_DEF | 84.27 |
  | L2_DEF | 81.37 (L2 gain −2.91) |
  | META3P | 84.12 (+2.75 over L2) |
  | EVOR | 83.71 |
  | SHAREADQ | 83.62 |
  | SHAREKF | 83.27 |
  | SHAM randsign | 82.91 |
  | SHAM no-write | 81.37 |

  - With a negative L2 gain the 1.5× inequality holds only trivially, and is not claimed.
  - META3's margins over EVOR and the flat mixtures are about 0.4–0.5 flies.
  - The defaults may not be retuned after the screen. Not registered, no final.
  - Finding: META3 repairs a harmful default L2 (+2.75 flies), but no more than evolution or a flat mixture does.
- **L4 closed NOT SHOWN.** No honest route remains under the original gate (Fable inlining ruling), and the one new gate tried fails its own pre-declared screen. Further gate redefinitions would amount to searching over definitions. Final bank 938001–938048 never used.

## Goal (2026-11-29): L4 at the L3 standard, and L3 beyond its constructed world
- [x] **L4-D2** registered and frozen (`scratch/l4d-reg.md`). Pre-freeze review: Astra+Sol, about 90%, 3 fixes applied. Next: A1 on 955001–955016.
- [x] **L3-X** registered and frozen (`scratch/l3x-reg.md`): `l3x.mjs` (L3-V plus a pluggable rule, bit-identical without a module, 13 fixtures), runner and scorer. Next: blind draws 1 (Neon) and 2 (Opus).
- Devin calls used: 1 (the L4-D2 review).
- [x] **L3-X done: L3 shown in blind family 2** (Opus): final 959001–959048 passes all gates, ratio 2.71×, d +3.09, p 7.8e-6. **Not shown in blind family 1** (Neon): stage B d p .074. Logged in FLY_RSI_LOG.md.
- [x] **L4-D2 final (938001–938048): GATE PASS**, ratio 2.58×, d₄ +3.31, p 5.5e-12. **L4 shown at the L3 standard**, with its caveats (flat learners win; SHAM_FRAME not noninferior; EVO-R = AUTO). Logged.
- **Goal complete.** Both registered fresh finals passed, each labeled: L4 at the L3 standard, and L3 in blind family 2. Family 1 is NOT SHOWN, logged. Devin calls used: 3.

## Generality goal (2026-11-29)
- [x] L4-X registered and frozen before any world exists (`scratch/l4x-reg.md`). Blind authors: L4-X draws 1 (Sol) and 2 (Opus), and L3-X draw 3 (Astra+Sol). All 3 Devin calls are used.
- [x] **Generality round done.** L4-X: 0 of 2 blind families (both fail at stage B). L3-X: 1 of 3 (draw 3 fails at B). Ladder state updated in FLY_RSI_LOG.md.
