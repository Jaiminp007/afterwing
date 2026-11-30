# The trail printer: exploration registration

Written before running a world or inspecting any FULL curve. Use dev worlds 1-5 only for the BEST-FIXED fit. Screen once on 7901-7916. Do not run a reserved bank.

## World and label ledger

Each world draws eight independent permutations of 32 perches. Crossing a gate of a given color applies its permutation. The procedure is a partial table of executable `(perch,color) -> perch` instructions. All adaptive arms start with no instructions. The population is 32 flies for each of 48 generations. All die and are replaced together, after writing their proposed instructions. Neither population nor label supply depends on success.

Each fly gets a lesson and a survey. A lesson starts on a public random perch. Its word of colors has length 1 with probability 1/4, otherwise length 2, 3 or 4 equiprobably. Its endpoint is the start for the survey. Survey words have length 5-8 equiprobably; no survey word occurs twice in a world, even from different starting perches. Every law has its own 12-bit nectar signature, drawn without replacement across lessons and surveys. The site's binary response on `(u,x)` is `parity(signature & u) XOR parity(endpoint & x)`. Thus no two credited laws in a world are the same function. Endpoint is never a label.

All arms receive the **same ordered binary examples**, not just equal counts. A lesson gets the 12 signature basis probes and five endpoint basis probes. A survey gets the 12 signature probes and two independent random nonzero endpoint parity probes (distinct suffices over GF(2)). Every fly gets all 31 labels, including those for an easy or failed law. Each arm submits one function per site, after the last probe. Evaluator-only exact agreement on all 17 basis inputs certifies equality for every input. It never returns a certification flag to the flies. No credit for copying a publication. Also score survey predictions after 0, 1 and 2 endpoint labels offline; only the last is used by the primary gate.

The public archive holds FULL's past labeled examples and submitted functions (correct or not), never its instructions. Each arm gets this archive at the same site boundary, including the lesson's now fully identified law **before** working on its survey, never the current survey's law. The frozen procedure gets to read that law to choose the starting perch for its survey. All arms rank endpoint candidates, discard any contradicted by the current labels, and fit the local signature from this site's own labels. A seen complete route may be reused verbatim from the archive; a new survey word cannot hit this cache. Ordinary fallback order is a fresh world-paired, truth-independent permutation of the 32 candidates per site.

## Changes to the search procedure

A fly with a traversable lesson prefix trials destinations for the last instruction. It rejects a destination on a mismatch with the lesson's endpoint probes. A unique surviving candidate is a proposal, not a read of a hidden transition. Proposals from this generation take effect only at handoff, in fly order. This permits correction of a bad entry in the shuffle. Prediction executes the inherited instructions on a fresh survey word; a complete route promotes its endpoint to the head of the fallback order. A previously learned chain can thus locate the address at which to try the next instruction on a compound lesson. The checker and the instruction language do not evolve.

- **FULL:** hand the table on unchanged.
- **DATA-MATCHED:** block all instruction writes, leave the initial ranker intact. Still run eligible trials, fit new site laws, read the same FULL publications and use exactly the same examples. Count blocked writes and archive reads.
- **BEST-FIXED:** block writes on the test world. Compare the initial order, promoting the starting perch, each of five fixed route tables trained on a single dev world by the FULL update rule, and voting by those five tables. A missing path abstains. Rank by votes then the paired fallback order. Freeze the candidate with the most certified laws pooled on 1-5; ties take the first in the order listed. This is deliberately an in-sample dev fit, not a claim to optimality among all fixed algorithms. Count predictions changed from the initial order.
- **SHUFFLE-PROC:** at each handoff before a new generation, uniformly permute all instruction addresses without replacement, including empty slots. Preserve the complete destination multiset and occupancy, not the meaning of a destination at its address. Do not filter bad or chance-correct instructions. Count moved occupied addresses, changed instructions actually executed on survey prefixes, and complete survey routes.
- **WIPE-PROC:** erase only the instruction table at entry to generations 5, 9, ..., 45. Count nonempty wipes, entries erased and subsequent installations. Keep every publication, label and fly slot.
- **ROOT-ONLY** (mechanism comparison): same labels and publications; install proposals from singleton lessons only. This can accumulate a useful table indefinitely, but its current table cannot help it add an instruction from a compound lesson. It is expected to improve; it is not an inheritance control.

## Gate

Use the first 16 generations as early, the last 16 as late. Each window contains four full wipe cycles. Let `E = new certified laws / all binary labels`, counting lessons as both costs and potential successes. `I = E_late - E_early`. Whole-run efficiency `W` uses all 48 generations. Counts and denominators are retained. For every contrast take the sign by exact integer cross multiplication, with exact subtraction for `I`. Over all seeds, use the one-sided binomial upper tail under p=1/2. Ties are non-wins in the original denominator. Test `100 * tailNumerator < 2^n` exactly. No seeds discarded. On 16 seeds, 14 wins are necessary.

All of the following must hold for a pass:

- (a) FULL `I > 0`.
- (b) Paired FULL `I > I_DATA-MATCHED` and `W > W_DATA-MATCHED`.
- (c) Paired FULL `W > W_BEST-FIXED`.
- (d) For each of DATA-MATCHED, BEST-FIXED, SHUFFLE-PROC and WIPE-PROC, FULL `I > I_X` paired, and X does **not** pass (a) on its own. Non-rejection is not evidence that a control never improves.
- Mechanism: paired FULL `E_late > E_late,ROOT-ONLY`. On every seed FULL must add an instruction on a compound lesson before it has ever had a singleton lesson for that address, and later execute such an instruction on a survey. This is a finite transfer test, not a test of unbounded recursive improvement.
- Integrity on **each** seed: identical label ledgers and chronological FULL publications for the replay arms; DATA-MATCHED blocks a nonempty write and uses a published lesson; BEST-FIXED ranks an ambiguous survey (report if it duplicates DATA-MATCHED); SHUFFLE-PROC preserves the multiset at every handoff and executes changed content; WIPE-PROC has a nonempty wipe followed by a new installation.

Report the per-arm counts and label totals by generation, early/late/whole efficiencies, all signs with ties, prefix-budget diagnostic, intervention exposure, dev selection, runtime, and limitations. JSON contains the lossless rows, with a human-readable screen and seed ledger in `report.md`. The exploration screen is not confirmation.
