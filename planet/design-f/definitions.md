# Design F ("The Method Foundry"): fixed definitions (frozen before running FULL)

World, arms, and parameters: `world.mjs` `CFG` (fixed population `P`, lifespan `Lf`, `D = 10` input bits,
`L` hierarchical module levels with `K` secret modules per level, `350` 1-to-3-bit affine residuals per
module, `B` parallel hypothesis slots per label, `1` labeled example per fly per tick, horizon `T` divisible
by `3 * every`, WIPE-PROC wipes every `T / 3` ticks). Gate: `gate.mjs`.

## Measures

- **Certified-correct laws `K*(t)` (evaluator-side only):** cumulative count of **distinct, newly certified**
  laws whose predicted Boolean function equals the task's true Boolean function on **all `2^D = 1024` inputs**
  (verified word-for-word on exact 1024-bit truth tables, deduplicated by exact truth table so no law is ever
  counted twice). `K*` is never read by the flies.
- **Labels `L(t)`:** cumulative labeled examples `(x, y)` consumed by the fixed population up to tick `t`.
- **Window sample efficiency (exact rational in BigInt):**
  - First third: `E1 = (K*(T/3) - K*(0)) / (L(T/3) - L(0))` on `(0, T/3]`.
  - Middle third: `E2 = (K*(2T/3) - K*(T/3)) / (L(2T/3) - L(T/3))` on `(T/3, 2T/3]`.
  - Last third: `E3 = (K*(T) - K*(2T/3)) / (L(T) - L(2T/3))` on `(2T/3, T]`.
- **Within-run sample-efficiency improvement (exact rational in BigInt):**
  - `dE = E3 - E2` (middle third to last third). Comparing `(2T/3, T]` against `(T/3, 2T/3]` eliminates `t = 0`
    startup/burn-in bias in stationary arms, is symmetric across `T/3`-period wipes in `WIPE-PROC`, and
    requires ongoing multi-level improvement rather than a one-shot initial jump.

## Arms

- **FULL:** flies own bounded procedure libraries (`proc`) of learned nonlinear modules, ordered by observed
  law-finding utility, and compose higher-level candidate modules from their own learned modules. On death
  (fixed 1-for-1 age replacement, zero population feedback), newborns inherit and recombine procedures from
  two living mentors chosen by tournament selection on observed within-life efficiency (`lawsFound / labelsUsed`).
- **DATA-MATCHED:** same hidden world and identical label count `L(t)` at every tick (with FULL's laws
  independent / self-contained so no prerequisite advantage exists), with the learning procedure frozen at
  its initial empty state `P0`.
- **BEST-FIXED:** the best fixed (non-adapting) procedure selected on dev seeds 1–5 from a pre-declared menu
  of fixed procedures, locked before running exploration seeds, with no adaptation in the test world.
- **SHUFFLE-PROC (control):** identical to FULL within life and during mentor selection/recombination, except
  every inherited module passed to a newborn is scrambled blind to truth (preserving module count, level
  distribution, and scores, replacing wiring with random circuits of the same level; chance-correct allowed).
- **WIPE-PROC (control):** identical to FULL, except at `t = T/3` and `t = 2T/3` every fly's procedure
  library is destroyed (reset to `P0`) while already-certified laws remain intact.
- **NOINHERIT-PROC (control):** identical to FULL within life, except newborns start from `P0` with no
  inherited procedure.

## Gate (exact one-sided sign tests over all seeds; ties count as non-wins; p < .01)

Every sign entering a test is computed **exactly** in BigInt rational arithmetic (zero floating-point
roundoff). A tie (`0`) is counted as a non-win and stays in the denominator `n`.

- **(a) `G_IMP` (FULL improves within run):** `dE_FULL > 0` (`p < .01`).
- **(b) `G_DM` (paired FULL vs DATA-MATCHED):**
  - `dE_FULL > dE_DM` (`p < .01`), AND
  - `E3_FULL > E3_DM` (`p < .01`).
- **(c) `G_BF` (paired FULL vs BEST-FIXED):**
  - `dE_FULL > dE_BF` (`p < .01`), AND
  - `E3_FULL > E3_BF` (`p < .01`).
- **(d) `G_CTRL` (each control `X` in `SHUFFLE-PROC`, `WIPE-PROC`, `NOINHERIT-PROC`):**
  - paired `dE_FULL > dE_X` (`p < .01`), AND
  - paired `E3_FULL > E3_X` (`p < .01`), AND
  - `X` does **not** pass `(a)` on its own (`p_imp(X) >= .01`).
  Wording on a pass: "`X` was weaker than FULL and did not pass its own gate" (not a proof of absence).

**PASS = `G_IMP && G_DM && G_BF && G_CTRL(SHUFFLE-PROC) && G_CTRL(WIPE-PROC) && G_CTRL(NOINHERIT-PROC)`.**

## Reported, not gated

- Per arm: median `E1`, `E2`, `E3`, `E3/E1`, `E3/E2`, labels per certified law `1/E3`, `K*(T)`, `L(T)`,
  per-level `K*` breakdown (`L1..L5`), `falseCerts`, `exhausted` seeds, and runtime per seed.
- Non-degeneracy telemetry:
  - `SHUFFLE-PROC`: total births with inherited modules, total modules scrambled, chance-correct scrambles,
    and total candidate tests using scrambled modules.
  - `WIPE-PROC`: total wipes, total modules wiped, and per-epoch peak mean procedure size.
  - `NOINHERIT-PROC`: total in-life module discoveries and births reset.
  - `FULL`: mean procedure size at `T`, max module level reached, and distinct true modules discovered per level.

## Seeds

- Dev tuning & `BEST-FIXED` selection: dev seeds `1–5` only (every tuning choice disclosed in `report.md`).
- Integrity fixtures: dev seeds `1–5` (plus synthetic unit tests).
- Exploration screen: seeds `7801–7816` only, run once after freezing config and `BEST-FIXED`.
- Reserved banks `960000–999999`: never run.
