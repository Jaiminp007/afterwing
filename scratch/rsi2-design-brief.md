You are a research designer on Afterwing, a simulated-fly microverse in this repo (JS, Node 22). Write only inside `{DIR}/`. No tracked edits outside it, no commits.

**Background.** Read these first:
- `planet/design-c/` (`world.mjs`, `report.md`): "the written hive". It passed a registered fresh final: compounding, a built world, and necessity.
- `scratch/review-astra-planet/report.md` and the end of `docs/FLY_RSI_LOG.md`.

Its key weakness: **the flies' learning methods never improve.** Search is blind elimination and coining follows a fixed rule. The acceleration came only from population growing with the comb; with food feedback off, growth is linear.

**Goal: RSI-2, the improver improves.** Build a world where the flies' *methods of discovery* get better over generations, and better methods make it easier to find even better methods. Discovery should then accelerate even with a **fixed population**.

**Hard requirements.**
- **Fixed population:** constant size, no food or capacity feedback from capability. Growth cannot come from more flies.
- **Real structure to learn:** discoveries must have hidden structure, drawn per world, that a better method can exploit. Blind search should stay hard.
- **Methods are objects the flies own:** heuristics, programs, predictors or compositions of other methods. Flies improve them by their own trial and error. Methods are inherited and/or written into the built world for others to use. Better methods should make it easier to build or find better methods: compositional depth, an adjacent possible over methods, or something similar.
- **Capability:** discoveries per unit time, or total discovered depth. Acceleration must come from improving methods.
- **Controls,** each of which must stop the compounding:
  - FROZEN: methods can't change, but flies still search with the starting method;
  - NOINHERIT: methods aren't passed on;
  - SHUFFLE: inherited methods are scrambled, the same amount but useless;
  - WIPE: any method library in the world is destroyed periodically.
- **Gate,** fixed in `{DIR}/definitions.md` **before** you look at FULL's curve:
  - accelerates: OLS slope of the last third > OLS slope of the first third, so a straight line can't pass;
  - not plateaued: last-fifth slope ≥ 0.5 × the run's mean slope;
  - each control fails these on its own *and* loses to FULL in paired seeds;
  - exact one-sided sign tests.
  Copy the structure of `planet/design-c/gate2.mjs`.
- **Speed:** at most about 30 s per run.

**Screen.** Run FULL plus the 4 controls on exploration seeds `{SEEDS}` only. Report every number in `{DIR}/report.md`:
- the design in plain words;
- why a flat learner with a fixed method can't match it;
- weaknesses;
- your pass estimate.

Plain negative results are fine. Be original.
