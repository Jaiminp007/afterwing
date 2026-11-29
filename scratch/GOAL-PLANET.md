Goal: grow the Afterwing microverse into an open-ended world where flies keep getting better at getting better: they strive, learn, shape their world and pass on what they build, until the world they leave behind is far richer than the one they started in.

Make it real and measurable. "Done" means a registered, fresh-seed demonstration, against fair controls, of all three:
1. **Open-ended compounding.** A capability measure that the flies' own learning drives keeps rising over many generations without plateauing within the run, and its rate of improvement itself increases (improvement of improvement).
2. **A built world.** Flies change their environment in ways that persist, accumulate and get reused across generations: structures, stores, paths, or whatever you invent. Later generations measurably depend on and extend what earlier ones built.
3. **Necessity.** Remove the self-improvement machinery, the inheritance, or the built world (no-learning, shuffled-inheritance, sham and wipe-the-world controls) and the compounding stops, at p < .01 on fresh seeds.

How is up to you. Change the world, the bodies, the brains, the physics, the scale. Add neurons, materials, terrain, seasons, cooperation, trade, language: anything that makes the world bigger and the flies more capable. Be ambitious and original. Earlier ladder results and their caveats are in docs/FLY_RSI_LOG.md, docs/L4_INLINING_ARGUMENT.md and the end of docs/L3V_STATUS.md. Learn from them; don't repeat them.

Context: repo Jaiminp007/afterwing, branch l4-work. Push with `git push origin HEAD:l3-continue` as gh account jaiminp007. Never push to main. Keep the live dashboard (dashboard/, http://100.105.185.31:8787) showing real progress, with a one-line plain-English summary.

Tools: everything. Claude Code subagents first. Devin (provider acpRegistry_devin: Neon `gemini-4-neon-high`, Astra+Sol `fusion-gpt-6-2-astra-high-sidekick-gpt-5-6-sol-high`, Fable `claude-fable-5-2-medium`) only for an independent adversarial review or a key judgment, **at most 4 calls in total**.

Rules:
- Explore freely on exploration seeds. Register and commit before any confirmatory run. Never rerun a seen final. Never move a bar after seeing data. Use new audited 6-digit seed banks.
- Every claim gets the strongest fair control you can think of. Report failures as plainly as passes. Never call anything "RSI completed" unless all three criteria above passed a fresh final.
- Run long batches detached, and register waiters with t3_background_wait.
- Done = all three criteria shown in a registered fresh final. Or, if after a serious, documented, multi-design effort it proves out of reach, an honest write-up of exactly how far the flies got and what blocked them.
