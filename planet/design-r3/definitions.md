# R3: one return reading

R2 could repair an old law from one label, but a new child still waited for two matches to its parent's call. R3 tests a different instrument. A matching wind can power one return to an unfinished reading at **another held parent**. The notebook chooses where to spend the reading. One grant still buys at most one labeled point; no observation supplies coefficients.

## What a plot can observe

The wind, challenge, blind seal, scoring, lives, clock, field, and 80,000-tick horizon are R's. A fly first answers at a uniformly selected held record matching the wind, or attempts the blind surface seal if none matches. That answer alone determines its solve. The grant then follows the arm's rule. A surface grant reads a ticket-chosen root. On a keyed grant, a plot may read a child of the wind source, or resume a reservation. A leaf can power a return but has no outlet of its own. An external grant on the tick a score-aware fly refutes its source supplies no label.

The **reference** is always the held parent of the child being read. It need not be the wind source on a return. The submitted phase is the reference's fitted prediction evaluated at this tick's challenge `x`. The measured child label is `childLaw(px) + referenceLaw(x) - submittedReferenceAnswer(x)` modulo 17. A correct wind-source answer does not guarantee a clean return label. Only the wind-source answer is scored. There is no second solve, no second score bit, no free calibration and no notification of the shift.

## Which child gets the reading

A visit reveals the site's call and outlet count. The notebook stores those observations, not a map of unexplored descendants. Child addresses of a held parent are known by outlet index. The policy does not decode an address, inspect a site before visiting it, or query a site's true law.

1. On one eighth of keyed wind tickets (three high bits zero), audit a uniform-by-ticket outlet of the source as in R. This lets every arm check held fits even while new children compete. All other keyed grants first try the one reserved child. A return needs the same still-held parent record and a partial reading at the child. A replacement parent cannot reuse its predecessor's reservation.
2. When no return is taken, choose an outlet of the wind source. The value of a visited child is its observed outlet count plus one if its call is absent from the current notebook. For an unvisited child, use the mean value of its observed siblings with one pseudo-sibling of value two. Divide value by the remaining number of readings (two, or one with an anchor). Prefer the highest value; held fits rank last. Scan from a ticket-chosen outlet to break ties.
3. After a child label, if the reservation is empty, reserve the child when it is still unfitted and its observed value is positive. A repeat input can leave the reservation open for another paid visit. Surface readings neither create nor consume a reservation. The cues, reservation, partial readings, fits and R2 repair votes all belong to one plot's notebook and are erased together.

The sibling estimate concerns access, not coefficient similarity. There is no new one-label fit for an unknown site. The offset-only repair prior, evidence needed to vote, rules for stale records and two-point interpolation are unchanged from R2.

## Controls

All learning arms call the same target selector, cue recorder, interpolation, contradiction revision and repair functions. The selector uses no score bit. ALLGRANT and SRCONLY get every label-only cue, audit and return slot available to FULL, including shifted readings they cannot recognize directly. FULL, WIPE and NOINHERIT earn grants on solves. FEED uses the independent 1/17 tape. VMFEED receives FULL's per-plot grant counts scattered uniformly without replacement. These five arms see their own wind-source score. SRCONLY gets every keyed grant and the independent surface coin. ALLGRANT gets every grant. FROZEN earns grants but never writes a notebook.

CLOCK and CLOCK3 install true laws at the same per-plot fit-event budget as FULL, including refits and guesses that prove wrong. Both exhaust each breadth-first layer before the next. Within a layer, pick one representative of each newly covered call first, then the rest; within each group prefer more outlets, breaking ties by traversal order. This maximizes distinct calls covered at each prefix within the layer. The clocks may inspect the static geometry to order deliveries, but neither uses future laws or FULL's targets, timeline or notebook. The linear clock is gated; the cubic clock is descriptive. Their fixed delivery counts by tick are unchanged.

## Forests and decision fixed before screening

R3 home changes only calls in R's home. Within each adjacent sibling pair the first child has its own call; the second either shares it or takes its own hashed call. Roots retain their original calls. R home runs separately, with its original frequencies. The other seven forests are the exact modules or reconstructed stress regimes used in R2.

The gate is the R2 exact BigInt implementation. Part 1 is the complete I2 gate; part 2 requires paired wins on both D and A against SRCONLY, ALLGRANT, linear CLOCK and VMFEED. D is quarter-four minus quarter-two OLS slope for cumulative solves; A uses the same contrast for the count of currently correct held laws. Ties are non-wins. The sign tail must be strictly below .01; 14/16 wins (33/48) suffice. The exhaustion bound uses all ever-fitted sites, including those no longer held, over roots plus all outlets of currently held parents. Both exhaustion and band headroom must hold on every seed.

One fixed candidate runs on 9401..9416 in each of nine named forests. Advance only with at least six full passes, including at least two of families 3, 4 and 5. Only then run home on 9417..9464. A qualifying screen is exploration, not a freeze or a registered result. Otherwise stop without a home extension, blind draw or freeze.
