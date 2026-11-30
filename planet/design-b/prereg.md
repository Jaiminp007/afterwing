# design-b: definitions fixed before any FULL curve was seen (2026-11-29)

Written before world.mjs existed. Not changed afterwards.

- **Capability C(t)**: the number of distinct *invented* artifact types (primitives excluded) with at least
  one instance physically present in the world at tick t.
- **Checkpoints**: t = T/6, 2T/6, ..., T (6 points); C(0) = 0.
- **Growth**: G1 = C(T/3) - C(0), G3 = C(T) - C(2T/3), last fifth L5 = C(T) - C(4T/5).
- **Acceleration** (per seed): G3 > G1.
- **Plateau** (per seed): L5 < 0.5 * (C(T) - C(0)) / 5, i.e. the last fifth grows less than half the run's
  average per-fifth growth. "No plateau" is its negation.
- **Criterion 1 (FULL)** passes if acceleration and no-plateau both hold on >= 14 of the screened seeds
  (scaled: >= 7/8 of seeds).
- **Criterion 3, per control X**: "X stops the compounding" iff, paired over seeds, FULL > X on
  final capability C(T) AND FULL > X on last-third growth G3, each by an exact one-sided Wilcoxon
  signed-rank test with p < .01. Secondary (reported, not the gate): the fraction of X's seeds that
  themselves satisfy acceleration + no-plateau ("strict stop" if that is < half).
- **Criterion 2 (built world)**: passes if (a) WIPE stops the compounding (above), and (b) in FULL, the
  median over seeds of the fraction of invention inputs that were built before the inventing fly was born
  is >= 0.5 (later generations combine what earlier ones built).
- Parameter tuning uses seeds 7201-7204 only; the screen is run on all of 7201-7216 and also reported on
  the untouched 7205-7216 alone.

Addendum (still before any run): in 2(b), "invention inputs" means *invented* inputs only; primitives
are excluded because they are not built by flies.
