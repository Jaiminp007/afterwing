
## L4-D2 registration: L4 at the L3 standard (frozen before any L4-D2 measurement)

**Label.** This is **L4 at the L3 standard (named comparators)**. It is not the strict L4: Fable ruled that gate unachievable by any design (`scratch/judge-fable-inlining/ruling.md`). L3-V passed under this same standard. **Caveat, reported regardless of outcome:** a flat learner matches or beats this hierarchy. In the L4-D review, a block Kalman with no inheritance scored 102.73 against META3's 92.22 (`scratch/review-astra-l4d/review.md`). So the hierarchy is not shown to be *necessary*, exactly as with L3-V.

**Claim.** In the L4-D microverse (`microverse/l4d.mjs`, Gemini's orthogonal-frame world, copied verbatim), an inherited, experience-updated L3 frame makes L2's step-size adaptation pay off more:
- (META3 − FIXED) ≥ 1.5 × (L2BEST − FIXED), where L2BEST is the best locked constant same-channel L2;
- META3 also beats SHAM_WALK, SHAM_FRAME, EVOR and RESET.

**Arms.** All stage-A locks pick the best mean popSum, with ties broken by name.
- **FIXED:** scalar LMS, α grid {.015, .03, .04, .05, .065, .08}.
- **L2BEST:** the best of the same-channel L2 class: IDBD (4), Autostep (5), RMS (2), SNR (1), COV_W/COV_DW/COV_DT (5), and the **fair DIRECT readers** DIR_DU (dGain 1, 2.5) and DIR_DT (1.5, 3).
  - The DIRECT readers use META3's own statistics, du = u − uSlow and dTrace, directly in raw space within life.
  - DIR_Q_DIAG and DIR_Q_RAWL2 are **dropped**: they need the oracle frame, so they are inadmissible (audit point 3).
- **AUTO:** the best Autostep. META3 and its controls use its μ.
- **META3:** Autostep in an inherited frame Q, updated by du_both. Grid: (η₃, qHalf) ∈ {(.12, 5), (.18, 8), (.24, 10)}, s2Min 1.5.
- **SHAM_WALK:** META3's exact schedule and rotation magnitudes, but each rotation's sign is a coin flip from a dedicated stream. Rows are unpermuted. It replaces Gemini's permuted-slot sham, which the audit found punitive (−1.93 flies against AUTO).
- **SHAM_FRAME:** an inherited random block-orthogonal frame (standing variation, no mutation, no learning). The true basis is Haar-random within blocks, so this frame carries the same information as AUTO's identity frame.
- **EVOR:** a grid of E0, jump mutations at pm {.1, .25, .5}, and standing variation at pm {0, .25, .5}.
- **RESET:** META3 without frame inheritance.
- **Sham fairness, reported:** SHAM_WALK − AUTO and SHAM_FRAME − AUTO. If a sham is materially below AUTO, that is noted and no mechanism claim is made from beating it.
- **Factorial:** with L2 off (constant α), the frame has no effect, so P01 = P00. f₄ reduces to d₄. Disclosed, not double-counted.

**Stages** (one attempt each; stop at the first miss).
1. **A1** (tuning bank 955001–955016, audited clean): FIXED grid plus the L2 class → lock FIXED, L2BEST and AUTO.
2. **A2** (same seeds): META3 grid plus EVOR grid around AUTO's μ → lock META3 and EVOR.
3. **B** (practice seeds 101–116 and 301–332, 48 seeds; disclosed as used in other L4 worlds, never in this one): FIXED, L2BEST, AUTO, META3, SHAM_WALK, SHAM_FRAME, EVOR, RESET.
   - **Pass requires all of:** L2BEST − FIXED > 0; d₄ = 2·META3 − 3·L2BEST + FIXED > 0; META3 > SHAM_WALK, SHAM_FRAME, EVOR and RESET. Each at p < .01 (exact sign-flip, integer popSum).
4. **Final** (938001–938048, once, only if B passes): same arms, same test.

**Exposure.**
- Gemini tuned this design on 3001–3016 and held out 3017–3032.
- The Astra review used 3401–3432.
- The Claude smoke check used seed 6001 at 3,000 ticks (META3/SHAM_WALK/SHAM, code check only).
- None of these seeds is used here.

**Integrity.** `microverse/l4d-run.mjs` refuses uncommitted code and hashes `l4d.mjs`, the runner, the scorer, stats and the spec. `l4d-score.mjs` requires the exact seed × arm product, unchanged code since the A2 lock, and the registered seed spec.
