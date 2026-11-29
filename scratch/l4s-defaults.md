# L4-S defaults, frozen before any L4-S run (2026-11-29)

**Gate.** L4-S, the self-tuning claim, is a **new gate**. It is not the original L4, which Fable ruled unachievable as specified. The user delegated the choice ("do whatever u want"). Claim: with zero hand-tuning, META3 tunes a generic L2 itself, and (META3 − FIXED) ≥ 1.5 × (L2 − FIXED). It must also beat SHAM, EVO-R and the zero-tuning flat mixtures at p < .01, with one fresh final.

**Defaults.** Fixed here, before any run, as textbook-style values. Nothing was tuned on any L4-S seed.
- FIXED: random-walk Kalman, q = 1e-3, R = 1.
- L2: adaptive-q Kalman, rho = .01, q0 = 1e-3, R = 1.
- META3P: paired shadows, n 16, tau 50, c .5, eta .1, bounds ±6.
- Shams: no-write and random-sign, both matched.
- EVOR: standing ±3, pm .1, sm .25.
- Flat zero-tuning mixtures: SHAREKF and SHAREADQ at rate 1, share .03, R 1.

**Feasibility screen.** Exposed tuning seeds only: 939001–004, 940001–004, 941001–004, 942001–004, four from each blind family. It is a go/no-go check. Defaults may not be changed after it.
