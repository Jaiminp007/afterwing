You are a research designer on Afterwing, a simulated-fly microverse in this repo (JS, Node 22). Write only inside `{DIR}/`. No tracked edits outside it, no commits.

**Background.** Read these first:
- `planet/design-e2/`: `world.mjs`, `definitions.md`, `gate3.mjs`.
- The last sections of `docs/FLY_RSI_GOALS.md` (RSI-2 registration and amendments) and of `docs/FLY_RSI_LOG.md` (the RSI-2 verdict).
- `scratch/review-astra-rsi2/report.md`.

RSI-2 passed: at a fixed population, the almanac's law-finding accelerated and beat a learner fed at a fixed rate. Its stated limit is that **the learning procedure never changes.** The enumerate-and-refute rule is fixed. Only the stock of laws grows, and with it the supply of data.

**Goal: RSI-3, the learning procedure improves itself.** Build a world where the flies' *procedure for finding laws* is an object they own: a prior, a hypothesis order, a proposal program, or an inductive bias. The requirements:
- The procedure changes by the flies' own trial and error, and the changes are inherited or written into the built world.
- A better procedure learns a **new** law from **fewer labelled examples**.
- A better procedure also makes it easier to find still better procedures. For example, procedures could be built from earlier procedures, or learned structure could transfer to law families not seen before.

**Hard requirements.**
- **Fixed population.** There is no capability feedback into population size.
- **Real structure for a procedure to learn.** It must be hidden and drawn per world, for example families of laws that share structure. A fixed procedure, even one tuned on practice worlds, should not be able to match one that adapts to *this* world.
- **Primary measure: sample efficiency of acquisition.** Measure labels per new certified-correct law (or laws per label) as a function of time or generation. It must *improve* over the run.
- **Key comparator, DATA-MATCHED.** Use the same world and the same number of labels, with FULL's laws and data available but the procedure frozen at its initial state; E2's rule is a natural frozen baseline. FULL must beat it on laws per label. This rules out "just more data", which is RSI-2.
- **Also required:**
  - a **BEST-FIXED** comparator: the best fixed procedure, chosen on dev worlds, with no adaptation in the test world;
  - **SHUFFLE-PROC:** inherited procedures scrambled, same amount, content destroyed;
  - **WIPE-PROC:** the procedure library is destroyed periodically.

  Controls must be non-degenerate: show that each control's treatment is actually exercised.
- **Gate,** fixed in `{DIR}/definitions.md` **before** you look at FULL's curves:
  - use exact one-sided sign tests over seeds, with ties counted as non-wins, at p < .01;
  - compute signs exactly (rational or integer arithmetic) wherever a tie is possible;
  - include (a) FULL's sample efficiency improves within the run;
  - (b) FULL beats DATA-MATCHED on that improvement, paired;
  - (c) FULL beats BEST-FIXED, paired;
  - (d) each control is weaker than FULL and does not pass (a) on its own.

  Copy the structure of `planet/design-e2/gate3.mjs`.
- **Speed:** at most about 30 s per run.

**Screen.** Run every arm on exploration seeds `{SEEDS}` only. Tune only on dev seeds 1–5, and disclose every tuning choice. Report every number in `{DIR}/report.md`:
- the design in plain words;
- why a fixed procedure can't match it;
- what could make the gate pass without the procedure really improving (attack your own design);
- weaknesses;
- a pass estimate.

Plain negative results are fine and valuable. Be original.
