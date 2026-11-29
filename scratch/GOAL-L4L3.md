Goal: pass two registered fresh finals in the fly microverse, each honestly labeled.
(1) L4 at the L3 standard: META3 improves L2 so that (META3 − FIXED) ≥ 1.5 × (best constant L2 − FIXED), and META3 also beats SHAM, EVO-R and RESET at p < .01.
(2) L3 beyond its constructed world: the frozen L3-V code, with only its food rule pluggable, passes L3-V's own gate in world families written blind by independent third parties.

Context: repo Jaiminp007/afterwing, branch l4-work. Push with `git push origin HEAD:l3-continue` as gh account jaiminp007. Read docs/L3V_STATUS.md, docs/FLY_RSI_LOG.md and docs/L4_INLINING_ARGUMENT.md first. The strict "beat any flat learner" gate is provably unwinnable (Fable), so (1) uses the named-comparator standard L3 passed under. Report it as "L4 at the L3 standard" with a caveat that a flat learner matches or beats it. Never report it as the strict L4.

Start (1) from Gemini's L4-D design (scratch/advice-gemini-l4d/). Fix the audit's fair complaints (scratch/review-astra-l4d/review.md) first: make SHAM non-punitive (it must not score below plain L2), and make DIRECT a fair L2 reader.

Tools: everything. Devin subagents via `delegate_task` (provider acpRegistry_devin): Gemini 4 Neon `gemini-4-neon-high`, Astra+Sol `fusion-gpt-6-2-astra-high-sidekick-gpt-5-6-sol-high`, Sol `gpt-6-2-sol-medium`, Fable `claude-fable-5-2-medium`. **Credit is limited: at most about 6 Devin calls in total**, used for one adversarial review per track and for blind world authors. Do everything else yourself.

Rules:
- Register and commit before measuring. Never rerun a seen final. Never move the 1.5× bar.
- Keep SHAM and EVO-R fair. Use new audited 6-digit seed banks; the L4 final bank is 938001–938048.
- Disclose exposure. Run long batches detached, and register waiters with t3_background_wait.
- A failed stage B is a valid result: log it and try the next honest design.
- Done = both finals pass, or each line ends in a logged, honest NOT SHOWN.
