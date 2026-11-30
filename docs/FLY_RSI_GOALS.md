# Bounded fly-RSI (frozen 2026-11-18, before any L2 or L3 tuning)

**Bounded RSI for our flies, not general RSI.** Each level must be:
- done by the flies themselves, inside the world;
- driven by their own experience;
- shown on fresh seeds.

It is bounded because the menus, the meta-rules and the world are hand-written, and there are only two levels.

| Level | Claim | Evidence |
|---|---|---|
| L0 | Flies learn during life, and it helps | G4 (closed) |
| L1 | Flies improve their own learning program | G5 and G7c (closed) |
| **L2** | Flies improve **their own improver**: they retune the genes that control L1 revision (taste and movement cap, prune, z) from their own experience, beating evolution, a matched sham and no tuning | this document |
| **L3** | **Bounded compounding:** improving the improver makes L1 self-improvement pay at least 50% more | this document |

## World (opt-in `brainSwitch` {mul: [1, 12], switch: .001})

The energy cost of each brain feature switches during a fly's life between ×1 and ×12 of the base cost, with a mean dwell of 1000 ticks. The state is not inherited, and genes cannot know it. The fly feels it as its own brain's energy drain.

## Headroom H-L2 (practice seeds 101–116, Δ flies vs SELF)

Arms:
- **Lean package:** taste cap 9, prune 8, z 100; move cap 6, prune 8, z 100.
- **Full package:** the defaults.

| Arm | Δ flies |
|---|---|
| Always lean, mul [1, 12], switch .004 | −6.84 |
| Oracle (lean only in the costly state), [1, 12], .004 | +3.69 (16/16) |
| Same oracle fed a fake state, [1, 12], .004 | +1.78 |
| Oracle, [1, 20], .002 | +2.98 (fake state +.44) |
| **Oracle, [1, 12], .001** | **+3.05 (15/16); fake state −.83** (the chosen world) |

## Arms (`MV_SET=L2`; base SELF with the G7c movement reviser)

- **META** (`metaB: 'brainTrack'`): each tick the fly switches its reviser genes to the lean package when its felt brain cost is high, and to the full package otherwise. It is hand-written; its form may be tuned on practice.
- **SHAM:** the same rule fed an independent fake state with the same switching dynamics.
- **EVO-R:** at birth, with probability .1, the inherited package flips between lean and full. There is no in-life rule.
- **FIXED:** the full package always.
- **NOREV** (L3 reference): no L1 self-revision at all.

## Protocol

- Practice on the 48 seeds 101–116 and 301–332, with at most 5 attempts.
- A final is run only if practice clears every margin.
- The final runs once, on fresh seeds 95001–95048.

## Gates (one-sided sign-flip, p < .01)

**L2:**
- META − EVO-R ≥ 1.0;
- META − SHAM ≥ 1.0;
- META − FIXED > 0.

**L3:** per seed, d = (META − NOREV) − 1.5 × (FIXED − NOREV); require mean d > 0. In words, the L1 self-improvement gain with L2 must be at least 1.5× the L1 gain without L2.

## Labels

- The tuned genes are the L1 reviser's own settings (cap, pruning and evidence threshold for taste and movement). This is level 2 in the sense of this ladder.
- The meta-rule is hand-written, and the two packages come from the headroom oracle.
- The world was built so that the best reviser setting changes during life.
- The felt signal is noise-free.
- Not open-ended.

## L3b (frozen 2026-11-18, after L3 failed practice and before any L3b tuning)

L3 **stays NOT SHOWN** (best practice ratio 1.44 < 1.5, no final). L3b is a new, separately named test of the same claim.

**Allowed changes (practice only, at most 5 attempts):**
- the costly-state multiplier `brainSwitch.mul[1]`, chosen from {20, 30, 50}, with switch .001;
- the META rule's form.

The arms' definitions (META, SHAM, EVO-R, FIXED, NOREV) and both packages are as in L2.

**Selection.** The final runs only if a practice attempt clears the L3 gate and every L2 margin. It goes to the best L3 attempt.

**Final.** Fresh seeds 96001–96048, run once, all five arms.

**Gates** (one-sided sign-flip, p < .01):
- **L3b:** mean of d = (META − NOREV) − 1.5 × (FIXED − NOREV) > 0.
- **The L2 gates in the same world:** META − EVO-R ≥ 1.0, META − SHAM ≥ 1.0, META − FIXED > 0. All must pass, so compounding counts only where level 2 itself holds.

**Label.** The world's cost multiplier was chosen on practice to make level-1 self-revision costly without level 2. That choice is part of the constructed world.

## L3c (frozen 2026-11-18, after L3b failed practice with steady progress)

L3b **stays FAILED** (best practice ratio 1.444). Under the agreed workflow, a step back is required after 5 attempts *without progress*; L3b's attempts were still progressing, so the line continues as a new, separately named test.

- **World:** fixed at `brainSwitch` mul [1, 20], switch .001.
- **Allowed changes:** only the META rule's form (in-life reviser control), with at most 5 practice attempts. SHAM always runs the identical rule on a fake state. EVO-R gets the same gene packages. FIXED and NOREV are as in L2.
- **First new mechanism (attempt 1):** dormant features. When its brain becomes costly, the fly parks its added taste and movement features, with their weights, in cost-free storage. When the cost falls, it restores them.
- **Final:** fresh seeds 97001–97048, run once, all five arms. It runs only if practice clears every gate.
- **Gates:** as for L3b (the L3 ratio test plus the L2 gates, all at p < .01).

## L3-I: factorial amplification (frozen 2026-11-19, before any L3-I practice run)

