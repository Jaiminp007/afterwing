You are a research designer on Afterwing (simulated-fly microverse, JS, Node 22). Write only inside `{DIR}/`. No tracked edits elsewhere and no commits. Never run seeds 960000–999999.

**Background.** Read these first:
- `planet/design-e2/` (`world.mjs`, `definitions.md`, `gate3.mjs`);
- the end of `docs/FLY_RSI_LOG.md`: the RSI-2 verdict, and the RSI-3 conclusion that "learning rule improves itself" cannot be separated from knowledge accumulation;
- `planet/design-c/report.md`: the planet hive, whose acceleration faded by 40000 ticks.

The strongest registered results so far have the same two limits:
1. **The world is bounded.** E2 has 1024 laws, all found by about t = 26000.
2. **The acceleration fades on longer runs.** It did so for the planet hive.

**Goal: milestone 6, no fade.** Build a world where a fixed population's discovery keeps accelerating over a run 4× longer than usual, with no plateau and no exhaustion. The acceleration must come from the flies' own accumulated knowledge feeding further discovery, as in E2's data flywheel. It must not come from the world getting easier on a schedule, from population growth, or from an externally rising supply.

**Hard requirements.**
- **The law space is open-ended or far larger than the run can exhaust.** New, harder or deeper laws must become reachable as knowledge grows. Report the fraction of reachable law space found at the end; it must stay far from 1.
- **Fixed population, and identical effort per tick in every arm.**
- **Horizons.** Short horizon T0 = 20000 and long horizon T1 = 80000. At most about 60 s per run at T1.
- **Comparators and controls:**
  - FEED: experiments arrive at a fixed blind rate, as in E2;
  - FROZEN;
  - WIPE: periodic loss of the built knowledge;
  - a NOINHERIT or SHUFFLE arm that is genuinely exercised, with per-world evidence of that.
  Each must fail to keep accelerating on its own and lose to FULL, paired.
- **Gate,** fixed in `{DIR}/definitions.md` **before** looking at FULL's curves. Use exact one-sided sign tests over seeds, with ties as non-wins, exact BigInt rational slope signs, an integer binomial tail, and p < .01. Split the T1 run into quarters Q1–Q4 and compute an OLS capability slope in each. Gated components:
  - **(a) No fade:** slope(Q4) > slope(Q3) > slope(Q2) on each seed, counted per seed as a win only if both inequalities hold. Also slope(Q4) > 1.2 · slope(Q2), by an exact rational comparison.
  - **(b) Not exhausted:** the fraction found at T1 is ≤ 0.5 on every seed (all seeds, not a sign test).
  - **(c) Paired:** FULL's (slope(Q4) − slope(Q2)) beats FEED's and each control's.
  - **(d) Driven by knowledge:** FULL's knowledge-acquisition slope also rises Q2 → Q4. FULL must beat FEED on that rise, paired.
  - **(e)** Each control fails (a) on its own.
- **Self-attack.** Attack your own design: how could (a) pass without knowledge-driven acceleration? Consider a schedule, an artifact of the slope windows, saturating noise, or a growth in difficulty that happens to be convex.

**Screen.** Run every arm once on exploration seeds `{SEEDS}`. Tune only on dev seeds 1–5, and disclose every choice. In `{DIR}/report.md`, report:
- the design in plain words;
- all numbers;
- the self-attack;
- weaknesses;
- your pass estimate.

A plain negative result is acceptable: if the acceleration always fades, say why. When done, reply with a short summary.
