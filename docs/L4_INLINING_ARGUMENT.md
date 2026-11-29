# Why "beat the strongest same-information flat learner" cannot be won (L4 inlining argument)

Status: argument by the orchestrator, 2026-11-29, written after L4-K. It is not yet reviewed by Fable. It is offered so the gate can be judged on its logic rather than on a 17th design.

## Setup

The gate is d₄ = 2·META3 − 3·L2 + FIXED > 0, *and* META3 beats the strongest Class F learner at p < .01. Class F, from Fable's ruling (`scratch/judge-fable-l4g/ruling.md`), contains:
- any within-life algorithm, world model included;
- the same observation stream, the same inherited-float budget B and the same per-bite compute budget C;
- **excluded:** "any component that rewrites another adaptive component's update from that component's realized performance."

## Claim

For any META3 that satisfies the budgets B and C, there is a member F* of Class F whose predictions and inherited state equal META3's on every observation history. So META3 − (strongest Class F) ≤ META3 − F* = 0 on every seed. The p < .01 requirement can then never be met.

## Argument

1. **META3 is a program over the observations.** It is a deterministic map from (inherited state, the sequence of odor bits and tastes, its private RNG) to its predictions and the state it passes on. Its internal L1, L2 and L3 states are functions of those inputs. In particular, "L2's realized performance", the signal L3 learns from, is a function of the observations and of L2's state. L2's state is itself a function of the observations.
2. **Inline it.** Define F* as the same arithmetic written as one monolithic update on a single state vector, the concatenation of META3's three states. F* uses the same observations, the same inherited floats (≤ B) and the same operation count (≤ C). F* has no components, so the exclusion clause, which is about one component rewriting another, has nothing to apply to. F* ∈ Class F.
3. **Equality.** By induction over bites from the same initial state, F* and META3 produce identical predictions and identical inherited state, so identical populations on every seed.
4. **Hence** strongest-F ≥ F* = META3 pointwise, and the gate's "META3 beats the strongest Class F" fails for every design.

L4-K made this concrete. Astra+Sol derived that the L2-performance gradient equals the raw-data likelihood gradient, built the flat twin, and observed **identical population trajectories on all 16 held-out worlds** (`scratch/design-astra-l4k/report.md`).

## What could block the argument (and why each moves the bar)

- **Read the exclusion functionally:** exclude any learner that *computes the same function as* a component-rewriting system. Then the "strongest flat learner" is defined to exclude META3's function by fiat. Beating it is a claim about a hand-picked comparator class, not about the hierarchy.
- **Budget asymmetry:** give flat learners less compute or inherited state than META3. The twin then needs no more than META3 uses, so this is precisely "the hierarchy wins because the comparator is starved". Astra flagged this in L4-E.
- **Restrict flat learners to a named library:** this is the L4-H blind protocol. It is legitimate, but then "strongest" means "strongest in the library", which is a weaker claim the user did not ask for.

## What remains open

The argument does **not** say hierarchies are useless. It says they cannot be *strictly better than the best flat program of the same information and budget*, because they are such a program. A meaningful L4 claim would have to be stated about something other than that comparison. Two examples:
- The hierarchy *finds* a good learner with less design effort or less tuning.
- The hierarchy works across a broader, unseen family where any single fixed library member does worse.

Either would be a new gate, and only the user can authorize one. The 1.5× bar and the controls (SHAM, EVO-R, factorial) are unaffected by this argument.
