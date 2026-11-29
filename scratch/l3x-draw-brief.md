You are an independent third party writing a **world family** for a fly-ecology simulation in this repo (JS, Node 22). You must stay blind to the learners being tested.

**Do NOT open or read:** anything in `microverse/` or `scratch/`, anything in `results/`, or any doc under `docs/`. Do not search the git history.

**Write exactly one file:** `microverse/l3x-world-{K}.mjs`. Do not commit or edit anything else. It must export `createRule(seed, B)`, where seed is a 32-bit integer and B = 12. It returns:
- `step(tick)`: called once per tick for tick = 1…20000. It may advance hidden state, and returns true if food values changed.
- `value(bits)`: bits is an array of length 12 with entries −1 or +1. Returns a number. Its **sign** decides the food: > 0 means nutritious, ≤ 0 means toxic. It must be **pure**: no state change, and the same answer between steps.

All randomness must come from a seeded generator derived from `seed` (deterministic). No globals, no Math.random, no I/O.

**Ecology facts.** Flies forage among 32 odor kinds, whose 12-bit codes are redrawn every 30 ticks. They taste food, getting the true sign with 5% label noise, and learn which odors are nutritious. Flies live up to 2400 ticks, and children are born from well-fed parents. The scored outcome is the late population (ticks 10,000–20,000).

**Declared scope of the family:** nutritiousness depends on **interactions between pairs of odor bits**. For example: whether two particular bits agree, or combinations of several such pairwise terms. These interactions **change over time, in ways that differ between worlds and within a world.** Use your own judgment of what is ecologically plausible and varied: which pairs matter, how many, how fast and how abruptly they change, and whether any regularity persists. Draw the world type and its parameters per seed.

Both signs must stay common, roughly 30–70% nutritious among random codes at all times.

You may write a small standalone check, which you keep and do not commit, that imports only your module. Use it to verify determinism, purity and sign balance over seeds 9001–9010. Do not run any simulation.

At the top of the file, write a comment documenting the family. Finish by replying with a short summary.