Designed with GPT-6.2 Astra (advice only, [thread](t3-thread://v2/bad08e28-8c88-40fe-af57-ced9fd1ccf77/mcp:8e44d7f6-3728-4075-bccc-d22ecd4da085)). L3, L3b and L3c keep their recorded results.

**Claim** (ecological amplification): level-1 self-revision pays at least 1.5× more under the level-2 controller than without it, after removing the controller's own direct effect. The claim must hold on average **and** in a typical world.

This is not the narrower claim "the controller makes L1 discover better edits".

**World.** `brainSwitch` mul [1, 20], switch .001.

**Arms** (`microverse/l3i.mjs`, strains `L3I_*`):

| Arm | Program |
|---|---|
| META | brainTrack plus parking, the L3c attempt-3 setting: park added features and singles with \|w\| < 2 |
| SHAM | the identical controller on a fake cost state |
| EVO-R | evolving package; a lean-born fly gets the same parking at birth |
| FIXED | full package, no parking |
| NOREV | no L1 |
| METAOFF | the META controller with L1 structural revision disabled |

**Inheritance law** (all arms, `inheritFull`):
- A child inherits the parent's full repertoire (active plus parked masks), deduplicated, with no weights.
- An in-life controller's temporary package is reset to the stable full package before birth mutation. EVO-R's inherited package is kept.
- The birth audit passed: 431 births, 0 missing masks, 0 children carrying a temporary package.

**Scorer v2.**
- Paired one-sided sign-flip: exact for n ≤ 16; otherwise a Monte Carlo with 200,000 draws, using a `Math.imul` LCG and p = (exceedances + 1) / (draws + 1). Validated against exact enumeration: maximum error .0027.
- Exact binomial sign test, with zeros counted as non-wins.
- A missing arm result aborts the run; it is never treated as an extinction.
- Extinctions are reported by arm and by seed; none are excluded.

**Gates** (all must pass; p < .01; unrounded per-seed values):
1. **L2:** META − EVO-R ≥ 1.0; META − SHAM ≥ 1.0; META − FIXED > 0.
2. **Original L3:** mean d > 0, where d = (META − NOREV) − 1.5 (FIXED − NOREV).
3. **Factorial mean:** mean of f = d − (METAOFF − NOREV) > 0.
4. **Factorial sign:** f > 0 on ≥ 33/48 seeds (exact binomial p = .0066; 32/48 gives .0147).
5. **Ordinary L1 gain:** FIXED − NOREV > 0.

**Protocol.**
- **Screen 1 (parking):** exactly this configuration, no tuning; one practice run on 101–116 and 301–332. If it clears every gate on practice, it gets the one final.
- **Screen 2 (RewriteCost):** only if screen 1 misses. It needs its own registration, with numerical headroom bars and a 5-attempt budget, committed before its first measurement.
- An oracle can never qualify. Selection is never by the smaller p.

**Final bank.** 763001–763048, never used: a repo-wide search found these numbers only as incidental values inside runtime autosave files. It is run once. L3c's reserve, 97001–97048, stays untouched.

**Default world.** The fingerprint stays bdaca307…; every mechanism is opt-in.

### L3-I screen 2: RewriteCost (registration text by GPT-6.2 Astra, committed verbatim before any RewriteCost measurement)

**Trigger and claim.** Run only if Screen 1 misses a frozen practice gate (it did). RewriteCost tests whether a fly improves the return from structural revision by demanding stronger evidence for an expensive edit than for a cheap one. The world, the two prices, the cue and the mapping are hand-written. The cue is noise-free; the evidence that a particular edit is useful must come from the fly's own subsequent tastings. All parent L3-I gates, inheritance rules, practice seeds, scoring rules and the single shared final remain in force.

**1. World.** For Screen 2 only, replace `brainSwitch` with `rewriteCost`. No parking; ordinary feature maintenance stays at .0005 energy per active feature per tick.
- **Prices.** A committed taste swap costs **0.15** energy in the cheap state or **3.00** in the expensive state. That is 0.1 versus 2 full good bites, or 2.5 versus 50 ticks of basal metabolism.
- **No other fees.** Nomination, shadow evaluation and rejection are free. Ordinary L1 edits are unchanged.
- **State.** Each fly starts independently in either state with probability ½, and its state flips with probability **.002 per tick** (mean dwell 500 ticks). The fly feels its *current* rewrite price before the commit decision. It has no read of the future state, the true food valence, or its remaining lifetime.
- **Debit.** The real price is debited once, at commitment, after the triggering feeding update and before reproduction and death accounting. It is never waived for a low-energy fly. SHAM pays the real price too.

**2. Swap operator.** Taste only; ordinary taste and movement revision stay enabled in every L1-on arm.
- **When.** The new opportunity occurs **only where the existing full-cap check would return because no higher-order incumbent is weak enough to prune**. A founder singleton or the bias is never displaced.
- **Nomination.** The incumbent is the higher-order feature with the smallest |w|. The challenger is the absent feature from the existing one-bit-extension menu with the largest |ev|, and it must clear the existing strict `tasteZ * sqrt(s2)` threshold. Ties break by smallest numeric mask. No eligible pair means no trial.
- **Shadow.** One pending trial per fly. Clone the live taste predictor, put the challenger in the incumbent's slot at weight 0, and rebuild that slot's cached replay feature from each stored odor.
- **Scoring window.** Over the **next 16 actual tastings**, score the live and shadow predictors on each observed label **before** training either on it. Use ungated `modelProb`, clipped to [.001, .999], and binary log loss in nats.
- **Isolation.** Both predictors receive the same bites, reservoir choices and replay record indices. The shadow consumes no live RNG draws and never controls behavior. Ordinary live revision continues; if the live taste mask list changes before the verdict, the trial is cancelled. Death or the end of the run leaves an incomplete trial, not a win.
- **Verdict.** score = (Σ live loss − Σ shadow loss) / 16. After training on tasting 16, commit iff score > the current hurdle and the live mask list is unchanged.
- **Commit.** Install the shadow's mask list and fitted weights, rebuild live replay phi from its stored odors, and record the challenger as added. Live evidence, observation counts, replay records and confidence history are kept.
- **Rejection.** Discard the shadow. No pending trial or fitted weight passes to offspring.

**3. Gene and controls.** The only package difference is `swapHurdle`, in **nats per tasting**. Static grid: **{0, .025, .075, .15, NEVER}**, where NEVER never commits.

| Arm | Hurdle rule |
|---|---|
| META | **0 when cheap, .15 when expensive**, reading the cue at the verdict, not at nomination |
| SHAM | the identical rule on an independent private state chain with the same initial distribution, transition probability and tick clock |
| EVO-R | founders start at the stable hurdle .075; at each birth, with probability .1, the inherited hurdle mutates to a different grid member chosen uniformly; no in-life tracking |
| FIXED | the strongest static hurdle selected in stage C |

All L1-on arms get the same operator, evidence, shadow window and real prices. There are no other treatment-specific genes or package changes.

**4. Advancement and budget.**
- Stages A–C use seeds **101–116**, paired by seed. Population means the existing late-population endpoint; all seeds, extinctions included, count.
- These are engineering advance bars, not claims of significance. Stages run in order and stop at the first miss.

| Stage | Frozen comparison | Advance only if |
|---|---|---|
| **A. Hidden challengers** | Switching world, hurdle NEVER; shadows observe but never commit. Per seed, the denominator is **all** otherwise-blocked full-cap checks with no trial already pending. The numerator is the trials started at those checks that complete with score > 0; no nominee, cancellations and deaths count zero. | **At least 10%** on **at least 12/16 seeds**, with **at least 20 denominator checks** on each qualifying seed. Checks, nominations, cancellations, deaths, completions and wins are reported separately. |
| **B. Payoff reversal** | Four cells: constant cheap or constant expensive price × static hurdle 0 or .15. | Mean paired flies: **cheap, hurdle 0 − hurdle .15 ≥ 1.0**, and **expensive, hurdle .15 − hurdle 0 ≥ 1.0**. Both directions must clear independently; a large effect in one cannot cover a miss in the other. |
| **C. Switching payoff** | The actual switching world: the implementable tracker and **all five** static hurdles. The static hurdle with the highest 16-seed mean is selected (exact tie: the higher hurdle, with NEVER highest) and locked as FIXED before stage D. | The tracker beats that best static hurdle by **at least 2.0 mean paired flies** and wins on **at least 12/16 seeds**. |
| **D. Qualification** | The six locked arms on 101–116 and 301–332, one 48-seed practice run. | Every frozen L3-I gate passes, and so does the off-arm identity check below. Only then does RewriteCost get the single shared final. |

- A pre-specified multi-arm batch counts as one attempt, not one per cell.
- **Four attempts are authorized under the five-attempt ceiling; the fifth is deliberately unused.**
- No alternative price, dwell, hurdle, window, denominator or seed batch may be substituted after a miss. No practice rerun to select a smaller p-value.

**5. Off-arm identity and preflight.**
- **Inert hurdle.** The hurdle's **only consumer** is the new L1 swap verdict. With `tasteRevise = moveRevise = null`, neither METAOFF nor NOREV may nominate, allocate a shadow, commit, pay a fee, alter a mask, or change a birth-mutation input through the hurdle. Both still do ordinary L0 learning and ordinary birth mutation.
- **Dedicated RNG streams.** Real and fake state paths use dedicated streams keyed by world seed, fly ID and stream tag. Sensing or updating the hurdle never advances a world, action, learning or mutation RNG.
- **Clean off arms.** The transient hurdle is reset before inheritance. Neither off arm has `brainTrack`, parking or any other package field.
- **Lockstep check.** Before measuring stage A, run an off-arm lockstep on practice seed 101 for 20,000 ticks, and repeat the identity assertion for every stage-D seed. Compare, tick by tick: ecological state, actions, energy, births and deaths, inherited repertoires, live masks, weights and evidence, and behavioral RNG states. Only arm identifiers and inert controller telemetry are excluded.
- **Required result.** **Zero divergent ticks, zero swaps and zero rewrite debit** in both arms; equal final populations alone do not pass. With this invariant, f = d per seed by construction, and any discrepancy is an implementation error, not a result.
- The default-world fingerprint must remain bdaca307….

## L3-II: attention-limited structural revision (registration text by GPT-6.2 Astra, committed verbatim before any L3-II measurement)

**Claim.** A fly can increase the ecological payoff of L1 revision by using a private bodily cue to decide **which structural evidence to collect**. The scarce resource is one evidence channel per tasting, not energy, active feature slots, or permission to edit. The cue identifies neither a useful mask nor food valence. Only L1 can turn the routed observations into a feature. L3-II is a new test; no earlier result is rescored.

### 1. World and chemistry

- **Base world.** The existing 40×40 world, 20,000 ticks, energy prices, ordinary label noise, 16 food kinds, balanced odor-code redraw every 100 ticks, and rule epochs of 3,000 ticks.
- **Disabled.** `brainSwitch`, parking, RewriteCost, `senseDrift`, and the other niche mechanisms.
- **New rule family, `bankPairs` (opt-in).** The existing families draw from all eight bits and do not guarantee a learnable target in each bank.

Bank A is bits 0–3; bank B is bits 4–7. At each epoch, draw one of the six unordered pairs uniformly from each bank, independent signs a, b ∈ {−1, +1}, and an independent overall sign s. The rule is frozen for the epoch:

```text
valence(x) = s × sign(0.5 + a × walsh(pairA,x) + b × walsh(pairB,x))
```

Both pairs can change the answer, neither is sufficient, and their roles are symmetric. The existing balanced code generator is kept; not every 16-kind draw needs to be equally easy. A code redraw does **not** reset the rule, the evidence or the fly.

### 2. Private receptor and evidence budget

**Receptor state.**
- Each fly has a private, non-inherited reliable bank, initially A or B with equal probability.
- It flips with probability **.004 per world tick** (mean dwell 250 ticks), once per tick whether or not the fly eats.
- At each actual tasting the fly feels a receptor-quality cue that names the reliable bank correctly with probability **.90**, independently given the current state. This makes an oracle instrument and an implementable tracker genuinely different.
- The controller receives the cue, never the latent state or a corruption mask.

**Corruption applies to structural evidence only.**
- L0 perceives the usual clean odor, predicts, receives the usual noisy taste label, and trains weights and replays as today. Feeding, smell-guided movement and the prediction residual all use the ordinary perception.
- For L1's evidence sample, the reliable bank's bits are copied correctly, and each bit of the unreliable bank is independently flipped with probability **q = .5** per tasting. An unreliable pair therefore contributes noise, not a stable inverted signal that `abs(ev)` could still exploit.
- The router chooses **before** it sees the current label, residual or structural sample. Neither it nor the cue-blind controls may compare the structural copy with the clean L0 odor.
- Label: **constructed noisy structural sensor, intact L0 sensor, hand-written controller.**

**One family means 15 mask correlations.** A owns the nonzero masks wholly inside `0x0F`; B owns the nonzero masks wholly inside `0xF0`. The bias and mixed-bank masks belong to neither. Mixed masks remain legal under ordinary birth mutation and L0 weight learning, but are not L1 admission candidates in any arm. Each tasting yields exactly one routed sample. With D = 1 − 1/tasteMemory and the ordinary pre-update residual r:

```text
Both banks:   ev[k] ← D × ev[k]          S[bank] ← D × S[bank]
Routed only:  ev[k] += walsh(k, structural_sample) × r
              S[bank] += r²              (once per taste, not once per mask)
```

Decay without a fresh correlation is bookkeeping, not a second observation.

**Admission.**
- The existing revision clock (counted in **total tastings**), cap, pruning and one-bit-extension rule are kept.
- At an admission check, consider the eligible absent extensions in either bank with S > 0. Rank them by `abs(ev[k])/sqrt(S[bank])`, ties to the smallest numeric mask, and admit only if the winning score strictly exceeds `tasteZ`.
- Do **not** rank by raw evidence or use the global `s2`: either would change the effective hurdle merely because a bank received more samples.
- L0 and movement L1 are otherwise unchanged.

### 3. Arms and inheritance

**Background.** The ordinary evidence-revising SELF background, normal mutation and `moveAddInit: 2`.
- **The new L2 gene** is `attentionA`, the probability of routing the next tasting to A.
- **Static grid:** {0, .25, .5, .75, 1}; static interior allocations draw independently on each tasting.
- No arm gets extra correlations, free target masks, or changes to taste acceptance.

| Arm | Routing rule |
|---|---|
| **ORACLE** | Measuring instrument only: sets `attentionA` to 1 or 0 from the true current reliable bank. No access to the rule, the target or the label. |
| **META** | Sets `attentionA` to 1 when the current felt cue says A, else 0. No smoothing or tuning. |
| **SHAM** | The identical META code, driven by an independent fake bank chain with the same initialization, tick transitions and .90 cue accuracy relative to the **fake** state. Structural corruption still follows the real state. |
| **EVO-R** | Founders start at .5. At each birth, with probability .1, the inherited allocation is replaced by a uniformly chosen *different* grid value. No in-life cue use. |
| **FIXED** | The static allocation selected and locked in stage A. No in-life tuning. |
| **NOREV / METAOFF** | Both disable taste and movement structural revision, keeping L0 and normal birth mutation. METAOFF computes META's allocation but has no structural consumer; NOREV does not route. |
| **BLIND** | The cue-blind scheduler below: a mandatory comparator in stages A and B, not a seventh final arm. |

**BLIND uses evidence; it is not a coin disguised as a control.**
- Bank utilities start at zero. Before a tasting, BLIND exploits the higher-utility bank with probability .8 and otherwise samples uniformly; utility ties break uniformly.
- Before updating the selected bank, it nominates that bank's strongest of six pair correlations by prior `abs(ev)`, ties to the smallest mask.
- After receiving the routed sample and residual, it updates only that bank's utility: `U ← .8 U + .2 sign(ev_before[k]) × walsh(k, sample) × r`, with sign(0) = 0. This rewards a bank when a correlation learned on **previous** bites predicts the sign of a new residual.
- No current-bite lookahead, no second-bank sample. Utilities and receptor states start fresh at birth.

**Inheritance.**
- L3-I's repertoire inheritance applies, without fitted weights.
- Where the existing model inherits structural evidence, each bank's `ev` is inherited **together with its matching S**, and the revision clock is preserved. One side of that normalization is never inherited alone.
- A controller's temporary `attentionA` is reset to the stable .5 before birth mutation; EVO-R keeps its genuine allele.
- The real state, fake state, cue error, corruption, routing and exploration, and allocation mutation use domain-separated streams, never the world, action or L0 replay RNG.

### 4. Endpoints and ordered screens

**Population** is the existing per-seed mean population over ticks 10,100–20,000 at 100-tick intervals, extinction zeros included.

**Future-bite prediction** is a separate common-input assay, so that a policy cannot look more accurate just by eating easier food.
- **Tape.** For each screening seed, record one NOREV reference world's actual tasting tape: fly ID, birth tick, tasting tick, ordinary odor and observed noisy label.
- **Replay.** Replay each fly's tape through independent founder-initialized taste learners, one per comparator, with no inherited evidence in this assay. The private receptor path, the structural noise and the L0 replay choices are shared across comparators for that fly.
- **Scoring.** Score the ordinary **ungated** `modelProb` on each bite *before* that bite updates anything, clipped to [.001, .999], as binary log loss in nats. Average over actual bites within a seed, then equally over seeds. No sampling by survival, admission or cue correctness. An empty tape fails the screen.
- The assay is diagnostic; only autonomous population runs can qualify a fly.

| Stage | Frozen comparison | Advance bar |
|---|---|---|
| **A. Routing headroom** | Seeds **101–116**. ORACLE vs all five static allocations and BLIND, in the tape assay and in autonomous worlds. FIXED is locked as the static allocation with the highest mean **population**; on an exact tie, the one closest to .5, then the lower allocation. | ORACLE beats **every static allocation and BLIND** by **≥ .01 nats/bite** lower mean loss and **≥ 2.0 late flies** higher mean population. It beats the locked FIXED and BLIND in population on **≥ 12/16** seeds each. |
| **B. Implementable routing** | Seeds **301–316**, not used in A. The actual noisy-cue META vs the locked FIXED and BLIND, on the same two endpoints. No oracle substitution or static reselection. | Against **each** comparator: **≥ .005 nats/bite** lower mean loss, **≥ 1.0 fly** higher mean population, and a positive population contrast on **≥ 11/16** seeds. |
| **C. Qualification** | The six locked arms on all 48 practice seeds, 101–116 and 301–332. BLIND is gated in A and B; no fresh-seed superiority over BLIND is claimed. | Every L3-I gate below passes, and so does the off-arm identity check. Only this real META may go to the final. |

- These are three pre-specified batches, **not three tuning rounds**. Stop at the first miss.
- Three attempts are authorized under the five-attempt ceiling. No retries, and no alternative dwell, corruption, chemistry, hurdle or scheduler.
- Reusing the stage A and B practice seeds in stage C is practice, not independent confirmation.

### 5. Qualification, integrity and final

**Gates.** Scorer v2 and every L3-I gate, on unrounded, seed-paired values, all at one-sided p < .01 under the parent protocol:
- META − EVO-R ≥ 1;
- META − SHAM ≥ 1;
- META − FIXED > 0;
- mean d = (META − NOREV) − 1.5 (FIXED − NOREV) > 0;
- mean f = d − (METAOFF − NOREV) > 0, with f > 0 on **≥ 33/48** seeds;
- FIXED − NOREV > 0.

Extinctions are reported by arm and by seed and never excluded. A missing or non-finite arm result is invalid, not an extinction.

**Integrity checks before stage A.**
- On fixtures, verify that each routed bite adds exactly 15 fresh correlations, that the other bank only decays, and that changing only the cue or the corruption cannot change the current bite's L0 update.
- Run **METAOFF vs NOREV** in tickwise lockstep on seed 101 for 20,000 ticks, and repeat on every stage C seed. Require zero divergence in ecological trajectory, masks, weights, evidence, offspring and behavioral RNG, excluding only inert controller telemetry. Accordingly f = d, seed by seed.
- Preserve the default fingerprint bdaca307….
- Report route counts, the true-bank match rate, admissions by bank and the bites after each admission; none of these selects a configuration.

**Final bank.** The proposed bank is **852001–852048**.
- Reserve it only after a repo-wide **interval-overlap** audit against spent and reserved ranges and run artifacts, not just a search for the two endpoints.
- If there is an overlap, commit a replacement **before any L3-II measurement**.
- Freeze the resolved configuration, scorer and bank manifest.
- If stage C passes, run the six arms once on that bank; otherwise run no final. The earlier reserved banks stay untouched.

**Bank audit (done before commit).** A repo-wide search for 852001–852048 found only incidental values inside runtime autosave JSON (`handoff/runtime-snapshot/…/autosave.json`, `runs/platform/…/autosave.json`). They are not seeds. The ledger and run artifacts in `docs/SPENT_BANKS_RSI.md` contain no 6-digit ranges overlapping it. The bank is reserved.

### L3-II addenda (frozen before reading stage A; text by GPT-6.2 Astra)

**Post-mortem budget (verbatim).** On a Stage A miss, L3-II stops. No additional seeds, simulation runs, tape regeneration, parameter changes or alternative gates. From the original Stage A artifact, report ORACLE's paired tape-loss advantage and late-population advantage against **each** static allocation and BLIND, plus its population win counts against locked FIXED and BLIND. Identify the comparator and shortfall for each missed bar; do not assume the best population static is also the best tape static. Report registered mechanism telemetry only where retained. No post-mortem result permits Stage B.

**Implementation disclosure.** ORACLE, META and SHAM choose the bank directly; only the static and EVO-R branches read `genes.attentionA`.
- **For stage A** this is behaviorally equivalent for each bite, so stage A remains a valid oracle-routing headroom measurement.
- **Before any stage B**, the controller must set `attentionA` (to 0 or 1), with the temporary value reset before birth mutation. Scripted births and tastings must show identical routes and RNG consumption, with EVO-R's allele preserved.
- Until then, "the fly retuned its reviser's allocation setting" is not claimed as implemented.

**Telemetry not retained by the stage A runner:** route counts, true-bank match rate, admissions by bank, bites after admission, per-arm extinction flags, and epoch-relative latency. These are reported as **not retained**, not as zero, and are not inferred. Every expected seed × arm value is checked for finiteness before the verdict is accepted.

## L3-III: Evidence-routed attention (registration text by GPT-6.2 Astra, committed verbatim before any L3-III measurement)

**Claim and prior exposure.** A fly can make L1 structural revision pay at least 1.5 times as much by using its own past prediction errors to set its reviser’s attention allocation. L3-III is a new test, motivated by the L3-II practice result: on seeds 101–116, BLIND averaged 56.91 late flies versus 56.00 for S50. Those seeds were seen when choosing this hypothesis. They are not independent confirmation. The autonomous NOREV population contrast needed to evaluate compounding was not measured there. L3-II remains closed; no old result is rescored. [FLY_RSI_LOG.md:164-191](file:///C:/Users/nisar/fly-ecosystem/docs/FLY_RSI_LOG.md)

### 1. World and intervention

**Keep `L3II_WORLD` unchanged.** Retain `bankPairs`, the 3,000-tick epochs, 100-tick odor redraws, one structural bank per tasting, private receptor switch probability `.004` per tick, corruption `q=.5`, and `.90` cue accuracy. Keep the existing L0 learner, movement reviser, within-bank normalization, mutation, inheritance and energy accounting. **No L3-III controller reads the bodily cue, true receptor state, rule targets or valence.** Continue consuming the existing cue, corruption and routing draws in their original order. Labels: **constructed noisy structural sensor; hand-written evidence controller; no direct energy reward for routing.**

**META is exactly the former BLIND policy, with an explicit gene write.** Utilities start at zero at birth. Before each tasting, use the existing two routing draws: exploit the larger utility with probability `.8`, otherwise choose uniformly; break utility ties uniformly. Write `genes.attentionA = 1` for the selected A bank or `0` for B. The common allocation reader routes from that gene, with **no third draw**. On the chosen bank nominate the strongest of its six pair correlations by prior `abs(ev)`, tie to the smallest numeric mask. Save its pre-increment sign. After the actual observation, update only the chosen utility:

```text
z = sign(ev_before[k]) × walsh(k, structural_sample) × pre_update_residual
U[chosen] = .8 × U[chosen] + .2 × z
```

`sign(0)=0`. The current observation cannot affect its own routing. Reset the controller’s transient allocation to `.5` **on the offspring copy before birth mutation**; never reset the living parent. No fitted weights, utilities or receptor states pass to offspring. Keep the registered inheritance of masks, evidence, matching bank normalizers and revision clock. [sim.mjs:185-209](file:///C:/Users/nisar/fly-ecosystem/microverse/sim.mjs) [FLY_RSI_GOALS.md:263-273](file:///C:/Users/nisar/fly-ecosystem/docs/FLY_RSI_GOALS.md)

### 2. SHAM: an independent sensory twin

**Yoke the opportunities, not the recipient’s residual.** On every actual SHAM tasting, the real L0 learner and real L1 reviser receive the recipient’s ordinary observation and actual routed structural sample, exactly as for META. Only the scalar `z` entering the utility update is replaced. Do not shuffle the recipient’s residuals, reverse bank names, or multiply its own update by coin flips.

- **Donor input.** For each experimental seed, produce one sacrificial NOREV world using the same world generator and a fixed `L3III_DONOR` RNG domain, independent of all scored arms. It is an instrument belonging to that seed, not an extra scored seed. Record each donor fly’s chronological sequence of clean odors and observed noisy labels. Never pool across experimental seeds, use outcomes from a scored arm, or select donors by prediction loss, route, fitness or receptor state.
- **Yoking rule.** Each SHAM newborn has a dedicated donor-selection stream keyed by experimental seed and recipient ID. Draw uniformly, with replacement, from donor flies with at least one recorded tasting. Consume that fly’s tape from its first bite in order, **one donor bite per real recipient bite**. If exhausted, draw another tape by the same rule. No lookahead, length matching, or choice of a particularly successful donor. An empty donor library is an invalid run.
- **Twin learner.** Start one private founder-initialized taste learner per recipient, with zero evidence and utilities. Give it an independent receptor chain with the registered initial distribution and `.004` tick dynamics, advanced on the recipient’s age clock, and independent corruption and L0 replay streams. On a recipient bite the twin processes the next donor odor and label **in the bank the SHAM controller actually selected**. Compute `z′` using the twin’s own nominated pair, prior evidence sign, corrupted donor sample and pre-update L0 residual. Update the controller by the identical `.8/.2` rule with `z′` in place of `z`. Train the twin normally on that donor bite. Keep the twin’s learner and receptor continuous across donor tape boundaries. The twin never feeds, moves, revises or pays costs on behalf of the real fly.
- **What is and is not matched.** Update times, bank choice, exploration, learning rule, corruption law and persistence of the utility accumulator are matched. The donor has genuine bite sequences, but its diet, ancestry and tape boundaries do **not** reproduce the recipient’s lifetime exactly. Report donor-tape joins per 100 recipient bites, innovation RMS, lag-one correlation of successive innovations **within the same bank**, and route-run lengths for META and SHAM. Include counts; undefined correlations are reported as undefined. Do not tune the donor after inspecting these. A pass supports own experience over **this specified independent sensory-twin sham**, not over every possible sham.

**Mandatory wiring fixture:** hold donor tape, twin state, bank and RNG fixed. Changing only the recipient’s current residual or corrupted bits must not change `z′`; changing only the donor observation must not change the real L0 update or the real L1 evidence increment on that bite. On an identical scripted donor/recipient history with identical learner initializations and receptor draws, `z′` must reproduce META’s `z` bite for bite. These checks distinguish a decorrelated control from a broken or inadvertently weakened one.

### 3. Other arms and integrity

- **EVO-R:** retain L3-II’s genuinely inherited static allele on `{0,.25,.5,.75,1}`, founder `.5`, birth mutation probability `.1` to a uniformly chosen different allele. **FIXED** uses the static allele selected in stage A. Neither updates utilities in life.
- **METAOFF / NOREV:** disable both taste and movement structural revision; keep ordinary L0 and normal birth mutation. METAOFF runs the controller on its dedicated streams and writes its temporary allocation, but there is no structural consumer. With no L1 evidence to nominate a nonzero-sign pair, its utility innovation is zero. Do not turn evidence accumulation back on just to make METAOFF look active. NOREV does not route.
- **Before stage A:** verify default fingerprint `bdaca307…`; reproduce former BLIND’s routes, live updates and RNG consumption on scripted tastings including ties and exploration; test that controller offspring start from `.5` while EVO-R offspring inherit their real allele before mutation. Run the SHAM wiring fixtures and the registered METAOFF/NOREV ecological lockstep on seed 101. Require zero divergent ticks over 20,000 ticks, apart from inert controller telemetry. Repeat the identity assertion for all qualification and final seeds. A mismatch is an implementation failure, not a contrast to score.

### 4. Ordered practice stages

Only **101–116 and 301–332** are authorized practice seeds. **Do not use 401–416.** The two sets below are disjoint for static selection and feasibility. Call them unused for the respective **L3-III decision**, not never-used worlds. The 48-seed qualification deliberately reuses practice data; only the final confirms the claim.

| Stage | Run and decision |
|---|---|
| **A. Re-lock FIXED** | On **301–316**, run all five static alleles. Select the highest unrounded mean late population; exact tie → closest to `.5`, then lower allele. Commit the selected allele and resolved arm manifests before B. S50 has no preferred status. No META result enters selection. |
| **B. Feasibility** | On **317–332**, run **META, locked FIXED and NOREV**. For each seed compute `g = FIXED − NOREV`, `m = META − FIXED`, and `d = m − .5g`. Advance only if **mean `g > 0`**, **mean `d > 0`**, and **`d > 0` on at least 9/16 seeds**. Otherwise stop. These are screening bars, not significance tests. No requirement that `m ≥ 1`: the one-fly L2 margins are against SHAM and EVO-R, not FIXED. Stage B cannot establish those margins or qualify a final. |
| **C. Qualification** | Run the six locked arms on **101–116 and 301–332**. Apply every gate below to the entire 48-seed suite. Do not drop the exposed 101–116 subset or present the 48 as a holdout. Report the three 16-seed blocks separately as descriptive results only. |

One prespecified multi-arm batch is one attempt. **Three attempts authorized under the five-attempt ceiling; two deliberately unused.** Stop on the first missed advance bar. No alternate donor, dwell, utility rule, static re-selection, extra practice block, or retry. If a technical defect invalidates a run, publish the defect; no silent replacement under this registration.

### 5. Gates, records and final

Endpoint: mean population over ticks 10,100–20,000 at 100-tick intervals, extinction zeros included. Use scorer v2, unrounded paired seed values, one-sided `p < .01`, and the parent sign-test convention that zeros are non-wins. **All gates must pass on practice and again on the final:**

1. META−EVO-R ≥ 1.0; META−SHAM ≥ 1.0; META−FIXED > 0; each significant.
2. Mean `d = (META−NOREV) − 1.5(FIXED−NOREV) > 0`, significant.
3. Mean `f = d − (METAOFF−NOREV) > 0`, significant; `f > 0` on **at least 33/48** seeds.
4. Mean `FIXED−NOREV > 0`, significant.

With off-arm identity, `f = d` seed by seed. Preserve the per-seed outcomes that verify it. Record extinction from the actual world by arm and seed; a missing or nonfinite result is invalid, not extinction. Save route counts, true-bank match rate, bank admissions, bites after admissions, donor diagnostics and resolved configuration **in worker outputs**, separately by seed and arm. These describe mechanism; none changes a gate. No cue oracle or tape-loss result can qualify the experiment. [FLY_RSI_GOALS.md:295-311](file:///C:/Users/nisar/fly-ecosystem/docs/FLY_RSI_GOALS.md)

**Proposed final bank: `874001–874048`, subject to audit before measurement.** Do not reuse `97001–97048`, `763001–763048` or `852001–852048`. A documentation text search is not a bank audit: verify interval overlap against ledgers, manifests and run artifacts, including ranges enclosing the candidate block without naming either endpoint. Commit the verified bank before any L3-III measurement; if occupied, commit a different verified block first. After C passes, freeze code, scorer, donor generator and arm manifests. Run the final bank **once**. Otherwise leave it untouched.

**Bank audit (done before commit).** An interval-overlap scan of every text artifact in the repo (16,375 .md/.json/.mjs/.js/.txt/.py/.csv/.ts files outside `.git`, `node_modules`, the Python venv and runtime autosaves) parsed every numeric range (`a–b`, `a-b`, `a..b`, `a to b`, including abbreviated upper ends) and every bare 6-digit value. No range overlaps or encloses 874001–874048, and no value falls inside it. The bank is reserved.

**Astra's pre-registration prediction (not part of the registration):** about 10% to clear practice and one fresh final; most likely outcome a stage-B stop.

## L3-IV-H0: four-bank routing headroom (registration text by GPT-6.2 Astra, committed verbatim before any four-bank measurement)

*Origin: design proposed by Gemini 4 Neon (second advisor), cross-examined and rewritten by GPT-6.2 Astra. Astra's odds for the whole line (stage 0, practice, one fresh final): 15–25%, a planning estimate. Gemini's were 45–55%.*

**Status and claim.** This is a practice-only feasibility screen, registered before any four-bank population or prediction measurement. Previous two-bank exploratory results on 101–104 are disclosed motivation, not stage-0 observations. H0 asks whether an explicit, privileged **routing policy** can beat a strong static allocation by more than half the ordinary L1 gain, with margin and consistency across seeds. It is not an L2 or L3 test, cannot qualify a final, and reserves no final bank.

**World.** Use the ordinary 40×40, 20,000-tick ecology, 16 balanced odor kinds, redraw every 100 ticks and rule epoch every 3,000 ticks. Replace the odor with 16 ±1 bits in four labeled banks of four. In each epoch independently choose one of the six within-bank pairs per bank, four independent coefficient signs and an independent overall sign. Valence is `s × sign(.5 + Σ a[b] × walsh(pair[b], odor))`. Use the ordinary label noise, brain maintenance and feeding rules. The **only** world variants are toxin `.60` and `.85`. Disable parking, rewrite cost and brain-cost switching.

The private reliable bank is uniform at birth. Each fly-tick, with probability `.004`, switch uniformly to one of the **other three** banks. On a tasting the structural copy preserves that bank and flips each of the other 12 bits independently with probability `.5`. The bodily cue names the correct bank with probability `.90`, otherwise a uniformly selected wrong bank. It is generated but **not used by any H0 decision arm**. L0 predicts, acts and learns from the ordinary odor and label. Label: constructed noisy structural sensor, privileged routing instrument, no energy subsidy for correct routing.

**Brain and birth.** Ordinary founders start with bias plus all 16 singletons; taste cap 24. Keep movement L1 and the other ordinary SELF settings. Allocate 60 structural evidence entries, 15 nonzero within each bank. Mixed masks remain legal in L0 and birth mutation but cannot be admitted by L1. One bank per taste; update its 15 correlations and its `S` exactly as in L3-II, decay all four banks, preserve the total-tastings revision clock, and admit by strict `|ev|/sqrt(S[bank]) > tasteZ`, ties to smallest mask. Inherit masks and matching evidence/normalizers but not fitted weights, receptor state or BLIND utilities.

Retain the ordinary mutation event rates. For a proposed taste-mask addition use the following prior, identical in all arms: probability `1/256` null proposal, `30/256` uniform over the 60 nonzero within-bank masks, and `225/256` uniform over all 16-bit masks touching at least two banks. Keep ordinary duplicate and cap checks. This preserves the two-bank prior mass on structurally accessible masks and, before duplicate checks, the chance of proposing a current target pair: `(30/256) × (4/60) = 2/256`. It does not give mutation the rule.

**Arms.**

- **NOREV:** no taste or movement structural revision. Ordinary L0, mutation, inheritance and ecology remain on.
- **STATIC:** run every allocation `(n0,n1,n2,n3)/4` with nonnegative integer entries summing to four, plus the four uniform allocations on three-bank subsets: **39 distinct policies**. Sample independently per tasting. This includes every labeled singleton, every half-half pair, uniform four-way, and unequal allocations. Any later EVO-R must be able to evolve the same menu.
- **ORACLE:** route every tasting to the fly’s current true reliable bank. Never read target identity, food valence or future state. All other learning, inheritance, costs and starting masks match STATIC.
- **BLIND:** four-bank analogue of L3-II BLIND. Exploit the highest utility with probability `.8`, break ties uniformly, otherwise explore uniformly across all four banks. Use the same prior-evidence pair nomination, pre-increment sign and `.8/.2` utility update. No cue, latent state or second sample.
- **TRUE_ORACLE:** diagnostic only. At birth replace taste masks with bias plus the four current true pairs; start with ordinary zero taste weights, ordinary L0 and movement L1, no taste structural revision, and no privileged refresh during life. Report its different starting feature count and maintenance cost. It never advances or eliminates a variant.

**Execution and selection.** Run both toxin variants on **101–116 only**, one complete, predefined batch per variant. Primary endpoint: mean live population at ticks 10,100 through 20,000 inclusive, every 100 ticks, extinction zeros included. For each toxin value, `F` is the **single static allocation with highest mean population over the 16 seeds**; never choose a different static per seed. Exact tie: nearest uniform by squared Euclidean distance, then lexicographically smallest allocation vector in bank order 0–3. For each seed compute `g = F − NOREV`, `dO = (ORACLE − F) − .5g`, and `b = ORACLE − BLIND`.

A toxin variant passes only if **all** hold on unrounded results:

1. Mean `g ≥ 3.0`; NOREV goes extinct on at most **1/16** seeds.
2. Mean `dO ≥ 4.0`; `dO > 0` on at least **13/16** seeds.
3. Mean `b ≥ 4.0`; `b > 0` on at least **12/16** seeds.

These are selection bars, not p-values. Report both batches in full. If `.60` passes, **choose `.60` even if `.85` looks better**. Otherwise choose `.85` only if it passes. If neither passes, stop. Report `α = mean(g)/mean(TRUE_ORACLE−NOREV)` when the denominator is positive; otherwise report it as undefined. **No α gate.** No third toxin, alternate bank count, static-menu change, rerun, or post-hoc exclusion. These two batches count against the five-attempt line budget; a later registration has at most three practice batches remaining.

**Integrity and records.** Before measurement, preserve the default fingerprint `bdaca307…`; verify banks 2 and 3 affect valence, prediction, replay and admission, not only the chemistry generator. Test all four routing labels, exactly 15 fresh correlations per tasting, zero outside the routed bank beyond decay, and identical current-bite L0 updates under different routing. Verify that three unreliable banks get **12 independent corruption draws**, not four reused flips. Preserve dedicated RNG streams and the mutation prior above. The current simulator has global eight-bit assumptions in code generation, candidate extensions and mutation; do not implement this by merely changing `ODOR_BITS` and allocating 65,536 evidence entries per fly.

Archive finite per-seed arm endpoints, actual extinctions, selected static, route counts, true-bank matches, correct-pair admissions versus all admissions, and whether correct pairs were already present at birth. Mark missing data invalid, not extinction. Target identity is available to the rule generator, TRUE_ORACLE and **read-only telemetry only**. No H0 result, however large, authorizes a final; it authorizes at most a separately committed test of the **noisy-cue fly**.

## L3-V: learned proposal grammar (frozen before any registered L3-V measurement)

*Design: Gemini 4 Neon (Design 1, "learned bit-affinity proposal grammar"), converging with GPT-6.2 Astra / GPT-5.6 Sol's "edit-family prior". An adversarial pre-freeze review by Astra/Sol required six changes; all are applied below. Implementation: Claude (Opus 5.5). The author authorized a new, separately constructed world for this line. L3 through L3-IV keep their recorded results, and nothing is rescored.*

**Claim (narrow).** In a constructed foraging world, an **inherited, experience-updated proposal prior beats the tested mutation-only priors.** Each fly's L2 updates it from L1's own validated edits, and it tells L1 *where to search*. It makes L1 self-revision pay at least 1.5× as much as L1 under the strongest locked fixed search. The bar is the original one: mean d = (META − NOREV) − 1.5 (FIXED − NOREV) > 0.

**Prior exposure (disclosed).**
- **Gemini, seeds 601–616**, three exploratory variants:
  - in-life-only alpha: 1.37×, d −1.15, 7/16;
  - inherited alpha: 2.06×, d +4.78, 14/16;
  - inherited alpha plus inherited masks: 1.58× on 8 seeds.
  - **The inherited-alpha law was chosen after seeing these.**
- **Astra:** a standalone assay on 701–716 and review checks on 801–808.
- **Claude:**
  - reproduced Gemini's numbers exactly on 601–602, with the pre-review module;
  - **by mistake, an exogenous-schedule fixture printed one practice seed's populations before freeze**: seed 101, pre-review code, META 64.8, SHAM 56.6, FIXED_DECK 56.7, ORACLE_L2 85.0, NOREV 47.4. No design choice was made after that print. The fixtures now use seed 901 and print no populations.
- Seeds 601–616, 701–716, 801–808 and 901 are never used again for this line.
- **The qualification suite (stage B) is therefore partly selection-exposed. Only the final confirms the claim.**

### World (`microverse/l3v.mjs`; self-contained, does not import `sim.mjs`; default fingerprint untouched)

- **Ecology.** 40×40 grid, 9 relocating food patches, 20,000 ticks, 60 founders, capacity 400, maximum age 2,400. Toxin .60, label noise .05, brain cost .0005 per feature per tick.
- **Odors.** 12 bits; 32 balanced kinds, redrawn every 30 ticks.
- **Rule.** Valence = s × walsh(pair, odor).
  - A secret 4-bit subset S is redrawn every 3,600 ticks.
  - Inside S, the pair (one of 6, never the previous one) and its sign are redrawn every 300 ticks.
  - The fly sees only odors and noisy taste labels.
- **Paired arms face the same external world.**
  - The rule, codebook, patch placement and plant kinds come from dedicated exogenous streams keyed by seed.
  - Turn order and founder positions use a separate behavioral stream; each fly's actions, label noise and birth placement use its own stream.
  - Each fly also has separate keyed streams for proposals, mutation and SHAM.
- **Brain.**
  - Founders carry the bias feature only; taste cap 4; FIFO replay of 32 bites.
  - L1 keeps K = 6 candidate pairs. Each candidate accumulates residual correlation over **distinct** consecutive kinds.
  - L1 admits by |ev|/√s2 > 3.3, and prunes \|w\| < 1.5 after a grace of 10 tastings.
- **Constructed differences from the default microverse:**
  - no birth mutation of masks;
  - masks and weights are never inherited;
  - no founder singletons;
  - nested rule schedules.
- **Label:** constructed world whose L1 bottleneck is where it searches; hand-written L2 update rule; Lamarckian inheritance of the learned prior.

### Arms

| Arm | Program |
|---|---|
| NOREV | no structural revision |
| METAOFF | META's controller with L1 disabled: it gets no input and makes no update |
| FIXED_U / FIXED_DECK | L1 with uniform proposals / a per-fly shuffled deck of all 66 pairs (skipping active and buffered masks, reshuffled when exhausted). **The better one is locked as FIXED in stage A.** |
| **META** | Every 4 evidence bites, alpha decays toward 1 at rate .006. Each admitted mask past grace with \|w\| ≥ 2.5 adds +4 to both of its bits, capped at 30. Proposals ∝ (.02 + αᵢ)(.02 + αⱼ). Children copy alpha. |
| **SHAM** (gated) | **Information-neutral.** META's exact alpha updates and inheritance, but before every draw the eligible pair weights are freshly permuted among the eligible labels, on a dedicated stream. Given its history, every eligible pair is equally likely. |
| **EVO-R** (gated) | Inherited alpha, birth mutation only, no in-life update; the variant is locked in stage A |
| META_RESET | *descriptive:* META's in-life learning, but the newborn's alpha is reset to 1; this isolates inheritance |
| REUSE | *descriptive:* re-proposes cached validated exact masks with probability .5 (cache 6, inherited) |
| SHAM_PERM | *diagnostic:* boosts relabelled by a private bit permutation, i.e. scrambling, not neutral |
| ORACLE_L2, TRUE_ORACLE | *diagnostic:* proposals confined to the true S (it skips nonpositive weights and returns none when S is exhausted) / the true pair given at each rule change |

**EVO-R grid (`EVOR_GRID`).**
- E0: no mutation; exactly FIXED_U, verified by lockstep.
- Lognormal on 2 bits, step 1, with pm ∈ {.1, .25, .5}.
- Jump (one bit set to 30 or reset to 1), with pm ∈ {.1, .25, .5}.
- **SV25, standing variation:** each founder gets 4 random bits at 30; at birth, with probability .25, one high bit and one low bit swap.

**Parameters.** Controller parameters (boost 4, decay .006, cap 30, floor .02, validation 2.5) are Gemini's exploratory values, frozen now and never tuned on practice.

### Stages (one attempt each; stop at the first miss; no reruns)

**A. Lock FIXED and EVO-R (fresh seeds 919001–919016).**
- Run FIXED_U, FIXED_DECK and all 8 EVO-R variants.
- FIXED = the higher mean late population; exact tie → FIXED_U.
- EVO-R = the highest mean; exact tie → lower pm, then E0 < logn < jump < swap.
- No META or SHAM run.
- Commit the lock (`l3v-score.mjs lock`) before B.

**B. Qualification (101–116 and 301–332, 48 seeds; partly selection-exposed, see above).** Run NOREV, METAOFF, FIXED, META, SHAM and EVO-R, plus the descriptive and diagnostic arms. Every gate must pass.

**C. Final (918001–918048, once).** Run only if B passes, with the same arms and gates and frozen code.

**Budget.**
- L3-IV-H0 left at most three practice batches. A and B use two of them, so one remains.
- After a miss, nothing changes: no parameter, inheritance law, world, gate or seed batch.
- If A's locks are committed and B misses, L3-V closes.

### Gates (all must pass on B and again on C)

**Scorer:** `microverse/l3v-score.mjs`, frozen with this text.
- **Endpoint:** the integer sum P of live population at ticks 10,100–20,000, every 100 ticks (100 samples), extinction zeros included.
- **Contrasts are exact integers:**
  - L2 margins in 1/100 fly;
  - d₂₀₀ = 2P_META − 3P_FIXED + P_NOREV, in 1/200 fly.
- **Test:** exact one-sided sign-flip (`docs/paper/stats.mjs`, grid 1 on integers), p < .01. Sign counts use an exact binomial, with zeros as non-wins.
- **The scorer rejects:**
  - batches produced from uncommitted code;
  - missing, duplicate or non-integer rows;
  - any seed where METAOFF ≠ NOREV. That is an implementation error. `f = d` is an integrity identity, not independent replication.

1. **L2:** observed means META − EVO-R ≥ 1.0, META − SHAM ≥ 1.0 and **META − FIXED ≥ 1.0**. Each is also significant against zero at p < .01. These are an observed one-fly margin plus a test against zero, not a test of a one-fly null.
2. **L3:** mean d > 0, significant.
3. **Factorial:** mean f > 0, significant, with f > 0 on ≥ 33/48 seeds.
4. **Ordinary L1:** FIXED − NOREV > 0, significant.

**Reported, never gating:**
- the ratio (META − NOREV)/(FIXED − NOREV);
- the same contrasts on taste discrimination at threshold .5, which is not realized feeding (anti-cliff check);
- extinctions by arm and seed;
- dO for ORACLE_L2, and TRUE_ORACLE;
- effective proposal share on S;
- correct admissions per evidence bite;
- META − REUSE, META − META_RESET and META − SHAM_PERM.

**Interpretation rules.**
- **Inheritance.** A benefit from inheritance is claimed only if META − META_RESET > 0 at p < .01.
- **Generalization is not claimed by this test.** A non-significant META − REUSE means "generalization not established"; it does not mean "reuse established". A win over REUSE also does not prove a generalizing grammar. That would need transfer to target pairs never validated in the lineage, which this test does not measure.

### Integrity (`microverse/l3v-fixtures.mjs`; all 33 checks pass at l3v.mjs sha256 1fbb5b2eb105, seed 901)

- **Isolation and identity.**
  - `l3v.mjs` is self-contained.
  - METAOFF vs NOREV run in tick-wise lockstep for 20,000 ticks with 0 divergent ticks; METAOFF makes 0 L2 updates.
  - **The exogenous schedule is identical** between NOREV and each of META, SHAM, FIXED_DECK and ORACLE_L2, though their populations differ.
  - EVOR:E0 runs in lockstep with FIXED_U.
- **Proposals.**
  - Uniform alpha gives uniform proposals, and concentrated alpha concentrates them.
  - Neutral SHAM proposals are uniform even under concentrated alpha.
  - The oracle returns none when S is exhausted, and always proposes the last remaining S-pair.
  - The deck covers all 66 pairs in one pass.
- **Inheritance and mutation.**
  - The scripted inheritance law holds for all 8 L1 arms.
  - EVO-R visible mutation rates match the grid. SV25 founders have 4 bits at 30, with 56 distinct founder genotypes.
  - SHAM_PERM's permutation is a bijection.
- **Scorer.** A synthetic test with known contrasts gives a ratio of 2.61, d = 11.1, and p = 2⁻⁴⁸ when all 48 seeds win.

**Bank audits (`scripts/bank-audit.mjs`, 5,286 files).**
- 918001–918048 and 919001–919016 overlap nothing except timestamped filenames (`50000-1794893331557`), which are not seed ranges.
- Run on the reserved bank 874001–874048, the auditor finds 39 hits, so it detects real overlaps.
- **Both banks are reserved for L3-V.**

**What a pass would and would not show.**
- **Would show:** bounded compounding (L3) in a constructed world. An inherited, experience-updated search prior makes self-revision pay ≥ 1.5× over the best locked fixed search, beyond the tested evolution-only priors and an information-neutral sham.
- **Would not show:**
  - open-endedness;
  - a learned form for the controller;
  - a generalizing grammar;
  - anything about the default world, where L3 stays NOT SHOWN.

## L4-A: learned L2 credit kernel (WITHDRAWN before freeze, 2026-11-27; never measured on a registered seed)

> **Withdrawn before freeze.** The Astra/Sol pre-freeze review (`scratch/review-astra-l4a/`; its exploration used seeds 2201–2209) required gating a same-information single-level challenger, **PAIRX**. PAIRX uses the same learned and inherited pair memory G directly in proposals, with weights ∝ (.02+αᵢ)(.02+αⱼ)(.15+Gᵢⱼ), and keeps constant D060B20 alpha updates. Claude's disclosed exploration on fresh seeds **2301–2316** (`scratch/explore-claude-l4/`):
> - FIXED 54.96, META:D060B20 57.65, META3 62.81, PAIRX 64.65, META3F (update rewrite **plus** G in proposals) 67.40.
> - **META3 − PAIRX = −1.84 (4/16).** META3F − PAIRX = +2.74 (13/16, p 6e-4). However, treating PAIRX as the L2 that META3F's L3 sits on, d₄ is −2.10 and the ratio is 1.28×, below 1.5×.
>
> So most of L4-A's apparent compounding is a **richer L2 (pair memory)**, not an L3 that improves L2. The review agrees: G sees only L1's validations, never whether an L2 credit choice paid off. Banks 936001–936048 and 937001–937016 were never run and are released for later registrations. Stage-B seeds 101–116 and 301–332 were never run in this world. The 1.5× bar is unchanged. **Lesson for L4-B:** the comparator class for "L2 without L3" must include same-information single-level learners such as PAIRX. L3 should learn from L2's own outcomes, e.g. whether L2's credit assignments led to validations, not only from L1's validation stream.

*Design: Gemini 4 Neon (META3_UPD, "learned L2 update kernel in a modular-partition world"). Control requirements: GPT-6.2 Astra / GPT-5.6 Sol (stage-A-locked constant L2; L3-V META descriptive only; fair EVO-R3 that contains the locked constant's family; factorial with a shadow controller). Implementation: Claude (Opus 5.5), on DESKTOP-ESS5J5U (Windows, Node v22.19.0). Every L4-A run, including the final, runs on this machine. L3-V keeps its recorded result; nothing is rescored.*

**Claim (narrow).** One level above L3-V. In a constructed foraging world, an **inherited, experience-updated L3 controller improves the L2 update rule** (how L2 assigns credit and how fast it forgets). It makes L2's gain over the fixed L1 search at least 1.5× the gain of the **best locked constant L2**. The bar is the original one moved up a level: mean d₄ = (META3 − FIXED) − 1.5 (META − FIXED) > 0.

**Prior exposure (disclosed).**
- **Gemini, seeds 2001–2016.** It explored forgetting-rate controllers (≤ 1.46×), alternating-regime worlds (oracle ≤ 1.23×), and modular-partition designs. It **chose this design and all of META3's constants on those seeds**: gDecay .0002, gInc 1, gCap 10, gHalf 2, spread threshold .25, suppression threshold .5 and rate .65, hiDecay .18, confidence normalizer 12, base L2 D060B20 with cap 60. The 16-seed check: d₄ +3.02, 12/16, ratio 2.39×, against the best constant of its in-sample grid.
- **Astra/Sol, seeds 2101–2116.** Three other L4 worlds (credit map, forgetting, cue routing). None passed against a tuned constant L2.
- **Claude.**
  - Reproduced Gemini's prototype exactly on seed 2001 (7 arms). No design choice followed that print.
  - Ran one determinism check of the committed L3-V stage-A row 919001 FIXED_DECK.
  - Ran the fixtures on seed 2901, which print no contrasts.
- Seeds 2001–2016, 2101–2116 and 2901 are never used again for this line.
- **The L4 world was never run on 101–116 or 301–332**, so stage B is not selection-exposed in this world. Those seeds are reused from earlier worlds (disclosed).

### World (`microverse/l4.mjs`; self-contained copy of the L3-V world; `l3v.mjs` and `sim.mjs` untouched)

- The L3-V ecology, brain, L0 and L1 are unchanged: 40×40 grid, 9 patches, 20,000 ticks, 60 founders, capacity 400, 12-bit odors, 32 balanced kinds redrawn every 30 ticks, K 6, admission z 3.3, prune 1.5, grace 10.
- **New rule schedule.**
  - Per seed, the 12 bits split into **3 hidden disjoint 4-bit modules**, drawn on the exogenous rule stream.
  - The causal subset S is one module. Every **1,500** ticks, S switches uniformly to one of the other two modules.
  - Inside S, the target pair (never the previous pair) and its sign are redrawn every **250** ticks.
  - The fly sees only odors and noisy taste labels.
- Every arm has the same proposal floor .02. Every arm except L3V uses cap 60.
- **Paired arms face the same external world:** exogenous rule, codebook, patch and plant-kind streams, verified tickwise.

### Levels and arms

- **L2 (constant).** Every 4 evidence bites, alpha decays toward 1 at the variant's rate. Each validated mask (past grace, |w| ≥ 2.5) adds the variant's boost to both its bits, capped. L1 samples pairs ∝ (.02 + αᵢ)(.02 + αⱼ). Children copy alpha.
- **L3 (META3).** Each fly carries a 12×12 symmetric matrix **G**, inherited by copy.
  - At each L2 step, G decays by .0002, then each validated mask (a, b) adds 1 to G[a][b], capped at 10.
  - G then rewrites that L2 step, on base L2 D060B20:
    - **decay** = .06 + c·(.18 − .06), where c = min(1, Σᵢ<ⱼ min(1, Gᵢⱼ/2)/12);
    - for each validated (a, b), each other bit k gets score sₖ = min(1, (G[a][k] + G[b][k])/2);
    - bits with sₖ > .25 get boost·sₖ;
    - if max s > .5, the remaining bits are pulled toward 1 at rate .65.
  - **L1 never reads G** (fixture F6).

| Arm | Program |
|---|---|
| NOREV | no structural revision |
| FIXED | L1 with a per-fly shuffled deck of all 66 pairs. **Fixed a priori, not locked.** It was L3-V's locked FIXED. Because d₄ *increases* with FIXED, choosing the best fixed search here would be anti-conservative. FIXED_U is reported. |
| **META** (gated) | constant L2; the variant is **locked in stage A** from `L2_GRID`: decay {.006, .015, .03, .06, .10, .15, .20} × boost {4, 12, 20, 40} at cap 60, plus L3V (the frozen L3-V META: .006, 4, cap 30). 29 variants. META3's base D060B20 is one of them. |
| **META3** | L2 D060B20 + L3 as above (fixed, independent of the lock) |
| **SHAM3** (gated) | **Information-neutral.** META3's exact G learning, confidence-driven decay and inheritance. Before every use, the 10 partner scores are freshly permuted among the 10 other bits on a dedicated stream. So the spread and suppression mass is kept, but which bits receive it carries no information. |
| **EVO-R3** (gated) | META3's G-driven L2 rule on G, which is inherited with birth mutation only; no in-life G learning. Variant locked in stage A from `EVOR3_GRID`: E0 (G = 0, which is tickwise META:D060B20); jump J10/J25/J50 (with pm, two random pairs set to 5 or 0); standing variation SV10/SV25/SV50 (each founder a random 3×4 partition at G = 5; with pm, two bits swap G rows). |
| META3OFF | factorial cell P01. L2 off (deck proposals) while META3's whole G and alpha computation runs in shadow and is never read. Must equal FIXED tickwise. |
| META3_RESET | *descriptive:* META3, but the newborn's G starts at 0 (alpha still inherited); isolates G inheritance |
| ORACLE3 | *diagnostic:* G fixed to the true partition at 10, no G learning |
| META:L3V, FIXED_U | *descriptive* |

### Stages (one attempt each; stop at the first miss; no reruns)

**A. Lock META and EVO-R3 (fresh seeds 937001–937016).**
- Run the 29 META variants and the 7 EVO-R3 variants (576 runs). No META3, SHAM3 or FIXED run.
- The lock is the highest mean late population. Exact tie: earlier grid entry.
- Commit the lock (`l4-score.mjs lock`) before B.

**B. Qualification (101–116 and 301–332, 48 seeds).** Run NOREV, FIXED, FIXED_U, locked META, META:L3V (if not locked), META3, META3OFF, SHAM3, locked EVO-R3, META3_RESET and ORACLE3. Every gate must pass.

**C. Final (936001–936048, once).** Run only if B passes, with the same arms, gates and frozen code.

**Budget.** One batch each for A, B and C. After a miss, nothing changes: no parameter, world, gate or seed batch. If B misses, L4-A closes, and any next design is registered under a new name with new seeds.

### Gates (all must pass on B and again on C)

**Scorer:** `microverse/l4-score.mjs`, frozen with this text.
- **Endpoint:** the integer sum P of live population at ticks 10,100–20,000, every 100 ticks (100 samples), extinction zeros included.
- **Contrasts are exact integers:** margins in 1/100 fly; d₄ = 2P_META3 − 3P_META + P_FIXED, in 1/200 fly.
- **Test:** exact one-sided sign-flip (`docs/paper/stats.mjs`), p < .01. Sign counts use an exact binomial.
- **The scorer rejects:**
  - batches from uncommitted code;
  - missing, duplicate or non-integer rows;
  - batch seeds that overlap the stage-A seeds;
  - any seed where META3OFF ≠ FIXED, which is an implementation error. `f₄ = d₄` is an integrity identity, not independent replication.

1. **L3 margins:** observed means META3 − META ≥ 1.0, META3 − SHAM3 ≥ 1.0 and META3 − EVO-R3 ≥ 1.0, each also significant against zero.
2. **L4:** mean d₄ > 0, significant.
3. **Factorial:** f₄ = 2(P11 − P01) − 3(P10 − P00) > 0, significant, with f₄ > 0 on ≥ 33/48 seeds. Here P00 = FIXED, P10 = META, P01 = META3OFF and P11 = META3.
4. **Ordinary L2:** META − FIXED > 0, significant. Without this, the ratio is meaningless.
5. **Ordinary L1:** FIXED − NOREV > 0, significant.

**Reported, never gating:**
- the ratio (META3 − FIXED)/(META − FIXED), and the skill ratio;
- META3 − META3_RESET (a G-inheritance benefit is claimed only at p < .01);
- the d₄ oracle headroom;
- d₄ against frozen L3-V META;
- extinctions;
- the G share inside the true modules;
- alpha share on S;
- correct admissions per evidence bite.

### Integrity (`microverse/l4-fixtures.mjs`; 37 checks, all passing at l4.mjs sha256 92a1fe418d00, seed 2901)

- `l4.mjs` imports nothing, and `l3v.mjs` is unchanged (1fbb5b2eb105).
- META3OFF runs in tickwise lockstep with FIXED for 20,000 ticks, while its shadow controller is live (9,518 shadow updates).
- The exogenous schedule is identical across 8 arms whose populations differ.
- EVOR3:E0 runs in lockstep with META:D060B20.
- The partition and switching are verified: S is always a module, and each of the 13 macro switches changes module.
- L1 proposals are invariant to G.
- Credit rule: scripted META3 and oracle-G updates behave as specified. SHAM3's spread hits the true partner at the uniform rate (≈10%).
- The inheritance law holds for 8 arms.
- EVO-R3 visible mutation rates are within bounds. Standing founders carry valid partitions.
- The grid has 29 variants.
- Scorer synthetic test (d₄, p = 2⁻⁴⁸, ratio) and dirty-batch rejection.

**Banks (`scripts/bank-audit.mjs`, 5,330 files).** 936001–936048 and 937001–937016 overlap nothing except timestamped filenames (`50000-1794893331557`). The positive control 874001–874048 finds 46 hits. Both banks are reserved for L4-A.

**What a pass would and would not show.**
- **Would show:** bounded compounding one level up (L4) in a constructed world. An inherited, experience-learned rewrite of L2's credit rule makes L2 pay ≥ 1.5× over the best tested constant L2. It also beats evolution-only variation of the same rule and an information-neutral sham.
- **Would not show:**
  - open-endedness;
  - a learned form for L3 itself, whose update law is hand-written;
  - that L3 beats every equally resourced single-level learner, since only the tested constant family was compared;
  - anything about the default world or L3-V's world.

## L4-H registration: blind-world depth test (registered before any world family exists)

**Why this form.** Ten L4 designs failed because a same-information flat learner matched the hierarchy. Fable's ruling (`scratch/judge-fable-l4g/ruling.md`) rejected the inherited-task-prior route as an L3-type claim. It accepted one satisfiable form: blind worlds. Every arm, META3 included, is frozen as general-purpose code before a third party draws the world family, and Class F is a declared library at equal inherited budget. Fable's odds for that form: about 5%. The adversary's blind forecast: 3%.

**Claim (if it passes).** The scope is foraging worlds whose food rules change over time, in ways that differ between worlds and within a world. There, a third adaptive level (L3, which rewrites L2's update from L2's realized performance) beats the best depth-2 learner from a declared, adversary-built library. The world family is written blind to the arms, and every member has the same observation interface and inherited budget. The claim does not cover worlds outside the family, or learners outside the declared library.

**Depth classes** (Fable's Class F; see the `microverse/l4h-arms.mjs` header):
- **Depth 1 (the FIXED class):** LMS and fixed-q Kalman.
- **Depth 2 (Class F, L2):** IDBD, Autostep, adaptive-q Kalman, switching Kalman, and the adversary's 21 configs (`microverse/l4h-classf.mjs`, copied verbatim). The rules:
  - any within-life algorithm;
  - inherited state of at most **B = 3 floats**, one cap for every arm, asserted at birth, written from the fly's observations, errors and weights;
  - excluded: any component that rewrites another adaptive component's update from that component's realized performance.
- **SHAREADQ** is marked borderline by the adversary. It is **declared eligible** before any world exists; this makes the flat class stronger.
- **META3** is an L3 wrapper around the locked L2BEST:
  - It tunes L2BEST's declared rate (log scale) by SPSA in time. Each pair runs n updates at rate·e^{+c} and n at rate·e^{−c}, in an order drawn at random per pair on the learner's private RNG.
  - Each realized squared taste-prediction error (pre-update) is attributed to the update that produced that prediction.
  - Updates are sign steps of size η, clamped to ±3 around the locked rate. The center is inherited, as 1 float.

**Controls,** all wrapped around L2BEST:
- **SHAM_NOWRITE:** the same perturbation schedule, no update.
- **SHAM_RANDSIGN:** the same schedule and write opportunities, with the update sign a coin flip. Beating a sham that is itself materially harmed cannot by itself support a mechanism claim; the sham-versus-L2BEST contrasts are reported.
- **EVOR:** the log-rate as a gene; no in-life change, selection by the ecology. Its grid:
  - a point mass at the locked rate with no mutation (reproduces L2BEST bit for bit);
  - a point mass with mutation pm ∈ {.1, .3} × sm ∈ {.25, .5};
  - narrow (±.75) or full (±3.3) standing variation × pm ∈ {0, .1, .3}.
  - Its range ±3.3 matches META3's applied support.
- **RESET:** META3 without inheritance (descriptive).
- **Static-rate sweep:** L2A at log offsets −3…+3, covering META3's whole reachable range. L2BEST is its best point, so a better fixed rate cannot masquerade as L3.
- **Factorial:** with L2 off, L3 has no object, so P01 = P00 by construction and f₄ reduces to d₄. This is disclosed, not double-counted.

**Endpoint.** Mean live population over censuses every 100 ticks, for ticks 10,000–20,000. The integer unit is popSum.

**Protocol.**
1. **Freeze.** Commit the harness, the library, the adversary's members, the runner, the scorer and the fixtures (83 checks).
2. **World family.** A third party (Devin GPT-6.2 Sol) writes `microverse/l4h-worlds.mjs`, exporting `createWorld(seed, D)`. It is told only the interface and the declared scope, and is instructed not to read the arm files. The file is committed before any run.
3. **Stage A1 (tuning seeds 939001–939016).** Run every depth-1 and depth-2 member. Lock FIXED (the best depth-1 member) and L2A (the best depth-2 member).
4. **Stage A2 (same seeds).** Run the static-rate sweep of L2A. L2BEST is its best point.
5. **Stage A3 (same seeds).** Run the L3 grid (n ∈ {8, 16} × c ∈ {.15, .3} × η ∈ {.05, .15}) and the EVOR grid around L2BEST, and lock both. Every lock takes the best mean popSum, with ties broken by name.
6. **Stage B (practice seeds 101–116 and 301–332; 48 seeds; new world).** Run FIXED, L2BEST, META3, both SHAMs, RESET and EVOR.
   - **Pass requires all of:**
     - L2BEST − FIXED > 0;
     - d₄ = 2·META3 − 3·L2BEST + FIXED > 0 (equivalently, a ratio ≥ 1.5×);
     - META3 > L2BEST, META3 > SHAM_NOWRITE, META3 > SHAM_RANDSIGN and META3 > EVOR;
     - each test at p < .01, exact one-sided sign-flip (`docs/paper/stats.mjs`) on integer popSum.
   - **Otherwise:** L4-H fails, with no final.
7. **Final (bank 938001–938048, once).** Run only if stage B passes. Same arms, same test.

**Integrity.**
- The runner refuses uncommitted or untracked code. Batch headers carry the hashes of the harness, arms, runner, scorer, stats, world and spec.
- The scorer requires:
  - the exact seed × arm product, once each;
  - finite integer popSum and a common, runner-supplied nLate;
  - arm configs matching the lock;
  - unchanged code hashes since the stage-A3 lock;
  - the registered seed spec.
- No world-family edits after step 2. No arm edits after step 1.

**Adversary fixes applied before the freeze** (`scratch/adversary-astra-l4h/report.md`):
1. Randomized and correctly attributed SPSA pairs. A null-rate fixture shows no expected drift.
2. One B cap; no vector-state inheritance; the static sweep; a private RNG for base learners.
3. Sham reporting.
4. The EVOR grid.
5. A fixed-length odor catalogue, with unbalanced redraws counted.
6. Centered Kalman scale statistics, 1/√2 − exp(−e²/2S). Astra's dense kalSW reference matches to 4.4e−16.
7. Strict scorer checks.

**Exploration exposure.**
- The throwaway smoke world `scratch/explore-claude-l4h/toyworld.mjs` (seeds 7 and 6001–6008), used for code checks only; nothing was tuned on it.
- The abstract screen `scratch/explore-claude-l4g/` (seeds 5001–5006), which motivated abandoning L4-G.

**Banks.** 938001–938048 (final) and 939001–939016 (stage A) are audited clean. The only hits are timestamped filenames, as in earlier audits.

## L4-I registration: blind worlds with an L2-admissibility condition (registered before the first draw)

**Basis.** L4-H ran the blind-world protocol and failed at stage B, because L2 added nothing in its world family (L2 gain 0.00). Fable's ruling (`scratch/judge-fable-l4i/ruling.md`) accepts L4-I with four amendments and two additions, all adopted below. Fable's odds: about 3%. A family that is admissible but has d₄ ≤ 0 counts as a clean negative.

**Claim (if it passes).** In blind-drawn foraging worlds where adaptive learning dynamics help (pre-declared admissibility below), a third adaptive level that rewrites L2's update from L2's realized performance beats every depth-2 learner in the declared library. It also beats the shams and EVO-R. The claim is conditional on admissibility.

**Code.** Everything is frozen before the first draw:
- harness `microverse/l4h.mjs` (unchanged from L4-H);
- library `microverse/l4i-arms.mjs`, which is the L4-H library plus the changes below;
- Class F extras `microverse/l4h-classf.mjs`;
- runner `microverse/l4h-run.mjs`, with `--lib l4i-arms.mjs --scorer l4i-score.mjs`;
- scorer `microverse/l4i-score.mjs`;
- fixtures `microverse/l4i-fixtures.mjs`, 86 checks.

**Changes from L4-H.**
1. **Static sweep.** The sweep covers ±6 log-rate offsets around L2A's rate, in 13 points. L3 and EVOR centers, and META3's applied (perturbed) rates, are clamped to exactly that range.
2. **Second declared L3 candidate, META3P.** It runs paired shadows at rate·e^{±c} on the same bites, with 3× the base's compute (within the budget of SHAREKF's three experts).
   - Every 16 bites it compares the shadows' EMA (time constant τ) of pre-update squared errors, and steps the acting log-rate by η toward the better shadow.
   - Grid: τ ∈ {50, 200}, c ∈ {.3, .7}, η ∈ {.1, .3}.
   - The SPSA META3 grid from L4-H stays as the other candidate. Stage A3 locks the best of the two, and its matched shams and RESET follow the locked type.
3. **The gate adds a test: L2BEST − FIXED > 0 at p < .01.**

**Draws.**
- At most K = 3. Each is a new third party with an identical brief and no information about earlier draws.
- Order: draw 1 Devin Claude Opus 5.5, draw 2 Devin Gemini 4 Neon, draw 3 Devin GPT-6 Sol.
- Draw k writes `microverse/l4i-world-k.mjs`, which is committed before any run.
- The brief is the L4-H brief, plus the scope "worlds whose rate and character of change vary within a lifetime". It names no learner.
- Every draw is reported.

**Per draw (tuning bank: draw 1 940001–940016, draw 2 941001–941016, draw 3 942001–942016).**
1. **A1.** All depth-1 and depth-2 members. Lock FIXED and L2A.
2. **A2.** The 13-point static sweep of L2A. L2BEST is its best point.
3. **Admissibility** (`l4i-score.mjs admit`; uses depth-1 and depth-2 rows only). The family is admissible if:
   - L2BEST − FIXED ≥ 1 fly on tuning seeds, with a sign-flip p < .01;
   - and the optimum is interior, offset ≠ ±6.
   - If not, log the draw and go to the next one. After 3 inadmissible draws, L4-I ends NOT SHOWN.
4. **Futility screen** (L2-only data). The available room is the mean per-seed best static rate minus L2BEST. If that room is < 0.5 × (L2BEST − FIXED), L4-I stops NOT SHOWN, with no redraw.
5. **A3.** Run the META3 and META3P grids and the EVOR grid around L2BEST, and lock them.
6. **Stage B** (practice seeds 101–116 and 301–332; 48 seeds; reused from L4-H in a different world family, disclosed). Run FIXED, L2BEST, META3, SHAM_NOWRITE, SHAM_RANDSIGN, RESET and EVOR.
   - **Pass requires all of:**
     - L2BEST − FIXED > 0;
     - d₄ = 2·META3 − 3·L2BEST + FIXED > 0;
     - META3 > L2BEST, META3 > SHAM_NOWRITE, META3 > SHAM_RANDSIGN and META3 > EVOR;
     - each at p < .01 (exact sign-flip, integer popSum).
7. **Final (938001–938048), once, only if B passes.**

**Integrity.** These are the same rules as L4-H:
- the runner refuses uncommitted code;
- headers carry hashes;
- the scorer requires the exact seed × arm product and unchanged code since the A3 lock;
- no edits to a world after its commit;
- no arm edits after this freeze.

**Banks.** 940001–940016, 941001–941016 and 942001–942016 are audited clean, with timestamp-only hits.

## L4-D2 registration: L4 at the L3 standard (frozen before any L4-D2 measurement)

**Label.** This is **L4 at the L3 standard (named comparators)**. It is not the strict L4: Fable ruled that gate unachievable by any design (`scratch/judge-fable-inlining/ruling.md`). L3-V passed under this same standard. **Caveat, reported regardless of outcome:** a flat learner matches or beats this hierarchy. In the L4-D review, a block Kalman with no inheritance scored 102.73 against META3's 92.22 (`scratch/review-astra-l4d/review.md`). So the hierarchy is not shown to be *necessary*, exactly as with L3-V.

**Claim.** In the L4-D microverse (`microverse/l4d.mjs`, Gemini's orthogonal-frame world, copied verbatim), an inherited, experience-updated L3 frame makes L2's step-size adaptation pay off more:
- (META3 − FIXED) ≥ 1.5 × (L2BEST − FIXED), where L2BEST is the best locked constant same-channel L2;
- META3 also beats AUTO, SHAM_SIGN, SHAM_FRAME, EVOR and RESET.

**Arms.** All stage-A locks pick the best mean popSum, with ties broken by name.
- **FIXED:** scalar LMS, α grid {.015, .03, .04, .05, .065, .08}.
- **L2BEST:** the A1 winner of the named same-channel L2 grid: IDBD (4), Autostep (5), RMS (2), SNR (1), COV_W/COV_DW/COV_DT (5), and the **fair DIRECT readers** DIR_DU (dGain 1, 2.5) and DIR_DT (1.5, 3).
  - The DIRECT readers use META3's own statistics, du = u − uSlow and dTrace, directly in raw space within life.
  - DIR_Q_DIAG and DIR_Q_RAWL2 are **dropped**: they need the oracle frame, so they are inadmissible (audit point 3).
- **AUTO:** the best Autostep. META3 and its controls use its μ.
- **META3:** Autostep in an inherited frame Q, updated by du_both. Grid: (η₃, qHalf) ∈ {(.12, 5), (.18, 8), (.24, 10)}, s2Min 1.5.
- **SHAM_SIGN (sign ablation):** META3's update *rule*, but each rotation's sign is a coin flip from a dedicated stream. Rows are unpermuted. The realized schedule (pairs, timing, magnitudes, maturity) still depends on taste history, so this is a sign ablation, not a matched schedule. It replaces Gemini's permuted-slot sham, which the audit found punitive (−1.93 flies against AUTO).
- **SHAM_FRAME (founder-frame control):** an inherited Haar-random block frame (standing variation, no mutation, no learning). It has no privileged alignment with the hidden basis. Parity with AUTO does **not** follow: Autostep uses squared rotated inputs, and selection can act among founder frames.
- **EVOR:** a grid of E0, jump mutations at pm {.1, .25, .5}, and standing variation at pm {0, .25, .5}.
- **RESET:** META3 without frame inheritance.
- **Sham noninferiority, defined before measurement.** A sham is noninferior to AUTO iff the lower 95% bootstrap bound of (sham − AUTO) is > −1.0 fly. If a sham is not noninferior, beating it supports no mechanism claim. **The gate also requires META3 − AUTO > 0 at p < .01**, so a punitive sham can never carry the result.
- **Factorial:** with L2 off (constant α), the frame has no effect, so P01 = P00. f₄ reduces to d₄. Disclosed, not double-counted.

**Stages** (one attempt each; stop at the first miss).
1. **A1** (tuning bank 955001–955016, audited clean): FIXED grid plus the L2 class → lock FIXED, L2BEST and AUTO.
2. **A2** (same seeds): META3 grid plus EVOR grid around AUTO's μ → lock META3 and EVOR.
3. **B** (practice seeds 101–116 and 301–332, 48 seeds; disclosed as used in other L4 worlds, never in this one): FIXED, L2BEST, AUTO, META3, SHAM_SIGN, SHAM_FRAME, EVOR, RESET.
   - **Pass requires all of:** L2BEST − FIXED > 0; d₄ = 2·META3 − 3·L2BEST + FIXED > 0; META3 > AUTO, SHAM_SIGN, SHAM_FRAME, EVOR and RESET. Each at p < .01 (exact sign-flip, integer popSum).
   - The scorer exits nonzero on GATE FAIL.
4. **Final** (938001–938048, once, only if B passes): same arms, same test.

**Exposure.**
- Gemini tuned this design on 3001–3016 and held out 3017–3032.
- The Astra review used 3401–3432.
- The Claude smoke check used seed 6001 at 3,000 ticks (META3, the sign sham and the old permuted sham; code check only).
- None of these seeds is used here.

**Pre-freeze review** (Astra+Sol, `scratch/review-astra-l4d2/report.md`, forecast about 90%). All three required changes are applied:
1. Each stage is bound to its registered seeds, its canonical arm objects row by row, and frozen hashes chained from A1 to the final. The runner refuses to overwrite a batch.
2. Sham naming, and the noninferiority rule plus the META3 − AUTO gate.
3. L2BEST wording. **Also disclosed:** a full raw Kalman (a fixed-rule matrix-gain L2 on the same channel) scored 93.36 against META3's 92.22 on the review holdout. It joins the block-Kalman caveat. It is not a gate under the named-comparator claim.

**Integrity.** `microverse/l4d-run.mjs` refuses uncommitted code and hashes `l4d.mjs`, the runner, the scorer, stats and the spec. `l4d-score.mjs` requires the exact seed × arm product, unchanged code since the A2 lock, and the registered seed spec.

## L3-X registration: L3 beyond its constructed world (frozen before any L3-X measurement)

**Claim.** If the line passes, the claim is: L3 is shown in blind-drawn world family k. The frozen L3-V learner passes L3-V's own gate there, unchanged, in families written by independent third parties who never saw the learner. L3-V's world, a persistent 4-bit causal subset nested over a fast pair schedule, was built for the method. Here it is replaced by the third party's food rule.

**Scope**, stated to the authors. Food value depends on **interactions between pairs of odor bits**, and those interactions change over time in ways that differ between worlds and within a world. This is the representational class of L3-V's L1, which searches pair-parity masks, and the claim is conditional on it. Authors are told nothing about the learner, the inherited proposal prior, or any persistence of relevant bits.

**Code.** These files are frozen before any draw:
- `microverse/l3x.mjs`: `l3v.mjs` verbatim, plus a pluggable rule. Fixtures prove it is bit-identical to L3-V with no module.
- `microverse/l3x-run.mjs`: the runner, which refuses uncommitted code and hashes the world.
- `microverse/l3x-score.mjs`: L3-V's scorer verbatim.
- `microverse/l3x-fixtures.mjs`: 13 checks.

**Changes for plugged worlds.**
- The food sign comes from `value(bits) > 0`.
- Rule changes recompute the current codebook's signs, and the codebook re-balances on L3-V's 30-tick redraw.
- Oracle arms are unavailable.

**Arms and gate: L3-V's own, unchanged.**
- Stage A runs FIXED_U and FIXED_DECK and all eight EVO-R variants, then locks FIXED and EVO-R by `l3x-score.mjs lock`.
- Stage B and the final run NOREV, METAOFF, META, SHAM, the locked FIXED, the locked EVO-R, META_RESET and REUSE.
- All six L3-V gates must pass at p < .01:
  1. META − EVO-R ≥ 1 fly;
  2. META − SHAM ≥ 1;
  3. META − FIXED ≥ 1;
  4. d = (META − NOREV) − 1.5 (FIXED − NOREV) > 0;
  5. f > 0 on at least 33 of 48 seeds;
  6. FIXED − NOREV > 0.

**Draws.** Two independent blind authors, each with an identical brief (`scratch/l3x-draw-brief.md`): draw 1 is Devin Gemini 4 Neon, draw 2 is Devin Claude Opus 5.5. Each family runs its own line:

| Draw | Family | Stage A | Stage B | Final (only if B passes) |
|---|---|---|---|---|
| 1 | `microverse/l3x-world-1.mjs` | 956001–956016 | 101–116, 301–332 | 958001–958048 |
| 2 | `microverse/l3x-world-2.mjs` | 957001–957016 | 101–116, 301–332 | 959001–959048 |

Every family is reported, pass or fail. The claim names exactly the families whose final passes, out of the two drawn.

**Exposure.** Seed 902 was used with a toy world for fixtures only, and seed 901 for the L3-V fixtures. The practice seeds 101–116 and 301–332 were used in other worlds (L3-V, L4); that is disclosed.

## L4-X registration: L4 at the L3 standard, beyond its constructed world (frozen before any L4-X world exists)

**Claim, if it passes.** "L4 at the L3 standard is shown in blind family k." The frozen L4-D2 learner and gate (the L4-D2 registration and scorer, verbatim) pass in world families written by independent third parties who never saw the learner. This is never the strict L4. Every L4-D2 caveat carries over:
- flat learners may beat it;
- sham noninferiority is reported;
- EVO-R may duplicate AUTO;
- Q may carry reward directions.

**Scope given to the authors** (`scratch/l4x-draw-brief.md`):
- food value is a weighted sum of odor-bit features (linear in the 16 bits, possibly through bit combinations), with weights that change over time in ways that differ between worlds and within a world;
- |value| of order 1–3, taste noise SD 1.

**Code.**
- `microverse/l4x.mjs`: `l4d.mjs` verbatim plus a pluggable rule; equal to `l4d.mjs` without a module (8 fixtures, `microverse/l4x-fixtures.mjs`).
- `microverse/l4x-run.mjs`: `l4d-run.mjs` plus `--world`.
- `microverse/l4x-score.mjs`: `l4d-score.mjs` with identical arms, grids and gates, bound per draw to its world file's hash and its banks.

With a module:
- the module's value is the food value;
- rule changes update the current codebook's values;
- the codebook re-balances on the 30-tick redraw.

**Stages per draw.** These are exactly L4-D2's:
- **A1:** FIXED grid plus the L2 class, locking FIXED, L2BEST and AUTO.
- **A2:** META3 grid plus EVO-R grid.
- **B:** 48 practice seeds, 101–116 and 301–332 (disclosed reuse).
- **Final:** once, only if B passes.
- **Gate:**
  - L2BEST − FIXED > 0;
  - d₄ > 0;
  - META3 > AUTO, SHAM_SIGN, SHAM_FRAME, EVO-R and RESET;
  - every test at p < .01, with the registered sham-noninferiority rule.

| Draw | Author | A1/A2 bank | Final bank |
|---|---|---|---|
| 1 | Devin GPT-6.2 Sol | 960001–960016 | 961001–961048 |
| 2 | Claude Opus 5.5 via Claude Code (the Devin Opus author was cancelled mid-task at the user's request; its partial file was deleted unread) | 962001–962016 | 963001–963048 |

Both families are reported. The claim is "k of 2 blind families".

**L3-X draw 3** (Devin Astra+Sol, `microverse/l3x-world-3.mjs`) follows the frozen L3-X protocol (`scratch/l3x-reg.md`): stage A on 964001–964016, B on the practice seeds, final on 965001–965048.

**Exposure.** The fixtures used seeds 6201 and 6202 (code checks only).

## RSI-2 registration: the improver improves at a fixed population (design E2, frozen before stage B)

**Question.** With the population held fixed, does the flies' method acquisition accelerate because earlier methods supply the data for later ones? Design C (the planet goal) accelerated only through population growth.

**Design.** E2 (`planet/design-e2/`) is design E, "the almanac of omens", amended per the Astra/Sol pre-freeze review (`scratch/review-astra-rsi2/report.md`):
- K* (evaluator-side count of functionally correct usable predictors) is the method measure;
- FEED has its own puzzle RNG and index buffer, and labels are counted separately from solves;
- NOINHERIT expires pending confirmation evidence too;
- SHUFFLE remaps records without replacement over free legal slots, blind to truth.

Definitions are in `planet/design-e2/definitions.md` and the gate in `gate3.mjs`. Integrity fixtures: `node planet/design-e2/fixtures.mjs` (23 checks, exploration seeds 8801–8804).

**PASS = G1 ∧ M1 ∧ M2 ∧ M3 ∧ G2.** All are exact one-sided sign tests over all 48 seeds at p < .01, with ties counted as non-wins.
- **G1:** FULL's capability accelerates (s3 > s1) and is not plateaued (s5 ≥ 0.5·C(T)/T).
- **M1:** FULL's K* slope rises from the middle third to the last (A > 0).
- **M2:** A_FULL > A_FEED, paired. FEED trains on an external stream at the fixed blind rate.
- **M3:** FULL's capability acceleration beats FEED's, paired.
- **G2:** each of FROZEN, NOINHERIT, SHUFFLE and WIPE is weaker than FULL on acceleration (paired) and does not pass G1 on its own.

**Banks** (audited clean with `scripts/bank-audit.mjs`; the only hits were unrelated timestamp ranges):
- stage B practice: 968001–968048;
- fresh final: 969001–969048.

**Procedure.** `planet/final-e2.mjs B`, then `planet/final-e2.mjs final`. The runner:
- refuses uncommitted files and records hashes;
- creates the start marker exclusively, so neither stage can be rerun;
- refuses the final unless stage B passed.

The design is withdrawn if stage B fails. Both stages run on this Windows machine under Node v22.19.0.

**Prior exposure, disclosed.**
- Design E was screened on 7701–7716, tuned on dev seeds 1–3 after seeing FULL's dev curves (n, WIPE period, secondary measure).
- The reviewer ran 8621–8628.
- The amended E2 gate was run once on exploration seeds 8811–8826 (`planet/design-e2/explore-8811-8826.json`), with every component passing. M2 there: 16/16.
- The K-slope flywheel test was chosen after E's screen. M1 and M2 are therefore motivated by seen data, though they are now tested on the amended K* measure and on fresh banks.

**Known weaknesses that travel with any pass.**
- NOINHERIT and SHUFFLE are degenerate. No law forms within a 500-tick life, so both sit at the blind rate. SHUFFLE's treatment is nonempty for refutations and confirmations, but no scrambled law is ever used in a guess.
- The learning procedure itself never changes. What accelerates is data supply: solves are experiments.
- The world is bounded (1024 laws, all found by about t = 26000 at T = 40000), constructed and GF(2)-affine.
- The reviewer's equal-exposure check found FULL does **not** learn more per example than FEED.

**Honest label on a pass** (the reviewer's): *at a fixed population, a shared almanac helped flies solve more puzzles and obtain the data to learn further valid predictors faster than a blind-rate external feed over 20,000 ticks.* This is feedback through acquired data in a finite world. It is not a change to the learning algorithm, not better learning per example, and not open-ended RSI.

**Design D** (method comb) is **not registered**. The review was NO-GO: a fixed-rate external training stream (FEED-D) accelerated just as reliably on fresh review seeds.

### RSI-2 amendment 1 (compliance check, `scratch/review-astra-rsi2/compliance.md`; made before any registered bank was run)

The compliance re-check by the same Astra/Sol reviewer found five blocking issues. All are fixed. Neither bank has been run.

1. **SHUFFLE could retarget survivors' evidence.** It no longer can: survivors' laws, refutations and pending confirmation targets never change. A share of mixed confirmation evidence is dropped, and every drop is counted. A moved refutation never fills the last unrefuted slot. Fixtures now compare survivors' records before and after every handoff, both in the default world and in a small world where laws do transfer.
2. **Floating-point roundoff could turn exact slope ties into wins.** All signs are now exact: rational OLS slopes from integer samples, compared in BigInt. The reviewer's translated-step regression is a fixture.
3. **Runner guards were too weak.** `planet/final-e2.mjs` now does three things:
   - checks every defining file against sha256 references committed in `planet/design-e2/frozen.json`;
   - refuses a stage whose marker *or* result exists (and the gate refuses to overwrite its output);
   - opens the final only if a completed B result is bound to its marker, bank, frozen hashes, config and six ordered 48-row arms, with PASS recomputed from the rows.
4. **Reporting gaps.** Each arm's joint count (seeds meeting both capability inequalities) is now reported. The tail rule is now strict (s5 > 0.5·C(T)/T), matching "a tie is a non-win".
5. **The label claimed more than the gate tests.** It is replaced below.

**Record corrections.**
- The original fixtures printed 22 checks, not the 23 claimed. The amended fixtures print 27, all passing.
- "No law forms within a life" is an observation on the screened worlds, not a mathematical limit.
- "All 1024 laws found by about t = 26000" came from two development runs of design E, and is not a bound on E2.
- The scrambled-use counter counts direct masked aspects only.

**Additional exploration exposure.** The amended code was run once on new exploration seeds 8831–8846 (`planet/design-e2/explore2-8831-8846.json`). Every component passed; M2 was 16/16 and FULL's joint count 16/16. The earlier file `explore-8811-8826.json` is kept unchanged.

**Narrower label on a pass (replaces the earlier label).** *At a fixed population, FULL's slope of certified-correct usable predictors (K\*) rose from the middle third to the last third of the run. The rise in that slope, and the rise in FULL's capability slope, both exceeded those of FEED, a learner trained on a blind-rate external stream.* This does **not** test:
- whether FULL acquires predictors at a higher absolute rate than FEED;
- whether FULL solves more puzzles than FEED (reported descriptively only);
- whether FULL learns more per example (the reviewer's checkpoint found no per-example advantage, which neither establishes nor rules one out).

FEED also differs in *which* puzzles are labeled (fresh unconditioned ones, rather than the hive's own solves). The learning algorithm never changes. The world is bounded and constructed.

### RSI-2 amendment 2 (re-check, `scratch/review-astra-rsi2/recheck.md`; made before any registered bank was run)

The re-check confirmed fixes 2, 4 and 5 and found two remaining blocking issues. Both are fixed:

1. **SHUFFLE could still refute a survivor's pending confirmation target** (27 times in 22,440 handoffs on seed 8802). This happened when the deceased had no match there. Survivors' pending targets are now excluded from the free slots whether or not the deceased contributed. A fixture now fails on any newly added refutation of a survivor's pending target. Against the reverted code it reports exactly 27 violations; against the fixed code, 0.
2. **The B result was not bound to its marker, and the marker was checkout-local.** The runner now does four things:
   - gives each start a random run id, which is written into the result;
   - writes a completion record binding the run id to the sha256 of the result bytes;
   - keeps start and completion records both in `results/rsi2/` and machine-wide in the git common directory, which every worktree on this machine shares;
   - before any start, refuses if a record for that stage exists locally, machine-wide, or on `origin/l3-continue`.

   The final additionally requires that B's records are identical in both places, match the result bytes and run id, and are committed and pushed.

The re-check also counted SHUFFLE's activity on the 16 amended exploration worlds: 196,016 refutations and 145,859 matches moved, 25,367 records dropped, and no laws moved. This confirms it scrambles content rather than acting as NOINHERIT, but no scrambled law was ever exercised.

## Milestone 6 registration: no fade through 80,000 ticks (design I2, frozen before stage B)

**Question.** Does a fixed population's discovery keep accelerating through a run 4× the usual length (T1 = 80000), driven by its own accumulated knowledge? Earlier designs were bounded (E2) or faded (planet C).

**Review history.**
- Two designs were screened: H, the stratified almanac (`planet/design-h/`, 8211–8226), and I, the tube forest (`planet/design-i/`, 8311–8326).
- The Astra/Sol pre-freeze review (`scratch/review-astra-m6/report.md`) found H **NO-GO**: certified laws fall outside its reach set, it has a stale parent-count cache, and its blind FEED also passes (a) at 320k.
- I was **GO** with three required changes, all implemented in `planet/design-i2/` (`definitions.md`, `gate.mjs`, `stage.mjs`; fixtures in `check.mjs`):
  1. The claim is frozen as below.
  2. Two new gates:
     - an operational-headroom gate on every seed (2·bands < bandSlots);
     - a late-window gate: the last 10k solve increment beats the previous 10k, by sign test.

     **Disclosed:** this amendment was motivated by the reviewer's 320k probe, which saw the solve rate saturate at its ceiling of 16 per tick.
  3. VMFEED: an outcome-independent comparator with exactly FULL's per-plot grant counts placed uniformly at random. It is gated, paired on D and A. The reviewer's near-match SRCONLY is reported, not gated.

**PASS** = (a) ∧ (b) ∧ headroom ∧ late ∧ (c) ∧ (d) ∧ (e) ∧ integrity, as defined in `planet/design-i2/definitions.md`. Every test is an exact one-sided sign test over 48 seeds with an integer tail, p < .01, ties counted as non-wins.

**Banks** (audited; the only hits were reserved-range notes and timestamp ranges):
- stage B: 977601–977648;
- final: 977701–977748.

**Procedure.** `node planet/final-i2.mjs B`, then `node planet/final-i2.mjs final`. The runner has the same guards as E2:
- frozen sha256 references, checked before each stage;
- machine-wide and remote stage records;
- run-id and hash binding between the result and its records;
- the final requires stage B to have passed.

**Prior exposure.**
- Design I was screened on 8311–8326 and its configuration fixed on dev seeds 1–5.
- The reviewer ran 8771–8786 and 8791–8794.
- The I2 code was run once on exploration seeds 8411–8426 (`planet/design-i2/explore-8411-8426.json`). Every component passed. SRCONLY tied FULL there: FULL > SRCONLY on D 7/16 and on A 8/16.

**Claim on a pass** (the reviewer's wording). *Through 80,000 ticks, 16 fixed-attempt lineages increased their solve rate and their rate of acquiring certified site predictors. Both rises exceeded those under a blind, independent grant on the chosen source, and under an equal-volume, outcome-independent grant (VMFEED).* Inherited notebooks determine which sites a lineage can access.

**What a pass would not support:**
- **That correctness-contingent grants are necessary.** SRCONLY ties FULL.
- **That every constant external budget fails.** A fixed external curriculum also passes (a).
- **That new mathematical forms are discovered.** There are only 289 coefficient pairs.
- **That the rise persists past T1.** At 320k the solve rate is at its ceiling. With a fixed population, solves per tick can never exceed the population, so "never fades" is impossible in principle when capability is solves.

## Milestone 7 registration: blind universes (frozen before any world family exists)

**Question.** Do milestone 6's gains hold in worlds written by outsiders who never saw the learner? Every earlier positive result ran in worlds built for its method. L3-X and L4-X tested this for L3 and L4: L3 passed in 1 of 3 blind families, and L4 in 0 of 2.

**Code, frozen before any draw** (`planet/m7/`, references in `planet/m7/frozen.json`):
- **`world.mjs`:** design I2's world with a pluggable forest. Without a forest it is identical to I2 on all 7 arms (fixture).
- **`gate.mjs`:** I2's gate, verbatim.
- **`stage.mjs`:** the I2 stage runner, taking a family module.
- **`validate.mjs`:** structural validation, using dev seeds 1–2 and no arms: determinism, ranges, unique ids over 20,000 breadth-first sites per plot, and at least two frequencies.
- **`check.mjs`:** fixtures. `toy-family.mjs` is the registrant's toy family, used for fixtures only.
- **`planet/final-m7.mjs`:** the runner. It has the same guards as E2 and I2, and binds the family file's hash into every record.

**Arms and gate.** The I2 learner, arms and gate are unchanged (`planet/design-i2/definitions.md`): (a), (b), headroom, the late window, (c), (d), (e) and integrity. Every test is an exact sign test over 48 seeds with an integer tail, p < .01, ties counted as non-wins.

**Draws.** Two blind authors receive the identical brief (`blind/m7-draw-brief.md`), which states the scope and nothing about the learner:
- draw 1: Devin Gemini 4 Neon;
- draw 2: Claude Opus 5.5 (a fresh child agent).

Each writes `blind/m7-world-K.mjs`. The family is committed and validated before any scored run. A family that fails validation is reported as invalid, and that is not a loss for the learner.

| Family | Stage B | Final (only if B passes) |
|---|---|---|
| 1 | 977901–977948 | 978501–978548 |
| 2 | 978601–978648 | 979401–979448 |

All four banks were audited clean, apart from reserved-range notes and timestamp false positives.

**Claim.** Milestone 7 is shown in family K if, and only if, K's fresh final passes. Every family is reported, pass or fail. The claim names exactly the families that pass, out of the 2 drawn. It carries milestone 6's frozen label and caveats.

**Scope disclosure.** The response class (affine mod 17) is the learner's representational class, and it is stated to the authors. This is a test of generality over forest shape, frequency allocation and law distribution, not over function class.

### Milestone 7 amendment 1 (made after family 2 was drawn, before any scored run on any family)

Under the frozen validator, family 2 (`blind/m7-world-2.mjs`, "five habitats", by the Claude Opus blind author) was **INVALID**. The cause was the validator's rule "at least two distinct frequencies per plot", because the family's "channels" option can give a plot a single frequency.

That rule was never in the authors' brief. The brief explicitly allowed "many sites on a few frequencies", so the author complied with the brief and the validator was stricter than it. The rule is removed. Nothing else changes: not the gate, the learner, the arms, the banks or the brief. No simulation of any family had been run, so no outcome informed this change. Frozen hashes were updated for `planet/m7/validate.mjs` only.

With the amended validator, family 2 is valid. Family 1 has not yet arrived.

## Full RSI registration: the bar (frozen before any design, code or run)

**Why.** The user asked to continue "until full RSI has been done" and chose the combined definition below. The strict version (the learner improves its own update rule) is excluded: any fixed-code learner equals a fixed rule that reads its history (the inlining limit, see strict L4 and RSI-3), so no experiment could ever separate it.

**Definition.** *Operational full RSI* is shown if, and only if, all three parts pass. Each part is decided by a fresh final on a bank that no one has seen.

1. **No fade, at home.** A new frozen design R, in its own world, passes every component of the I2 gate (`planet/design-i2/definitions.md`): (a), (b), headroom, the late window, (c), (d), (e) and integrity. Every gated test is an exact one-sided sign test over 48 seeds with an integer tail, p < .01 and ties counted as non-wins.
2. **The learning is what matters, at home.** On the same final, FULL beats each of these comparators on paired D and on paired A (sign tests as above):
   - **SRCONLY:** a grant on every keyed visit, whether or not the answer is correct.
   - **ALLGRANT:** a grant on every attempt, with the same source policy.
   - **CLOCK:** a fixed external curriculum that supplies true breadth-first laws on a schedule, matched to FULL's total fit count per plot on the same seed.
   - **VMFEED:** as in I2.

   In I2, SRCONLY and ALLGRANT tied FULL because a notebook entry was never wrong, so the outcome carried no information. R must change the world so that it does, and the gate must decide whether that mattered.
3. **Blind worlds.** Three new blind authors (new draws, not milestone 7's two) each write a family under a brief frozen before the draws. The brief may state that worlds are deep and open-ended, and must state R's declared mechanism. Part 3 passes if at least 2 of the 3 families pass their fresh finals under parts 1 and 2 combined. Parts 1 and 2 are scored by R's frozen gate, unchanged, inside each family. A family that is structurally invalid under the frozen validator is reported as invalid and does not count toward n.

**Banks** (audited clean, apart from reserved-range notes and timestamp false positives):

| Run | Stage B | Final (only if B passes) |
|---|---|---|
| Home (parts 1–2) | 983001–983048 | 983101–983148 |
| Blind family 3 | 983201–983248 | 983501–983548 |
| Blind family 4 | 983901–983948 | 983601–983648 |
| Blind family 5 | 983401–983448 | 983701–983748 |

**Procedure.**
- R is designed and reviewed on exploration seeds outside 960000–999999 only.
- R's code, gate and the blind brief are then frozen, with sha256 references, and committed before stage B.
- The home run goes first. If home stage B or the home final fails, full RSI is **not shown**: the blind draws still happen and are reported, but cannot rescue the claim.
- No bar in this section changes after any R code exists. A disclosed amendment may fix only a defect that is unrelated to outcomes, before the affected run.

**Reporting.**
- Every part is reported, pass or fail.
- The blind result is reported as k of 3, and also as k of 5 across all blind-world draws for milestones 6–7. Milestone 7's 0 of 2 used the I2 learner, not R.
- A pass carries the label *operational full RSI in a bounded, constructed ecology*. It is not open-ended or general self-improvement, and every caveat of milestone 6 still applies, including the population ceiling.

### Full RSI: design R frozen (before any registered bank)

**What R is.** R is the I2 world with drifting laws and child readings measured relative to the parent. FULL refutes a source after a wrong answer, and every learning arm revises on contradictory labels (amendment R1). Definitions are in `planet/design-r/definitions.md`. The gate is `planet/design-r/gate.mjs`: the I2 gate as part 1, and part 2 against SRCONLY, ALLGRANT, CLOCK and VMFEED.

**Exposure (exploration only; no registered bank was touched):**
- the designer: dev 1–5 and 8501–8564;
- the reviewer (Gemini 4 Neon, verdict GO WITH REQUIRED CHANGES, `scratch/review-r/report.md`): 8901–8916;
- the post-amendment rescreen: 9201–9248 home and 9201–9216 on two toy families (not blind). Every component passed. FULL beat ALLGRANT on D on 44/48.

**Freeze.** Hashes are in `planet/design-r/frozen.json` and cover the code, definitions, both toys and the blind brief `blind/r-draw-brief.md`. The runner is `planet/final-r.mjs <home|3|4|5> <B|final>`, with the same guards as M7. Banks are as registered above.

**Disclosures that are part of any claim from R.**
- **CLOCK.** The gated CLOCK is constant-rate. It solves more attempts in total than FULL. A back-loaded fixed curriculum (CLOCK3, reported only) beat FULL on D in the rescreen (FULL won 12/48 home, 0/16 and 0/16 on the toys). The claim is growth beyond a constant-rate oracle with the same budget, not beyond every fixed schedule.
- **Inlining.** FULL's update rules are fixed code.
- **Home tuning.** Home's basin split was tuned after a pilot loss.
- **Narrow regime.** R works in a narrow range of drift regimes. Part 3 is the guard against that.

## Full RSI round 2 registration (frozen before any round-2 design, code or run)

**Why.** Round 1 (design R) is **not shown**: it passed at home, and blind families 3 and 5 failed stage B. That verdict stands and is not revisited. The user asked to "make it pass", which can only mean a new, honest attempt. Round 2 is a second attempt at the same claim and is always reported together with round 1.

**Bar, unchanged.** It is the three-part bar of "Full RSI registration: the bar" above, word for word:
- part 1, the I2 gate at home;
- part 2, FULL beats SRCONLY, ALLGRANT, CLOCK and VMFEED on paired D and on paired A;
- part 3, at least 2 of 3 new blind families pass their fresh finals under parts 1 and 2.

The statistics, the 48-seed stages and the stage-B-then-final procedure are all unchanged. No threshold is relaxed.

**What is new.**
- **A new design, R2.** Diagnosis of round 1's stage B data, recorded after the verdict: in blind families 3 and 5, drift outpaced re-learning. Re-learning needed two fresh labels per site, so FULL churned shallow fits (refutations plus contradictions exceeded held fits) and never compounded.
- **Exposed exploration worlds.** Blind families 3, 4 and 5 and their stage-B data have been seen, so they can never again be evidence. R2 may use them, and the round-1 reviewer's alternative drift regimes, as exploration worlds.
- **New blind families 6, 7 and 8,** drawn after R2 and its brief are frozen. The draws use fresh agents and may include the round-1 author models.
- **Round 1's family 4** (stage B still running at registration) stays a round-1 result only.

**Banks** (audited clean, apart from reserved-range notes, uuid fragments and timestamp false positives):

| Run | Stage B | Final (only if B passes) |
|---|---|---|
| Home R2 | 984201–984248 | 984401–984448 |
| Blind family 6 | 984501–984548 | 986301–986348 |
| Blind family 7 | 986101–986148 | 986401–986448 |
| Blind family 8 | 986201–986248 | 986801–986848 |

**Reporting.**
- A round-2 pass is reported as *operational full RSI shown on the second registered attempt; round 1 not shown*.
- Blind families are reported as k of 3 for round 2, and cumulatively across all blind draws since milestone 6, failures included.
- If round 2 fails, there is no round 3 unless the user asks for it explicitly.
