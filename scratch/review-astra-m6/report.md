# Milestone 6 pre-freeze review

**Decision: register I, with the three changes below. Do not freeze H as written.** The question is whether a fixed population's accumulated knowledge sustains a rise in discovery rate through tick 80,000. Both FULL arms show that rise on their exploration screens. Neither screen shows that continued acceleration is unique to self-earned experiments, or that it persists indefinitely. In I, the solve rate is effectively at its ceiling by 320,000 ticks despite the law-space gate still reporting only 26% found.

I reviewed commit `52d87ad71934f1e547eba0209aa9a6eddd4a38a9` with Node v22.19.0. I used the saved exploration screens and fresh review seeds 8771-8786 and 8791-8794, not a registration bank. All interventions below were in memory. Counts are over worlds, not ticks or flies. `D` is solve slope Q4 minus Q2; `A` is knowledge slope Q4 minus Q2. A pass on (a) needs two tests: one strict joint ordering of Q2, Q3, Q4, and a separate strict factor of 1.2. It tests rising **rates**, not that the increments between rates are themselves rising. These distinctions matter to the [brief, lines 12-30][brief] and to the narrower [RSI-2 and RSI-3 conclusions, lines 656-662 and 690-703][rsi].

## I: GO for a finite-horizon, knowledge-conditioned access claim

**The strongest near-match removes successful answers from the grant decision.** I kept the same plots, actions, answers, scoring, and two-point learner. A fly that selects a fitted tube receives its reading whether or not its answer is correct; at the surface the ordinary independent blind-grant tape funds the reading. No outcome enters that decision. This arm passed both parts of (a) and `A>0` on 16/16 fresh seeds. FULL beat it on `D` on **7/16**, and on `A` on **7/16**. This is not a claim of statistical equivalence. The explanation is visible in [I world, lines 83-115, 122-124][iw]: in FULL **every** keyed response is correct. Once a fly has a fitted address, a keyed visit and a successful keyed prediction are the same event. The test cannot distinguish those two reasons for granting the next observation. Both require a growing notebook; neither requires an improving learning rule.

Here are the other interventions on the same 16 seeds, 8771-8786. `a1/a2/A+` gives the three win counts out of 16, and the ratio range is per seed, not a ratio of medians.

| Source of knowledge or grants | a1/a2/A+ | Q4/Q2 | What this tests |
|---|---:|---:|---|
| FULL, unmodified | 16/16/16 | 2.268-2.406 | 120,232-127,295 grants. Every grant is earned. |
| Original independent 1/17 FEED | 4/0/15 | 0.983-1.014 | 74,597-75,546 grants. Its own small knowledge-slope rise is often positive, even though (a) fails. |
| Fixed law clock, no learning from play | 16/16/0 | 1.628-1.681 | Supply one true breadth-first tube per plot every 100 ticks. Exactly 12,800 fits at T1, zero change in knowledge slope. A fixed external curriculum passes (a). |
| Independent 10% FEED, same chosen source | 5/0/16 | 0.988-1.019 | 127,050-128,640 grants, roughly FULL's total volume. FULL beats it on both `D` and `A` on 16/16. Total volume alone does not explain FULL. |
| One grant every attempt, same chosen source | 16/16/16 | 2.277-2.421 | Precisely 1,280,000 grants; no outcome, clock ramp, or oracle fit. FULL beats it on **0/16** for either difference. It has many more labels than FULL, not more attempts. |
| One grant per plot per 17-tick block, use first keyed visit or else last tick | 16/16/16 | 1.698-1.765 | No score read. 75,286-75,295 grants, including the final partial block. Even the blind *volume* passes (a) and has rising knowledge acquisition if allocated to useful visits. FULL still wins both paired differences on 16/16. |

The last comparison does not assume a fly knows tomorrow's weather. It spends once at the first eligible opportunity in the current block. Allowing unused credits to accumulate makes the alternative stronger still: issue one per plot at every multiple of 17; spend on a keyed visit or on surface samples while roots are incomplete. It spent only 47,841-54,731 credits by T1. Order, factor, and `A>0` again won 16/16; FULL still won both paired tests 16/16. **Credit issuance** is constant here, not the rate at which credits are spent. By contrast, the grant-every-attempt intervention has truly constant issuance *and* delivery apart from a leaf lacking a child. None of these is the original FEED or evidence of a hidden schedule in FULL.

