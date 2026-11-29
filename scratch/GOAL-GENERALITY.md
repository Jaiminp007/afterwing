Goal: show that the ladder's results generalize beyond the worlds they were designed in, via registered fresh finals in world families written blind by independent third parties.
(1) L4-X: the frozen L4-D2 learner and gate (microverse/l4x.mjs, l4d.mjs plus a pluggable food rule; 8 fixtures) pass L4-D2's registered gate in at least one of two blind families. The gate is: ratio ≥ 1.5×, and META3 beats AUTO, SHAM_SIGN, SHAM_FRAME, EVO-R and RESET at p < .01.
(2) L3-X: add a third blind family for the frozen L3-V learner, so that L3 is tested in 3 independent families. It already passes in 1 of 2.

Context: repo Jaiminp007/afterwing, branch l4-work. Push with `git push origin HEAD:l3-continue` as gh account jaiminp007. Read the end of docs/FLY_RSI_LOG.md (L3-X, L4-D2, ladder state) and docs/L3V_STATUS.md first. Reuse the L3-X protocol exactly: scratch/l3x-reg.md and scratch/l3x-draw-brief.md, with microverse/l3x*.mjs. For L4-X, build microverse/l4x-run.mjs and l4x-score.mjs from the l4d versions. Bind every stage to registered seeds, canonical arms and frozen hashes, as in l4d-score.mjs.

L4-X world authors get a brief like scratch/l3x-draw-brief.md, adapted. Interface: createRule(seed, D=16) returning { step(tick), value(bits) }. The real-valued food value has |value| of order 1–3. Taste is value plus noise with SD 1. Scope: food value is a weighted sum of odor-bit features whose weights change over time in ways that differ between worlds and within a world. Name no learner.

Tools: everything. Devin via `delegate_task` (provider acpRegistry_devin): Neon `gemini-4-neon-high`, Astra+Sol `fusion-gpt-6-2-astra-high-sidekick-gpt-5-6-sol-high`, Sol `gpt-6-2-sol-medium`, Opus `claude-opus-5-5-medium`. **Credit is limited: at most 3 Devin calls in total, all for blind world authors.** Do the registration, runs, scoring and reviews yourself.

Rules:
- Register and commit before measuring. Never rerun a seen final. Never move any bar.
- Use new audited 6-digit banks: L4-X draw 1 has stage A 960001–016 and final 961001–048; draw 2 has 962001–016 and 963001–048; L3-X draw 3 has 964001–016 and 965001–048.
- The practice seeds are 101–116 and 301–332 (disclose reuse).
- Report every family, pass or fail. Claim exactly what passed, as "k of n blind families", keeping all existing caveats. Never call it the strict L4, and never claim "RSI completed".
- Register background waiters with t3_background_wait.
- Done = every drawn family has a logged final or a logged stage-B failure, and the ladder state in FLY_RSI_LOG.md is updated.
