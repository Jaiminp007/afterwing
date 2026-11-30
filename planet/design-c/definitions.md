# Design C: fixed definitions

Written before any run of `world.mjs`, including before any look at FULL's curve.

- **Capability C(t):** the mean comb level over all (hive, craft) slots. A comb level exists only because a fly
  found that recipe symbol by trial and error, or learned it from a comb and built it. The value is sampled every 25 ticks.
- **Smoothed value C̄(t):** the mean of the samples in (t − T/12, t]. By definition C̄(0) = 0, because the world starts with no combs.
- **Curve:** C̄ at the 6 checkpoints t = iT/6.
- **First-third growth:** G1 = C̄(T/3) − C̄(0).
- **Last-third growth:** G3 = C̄(T) − C̄(2T/3).
- **Last-fifth growth:** G5 = C̄(T) − C̄(4T/5).
- **Acceleration (per seed):** G3 > G1. **Arm-level:** an exact one-sided sign test of G3 − G1 > 0 across seeds gives p < .01.
- **Plateau (per seed):** G5 < 0.10 · C̄(T). A straight line gives G5 = 0.20 · C̄(T). **Not plateaued (arm-level):** an exact
  one-sided sign test of G5 ≥ 0.10 · C̄(T) gives p < .01.
- **A control stops the compounding** when both hold:
  - (a) paired across seeds, FULL's (G3 − G1) exceeds the control's (G3 − G1) at exact one-sided sign-test p < .01;
  - (b) the control fails acceleration *or* plateau at the arm level: its median G3 − G1 ≤ 0, or its median G5 < 0.10 · C̄(T).
- **Seeds:** all 16 exploration seeds, 7301–7316, for every arm.
