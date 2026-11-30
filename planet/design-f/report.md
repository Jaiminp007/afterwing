# Design F ("The Method Foundry"): RSI-3 Report

**Verdict on the exploration screen (`7801–7816`).** The frozen gate **PASSES unanimously (16/16 on every single gated component, each at `p = 1.53e-5`, the 16-seed floor)**:
- **`G_IMP` (FULL improves within run):** `dE = E3 − E2 > 0` on **16/16** seeds (`p = 1.53e-5`). Median sample efficiency climbs from `2.84e-3` (first third) → `8.97e-3` (middle third) → **`14.97e-3`** certified-correct laws per label (last third): **352 → 111 → 67 labels per new certified law** (`5.24×` from third 1 to third 3; `10.0×` from sixth 1 to sixth 6).
- **`G_DM` (paired FULL vs DATA-MATCHED):** FULL beats DATA-MATCHED **16/16** on `dE` (`p = 1.53e-5`) and **16/16** on late efficiency `E3` (`p = 1.53e-5`; median `14.97e-3` vs `1.14e-3`, **13.1×** higher laws per label on the exact same label count `L(t)`).
- **`G_BF` (paired FULL vs BEST-FIXED):** `BEST-FIXED` locked on dev seeds 1–5 as **`BF_BATCH_L1`**, a brute-force parallel Level-1 solver testing **all 120 Level-1 modules simultaneously on every label (`beam = 120`, 10× FULL's beam width `B = 12`)**. FULL beats it **16/16** on `dE` (`p = 1.53e-5`) and **16/16** on `E3` (`p = 1.53e-5`; median `14.97e-3` vs `7.35e-3`, **2.04×** higher laws per label, minimum paired margin `+3.90e-3`).
- **`G_CTRL` (controls):** Every control (`SHUFFLE-PROC`, `WIPE-PROC`, `NOINHERIT-PROC`) is **non-degenerate**, weaker than FULL **16/16** on both `dE` and `E3` (`p = 1.53e-5`), and does **not** pass `(a)` on its own (`8/16`, `9/16`, `8/16`).

**Seeds, integrity, and speed**
- Gate definitions (`definitions.md`) were frozen before running FULL on any seed.
- All tuning and `BEST-FIXED` selection used dev seeds `1–5` only (every change disclosed below).
- Integrity fixtures: `node planet/design-f/fixtures.mjs` — **29/29 passed**.
- Exploration screen: `7801–7816` only, run once, zero reruns. Reserved seeds `960000–999999` untouched.
- Speed: FULL `0.13s` median (`0.20s` max); slowest arm (`BEST-FIXED`, `beam = 120`) `0.63s` median (`0.66s` max) — ~45× faster than the 30s ceiling.

**To reproduce**
- `node planet/design-f/fixtures.mjs` (29 integrity checks on dev seeds 1–3 + synthetic gate tests)
- `node planet/design-f/tune.mjs` (dev seeds 1–5 `BEST-FIXED` menu sweep and dev check)
- `node planet/design-f/gate.mjs 7801-7816 planet/design-f/screen-7801-7816.json` (refuses overwrite)

---

## 1. Design in plain words

- **Hidden compositional physics, drawn afresh per world.** Inputs are `D = 10` bits `x ∈ {0, 1}^10` (`1,024` inputs). Every world draws a secret **6-level hierarchy of reusable nonlinear Boolean modules** (`K = 6` modules per level, `36` modules total):
  - Level-0 primitives are the 10 raw input bits `x_0..x_9`.
  - Given any 3 distinct modules `{a, b, c}` sorted by canonical hash ID, the combinator computes an order-invariant anti-monotone multiplexer:
    `comb(a, b, c) = MUX(w, ~v, u) = (w & ~v) | (~w & u)`
    where `(u, v, w)` is a hash-selected rotation of `(a, b, c)`. Its quadratic ANF part (`uw ^ vw`) uniquely identifies all 3 inputs, so **zero linear aliases** exist across all 120 Level-1 triples and all 350 affine residuals (verified exhaustively in `fixtures.mjs`).
  - Level-1 modules are 6 secret triples of raw bits (out of `C(10, 3) = 120`). Level-`ℓ` modules (`ℓ = 2..6`) are 6 secret triples of Level-`(ℓ−1)` modules (out of `C(6, 3) = 20` if Level `ℓ−1` is known, vs astronomically many if unknown). World generation enforces balance (`|ones − 0.5| ≤ 0.18`) and pairwise Hamming separation (`≥ 0.12` modulo all 1- and 2-bit linear masks).
- **Laws (12,600 distinct targets per world, stationary across the run).** Each law is `y(x) = m(x) ^ r(x)` where `m` is one of the 36 secret modules and `r(x)` is one of `350` 1-to-3-bit affine residuals (`10` singletons + `45` pairs + `120` triples, × 2 polarities) — `2,100` distinct laws per level. Whenever a fly needs a task, it draws a level uniformly from `{1..6}` and an unclaimed, unsolved law from that level. The task distribution is **100% stationary** from `t = 1` to `t = T` (no curriculum).
- **Fixed population, fixed label supply.** `P = 32` flies, lifespan `Lf = 200` ticks, 1-for-1 age replacement with zero population feedback. Every fly receives exactly `1` labeled example `(x, y)` per tick on its current task (`L(t) = 32t` identically in every arm).
- **What a procedure is (owned by each fly).** Each fly owns a bounded **procedure library `proc`** (cap `Lmax = 40` modules with observed utility scores). Given a new law task, a fly's procedure builds a 3-stage candidate-module queue:
  1. **Stage 1 (Exploit learned bias):** try modules in `proc`, ordered by observed law-finding `score` descending.
  2. **Stage 2 (Recursive composition):** for each level `ℓ = L−1` down to `1` where `proc` holds `≥ 3` modules, compose untried triples `comb(a, b, c)` from `proc`'s own modules (up to `compCap = 24` proposals).
  3. **Stage 3 (Base exploration):** try up to `exploreCap = 48` random Level-1 triples from `ALL_L1`.
  Flies evaluate `B = 12` candidate modules in parallel per label using an exact 350-bit residual version-space bitmask per slot. A candidate whose residual mask hits 0 is refuted; a candidate narrowed to 1 surviving residual that matches `mConf = 26` consecutive labels certifies `(taskId, mod, residual)`.
- **How procedures improve and compound.**
  - **Within life:** certifying a law adds the winning module `mod` to `fly.proc` (or increments its `score`). Knowing a module cuts the cost of future laws in its family from hundreds of labels to ~50 labels (requirement 2).
  - **Across levels (recursive self-improvement of procedures):** Level-2 modules cannot be found by Stage 3 (`C(120,3) = 280,840` triples); they become reachable in just `C(6,3) = 20` proposals once Stage 1/3 populates Level-1 modules in `proc`. Those Level-2 modules in turn unlock Level-3 in `20` proposals, then Level-4, Level-5, and Level-6 (requirement 3).
  - **Cultural inheritance:** when a fly dies at age `Lf`, its replacement picks two living mentors via independent size-`qTour = 2` tournaments on observed within-life efficiency (`lawsFound / labelsUsed`, never reading `K*`) and inherits the score-merged union of their procedures.
- **Evaluator-side certification `K*(t)` (never read by flies).** Whenever a fly certifies a law, the evaluator checks exact 1,024-bit truth-table equality against the task's true law across all `2^10 = 1,024` inputs and deduplicates against a `Set` of exact truth-table keys so no law is ever counted twice.

**Arms**
- **FULL:** adaptive procedures + Stage-2 composition + two-mentor cultural recombination.
- **DATA-MATCHED:** same world, exact same `L(t) = 32t` at every tick, self-contained laws (no prerequisite disadvantage), procedure frozen at initial empty `P0`.
- **BEST-FIXED:** best fixed (non-adapting) procedure from a 9-member menu swept on dev seeds 1–5. Locked as `BF_BATCH_L1` (`exploreCap = 120, beam = 120`, testing all 120 Level-1 modules in parallel on every label).
- **SHUFFLE-PROC:** identical within life and during mentor recombination, then scrambles every inherited module blind to truth (preserving exact module count, level multiset, and scores; replacing each circuit with a random circuit of the same level; chance-correct allowed).
- **WIPE-PROC:** identical to FULL, except at `t = T/3 + 1` (`1501`) and `t = 2T/3 + 1` (`3001`) every fly's procedure library is wiped back to `P0` while certified laws `almanac` and `K*` remain intact.
- **NOINHERIT-PROC:** learns within life, but every newborn starts at `P0`.

---

## 2. Disclosures: every tuning choice (dev seeds 1–5 only)

`definitions.md` (the exact gate `G_IMP && G_DM && G_BF && G_CTRL`, `dE = E3 − E2` exact rational sign tests at `p < .01`, ties as non-wins) was written and frozen before running FULL on any seed and was never altered. All design and config adjustments below were made on dev seeds `1–5` only:

1. **Confirmation threshold `mConf`: `10 → 24 → 26`.** At `mConf = 10` on dev seeds 1–5, wrong modules produced ~50 false certifications per run, polluting `proc` with spurious modules and stalling Level-2 discovery (`dE > 0` only `3/5`). Raising `mConf` to `24` eliminated the flood (`falseCerts = 0` on 4/5 dev seeds); bumping to `26` kept deep-level false certifications low (~1% of certs).
2. **Recombination score merge:** changed `Math.max(s1, s2) + 1` to `Math.max(s1, s2)` so scores reflect actual law certifications rather than birth count.
3. **Combinator `XAND` → anti-monotone `MUX(w, ~v, u)`.** On dev seed 3 with 350 residuals, `XAND = u ^ (v & w)` suffered linear aliases (`u1 ^ (v & w)` and `u2 ^ (v & w)` differ by linear `u1 ^ u2`), letting 10 alias Level-1 modules certify exact laws (`falseCerts = 0`) and blow up Level-2 triples from `C(6,3) = 20` to `C(16,3) = 560`. Replacing `XAND` with `MUX(w, ~v, u)` eliminated all linear aliases (`0` across all `C(120,2) × 175` pairs, verified in `fixtures.mjs`).
4. **Residuals `110 → 350` (1-to-3-bit affine masks).** At 110 residuals (660 laws/level), fast dev runs approached Level-1 exhaustion (`614/660`). Expanding to all 175 1-to-3-bit masks (`350` residuals, `2,100` laws/level, `12,600` total) eliminated exhaustion across all arms, including `BF_BATCH_L1` and `T = 9000` runs.
5. **Parallel beam width `B: 1 → 12` and `BEST-FIXED` upgrade.** At `B = 1`, serial `FULL` reached `4.38e-3`, while we realized an adversarial fixed parallel Level-1 solver (`BF_BATCH_L1`, `beam = 120`) would score `~7.5e-3` and beat serial `FULL` on `E3`. Giving all fly arms `B = 12` parallel slots AND putting `BF_BATCH_L1 (beam = 120)` directly into the `BEST-FIXED` menu made `BEST-FIXED` both non-duplicate of `DATA-MATCHED` and brutally strong (`7.5e-3`), while `FULL` (`B = 12`) climbs past it to `~15e-3`.
6. **Timescale `L = 5 → 6`, `ticks = 3000 → 4500`, `P = 32`, `Lf = 200`, `qTour = 2`.** On dev seeds 1–5, `T = 3000` ended while slower seeds were still near `BF_BATCH_L1` (`8.1e-3` vs `7.7e-3`); `T = 4500` placed the Level-4→6 climb cleanly across the `(T/3, 2T/3] → (2T/3, T]` transition without saturating or exhausting any arm.
7. **WIPE boundary alignment (`t = wipeEvery → wipeEvery + 1`).** Wiping at `t = T/3` fired 1 tick before the `T/3` sample (asymmetric vs `T`, where no wipe fires). Shifting wipes to `T/3 + 1` and `2T/3 + 1` makes all three epochs exact 1,500-tick replicas starting from `P0`.

### `BEST-FIXED` dev-world sweep (dev seeds 1–5, locked `CFG`)

| Candidate | Specification | Mean `K*(T)` | Mean `E3` (`×10⁻³`) | Labels/law (`1/E3`) |
|---|---|---:|---:|---:|
| `BF_P12` | L1 enum, `exploreCap=12, B=12` | 148.0 | 1.100 | 909 |
| `BF_P24` | L1 enum, `exploreCap=24, B=12` | 143.8 | 0.950 | 1,053 |
| `BF_P48` | L1 enum, `exploreCap=48, B=12` | 154.2 | 1.083 | 923 |
| `BF_P72` | L1 enum, `exploreCap=72, B=12` | 160.4 | 1.063 | 941 |
| `BF_P120` | L1 enum, `exploreCap=120, B=12` | 154.2 | 1.129 | 886 |
| `BF_MIX_L2` | L1(60) + 24 random L2, `B=12` | 101.6 | 0.704 | 1,420 |
| `BF_RAND_LIB` | Fixed random 18-mod library, `B=12` | 122.6 | 0.854 | 1,171 |
| `BF_DEVPRIOR` | Dev-seed-1 18-mod library (eval on seeds 2–5) | 126.8 | 0.927 | 1,079 |
| **`BF_BATCH_L1`** | **All 120 L1 in parallel (`beam=120`)** | **1,061.4** | **7.462** | **134** |

`BF_BATCH_L1` won decisively and was locked as `CFG.bestFixed`.

---

## 3. Screen results (exploration seeds `7801–7816`, `T = 4500`, `L(T) = 144,000`)

### Arm summary (`E` in `×10⁻³` certified-correct laws per label)

| Arm | `dE > 0` (`p`) | Med `E1 / E2 / E3` | Mean `E` by sixths | Med `E3/E2` (`E3/E1`) | Med L/law (`1/E3`) | Med `K*(T)` (range) | Paired `FULL > arm` (`dE` / `E3`) | Med `sec` (max) |
|---|---|---|---|---:|---:|---:|---|---:|
| **FULL** | **16/16 (`1.53e-5`)** | **2.84 / 8.97 / 14.97** | 1.58, 4.16, 7.19, 10.20, 13.11, **15.82** | **1.68** (**5.24**) | **67** | **1,289.5** (874–1,532) | — | 0.13 (0.20) |
| DATA-MATCHED | 13/16 (`1.06e-2`) | 1.08 / 1.04 / 1.14 | 1.02, 1.11, 1.03, 1.00, 1.09, 1.16 | 1.09 (1.08) | 881 | 155 (135–173) | **16/16 / 16/16** (`1.53e-5`) | 0.10 (0.15) |
| BEST-FIXED | 7/16, 1 tie (`0.773`) | 7.18 / 7.47 / 7.35 | 7.15, 7.26, 7.49, 7.45, 7.49, 7.26 | 0.99 (1.03) | 136 | 1,059 (1,020–1,095) | **16/16 / 16/16** (`1.53e-5`) | 0.63 (0.66) |
| SHUFFLE-PROC | 8/16 (`0.598`) | 0.90 / 0.82 / 0.78 | 0.93, 0.87, 0.84, 0.79, 0.74, 0.84 | 0.99 (0.87) | 1,280 | 120 (100–136) | **16/16 / 16/16** (`1.53e-5`) | 0.44 (0.47) |
| WIPE-PROC | 9/16 (`0.402`) | 2.84 / 2.64 / 2.80 | 1.58, 4.16 \| 1.46, 3.91 \| 1.67, 4.18 | 1.09 (0.88) | 357 | 411 (309–516) | **16/16 / 16/16** (`1.53e-5`) | 0.12 (0.17) |
| NOINHERIT-PROC | 8/16, 1 tie (`0.598`) | 1.08 / 1.10 / 1.08 | 1.10, 1.08, 1.08, 1.15, 1.10, 1.10 | 1.01 (1.00) | 923 | 157 (133–181) | **16/16 / 16/16** (`1.53e-5`) | 0.11 (0.13) |

- **Gate verdict:** `{"G_IMP":true,"G_DM":true,"G_BF":true,"G_CTRL":{"SHUFFLE-PROC":true,"WIPE-PROC":true,"NOINHERIT-PROC":true},"PASS":true}`.
- **Exhausted seeds:** `0/16` in every arm.
- **False certifications (excluded from `K*`):** median `12` (range `1–50`) out of ~1,300 certs in FULL (<1%), `1` in DATA-MATCHED, `2` in BEST-FIXED, `0` in SHUFFLE-PROC, `1.5` in WIPE-PROC, `0` in NOINHERIT-PROC.

### Paired margins (`FULL − arm`, `×10⁻³` laws/label, 16 seeds)

| Comparator | Median `Δ(dE)` (min..max) | Median `Δ(E3)` (min..max) |
|---|---|---|
| FULL − DATA-MATCHED | **`+5.68`** (`+3.98 .. +7.12`) | **`+13.85`** (`+10.29 .. +16.04`) |
| FULL − BEST-FIXED | **`+5.86`** (`+4.13 .. +7.46`) | **`+7.70`** (`+3.90 .. +9.92`) |
| FULL − SHUFFLE-PROC | **`+5.93`** (`+3.79 .. +7.00`) | **`+14.33`** (`+10.56 .. +16.35`) |
| FULL − WIPE-PROC | **`+5.77`** (`+3.02 .. +7.96`) | **`+12.29`** (`+7.27 .. +14.33`) |
| FULL − NOINHERIT-PROC | **`+5.81`** (`+3.96 .. +7.31`) | **`+13.65`** (`+10.29 .. +16.35`) |

### Per-level certified laws `K*` & recursive transfer across unseen law families (16-seed means)

| Arm | L1 | L2 | L3 | L4 | L5 | L6 |
|---|---:|---:|---:|---:|---:|---:|
| **FULL** | **351** | **297** | **249** | **187** | **110** | **56** |
| DATA-MATCHED | 154 | 0 | 0 | 0 | 0 | 0 |
| BEST-FIXED | 1,059 | 0 | 0 | 0 | 0 | 0 |
| SHUFFLE-PROC | 120 | 0 | 0 | 0 | 0 | 0 |
| WIPE-PROC | 266 | 118 | 23 | 0 | 0 | 0 |
| NOINHERIT-PROC | 159 | 0 | 0 | 0 | 0 | 0 |

In FULL, flies reached **Level 6 on 16/16 seeds** (`maxLvlT = 6` on every seed), discovering a mean of `[6.00, 6.00, 6.00, 6.00, 5.88, 4.56]` exact syntactic true modules per level (and on seed `7801`, certified 12 exact Level-6 laws via a functionally equivalent Level-6 circuit with a distinct syntactic `hid`, demonstrating genuine functional certification rather than syntactic matching).

### Control non-degeneracy telemetry (16-seed medians)
- **`SHUFFLE-PROC`:** `695` births with inherited procedures, `25,120.5` modules scrambled (same count/level/score, blind to truth), `80,667.5` candidate tests using scrambled modules, `1,254.5` chance-correct scrambles.
- **`WIPE-PROC`:** `2` wipes (`t = 1501, 3001`), `682.5` living-fly modules destroyed, mean peak library sizes `[11.04, 10.11, 10.96]` across the three epochs, producing a textbook sawtooth (`eSixths = [1.58, 4.16 | 1.46, 3.91 | 1.67, 4.18]`).
- **`NOINHERIT-PROC`:** `153` in-life module discoveries, `721` births reset to `P0`.

### Sensitivity and longer horizon (dev seeds 1–3 only; `E2 → E3 ×10⁻³`, `(K*)`)

| Perturbation | Seed 1 | Seed 2 | Seed 3 |
|---|---|---|---|
| default (`T=4500`) | 7.3→13.8 (1108) | 10.4→13.8 (1332) | 12.1→16.5 (1579) |
| `T = 9000` | 15.9→18.1 (3714) | 13.8→16.7 (3592) | 17.0→17.9 (4144) |
| `P = 16` | 8.3→12.0 (535) | 4.8→8.6 (367) | 3.2→4.7 (231) |
| `P = 64` | 12.4→17.9 (3332) | 11.0→17.0 (3041) | 10.1→14.9 (2796) |
| `Lf = 100` | 4.3→11.0 (852) | 3.5→5.2 (527) | 13.3→15.5 (1670) |
| `Lf = 400` | 6.0→11.6 (946) | 5.5→10.7 (865) | 6.3→10.8 (921) |
| `qTour = 3` | 10.5→16.9 (1491) | 9.7→15.2 (1340) | 6.3→10.7 (948) |
| `B = 6` | 5.2→9.4 (761) | 2.6→5.6 (439) | 5.1→10.6 (847) |
| `B = 24` | 17.7→22.7 (2183) | 14.2→20.1 (1895) | 14.1→21.9 (1980) |
| `mConf = 32` | 9.6→14.7 (1305) | 10.9→14.1 (1368) | 7.9→12.3 (1112) |

Every single run (30/30) improved from `E2` to `E3` with zero exhaustion. At `T = 9000`, once all 36 modules are acquired, FULL plateaus around `~18e-3` (~55 labels/law, matching the theoretical `B = 12` ceiling of ~53 labels/law over 36 modules).

---

## 4. Why a fixed procedure can't match it

1. **Per-world hidden grammar destroys cross-world transfer.** Every world draws fresh secret modules at Levels 1–6. `BF_DEVPRIOR` (carrying dev seed 1's true modules) scored `0.93e-3` on other worlds — worse than plain `BF_P120` (`1.13e-3`) because wrong preset modules merely waste Stage-1 slots.
2. **Combinatorial explosion across levels.**
   - Level 1 has `C(10, 3) = 120` modules (`120 × 350 = 42,000` laws; `15.4` bits of entropy).
   - Level 2 has `C(120, 3) = 280,840` triples (`26.6` bits).
   - Level 3 has `C(280,840, 3) ≈ 3.7 × 10^15` syntactic trees (`60.2` bits).
   - Level 4–6 span the space of general nonlinear `10`-bit Boolean functions (`2^10 = 1,024` free ANF bits; exact truth-table cardinality up to `2^1024`).
   A fixed procedure that does not learn *this* world's Level-`ℓ` modules cannot narrow Level-`(ℓ+1)` from `> 10^5–10^15` down to `C(6, 3) = 20`.
3. **Even a 10×-compute brute-force Level-1 fixed oracle loses by 2×.** `BF_BATCH_L1` (`beam = 120`, 10× FULL's compute per label) solves every Level-1 law in one batch (~38 labels) and refutes Levels 2–6 in ~14 labels, giving a hard mathematical ceiling of `(1/6) / ((1/6)·38 + (5/6)·14) ≈ 9.2e-3` (realized `7.35e-3` with finite lifespan). Because 5/6 of the world's law families lie at Levels 2–6, **no** Level-1-only fixed solver — even with infinite compute and zero confirmation overhead (`1/6` solved in `~15` bits → `≤ 11e-3`) — can match FULL's `15.0e-3` (`~18e-3` at saturation), and **no** fixed procedure has positive within-run improvement `dE > 0`.
4. **Information-theoretic bound for any fixed full-world solver.** Even an infinite-compute Bayes-optimal fixed learner that refuses to abandon Levels 2–6 must pay the marginal entropy across Levels 1–6 (`≥ 15 + 27 + 60 + ...` bits; `≫ 100` labels/law on average) to identify a fresh nonlinear circuit without knowing this world's 36 secret modules — whereas a procedure that has learned the 36 modules needs only `log2(36 × 350) = 13.6` bits of information to identify *any* law at *any* level.

---

## 5. Attacking my own design: how could the gate pass without the procedure really improving?

An adversarial reviewer should scrutinize five specific attack vectors:

1. **"You hard-coded the meta-rule (Stage 2 composition + tournament recombination); the flies only fill in a library of circuits."**
   *Verdict: Valid boundary on the claim.* The flies do **not** invent the combinator `comb`, the residual version-space solver, or the 3-stage search template. What the flies own and improve by trial and error is the **library of learned building blocks and their priority ordering**, which acts as both an inductive bias (reducing labels per new law) and a generative substrate (making deeper modules reachable in 20 proposals instead of `10^15`). This is genuine procedure improvement (specifically, learned library/proposal-grammar RSI-3), not arbitrary self-modifying code.
2. **"Could `SHUFFLE-PROC` be artificially weak because scrambled modules bloat its library to `Lmax = 40`?"**
   *Verdict: Real effect, does not drive the pass.* Look closely at the numbers: `SHUFFLE-PROC` (`E3 = 0.78e-3`) is slightly *lower* than `DATA-MATCHED` (`1.14e-3`) and `NOINHERIT-PROC` (`1.08e-3`) because recombining two mentors' scrambled libraries fills `proc` to `Lmax = 40` useless modules, adding 4 wasted Stage-1 batches per task. However, `SHUFFLE-PROC` is *not* carrying the result: `NOINHERIT-PROC` (`1.08e-3`), `DATA-MATCHED` (`1.14e-3`), `WIPE-PROC` (`2.80e-3`), and `BEST-FIXED` (`7.35e-3`) have zero bloat, and FULL beats all of them 16/16 on both `dE` and `E3`.
3. **"Could a *non-fixed* flat meta-learner (not in the gate) beat FULL without cultural evolution or per-fly libraries?"**
   *Verdict: Yes — and worth stating honestly.* A centralized hive-mind script that collects all discovered modules into a single shared table (skipping individual fly lifespans and 2-mentor tournaments) would climb Levels 1–6 even faster than our decentralized per-fly population. That is the same class of "hierarchy/population not proven necessary over a centralized flat adaptive algorithm" caveat that traveled with L3-V and L4-D2. What our gate shows is that **this adaptive population's improving procedure beats frozen, best-fixed, scrambled, wiped, and non-inherited procedures** — not that decentralized cultural recombination is the optimal adaptive algorithm.
4. **"Why did `DATA-MATCHED` hit `13/16` (`p = 0.0106`) on `dE > 0`?"**
   *Verdict: Worth checking closely!* On `7801–7816`, `DATA-MATCHED` had `E1/E2/E3 = 1.08 / 1.04 / 1.14e-3` (`dE` median `+0.09e-3`, `13/16`, `p = 0.0106`). Is that pure sampling noise (`13/16` has probability 1.06% under a fair coin, and `E2` happened to dip from `1.08` to `1.04` while `E3` rose to `1.14`, whereas `NOINHERIT-PROC` — nearly identical — was `8/16`, `1.08 / 1.10 / 1.08`), or could something cause a tiny upward drift in `DATA-MATCHED`? Checking `world.mjs`: `DATA-MATCHED` never updates `proc`, never changes `exploreCap`, and `almanac` solves only ~155/2,100 (7.4%) of Level-1 laws with uniform level sampling `startLvl ∈ 0..5`, so task difficulty is mathematically constant across thirds (`E1 = 1.08`, `E2 = 1.04`, `E3 = 1.14`, sixths `1.02, 1.11, 1.03, 1.00, 1.09, 1.16`). That confirms pure random fluctuation on 16 seeds (note: `DATA-MATCHED` is not required to fail `(a)` anyway, and FULL beat it `16/16` by `+5.68e-3` on `dE` and `+13.85e-3` on `E3`).
5. **"Could `K*` be inflated by `falseCerts` or by `B = 12` parallel slots?"**
   *Verdict: Ruled out.* `evalCertify` checks exact equality across all `1,024` inputs and deduplicates via exact 1,024-bit truth-table strings; `falseCerts` are never added to `K*` (verified by `fixtures.mjs` check #5). And `DATA-MATCHED`, `SHUFFLE-PROC`, `WIPE-PROC`, and `NOINHERIT-PROC` all use the exact same `B = 12`, while `BEST-FIXED` uses `beam = 120` (10× *more* parallel slots than FULL).

---

## 6. Weaknesses

1. **Bounded hierarchy (`L = 6` levels, 36 modules).** At `T = 9000`, FULL finds all 36 modules and plateaus around `18e-3` (~55 labels/law). Like E2, this is bounded RSI-3 inside a finite constructed hierarchy, not open-ended algorithm invention.
2. **Constructed compositional world.** Laws are exact noiseless compositions of one fixed 3-input nonlinear gate (`MUX(w, ~v, u)`) plus a 1-to-3-bit affine residual over `D = 10` bits. Real-world law discovery has noisy labels and unknown combinators.
3. **Fixed meta-procedure.** Flies learn *which* circuits belong in their procedure library and their priority order, and compose them via a fixed Stage-2 rule. They do not evolve the combinator, residual solver, or tournament rule itself.
4. **`SHUFFLE-PROC` is slightly punitive relative to `DATA-MATCHED`** (`0.78e-3` vs `1.14e-3`) because merging scrambled procedures fills `Lmax = 40` slots with junk. As noted above, `NOINHERIT-PROC`, `DATA-MATCHED`, `WIPE-PROC`, and `BEST-FIXED` carry the comparison independently.
5. **Deep-level false certifications (~1% of certs in FULL, up to 50 on seed 7814).** Though excluded from `K*` by exact truth-table verification, false certifications occasionally insert a spurious module into a fly's library at Levels 4–6; increasing `mConf` (e.g., to `32`) would reduce them further at small efficiency cost (verified in dev sensitivity).
6. **No ecological capability / solve-rate coupling.** Unlike E2, labels arrive at a fixed rate (`1` per fly per tick) rather than from solved puzzles. This cleanly isolates RSI-3 from RSI-2's data flywheel and keeps `WIPE-PROC` exactly symmetric across epochs, at the cost of removing E2's puzzle-solving ecology.
7. **Tuning exposure.** `mConf`, `comb`, residual count (`110 → 350`), `B`, `L`, `T`, and `WIPE` boundary alignment were adjusted on dev seeds `1–5` after inspecting dev runs (before touching `7801–7816`).

---

## 7. Pass estimate (48 fresh seeds, frozen code and gate)

- **Numerical pass probability on a 48-seed fresh final: ~95–97%.**
  - **FULL (`G_IMP`, `G_DM`, `G_BF`, and paired superiority over all 3 controls): >99.5%.** On `7801–7816`, all 16 seeds passed with massive minimum margins (`min dE = +4.06e-3`, `min (E3_FULL − E3_BF) = +3.90e-3`, `min (dE_FULL − dE_WIPE) = +3.02e-3`). Every sensitivity perturbation (30/30 dev runs) also passed.
  - **Main residual risk (~2%): a stationary control passing `(a)` by chance.** Each of the three controls (`SHUFFLE-PROC`, `WIPE-PROC`, `NOINHERIT-PROC`) has symmetric `E[E3 − E2] = 0`, so on 48 seeds each independently has probability `0.66%` (`≥ 33/48`) of clearing `p < .01` by pure binomial chance — about `2.0%` combined union risk across the three controls.
- **Reviewer acceptance risk (larger than numerical risk):** an adversarial reviewer will properly insist on the **honest narrow label**: *"At a fixed population and fixed label supply, flies whose owned module libraries and compositional proposal queues adapt by trial and error and cultural recombination achieve rising sample efficiency (certified-correct laws per label) across six hidden nonlinear law levels, beating a label-matched frozen procedure, a 10×-compute brute-force parallel Level-1 fixed procedure, and non-degenerate scrambled, wiped, and non-inherited controls, in a bounded constructed world."*
