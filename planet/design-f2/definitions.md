# Design F2 ("The Context-Routed Foundry"): fixed definitions (frozen before running FULL)

World, arms, probes, and parameters: `world.mjs` `CFG` (fixed population `P`, lifespan `Lf` a multiple of
episode window `W_task`, `D = 10` input bits, `C` observable task contexts, `L` hierarchical module levels
with per-world hidden context-to-module structure, `350` 1-to-3-bit affine residuals per module, `B` parallel
hypothesis slots per label, horizon `T = E * W_task` with `E` divisible by `6`, exogenous common chronological
tape with opaque task handles). Gate: `gate.mjs`.

## Separation of Knowledge and Learned Decision

Every fly holds two cleanly separated, independently swappable state objects:
1. **Module library `M` (knowledge):** bounded unordered set of discovered nonlinear Boolean circuits (cap
   `Lmax`), with fixed capacity eviction.
2. **Learned decision policy `π` (procedure):** a separate bounded context-routing and proposal table mapping
   `(context, module)` to observed utility weights. Given `(M, π, ctx)`, a single unified queue builder
   decides:
   - which modules in `M` to test first (Stage 1a: `π[ctx][m] > 0` descending, ahead of unmatched `M`), and
   - which compositional triples `comb(a, b, d)` to propose next (Stage 2a: triples from `π[ctx] > 0` modules
     ranked by sum of weights, ahead of blind triples from `M`).

Swapping `π` for `EMPTY_POLICY` while keeping `M` bit-for-bit identical isolates the exact contribution of
the learned decision at equal knowledge.

## Common Chronological Tape & Accounting

- **Exogenous tape:** generated once per seed by an isolated RNG (`rTape`) before any arm runs. For every
  episode `e ∈ [0, E)` and fly slot `k ∈ [0, P)`, the tape specifies an **opaque random 32-bit handle**
  (strictly unique, zero encoding of module/level/residual), an observable context `ctx ∈ [0, C)`, and
  `W_task` ordered labeled examples `(x_s, y_s)` for a distinct, non-repeating hidden law.
- **Chronological delivery:** all arms see the exact same `(handle, ctx)` at every episode boundary and the
  exact same `(x_s, y_s)` at every tick `s` while active. Early certification stops label delivery for the
  remainder of the episode (no early access to episode `e + 1`, no access to future ticks or truth).
- **Real labels `L_real` vs charged labels `L_chg`:** `L_real` counts every delivered `(x, y)` event.
  `L_chg` equals `s` on an episode where the fly certifies at step `s <= W_task`, and equals `W_task` on any
  unsolved episode (charging failures so no arm can inflate efficiency by abandoning hard tasks early).
- **Certified-correct laws `K*(t)` (evaluator-side only, never read by flies):** cumulative count of distinct
  newly certified laws whose predicted 1,024-bit truth table equals the task's true truth table on all
  `2^10 = 1,024` inputs, deduplicated by exact truth table.
- **Window sample efficiency (exact rational in BigInt):**
  - First third: `E1 = dK*(0, T/3] / dL_chg(0, T/3]`
  - Middle third: `E2 = dK*(T/3, 2T/3] / dL_chg(T/3, 2T/3]`
  - Last third: `E3 = dK*(2T/3, T] / dL_chg(2T/3, T]`
  - Within-run improvement: `dE = E3 - E2` (exact BigInt rational).

## Live Arms (all on the identical exogenous tape)

- **`FULL`:** learns `(M, π)` by trial and error; inherits and recombines `(M, π)` from two living mentors
  selected by size-`qTour` tournaments on observed within-life efficiency (`lawsFound / labelsUsed`).
- **`FIXED-ACCUM` (live fixed-order accumulator):** identical `M` accumulation, composition, inheritance,
  lifespan, compute `B`, and storage `Lmax`, with `π` permanently fixed to `EMPTY_POLICY` (ascending `hid`
  order, blind random Stage-2 triples, first sampled mentor consuming the same RNG draws).
- **`INIT` (frozen initial learner / DATA-MATCHED):** frozen at `(M = ∅, π = 0)` on the identical tape
  (also given chronological access to the public stream of past FULL submissions released after each episode).
- **`BEST-FIXED` (dev-selected static prior):** winner of a pre-declared fixed-procedure menu swept on dev
  seeds `1–5` (with leave-one-out evaluation for any dev-prior candidate), locked before exploration seeds.
- **`SHUFFLE-PROC` (control, `π`-only):** identical `M` learning and inheritance to `FULL`; at birth,
  scrambles inherited `π` blind to truth (preserving exact per-context count and score multiset, reassigning
  to random modules in inherited `M`; chance-correct allowed).
- **`WIPE-PROC` (control, `π`-only):** identical to `FULL` except at `t = T/3 + 1` and `t = 2T/3 + 1` (exact
  episode boundaries), every fly's `π` is reset to `EMPTY_POLICY` while `M`, certified laws `K*`, and mentor
  performance history (`lawsFound`, `labelsUsed`) remain intact (zero mid-episode residual evidence lost).
