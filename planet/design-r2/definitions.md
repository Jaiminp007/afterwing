# R2: learning when a slope survives drift

R2 changes how a plot repairs a previously fitted site. It does not change R's home forest, blind forest interface, ticket sequence, source selection, measurement, clock schedules, or gate. `definitions.md` in `../design-r/` specifies those parts. This is an exploration candidate, not the registered runner.

## The notebook

Each plot keeps two signed counts, initially zero: one for surface sites and one for all deeper sites. Each count is the number of completed repair pairs consistent with an unchanged slope minus the number inconsistent with it. The plot does not pool information across lineages. An inherited notebook includes both counts, fitted laws, repair hypotheses, and partial readings. WIPE and NOINHERIT discard all of them. Observer counters survive erasure only for reporting.

1. At a new address, collect two labels with different inputs and fit the unique affine line modulo 17, as in R. A repeat input refreshes the point but does not complete a pair.
2. A contradictory label removes the held fit. Keep its slope as a hypothesis and the contradictory label as a new anchor. In a score-aware arm, a failed keyed prediction also removes the fit. In that case keep the slope, but wait for a genuine label for the anchor. A miss reveals no corrected response.
3. Given a fresh anchor `(x,y)` and an old slope `a`, install `(a, (y-a*x) mod 17)` immediately **only if** that plot's count for this depth class is positive. A cold start or tie waits for a second distinct label, as does a negative count. An installed trial enters source choice, the truth census, and CLOCK's budget immediately. There is no free provisional prediction.
4. Two fresh labels at distinct inputs complete the repair pair. If their fitted slope equals the old slope, add one to the count; otherwise subtract one. Labels cast this vote whether or not the one-label shortcut was used. If an active trial agrees with the second label, keep the existing record, without another fit event. If it disagrees, count the contradiction and install the line through the two labels. If the anchor input repeats with a different output, replace the anchor; do not count a slope vote.
5. A score-aware fly tests the trial whenever it uses it. A failed prediction removes it immediately. If the challenge input differs from the anchor input, preserve the anchor for an ordinary two-point repair. If they are equal, even that reading has gone stale; wait for a new anchor. A correct response at one input is **not** certification of the slope. Neither outcome modifies the signed counts.

The count estimates **consistency of two readings with the old slope**, not the probability of a physical offset-only change. Labels can straddle another change. A label obtained through a wrong parent may be shifted. The common rule must learn from those readings without seeing the evaluator's truth. Pooling by depth class gives sparse interior sites observations from other repairs; it can also transfer the wrong prior between unlike branches.

## Arms and accounting

All seven non-frozen notebook learners call the same `observe`, `anchor`, and `vote`, with no arm argument. FULL, WIPE and NOINHERIT earn a grant on correctness. FEED uses the independent 1/17 tape; VMFEED uses FULL's per-plot grant volumes placed uniformly without replacement. These five arms see their own score bit and can refute. A grant through a source refuted on that tick yields no label. SRCONLY always grants on a keyed visit and uses the independent coin otherwise. ALLGRANT grants on every attempt. Neither sees the score; **both** detect label contradictions, vote, predict after one label, invalidate a trial, and fit from two labels. They do not receive a warning that a parent shifted a reading. FROZEN earns grants but stores nothing.

CLOCK and CLOCK3 receive exactly FULL's per-plot number of installations, including failed hypotheses, repeated fits, and replacements. Each delivers the true current law at the next breadth-first site. By tick `t` the linear and cubic clocks make `floor(t*N/T1)` and `floor(t^3*N/T1^3)` deliveries. Only CLOCK is gated. The observer counts a held record in `K` only if **both** coefficients match. Held plots conserve installations minus erasures, score refutations, and label contradictions. Labels or positive scores that leave a record unchanged do not count as installations.

The simulator caches each checked `law(id,epoch)` inside a single plot and arm until the epoch changes. The validator samples the **uncached** forest on seeds 1 and 2, including reversed call order and deep paths. No cache feeds a learner. Nothing reuses FULL's timing, targets, memory, or truth queries across arms.

## Decision and scope

Every plot gets one attempt per tick, for 16 plots and 80,000 ticks. The four 20,000-tick quarters each contain 200 samples of cumulative solves `C` and currently correct held laws `K`. `D` and `A` are the fourth minus second quarter OLS slopes for `C` and `K` respectively. `gate.mjs` uses the frozen exact BigInt tests; it additionally rejects a hole in the depth-count array rather than counting it as valid data.

| Component | Decision |
|---|---|
| a | Separate sign tests for `s4>s3>s2` and `5*s4>6*s2` in FULL. |
| b, headroom | Every FULL seed has `2*ever<=reachable` and `2*bands<65536`. Reachable is roots plus fanout of held parents, not of correct parents only. |
| Late | FULL's last 10,000 ticks add more solves than the preceding 10,000, sign test. |
| c | FULL beats FEED, FROZEN, WIPE, NOINHERIT, and VMFEED on paired D. |
| d | FULL A is positive and exceeds both FEED A and VMFEED A. |
| e | FEED, FROZEN, WIPE, and NOINHERIT each fail their own (a). This is a bank decision, not a per-seed predicate. |
| Integrity | Exact attempts; NOINHERIT erases fitted records, uses keyed predictions, and has zero pre-birth uses; VMFEED grants and both clocks' installations match FULL per plot, including totals. |
| Part 2 | FULL beats SRCONLY, ALLGRANT, CLOCK, and VMFEED on each of D and A. |

All sign tests are one-sided, strict, and include ties as non-wins. The integer binomial tail must be below .01. The thresholds are 14/16 and 33/48, not percentages rounded from displayed slopes. Partial wins do not rescue a failed family.

`stage.mjs` and `run` allow only seeds 1..5 and 9301..9364. The CLI rejects any nonempty registered run ID and reserves its output with exclusive creation. The default home and the R home module have the same forest by design. `review-forests.mjs` reconstructs the stated periods with R's topology, phase, and redraw hash. Only the periods, not a bitwise reference implementation for those review variants, are available from the review.

The two signed counts change with a lineage's history. The algorithm that interprets them is fixed code and can be inlined. A favorable exploration screen would warrant blind testing, not a claim of strict or operational full RSI. The latter needs the fresh home final and at least two of three fresh blind finals. Round 1 remains not shown.