**The law space is large; the performance space is much smaller.** There are 2,863,311,488 site-specific responses but only 289 coefficient pairs. Depth buys access to a new site, not a harder inference problem. Landscape keys and site IDs determine the law and frequency, not its visitation time. The notebook sees one public target/frequency and a labeled point, needs two distinct inputs, and uses its fitted coefficients for prediction. Nature checks the answer; the observer-side coefficient assertion either succeeds or stops the run. Neither truth coefficients nor certification are policy inputs ([I world, lines 16-56, 63-67, 83-116][iw]). No higher reward for deeper solves. If a fraction `f` of plot-frequency pairs has a fitted address, the stationary per-attempt success probability under uniform tickets is `1/17 + (16/17)f`. That map is linear in *frequency coverage*. Accumulating accessible addresses is sufficient; counting site fits is not the same as expanding coverage.

On the original 8311-8326 screen, FULL covered 16.43%-20.10% of plot-frequencies. Its accessible fraction was 24.934%-24.946%; maximum depth was 10-12 and only five terminal fits occurred across all 16 worlds ([I report, lines 27-39][ir]). The accessible denominator `128 + 4*(K - fitted leaves)` is a valid set size in FULL's monotone forest, but when leaves are scarce it makes the answer nearly 1/4 whatever the solve rate. The independent coverage measurement, not (b) alone, establishes headroom at T1. All eight 10k solve increments rose on every screen seed ([I report, lines 41-48][ir]). That argues against a single lucky window at T1.

I extended the same FULL trajectories, changing only the allowed horizon and reading counters. Four fresh worlds, 8791-8794:

| Tick | Occupied pairs out of 65,536 | Last 20k OLS solves/tick, out of 16 | Interpretation |
|---:|---:|---:|---|
| 80,000 | 10,499-11,732 | 2.4221-2.6019 | Substantial headroom. |
| 160,000 | 62,223-62,550 | 14.7043-14.8268 | Already about 95% of frequencies covered. |
| 320,000 | 65,535-65,536 | 15.9995-16.0000 | Three of four worlds cover every plot-frequency pair; the fourth lacks one. |

Even at 320k **all four meet both inequalities individually** if the gate simply widens its quarters to 80k. Seed 8791's four slopes were `1.4011, 10.7300, 15.8767, 15.9984`; its last two *20k* slopes were `15.9995, 15.9999`. All four had still found only 26.26%-26.38% of accessible sites. This is a counterexample to using (a)+(b) as a plateau detector, not a four-seed significance claim. With an integer sign test four wins give only `1/16`.

**Budget, controls, and gate.** Each arm scores 16 attempts per tick, one per living plot. Death replaces the occupant; all arms consume the whole exogenous ticket regardless of action. FEED replaces rather than adds a label opportunity. Source choices diverge with notebooks, so pair worlds, not individual labeled examples. WIPE actually clears partial and full records every 5k; each 20k window contains four complete wipe cycles. NOINHERIT erased 5,179-5,214 fits, used 2,047-2,279 fitted predictions and had zero pre-birth uses per screen world. FULL used 44,636-56,166 pre-birth records. FROZEN retained none. See [I world, lines 72-88, 99-127][iw] and [I report, lines 15-39][ir]. Equal effort means equal attempts, not equal CPU cycles, grants, or label identities.

I recomputed the saved verdict from its raw trajectories and checked the independent [audit, lines 16-76][ia]. Integer samples, rational OLS, cross-products, strict comparisons, integer binomial tails, ties retained, the all-seeds exhaustion check and seed-keyed pairing match the definition ([I gate, lines 3-62][ig]). FULL passed the positive tests 16/16 on screen; no named control had a factor win. FEED nevertheless had `A>0` on **15/16 original worlds**, independently of the similar fresh result. A control failing (a) is not a proof that it does not learn progressively. The [dev decision, lines 3-15][id] discloses one unchanged configuration on seeds 1-5. The four file hashes match both dev and screen headers and current bytes; the [runner, lines 7-27][is] retains raw samples and refuses overwrite. This supports version consistency, not independent proof of when the concept was conceived.

**Required before I registration:**

