# Design H ("The Stratified Almanac"): Milestone 6 (No Fade) Report

**Settings and reproducibility**
- Code and definitions: `world.mjs`, `gate.mjs`, `fixtures.mjs`, `definitions.md`, `tune.mjs` (all inside `planet/design-h/`).
- Frozen gate definitions: `definitions.md` was written and frozen before implementing or running `world.mjs` or viewing any FULL trajectory.
- Dev tuning: strictly dev seeds `1–5` (every change disclosed below).
- Exploration screen: seeds `8211–8226` (16 seeds), run once per arm after locking `CFG`, writing `screen-8211-8226.json` (with `wx` overwrite guard). Reserved seeds `960000–999999` were never run.
- Horizons: `T0 = 20000`, `T1 = 80000`, sampled every `100` ticks (200 samples per quarter `Q1–Q4`).
- Speed at `T1 = 80000`: max `7.72 s` per run (FULL median `5.86 s`; FEED `0.42 s`; FROZEN `0.14 s`; WIPE `0.55 s`; NOINHERIT `0.20 s`; SHUFFLE `0.39 s`) — well below the 60 s budget.
- Unit / invariant verification: `node planet/design-h/fixtures.mjs` passes all 8 fixtures (exact BigInt binomial tail, exact BigInt OLS & `1.2x` rational comparison, exact DP probability table vs Monte Carlo, exhaustive `2^d` and `d = 28` basis verification of `K*`, `Reach = S0 + b * usable`, `SHUFFLE` survivor-preservation invariant, `FEED` RNG isolation, determinism).
- To reproduce the screen: `node planet/design-h/gate.mjs 8211-8226 planet/design-h/screen-8211-8226.json`.

---

## Design in plain words

A fixed population of `P = 128` flies (lifespan `Lf = 4000` ticks, 20 generations over `T1 = 80000`) shares a persistent **Stratified Almanac** in an **open-ended** hierarchy of causal laws. Effort per tick is identical in every arm: every tick, each fly makes one guess on its current puzzle, and every solved puzzle counts as **+1** capability `C(t)`.

- **Open-ended stratified law space (`L = 0, 1, 2, ...`, unbounded, lazily instantiated from `seed`):**
  - **Stratum 0** contains `S0 = 32` base sensory laws over `x in {0, 1}^d` (`d = 28`):
    `y_{0,i}(x) = x_a XOR c`, hypothesis space `H_0 = 2d = 56`.
  - **Stratum `L >= 1`** contains `S_L = S0 * 3^L` deeper laws (branching factor `b = 3`), partitioned into parent blocks of strictly growing width `w_L` in Stratum `L - 1` (`w_1 = 32`, `w_L = max(w_{L-1} + 1, round(32 * 1.15^(L-1)))`). Within each block of `pLen` parents and `3 * pLen` children, every parent is the unique true prerequisite of **exact 3** randomly assigned children:
    `y_{L,i}(x) = x_a XOR c XOR y_{L-1, p_i}(x)`, hypothesis space `H_L = 2d * pLen`.
  - Deeper strata are strictly harder in two ways: larger hypothesis space (`H_L` grows with `L`) and deeper causal dependency chains (a Stratum-`L` law is usable only if its entire chain of `L` ancestors is usable, and functionally correct only if its composed GF(2)-affine vector equals truth on all `2^28` inputs).
  - Because every usable law unlocks exact `b = 3` new children in the next stratum, the reachable law space is exact at every tick: `Reach(t) = S0 + 3 * usable(t)`. Therefore `K*(t) / Reach(t) < 1/3` always, never approaching 1.
- **Stationary puzzles (identical across all arms and all ticks):**
  - Each fly holds a puzzle with random `x in {0, 1}^28` and `r = 60` distinct aspects whose strata are drawn independently from a stationary geometric distribution `L ~ Geom(1 - rho)` (`rho = 0.88`) over all `L >= 0`, and uniformly within each stratum.
  - Usable correct aspects succeed with probability `1 - eps/2 = 0.975`, usable wrong aspects with `eps/2 = 0.025`, and unknown aspects with `0.5`. The puzzle is solved when at least `tau = 44` of the `60` bits succeed (exact precomputed DP solve probability `f.prob`; blind solve rate `p_0 = 2.027e-4`, giving `P * p_0 = 0.02595` blind solves/tick).
- **Passive experiments (E2 data flywheel):**
  - Solving a puzzle runs `experiment(f)` on the `r = 60` aspects of `f.mask` only (no frontier peeking). A candidate hypothesis at Stratum `L >= 1` is testable only when its candidate parent in Stratum `L - 1` is usable. Wrong hypotheses are recorded in the almanac refutation ledger; `m = 5` consecutive confirmations install a law.
  - As knowledge `K*(t)` grows across strata, puzzles become more predictable, raising the solve rate and therefore the rate of experiments — overcoming the rising difficulty of deeper strata.
