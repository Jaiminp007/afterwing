# Design F2 ("The Context-Routed Foundry"): RSI-3 Report

**Verdict on the exploration screen (`8111–8126`).** The frozen gate **PASSES unanimously (`16/16` on every single gated component, each at exact integer binomial tail `p = 1/65536 = 1.53e-5`)**:
- **`G_IMP` (FULL improves within run):** `dE = E3 − E2 > 0` on **16/16** seeds (`p = 1.53e-5`). Median sample efficiency climbs from `2.15e-3` (first third) → `6.92e-3` (middle third) → **`10.81e-3`** certified-correct laws per charged label (last third): **465 → 145 → 92 labels per new certified law** (`4.84×` median `E3/E1`; `1.62×` median `E3/E2`; `9.9×` from sixth 1 to sixth 6).
- **`G_KM` (THE EQUAL-KNOWLEDGE TEST — paired shadow probes holding module library `M` bit-for-bit identical):**
  - **`G_KM_LATE` (`PROBE_LAW` at `t = T` on 512 fresh unseen tasks, exact same `M`):** FULL beats `KM-FIXED` on **16/16** seeds (`p = 1.53e-5`), median **`11.80e-3` vs `1.61e-3`** (**`8.00×` median ratio**, range `5.05×–11.60×`, min paired margin `+7.19e-3`; solve rate **`73.5%` vs `14.6%`**). Even against pure-library **`KM-FIXED-LIBONLY`** (100% of all 5 batches devoted solely to `M` in ascending `hid`, zero composition/exploration overhead), FULL wins **16/16** (`p = 1.53e-5`), median **`11.80e-3` vs `3.01e-3`** (**`4.00×` median ratio**, range `2.55×–6.66×`; solve rate **`73.5%` vs `26.0%`**). *(For comparison, Design F's shadow probe won only 11/16 worlds with <1% gain.)*
  - **`G_KM_GROW` (equal-knowledge advantage grows from `t = T/3` to `t = T`):** **16/16** (`p = 1.53e-5`). The equal-knowledge gap `E_probe(FULL) − E_probe(KM-FIXED)` expands from median `+2.33e-3` at `T/3` (`4.39` vs `2.00e-3`) to `+10.20e-3` at `T` (`11.80` vs `1.61e-3`; median growth `+7.91e-3`, min `+4.93e-3`).
  - **`G_ACQ` (`PROBE_ACQ` — new-module & next-decision acquisition from exact equal starting `M_base` [Levels 1–2 only], fresh Level 3–4 tasks, identical learning rule):**
    - New Level 3–4 modules discovered: **16/16** (`p = 1.53e-5`), median **`40` vs `1`** (range `27–55` vs `0–3`). Even against adversarial **`FIXED-START-COMPFIRST`** (which skips Stage 1 completely and runs 25 blind compositions from Batch 1), FULL-START wins **16/16**, median **`40` vs `2.5`** (`0–7`).
    - Next-decision efficiency `E_next` on 512 fresh held-out Level 3–4 tasks: **16/16** (`p = 1.53e-5`), median **`8.54e-3` vs `0.03e-3`** (vs `COMPFIRST` `0.23e-3`, **16/16**).
- **`G_COMP` (paired live competitors on the identical exogenous chronological tape):**
  - **`G_FA` (`FIXED-ACCUM`, the live fixed-order accumulator from the review):** FULL wins **16/16** on late efficiency `E3` (`p = 1.53e-5`; median **`10.81e-3` vs `1.98e-3`**, **`5.46×`** higher, min paired margin `+4.30e-3`), **16/16** on `dE`, and **16/16** on whole-run `K*(T)` (`2,397.5` vs `881`).
  - **`G_INIT` (`INIT` / frozen initial learner):** FULL wins **16/16** on `dE` and **16/16** on `E3` (`10.81` vs `0.55e-3`, **`19.7×`**).
  - **`G_BF` (`BEST-FIXED` locked on dev seeds 1–5 as `BF_BATCH_L1`, testing all 120 L1 modules in parallel at `beam = 120`, 24× FULL's compute):** FULL wins **16/16** on `dE`, **16/16** on `E3` (`10.81` vs `2.73e-3`, **`4.0×`**), and **16/16** on whole-run `K*(T)` (`2,397.5` vs `1,213`).
- **`G_CTRL` (all three `π`-only controls — holding module library `M` intact!):** `SHUFFLE-PROC`, `WIPE-PROC`, and `NOINHERIT-PROC` are **16/16 non-degenerate**, weaker than FULL **16/16** on `dE`, `E3`, and `K*(T)` (`p = 1.53e-5`), and fail `(a)` on their own (`8/16`, `4/16`, `3/16`).

**Seeds, integrity, and speed**
- Gate definitions (`definitions.md`) were frozen **before** running FULL on any seed and were never altered.
- All tuning and `BEST-FIXED` menu selection used dev seeds `1–5` only (every change disclosed in Section 2).
- Integrity fixtures (`node planet/design-f2/fixtures.mjs`): **30/30 passed**, including event-by-event delivered-label equality across all 7 arms (`356,619` shared events, `0` mismatches), opaque handle uniqueness/non-leakage, zero truth-table overlap across train + 4 probe tapes, exact `K*` verification, and exact BigInt integer binomial tail checks.
- Exploration screen: `8111–8126` only, run once, zero reruns. Forbidden region `7801–7826` and reserved banks `960000–999999` untouched.
- Speed: FULL `0.23s` median (`0.27s` max); slowest arm (`SHUFFLE-PROC`) `0.54s` median (`1.06s` max); all 4 paired probes `0.31s` median (`0.34s` max); total per seed across all 7 arms + probes `~2.1s` (~14× below the 30s ceiling).

**To reproduce**
- `node planet/design-f2/fixtures.mjs` (30 integrity checks on dev seeds 1–3 + synthetic gate tests)
- `node planet/design-f2/tune.mjs` (dev seeds 1–5 `BEST-FIXED` leave-one-out sweep and dev check)
- `node planet/design-f2/gate.mjs 8111-8126 planet/design-f2/screen-8111-8126.json` (refuses overwrite)

---

## 1. Design in plain words

Design F failed pre-freeze review because holding the discovered module library `M` fixed eliminated >99% of FULL's advantage (`11/16`, `<1%` gain): with 36 equally frequent modules and 12 parallel slots, almost any ordering scanned `M` in ~2 batches, and random triple composition over `C(6,3) = 20` triples let a fixed-order accumulator climb to Level 6 without any learned ranking.

Design F2 keeps the same exact 10-bit Boolean circuit physics (`comb(a,b,c) = MUX(w, ~v, u)`, 350 alias-free 1-to-3-bit affine residuals) and fixes all three structural root causes:

1. **Per-world hidden context-structured hierarchy (`C = 6` contexts, `L = 4` levels, `110` unique modules).**
   - Every world draws a secret pool of `K1 = 20` well-separated Level-1 modules (from `ALL_L1`'s 120 triples).
   - Each of the `C = 6` observable contexts `ctx ∈ {0..5}` secretly activates `Kctx = 5` Level-1 modules from that pool (pairwise overlap `≤ 2` between contexts).
   - For each context `c`, Level-2 (`5` modules) is composed from triples of **context `c`'s own** Level-1 modules (`5` of `C(5,3) = 10` triples, vs `C(20,3) = 1,140` global triples); Level-3 (`5` modules) from context `c`'s Level-2 modules (`5` of `10`, vs `C(30,3) = 4,060` global triples); and Level-4 (`5` modules) from context `c`'s Level-3 modules (`5` of `10`, vs `4,060` global triples).
   - Across the world there are `20 + 30 + 30 + 30 = 110` unique modules (`38,500` distinct laws), of which only **`20`** (`5` per level) are active in any given context `c`. Which 20 belong to `c` is drawn randomly per world and never transfers across worlds.
2. **Clean separation of knowledge `M` and learned decision policy `π`.**
   - Every fly owns two separate state objects:
     - **`lib` (`M`):** bounded unordered set of discovered circuit modules (`Lmax = 120`, fixed greatest-`hid` eviction).
     - **`policy` (`π`):** a separate swappable context-routing table `π[ctx][hid] -> score` (positive integer count of laws certified using module `hid` in context `ctx`).
   - One unified queue builder `buildQueue(lib, policy, ctx)` serves **every** arm and probe:
     - **Stage 1a (`π[ctx] > 0`):** modules in `M` with positive learned weight in `ctx`, descending by `score`.
     - **Stage 2a (Policy-guided composition):** untried triples `comb(a, b, d)` built strictly from `π[ctx] > 0` modules (highest level with `≥ 3` active modules down to 1, shuffled so non-world triples never permanently mask true ones, cap `compCap = 15`).
     - **Stage 1b:** first `unmatchedLibCap = 10` (2 batches) unmatched modules in `M`, fixed ascending `hid`.
     - **Stage 2b:** up to `blindCompCap = 5` (1 batch) random untried triples from all of `M`.
     - **Stage 3a:** `explorePrefix = 10` (2 batches) random untried `ALL_L1` modules so Level-1 discovery never starves as `M` grows.
     - **Stage 1c / 3b:** remaining `M` and `ALL_L1`.
   - With `B = 5` parallel slots, `mConf = 24`, and episode window `W_task = 96` ticks, **5 full batches (`25` candidates)** fit cleanly inside one episode (batch `k` refutes in ~13 labels and certifies in `~33 + 13(k-1)` labels). Knowing `π[ctx]` places all `20` modules of context `ctx` into Batches 1–4 and all `10` next-level triples into Batches 4–5; without `π`, any fixed ordering of `|M| ≈ 80–110` modules can test at most `25/80 ≈ 31%` of `M` and faces `1,140–4,060` global triples for composition.
3. **Common exogenous chronological tape with opaque handles and failure-charged labels.**
   - Before any arm runs, an isolated `rTape` generates all `E = 162` episodes × `P = 32` slots (`5,184` distinct non-repeating laws, `T = 15,552` ticks). Each episode `(e, k)` has a unique random 32-bit opaque `handle` (zero encoding of module, level, or residual), an observable `ctx`, and `W_task = 96` pre-sampled `(x_s, y_s)` pairs.
   - All 7 live arms see the exact same `(handle, ctx)` at every episode boundary and the exact same `(x_s, y_s)` at every active tick. Early certification stops label delivery for that episode (`realLabels = chargedLabels = s`, no early access to episode `e+1`). Unsolved episodes charge the full `W_task = 96` labels (`chargedLabels = 96`) so no arm can game efficiency by quitting hard tasks early.
   - Lifespan `LfEp = 6` episodes (`576` ticks) is an exact multiple of `W_task` (staggered across slots `k % 6`), so deaths and `WIPE-PROC` resets (`e = 54, 108`) occur strictly at episode boundaries with zero lost mid-episode residual state.
4. **Pure `π`-only controls.**
   - **`SHUFFLE-PROC`:** inherits `M` intact; scrambles only inherited `π` blind to truth (preserving exact per-context entry count and score multiset across random modules in `M`; chance-correct allowed). Counts actual evaluations of scrambled-priority candidates on real delivered labels.
   - **`WIPE-PROC`:** at `e = 54` and `e = 108` (exact episode boundaries), resets only `π` to empty while preserving `M`, `K*`, and mentor performance stats (`lawsFound`, `labelsUsed`). Tracks policy-guided certifications in both post-wipe epochs.
   - **`NOINHERIT-PROC`:** learns `(M, π)` within life and inherits `M` intact, resetting only `π` at birth. Increments `nonemptyTransmissionsForgone` strictly when mentors actually had nonempty `π`.

---

## 2. Disclosures: every dev-seed tuning choice (`1–5` only)

`definitions.md` (the exact gate `G_IMP && G_KM && G_COMP && G_CTRL`, exact BigInt rational signs, exact BigInt integer binomial tail at `p < .01`, ties as non-wins) was written and frozen **before** running FULL on any seed and was never altered. All config and code adjustments below were made strictly on dev seeds `1–5`:

1. **`buildWorld` triple selection & per-context retry (`K1: 16→20, Kctx: 4→5, B: 4→5, Lmax: 96→120`).** Initial `Kctx = 4` failed `buildWorld` on seed 1 because all 4 triples of 4 binary outputs span only `2^4 = 16` states, too small to pack 12 mutually 0.12-separated nonlinear functions across L2–L4, and the first draft required *all* triples to pass `okMod` rather than sampling `Kctx` passing triples. Switching to `K1 = 20, Kctx = 5` (sampling 5 separated triples from `C(5,3) = 10` with per-context retry), matching `B = 5` (4 batches = 20 active modules per context), and `Lmax = 120` made `buildWorld` succeed cleanly on 100% of seeds.
2. **Stage-2a triple shuffling + bounded Stage 2b (`blindCompCap = 5`) + Stage 3a prefix (`explorePrefix = 5 → 10`).** On the first dev run (`W_task = 72`, deterministic score-sum sort in Stage 2a, `compCap = 20` shared with Stage 2b), dev seeds 1–3 stalled at Level 2 because deterministic Stage-2a ordering repeatedly retried the same 5 non-world triples of `C(5,3) = 10`, and Stage 2b (`20` blind triples) blocked Stage 3 (`ALL_L1`) once `|M|` grew. Shuffling untried Stage-2a triples, capping Stage 2b to 1 batch (`5`), and placing `explorePrefix = 10` (2 batches of `ALL_L1`) ahead of Stage 1c eliminated starvation for both FULL and `FIXED-ACCUM`.
3. **Episode window `W_task: 72 → 96` (keeping `mConf = 24`).** At `W_task = 72` with `mConf = 24`, certifying took ~34 labels and each wrong batch ~13–14 labels, so only 3 batches (`15` slots) fit — cutting off context `c`'s 4th batch (`20` modules) and Stage 2a. Raising `W_task` to `96` fits 5 full batches (`25` slots) cleanly while keeping `falseCerts < 1%`.
4. **Horizon and lifespan (`E: 108 → 162`, `LfEp: 5 → 6`).** At `E = 108, LfEp = 5`, dev seed 2 lagged at Level 2 (`byLvl = [591, 161, 0, 0]`) and `NOINHERIT-PROC` still crept upward slightly (`4/5` positive `dE`) because Level-1 library discovery had not saturated in Epoch 1 (`meanLib ≈ 15/20`). Setting `E = 162` (`54` episodes/third) and `LfEp = 6` let all 5 dev seeds climb smoothly through Level 4 (`5/5` positive `dE`, min `+0.78e-3`) while saturating `FIXED-ACCUM` and `NOINHERIT-PROC` in Epoch 1 (`|M| ≈ 19–20`).

### `BEST-FIXED` dev-world sweep (dev seeds `1–5`, locked `CFG`, leave-one-out for dev priors)

| Candidate | Specification | Mean `K*(T)` | Mean `E3` (`×10⁻³`) | Labels/law (`1/E3`) |
|---|---|---:|---:|---:|
| `BF_L1_B5` | L1 enum, `exploreCap=48, beam=5` | 277.6 | 0.543 | 1,842 |
| `BF_L1_B5_FULL` | L1 enum, `exploreCap=120, beam=5` | 283.4 | 0.553 | 1,809 |
| `BF_L1_B15` | L1 enum, `exploreCap=120, beam=15` (3× compute) | 773.0 | 1.549 | 646 |
| **`BF_BATCH_L1`** | **All 120 L1 in parallel (`beam=120`, 24× compute)** | **1,234.2** | **2.744** | **364** |
| `BF_MIX_L2_B5` | L1(48) + 16 random L2, `beam=5` | 127.6 | 0.233 | 4,293 |
| `BF_RAND_LIB` | Fixed random 60-mod lib + random `π`, `beam=5` | 186.8 | 0.350 | 2,855 |
| `BF_DEV_PRIOR_LOO` | Held-out dev seed `(s%5)+1`'s full `(M, π)`, `beam=5` | 124.4 | 0.227 | 4,412 |
| `BF_DEV_LIB_LOO` | Held-out dev seed `(s%5)+1`'s `M` only, `beam=5` | 160.0 | 0.309 | 3,233 |

`BF_BATCH_L1` won decisively and was locked as `CFG.bestFixed`. Notice that carrying another world's full `(M, π)` (`BF_DEV_PRIOR_LOO`, strictly held out) scored `0.227e-3` — worse than empty `INIT` (`0.55e-3`) — confirming zero cross-world transfer of context or module identities.

---

## 3. Exploration screen results (`8111–8126`, `E = 162`, `T = 15,552`, `5,184` tasks/world)

### 3a. Equal-knowledge paired shadow probes (THE core test)

| Probe / Comparison | Wins (`p`, exact BigInt) | Median `FULL` (`[min..max]`) | Median Comparator (`[min..max]`) | Median Ratio / Gap (`[min..max]`) |
|---|---|---|---|---|
| **`PROBE_LAW` late (`t = T`), `FULL` vs `KM-FIXED` (`E × 10⁻³`)** | **16/16 (`1.53e-5`)** | **11.80** (`8.34..19.30`) | 1.61 (`1.15..1.96`) | **`8.00×`** / **`+10.20`** (`+7.19..+17.60`) |
| `PROBE_LAW` late (`t = T`), solve rate on 512 fresh tasks | 16/16 | **73.5%** (`57.6..99.8%`) | 14.6% (`10.5..17.8%`) | **+59.0 pp** |
| Diagnostic: `FULL` vs `KM-FIXED-LIBONLY` (100% `M`, `0` overhead) | **16/16 (`1.53e-5`)** | **11.80** (`8.34..19.30`) | 3.01 (`2.34..3.79`) | **`4.00×`** / **`+8.79`** (`+5.45..+16.40`) |
| `PROBE_LAW` early (`t = T/3`), `FULL` vs `KM-FIXED` (`E × 10⁻³`) | 16/16 (`1.53e-5`) | 4.39 (`3.02..5.39`) | 2.00 (`1.38..2.22`) | `2.20×` / `+2.33` (`+0.99..+3.62`) |
| **`G_KM_GROW`: equal-knowledge gap grows (`T` minus `T/3`)** | **16/16 (`1.53e-5`)** | `+10.20` (at `T`) | `+2.33` (at `T/3`) | **`+7.91`** (`+4.93..+14.25`) |
| **`PROBE_ACQ` (`M_base` L1–L2 equal): new L3–L4 modules** | **16/16 (`1.53e-5`)** | **40** (`27..55`) | 1 (`0..3`) | **+39 modules** |
| Diagnostic: `FULL-START` vs `FIXED-START-COMPFIRST` (newMods) | **16/16 (`1.53e-5`)** | **40** (`27..55`) | 2.5 (`0..7`) | **`16×`** (`+20..+53`) |
| **`PROBE_ACQ` (`M_base` L1–L2 equal): `E_next` on 512 fresh L3–L4** | **16/16 (`1.53e-5`)** | **8.54** (`4.69..13.27`) | 0.03 (`0.00..0.25`) | **`+8.51e-3`** |
| Diagnostic: `FULL-START` vs `FIXED-START-COMPFIRST` (`E_next`) | **16/16 (`1.53e-5`)** | **8.54** (`4.69..13.27`) | 0.23 (`0.00..0.86`) | **`37×`** |

Per-level mean certified laws on the `512`-task late equal-knowledge exam (`PROBE_LAW` at `T`, `128` tasks/level):
- `FULL` (using `(M, π)`): **`108.4` L1 / `109.4` L2 / `90.0` L3 / `76.6` L4** (`384.4 / 512 = 75.1%`).
- `KM-FIXED` (exact same `M`, `π` stripped): `29.5` L1 / `20.9` L2 / `11.0` L3 / `11.1` L4 (`72.5 / 512 = 14.2%`).

### 3b. Live arms on the identical exogenous tape (`E` in `×10⁻³` certified-correct laws per charged label)

| Arm | `dE > 0` (`p`) | Med `E1 / E2 / E3` | Mean `E` by sixths | Med `E3/E2` (`E3/E1`) | Med L/law (`1/E3`) | Med `K*(T)` (range) | Paired `FULL > arm` (`dE` / `E3` / `K*`) | Med `sec` (max) |
|---|---|---|---|---:|---:|---:|---|---:|
| **FULL** | **16/16 (`1.53e-5`)** | **2.15 / 6.92 / 10.81** | 1.19, 3.22, 5.51, 8.19, 10.28, **11.74** | **1.62** (**4.84**) | **92** | **2,397.5** (1,598–2,906) | — | 0.23 (0.27) |
| FIXED-ACCUM | 3/16 (`0.998`) | 1.51 / 2.21 / 1.98 | 1.04, 1.98, 2.26, 2.15, 2.09, 2.02 | 0.94 (1.43) | 506 | 881 (808–948) | **16/16 / 16/16 / 16/16** | 0.17 (0.18) |
| INIT | 4/16 (`0.989`) | 0.61 / 0.61 / 0.55 | 0.58, 0.62, 0.62, 0.60, 0.54, 0.57 | 0.94 (0.93) | 1,819 | 285 (269–310) | **16/16 / 16/16 / 16/16** | 0.15 (0.17) |
| BEST-FIXED | 4/16 (`0.989`) | 3.03 / 2.93 / 2.73 | 3.03, 2.99, 3.04, 2.86, 2.75, 2.73 | 0.93 (0.93) | 367 | 1,213 (1,177–1,294) | **16/16 / 16/16 / 16/16** | 0.38 (0.41) |
| SHUFFLE-PROC | 8/16 (`0.598`) | 1.63 / 2.60 / 2.59 | 1.16, 2.22, 2.68, 2.66, 2.65, 2.65 | 1.00 (1.65) | 386 | 1,048.5 (919–1,188) | **16/16 / 16/16 / 16/16** | 0.54 (1.06) |
| WIPE-PROC | 4/16 (`0.989`) | 2.15 / 2.83 / 2.77 | 1.19, 3.22 \| 2.39, 3.72 \| 2.15, 3.26 | 0.91 (1.25) | 361 | 1,138.5 (1,037–1,239) | **16/16 / 16/16 / 16/16** | 0.19 (0.21) |
| NOINHERIT-PROC | 3/16 (`0.998`) | 1.63 / 2.20 / 1.99 | 1.14, 2.17, 2.28, 2.13, 2.01, 2.01 | 0.89 (1.28) | 502 | 888.5 (829–977) | **16/16 / 16/16 / 16/16** | 0.17 (0.18) |

- **Gate verdict:** `{"G_IMP":true,"G_KM_LATE":true,"G_KM_GROW":true,"G_ACQ":true,"G_KM":true,"G_FA":true,"G_INIT":true,"G_BF":true,"G_COMP":true,"G_CTRL":{"SHUFFLE-PROC":true,"WIPE-PROC":true,"NOINHERIT-PROC":true},"PASS":true}`.
- **False certifications (excluded from `K*`):** median `9` (range `1–26`) out of `~2,400` certs in FULL (`<0.4%`), `3` in `FIXED-ACCUM`, `1` in `INIT`, `4` in `BEST-FIXED`, `3` in `SHUFFLE-PROC`, `3` in `WIPE-PROC`, `2.5` in `NOINHERIT-PROC`.

### 3c. Paired margins (`FULL − arm`, `×10⁻³` laws/label, 16 seeds) & per-level `K*`

| Comparator | Median `Δ(dE)` (`[min..max]`) | Median `Δ(E3)` (`[min..max]`) | Arm Mean `K*` by Level (`L1 / L2 / L3 / L4`) | Med `meanLibT` |
|---|---:|---:|---|---:|
| **FULL** | `dE = +3.96` (`+1.89..+7.78`) | — | **`957.4 / 688.2 / 414.6 / 264.2`** | **76.5** (`meanPolT = 88.0`) |
| FIXED-ACCUM | **`+4.24`** (`+2.05..+7.68`) | **`+8.92`** (`+4.30..+13.85`) | `809.4 / 67.6 / 0.0 / 0.0` | 19.0 |
| INIT | **`+4.01`** (`+1.96..+7.81`) | **`+10.28`** (`+5.79..+15.70`) | `286.8 / 0.0 / 0.0 / 0.0` | 0.0 |
| BEST-FIXED | **`+4.38`** (`+2.10..+7.69`) | **`+8.19`** (`+3.47..+13.28`) | `1217.8 / 0.0 / 0.0 / 0.0` | 0.0 |
| SHUFFLE-PROC | **`+3.89`** (`+1.86..+7.64`) | **`+8.12`** (`+3.76..+13.34`) | `872.2 / 160.6 / 6.7 / 0.0` | 19.0 |
| WIPE-PROC | **`+4.32`** (`+1.89..+7.65`) | **`+8.40`** (`+3.56..+13.46`) | `701.0 / 341.8 / 65.8 / 27.4` | 40.5 |
| NOINHERIT-PROC | **`+4.27`** (`+1.95..+7.84`) | **`+8.98`** (`+4.37..+14.10`) | `816.2 / 75.8 / 0.8 / 0.0` | 20.0 |

FULL reached **Level 4 on 16/16 seeds**, discovering a mean of **`[16.88/20, 24.44/30, 20.25/30, 17.94/30]`** distinct true modules per level.

### 3d. Control non-degeneracy telemetry (16-seed medians `[min..max]`, gated 16/16)

- **`SHUFFLE-PROC`:** `847.5` (`[831..858]`) nonempty births scrambled, `76,314.5` (`[65,161..92,445]`) policy entries reassigned (`20,946.5` chance-correct), **`119,617.5` (`[111,611..133,351]`) scrambled-priority candidates actually evaluated on real delivered labels** (`1,207,337.5` evaluation ticks). Notice `SHUFFLE-PROC` is *non-punitive*: its `E3` (`2.59e-3`) actually exceeds `FIXED-ACCUM` (`1.98e-3`) because chance-correct scrambles occasionally route a context to a valid module!
- **`WIPE-PROC`:** `2` exact episode-boundary wipes (`e = 54, 108`), `2,236` (`[1,898..2,448]`) policy entries wiped while preserving `M` (`meanLibT = 40.5`), `K*`, and mentor stats; mean epoch peak policy sizes `[32.5, 36.6, 33.6]`; **useful post-wipe policy-guided certifications: medians `[209.5, 267.5, 269.5]`, minimums `[150, 223, 228]`** across all 16 worlds, producing a clean sawtooth (`eSixths = 1.19, 3.22 | 2.39, 3.72 | 2.15, 3.26`).
- **`NOINHERIT-PROC`:** `892.5` (`[832..978]`) in-life policy updates, **`671` (`[638..730]`) nonempty policy transmissions forgone** while inheriting `M` intact.

### 3e. Sensitivity checks (dev seeds `1–3` only; `E2 → E3 × 10⁻³`, `(KM FULL v KM-FIXED, ACQ newMods)`)

| Perturbation | Seed 1 | Seed 2 | Seed 3 |
|---|---|---|---|
| default (`E=162, P=32, LfEp=6, mConf=24`) | 5.4→6.2 (7.2v1.8, 20v1) | 7.0→10.1 (12.0v1.5, 37v0) | 6.4→7.5 (7.7v1.5, 20v1) |
| `E = 240` (longer horizon) | 6.1→7.7 (8.5v1.6, 30v0) | 9.4→12.0 (11.9v1.7, 39v1) | 7.4→7.8 (7.3v1.4, 19v0) |
| `P = 16` | 3.7→5.8 (6.7v1.9, 13v0) | 5.0→9.6 (13.0v1.7, 34v0) | 4.2→6.3 (5.9v1.6, 15v0) |
| `P = 48` | 6.0→12.1 (15.5v1.5, 54v0) | 9.0→12.4 (12.6v1.5, 37v3) | 7.3→14.3 (15.5v1.6, 49v0) |
| `LfEp = 4` | 5.3→7.6 (8.1v1.6, 30v1) | 6.2→8.8 (7.9v1.4, 27v0) | 9.7→12.8 (14.1v1.4, 49v2) |
| `LfEp = 9` | 6.0→11.7 (15.1v1.6, 53v1) | 6.5→9.2 (10.6v1.5, 35v1) | 5.7→8.6 (10.6v1.7, 36v0) |
| `qTour = 3` | 6.7→8.2 (8.1v1.6, 26v0) | 7.4→9.9 (9.2v1.5, 30v1) | 4.1→9.6 (12.9v1.7, 42v0) |
| `mConf = 28` *(tight against `W_task=96`)* | 5.7→6.5 (6.0v1.2, 20v2) | 5.4→5.5 (5.4v1.6, 10v0) | 2.9→2.9 (3.5v1.6, 4v0) |

All 18/18 runs across `E, P, LfEp, qTour` perturbations improved cleanly with massive `KM` and `ACQ` margins. At `mConf = 28`, certifying takes ~37 labels, squeezing Batch 5 (`37 + 4×13 = 89` vs `W_task = 96`) and slowing Seed 3 to a flat `2.9 → 2.9` (though `KM` and `ACQ` still beat `KM-FIXED`).

---

## 4. Self-attack: how could `(b)` pass without a real procedure improvement?

1. **The deepest objection: "Any learned ordering `π` is itself produced by a fixed rule reading history — what then plainly distinguishes FULL?"**
   - *Concede the mathematical fact upfront:* Yes. FULL's meta-update rule (`on cert in ctx with mod, increment π[ctx][mod]`, plus 2-mentor max-merge) is fixed in code; the flies do not rewrite the update rule itself. Moreover, because the exogenous tape + FULL's chronological public submission log contains `(ctx, modHid)` pairs, a **centralized archive-reading fixed program** explicitly engineered to tabulate `(ctx, modHid)` from FULL's past submissions could reconstruct an equivalent routing table — just as Astra proved for Design G (and just as the "inlining argument" ruled out Strict L4 in `FLY_RSI_LOG.md`).
   - *What then plainly distinguishes FULL, and what does `(b)` actually prove?*
     - First, **clean separation of knowledge (`M`) vs decision procedure (`π`):** Unlike Design G (where the fact table *was* the entire predictor) and Design F (where holding `M` fixed left `<1%` gain), F2's `M` (what nonlinear circuits exist) and `π` (which circuits to try and compose in each context) are distinct swappable objects. Holding `M` fixed at `t = T` proves that `π` — not the library alone — delivers an **`8.00×` efficiency gain** (`4.00×` against pure-library `KM-FIXED-LIBONLY`).
     - Second, **`π` is a search-control procedure, not a memorized law lookup:** No law ever repeats across the 5,184 training tasks or 2,304 probe tasks; every law has 350 hidden residuals. `π` never predicts `y(x)` directly — it orders hypothesis testing and narrows triple composition from `C(30,3) = 4,060` to `C(5,3) = 10`.
     - Third, **no external archive is needed in live runs (`FULL` vs `FIXED-ACCUM`), and `π` compounds on itself (`PROBE_ACQ`):** Given identical starting modules `M_base`, identical learning rules, and fresh Level 3–4 tasks, having `π_base` lets flies discover `40` vs `1` new Level 3–4 modules (`40` vs `2.5` against Stage-2-only `COMPFIRST`) and acquire a functioning next-level policy (`8.54` vs `0.03e-3`).
     - *Honest boundary:* What F2 demonstrates is **bounded learned-procedure RSI-3 (a separately identifiable context-routing and compositional-proposal policy learned by trial and error and cultural inheritance that does large work at equal module knowledge)** — NOT self-modifying meta-code that outperforms every fixed history-reading meta-algorithm.
2. **"Could `PROBE_LAW` (`8.00×`) be inflated because `KM-FIXED` spends Batches 3–5 on Stage 2b (`5`) and Stage 3a (`10`) instead of searching `M`?"**
   - *Tested directly and ruled out.* `KM-FIXED` uses the exact same `buildQueue` as FULL (so `unmatchedLibCap = 10` tests 10 modules of `M`, then 5 Stage-2b, then 10 `ALL_L1`). To check whether that overhead explained the gap, we simultaneously ran **`KM-FIXED-LIBONLY`** (`compCap = 0, explorePrefix = 0, unmatchedLibCap = 10000`), which devotes **100% of all 5 batches (`25` slots)** purely to `M` in ascending `hid`. FULL still beats `KM-FIXED-LIBONLY` on **16/16** worlds (`p = 1.53e-5`), median **`11.80` vs `3.01e-3`** (**`4.00×`** ratio, `73.5%` vs `26.0%` solve rate). Even testing 25 of `M`'s ~76.5 modules per task hits at most ~33% without context routing.
3. **"Could `PROBE_ACQ`'s `E_next` (`8.54` vs `0.03e-3`) reflect only the `40` vs `1` newly discovered Level 3–4 modules, rather than an improved Level 3–4 *ordering* `π_next`?"**
   - *Valid partial confound — worth naming plainly.* In Phase 2 of `PROBE_ACQ`, `FULL-START` holds ~40 Level 3–4 modules plus its newly learned Level 3–4 policy `π_next`, while `FIXED-START` holds only ~1 Level 3–4 module. So `E_next` (`8.54` vs `0.03e-3`) measures the **joint** payoff of acquiring both new modules and `π_next` from equal starting `M_base`, rather than stripping `M_3..4` to equality in Phase 2. (Note that `PROBE_LAW` at `T` *already* shows the Level 3–4 equal-`M` routing advantage directly: at equal `M`, FULL solves `90.0` L3 + `76.6` L4 = `166.6` tasks vs `KM-FIXED`'s `11.0 + 11.1 = 22.1` tasks — **`7.5×`** on L3–L4 alone!) Still, adding an explicit Phase-2 equal-`M` shadow check on `FULL-START`'s acquired L3–L4 library would sharpen `PROBE_ACQ` even further.
4. **"Audit finding — subtle ~1.5 pp Level-1 rejection drift in `buildTape`!"**
   - *Caught by auditing why `BEST-FIXED` (`BF_BATCH_L1`) drifted slightly downward (`3.03 → 2.93 → 2.73e-3`, `4/16` positive `dE`).* Checking `buildTape` on dev seeds 1–5 revealed why: Level 1 has `20` unique modules (`7,000` laws) while Levels 2–4 each have `30` unique modules (`10,500` laws). Because `buildTape` drew `(ctx, lvl)` *inside* the `excludeTTs` rejection loop, once ~15% of Level-1 laws were used vs ~10% of L2–L4 laws, rejection sampling rejected Level-1 slightly more often in Third 3 (`~25.1% → ~24.0% → ~22.5%` Level-1 tasks across thirds on dev seeds 1–5).
   - *Impact:*
     - On **`PROBE_LAW` and `PROBE_ACQ`:** **zero impact** (both comparators run on the exact same probe tape).
     - On **`FULL`:** slightly *harder* (`FULL` solves L1 at the highest rate, so fewer L1 tasks in Third 3 slightly reduces `E3_FULL`).
     - On **L1-dominated arms (`BEST-FIXED`, `INIT`, `FIXED-ACCUM`, `NOINHERIT-PROC`):** nudges their expected `dE` slightly negative (shifting `dE > 0` from ~`8/16` to `3–4/16`), which makes it slightly easier for `NOINHERIT-PROC` to fail `(a)` on its own. (By contrast, `SHUFFLE-PROC` was `8/16`, `r32 = 1.00`.)
   - *Fix before any registered bank:* Move `const ctx = ...; const lvl = ...;` **outside** the `excludeTTs` rejection loop (2 lines) so every third is mathematically guaranteed to be exact `25.0%` per level. We did **not** edit and rerun `8111–8126` so the exploration screen remains a single clean run.
5. **"Does `ctx ∈ {0..5}` leak the answer?"**
   - *Ruled out.* Every world draws fresh random context-to-module assignments; `BF_DEV_PRIOR_LOO` (carrying another world's full `(M, π)`) scored `0.227e-3` (worse than empty `INIT`'s `0.55e-3`). Within a world, `ctx` narrows 110 modules to 20 modules × 350 residuals = `7,000` distinct laws — only useful if `π` is actually learned.

---

## 5. Weaknesses

1. **Small Level-1 rejection drift in `buildTape` (~25.1% → 22.5% across thirds).** Documented in Section 4.4; trivial 2-line fix (`draw ctx, lvl before rejection`) should be applied before any registered final.
2. **Constructed discrete context world with fixed meta-rule.** Contexts are clean discrete tags `0..5` with exact noiseless `MUX(w, ~v, u)` + 350 affine residuals; the update rule for `π` and the combinator `comb` are fixed in code.
3. **Bounded hierarchy (`L = 4`, 110 modules).** Efficiency plateaus once all 6 contexts acquire their 20 modules (already approaching ~99.8% solve rate on the fastest screen seed `8111–8126`).
4. **Budget tightness under high `mConf` (`mConf = 28`).** Because 5 batches of `B = 5` require `~4×13 + 9 + mConf` ticks, `W_task = 96` has only ~11 ticks of headroom at `mConf = 24`; pushing `mConf` to `28` clips Batch 5 on slower dev seeds.
5. **Minor naming mismatch between `definitions.md` and `gate.mjs` telemetry field.** `definitions.md` refers to the `WIPE-PROC` post-wipe regrowth counter as `postWipePolicyCerts[1..2]`, implemented in `world.mjs`/`gate.mjs` as `policyGuidedCerts[1..2]` (identical definition and gating check).
6. **Tuning exposure on dev seeds `1–5`.** `K1, Kctx, B, Lmax, W_task, E, LfEp, blindCompCap, explorePrefix` and Stage-2a triple shuffling were adjusted on dev seeds `1–5` after inspecting dev curves (all disclosed in Section 2; `definitions.md` and `8111–8126` untouched during tuning).

---

## 6. Pass estimate (48 fresh seeds, frozen code and gate)

- **Numerical pass probability on a 48-seed fresh final: ~96–98% (with the 2-line `buildTape` stationarity fix applied before freeze).**
  - **`G_IMP`, `G_KM_LATE`, `G_KM_GROW`, `G_ACQ`, `G_FA`, `G_INIT`, `G_BF`, and paired `FULL > control`:** **>99.5%**. Every single one passed **16/16** with massive minimum margins across all 16 screen seeds (`min dE_FULL = +1.89e-3`; `min (FULL − KM-FIXED) = +7.19e-3`, min ratio `5.05×`; `min gapGrow = +4.93e-3`; `min ACQ newMods = 27 vs max 3`; `min (E3_FULL − E3_FA) = +4.30e-3`).
  - **Main residual risk (~2%):** Under a perfectly stationary `buildTape` (after the 2-line fix), `SHUFFLE-PROC`, `WIPE-PROC`, and `NOINHERIT-PROC` each have `E[dE] <= 0`, so each independently has at most `~0.66%` probability (`≥ 33/48`) of falsely passing `(a)` by binomial chance (~`2%` union risk across the three controls).
- **Pre-freeze review recommendation:** Fix the 2-line `buildTape` stationarity bug (`draw (ctx, lvl)` outside the `excludeTTs` loop) and align the `policyGuidedCerts` field name in `definitions.md` before locking for a fresh registered bank. With those two minor cleanups, Design F2 directly answers every single requirement of the Astra/Sol review with a **4×–8× equal-knowledge effect** and **16×–40× new-module acquisition effect** on a common opaque exogenous tape.
