# Design I2: fixed definitions (frozen with the milestone-6 registration, before stage B)

Design I2 is design I (`planet/design-i/`, "tube forest", definitions there), amended per the pre-freeze review
`scratch/review-astra-m6/report.md` (required changes 1–3). World and config: `world.mjs` `CFG` as committed (16 plots, one
attempt per plot per tick, T0 = 20000, T1 = 80000, samples every 100 ticks). Gate: `gate.mjs`. Runner per stage: `stage.mjs`.

- **Arms.** FULL, FEED (blind 1/17 grant tape), FROZEN, WIPE (every 5000), NOINHERIT, and two comparators:
  - VMFEED: per plot, exactly FULL's total grant count on the same world, placed uniformly without replacement over ticks
    1..T1 on a separate tape; outcome-independent grants; its own source policy.
  - SRCONLY (reported, not gated): a visit to a fitted address gets the child reading whether or not the answer is correct;
    surface readings come from the blind tape.
- **Slopes.** Exact rational OLS of cumulative solves (s) and of certified fits k on quarters Q1..Q4 of (0, T1].
  D = s(Q4) − s(Q2); A = k(Q4) − k(Q2).
- **Sign tests.** Exact one-sided over all seeds; ties count as non-wins; integer binomial tail; pass iff tail < 1/100.
- **(a) No fade, FULL:** s(Q4) > s(Q3) > s(Q2) per seed (both strict), sign test; and 5·s(Q4) > 6·s(Q2) per seed, sign test.
- **(b) Not exhausted:** on every FULL seed, 2·(sites fitted) ≤ (accessible sites).
- **Headroom (required change 2):** on every FULL seed, 2·(occupied plot-frequency bands) < (band slots) at T1.
- **Late window (required change 2):** per FULL seed, the solve increment over (70000, 80000] exceeds the increment over
  (60000, 70000]; sign test.
- **(c)** Paired FULL D > X D for X in FEED, FROZEN, WIPE, NOINHERIT, VMFEED.
- **(d)** FULL A > 0; paired FULL A > FEED A; paired FULL A > VMFEED A.
- **(e)** FEED, FROZEN, WIPE and NOINHERIT each fail (a) on their own.
- **Integrity:** every arm uses exactly 16·T1 attempts; VMFEED's per-plot grant counts equal FULL's on every seed;
  NOINHERIT erased fits, made keyed predictions and had zero pre-birth uses.
- **PASS** = (a) ∧ (b) ∧ headroom ∧ late ∧ (c) ∧ (d) ∧ (e) ∧ integrity.
- **Reported, not gated:** SRCONLY's own and paired results; band coverage by quarter; the last two 10k increments; root versus
  child labels; VMFEED's own (a) and A.
- **Seeds.** Stage B practice bank 977601–977648; fresh final bank 977701–977748. Every seed is kept.
