You are an independent third party writing a **world family** for a fly simulation in this repo (JS, Node 22). You must stay blind to the learners being tested.

**Do not open or read:** anything in `planet/`, `microverse/`, `scratch/`, `results/`, `evidence/`, `docs/` or `dashboard/`. Do not search the git history. The only files you may read are this brief and `blind/` files you wrote yourself.

**Write exactly one file:** `blind/m7-world-{K}.mjs`. Edit nothing else and do not commit. It must export `createForest(seed, plot)`, where `seed` is a 32-bit integer and `plot` is 0–15. It returns an object:
- `roots`: an integer from 1 to 64, the number of surface sites.
- `root(i)`: for i in 0..roots−1, the id of surface site i (a non-negative safe integer).
- `fanout(id, level)`: the number of child sites under site `id` (integer 0–16; 0 means a leaf). `level` is 0 for surface sites, 1 for their children, and so on.
- `child(id, j)`: for j in 0..fanout−1, the id of child j of site `id`.
- `frequency(id)`: an integer 0–4095, the site's call frequency.
- `law(id)`: `[a, b]`, integers 0–16. The site answers an input x in 0..16 with (a·x + b) mod 17.

Every site has exactly one parent, so ids must never repeat within a plot. Everything must be deterministic in (seed, plot): use a seeded generator, with no `Math.random`, no globals and no I/O. Functions must be pure. The forest may be enormous, so compute sites lazily from their ids.

**Ecology facts.**
- Each of 16 plots holds one lineage of flies that live 2000 ticks each.
- Every tick, the fly on each plot hears one call frequency, drawn uniformly from 0–4095, and may answer it.
- Surface sites can be visited from the start. A child site can only be studied by flies that can already work with its parent.
- Runs last 80,000 ticks.

**Declared scope.** Each site's response is an affine map mod 17. That is fixed. Everything else is your choice, drawn per seed and per plot, so that it is ecologically plausible and varied:
- the shape of the forest: number of roots, fan-out, depth, regular or ragged, bushy or sparse, possibly very deep;
- how frequencies are assigned: uniform, clustered, shared within lineages, correlated with depth, many sites on a few frequencies or the reverse;
- how laws are distributed: independent, inherited with mutation from the parent, repeated among siblings, skewed toward some values.

Different worlds should differ meaningfully. Use your own judgment; there is no target outcome.

**Checking.** You may write a small standalone check in `blind/` that imports only your module. Keep it, but do not commit it. Use it to verify determinism, purity, ranges and id uniqueness over seeds 9001–9010. Do not run any simulation.

Put a comment at the top of the file documenting the family. Reply with a short summary.