1. Freeze the claim as: *through 80,000 ticks, 16 fixed-attempt lineages increased their solve rate and their rate of acquiring certified site predictors; both rises exceeded those under a blind, independent grant on the chosen source*. Say that inherited notebooks determine access. Do not claim that correctness-contingent grants are necessary, that every constant external budget fails, that new mathematical forms are discovered, or that the rise persists past T1.
2. Keep the original gates, and require operational headroom at T1 on **every** seed: `2*bands < bandSlots`, in addition to the accessible-site fraction. Record band coverage by quarter and the two final 10k solve increments per world. Preregister a late-window check (last 10k increment strictly greater than the preceding 10k, exact seed sign test) rather than relying on Q4's average. Disclose this amendment was motivated by seeing the 320k saturation probe.
3. Freeze a volume-matched, outcome-independent FEED comparison. For each paired world, use FULL's per-plot total grant counts to place that many grant ticks uniformly without replacement on a separate tape; the comparator does not see future ticks, FULL targets, or answers. Keep its own source policy. Test paired `D` and `A` against this arm, keep original FEED, and report child versus root labels. This freezes a test of temporal allocation at equal total grants, not equality of examples or of grants to the frontier. Report the source-only near-match alongside it. Lock one runner, seed list, and raw-record/hash audit before exposing a new bank; do not tune to these review seeds.

## H: NO-GO as specified

**The reported numerator need not belong to the reported reachable set.** [H definitions, lines 36-40][hd] define reach by the *true* parent being usable. [H world, lines 313-338, 453-479][hw] let a hypothesis use any usable candidate parent in its block. A wrong parent can produce exactly the same affine function, so certification does not establish that the true parent is available. On fresh FULL seed 8791 at 80k there were **337 certified sites, 135 non-root certificates with `law !== trueH`, and 13 certified sites whose actual true parent was not usable**. At 160k those counts were 1,815, 339 and 39. All eight other FULL worlds (8771-8778) also had certificates outside the set at T1, 2-20 per world. I tested each certified non-root's `blkObj.parents[Math.floor((trueH >> 1)/28)].usable`; this is a set-membership counterexample, not a claim that the affine predictor is wrong. Independently, `K* <= usable` and `Reach = 32 + 3*usable` force (b) to pass on every possible T1 trajectory. The screen's 0.244-0.281 ratios cannot distinguish a growing frontier from saturation of useful puzzles.

**Lazy allocation does change the experiment stream.** Block contents and search permutations are seed/address keyed, so there is no late-time draw of easier truths ([H world, lines 196-240, 248-259][hw]). But a newly created block starts with `usableParents: 0`, even when it was allocated *because* a parent is usable. The next lookup trusts the cache; it is corrected at a later `refreshUsable()` ([H world, lines 212, 264-277, 298-308, 435-441][hw]). On seed 8793 I counted **136 rejected lookups** for an existing block with an actually usable parent. Initializing the counter from the parent array changed ordinary FULL from `57,651 solves / 242 certified` to `58,844 / 247`; both still met (a)'s per-seed inequalities. This does not explain away the screen. It does disprove the assertion that lazy allocation is behaviorally inert.

**A clock passes the capability gate, even with the real learner.** H uses a 44-of-60 threshold and a precomputed solve probability ([H world, lines 37-57, 76-102, 412-426][hw]). A small increase in predictable bits in the blind tail can produce a large relative increase in solve rate. One solve still counts as one. On the original screen the blind FEED got just 1,975-2,059 experiments versus FULL's 46,472-88,972; FEED already passed the ordering test **14/16** (`137/65536`) but had just **1/16** factor wins. On fresh 8771-8778:

| Intervention | Joint order / factor / `A>0` | Per-seed Q4/Q2 | Interpretation |
|---|---:|---:|---|
| One ordinary independent FEED puzzle per tick | 8/8, 8/8, 0/8 | 1.529-1.862 | Exactly 80,000 external experiments. Real hypothesis tests, no solved puzzle supplies a training example. (a) passes twice at `1/256`. |
| Install one true law every 250 ticks, breadth-first; disable learning | 8/8, 8/8, 0/8 | 2.658-2.691 | Exactly 320 correct laws at T1, zero training experiments. The exact Q2 and Q4 knowledge slopes tie on all eight seeds. |

