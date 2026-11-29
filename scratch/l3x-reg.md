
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
