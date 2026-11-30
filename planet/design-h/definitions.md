# Design H ("The Stratified Almanac"): Fixed Gate & Protocol Definitions

**Frozen before writing or running `world.mjs` or viewing any FULL trajectory.**

## World summary

An open-ended, fixed-population microverse (`P` flies, fixed lifespan `Lf`, identical effort per tick in every arm). Nature consists of an unbounded sequence of strata `L = 0, 1, 2, ...` generated deterministically on demand from the world seed.

- **Stratum 0** has `S0` base laws, each a GF(2)-affine function of sensory input `x in {0,1}^d`:
  `y_{0,i}(x) = x_a XOR c` (hypothesis space size `H_0 = 2 * d`).
- **Stratum L >= 1** has `S_L = S0 * b^L` laws (branching factor `b = 3`), partitioned into parent blocks of size `w_L` in Stratum `L - 1` (with `w_L` growing with `L`, so deeper laws have larger hypothesis spaces `H_L = 2 * d * w_L` and deeper dependency chains). Within each block of `w_L` parents and `b * w_L` children, every parent is the unique true prerequisite of exact `b` children. Each law has the form:
  `y_{L,i}(x) = x_a XOR c XOR y_{L-1, p_i}(x)`.
- **Puzzles (stationary, identical across all arms and all ticks):** each fly holds a puzzle with random `x in {0,1}^d` and `r` aspect slots whose strata are drawn independently from a stationary geometric distribution `L ~ Geom(1 - rho)` over all `L >= 0`, and uniformly within stratum `L`. Each usable aspect is predicted with error `eps / 2` (or `1 - eps / 2` if correct; `0.5` if unknown). The puzzle is solved when at least `tau` of the `r` bits are predicted correctly (exact DP solve probability `f.prob`, recomputed only on puzzle creation or almanac change).
- **Experiments (passive, identical to E2):** solving a puzzle counts as +1 discovery and runs `experiment(f)` on the `r` aspects of `f.mask` only (no frontier peeking). A candidate hypothesis at Stratum `L >= 1` is testable only when its candidate parent in Stratum `L - 1` is usable. Refuting a wrong hypothesis marks it in the almanac ledger; `m` consecutive confirmations install a law.

## Arms

Every arm runs the exact same fixed population `P`, lifespan `Lf`, puzzle stream, and effort per tick.

- **FULL:** live data flywheel; almanac (laws, refutations, confirmations) persists across fly deaths.
- **FEED:** comparator; flies solve puzzles identically (and `C(t)` is scored from flies' solves), while `experiment` is driven solely by an independent external puzzle stream arriving at the fixed blind solve rate `P * p_0` per tick (using its own RNG and buffers, never touching the flies' RNG).
- **FROZEN:** no learning (`experiment` never runs).
- **WIPE:** every `wipeEvery` ticks (misaligned with quarter boundaries), all laws, refutations, and pending confirmations are wiped.
- **NOINHERIT:** on a fly's death, all laws, refutations, and pending confirmation shares contributed by that fly expire.
- **SHUFFLE:** on a fly's death, E2's Amendment-1 handoff rule moves the deceased's laws, refutations, and unshared confirmations without replacement, blind to truth, to free legal slots within the same aspect's hypothesis space, leaving survivors' records intact.

## Horizons, sampling, and metrics

- **Horizons:** short horizon `T0 = 20000` (reported descriptively) and long horizon `T1 = 80000` (gated).
- **Sampling:** raw integer trajectory sampled every `every = 100` ticks (`t = 100, 200, ..., 80000`; 800 samples total, 200 per quarter).
- **Quarters of T1:**
  - `Q1 = (0, 20000]`
  - `Q2 = (20000, 40000]`
  - `Q3 = (40000, 60000]`
  - `Q4 = (60000, 80000]`
- **Capability `C(t)`:** cumulative puzzle solves by the fixed population `P` up to tick `t` (integer; +1 per solved puzzle).
- **Certified usable knowledge `K*(t)`:** evaluator-side count of usable laws whose predicted GF(2)-affine function over `{0,1}^d` equals the true GF(2)-affine function identically (`predVec === trueVec`). Never read by the flies.
- **Reachable law space `Reach(t)`:** evaluator-side count of all laws in Stratum 0 plus all laws in Stratum `L >= 1` whose true prerequisite in Stratum `L - 1` is currently usable (`S0 + b * usable(t)`).
- **Fraction found at T1:** exact rational `K*(T1) / Reach(T1)`.

