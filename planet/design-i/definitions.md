# Design I: the forked sounding tubes

Fixed before the first FULL run, including development. T0 is tick 20,000 of the same T1 = 80,000 run, not a new draw. One paired screen, seeds 8311 through 8326, all arms once. Only seeds 1 through 5 may inform tuning; disclose all attempts. No final-bank runs.

## World and budget

Sixteen flies occupy sixteen separate plots. Death replaces one fly with one newborn in the same plot. Every fly gets one weather cue, one choice of tube, one answer, one score and at most one labeled observation per tick. A ticket consists of a frequency, challenge input, fallback guess and target-sampling randomness. Tickets have a stationary distribution and are common across paired arms. No agent can inspect unobserved laws, use a world seed or see the tick number to pick an action.

Each plot has eight public root specimens and a fixed complete four-way forest, through depth 12 (roots at 0). Each tube has a fixed public frequency and an unknown affine response `a*x+b mod 17`. There are 4,096 weather frequencies and 17 challenge inputs. A fly can always try a surface sampler with a fresh unpredictable seal, at blind odds 1/17. Its payload is one labeled point on a uniformly chosen root. Alternatively the fly can name a charted tube tuned to today's frequency and predict its response. Its payload is one point on a uniformly chosen child (no payload at a leaf). The surface seal does not encode a reusable law. Each individual encounter offers both choices when physically possible; new records do not create more wind, attempts, or specimens.

A fly keeps the first point for each target. Two distinct inputs determine the entire law. The fitted law, not a success counter, selects a valid response on future challenges. Instrument selection uses a fitted law if there is a matching frequency, uniformly among matches; otherwise the fly uses the surface sampler. Learning and the reconstruction rule never change. A descendant's observation is inaccessible until a fly can name a matching parent and open its tube. Learning a law does not reveal a child's law.

Initial parameters: 16 flies, 8 roots per plot, 4 branches, depth 12, 4,096 frequencies, field of 17, life 2,000 ticks (staggered offsets), WIPE interval 5,000, samples every 100 ticks. Dev-only parameter changes, if any, must be identified in the report. No changes to measurements or gates after seeing data.

- FULL receives the payload from its own successful attempt and passes the whole notebook on death.
- FEED makes and scores the same kind of attempt. Its single payload grant instead comes from an independent Bernoulli(1/17) tape on the **same chosen source**, independent of its answer. This replaces, not supplements, the solve grant. It can target known tubes, including after inheritance. No arm receives a second query.
- FROZEN scores attempts but does not retain observations.
- WIPE works like FULL but loses all full and partial records before ticks 5,001, 10,001, and so on. The endpoint sample precedes any next wipe.
- NOINHERIT learns during life but gives the newborn no full or partial records. For every world report nonempty handoffs, completed laws erased, pending points erased and scored uses of fitted laws. Require positive completed-law erasures and scored uses in **every** NOINHERIT world as an integrity check. Count FULL uses of laws learned before the current fly's birth separately.

## Measures and decisions

C(t) is cumulative successful answers, one point per solve at any depth. K(t) is the number of distinct fitted laws currently available across the living plots. A separate evaluator checks every fit against both coefficients of the fixed true law. An incorrect fit invalidates the run. Count unique ever-found laws separately from re-learning after loss. Full inheritance without erasure makes these counts identical for FULL.

For FULL at T1 the primary exhaustion denominator is the number of distinct laws whose specimens are currently accessible: all roots plus all children of every fitted nonleaf. This includes already found laws. A unique parent makes this denominator exact without enumerating the forest. Require the fraction found <= 1/2 in **every seed** by integer comparison. Also report the fraction of the entire finite forest, maximum depth, and occupied frequency fraction. Empty branches in the global forest cannot by themselves make the primary gate pass.

Use ordinary least squares with intercept on the integer samples strictly after the left boundary and up to and including the right boundary. Q1 through Q4 are consecutive 20,000-tick quarters of T1. Let `s1..s4` be the slopes of C, `k1..k4` the slopes of K, `D=s4-s2` and `A=k4-k2`. Retain the signed integer numerator and positive denominator of each slope. All inequalities, differences, ratios and ties used in tests use BigInt arithmetic. All tests are one-sided sign tests with the full seed count, a tie as a non-win, and integer tail `sum(i=w..n) choose(n,i) / 2^n`. Pass only if `100*tailNumerator < 2^n`. No pooling ticks or flies as replicates.

1. (a) FULL passes **both** sign tests: `s4>s3 && s3>s2` jointly on a seed; separately `5*s4>6*s2`. Also report how many seeds meet all three inequalities together.
2. (b) FULL meets the primary exhaustion bound on every seed.
3. (c) For each of FEED, FROZEN, WIPE and NOINHERIT, paired `D_FULL>D_arm` passes.
4. (d) `A_FULL>0` and paired `A_FULL>A_FEED` both pass.
5. (e) None of FEED, FROZEN, WIPE or NOINHERIT passes its own (a). Failure to pass is not proof of zero acceleration.

PASS requires all five components and passing integrity checks. Report per-seed T0 and T1 endpoints, quarter slopes, exact gates, attempts, runtime and inheritance evidence. Report ungated cumulative-solve increments in consecutive 10,000-tick blocks to expose a window effect or late flattening. This screen cannot establish accelerating discovery past T1 or an improving learning algorithm.
