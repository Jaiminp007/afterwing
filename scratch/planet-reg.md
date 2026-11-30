
## Planet registration: open-ended compounding, a built world, and necessity (frozen before any final)

**Goal.** Flies keep getting better at getting better: they learn, shape a lasting world, and pass on what they build. "RSI completed" may be claimed for a design only if **all three** criteria pass in its registered fresh final, and only with the stated caveats.

Two designs are registered, each with its own bank, and both are reported. Both came from Claude Code designers given the same brief (`scratch/planet-design-brief.md`). Each designer fixed its definitions before looking at FULL's curve.

### Design C, the written hive (`planet/design-c/`, definitions in `definitions.md`, report in `report.md`)

- **Mechanism.** Flies find technique symbols by trial and error and write each one into a persistent comb. To reach the frontier, newborns must read the comb, with a limited head and lifespan. Flies coin words that compress blocks of comb into a single chunk, and parents teach their vocabulary to their children. Each comb cell adds food, so population grows with the comb.
- **Capability.** C̄(t) is the smoothed mean comb level across crafts. The run length is T = 20000.
- **Pass criteria,** each by an exact one-sided sign test across the 48 final seeds at p < .01 (`screen.mjs`, unchanged):
  - **Criterion 1 (FULL):**
    - acceleration: G3 > G1, where G1 is growth in the first third and G3 in the last third;
    - not plateaued: G5 ≥ 0.10·C̄(T), where G5 is growth in the last fifth.
  - **Criterion 3 (each control X):** X "stops the compounding" iff both hold:
    - FULL's (G3 − G1) exceeds X's, paired across seeds;
    - X fails at the arm level: its median G3 − G1 ≤ 0, or its median G5/C̄(T) < .10.

    The controls are NOLEARN, NOINHERIT, SHUFFLE (inherited words permuted across comb positions) and WIPE (comb destroyed every 2000 ticks).
  - **Criterion 2 (built world):** WIPE stops the compounding, by the criterion-3 test.
- **Disclosed:**
  - **A rule was added after seeing FULL plateau on exploration seed 7301:** a fly mid-read may write a missing summary. Exploration only, but the rule was chosen after seeing data.
  - **Acceleration comes from population growth.** With the food per comb cell set to 0, growth is linear.
  - **Long runs:** at 40000 ticks the acceleration fades toward linear.
  - **NOLEARN fails trivially,** because a fly that cannot read never reaches the frontier.
  - **Seed-to-seed variation is small,** about 2–3%.
- **Final bank:** 981001–981048, audited clean.

### Design B, combinatorial invention (`planet/design-b/`, definitions in `prereg.md`, report in `report.md`)

- **Mechanism.** Flies combine physical artifacts that are within reach to invent new types, using hidden per-world rules. Every new type enlarges the space of possible pairs. Artifacts wear out and must be remade. Know-how (a recipe book, plus estimates of which kinds combine) passes from parent to child.
- **Capability.** C(T) is the number of distinct invented types present at T.
- **Pass criteria,** from `prereg.md`, scaled to 48 seeds:
  - **Criterion 1:** FULL shows acceleration and no plateau on at least 7/8 of the seeds, i.e. ≥ 42 of 48.
  - **Criterion 3 (each control):** FULL > X on C(T), and FULL > X on G3, each by an exact one-sided Wilcoxon test at p < .01.
  - **Criterion 2:**
    - (a) WIPE stops the compounding, by the criterion-3 test;
    - (b) the median share of invented inputs that were built before the inventing fly was born is ≥ 0.5. This does not discriminate between arms; WIPE is the real evidence.
- **Disclosed:**
  - **The world fills up:** on 4 of 12 untouched screen seeds, FULL filled the world through runaway population. Saturation works against FULL.
  - **Controls sometimes compound alone** on the richest seeds.
  - **Variance is very large:** C(T) runs from 261 to 126,966.
  - **Some runs come close to the time budget:** up to 25.8 s.
- **Final bank:** 986001–986048. One audit hit is a population count inside an old results file, not a seed.

### Procedure

- **Freeze.** `planet/final.mjs` refuses uncommitted code, records hashes, refuses to overwrite a final, and runs the design's own `screen.mjs` on its bank, exactly once.
- **Review before freeze.** One independent Devin review (Astra+Sol) of both designs and of this registration. Required fixes are applied before any final runs.
- **Reporting.** Each design's final is reported as it comes out, pass or fail, criterion by criterion.

## Amendment after the pre-freeze review (Astra+Sol, `scratch/review-astra-planet/report.md`), made before any final

**Design B is WITHDRAWN before its final.** The review found two problems:
- **The built-world check miscounts reuse.** It dates input *types*, not physical objects, so a fly can be credited for reusing an old object when the object itself is new.
- **The "stops" test can pass while a control still compounds.** NOINHERIT and SHUFFLE compounded on 3 of 12 untouched screen seeds.

Neither can be fixed without a redesign. Bank 986001–986048 was never run.

**Design C is amended per the review.**
1. **New gate, `planet/design-c/gate2.mjs`.** Acceleration and plateau are now judged on OLS slopes of the raw capability samples, so a straight line ties and cannot pass. The rest of the gate:
   - **C1 (FULL):** slope(last third) > slope(first third) on significantly many seeds, **and** slope(last fifth) ≥ 0.5 × C(T)/T on significantly many seeds.
   - **C3 (each control):** FULL's slope gain exceeds the control's, paired, at p < .01, **and** the control itself fails C1. This is the control's own count, as the review required.
   - **C2:** C3 holds for WIPE.

   All tests are exact one-sided sign tests at p < .01 across the 48 final seeds. The original `screen.mjs` score is kept only as a secondary, descriptive measure.
2. **Disclosed controls:**
   - **WIPE is a joint reset.** It clears the comb, and flies whose position exceeds the remaining comb also lose private memory.
   - **NOLEARN cannot read at all,** so it is a trivial control.
   - **SHUFFLE tests misinformation:** a wrong word costs a full read.
   - The informative controls are NOINHERIT and SHUFFLE.
3. **Freeze.** `planet/final.mjs` hashes the world, the gate, the definitions and this registration, and creates the start marker exclusively. Every seed is retained.

**Exploration exposure of gate v2.** Seeds 7501–7516 (`planet/design-c/gate2-explore-7501-7516.json`). Every gate passes there.

**Label if the final passes.** The review's narrower label is "population-amplified comb growth enabled by inherited vocabulary". The goal's three criteria would then be met *in this constructed world*, with these caveats:
- the acceleration comes from population growing with the built comb;
- the run is finite (T = 20000), and at 40000 ticks the acceleration fades toward linear;
- a rule was added after seeing exploration data.

"Open-ended" therefore means "no plateau within the registered run", not unbounded.

**Final bank:** 981001–981048, run once.