- **Comparators and controls:**
  - **FEED:** flies solve puzzles identically and `C(t)` is scored from flies' solves, but experiments come solely from an independent external puzzle stream arriving at the fixed blind rate `P * p_0` per tick (isolated RNG and buffers).
  - **FROZEN:** no learning (`experiment` never runs).
  - **WIPE:** every `wipeEvery = 16000` ticks (misaligned with the 20,000-tick quarters), all laws, refutations, and pending confirmations are destroyed.
  - **NOINHERIT:** on fly death, all laws, refutations, and confirmation shares contributed by the deceased fly expire.
  - **SHUFFLE:** on fly death, E2's Amendment-1 survivor-preserving handoff moves the deceased's fresh law, refutations, and unshared confirmations without replacement, blind to truth, to free legal slots owned by the newborn successor (for one scrambled generation; already-scrambled records expire on the successor's death rather than re-accumulating indefinitely — see disclosure below).

---

## Disclosure of all dev-seed tuning choices (dev seeds 1–5 only)

All parameter choices and one `SHUFFLE` bug fix were made strictly on dev seeds `1–5` after `definitions.md` was frozen, and before running `8211–8226`:

1. **Initial analytical config** (`P=256, Lf=2000, S0=32, d=10, w1=32, wGrow=1.25, r=60, rho=0.90, tau=44, eps=0.05, m=5`): on dev seed 1, `FULL` reached Stratum 6 in just 20,000 ticks (too fast, risking saturation and long runtime at 80,000 ticks). Optimized `newPuzzle` duplicate checking to remove `Set`/string allocations (behaviorally identical).
2. **Candidate 1** (`P=128, Lf=4000, S0=64, d=12, w1=64, wGrow=1.25, rho=0.90`): `FULL` passed 5/5 (`Q4/Q2 = 3.65`, `kRise = 5/5`, 9.1 s), but two issues surfaced on dev seeds 1–5:
   - `FEED` got `Q4/Q2 = 1.28` (`>1.2x` on 4/5) because `S0 = 64` spilled Stratum 0 into Q2 and `d = 12` had only `2 * C(12,2) = 132` distinct weight-2 functions (`H_1 = 1536` had ~11.5 functionally equivalent copies per law, making Stratum 1 too easy for `FEED`).
   - `SHUFFLE` with immortal `-2` ownership turned chance-correct scrambled laws into immortal entries, and even with successor ownership, conserving scrambled refutations across generations caused `nRef` to creep up to `H_0 - 1`, shrinking `free` to `[trueH]` and turning `SHUFFLE` into a no-op locking ratchet!
3. **`SHUFFLE` bug fix** (before Candidate 3): tracked `refScrambled`, `lawScrambled`, `confScrambled` so that freshly learned records are scrambled to the newborn successor for one full `Lf`-tick generation (preserving all survivor records identically to E2 Amendment 1), while already-scrambled records expire after that generation so `nRef` cannot jam at `H - 1`.
4. **Candidate 2A / 2B / 3 / 4A / 4B / 5 / 6** (dev seeds 1–5):
   - Raised `d` (`12 -> 24 -> 26 -> 28`, extending `evalVec` bit-fold to 16 bits) to increase the number of distinct weight-2 functions (`2 * C(28,2) = 756`) and lower `S0` back to `32` (`w1 = 32`) so `FEED` finishes Stratum 0 inside Q1 and crawls slowly through Stratum 1.
   - Tested `tau = 43` (Candidate 2B: too slow runtime 19.6 s and weaker `kRise` 4/5) vs `tau = 44` (faster, much stronger flywheel).
   - Adjusted `rho` (`0.90 -> 0.88`) and `wGrow` (`1.40 -> 1.25 -> 1.15`) so `FULL`'s `kSlopes` rose monotonically `k2 < k3 < k4` on 5/5 dev seeds (`Q4/Q2 = 4.25`), `FEED` dropped to `Q4/Q2 = 1.16` (`1/5` on `>1.2x`, `0/5` on `kRise`), and `NOINHERIT`/`SHUFFLE` were actively exercised (`~180` laws formed, `~81` laws scrambled, `~1.23M` direct scrambled uses per world) while flat (`Q4/Q2 = 1.03–1.04`, `0/5` on `>1.2x`).
   - Locked Candidate 6 as `CFG` in `world.mjs` and ran `gate.mjs` once on `8211–8226`.

---

## Screen results (exploration seeds 8211–8226, run once per arm)

### Summary table

| Arm | `(a1)` `s4>s3>s2` | `(a2)` `s4>1.2·s2` | Passes `(a)` | `(b)` `frac<=0.5` | `(c)` Paired `FULL>X` on `s4-s2` | `(d1)` `k4>k2` | Med `C(T0)` | Med `C(T1)` | Med `s1..s4` | Med `Q4/Q2` | Med `K*(T1)` | Med `frac` |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **FULL** | **16/16** (`1.53e-5`) | **16/16** (`1.53e-5`) | **true** | **16/16** | – | **16/16** (`1.53e-5`) | 3579 | **72664** | 0.186, 0.463, 1.006, 1.951 | **4.11** | **290.0** | **0.264** |
| **FEED** | 14/16 (`2.09e-3`) | **1/16** (`1.00`) | **false** | 16/16 | **16/16** (`1.53e-5`) | 4/16 (`9.89e-1`) | 1712 | 16596 | 0.080, 0.237, 0.254, 0.268 | 1.12 | 45.5 | 0.246 |
| **FROZEN** | 3/16 (`9.98e-1`) | **0/16** (`1.00`) | **false** | 16/16 | **16/16** (`1.53e-5`) | 0/16 t16 (`1.00`) | 504 | 2022 | 0.025, 0.025, 0.025, 0.026 | 0.99 | 0.0 | 0.000 |
| **WIPE** | 1/16 (`1.00`) | **0/16** (`1.00`) | **false** | 16/16 | **16/16** (`1.53e-5`) | 16/16 (`1.53e-5`) | 2483 | 11657 | 0.156, 0.157, 0.140, 0.134 | 0.85 | 0.0 | 0.000 |
| **NOINHERIT** | 1/16 (`1.00`) | **1/16** (`1.00`) | **false** | 16/16 | **16/16** (`1.53e-5`) | 6/16 (`8.95e-1`) | 575 | 2343 | 0.029, 0.029, 0.030, 0.029 | 0.96 | 1.5 | 0.039 |
| **SHUFFLE** | 3/16 (`9.98e-1`) | **0/16** (`1.00`) | **false** | 16/16 | **16/16** (`1.53e-5`) | 6/16 (`8.95e-1`) | 570 | 2329 | 0.029, 0.029, 0.029, 0.029 | 0.94 | 2.0 | 0.044 |

- **Paired `(d2)` `(k4 - k2)_FULL > (k4 - k2)_FEED`:** **16/16**, exact integer binomial tail `1 / 65536` (`p = 1.53e-5`).
- **Median `K*` quarter slopes (`×10^-3` laws/tick):**
  - FULL: `3.15, 2.49, 3.94, 5.45` (`k4 > k3 > k2` on **16/16** seeds!).
  - FEED: `1.61, 0.28, 0.18, 0.14` (monotonically falling Q1 → Q4).
- **Finer-window check (FULL eighths `E1..E8`, 10,000-tick bins):** `E1 < E2 < E3 < E4 < E5 < E6 < E7 < E8` strictly holds on **16/16** seeds (no late-Q4 fade).
- **Per-world exercise evidence for `NOINHERIT` and `SHUFFLE`:**
  - `NOINHERIT` beats `FROZEN` on `C(T1)` on **16/16** seeds (median `2343` vs `2022`), forming `133–253` laws per world (median `190.5`) and expiring `42–139` laws per world (median `100.5`) upon writer death.
  - `SHUFFLE` forms `119–222` laws per world (median `183`), scrambles `41–127` laws per world (median `97.5`), and directly uses scrambled usable laws in `541,717–1,958,036` puzzle-aspect guesses per world (median `1,285,384`).
- **Gate verdict:** **PASS** — every gated component `(a)`, `(b)`, `(c)`, `(d1)`, `(d2)`, and `(e)` passed at `16/16` (or `0/16–1/16` non-pass for controls on `(a2)`).

---

## Self-attack

How could `(a)` pass without genuine knowledge-driven acceleration?

1. **Hidden schedule or exogenous supply:**
   - Checked: `P = 128`, `Lf = 4000`, `r = 60`, `rho = 0.88`, `tau = 44`, `eps = 0.05`, and `m = 5` are strictly constant across all 80,000 ticks. `FROZEN` verifies a flat stationary baseline (`Q4/Q2 = 0.99`, `a1 = 3/16`, `a2 = 0/16`). `FEED` verifies that a constant blind supply of experiments fails `(a)` (`a2 = 1/16`, `Q4/Q2 = 1.12`) and exhibits falling knowledge acquisition (`kSlopes: 1.61 -> 0.28 -> 0.18 -> 0.14 e-3`, `kRise = 4/16`).
2. **Artifact of the quarter windows (`Q1–Q4`):**
   - Checked via finer 10,000-tick eighths (`E1..E8`): on FULL, `E1 < E2 < E3 < E4 < E5 < E6 < E7 < E8` holds on **16/16** seeds, with `E8` (last 10k ticks) averaging `2.14` solves/tick against `E7 = 1.66` (+29% in the final eighth alone).
   - By contrast, `WIPE` exposes a genuine window-phase artifact on `kRise`: because `wipeEvery = 16000` wipes at `t = 32k, 48k, 64k`, `WIPE`'s `K*(t)` OLS slope is negative in Q2/Q3 (wipe in the middle) and positive in Q4 (wipe near the start), giving `WIPE` `16/16` on `kRise` even though `WIPE` resets to `K* = 0` five times! Importantly, `WIPE`'s capability slope does NOT accelerate (`a1 = 1/16`, `a2 = 0/16`, `Q4/Q2 = 0.85`), and dev sensitivity checks at `wipeEvery in {10000, 13333, 20000}` confirm `WIPE` fails `(a)` at every phase (`mono <= 2/5`, `>1.2x <= 1/5`, median `Q4/Q2 <= 1.09`).
3. **Convex mapping of linear/concave knowledge growth (`p_solve(K)` convexity — the strongest attack!):**
   - Look closely at `FEED`: `FEED` passed `(a1)` (`s4 > s3 > s2`) on **14/16** seeds (`p = 2.09e-3`) even though `FEED`'s knowledge acquisition `kSlope` is **decelerating** (`0.28 -> 0.18 -> 0.14 e-3`)!
   - Why? Because `C(t)` is *cumulative* solves, so `slope(Q)` is the mean solve rate `P * p_solve(K(t))` in quarter `Q`. Any arm whose `K(t)` increases at all from Q2 to Q4 — even slowly and concavely — has a strictly increasing `p_solve(K(t))` and therefore tends to satisfy `s4 > s3 > s2`!
   - This attack is blocked by **two** independent gates working together:
     1. `(a2)` (`s4 > 1.2 * s2`): `FEED` fails cleanly (`1/16`, median `1.12x`), whereas `FULL` clears it by `3.6x–5.5x` (`16/16`, median `4.11x`).
     2. `(d1)` and `(d2)` (`kSlope` rise): `FEED`'s knowledge slope falls (`4/16` wins), whereas `FULL`'s knowledge slope more than doubles from Q2 to Q4 (`2.49 -> 3.94 -> 5.45 e-3`, `16/16` both on its own and paired vs `FEED`).
   - Thus `FULL`'s acceleration is NOT merely a convex readout of constant-rate learning; `FULL` accelerates *knowledge acquisition itself* while `FEED` decelerates.
4. **Saturating noise or convex difficulty/scoring:**
   - Every solve counts as `+1` and every certified law counts as `+1` (flat unit scoring, no stratum multipliers).
   - Difficulty (`H_L`) and stratum width (`S_L = 32 * 3^L`) strictly increase with `L`, while per-puzzle stratum weight (`rho^L`) strictly decreases with `L`. Both geometry and difficulty oppose acceleration.
5. **What happens even beyond `T1 = 80000`? (Super-long-horizon self-attack on dev seed 1, `T = 160000`):**
   - Running `FULL` to `T = 160000` (8× `T0`, 2× `T1`) on dev seed 1 yields `C(160k) = 630,721`, `K* = 1,520`, `frac = 0.275`, `maxL = 7`, with 20,000-tick capability slopes `0.20, 0.42, 1.03, 1.97, 2.87, 4.82, 8.36, 11.92` and `K*` slopes `2.62, 2.40, 4.20, 4.55, 6.92, 12.01, 16.78, 25.42 e-3`.
   - Even at `T = 160,000`, `FULL` is still at only `9.3%` of the fixed-population ceiling (`P = 128` solves/tick) and still accelerating steeply.
   - **Honest limit:** because each fly makes at most 1 solve attempt per tick (`dC/dt <= P = 128`), any fixed-population +1-per-solve world MUST eventually bend over and plateau once `p_solve -> 1` (at some horizon well past `T = 160,000`). Design H eliminates fade across the `4×` horizon `T1 = 80,000` (and past `8×`), not to mathematical infinity `t -> infty`.

---

## Weaknesses

1. **Eventual fixed-population ceiling:** `dC/dt` is bounded above by `P = 128` solves/tick. At `T1 = 80,000`, FULL's Q4 rate is `~2.0` solves/tick (`1.5%` of ceiling), and at `T = 160,000` it is `~11.9` solves/tick (`9.3%`), so fade is pushed far beyond `T1`, but not eliminated as `t -> infty`.
2. **`FEED` passes `(a1)` (`14/16`) and fails `(a)` via `(a2)` (`1/16`, median `1.12x`):** Because `FEED`'s Q4/Q2 sits around `1.12` (range `1.08–1.20`), `FEED` is not completely flat in Q2–Q4; it still inches forward in Stratum 1. The margin below `1.20` (`1.12` vs `1.20`, `1/16` seeds) is comfortable but narrower than the other controls (`0.85–0.99`).
3. **`SHUFFLE` one-generation expiration:** To prevent the `nRef = H - 1` identity-map bug discovered on dev seeds `1–5`, already-scrambled records expire on the successor's death rather than being re-scrambled indefinitely. This is cleaner and strictly preserves survivor records, but differs from E2's anonymous `-2` tag (which was never exercised on laws in E2).
4. **Modest `NOINHERIT` / `SHUFFLE` lift over `FROZEN`:** Both are genuinely exercised on 16/16 seeds (`133–253` laws formed, `41–127` laws scrambled, `0.54M–1.96M` direct scrambled uses), and both beat `FROZEN` on `C(T1)` on `16/16` seeds, but the lift is modest (~15%, `~2340` vs `~2022`) because `Lf = 4000` keeps their steady-state `K*` at `~1–4` Stratum-0 laws.
5. **Constructed GF(2)-affine world and dev-seed tuning:** As in E2, nature is a constructed GF(2)-affine hierarchy with a fixed learning algorithm (data flywheel, not meta-learning), and `CFG` was tuned on dev seeds `1–5`.

---

## Pass estimate for a registered fresh final

For a registered fresh final (e.g., 48 fresh seeds under `definitions.md` and locked `CFG`): **~90–95%**.

- **Why high:** Every FULL component cleared the 16-seed screen at **16/16** with wide margins (`Q4/Q2` range `3.58–5.54` vs `1.20` bar; `k4 > k3 > k2` on `16/16`; `E1..E8` strictly rising on `16/16`; `K*/Reach` mathematically `< 1/3` on every possible seed; paired `FULL > X` `16/16` on all five comparators/controls). Every control failed `(a2)` at `0/16` or `1/16`.
- **Main residual risks (~5–10%):**
  1. `FEED`'s `Q4/Q2` distribution centers at `1.12` (max `1.20` on 1/16 seeds); on 48 seeds, `FEED` passing `(a2)` at `p < .01` requires `>= 33/48` seeds `> 1.20`, which is vanishingly unlikely (`< 10^-15` at a ~6–10% per-seed rate), so statistical failure is very unlikely.
  2. Reviewer risk: whether a reviewer accepts (i) `FEED` passing `(a1)` while failing `(a2)` and `(d)`, and (ii) the one-generation expiration of already-scrambled records in `SHUFFLE`.

---

## Per-seed numbers (exploration screen `8211–8226`, `T0 = 20000`, `T1 = 80000`)

### FULL

| seed | `C(T0)` | `C(T1)` | `s1, s2, s3, s4` | `Q4/Q2` | `k1, k2, k3, k4` (`×10^-3`) | `K*(T0)` | `K*(T1)` | `Reach(T1)` | `frac` | `maxL` | `byL` (`L=0..5`) | `sec` |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 8211 | 3396 | 57701 | 0.176, 0.394, 0.774, 1.545 | 3.92 | 2.75, 1.77, 3.05, 3.86 | 47 | 229 | 893 | 0.256 | 6 | 32, 96, 66, 22, 12, 1 | 4.82 |
| 8212 | 3394 | 77390 | 0.172, 0.506, 1.107, 2.082 | 4.11 | 3.13, 3.03, 4.18, 5.16 | 55 | 311 | 1163 | 0.267 | 5 | 32, 96, 105, 34, 43, 1 | 6.72 |
| 8213 | 4058 | 63831 | 0.212, 0.452, 0.852, 1.685 | 3.73 | 3.29, 2.05, 2.88, 4.47 | 57 | 255 | 1022 | 0.250 | 5 | 32, 96, 79, 25, 21, 2 | 5.29 |
| 8214 | 3500 | 80059 | 0.175, 0.498, 1.187, 2.138 | 4.29 | 3.41, 2.32, 4.79, 5.90 | 63 | 315 | 1172 | 0.269 | 6 | 32, 96, 110, 35, 39, 3 | 6.89 |
| 8215 | 3934 | 72317 | 0.208, 0.499, 1.041, 1.874 | 3.75 | 3.11, 2.18, 3.22, 4.32 | 59 | 254 | 959 | 0.265 | 6 | 32, 96, 88, 25, 12, 1 | 5.83 |
| 8216 | 3590 | 81569 | 0.182, 0.421, 1.139, 2.330 | 5.54 | 3.16, 2.42, 5.32, 6.86 | 55 | 343 | 1310 | 0.262 | 6 | 32, 96, 129, 41, 41, 4 | 7.05 |
| 8217 | 3883 | 74237 | 0.204, 0.478, 1.037, 2.013 | 4.21 | 2.79, 2.56, 3.51, 5.53 | 50 | 292 | 1067 | 0.274 | 5 | 32, 96, 102, 36, 26, 0 | 5.86 |
| 8218 | 3058 | 68033 | 0.160, 0.412, 0.923, 1.890 | 4.59 | 2.69, 3.20, 3.42, 5.40 | 41 | 288 | 1109 | 0.260 | 6 | 32, 96, 95, 33, 28, 4 | 5.71 |
| 8219 | 3430 | 73010 | 0.176, 0.466, 0.975, 2.041 | 4.38 | 3.26, 2.12, 4.44, 5.79 | 53 | 309 | 1160 | 0.266 | 5 | 32, 96, 107, 37, 36, 1 | 6.13 |
| 8220 | 4273 | 84271 | 0.217, 0.600, 1.208, 2.192 | 3.65 | 3.31, 2.88, 4.66, 5.36 | 66 | 323 | 1160 | 0.278 | 5 | 32, 96, 115, 41, 36, 3 | 7.72 |
| 8221 | 3513 | 64731 | 0.185, 0.410, 0.898, 1.748 | 4.26 | 2.69, 2.80, 2.91, 4.87 | 47 | 250 | 953 | 0.262 | 5 | 32, 96, 85, 20, 16, 1 | 5.37 |
| 8222 | 3521 | 88972 | 0.186, 0.501, 1.362, 2.404 | 4.80 | 2.90, 3.40, 5.10, 5.53 | 49 | 332 | 1181 | 0.281 | 5 | 32, 96, 134, 41, 28, 1 | 7.66 |
| 8223 | 3170 | 46472 | 0.166, 0.327, 0.598, 1.234 | 3.78 | 2.39, 2.08, 2.72, 4.55 | 40 | 208 | 788 | 0.264 | 5 | 32, 94, 55, 21, 5, 1 | 3.78 |
| 8224 | 3883 | 67154 | 0.205, 0.453, 0.877, 1.837 | 4.05 | 3.36, 2.17, 3.35, 5.49 | 59 | 285 | 1091 | 0.261 | 5 | 32, 96, 90, 39, 28, 0 | 5.66 |
| 8225 | 3857 | 78848 | 0.198, 0.509, 1.141, 2.093 | 4.11 | 3.27, 2.96, 4.35, 6.13 | 58 | 314 | 1142 | 0.275 | 6 | 32, 96, 115, 42, 27, 2 | 6.62 |
| 8226 | 3568 | 62510 | 0.182, 0.460, 0.851, 1.645 | 3.58 | 3.31, 2.33, 3.70, 4.52 | 56 | 265 | 1085 | 0.244 | 6 | 32, 96, 75, 32, 26, 4 | 5.39 |

FULL eighth slopes (`E1..E8`, strictly increasing on 16/16 seeds):
- 8211: `0.08, 0.25, 0.35, 0.45, 0.62, 0.95, 1.35, 1.72`
- 8212: `0.06, 0.27, 0.41, 0.60, 0.92, 1.30, 1.91, 2.26`
- 8213: `0.07, 0.32, 0.39, 0.50, 0.73, 0.97, 1.49, 1.88`
- 8214: `0.05, 0.29, 0.43, 0.57, 0.93, 1.42, 1.87, 2.39`
- 8215: `0.10, 0.29, 0.40, 0.61, 0.88, 1.23, 1.65, 2.10`
- 8216: `0.06, 0.28, 0.36, 0.48, 0.88, 1.43, 2.00, 2.63`
- 8217: `0.09, 0.28, 0.40, 0.58, 0.88, 1.18, 1.81, 2.21`
- 8218: `0.05, 0.25, 0.30, 0.53, 0.76, 1.08, 1.65, 2.15`
- 8219: `0.05, 0.28, 0.39, 0.53, 0.78, 1.17, 1.77, 2.27`
- 8220: `0.11, 0.31, 0.53, 0.69, 0.97, 1.47, 1.98, 2.41`
- 8221: `0.08, 0.26, 0.31, 0.52, 0.73, 1.06, 1.46, 2.03`
- 8222: `0.08, 0.27, 0.39, 0.64, 1.04, 1.66, 2.19, 2.63`
- 8223: `0.06, 0.24, 0.27, 0.39, 0.50, 0.71, 0.94, 1.53`
- 8224: `0.08, 0.29, 0.39, 0.52, 0.70, 1.06, 1.59, 2.09`
- 8225: `0.08, 0.29, 0.43, 0.60, 0.91, 1.39, 1.80, 2.40`
- 8226: `0.06, 0.28, 0.39, 0.54, 0.68, 1.02, 1.37, 1.91`

### FEED

| seed | `C(T0)` | `C(T1)` | `s1, s2, s3, s4` | `Q4/Q2` | `k1, k2, k3, k4` (`×10^-3`) | `K*(T0)` | `K*(T1)` | `Reach(T1)` | `frac` | `maxL` | `mono` | `>1.2x` |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 8211 | 1525 | 15692 | 0.073, 0.221, 0.238, 0.250 | 1.13 | 1.61, 0.28, 0.33, 0.07 | 28 | 42 | 173 | 0.243 | 3 | yes | no |
| 8212 | 1732 | 17190 | 0.081, 0.241, 0.254, 0.269 | 1.12 | 1.70, 0.14, 0.36, 0.18 | 32 | 47 | 185 | 0.254 | 2 | yes | no |
| 8213 | 1871 | 17715 | 0.091, 0.240, 0.267, 0.288 | 1.20 | 1.53, 0.68, 0.20, 0.00 | 31 | 47 | 182 | 0.258 | 2 | yes | yes |
| 8214 | 1555 | 16600 | 0.074, 0.231, 0.249, 0.275 | 1.19 | 1.48, 0.44, 0.23, 0.36 | 30 | 48 | 200 | 0.240 | 3 | yes | no |
| 8215 | 2317 | 17592 | 0.114, 0.237, 0.263, 0.270 | 1.14 | 1.89, 0.20, 0.12, 0.14 | 35 | 44 | 173 | 0.254 | 3 | yes | no |
| 8216 | 1813 | 17470 | 0.083, 0.257, 0.255, 0.277 | 1.08 | 1.70, 0.36, 0.00, 0.42 | 33 | 48 | 203 | 0.236 | 3 | no | no |
| 8217 | 1559 | 16360 | 0.069, 0.228, 0.254, 0.260 | 1.14 | 1.50, 0.28, 0.22, 0.13 | 30 | 43 | 173 | 0.249 | 2 | yes | no |
| 8218 | 1691 | 16308 | 0.076, 0.237, 0.241, 0.257 | 1.09 | 1.72, 0.14, 0.10, 0.07 | 33 | 41 | 173 | 0.237 | 3 | yes | no |
| 8219 | 1456 | 16088 | 0.074, 0.228, 0.254, 0.256 | 1.12 | 1.59, 0.22, 0.25, 0.32 | 25 | 47 | 191 | 0.246 | 2 | yes | no |
| 8220 | 1896 | 16995 | 0.092, 0.247, 0.245, 0.266 | 1.08 | 1.61, 0.11, 0.08, 0.40 | 34 | 47 | 191 | 0.246 | 2 | no | no |
| 8221 | 1791 | 16120 | 0.089, 0.223, 0.243, 0.250 | 1.12 | 1.64, 0.24, 0.17, 0.05 | 29 | 39 | 161 | 0.242 | 2 | yes | no |
| 8222 | 1533 | 16591 | 0.072, 0.232, 0.254, 0.262 | 1.13 | 1.45, 0.23, 0.13, 0.20 | 29 | 44 | 179 | 0.246 | 3 | yes | no |
| 8223 | 1270 | 15159 | 0.058, 0.218, 0.238, 0.244 | 1.12 | 1.19, 0.32, 0.12, 0.07 | 25 | 38 | 158 | 0.241 | 2 | yes | no |
| 8224 | 1822 | 18736 | 0.086, 0.265, 0.290, 0.292 | 1.10 | 1.61, 0.36, 0.11, 0.04 | 32 | 49 | 200 | 0.245 | 3 | yes | no |
| 8225 | 1762 | 17138 | 0.080, 0.249, 0.260, 0.269 | 1.08 | 1.86, 0.31, 0.06, 0.22 | 34 | 44 | 176 | 0.250 | 2 | yes | no |
| 8226 | 1391 | 16212 | 0.062, 0.229, 0.248, 0.271 | 1.18 | 1.45, 0.26, 0.36, 0.14 | 29 | 47 | 191 | 0.246 | 2 | yes | no |

### FROZEN and WIPE

| seed | FROZEN `C(T1)` | FROZEN `s2, s3, s4` | FROZEN `Q4/Q2` | WIPE `C(T1)` | WIPE `s2, s3, s4` | WIPE `Q4/Q2` | WIPE `formed` |
|---|---|---|---|---|---|---|---|
| 8211 | 1980 | 0.024, 0.027, 0.024 | 0.98 | 10560 | 0.131, 0.132, 0.118 | 0.90 | 1238 |
| 8212 | 2140 | 0.027, 0.026, 0.028 | 1.02 | 12396 | 0.170, 0.143, 0.151 | 0.89 | 1448 |
| 8213 | 1862 | 0.024, 0.023, 0.020 | 0.86 | 11924 | 0.162, 0.141, 0.122 | 0.75 | 1479 |
| 8214 | 1941 | 0.025, 0.023, 0.025 | 1.00 | 11262 | 0.168, 0.125, 0.121 | 0.72 | 1379 |
| 8215 | 2063 | 0.026, 0.026, 0.026 | 1.01 | 13896 | 0.179, 0.161, 0.179 | 1.00 | 1611 |
| 8216 | 2055 | 0.025, 0.025, 0.026 | 1.03 | 11310 | 0.142, 0.139, 0.139 | 0.98 | 1339 |
| 8217 | 2044 | 0.025, 0.025, 0.027 | 1.05 | 12518 | 0.169, 0.147, 0.137 | 0.81 | 1404 |
| 8218 | 2003 | 0.025, 0.024, 0.025 | 0.98 | 10687 | 0.147, 0.124, 0.121 | 0.82 | 1214 |
| 8219 | 2055 | 0.026, 0.028, 0.024 | 0.89 | 10638 | 0.134, 0.138, 0.114 | 0.85 | 1227 |
| 8220 | 2021 | 0.027, 0.025, 0.023 | 0.86 | 13723 | 0.200, 0.156, 0.156 | 0.78 | 1636 |
| 8221 | 2027 | 0.023, 0.026, 0.028 | 1.18 | 11836 | 0.142, 0.145, 0.160 | 1.13 | 1335 |
| 8222 | 2015 | 0.027, 0.025, 0.026 | 0.98 | 11478 | 0.154, 0.134, 0.130 | 0.85 | 1318 |
| 8223 | 2010 | 0.025, 0.026, 0.025 | 1.02 | 9645 | 0.122, 0.120, 0.102 | 0.83 | 1095 |
| 8224 | 2145 | 0.031, 0.027, 0.026 | 0.86 | 13072 | 0.169, 0.160, 0.146 | 0.86 | 1574 |
| 8225 | 2014 | 0.025, 0.025, 0.025 | 0.99 | 12054 | 0.159, 0.143, 0.142 | 0.90 | 1344 |
| 8226 | 2023 | 0.024, 0.025, 0.026 | 1.05 | 10710 | 0.140, 0.129, 0.118 | 0.84 | 1298 |

### NOINHERIT and SHUFFLE (per-world exercise evidence)

| seed | NI `C(T1)` | NI `Q4/Q2` | NI `formed` | NI `expired` | NI `K*(T1)` | SH `C(T1)` | SH `Q4/Q2` | SH `formed` | SH `shufLaws` | SH `scrambledUses` |
|---|---|---|---|---|---|---|---|---|---|---|
| 8211 | 2202 | 0.92 | 154 | 76 | 2 | 2212 | 0.95 | 153 | 70 | 1,124,372 |
| 8212 | 2525 | 0.93 | 199 | 107 | 2 | 2507 | 1.01 | 198 | 106 | 1,156,106 |
| 8213 | 2118 | 0.87 | 145 | 71 | 0 | 2078 | 0.86 | 148 | 70 | 1,059,683 |
| 8214 | 2340 | 1.06 | 188 | 107 | 2 | 2314 | 0.93 | 203 | 104 | 1,361,785 |
| 8215 | 2411 | 0.86 | 193 | 101 | 4 | 2414 | 0.94 | 197 | 114 | 1,388,107 |
| 8216 | 2375 | 1.03 | 194 | 112 | 2 | 2343 | 1.07 | 170 | 94 | 1,208,983 |
| 8217 | 2507 | 1.01 | 218 | 118 | 1 | 2378 | 0.98 | 202 | 114 | 1,631,122 |
| 8218 | 2110 | 0.97 | 144 | 42 | 2 | 2092 | 0.93 | 135 | 46 | 754,676 |
| 8219 | 2154 | 0.91 | 133 | 53 | 1 | 2166 | 0.87 | 121 | 44 | 575,096 |
| 8220 | 2585 | 0.79 | 239 | 138 | 3 | 2381 | 0.80 | 216 | 112 | 1,645,910 |
| 8221 | 2301 | 1.21 | 161 | 86 | 1 | 2319 | 1.14 | 180 | 85 | 1,380,741 |
| 8222 | 2585 | 1.01 | 253 | 139 | 4 | 2488 | 0.92 | 222 | 127 | 1,958,036 |
| 8223 | 2333 | 1.02 | 171 | 95 | 1 | 2338 | 0.94 | 172 | 85 | 1,193,497 |
| 8224 | 2519 | 0.78 | 213 | 108 | 1 | 2519 | 0.90 | 205 | 117 | 1,426,324 |
| 8225 | 2346 | 0.95 | 195 | 100 | 1 | 2311 | 1.03 | 186 | 101 | 1,807,401 |
| 8226 | 2134 | 1.06 | 138 | 50 | 0 | 2111 | 1.11 | 119 | 41 | 541,717 |
