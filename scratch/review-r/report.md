# Adversarial Pre-Freeze Review: Design R

**VERDICT: GO WITH REQUIRED CHANGES**

Do **not** freeze design R as currently written. While the core simulation, BigInt OLS/sign-test gate arithmetic, and replay determinism are clean, two substantive scientific issues and one validation soundness bug block freezing:

1. **Outcome-blind comparators (`SRCONLY`, `ALLGRANT`) are artificially handicapped** because `observe()` permanently discards all new labels for already-fitted sites. Giving `SRCONLY` or `ALLGRANT` a 2-line, zero-outcome-feedback contradiction check beats stock `FULL` **16/16 on both `D` and `A`** on Home and Estuary (and beats/ties `FULL` on `D` on Scree). Making `observe()` symmetrically revise on contradictory labels across all learning arms fixes the handicap while keeping the full gate passing on all three families.
2. **Stock `CLOCK`'s loss on `D` and `A` is driven by evenly spaced (linear) delivery**, not an unmatchable advantage of `FULL`: stock `CLOCK` already solves more attempts than `FULL` on 100% of seeds, and a fixed ramping curriculum `floor((t/T1)^p * N[i])` leaking **zero** `FULL` timing defeats `FULL` on `D` (`p=3`: 0/16 across all three families) and defeats/ties `FULL` on **both `D` and `A`** on Home (`p=3.8` and `p=4`) and Scree (`p=3`). This requires narrowing the frozen claim and reporting a ramping clock descriptively (respecting the frozen bar in `docs/FLY_RSI_GOALS.md`).
3. **`validate.mjs` fails to catch order-dependent stateful forests**, proven below with a counterexample that passes validation while silently giving different arms different frequency maps on the same seed.
4. **Freeze infrastructure (`planet/final-r.mjs`, `planet/design-r/frozen.json`), guard tests, and minor `blind/r-draw-brief.md` de-steering** are still missing or incomplete.

---

## Required Changes Before Freeze

1. **Make `observe()` symmetrically revise held fits on contradictory labels across all learning arms** (`planet/design-r/world.mjs:84-88`, `planet/design-r/definitions.md:19`).
   - When `observe(p, id, level, x, y, t)` receives `(x, y)` for a held fit `n` (`n.a !== undefined`) with `mod(n.a * x + n.b) !== y`, remove `n`, increment a `contradictions` counter, and store `{ x, y }` as the first point of a fresh refit (if `n.a === undefined && n.x === x`, refresh `n.y = y`).
   - Update the notebook conservation invariant (`world.mjs:202`) to `held === sum(fitsPerPlot) - erasedFits - refutations - contradictions`, keeping `refutations === 0` for `!seesOutcome`.
   - Document (or eliminate) the minor `FEED`/`VMFEED` edge case (`world.mjs:167, 185-191`) where an external grant on the exact tick a parent is refuted still ingests a shifted child label from that refuted parent.
2. **Fix `validate.mjs` to enforce site-order independence and probe deep branches** (`planet/design-r/validate.mjs:18-36`).
   - Build the BFS site list from instance `f`, then query a fresh instance `g` in **reversed (or deterministically permuted) site order** for `root`, `fanout`, `child`, `frequency`, and `law` (with reversed epoch order).
   - Add a deep-branch walk (e.g., following child `0` and child `fan - 1` down to leaf or level 20) so high-fanout families cannot hide integer overflow past BFS level 3.
   - Add a negative fixture in `check.mjs` confirming that a per-instance memoized stateful PRNG forest is rejected by `validate.mjs`.
3. **Add `planet/final-r.mjs` and `planet/design-r/frozen.json`, and harden seed/gate guards** (`planet/design-r/world.mjs:130`, `stage.mjs:10-13`, `gate.mjs:68-82`, `check.mjs`).
   - Implement `planet/final-r.mjs` following `planet/final-m7.mjs` (clean git tree, sha256 checks against `frozen.json` covering `world.mjs`, `gate.mjs`, `stage.mjs`, `validate.mjs`, `definitions.md`, and `blind/r-draw-brief.md`; machine-wide and remote stage records; `runId` and result-byte sha256 binding; Stage B pass prerequisite for each final; structural validation of each blind family; honoring `docs/FLY_RSI_GOALS.md:1149` so blind draws still run and are reported even if home fails).
   - Trim `R_RUN_ID` in `stage.mjs:10`: `const runId = (process.env.R_RUN_ID || '').trim() || null;`.
   - In `gate.mjs:68-82`, assert `r.bands === r.traj.at(-1)[3]`, `r.bandSlots === CFG.flies * CFG.frequencies`, `r.k === r.traj.at(-1)[2]`, `r.cap === r.traj.at(-1)[1]`, and validate `Array.from(r.depthFits)` as non-negative safe integers.
   - Add negative guard tests in `check.mjs` confirming `world.mjs` and `stage.mjs` reject seeds in `960000–999999` without `registered: true` / `R_RUN_ID` (verifying the thrown `RangeError` before any simulation starts).
