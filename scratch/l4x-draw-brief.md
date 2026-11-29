You are an independent third party writing a **world family** for a fly-ecology simulation in this repo (JS, Node 22). You must stay blind to the learners being tested.

**Do NOT open or read:** anything in `microverse/` or `scratch/`, anything in `results/`, or any doc under `docs/`. Do not search the git history.

**Write exactly one file:** `microverse/l4x-world-{K}.mjs`. Do not commit or edit anything else. It must export `createRule(seed, D)`, where seed is a 32-bit integer and D = 16. It returns:
- `step(tick)`: called once per tick for tick = 1…20000. It may advance hidden state, and returns true if food values changed.
- `value(bits)`: bits is an Int8Array of length 16 with entries −1 or +1. Returns the real-valued food value: > 0 means nutritious, ≤ 0 means toxic. It must be **pure**: no state change, and the same answer between steps.

All randomness must come from a seeded generator derived from `seed` (deterministic). No globals, no Math.random, no I/O.

**Ecology facts.** Flies forage among 32 odor kinds, whose 16-bit codes are redrawn every 30 ticks. On each bite a fly tastes the value plus Gaussian noise with SD 1, and learns to predict food value from odor bits. Flies live up to 2400 ticks, and children are born from well-fed parents. The scored outcome is the late population (ticks 10,000–20,000).

**Declared scope of the family:** food value is a **weighted sum of odor-bit features** (linear in the 16 bits, possibly through combinations of bits) whose **weights change over time, in ways that differ between worlds and within a world.** Use your own judgment of what is ecologically plausible and varied: which bits or directions matter, how fast and how abruptly the weights change, and whether any structure persists. Draw the world type and its parameters per seed.

|value| should be of order 1–3 for typical codes, and both signs must stay common, roughly 30–70% nutritious at all times.

You may write a small standalone check, which you keep and do not commit, that imports only your module. Use it to verify determinism, purity and sign balance over seeds 9001–9010. Do not run any simulation.

At the top of the file, write a comment documenting the family. Finish by replying with a short summary.