## Exact statistical definitions

- **Exact OLS slope:** for integer samples `(t_j, y_j)` in a window, the exact rational slope `[num, den]` with `den > 0n` is computed in `BigInt`:
  `num = n * sum(t*y) - sum(t) * sum(y)`, `den = n * sum(t*t) - sum(t)^2`.
- **Exact rational comparisons:** `a/b > c/d` iff `a * d > c * b` (with `b, d > 0n`). In particular, `slope(Q4) > 1.2 * slope(Q2)` is checked as `5n * s4.num * s2.den > 6n * s2.num * s4.den`, and `K*(T1) / Reach(T1) <= 0.5` is checked as `2n * BigInt(kStarT1) <= BigInt(reachT1)`.
- **Exact one-sided sign test:** over all `N` seeds, ties count as non-wins and remain in `N`. Let `k` be the number of strict wins. The exact integer binomial tail is:
  `tailNum = sum_{i=k}^{N} C(N, i)` (`BigInt`), `tailDen = 1n << BigInt(N)`.
  Significance at `p < .01` is tested exactly by `100n * tailNum < tailDen`.

## Gate (all components required for PASS)

Let `s2, s3, s4` denote exact OLS slopes of `C(t)` in `Q2, Q3, Q4`, and `k2, k4` denote exact OLS slopes of `K*(t)` in `Q2, Q4`.

- **(a) No fade (FULL):**
  - `(a1)` Per-seed win iff BOTH `s4 > s3` AND `s3 > s2` hold (exact rational); exact sign test `p < .01`.
  - `(a2)` Per-seed win iff `s4 > 1.2 * s2` (`5*s4 > 6*s2`, exact rational); exact sign test `p < .01`.
  - An arm passes `(a)` iff both `(a1)` and `(a2)` pass at `p < .01`.
- **(b) Not exhausted (FULL):**
  - `K*(T1) / Reach(T1) <= 0.5` on **every** seed (all `N/N` seeds, not a sign test).
- **(c) Paired capability acceleration:**
  - For every comparator/control `X in {FEED, FROZEN, WIPE, NOINHERIT, SHUFFLE}`:
    `(s4 - s2)_FULL > (s4 - s2)_X` paired by seed, exact sign test `p < .01`.
- **(d) Driven by knowledge:**
  - `(d1)` FULL's `k4 > k2` per seed, exact sign test `p < .01`.
  - `(d2)` Paired vs FEED: `(k4 - k2)_FULL > (k4 - k2)_FEED` per seed, exact sign test `p < .01`.
- **(e) Comparators and controls fail (a) on their own:**
  - For every `X in {FEED, FROZEN, WIPE, NOINHERIT, SHUFFLE}`: `X` does NOT pass `(a)`.

`PASS = (a) && (b) && (c) && (d1) && (d2) && (e)`.

## Reported diagnostics (not gated, disclosed per seed)

- `C(T0)`, `C(T1)`, `K*(T0)`, `K*(T1)`, `Reach(T1)`, `K*(T1)/Reach(T1)`, max stratum reached, per-stratum law counts at `T1`.
- Exact quarter slopes `s1..s4` and `k1..k4`, eighth slopes `e1..e8` of `C(t)` (to inspect late-Q4 fade).
- Exercise evidence for `NOINHERIT` (`lawsFormed`, `lawsExpired`, `maxKStar`, `C(T1)` vs `FROZEN`) and `SHUFFLE` (`lawsFormed`, `shufLaws`, `shufRefs`, `shufConf`, `shufDropped`, `scrambledDirectUses`).

## Seed protocol

- Parameter tuning: dev seeds `1–5` only (every choice disclosed in `report.md`).
- Exploration screen: seeds `8211–8226` (16 seeds), run once per arm after parameters are locked.
- Seeds `960000–999999` are strictly forbidden and never run.