Neither alternative reproduces the knowledge-slope test. On these same eight worlds FULL beats the one-experiment clock on `D` and `A` in every pair, yet **the clock beats FULL on final solves in every pair** (113,735-135,787 versus 55,304-96,629). The constant-law oracle beats FULL on `D` in every pair despite its perfectly flat acquisition rate. FULL's rise in `K*` and its paired advantage over blind FEED are real evidence, not consequences of adding points for depth. The stronger FEED illustrates why "a constant supply fails" is false without specifying the supply. Aggregate experiments are not exact matched examples.

**Finite space, longer runs.** The report calls the strata unbounded ([H report, lines 19-27][hr]). In code `MAX_SAFE_L=28`; greater depths are sampled with a 32-bit placeholder ID and skipped by **every** experiment ([H world, lines 120-129, 375-394, 432-441][hw]). Before duplicate rejection the geometric tail above 28 has mass `0.88^29 = 2.45%`. The nominal learnable strata contain about `1.10e15` site addresses, not infinitely many; a 32-bit RNG also cannot sample every address of the largest strata uniformly. With 28 binary inputs even the number of distinct affine functions is finite. The depth cutoff is not binding on the 16 screen worlds (deepest usable stratum 5-6). Nominal breadth is not the same as puzzle exposure. Weighting certified sites by single-draw stratum probability, `sum_L .12*.88^L*K*_L/(32*3^L)`, gives 24.3%-27.4% on this screen. This is pre-rejection draw mass, not the probability of solving a held puzzle.

On seed 8791 the successive 20k solve slopes through **160k** were `0.185, 0.518, 1.165, 2.288, 3.495, 6.171, 9.920, 14.442`; last `K*` slope `0.02944` laws/tick, max usable depth 8. The authors' dev seed 1 also rose through 160k ([H report, lines 102-105][hr]). I stopped the 320k FULL extension after the 160k checkpoint (265 seconds, versus 8 seconds to its 80k checkpoint); I have **no 320k FULL measurement**. It would be wrong to project these slopes to 320k or infinity. The absolute solve ceiling is 128 per tick.

The **original, unmodified blind FEED passes (a) at 320k** if quarters are widened to one fourth of each horizon. On the same 8771-8778 trajectories the order/factor win counts were `7/8, 2/8` at 80k, `8/8, 6/8` at 160k, and `8/8, 8/8` at 320k (`1/256` for each last test, ratios 1.289-1.708). Even the qualitative comparison with the named external control is specific to the chosen horizon.

**Population, leaks, and handoff.** There are 128 scored attempts per tick; death replaces one fly. The FEED oracle is a separate puzzle buffer and RNG, not a 129th scored fly ([H world, lines 398-426, 602-650][hw]). Held puzzles are replaced on solve or death, so arms share a world and encounter-generation rule, not the identical realized puzzle tape promised by [H definitions, lines 13-22][hd]. Truth is used to generate observed labels and to integrate the probability that noisy guesses are correct. The candidate is selected by the ledger and usable parents, not by `trueH` or `kStar`; neither the true-parent leak into choice nor a certification feedback channel was evident. Equal attempt budgets do not equalize the number of scored-mask label opportunities produced by those attempts.

NOINHERIT expires the deceased writer's contributions to a *shared* ledger, not every record a newborn can read. SHUFFLE relocates fresh inherited material but discards previously scrambled material at the next handoff ([H world, lines 499-548, 560-591][hw]). That is scrambling **plus forgetting**, not E2's persistence-matched content control as stated in [H definitions, lines 23-26][hd]. The change was motivated on dev seeds by an identity-map pathology and disclosed before the screen, not secretly made after the screen ([H report, lines 41-54][hr]). Every screen world exercised it: 41-127 laws moved and 541,717-1,958,036 direct scrambled **aspect-attempts**, not that many distinct decisions or solves. NOINHERIT formed 133-253 laws and expired 42-139. The [survivor fixture, lines 96-118][hf] checks preservation, not matched retention.

I separated the two handoff effects on 8771-8778. Stock SHUFFLE produced 2,147-2,609 solves, with 0/8 factor wins. Re-scrambling successor-owned records on **every** death without the TTL produced 2,159-2,891 solves and 1/8 factor wins. Keeping the one-generation TTL but handing records to their original hypothesis slots produced 5,694-11,955 solves and 3/8 factor wins. None passed (a); preserving content nevertheless beat stock on endpoint solves in every pair. This supports a contribution of content, but neither “the TTL was necessary for this screen” nor “scrambling alone caused the whole gap” follows. WIPE has a separate phase artifact: it passed `A>0` 16/16 while repeatedly erasing its ledger, including at 80k; its own capability gate failed ([H report, lines 64-75, 89-97][hr]).

