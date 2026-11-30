# Design D definitions (written before any simulation was run)

Fixed before any run of `world.mjs`, FULL or otherwise. Structure copied from `planet/design-c/gate2.mjs`.

- **Capability:** C(t) = mean comb level (techniques discovered) over the M crafts, sampled every 25 ticks, t in (0, T], T = 20000.
- **Slopes:** OLS slope of C(t) on t over the raw samples:
  - slope1 on t in (0, T/3]; slope3 on (2T/3, T]; slope5 on (4T/5, T].
  - overall = C(T) / T.
- **Per seed:**
  - accelerates iff slope3 > slope1 (an exact straight line ties and fails);
  - not plateaued iff slope5 >= 0.5 * overall.
- **Arm passes C1** when an exact one-sided sign test of (slope3 - slope1) > 0 across seeds gives p < .01 **and** an exact one-sided sign test of (slope5 - 0.5*overall) > 0 gives p < .01. Zero differences are dropped; with none left, p = 1.
- **A control X stops the compounding** when both hold:
  - (a) paired across seeds, FULL's (slope3 - slope1) exceeds X's, exact one-sided sign test p < .01;
  - (b) X itself does not pass C1.
- **Verdict:** C1 = FULL passes C1. C3 = all four controls (FROZEN, NOINHERIT, SHUFFLE, WIPE) stop. C2 (built world) = WIPE stops.
- **Seeds:** exploration screen on 7601–7616, every arm, every seed. Parameter tuning uses dev seeds 1–8 only; 7601–7616 are run once, after the code is frozen for the screen.
