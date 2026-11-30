# Design E: fixed definitions

Written before `world.mjs` existed, and so before any look at FULL's curve. Gate structure copied from
`planet/design-c/gate2.mjs` (OLS slopes, exact one-sided sign tests).

- **Capability C(t):** cumulative discoveries (puzzles solved by the whole fixed population) up to tick t,
  sampled every 25 ticks. Population size is constant in every arm.
- **Slopes:** OLS slope of C(t) on t, over the raw samples:
  s1 on (0, T/3], s3 on (2T/3, T], s5 on (4T/5, T]. Mean slope = C(T)/T.
- **Accelerates (per seed):** s3 > s1. An exact straight line ties and fails.
- **Not plateaued (per seed):** s5 ≥ 0.5 · C(T)/T.
- **G1 (FULL compounds):** across seeds, the exact one-sided sign test gives p < .01 for "accelerates"
  and p < .01 for "not plateaued".
- **G2 (each control X ∈ {FROZEN, NOINHERIT, SHUFFLE, WIPE} stops the compounding):** both
  - (a) paired by seed, FULL's (s3 − s1) > X's (s3 − s1), exact one-sided sign test p < .01;
  - (b) X fails G1 on its own: its "accelerates" sign test or its "not plateaued" sign test is not p < .01.
- **PASS:** G1 and G2 for all four controls.
- **Secondary (reported, not part of PASS): the improver improves.** K(t) is the number of laws
  in the almanac. Method acquisition accelerates on a seed when the OLS slope of K(t) on (2T/3, T] is greater than
  its slope on (0, T/3]. Arm-level: exact one-sided sign test, p < .01.
  - *Amendment, made after dev-seed runs (seeds 1–3) and before any screen seed was run.* The first version used
    quartile times t_{q} for K ≥ q·n. When n was raised to 1024 (see the report), K(T) ≈ 300–450 < n/2, so t_{1/2}
    could never be reached and the measure could not be computed. I replaced it with the K-slope rule above, which
    mirrors the primary gate. The PASS gate is unchanged.
- **Seeds:** exploration screen 7701–7716, every arm. Parameter tuning, if any, uses dev seeds 1–5 only,
  never 7701–7716. Any tuning is disclosed in `report.md`.
- **T:** `CFG.ticks` as frozen in `world.mjs` when the screen is run.
