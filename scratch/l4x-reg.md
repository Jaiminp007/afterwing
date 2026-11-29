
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
