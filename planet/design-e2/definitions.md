# Design E2: fixed definitions (frozen with the registration, before stage B)

World, arms and parameters: `world.mjs` `CFG` as committed (P 128, Lf 500, n 1024, d 8, r 10, w 3, pGap0 .25,
eps .1, m 10, T 20000, sampled every 25 ticks, WIPE every 6667). Gate: `gate3.mjs`.

- **Capability C(t):** cumulative solves by the fixed population.
- **K\*(t):** evaluator-side count of usable aspects whose prediction is functionally correct on every input
  (checked on x = 0 and the 8 unit vectors; both functions are GF(2)-affine). Never read by the flies.
- **Slopes:** OLS on the raw 25-tick samples. s1 on (0, T/3], s3 on (2T/3, T], s5 on (4T/5, T]; overall = C(T)/T.
  A = slope of K\* on (2T/3, T] minus slope of K\* on (T/3, 2T/3].
- **Sign tests:** exact one-sided binomial over **all** seeds; a tie counts as a non-win and stays in the
  denominator. Threshold p < .01 everywhere. Every sign is computed exactly: the samples are integers at integer
  times, so each OLS slope is rational and differences are compared in BigInt arithmetic (amendment 1).
- **G1 (FULL):** s3 > s1, and s5 > 0.5·overall (equality is a non-win, as for every test).
- **M1 (FULL's method acquisition accelerates):** A_FULL > 0.
- **M2 (paired):** A_FULL > A_FEED.
- **M3 (paired):** (s3 − s1)_FULL > (s3 − s1)_FEED.
- **G2 (each X in FROZEN, NOINHERIT, SHUFFLE, WIPE):** paired (s3 − s1)_FULL > (s3 − s1)_X, and X does not pass G1
  on its own. Wording on a pass: "X was weaker than FULL and did not pass its own gate". This is not a positive proof
  that X never compounds.
- **PASS = G1 ∧ M1 ∧ M2 ∧ M3 ∧ G2(all four).** FEED is not required to fail G1.
- **Reported, not gated:** each arm's joint count of seeds meeting both capability inequalities, and its own G1; median C(T), s3/s1, K\*(T), labels at T; seeds where K\* = n
  (exhausted); SHUFFLE handoff counts (moved, dropped) and direct uses of scrambled usable laws (per masked aspect in a guess,
  not counting scrambled ancestors under an unscrambled law).
- **SHUFFLE handoff rule (amendment 1):** survivors' records, including a pending confirmation target any survivor
  still holds, never change. The deceased's law and refutations move without replacement, blind to truth, to free legal slots.
  A moved refutation never fills the last unrefuted slot. The deceased's confirmation matches move with their count only when
  no survivor shares the target; a share of mixed evidence is dropped. Drops are counted.
- **Seeds:** stage B practice bank 968001–968048; fresh final bank 969001–969048. Every seed is kept.