**Gate and exposure.** The arithmetic itself is right: integer OLS, strict cross-products (including equality at 1.2 as a non-win), integer binomial tail, ties retained, and all-seed (b) ([H gate, lines 13-61, 73-99, 141-196][hg]). The supplied screen reconstructs PASS from its saved summaries. Unlike I it saves no raw trajectory, accepts an undefined slope as zero, pairs by array index, and does not reject duplicate worlds. Replacing each arm's rows with 16 copies of that arm's first screen row still gives `PASS=true`; this is a gate-integrity fixture, **not** an allegation about the actual screen. The current local CLI makes one ordered row per arm/seed. The report discloses an initial setup and a multi-candidate dev sweep, including tuning `d`, `S0`, `tau`, `rho` and block growth after seeing FULL/FEED curves to place FEED below the factor threshold. The definitions claim a pre-curve freeze; the commit contains the gate and screen together. This is exploratory evidence, not independent registration.

**Honest H label:** an inherited affine almanac raises solve and certified-predictor acquisition rates over the specified 80k windows, more than a *blind-rate* external stream, in a very large bounded world. To reconsider H, first fix the parent-count cache and check lazy versus eager behavior; replace or qualify the reach statistic with a defined set intersection and exposure-weighted headroom; specify the actual one-generation control and its retention-matched comparison; and persist raw, seed-keyed records with integrity checks. Those are changes to the tested protocol. Do not carry the old screen forward as validation of a repaired world.

## Reproducing the counterexamples

The following is a read-only Node 22 probe from the repository root (Git Bash). It reproduces the two ordinary fixed-grant counterexamples and I's answer-independent access arm on the real world and gate code. It writes no files. For H's linear-law oracle, insert the breadth-first installation before the WIPE check and run FROZEN instead; for I's oracle, fit consecutive IDs in each plot at `t%100===0` using points at 0 and 1 from that site's true function, and skip ordinary `observe` calls. For I's extension, add `320000` to the horizon whitelist at line 62, leave constants unchanged, and compute 20k slopes from consecutive groups of 200 trajectory samples.

```bash
node --input-type=module <<'JS'
import { readFileSync } from 'node:fs';
import { score as hs } from './planet/design-h/gate.mjs';
import { score as is } from './planet/design-i/gate.mjs';
async function variant(dir, old, replacement) {
  const s = readFileSync(`planet/design-${dir}/world.mjs`, 'utf8');
  if (s.split(old).length !== 2) throw Error('unexpected source');
  const url = 'data:text/javascript;base64,' + Buffer.from(s.replace(old, replacement)).toString('base64');
  return (await import(url)).run;
}
const h = await variant('h', 'if (rFeed() < p0)', 'if (k === 0)');
const rich = await variant('i', 'const blindGrant = fieldDraw(feed) === 0;', 'const blindGrant = true;');
const access = await variant('i', '? blindGrant : correct', '? (source !== undefined || blindGrant) : correct');
for (let seed = 8771; seed <= 8786; seed++) {
  if (seed <= 8778) {
    const r = h(seed, 'FEED'), m = hs(r);
    console.log('H', seed, r.labels, m.monoWin, m.ratio12Win, m.kRiseWin);
  }
  for (const [name, run] of [['I-rich', rich], ['I-access', access]]) {
    const r = run(seed, 'FEED'), m = is(r);
    console.log(name, seed, r.grants, m.order > 0n, m.ratio > 0n, m.A[0] > 0n);
  }
}
JS
```

[brief]: <C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/scratch/m6-nofade-brief.md>
[rsi]: <C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/docs/FLY_RSI_LOG.md>
[iw]: <C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-i/world.mjs>
[ir]: <C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-i/report.md>
[ig]: <C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-i/gate.mjs>
[ia]: <C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-i/audit.py>
[id]: <C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-i/dev-decision.md>
[is]: <C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-i/screen.mjs>
[hw]: <C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-h/world.mjs>
[hr]: <C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-h/report.md>
[hd]: <C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-h/definitions.md>
[hg]: <C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-h/gate.mjs>
[hf]: <C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-h/fixtures.mjs>