- **`NOINHERIT-PROC` (control, `π`-only):** learns `(M, π)` within life and inherits `M` intact, but resets
  only `π` to `EMPTY_POLICY` at every birth.

## Paired Equal-Knowledge Shadow Probes (on fresh unseen tasks)

1. **`PROBE_LAW` (at `t = T/3` and `t = T`):** snapshot FULL's 32 flies `(M_k, π_k)`. Draw a fresh unseen
   exam tape (zero truth-table overlap with training or other probes) shared identically by both rankers:
   - `FULL` uses `(M_k, π_k)`.
   - `KM-FIXED` uses `(M_k, EMPTY_POLICY)` — exact same `M_k`, same candidate ops, same `B`, same `W_task`,
     same labels, read-only (no write-back).
   Measure exact rational efficiency `E_probe(arm, t_p) = K*_probe / L_chg_probe`.
2. **`PROBE_ACQ` (at `t = T`, new-module & next-decision acquisition):** snapshot FULL's 32 flies at `t = T`
   and strip all Level `> 2` modules and all Level `> 2` policy entries, giving both arms the **exact same
   starting module set `M_base`** (Levels `1..2` only, zero Level `3..4` modules):
   - `FULL-START`: starts with `(M_base, π_base)` (FULL's learned policy restricted strictly to `M_base`).
   - `FIXED-START`: starts with `(M_base, EMPTY_POLICY)`.
   Run both with the **exact same learning and inheritance rule** on a fresh exogenous stream of `E_acq`
   unseen Level `3..4` training episodes (Phase 1), recording distinct true Level `3..4` modules discovered
   (`newMods`). Freeze both and evaluate on a fresh unseen Level `3..4` exam of `E_eval` episodes (Phase 2),
   recording exact rational efficiency `E_next = K*_eval / L_chg_eval`.

## Gate (exact one-sided sign tests over all seeds; ties = non-wins; exact BigInt integer binomial tail, p < .01)

Every sign is computed **exactly** in BigInt rational/integer arithmetic. Ties (`0`) count as non-wins and
remain in denominator `n`. Exact integer binomial tail: `sum_{i=k}^{n} C(n, i) * 100n < (1n << BigInt(n))`.

- **(a) `G_IMP`:** `dE_FULL > 0` (`p < .01`).
- **(b) `G_KM` (THE equal-knowledge test):**
  - `G_KM_LATE`: `E_probe(FULL, T) > E_probe(KM-FIXED, T)` (`p < .01`), AND
  - `G_KM_GROW`: `(E_probe(FULL, T) - E_probe(KM-FIXED, T)) > (E_probe(FULL, T/3) - E_probe(KM-FIXED, T/3))` (`p < .01`), AND
  - `G_ACQ`: `newMods(FULL-START) > newMods(FIXED-START)` (`p < .01`) AND `E_next(FULL-START) > E_next(FIXED-START)` (`p < .01`).
- **(c) `G_COMP` (paired live competitors):**
  - `G_FA`: paired `E3_FULL > E3_FIXED_ACCUM` (`p < .01`), AND
  - `G_INIT`: paired `dE_FULL > dE_INIT` (`p < .01`) AND paired `E3_FULL > E3_INIT` (`p < .01`), AND
  - `G_BF`: paired `dE_FULL > dE_BF` (`p < .01`) AND paired `E3_FULL > E3_BF` (`p < .01`).
- **(d) `G_CTRL` (each control `X` in `SHUFFLE-PROC`, `WIPE-PROC`, `NOINHERIT-PROC`):**
  - paired `dE_FULL > dE_X` (`p < .01`), AND
  - paired `E3_FULL > E3_X` (`p < .01`), AND
  - `X` does **not** pass `(a)` on its own (`!passesA(X)`), AND
  - per-world non-degeneracy holds on every seed:
    - `SHUFFLE-PROC`: `shufBirths > 0 && shufEntries > 0 && shufEvalCands > 0` (scrambled-priority candidates actually evaluated on real labels);
    - `WIPE-PROC`: `wipeEvents === 2 && policyEntriesWiped > 0 && postWipePolicyCerts[1] > 0 && postWipePolicyCerts[2] > 0` (useful post-wipe regrowth in both wiped epochs);
    - `NOINHERIT-PROC`: `inLifePolicyUpdates > 0 && nonemptyTransmissionsForgone > 0`.

**PASS = `G_IMP && G_KM && G_COMP && G_CTRL(SHUFFLE-PROC) && G_CTRL(WIPE-PROC) && G_CTRL(NOINHERIT-PROC)`.**

## Seeds

- Dev tuning & `BEST-FIXED` selection: dev seeds `1–5` only (every tuning choice disclosed in `report.md`).
- Integrity fixtures: dev seeds `1–3` + synthetic unit tests.
- Exploration screen: seeds `8111–8126` only, run once after freezing config and `BEST-FIXED`.
- Reserved banks `960000–999999` and prior region `7801–7826`: never run.
