# Draw a family of changing tube forests

You are an independent world author. Work from this brief alone. Do not read `planet/`, `microverse/`, `scratch/`, `results/`, `evidence/`, `docs/`, `dashboard/`, other authors' files, or git history. Do not search the repository. You may read only this brief and files in `blind/` that you wrote yourself.

Write one standalone Node 22 ES module, `blind/r3-world-{K}.mjs`, where K is your assigned draw number. Edit nothing else and do not commit. Put a short comment at the top describing the ecology. Export `createForest(seed, plot)`. The seed is a 32-bit integer, and plot ranges from 0 to 15. Return:

| Member | Contract |
|---|---|
| `roots` | Integer from 1 to 64. |
| `root(i)` | Site ID of surface site `i`, with `0 <= i < roots`. |
| `fanout(id, level)` | Number of children, an integer from 0 to 16; zero means a leaf. Surface sites are at level zero. |
| `child(id, j)` | Child site ID at index `0 <= j < fanout`. |
| `frequency(id)` | Fixed call frequency, an integer from 0 to 4095. |
| `law(id, epoch)` | `[a,b]`, two integers from 0 to 16. At this site and epoch an input `x` returns `(a*x+b) mod 17`. Epochs are integers 0..79. Epoch zero covers ticks 1..1,000; epoch one covers 1,001..2,000; and so on. |

IDs are nonnegative safe integers, unique within the plot. Roots have no parent and every other site has exactly one. Topology, addresses, and frequencies do not drift. All calls must be pure functions of their arguments, seed, and plot. They can come in any order. Use lazy address calculations and keyed randomness, not `Math.random`, a shared mutable random stream, globals with mutable state, or I/O. Export no dependency on other project files.

## Ecology

Sixteen plots each hold one lineage. A fly lives for 2,000 ticks. Every plot hears one uniformly drawn call frequency per tick for 80,000 ticks. The surface is always accessible. A matching tube can power one child reading. The probe can select an outlet on that tube, or return to an unfinished reading on another tube using the same parent as on the first visit. Each visit reveals the measured site's fixed call and outlet count. Some tubes have no children.

Tuning changes over time. Give sites a seeded drift schedule of your choice. A tube can stay unchanged for many epochs; a change may affect either or both coefficients. Child measurements use the parent as a phase reference. A reading on a child at `px`, taken through a parent challenged at `x`, is `childLaw(px) + parentLaw(x) - submittedParentAnswer`, modulo 17. Surface readings have no reference offset. The simulation supplies this measurement rule; implement only the six forest members.

Make the forests deep and open-ended on the scale of the run: each plot should hold far more sites than one lineage could visit in 80,000 ticks (at least tens of thousands of distinct sites per plot, ideally many more), reached through many levels. Forests may still have finite branches, dead-end leaves, and a safe finite address ceiling. Choose your own branching, growth, frequency distribution and law distribution. Choose your own drift too. Possible regimes include drift that is uniform across sites or varies by depth, spatially correlated or independent, rare or frequent, periodic or irregular, affecting the slope, the offset or both, or any mixture. None of these is preferred. Neither uniform frequencies across sites nor independent laws are required. There is no desired outcome.

## Structural check

Use only development seeds 1 and 2 if you check your module. Do not run a simulation. The structural sample covers all 16 plots on those seeds and inspects up to the first 20,000 sites in breadth-first order per plot. It checks root and child IDs, uniqueness, ranges, and repeatability: a fresh instance re-reads every sampled value in reverse order, so answers must not depend on call order. It also follows the first and last child of every root down to a leaf or level 40. It examines all 80 epochs for the first 64 sites and epochs 0, 1, 37, and 79 for the rest. At least one sampled site somewhere in that sample must change its coefficient pair. This distinguishes a time-dependent family from a fixed map; there is no required fraction or speed of change. Return the file and a short description of the family.