4. **De-steer and clarify `blind/r-draw-brief.md`** (`blind/r-draw-brief.md:22, 24`).
   - Line 24: replace the leading example *"For example, a local disturbance may be shared among neighbors, or one site's tuning may change independently of the next"* (which echoes Home's post-pilot basin design) with a balanced, symmetric list of drift patterns (e.g., uniform across sites, varying by depth, spatially clustered or independent, rare or frequent shifts, periodic or irregular) or remove concrete examples.
   - Line 22: remove *"A wrong response is detectable on the attempt but does not reveal the correct law"* (describes the learner's feedback channel, not needed to author `createForest`; keep the phase-reference measurement formula required by `docs/FLY_RSI_GOALS.md:1135`).
   - Line 24: clarify *"deep and open-ended on the scale of the run"* without leaking gate thresholds — state that each plot's forest should contain many more sites than an 80,000-tick lineage can visit (e.g., deep enough to offer tens of thousands of distinct sites per plot, while allowing finite branches, dead-end leaves, and a safe address ceiling).
5. **Freeze the honest narrow claim and mandatory disclosures** (`planet/design-r/definitions.md:33-35, 55`).
   - State explicitly that `CLOCK` tests against a **constant-rate (evenly spaced)** breadth-first curriculum, not against ramping fixed curricula or total solves; report a fixed ramping curriculum (e.g., `CLOCK_CUBE`, `(t/T1)^3`) descriptively alongside the gated linear `CLOCK`.
   - State explicitly the inlining limit (fixed code, 289 affine functions, 80k horizon, 16-fly ceiling) and disclose that Home's exposed/sheltered basin split was introduced after pilot seed 5 lost to linear `CLOCK`.
6. **Re-screen the amended design once on fresh exploration seeds before freezing** (outside `960000–999999`, e.g., 48 home seeds in `8917–8964` plus 16 seeds on both toy families).
   - Under symmetric contradiction revision, `FULL_CONTR` vs `ALL_CONTR` on Home `D` tightened to `14/16` on `8901–8916` (median `0.80655` vs `0.78397`). Verify margin stability at `n = 48` before locking `frozen.json` and spending registered banks `983001–983048` / `983101–983148`.

---

## Detailed Findings

### 1. Correctness Audit (`world.mjs`, `gate.mjs`, `stage.mjs`, `validate.mjs`, `check.mjs`)

**Verified sound (no false-PASS bug found in core scoring or simulation):**
- **Exact arithmetic (`gate.mjs:3-41`)**: `slope()` computes exact `BigInt` OLS with intercept (`den = n * xx - x * x > 0n`); `sub()` preserves positive denominators so sign comparisons on `D`, `A`, `order`, `ratio`, and paired differences are exact with zero floating-point rounding. `audit.mjs` independently verified all four saved exploration archives (`explore-home48`, `explore-home`, `explore-estuary`, `explore-scree`) with zero discrepancies.
- **Sign test (`gate.mjs:17-27`)**: Exact binomial upper tail via integer recurrence `c = c * (n - i) / (i + 1n)`, ties (`x === 0n`) counted as non-wins and retained in `n`, strict `upper * 100n < den` (`p < 0.01`; `33/48` passes, `32/48` fails).
- **Pairing and sample windows (`gate.mjs:29-63`)**: `score()` enforces exact `800` samples at `100, 200, ..., 80000`. Quarters are exact 200-sample windows `(0,20000]`, `(20000,40000]`, `(40000,60000]`, `(60000,80000]`. `late` compares `(70000,80000]` minus `(60000,70000]`. `verdict()` rejects duplicate/missing arm-seed rows and pairs strictly by `seeds[i]`.
- **`K` census and phase-reference formula (`world.mjs:117-127, 147, 163-165, 189`)**: `epoch = Math.floor((t - 1) / 1000)` spans `0..79`. `census()` checks both coefficients `[a, b]` against `forest.law(r.id, epoch)` and counts distinct occupied bands `bk.bands.size`. `delta = mod((a - source.a) * x + b - source.b)` and `py = (a * px + b + delta) % 17` exactly match `definitions.md:14`.
- **Budget, wiping, inheritance, matching (`world.mjs:149-204`, `gate.mjs:73-82`)**: Every arm executes `16 * 80000 = 1,280,000` attempts consuming the identical exogenous ticket and feed streams. `WIPE` clears before `5001, 10001, ..., 75001` (4 complete 5k cycles per 20k quarter, no phase artifact). `NOINHERIT` clears before the newborn's attempt on `t === nextBirth` (`inheritedUses === 0`). `VMFEED` per-plot grant totals and `CLOCK` per-plot fit totals match `FULL` plot-by-plot and are checked in `verdict()`. `(b)` keeps refuted sites in `ever` while subtracting their `fan` from `reachable` — conservative against `FULL`.
- **Seed guard (`world.mjs:130`, `stage.mjs:10-13`)**: `world.mjs:130` rejects `960000..999999` unless `opts.registered === true` (strict). `stage.mjs:11` correctly checks interval overlap (`lo <= 999999 && hi >= 960000`) and enforces `hi - lo + 1 === 48` when `R_RUN_ID` is set.

**Defects found:**
1. **Soundness bug in `validate.mjs:18-36` (order-dependent stateful forests pass validation)**:
   - `validate.mjs` queries `f` and `g` in the **exact same BFS site order** (`0..19999`), only reversing the epoch loop for `law`.
   - **Reproduced counterexample**: A forest (`leakyStatefulForest`) using a per-instance mutable PRNG memoized by `id` in `frequency(id)` passed `validate(leakyStatefulForest)` on dev seeds 1–2 (`valPassed: true`). Yet on seed `8901`, plot `0`, querying `frequency(8)` then `frequency(9)` returned `2307` for site 8, whereas querying `frequency(9)` then `frequency(8)` returned `2694` for site 8. In `world.mjs`, different arms visit sites in different orders (`CLOCK` in BFS order, `FULL` in wind order), so a stateful blind forest would silently give each arm a different frequency map on the same seed.
   - Additionally, 20,000 BFS sites only reach level 3 when `roots = 64, fanout = 16`, leaving deeper-level safe-integer overflow untested.
2. **Missing registration runner and guard coverage**:
   - No `planet/final-r.mjs` or `planet/design-r/frozen.json` exists yet (required before Stage B by `docs/FLY_RSI_GOALS.md:1148`).
   - `check.mjs` has no test asserting that `960000–999999` is rejected by `world.mjs` or `stage.mjs`.
   - `stage.mjs:10` treats whitespace-only `R_RUN_ID=" "` as nonempty (`process.env.R_RUN_ID || null`).
3. **Summary-field trust in `gate.mjs:69, 80`**:
   - `headroom` reads `r.bands` and `r.bandSlots` directly without checking `r.bands === r.traj.at(-1)[3]` or `r.bandSlots === CFG.flies * CFG.frequencies`. `clockMatched` sums `r.depthFits` without checking non-negative safe integers.
4. **Minor `FEED`/`VMFEED` refutation-tick quirk (`world.mjs:167, 185-191`)**:
   - When `FEED` or `VMFEED` refutes a stale `source` on line 167 and receives an external grant on the same tick, lines 185–191 still read from that refuted `source`, ingesting `delta !== 0` shifted labels (`27–53` in `FEED`, `37–71` in `VMFEED` on `explore-home48`). Empirically negligible (blocking that ingest left `FEED` median `D` unchanged at `-0.00028` on `8901–8916`), but slightly inconsistent with `seesOutcome === true`.

---

### 2. Fairness of Comparators (Empirical Probes on Fresh Seeds `8901–8916`)

#### (i) `SRCONLY` and `ALLGRANT`: Handicapped Beyond Withholding Outcome Feedback

In `world.mjs:84-88`:
```js
function observe(p, id, level, x, y, t) {
  const n = p.bk.notes.get(id);
  if (!n) p.bk.notes.set(id, { x, y });
  else if (n.a === undefined && n.x !== x) install(p, id, level, fit(n.x, n.y, x, y), t);
}
```
Once a site is fitted (`n.a !== undefined`), `observe()` **permanently ignores every subsequent label for that site** unless the record is deleted by outcome-driven refutation. Because `SRCONLY` and `ALLGRANT` have `seesOutcome = false`, their root records remain **frozen at epoch-0 laws for ~70,000 ticks**, even though `SRCONLY` receives ~73,000+ and `ALLGRANT` receives ~1,200,000+ fresh, **unshifted, exact** surface root readings.

This is an artificial handicap beyond withholding score feedback. We tested fair **outcome-blind** learners (zero access to `correct`, `delta`, or any score bit — using only the `(px, py)` label stream already delivered):
- **`SRC_CONTR` / `ALL_CONTR`**: if a new label `(px, py)` contradicts a held fit (`mod(n.a * px + n.b) !== py`), drop the fit and store `{ x: px, y: py }` to refit on the next distinct `x`.
- **`SRC_SLIDE` / `ALL_SLIDE`**: on contradiction, immediately refit from the previous observed point + new point (when `x` differs).
- **`SRC_CONTR3` / `ALL_CONTR3`**: require 3 consistent points before installing + drop on contradiction.
- **`TTL_10000` / `TTL_20000`**: expire fitted records older than `tau` ticks.
- **`SRC_NOOFF` / `ALL_NOOFF`** (diagnostic ablation): stock `observe()` with parent reference offset removed (`delta = 0`).

**Results against stock `FULL` on fresh exploration seeds `8901–8916` (16 seeds):**

| Family | Arm / Variant | Own (ord/fac/A+) | Median `D` | Median `A` | `FULL > D` | `FULL > A` | Total solves (`cap`) |
|---|---|---|---:|---:|---:|---:|---|
| **Home** | `FULL` (stock) | 16/16/16 | 0.59802 | 0.14707 | — | — | 91,937..100,107 |
| Home | `SRCONLY` (stock) | 16/4/16 | 0.16124 | 0.04035 | 16/16 | 16/16 | 78,621..83,754 |
| Home | `ALLGRANT` (stock) | 16/4/16 | 0.17655 | 0.04419 | 16/16 | 16/16 | 78,775..84,424 |
| Home | **`SRC_CONTR`** | 16/16/16 | **0.74257** | **0.17719** | **0/16** | **0/16** | **98,768..106,161** |
| Home | **`ALL_CONTR`** | 16/16/16 | **0.78397** | **0.18766** | **0/16** | **0/16** | **99,461..107,955** |
| Home | **`SRC_SLIDE`** | 16/16/16 | **0.71847** | **0.16762** | **0/16** | **0/16** | **98,552..105,791** |
| Home | **`ALL_SLIDE`** | 16/16/16 | **0.76129** | **0.18133** | **0/16** | **0/16** | **99,372..107,351** |
| Home | `ALL_CONTR3` | 16/0/16 | 0.10970 | 0.01432 | 16/16 | 16/16 | 81,096..82,985 |
| Home | `TTL_20000_ALL` | 15/0/16 | 0.03744 | 0.00772 | 16/16 | 16/16 | 77,070..79,648 |
| Home | `SRC_NOOFF` (ablation) | 16/16/16 | 0.96656 | 0.24730 | 0/16 | 0/16 | 102,213..111,630 |
| **Estuary** | `FULL` (stock) | 16/16/16 | 1.17079 | 0.26717 | — | — | 113,372..118,677 |
| Estuary | **`SRC_CONTR`** | 16/16/16 | **1.41216** | **0.30979** | **0/16** | **0/16** | **126,345..130,100** |
| Estuary | **`ALL_CONTR`** | 16/16/16 | **1.53601** | **0.33667** | **0/16** | **0/16** | **130,039..135,885** |
| Estuary | **`SRC_SLIDE`** | 16/16/16 | **1.31182** | **0.27592** | **0/16** | **2/16** | **123,593..128,231** |
| Estuary | **`ALL_SLIDE`** | 16/16/16 | **1.48156** | **0.31507** | **0/16** | **0/16** | **129,304..135,245** |
| **Scree** | `FULL` (stock) | 16/16/16 | 0.36498 | 0.05236 | — | — | 91,613..94,291 |
| Scree | **`SRC_CONTR`** | 16/16/16 | 0.35774 | 0.04723 | **12/16** | 16/16 | **92,153..94,837** |
| Scree | **`ALL_CONTR`** | 16/16/16 | **0.36781** | 0.04872 | **7/16** | 16/16 | **92,601..95,613** |
| Scree | **`ALL_SLIDE`** | 16/16/16 | 0.35885 | 0.04559 | **11/16** | 16/16 | **92,575..95,905** |

**What this proves:**
1. Stock `FULL` beating stock `SRCONLY`/`ALLGRANT` is **not** a clean test of "using outcomes matters" — it is dominated by `observe()` refusing to revise frozen epoch-0 roots when fresh unshifted root labels contradict them. Simply letting `SRCONLY`/`ALLGRANT` revise on contradictory labels **beats stock `FULL` 16/16 on `D`, `A`, and total solves on Home and Estuary** (and fails `FULL` on `D` on Scree).
2. Notice `SRC_NOOFF` / `ALL_NOOFF` also crush `FULL` 0/16 across all three families (`medD`: 0.967 vs 0.598 on Home; 1.964 vs 1.171 on Estuary; 0.897 vs 0.365 on Scree). Without the parent reference offset, drift alone does **not** separate `FULL` from `SRCONLY`/`ALLGRANT`.
3. **The symmetric fix works cleanly:** When **all** learning arms (including `FULL`) use the exact same contradiction-revising `observe()` (`FULL_CONTR` vs `SRC_CONTR`, `ALL_CONTR`, etc., full 9-arm gate on `8901–8916`), **`FULL_CONTR` passes every component of `part1` and `part2` (`pass: true`) on all three families**:

| Family (`8901–8916`, symmetric `CONTR`) | `FULL_CONTR` med `D` / `A` | vs `SRC_CONTR` (`D` / `A`) | vs `ALL_CONTR` (`D` / `A`) | vs `CLOCK` (`D` / `A`) | vs `VMFEED` (`D` / `A`) | Full gate `pass` |
|---|---|---|---|---|---|---|
| **Home** | 0.80655 / 0.19798 | **16/16** / **16/16** | **14/16** / **16/16** | **16/16** / **16/16** | **16/16** / **16/16** | **true** |
| **Estuary** | 1.63943 / 0.37550 | **16/16** / **16/16** | **16/16** / **16/16** | **16/16** / **16/16** | **16/16** / **16/16** | **true** |
| **Scree** | 0.41172 / 0.05989 | **16/16** / **16/16** | **16/16** / **16/16** | **16/16** / **16/16** | **16/16** / **16/16** | **true** |

Under symmetric contradiction revision, root drift is caught from surface readings in **all** arms, so `FULL_CONTR`'s remaining edge over `SRC_CONTR`/`ALL_CONTR` is genuinely caused by outcome-driven refutation + contingent grants avoiding the `~7,600–11,200` shifted child labels from drifted interior parents (`shf0 = 7,586` in `SRC_CONTR`, `7,896` in `ALL_CONTR` on Home seed 8901). Note that `FULL_CONTR` vs `ALL_CONTR` on Home `D` is tight (`0.80655` vs `0.78397`, `14/16`), which is why Required Change 6 mandates a 48-seed fresh exploration check before freeze.

#### (ii) `CLOCK`: Growth-Rate Advantage Is an Artifact of Linear Delivery

Stock `CLOCK` solves **more total attempts than `FULL` on every single seed** across all screens (`explore-home48`: 48/48, 106k–126k vs 93k–101k; `explore-estuary`: 16/16, 158k–171k vs 112k–119k; `explore-scree`: 16/16, 103k–109k vs 90k–95k). Why does it lose on `A` and `D`?
- **Mathematically forced `A <= 0`**: Delivering laws at constant rate $r = N/T_1$ under positive drift makes $K'(t) = r - \text{drift}(t)$ strictly decreasing as the stock of held laws grows, forcing `A = k4 - k2 <= 0` (stock `CLOCK` had `A > 0` on only 5/48 Home48 seeds and 0/16 Estuary/Scree seeds).
- **Inflated `s2` relative to `s4`**: Linear `CLOCK` front-loads half its laws into Q1–Q2 (where `FULL` has barely ramped up: median 632 occupied bands at Q2 vs 4,960 at Q4 on Home48). That early lead boosts `CLOCK`'s total solves and `s2`, compressing `D = s4 - s2`.

We tested alternative breadth-first curricula at the **exact same per-plot total `N[i]`** on `8901–8916`:
- **Fixed polynomial ramps (`CLOCK_QUAD`, `CLOCK_CUBE`, `CLOCK_POW3.5..5`)**: `floor((t / T1)^p * N[i])`. These leak **zero** `FULL` timing, targets, or outcomes — only the same per-plot total `N[i]` used by stock `CLOCK`.
- **Quarter-matched (`CLOCK_QMATCH`)**: linear within each quarter to match `FULL`'s per-quarter fit counts per plot. This **does** leak 4 timing totals per plot from `FULL`; it is a diagnostic separating delivery-curve shape from basin selection.

| Family (`8901–8916`) | Curriculum | Own (ord/fac/A+) | Median `D` | Median `A` | `FULL > D` | `FULL > A` | Total solves (`cap`) |
|---|---|---|---:|---:|---:|---:|---|
| **Home** | `FULL` | 16/16/16 | 0.59802 | 0.14707 | — | — | 91,937..100,107 |
| Home | `CLOCK_LIN` (stock) | 16/16/1 | 0.40032 | -0.00598 | 16/16 | 16/16 | 107,453..121,495 |
| Home | **`CLOCK_QUAD`** (`p=2`, no timing leak) | 16/16/16 | 0.58032 | 0.04649 | **8/16** | 16/16 | 97,462..107,313 |
| Home | **`CLOCK_CUBE`** (`p=3`, no timing leak) | 16/16/16 | **0.61652** | 0.10391 | **0/16** | 16/16 | 92,298..100,316 |
| Home | **`CLOCK_POW3.8`** (no timing leak) | 16/16/16 | **0.60000** | 0.13987 | **3/16** | **12/16** | 89,837..96,798 |
| Home | **`CLOCK_POW4`** (`p=4`, no timing leak) | 16/16/16 | 0.59342 | **0.14742** | **5/16** | **6/16** | 89,308..95,921 |
| Home | `CLOCK_QMATCH` (leaks quarter totals) | 16/16/16 | 0.58007 | 0.11267 | **8/16** | 16/16 | 94,321..102,261 |
| **Estuary** | `FULL` | 16/16/16 | 1.17079 | 0.26717 | — | — | 113,372..118,677 |
| Estuary | `CLOCK_LIN` (stock) | 16/16/0 | 0.96825 | -0.02740 | 16/16 | 16/16 | 160,119..170,656 |
| Estuary | **`CLOCK_QUAD`** (no timing leak) | 16/16/16 | **1.42995** | 0.12152 | **0/16** | 16/16 | 133,724..140,455 |
| Estuary | **`CLOCK_CUBE`** (no timing leak) | 16/16/16 | **1.50061** | 0.26220 | **0/16** | 15/16 | 119,796..124,931 |
| Estuary | `CLOCK_QMATCH` (leaks quarter totals) | 16/16/16 | **1.40138** | **0.27626** | **0/16** | **1/16** | 124,101..130,107 |
| **Scree** | `FULL` | 16/16/16 | 0.36498 | 0.05236 | — | — | 91,613..94,291 |
| Scree | `CLOCK_LIN` (stock) | 16/16/0 | 0.32126 | -0.00759 | 16/16 | 16/16 | 104,317..109,123 |
| Scree | **`CLOCK_QUAD`** (no timing leak) | 16/16/16 | **0.47707** | 0.03753 | **0/16** | 16/16 | 95,630..99,010 |
| Scree | **`CLOCK_CUBE`** (no timing leak) | 16/16/16 | **0.50539** | **0.08143** | **0/16** | **0/16** | 90,933..93,726 |
| Scree | `CLOCK_QMATCH` (leaks quarter totals) | 16/16/16 | **0.45630** | **0.05987** | **0/16** | **0/16** | 95,271..98,205 |

**Assessment:**
- Beating linear `CLOCK` on `D` and `A` is **not** meaningless, but its scope is narrow: it shows that `FULL`'s endogenous compounding produces steeper late-vs-mid acceleration than a **constant-rate** oracle curriculum at the same total fit budget.
- However, it is **purely an artifact of linear pacing** whenever interpreted more broadly: a zero-leak fixed polynomial ramp (`(t/T1)^3` or `(t/T1)^4`) defeats `FULL` on `D` across all three families and defeats/ties `FULL` on **both `D` and `A`** on Home (`p=3.8, 4`) and Scree (`p=3`). And `CLOCK_QMATCH` shows that once coarse per-quarter pacing is matched, `FULL` loses `D` everywhere (8/16 Home, 0/16 Estuary, 0/16 Scree) and retains an `A` edge only on Home (16/16 vs 1/16 Estuary, 0/16 Scree) specifically because of Home's exposed/sheltered basins.
- Because the frozen bar (`docs/FLY_RSI_GOALS.md:1131`) specifies a fixed schedule matched to total fits per plot, linear `CLOCK` remains the natural gated constant-rate comparator — **provided** the claim explicitly states "beats a constant-rate breadth-first curriculum on `D` and `A`, while solving fewer total attempts and losing on `D`/`A` to fixed polynomial ramps", and reports a ramping clock descriptively.

---

### 3. Inlining Limit: What a Pass Would and Would Not Show

`FULL`'s refutation rule (`world.mjs:167`: `if (!correct && seesOutcome) remove(p.bk, source)`) and two-point affine solver (`world.mjs:25-29`) are **fixed, hand-written code**. The update rule never changes over the 80,000 ticks.

- **What a pass WOULD NOT show:**
  - Strict RSI (that the learner modifies or improves its own learning algorithm/update rule);
  - Discovery of new function classes (only 289 affine maps mod 17 exist);
  - Unbounded or indefinite acceleration past tick 80,000 (bounded by 16 solves/tick and 4,096 bands);
  - Superior total capability over an external curriculum (linear `CLOCK` solves more attempts on 100% of seeds) or superior growth over a fixed ramping curriculum (`(t/T1)^3` / `(t/T1)^4`);
  - (Without Required Change 1) even that outcome feedback is necessary to beat outcome-blind learners in R's world.
- **What a pass WOULD show (after Required Changes 1–6):**
  - Strictly the operational bar in `docs/FLY_RSI_GOALS.md:1125-1155` (*operational full RSI in a bounded, constructed ecology*): over 80,000 ticks, a fixed-rule lineage using earned grants, inherited notebooks, and outcome-driven refutation achieves rising solve rate and rising current-correct-law acquisition rate that exceed blind/volume-matched external grants (`FEED`, `VMFEED`), memoryless/wiping ablations (`FROZEN`, `WIPE`, `NOINHERIT`), outcome-blind contradiction-revising learners (`SRCONLY`, `ALLGRANT`), and a constant-rate breadth-first oracle (`CLOCK`), at home and in at least 2 of 3 blind-drawn tube forests.

---

### 4. Home-World Tuning, Overfitting Risk, and Guarding via Part 3

`planet/design-r/report.md:67-69` transparently discloses that Home's exposed/sheltered basin structure (`world.mjs:39-40`: 1/3 exposed basins with period `8..19` epochs, 2/3 sheltered basins with period `100..799` epochs — where >80% of sheltered sites never change even once in 80 epochs) was adopted after pilot Home lost to linear `CLOCK` on dev seed 5.

We tested the pre-basin `pilotHome` (surface period `4..12`, all deeper periods `100..799`) and two natural uniform-drift alternatives on fresh seeds `8901–8916`:

| World (`8901–8916`) | `FULL` own (ord/fac/A+) | `FULL` med `D` / `A` | vs `CLOCK` (`D` / `A`) | vs `SRCONLY` (`D` / `A`) | vs `ALLGRANT` (`D` / `A`) |
|---|---|---|---|---|---|
| `pilotHome` (no basins) | 16/16/16 | 0.71419 / 0.17620 | **12/16 (FAIL)** / 16/16 | 16/16 / 16/16 | 16/16 / 16/16 |
| `uniformDrift(20..60)` | **16/0/3 (FAIL)** | 0.05541 / -0.00218 | 16/16 / 16/16 | 16/16 / 0/16 | 16/16 / 0/16 |
| `slowDrift(80..199)` | 16/16/16 | 0.83812 / 0.17412 | 16/16 / 16/16 | 16/16 / 16/16 | 16/16 / 16/16 |

**Overfitting risk is high.** Without the basin split, `pilotHome` **fails the sign test against stock linear `CLOCK`** on fresh seeds (`12/16`, `p = 0.0384 > 0.01`). Moreover, R occupies a narrow "Goldilocks" drift regime:
- Uniform moderate drift (`20..60` epochs at all depths) kills `FULL`'s own flywheel (`0/16` factor wins, `medA = -0.00218`), because refitting a depth-1 child takes ~33 epochs on average under uniform wind;
- Uniform very slow drift reverts toward I2 where outcome-blind arms catch up (especially under symmetric `CONTR`);
- Fast roots + uniform slow interior (`pilotHome`) leaves `FULL` failing against linear `CLOCK` (`12/16`).

**Does Part 3 (≥2 of 3 blind worlds) adequately guard against home-world overfitting?**
**Yes — structurally Part 3 is a strong, unforgiving guard**, precisely because R's survival zone is narrow (as Milestone 7's 0/2 blind result demonstrated for I2). However, Part 3 only works as a guard if `blind/r-draw-brief.md` does **not** steer blind authors into Home's basin regime (see Section 5).

---

### 5. Audit of `blind/r-draw-brief.md`

- **Learner/gate leakage**: Clean on the whole — does not name arms, OLS slopes, `D`/`A`, sign tests, or two-point interpolation. One mild leak on line 22 (*"A wrong response is detectable on the attempt but does not reveal the correct law"*) describes learner feedback rather than world physics and should be removed.
- **Steering toward Home's basin mechanism**: Line 24's first concrete example — *"For example, a local disturbance may be shared among neighbors, or one site's tuning may change independently of the next"* — mirrors Home's spatially clustered exposed-vs-sheltered basins, which specifically disadvantage breadth-first `CLOCK`. Replace with a symmetric menu of drift styles (including uniform drift, depth-varying drift, independent vs spatially correlated, rare vs frequent) or omit the example.
- **Drift API clarity and validatability**: Line 14 clearly specifies `law(id, epoch)` returning `[a, b]` in `0..16`, `epoch` in `0..79` covering 1,000-tick intervals `1..1000`, etc., matching `world.mjs:147`. Line 16 clearly requires pure, order-independent, keyed-randomness functions — and once Required Change 2 fixes `validate.mjs`, that contract will actually be enforced.
- **"Deep and open-ended"**: Line 24 (*"Make the forests deep and open-ended on the scale of the run. They can have finite branches, leaves, and a safe finite address ceiling."*) is permitted by `docs/FLY_RSI_GOALS.md:1135`, but leaves "on the scale of the run" slightly underspecified for an author who does not know how many sites 16 plots visit in 80,000 ticks. Clarify scale (e.g., forests large enough that an 80,000-tick lineage explores only a small fraction of sites, with tens of thousands of distinct sites per plot) without naming gate thresholds (`50%` reach/band limits).

---

### 6. Runtime and Determinism

- **Environment**: Node `v22.19.0`, Windows.
- **Fixtures & archive audit**: `node planet/design-r/check.mjs`, `validate.mjs` on `home`, `toy-family.mjs`, `toy-ragged.mjs`, and `audit.mjs` on all four `.json.gz` archives passed cleanly (`exit 0`).
- **Determinism replay (fresh exploration seed `8901`, all 9 arms, `home`, 80,000 ticks)**:
  - Run 1 wall time: **2.515 s**; Run 2 wall time: **2.769 s** (consistent with `report.md`'s 2.25–2.56 s/seed; ~2 minutes per 48-seed stage).
  - Deep-equality (`assert.deepEqual`) and SHA-256 of full serialized 9-arm output matched identically: `082a1744cc18f35682491331cf83b93755a72d69f7fb569404faa0b3640eaba1`.

---

## Complete List of Seeds Run

No seed in `960000–999999` was run or touched.

- **Dev seeds `1` and `2`**: `planet/design-r/check.mjs` (seed 1 switcher fixture, seed 2 toy replay), `planet/design-r/validate.mjs` on `home`, `toy-family.mjs`, `toy-ragged.mjs`, and `leakyStatefulForest`.
- **Fresh exploration seed `8901`**: 9-arm determinism replay (twice, `home`), `leakyStatefulForest` order-dependence check (plot 0), and certified-reachability inspection (`home`, `scree`).
- **Fresh exploration seeds `8901–8916` (16 seeds)**:
  - Outcome-blind variants (`STOCK_SRC`, `STOCK_ALL`, `SRC_CONTR`, `ALL_CONTR`, `SRC_SLIDE`, `ALL_SLIDE`, `SRC_CONTR3`, `ALL_CONTR3`, `TTL_10000_SRC`, `TTL_10000_ALL`, `TTL_20000_ALL`, `SRC_NOOFF`, `ALL_NOOFF`) vs `FULL` on `home`, `estuary`, `scree`.
  - Symmetric contradiction-revising full 9-arm gate on `home`, `estuary`, `scree`.
  - `CLOCK` variants (`CLOCK_LIN`, `CLOCK_QUAD`, `CLOCK_CUBE`, `CLOCK_QMATCH` on `home`, `estuary`, `scree`; `CLOCK_POW3.5`, `CLOCK_POW3.8`, `CLOCK_POW4`, `CLOCK_POW5` on `home`).
  - Drift/tuning sensitivity worlds (`pilotHome`, `uniformDrift(20..60)`, `slowDrift(80..199)`) on `FULL`, `CLOCK`, `SRCONLY`, `ALLGRANT`.
  - `FEED` refutation-tick shifted-label ablation (`FEED_CLEAN`) on `home`.
- **Read-only archive audit (no new simulation)**: `explore-home48.json.gz` (8517–8564), `explore-home.json.gz` (8501–8516), `explore-estuary.json.gz` (8501–8516), `explore-scree.json.gz` (8501–8516).
