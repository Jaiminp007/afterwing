You are a research designer on Afterwing, a simulated-fly "microverse" in this repo (JS, Node 22). Write only inside `{DIR}/`. No tracked edits outside it, no commits.

**Project goal.** Show a world where flies keep getting better at getting better.
1. **Open-ended compounding.** A capability measure driven by the flies' own learning keeps rising over many generations without plateauing within the run, and its rate of improvement itself increases: growth in the last third of the run is greater than in the first third.
2. **A built world.** Flies change their environment in ways that persist, accumulate and get reused across generations. Later generations measurably depend on what earlier ones built.
3. **Necessity.** Each fair control must stop the compounding, at p < .01 on fresh seeds:
   - NOLEARN: the flies' learning is disabled;
   - NOINHERIT: nothing passes from parent to child;
   - SHUFFLE: inheritance whose information is destroyed, but the same amount is passed on (e.g. permuted);
   - WIPE: the built world is periodically destroyed.

**Read first.**
- `planet/planet3.mjs` and `planet/planet.mjs`: earlier quick attempts.
- The end of `docs/FLY_RSI_LOG.md`: the ladder's honest history.

**Lessons from the first attempts.**
1. Exponential skill growth gave runaway growth with a finite-time blowup.
2. Tools that scaled with the *sum of levels* gave k² blowups.
3. A cell that could build on itself made the dependency trivial, so WIPE rebuilt instantly.
4. A small planet filled up early, so area saturated.
5. When skill was not specialised, SHUFFLE didn't hurt.
6. The capability curve's shape (convex or concave) is set by the returns to scale you build in. Make the increasing returns come from a *mechanism you can defend*: population growing with the built world, combinatorial invention, cumulative culture. Don't just pick an exponent.

**Your direction:** {DIRECTION}

**Requirements.**
- One self-contained simulator `{DIR}/world.mjs`, deterministic from its seed, at most about 30 s per run.
- A screen on your exploration seeds only, `{SEEDS}`: FULL plus the four controls on at least 8 seeds. Report, per arm:
  - the capability curve (6 checkpoints);
  - first-third vs last-third growth;
  - last-fifth growth;
  - final capability.
- Report the honest verdict on all three criteria, with your exact definitions of the capability measure, "plateau" and "acceleration". Fix those definitions **before** looking at FULL's curve, and say so.
- Write `{DIR}/report.md`: the design in plain words, every number, the seeds used, the weaknesses, and your estimate that a registered fresh final would pass.

Be ambitious and original. Plain negative results are welcome.
