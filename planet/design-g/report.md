# A route learned in one lifetime can teach the next instruction

**Exploration screen: PASS on 7901-7916.** FULL went from **3.618 to 5.383 new, exactly correct laws per 100 binary labels**. It improved in all 16 worlds, by 250-346 more certified laws in the late window than in the equally funded early window. DATA-MATCHED went from 3.611 to 3.620. These are pooled rates; the tests below use paired worlds, not pooled flies.

There is also a direct fewer-labels comparison. Late in the run, FULL recovered **5,210 of 8,192 previously unseen survey laws with 12 labels each**. The frozen learner recovered **1,002 of the same 8,192 with 14 labels each**. FULL reached 5,479 with 14. These are prefix predictions from the saved experiment, not separate runs. The primary result charges FULL for *all* 31 labels per lesson-survey pair, including unsuccessful surveys.

## What the flies invented

A colored gate sends a fly from one perch to another. The wiring changes with the world. The first generation has no map. On a one-gate lesson, a fly tries possible destinations against five binary readings. It can write the surviving `(start, color) -> end` instruction in the nest. On a two-gate lesson, a fly that already knows the first crossing can locate the *source* of the second one and try destinations there. The same argument works for longer chains. The offspring inherit executable instructions, not pre-certified answers.

For a survey, the starting perch comes from a previous FULL lesson law. The word of gate colors has never appeared as a survey or a lesson. An executable route changes which endpoint hypothesis the fly tries first. Twelve other bits of the survey law are private to this site: a perfect route does not tell the fly any of them. Each of the 3,072 site functions per world is different. Population, task difficulty distribution, and labels per generation stay fixed. Certification compares the submitted function to the hidden function on a determining basis; no success bit goes back into search.

**Why a fixed prior is at a disadvantage.** The color names have no stable meaning across worlds. For example, consider a survey with a color used once and absent from its lesson. Before learning anything about that color in this world, even revealing the other seven wirings leaves the destination uniform over 32 perches. Two independent parity readings leave eight candidates. A map of *this* world can separate them. This is not an impossibility result for every fixed program that reads the archive. A fixed interpreter could reconstruct FULL's table from the same history. In this experiment that reconstruction is what it means to adapt the procedure.

## The control that changes the interpretation

ROOT-ONLY can learn any crossing from a singleton lesson; it cannot use what it already knows to learn a crossing from a compound lesson. It improved on **16/16** seeds. A test against only a frozen or destroyed library would therefore mistake accumulation of unrelated facts for help in learning the next instruction.

FULL beat ROOT-ONLY's late efficiency on **16/16** seeds (exact p = 1/65,536). ROOT-ONLY certified 1,925 late surveys versus FULL's 5,479 at the same 14-label survey budget. In each world, FULL first installed 87-113 instructions from compound lessons before that address had appeared in a singleton lesson. It subsequently executed instructions of that origin 1,118-1,638 times in survey prefixes per world. FULL ended with 247-253 of 256 slots filled correctly; ROOT-ONLY had 188-209. Removing the compound update costs learning opportunities. This result does not show faster search *per eligible trial*: the inherited prefix makes an otherwise ineligible trial possible.

## Gate and exposure

Each arm saw 47,616 binary labels per world. Early and late windows had 15,872 each. Each contained 512 fully measured lessons and 512 sparse surveys. There were 16 worlds, 6 arms, 96 runs. Model execution plus offline scoring took 0.0067-0.0235 seconds per arm and world under Node 22.19.0; these times exclude shared world generation, tape hashing, and I/O. The ledger includes the measured times.

| Arm | Early /100 | Late /100 | Whole /100 | Correct whole | Own improvement wins (ties) | Exact upper-tail p |
|---|---:|---:|---:|---:|---:|---:|
| FULL | 3.618 | 5.383 | 4.342 | 33,080 | 16 (0) | 1/65536 |
| DATA-MATCHED | 3.611 | 3.620 | 3.620 | 27,576 | 9 (1) | 26333/65536 |
| BEST-FIXED | 3.609 | 3.613 | 3.618 | 27,565 | 8 (1) | 39203/65536 |
| SHUFFLE-PROC | 3.611 | 3.630 | 3.624 | 27,612 | 10 (0) | 14893/65536 |
| WIPE-PROC | 3.611 | 3.620 | 3.620 | 27,576 | 9 (1) | 26333/65536 |
| ROOT-ONLY | 3.612 | 3.984 | 3.765 | 28,684 | 16 (0) | 1/65536 |

Whole-run denominator: 761,856 labels per arm across the screen. Each paired FULL superiority test, for improvement and for whole-run efficiency against each of the other five arms, was **16 wins, 0 ties, p = 1/65,536**. The preregistered ROOT-ONLY late comparison had the same sign count. All four inheritance/fixed controls were weaker than FULL and did not pass the within-arm gate. That does not establish a zero effect in any control.

- DATA-MATCHED read the identical ordered examples and past FULL submissions, including 1,536 lesson laws per seed. It suppressed 352-415 writes per seed and still fitted a new law on every site. Replay never included the answer to the current survey. The archive lookup had 188-250 exact route hits per world, all on lessons. A flat prior ignores the start when it cannot find a route; making the archive available does **not** give this comparator a cross-site inference algorithm.
- BEST-FIXED used a vote by five trained maps. Its vote changed the final choice relative to the flat ranking on 859-938 of 1,536 ambiguous surveys per world. The selected policy was exercised, not merely named.
- SHUFFLE-PROC preserved the exact multiset of table values, including empty slots, on all 47 handoffs per world. It moved 6,778-7,968 occupied addresses, executed 2,881-4,262 changed instructions on survey prefixes, and completed 272-511 survey routes per world. Content destruction did not disable execution.
- WIPE-PROC erased 320-390 entries across 11 nonempty wipes per world and made 315-390 installations after the first wipe. Its intervention was physical and repeated, but **it never completed a survey route**. Its survey prefix and primary counts matched DATA-MATCHED in every generation of every world. This is not an independent behavioral replication of the shuffle effect.

## Exposure and tuning

The design, budgets, windows, exact threshold, selection grid, mechanism test, and wipe period were written in `definitions.md` before running a world or inspecting a FULL curve. Its SHA-256 was `78ef98dd3d39372ee9abf4802cbd7d4c25611e5741465443cfde542b4bbb65b7`. Only dev 1 was used for fixtures. The only fitted choice was BEST-FIXED. Five dev worlds, 1-5, provided the published labels for training five candidate maps, with one map fitted per world. All eight candidate rankings were scored on those same five worlds. Counts below include every lesson and every survey (15,360 possible).

| Fixed candidate | Dev 1 | Dev 2 | Dev 3 | Dev 4 | Dev 5 | Total correct |
|---|---:|---:|---:|---:|---:|---:|
| Flat | 1709 | 1736 | 1717 | 1721 | 1722 | 8605 |
| Start perch first | 1727 | 1736 | 1707 | 1724 | 1710 | 8604 |
| Dev-1 map | 2827 | 1724 | 1710 | 1725 | 1718 | 9704 |
| Dev-2 map | 1719 | 2986 | 1730 | 1742 | 1729 | 9906 |
| Dev-3 map | 1714 | 1727 | 2788 | 1719 | 1712 | 9660 |
| Dev-4 map | 1715 | 1732 | 1729 | 2953 | 1697 | 9826 |
| Dev-5 map | 1715 | 1725 | 1733 | 1725 | 2765 | 9663 |
| Five-map vote (selected) | 2484 | 2584 | 2427 | 2548 | 2381 | 12424 |

The vote's in-sample advantage was not an estimate of its performance in a new world. No FULL parameter changed on dev or after the screen. No discarded screen seeds or arms, no running a second bank, no forbidden seed executions.

## How the result could mislead

The architecture already knows that worlds are finite permutations, how to compose instructions, how to propose a destination, and how to check it. The flies recover parameters in this language. They do not invent the language, modify their outer update algorithm, or choose the syllabus. Label arrivals never accelerate. Half the sites are fully measured lessons, so they give every method the same credit. The gain comes only from the sparse new surveys. The primary metric is a success fraction at fixed label budgets, not an adaptive stopping time. The prefix diagnostic helps tell those interpretations apart.

Making every survey word new rules out caching a complete route, but not learning a better static archive interpreter than the frozen grid. This is a designed reconstruction problem. A general batch solver for the world's constraints could match or beat the flies by inferring equivalent within-world state, and unrestricted computation is not being compared. Scrambling can poison later writes as well as erase good ones. The fixed four-generation wipe and the published windows test a specific memory lifetime. A longer period could yield very different control behavior. The near-full terminal table sets a hard ceiling on improvement.

**Pass estimate: 90% for one fresh, independent 48-world bank with this exact generator and gate.** This is a judgment, not a confidence bound. The smallest observed FULL within-world gain was 250 laws at the same budget, and every paired sign was positive. The least predictable requirement is that *none* of four controls pass their own one-sided test. This bank does not estimate the false-positive rate of that conjunction, and it does not establish transfer to another generator.

## Reproduction

`node planet/design-g/fixtures.mjs` checks dev 1. `node planet/design-g/gate3.mjs dev` fits the fixed policy; `node planet/design-g/gate3.mjs screen` runs the specified screen. Both writers refuse to overwrite their saved evidence. `dev.json` saves the fitted tables. `screen-7901-7916.json` saves all generation counts and source, label-tape, and FULL-publication hashes. `node planet/design-g/tables.mjs` checks the verdict and regenerates the ledger below from those saved counts without running a simulation.

<!-- saved ledger -->

## Paired seed ledger

Each cell is early, late, then whole-run certified laws. The denominators for each seed and arm are 15,872, 15,872 and 47,616 binary labels, respectively.

| Seed | FULL | DATA-MATCHED | BEST-FIXED | SHUFFLE-PROC | WIPE-PROC | ROOT-ONLY |
|---:|---:|---:|---:|---:|---:|---:|
| 7901 | 572, 837, 2034 | 571, 581, 1727 | 562, 573, 1707 | 571, 577, 1720 | 571, 581, 1727 | 571, 640, 1800 |
| 7902 | 575, 833, 2035 | 575, 574, 1718 | 583, 575, 1726 | 575, 574, 1719 | 575, 574, 1718 | 575, 607, 1756 |
| 7903 | 569, 871, 2075 | 569, 573, 1722 | 571, 571, 1719 | 569, 573, 1722 | 569, 573, 1722 | 569, 633, 1793 |
| 7904 | 583, 833, 2046 | 578, 587, 1741 | 585, 571, 1726 | 578, 582, 1736 | 578, 587, 1741 | 579, 647, 1811 |
| 7905 | 577, 861, 2052 | 576, 584, 1717 | 575, 576, 1729 | 576, 589, 1725 | 576, 584, 1717 | 577, 623, 1766 |
| 7906 | 567, 838, 2044 | 565, 561, 1696 | 571, 573, 1724 | 565, 564, 1702 | 565, 561, 1696 | 565, 599, 1748 |
| 7907 | 580, 852, 2054 | 579, 560, 1721 | 579, 572, 1724 | 579, 562, 1726 | 579, 560, 1721 | 579, 615, 1782 |
| 7908 | 581, 834, 2055 | 581, 565, 1733 | 580, 568, 1728 | 581, 563, 1731 | 581, 565, 1733 | 581, 622, 1796 |
| 7909 | 553, 899, 2091 | 552, 579, 1698 | 556, 580, 1712 | 552, 587, 1708 | 552, 579, 1698 | 553, 646, 1785 |
| 7910 | 571, 892, 2143 | 569, 577, 1721 | 568, 578, 1715 | 569, 579, 1725 | 569, 577, 1721 | 569, 638, 1798 |
| 7911 | 579, 846, 2054 | 578, 576, 1726 | 572, 561, 1720 | 578, 575, 1725 | 578, 576, 1726 | 578, 637, 1797 |
| 7912 | 573, 874, 2127 | 573, 573, 1742 | 567, 577, 1732 | 573, 577, 1745 | 573, 573, 1742 | 573, 658, 1841 |
| 7913 | 574, 826, 2016 | 574, 578, 1722 | 584, 570, 1724 | 574, 584, 1731 | 574, 578, 1722 | 574, 620, 1771 |
| 7914 | 576, 853, 2079 | 574, 576, 1733 | 583, 578, 1733 | 574, 578, 1736 | 574, 576, 1733 | 574, 639, 1808 |
| 7915 | 587, 851, 2076 | 587, 567, 1723 | 561, 580, 1727 | 587, 570, 1725 | 587, 567, 1723 | 587, 637, 1804 |
| 7916 | 570, 871, 2099 | 570, 583, 1736 | 569, 572, 1719 | 570, 585, 1736 | 570, 583, 1736 | 570, 656, 1828 |

## Complete numerical record

All six arms share the same 992 labels per generation and certify all 32 lessons. In the generation ledger a cell is `p0:p1:p2:occupied`, with survey successes after 0, 1 and 2 endpoint readings, followed by the number of installed instructions after handoff writes. Total certified laws are exactly `32 + p2`. Generation order is 1-48. BEST-FIXED occupancy excludes the five immutable maps. `completed` counts routes completed by the mutable table, not fixed-policy votes.

<details>
<summary>World 7901: generations, timing and all intervention counters</summary>

Tape SHA-256: `69202b0ebfd9be3ead903f280241386dffab8f3707665beb09f924df93a13e49`. Ordered FULL-publication SHA-256: `a69801be9a9ae38e3f6d759e8c14a49cd7b79c644535fb6f4740985fd4570c7f`. Both match in every arm.

**FULL** (0.023485800000000005 s)

```text
1:2:4:5 1:2:3:15 3:4:5:23 1:2:3:28 0:0:1:34 2:2:6:42 1:2:3:48 1:1:1:57
0:1:2:65 2:4:6:71 3:3:5:79 3:3:5:90 3:5:6:102 2:3:6:107 0:1:3:114 0:0:1:116
1:2:3:124 1:1:2:130 2:4:4:137 0:0:2:142 2:3:8:153 2:5:5:158 4:4:8:164 3:4:5:172
5:6:8:178 7:8:11:184 10:10:10:188 5:6:8:194 6:7:10:199 10:12:13:205 8:8:9:212 5:5:7:216
15:15:17:217 8:8:12:220 11:11:11:222 9:12:13:226 17:18:20:227 17:17:18:231 15:16:16:233 21:21:23:236
22:22:23:240 22:23:23:242 24:24:24:243 27:27:27:244 26:26:26:246 20:20:20:247 26:27:27:247 24:24:25:247
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1491, `routeHits` 201, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 94, `compoundUses` 1118, `installed` 247, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 357, `candidatesTried` 29120.

**DATA-MATCHED** (0.011210000000000008 s)

```text
1:2:4:0 1:2:3:0 3:4:5:0 1:2:3:0 0:0:1:0 2:2:6:0 1:2:3:0 1:1:1:0
0:1:2:0 2:4:6:0 3:3:5:0 2:2:4:0 3:5:6:0 2:3:6:0 0:1:3:0 0:0:1:0
1:2:3:0 1:1:2:0 1:3:4:0 0:0:2:0 1:2:7:0 1:4:4:0 2:2:6:0 1:2:3:0
1:2:4:0 1:2:5:0 2:2:3:0 0:1:3:0 0:2:6:0 3:5:7:0 0:0:1:0 0:1:3:0
2:2:5:0 0:0:4:0 0:1:2:0 0:4:6:0 2:3:6:0 3:3:5:0 1:2:2:0 0:0:4:0
1:1:2:0 0:2:4:0 0:1:5:0 3:3:6:0 2:4:6:0 0:2:2:0 1:2:3:0 1:2:7:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1491, `routeHits` 201, `blocked` 372, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 11904.

**BEST-FIXED** (0.020008299999999993 s)

```text
1:2:4:0 1:1:2:0 1:1:3:0 0:1:2:0 0:0:2:0 1:3:5:0 0:0:2:0 1:1:2:0
1:1:3:0 0:3:5:0 1:3:5:0 1:1:1:0 2:3:4:0 0:2:6:0 1:2:3:0 0:0:1:0
0:0:1:0 1:1:2:0 1:2:4:0 3:4:4:0 1:3:8:0 3:3:3:0 2:4:5:0 1:1:7:0
0:1:3:0 0:0:2:0 1:2:2:0 1:1:2:0 2:3:5:0 2:2:6:0 0:0:2:0 1:3:4:0
2:2:4:0 1:1:3:0 0:4:6:0 1:3:4:0 2:4:5:0 1:2:5:0 1:2:4:0 0:1:2:0
0:0:2:0 2:5:7:0 0:0:4:0 0:3:4:0 0:1:3:0 0:0:1:0 0:1:3:0 1:2:4:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1491, `routeHits` 201, `blocked` 372, `ambiguous` 1536, `fixedChanged` 874, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 11904.

**SHUFFLE-PROC** (0.015821300000000007 s)

```text
1:2:4:5 1:2:3:15 3:4:5:23 1:2:3:29 0:0:1:36 2:2:6:42 1:2:3:48 1:1:1:61
0:1:2:69 2:4:6:76 3:3:5:83 2:2:4:91 3:5:6:101 2:3:6:110 0:1:3:119 0:0:1:121
1:2:3:128 1:1:2:136 1:3:4:143 0:0:2:153 1:2:7:164 1:4:4:175 2:2:6:181 1:2:3:186
1:2:4:189 0:1:5:192 0:2:3:199 1:2:3:202 0:1:5:208 3:5:6:211 0:0:0:215 0:1:3:220
0:2:5:221 0:0:4:224 1:2:2:229 0:4:6:230 1:3:5:233 3:3:5:235 2:3:3:236 0:0:3:239
0:0:1:239 1:3:4:241 1:2:5:242 1:2:5:242 0:4:6:243 0:1:1:245 2:2:4:246 1:2:6:247
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1491, `routeHits` 201, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 45, `compoundUses` 0, `installed` 896, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 47, `moved` 7444, `changedReads` 3569, `completed` 369, `candidatesTried` 29344.

**WIPE-PROC** (0.008221599999999996 s)

```text
1:2:4:5 1:2:3:15 3:4:5:23 1:2:3:28 0:0:1:7 2:2:6:14 1:2:3:22 1:1:1:31
0:1:2:7 2:4:6:14 3:3:5:22 2:2:4:31 3:5:6:10 2:3:6:20 0:1:3:25 0:0:1:30
1:2:3:5 1:1:2:12 1:3:4:19 0:0:2:27 1:2:7:10 1:4:4:17 2:2:6:25 1:2:3:30
1:2:4:10 1:2:5:14 2:2:3:20 0:1:3:28 0:2:6:7 3:5:7:15 0:0:1:28 0:1:3:36
2:2:5:9 0:0:4:16 0:1:2:27 0:4:6:37 2:3:6:3 3:3:5:14 1:2:2:23 0:0:4:35
1:1:2:7 0:2:4:11 0:1:5:16 3:3:6:26 2:4:6:6 0:2:2:11 1:2:3:20 1:2:7:25
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1491, `routeHits` 201, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 5, `compoundUses` 1, `installed` 364, `afterWipe` 336, `wipes` 11, `erased` 339, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12288.

**ROOT-ONLY** (0.008099400000000003 s)

```text
1:2:4:5 1:2:3:15 3:4:5:23 1:2:3:28 0:0:1:34 2:2:6:40 1:2:3:46 1:1:1:54
0:1:2:59 2:4:6:64 3:3:5:71 2:2:4:80 3:5:6:88 2:3:6:93 0:1:3:97 0:0:1:99
1:2:3:104 1:1:2:108 1:3:4:115 0:0:2:118 2:3:8:125 1:4:4:128 3:3:7:132 1:2:3:134
3:4:6:141 3:4:7:142 5:5:6:144 3:4:6:148 0:2:6:152 3:5:7:156 2:2:3:161 0:1:3:165
3:3:6:167 0:0:4:168 1:2:3:173 2:5:7:179 8:9:12:180 5:5:7:186 7:8:8:188 8:8:10:193
5:5:6:196 6:8:9:196 5:6:10:198 8:8:10:204 7:8:10:205 8:10:10:205 5:6:6:205 6:7:10:206
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1491, `routeHits` 201, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 206, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 83, `candidatesTried` 11904.

</details>

<details>
<summary>World 7902: generations, timing and all intervention counters</summary>

Tape SHA-256: `150d04571c5ccd7909aa881d16cb9971bbca349e3c6f4aa80b4f4492452d9f2d`. Ordered FULL-publication SHA-256: `bafa468013f09758e66b7986a7c5a4377d299816203c219ff702a74e9dfca5df`. Both match in every arm.

**FULL** (0.01841390000000001 s)

```text
2:3:4:7 0:1:3:12 1:1:2:21 0:1:2:33 2:4:4:40 3:5:6:50 2:2:5:59 1:1:4:65
2:3:4:73 2:3:6:79 1:2:5:83 3:5:7:90 0:0:0:101 0:1:3:109 2:3:5:114 1:2:3:121
2:3:5:126 3:3:5:134 3:4:6:141 2:4:6:152 1:3:4:156 1:2:5:166 7:7:8:177 4:5:6:183
6:6:9:189 6:6:10:194 6:6:6:198 3:3:3:202 10:11:11:208 5:6:7:211 11:11:11:217 10:11:13:218
13:13:14:220 13:13:13:224 17:17:17:227 15:15:16:230 19:20:20:233 17:17:19:235 17:17:17:237 23:24:26:240
21:21:21:242 20:21:21:242 20:20:20:244 19:19:20:244 22:22:22:246 23:23:23:246 25:25:25:246 26:27:27:247
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1493, `routeHits` 244, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 109, `compoundUses` 1533, `installed` 247, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 374, `candidatesTried` 30464.

**DATA-MATCHED** (0.01654599999999999 s)

```text
2:3:4:0 0:1:3:0 1:1:2:0 0:1:2:0 2:4:4:0 3:5:6:0 2:2:5:0 1:1:4:0
2:3:4:0 2:3:6:0 1:2:5:0 3:5:7:0 0:0:0:0 0:1:3:0 2:3:5:0 1:2:3:0
2:3:5:0 1:1:3:0 3:4:6:0 1:3:5:0 0:2:3:0 0:1:4:0 3:3:4:0 1:2:3:0
0:0:5:0 1:1:6:0 0:0:0:0 0:0:0:0 1:2:3:0 0:1:3:0 0:1:3:0 1:2:4:0
2:4:6:0 1:2:3:0 1:2:3:0 1:1:2:0 0:1:2:0 1:1:3:0 0:0:0:0 3:4:6:0
1:2:5:0 2:4:5:0 0:0:1:0 1:2:3:0 4:5:6:0 0:3:5:0 1:2:3:0 4:6:9:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1493, `routeHits` 244, `blocked` 384, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12288.

**BEST-FIXED** (0.012771799999999984 s)

```text
1:1:4:0 0:0:0:0 1:1:3:0 3:4:4:0 3:3:5:0 0:2:4:0 1:1:2:0 2:3:7:0
1:3:4:0 0:2:5:0 1:2:5:0 2:4:8:0 1:3:3:0 1:1:3:0 2:4:9:0 1:2:5:0
2:4:7:0 1:3:4:0 0:0:2:0 0:2:4:0 0:0:2:0 1:1:3:0 0:0:2:0 4:6:8:0
1:1:4:0 1:1:3:0 0:1:2:0 0:1:2:0 0:1:2:0 1:1:3:0 1:1:2:0 1:2:6:0
1:3:6:0 0:1:5:0 2:2:4:0 1:1:3:0 0:2:3:0 0:2:2:0 1:2:4:0 0:0:5:0
1:3:7:0 1:1:3:0 1:1:1:0 0:0:2:0 2:4:5:0 1:1:3:0 1:2:4:0 1:3:6:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1493, `routeHits` 244, `blocked` 384, `ambiguous` 1536, `fixedChanged` 869, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12288.

**SHUFFLE-PROC** (0.010920600000000008 s)

```text
2:3:4:7 0:1:3:11 1:1:2:20 0:1:2:31 2:4:4:37 3:5:6:45 2:2:5:50 1:1:4:57
2:3:4:65 2:3:6:71 1:2:5:74 3:5:7:83 0:0:0:87 0:1:3:91 2:3:5:99 1:2:3:108
2:3:5:116 1:1:3:124 3:4:6:133 1:3:5:141 0:2:3:146 0:1:4:151 3:3:4:158 1:2:3:163
0:0:5:172 1:1:6:178 1:1:1:184 0:0:0:194 0:1:2:201 0:1:3:207 1:2:4:209 1:2:4:215
2:4:5:219 0:1:3:224 2:3:4:226 0:0:0:230 0:1:2:233 0:1:3:234 0:0:0:237 5:5:6:239
2:2:6:242 1:2:4:245 2:2:2:247 0:2:3:247 4:7:9:248 0:2:4:250 1:2:3:250 1:5:8:251
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1493, `routeHits` 244, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 55, `compoundUses` 0, `installed` 901, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 47, `moved` 7172, `changedReads` 3596, `completed` 366, `candidatesTried` 29760.

**WIPE-PROC** (0.0075271999999999934 s)

```text
2:3:4:7 0:1:3:12 1:1:2:21 0:1:2:33 2:4:4:7 3:5:6:16 2:2:5:24 1:1:4:29
2:3:4:9 2:3:6:15 1:2:5:17 3:5:7:26 0:0:0:5 0:1:3:10 2:3:5:17 1:2:3:29
2:3:5:9 1:1:3:14 3:4:6:22 1:3:5:33 0:2:3:9 0:1:4:15 3:3:4:26 1:2:3:33
0:0:5:8 1:1:6:15 0:0:0:24 0:0:0:35 1:2:3:3 0:1:3:8 0:1:3:17 1:2:4:28
2:4:6:10 1:2:3:17 1:2:3:25 1:1:2:31 0:1:2:9 1:1:3:18 0:0:0:26 3:4:6:34
1:2:5:10 2:4:5:18 0:0:1:28 1:2:3:33 4:5:6:8 0:3:5:18 1:2:3:28 4:6:9:35
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1493, `routeHits` 244, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 7, `compoundUses` 0, `installed` 379, `afterWipe` 346, `wipes` 11, `erased` 344, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12608.

**ROOT-ONLY** (0.007378299999999996 s)

```text
2:3:4:7 0:1:3:12 1:1:2:21 0:1:2:31 2:4:4:38 3:5:6:47 2:2:5:55 1:1:4:60
2:3:4:66 2:3:6:71 1:2:5:73 3:5:7:79 0:0:0:83 0:1:3:87 2:3:5:90 1:2:3:96
2:3:5:100 1:1:3:105 3:4:6:109 1:3:5:117 0:2:3:119 0:1:4:122 4:4:5:129 1:2:3:132
0:0:5:135 1:1:6:141 1:1:1:142 0:0:0:147 1:2:3:148 1:2:4:149 1:2:4:153 2:3:5:157
3:4:6:161 5:6:6:163 1:2:3:164 4:4:5:167 2:3:4:169 3:3:5:169 5:5:5:172 6:7:9:173
4:4:7:174 4:6:7:175 3:3:3:177 3:3:4:180 7:8:9:182 4:7:8:184 2:3:4:187 6:7:10:188
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1493, `routeHits` 244, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 188, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 47, `candidatesTried` 12288.

</details>

<details>
<summary>World 7903: generations, timing and all intervention counters</summary>

Tape SHA-256: `433391251390931e46b84faddd6436e566129fe586fcce14290dfdeb52388be2`. Ordered FULL-publication SHA-256: `01dcc56f303374eb1d66509b7db50f38dae13a92927631ffe667be718075f226`. Both match in every arm.

**FULL** (0.00929499999999996 s)

```text
3:6:7:9 0:1:3:20 1:4:7:28 0:1:3:38 1:1:2:46 1:3:6:55 0:2:3:61 0:1:2:71
4:5:5:76 0:0:0:87 1:1:3:91 0:0:1:98 0:1:2:107 0:0:2:118 0:0:8:126 1:2:3:134
1:2:2:144 1:2:5:147 2:3:8:152 2:5:7:156 3:3:4:159 2:2:3:163 6:6:8:169 6:6:11:178
2:3:3:187 8:8:9:196 3:4:5:203 11:11:14:208 7:8:10:209 7:7:9:212 11:12:13:215 9:10:12:218
12:12:14:219 17:18:19:226 15:16:17:227 22:22:23:231 23:25:26:231 14:15:16:235 23:23:23:239 19:20:20:241
23:24:24:242 25:25:26:243 18:19:19:243 24:24:24:247 27:27:27:248 25:25:25:250 28:28:28:250 28:28:28:250
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1491, `routeHits` 250, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 104, `compoundUses` 1416, `installed` 250, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 403, `candidatesTried` 30624.

**DATA-MATCHED** (0.007089999999999975 s)

```text
3:6:7:0 0:1:3:0 1:4:7:0 0:1:3:0 1:1:2:0 1:3:6:0 0:2:3:0 0:1:2:0
4:5:5:0 0:0:0:0 1:1:3:0 0:0:1:0 0:1:2:0 0:0:2:0 0:0:8:0 1:2:3:0
1:2:2:0 1:2:5:0 0:1:6:0 0:3:5:0 3:3:4:0 2:2:3:0 1:1:3:0 2:2:7:0
0:1:1:0 1:2:3:0 1:2:3:0 1:3:6:0 3:4:6:0 3:3:5:0 0:1:3:0 1:3:6:0
0:0:4:0 1:2:4:0 1:2:4:0 1:1:2:0 0:3:5:0 0:1:2:0 2:2:5:0 0:1:3:0
0:3:4:0 0:2:5:0 0:1:1:0 0:3:7:0 3:5:6:0 1:2:4:0 1:2:3:0 1:2:2:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1491, `routeHits` 250, `blocked` 404, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12928.

**BEST-FIXED** (0.019248199999999997 s)

```text
3:4:5:0 0:0:1:0 1:4:8:0 1:1:2:0 2:3:5:0 1:2:6:0 0:1:2:0 1:1:1:0
1:2:4:0 1:1:3:0 2:2:4:0 2:2:5:0 0:1:3:0 1:3:5:0 0:2:3:0 1:1:2:0
2:5:8:0 5:5:6:0 0:0:2:0 1:1:1:0 0:1:3:0 1:4:5:0 1:3:4:0 1:3:7:0
1:2:3:0 0:0:2:0 2:2:3:0 1:1:3:0 1:2:4:0 3:5:8:0 0:1:5:0 0:0:1:0
1:2:3:0 1:1:3:0 0:1:2:0 2:5:5:0 1:2:4:0 0:0:1:0 1:1:1:0 0:0:0:0
1:1:4:0 1:2:5:0 1:4:7:0 3:3:8:0 2:4:6:0 0:1:2:0 2:2:3:0 1:2:5:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1491, `routeHits` 250, `blocked` 404, `ambiguous` 1536, `fixedChanged` 907, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12928.

**SHUFFLE-PROC** (0.013556399999999996 s)

```text
3:6:7:9 0:1:3:20 1:4:7:29 0:1:3:41 1:1:2:48 1:3:6:55 0:2:3:63 0:1:2:72
4:5:5:77 0:0:0:82 1:1:3:91 0:0:1:97 0:1:2:106 0:0:2:116 0:0:8:119 1:2:3:126
1:2:2:132 1:1:4:138 0:1:6:144 0:3:5:149 3:3:4:157 2:2:3:159 1:1:3:163 2:2:7:167
0:1:1:175 1:2:3:179 1:2:3:187 1:3:6:191 4:5:7:201 2:3:5:204 0:1:3:207 1:3:6:210
1:1:5:210 1:2:4:213 1:2:4:214 1:1:2:218 0:2:4:219 0:1:2:220 2:2:4:224 0:0:3:228
0:2:4:233 0:2:5:234 1:1:2:235 2:4:8:236 1:4:5:236 0:1:4:238 1:2:3:238 0:2:2:240
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1491, `routeHits` 250, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 52, `compoundUses` 0, `installed` 869, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 47, `moved` 7276, `changedReads` 3232, `completed` 307, `candidatesTried` 28768.

**WIPE-PROC** (0.008441800000000001 s)

```text
3:6:7:9 0:1:3:20 1:4:7:28 0:1:3:38 1:1:2:9 1:3:6:18 0:2:3:24 0:1:2:35
4:5:5:6 0:0:0:16 1:1:3:24 0:0:1:34 0:1:2:8 0:0:2:15 0:0:8:22 1:2:3:30
1:2:2:6 1:2:5:10 0:1:6:17 0:3:5:25 3:3:4:6 2:2:3:14 1:1:3:21 2:2:7:28
0:1:1:10 1:2:3:18 1:2:3:26 1:3:6:35 3:4:6:11 3:3:5:19 0:1:3:29 1:3:6:40
0:0:4:9 1:2:4:21 1:2:4:31 1:1:2:35 0:3:5:9 0:1:2:18 2:2:5:28 0:1:3:34
0:3:4:9 0:2:5:16 0:1:1:23 0:3:7:35 3:5:6:8 1:2:4:17 1:2:3:28 1:2:2:32
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1491, `routeHits` 250, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 12, `compoundUses` 1, `installed` 401, `afterWipe` 363, `wipes` 11, `erased` 369, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 13664.

**ROOT-ONLY** (0.0073929999999999725 s)

```text
3:6:7:9 0:1:3:20 1:4:7:27 0:1:3:36 1:1:2:43 1:3:6:50 0:2:3:54 0:1:2:63
4:5:5:68 0:0:0:76 1:1:3:80 0:0:1:87 0:1:2:94 0:0:2:99 0:0:8:103 1:2:3:109
1:2:2:113 1:2:5:113 0:1:6:116 0:3:5:121 3:3:4:123 2:2:3:128 2:2:4:133 4:4:9:136
0:1:1:141 2:3:4:146 2:3:4:150 3:4:7:156 4:5:7:157 4:4:6:161 3:4:6:164 1:3:6:168
2:2:6:169 8:9:10:172 5:6:8:174 5:5:6:175 5:7:9:178 3:4:5:182 5:5:6:184 6:7:8:185
4:7:7:188 3:5:8:190 5:6:6:192 7:10:12:194 7:7:7:196 5:6:8:199 6:7:8:201 6:7:7:203
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1491, `routeHits` 250, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 203, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 83, `candidatesTried` 12928.

</details>

<details>
<summary>World 7904: generations, timing and all intervention counters</summary>

Tape SHA-256: `41fd2847796085b3cbba2ec16d28550da2c16843cea5e2d8783413b25db8aa6c`. Ordered FULL-publication SHA-256: `75d126b7be258f8be286054281d389369941daa4dc5ba00f5c99798364c52397`. Both match in every arm.

**FULL** (0.008920099999999992 s)

```text
1:2:4:8 0:1:3:17 1:3:6:28 0:1:1:41 0:2:3:51 0:2:6:64 0:1:1:69 1:1:3:79
1:1:6:86 0:2:6:91 2:2:5:100 1:2:2:109 3:4:6:118 2:3:5:125 2:4:6:138 3:5:8:144
2:3:4:148 5:7:8:151 4:4:6:158 1:3:4:165 3:4:4:170 6:6:9:176 3:5:7:182 9:10:12:185
2:2:5:190 7:8:10:192 4:4:6:197 7:7:8:203 4:5:10:205 8:9:12:208 3:4:5:209 7:7:8:211
7:7:11:215 9:9:10:221 17:17:20:222 9:9:13:225 14:14:15:229 14:14:15:232 13:13:14:234 20:20:20:236
22:24:24:239 17:18:21:242 22:22:23:244 26:26:26:246 29:30:30:247 24:24:24:249 26:29:29:249 23:25:26:251
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1483, `routeHits` 229, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 104, `compoundUses` 1320, `installed` 251, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 354, `candidatesTried` 31104.

**DATA-MATCHED** (0.007135899999999993 s)

```text
1:2:4:0 0:1:3:0 1:3:6:0 0:1:1:0 0:2:3:0 0:2:6:0 0:1:1:0 1:1:3:0
1:1:6:0 0:2:6:0 2:2:5:0 1:2:2:0 2:3:5:0 0:1:3:0 0:2:4:0 3:5:8:0
2:3:4:0 1:3:4:0 0:0:2:0 1:3:4:0 1:2:2:0 3:3:6:0 1:3:5:0 1:3:5:0
2:2:5:0 1:3:5:0 0:0:3:0 1:1:2:0 1:2:8:0 0:1:4:0 0:1:2:0 1:2:3:0
0:1:5:0 0:2:4:0 0:1:4:0 1:2:7:0 0:0:3:0 0:1:4:0 0:0:1:0 1:1:2:0
2:4:4:0 0:1:5:0 0:1:5:0 1:2:5:0 0:2:4:0 1:1:4:0 4:8:8:0 2:6:10:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1483, `routeHits` 229, `blocked` 381, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12192.

**BEST-FIXED** (0.011752299999999992 s)

```text
2:2:3:0 0:1:3:0 0:3:4:0 2:3:5:0 1:1:2:0 3:5:8:0 0:0:1:0 1:2:4:0
1:2:4:0 0:2:6:0 1:2:6:0 1:3:4:0 1:2:6:0 2:3:7:0 0:1:4:0 1:1:6:0
2:2:5:0 2:2:3:0 1:1:3:0 0:2:4:0 0:1:4:0 2:3:7:0 1:2:4:0 0:1:2:0
0:0:1:0 1:1:1:0 0:1:6:0 2:3:6:0 0:0:4:0 2:2:5:0 0:0:0:0 0:2:3:0
0:1:4:0 1:2:3:0 1:2:4:0 1:2:4:0 1:2:5:0 1:4:6:0 0:1:2:0 1:3:4:0
0:1:1:0 0:3:4:0 2:2:3:0 0:1:2:0 1:1:2:0 1:3:7:0 0:0:3:0 1:2:5:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1483, `routeHits` 229, `blocked` 381, `ambiguous` 1536, `fixedChanged` 890, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12192.

**SHUFFLE-PROC** (0.010715499999999963 s)

```text
1:2:4:8 0:1:3:16 1:3:6:26 0:1:1:39 0:2:3:50 0:2:6:60 0:1:1:67 1:1:3:77
1:1:6:88 0:2:6:96 2:2:5:107 1:2:2:116 2:3:5:122 0:1:3:128 0:2:4:135 3:5:8:141
2:3:4:145 1:3:4:150 0:0:2:155 2:4:5:163 1:2:2:170 2:2:6:178 1:3:5:182 1:3:5:188
2:2:5:198 0:3:5:206 0:0:3:209 1:1:2:216 0:2:8:220 0:1:4:222 0:1:2:226 1:1:2:229
0:1:4:230 1:2:5:232 2:3:6:234 1:2:6:236 1:1:3:240 0:1:4:242 1:1:2:244 1:1:1:245
4:7:7:246 1:1:4:250 0:1:3:251 1:3:5:251 0:1:2:253 1:2:5:254 0:1:4:254 1:5:9:254
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1483, `routeHits` 229, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 58, `compoundUses` 0, `installed` 984, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 47, `moved` 7968, `changedReads` 4197, `completed` 471, `candidatesTried` 32288.

**WIPE-PROC** (0.00732159999999999 s)

```text
1:2:4:8 0:1:3:17 1:3:6:28 0:1:1:41 0:2:3:9 0:2:6:19 0:1:1:24 1:1:3:33
1:1:6:8 0:2:6:15 2:2:5:26 1:2:2:35 2:3:5:8 0:1:3:12 0:2:4:22 3:5:8:32
2:3:4:4 1:3:4:7 0:0:2:17 1:3:4:21 1:2:2:10 3:3:6:17 1:3:5:24 1:3:5:30
2:2:5:8 1:3:5:16 0:0:3:22 1:1:2:29 1:2:8:9 0:1:4:16 0:1:2:25 1:2:3:31
0:1:5:5 0:2:4:11 0:1:4:15 1:2:7:25 0:0:3:6 0:1:4:12 0:0:1:21 1:1:2:26
2:4:4:8 0:1:5:20 0:1:5:27 1:2:5:37 0:2:4:11 1:1:4:16 4:8:8:24 2:6:10:34
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1483, `routeHits` 229, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 13, `compoundUses` 1, `installed` 374, `afterWipe` 333, `wipes` 11, `erased` 340, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12832.

**ROOT-ONLY** (0.0080308 s)

```text
1:2:4:8 0:1:3:17 1:3:6:25 0:1:1:37 0:2:3:45 0:2:6:55 0:1:1:60 1:1:3:68
1:1:6:74 0:2:6:80 2:2:5:88 1:2:2:96 2:3:5:102 1:2:4:106 0:2:4:114 3:5:8:118
2:3:4:120 1:3:4:120 1:1:3:126 1:3:4:128 1:2:2:133 3:3:6:136 1:3:5:138 2:4:6:139
2:2:5:143 3:5:7:148 1:1:4:151 3:3:4:154 1:2:8:156 0:1:4:158 1:2:3:162 2:3:4:164
1:1:5:165 0:2:4:167 4:4:7:169 5:6:11:173 6:6:9:175 5:6:8:178 0:0:1:178 7:7:8:181
8:10:10:183 5:6:10:186 4:5:8:186 7:7:9:187 6:8:10:193 5:5:8:194 9:13:13:194 8:11:14:197
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1483, `routeHits` 229, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 197, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 82, `candidatesTried` 12192.

</details>

<details>
<summary>World 7905: generations, timing and all intervention counters</summary>

Tape SHA-256: `b30e30c0305f9bf54abd7ba55b61e078823f75326d5908ae03e6bb0214d9fe42`. Ordered FULL-publication SHA-256: `78621a7332fa6c846fe31c13cabb0416bd8661404ef205dbb74736922cd49f8b`. Both match in every arm.

**FULL** (0.021690100000000028 s)

```text
2:4:6:6 0:0:1:13 0:1:2:23 1:1:5:27 1:3:5:34 0:2:4:40 1:2:5:45 1:3:4:56
0:1:2:68 0:0:0:77 1:1:3:87 1:3:8:94 1:2:4:101 0:3:5:110 0:2:2:118 3:6:9:130
0:1:3:139 3:3:5:148 4:5:6:158 0:2:2:163 4:4:4:172 4:4:5:177 2:2:3:180 2:3:6:190
5:6:9:195 8:8:11:195 8:8:9:200 4:4:6:202 7:7:7:205 6:6:6:205 9:9:9:211 8:8:11:220
17:17:18:226 18:19:19:228 18:18:19:230 19:19:19:235 19:19:20:238 16:16:16:239 23:24:25:240 23:23:23:240
18:19:20:240 20:20:20:242 21:21:24:244 24:24:25:244 23:24:25:245 21:22:22:246 26:26:27:249 27:27:27:249
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1487, `routeHits` 211, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 111, `compoundUses` 1555, `installed` 249, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 389, `candidatesTried` 31104.

**DATA-MATCHED** (0.009445199999999999 s)

```text
2:4:6:0 0:0:1:0 0:1:2:0 1:1:5:0 1:3:5:0 0:2:4:0 1:2:5:0 1:3:4:0
0:1:2:0 0:0:0:0 1:1:3:0 0:2:7:0 1:2:4:0 0:3:5:0 0:2:2:0 3:6:9:0
0:1:3:0 1:1:3:0 1:2:3:0 0:2:2:0 0:0:1:0 0:1:2:0 0:0:1:0 0:1:4:0
2:3:7:0 2:2:5:0 1:1:2:0 0:0:2:0 0:0:0:0 0:0:0:0 2:2:3:0 3:3:7:0
1:1:4:0 2:4:6:0 3:5:9:0 0:1:3:0 3:3:5:0 2:2:3:0 1:3:4:0 2:4:4:0
1:3:6:0 2:3:3:0 0:1:5:0 0:0:3:0 1:3:4:0 3:4:5:0 2:2:5:0 0:0:3:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1487, `routeHits` 211, `blocked` 359, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 11488.

**BEST-FIXED** (0.01803570000000002 s)

```text
1:2:3:0 0:0:1:0 2:4:5:0 1:1:4:0 2:3:5:0 3:3:5:0 1:1:5:0 0:1:4:0
1:1:2:0 0:1:1:0 0:1:2:0 2:3:6:0 0:1:1:0 3:4:8:0 2:2:6:0 2:5:5:0
0:2:4:0 0:0:4:0 0:1:3:0 2:2:2:0 1:2:3:0 0:0:0:0 2:3:3:0 0:0:3:0
1:5:5:0 2:4:7:0 1:1:3:0 1:4:7:0 1:2:4:0 1:3:5:0 0:2:3:0 4:6:10:0
1:1:4:0 0:1:3:0 1:2:7:0 0:2:4:0 0:1:3:0 2:5:7:0 0:1:2:0 1:2:4:0
1:1:3:0 1:1:3:0 0:1:5:0 1:2:2:0 1:2:6:0 0:0:3:0 1:2:4:0 1:1:4:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1487, `routeHits` 211, `blocked` 359, `ambiguous` 1536, `fixedChanged` 893, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 11488.

**SHUFFLE-PROC** (0.011754300000000058 s)

```text
2:4:6:6 0:0:1:12 0:1:2:22 1:1:5:29 1:3:5:38 0:2:4:45 1:2:5:53 1:3:4:59
0:1:2:70 0:0:0:76 1:1:3:82 0:2:7:88 1:2:4:96 0:3:5:106 0:2:2:117 3:6:9:123
0:1:3:130 1:1:3:137 2:3:4:146 0:2:2:150 1:1:2:158 0:1:2:166 0:0:1:171 0:1:4:176
2:3:7:181 3:3:6:185 2:2:3:192 0:0:2:203 0:0:0:206 0:0:0:213 2:2:3:216 2:3:6:218
0:0:4:224 4:6:7:227 1:3:8:230 1:2:4:237 0:1:5:239 2:2:4:241 0:3:4:243 1:2:3:243
0:1:6:243 1:4:4:246 1:1:5:246 1:1:3:247 2:4:6:248 0:4:5:249 0:1:5:249 1:1:4:251
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1487, `routeHits` 211, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 51, `compoundUses` 0, `installed` 937, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 47, `moved` 7452, `changedReads` 3756, `completed` 413, `candidatesTried` 30784.

**WIPE-PROC** (0.008627800000000093 s)

```text
2:4:6:6 0:0:1:13 0:1:2:23 1:1:5:27 1:3:5:9 0:2:4:17 1:2:5:22 1:3:4:32
0:1:2:10 0:0:0:18 1:1:3:25 0:2:7:31 1:2:4:8 0:3:5:17 0:2:2:27 3:6:9:37
0:1:3:5 1:1:3:13 1:2:3:25 0:2:2:29 0:0:1:10 0:1:2:18 0:0:1:27 0:1:4:36
2:3:7:9 2:2:5:15 1:1:2:20 0:0:2:27 0:0:0:9 0:0:0:15 2:2:3:24 3:3:7:36
1:1:4:10 2:4:6:15 3:5:9:18 0:1:3:27 3:3:5:6 2:2:3:14 1:3:4:22 2:4:4:29
1:3:6:7 2:3:3:14 0:1:5:19 0:0:3:22 1:3:4:4 3:4:5:13 2:2:5:19 0:0:3:26
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1487, `routeHits` 211, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 11, `compoundUses` 1, `installed` 359, `afterWipe` 332, `wipes` 11, `erased` 333, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12256.

**ROOT-ONLY** (0.007592399999999997 s)

```text
2:4:6:6 0:0:1:12 0:1:2:21 1:1:5:25 1:3:5:33 0:2:4:38 1:2:5:43 1:3:4:50
0:1:2:58 0:0:0:65 1:1:3:71 1:3:8:76 1:2:4:81 0:3:5:86 0:2:2:91 3:6:9:99
0:1:3:104 2:2:4:109 1:2:3:118 0:2:2:121 1:1:1:129 0:1:2:132 0:0:1:136 1:2:5:141
3:4:8:144 3:3:6:145 1:1:2:147 2:2:4:148 0:0:0:149 1:1:1:149 3:3:4:154 4:4:8:158
5:5:7:162 5:6:8:164 3:5:9:166 0:1:3:170 7:7:9:172 3:3:3:172 2:4:5:176 6:8:8:177
3:5:7:179 6:7:7:179 0:1:5:180 5:5:8:183 4:6:7:184 5:6:7:186 5:5:8:188 7:7:10:188
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1487, `routeHits` 211, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 188, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 55, `candidatesTried` 11488.

</details>

<details>
<summary>World 7906: generations, timing and all intervention counters</summary>

Tape SHA-256: `271f43863deabac505f7ec194040d01fc8af0bcc4de6937b28e2600417850075`. Ordered FULL-publication SHA-256: `261f8bc6bae8cc8bbb0cd31ac2068ab05b2d538658cc7ccdc362f8ebfa97a4ce`. Both match in every arm.

**FULL** (0.02108680000000004 s)

```text
1:1:2:8 2:3:5:12 0:0:1:20 1:1:1:30 1:3:7:39 0:1:2:46 1:2:4:57 1:1:4:65
1:2:4:78 0:0:1:88 1:2:4:97 0:3:3:107 3:3:6:116 0:1:3:122 0:1:3:130 3:3:5:138
2:3:5:144 2:5:8:152 2:2:2:158 2:2:4:161 2:3:5:166 1:1:3:169 4:6:7:175 4:5:6:184
6:7:9:191 6:8:9:197 9:9:13:204 10:11:12:207 11:11:12:210 5:6:8:213 11:12:13:216 11:11:11:219
12:12:13:221 11:12:14:225 13:13:13:230 13:13:14:235 18:18:19:237 17:17:18:239 25:25:25:241 21:21:22:242
20:20:20:243 24:24:24:243 18:18:20:244 23:23:23:246 26:26:26:246 22:22:22:248 28:28:28:248 24:25:25:250
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1488, `routeHits` 221, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 108, `compoundUses` 1478, `installed` 250, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 391, `candidatesTried` 31200.

**DATA-MATCHED** (0.007823999999999956 s)

```text
1:1:2:0 2:3:5:0 0:0:1:0 1:1:1:0 1:3:7:0 0:1:2:0 1:2:4:0 1:1:4:0
1:2:4:0 0:0:1:0 1:2:4:0 0:3:3:0 2:2:5:0 0:1:3:0 0:1:3:0 2:2:4:0
2:3:5:0 1:4:7:0 1:1:1:0 0:0:2:0 0:1:3:0 1:1:3:0 0:2:3:0 1:2:3:0
1:2:4:0 0:3:6:0 0:0:7:0 1:2:3:0 2:2:3:0 1:2:4:0 1:2:3:0 0:1:1:0
0:1:3:0 1:4:8:0 0:0:2:0 0:0:1:0 1:1:2:0 0:0:2:0 1:1:4:0 1:1:2:0
1:1:3:0 0:0:3:0 0:0:3:0 1:2:3:0 1:1:2:0 0:0:2:0 3:3:4:0 2:3:5:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1488, `routeHits` 221, `blocked` 385, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12320.

**BEST-FIXED** (0.013535899999999969 s)

```text
0:0:0:0 1:3:7:0 0:0:4:0 1:4:4:0 2:3:6:0 2:2:3:0 0:0:1:0 2:2:3:0
2:3:7:0 0:1:1:0 0:1:5:0 0:1:4:0 1:1:5:0 0:1:1:0 0:2:5:0 2:3:3:0
3:3:5:0 0:2:4:0 1:3:4:0 0:1:3:0 4:4:5:0 3:4:5:0 1:6:7:0 0:1:4:0
0:2:3:0 0:1:5:0 4:4:7:0 3:4:5:0 0:1:1:0 3:3:4:0 0:2:5:0 0:1:1:0
1:1:3:0 1:3:4:0 0:0:2:0 0:2:2:0 1:1:2:0 1:3:4:0 0:1:5:0 1:2:3:0
1:3:5:0 1:2:5:0 1:3:5:0 0:0:3:0 2:4:5:0 0:1:3:0 1:2:4:0 1:3:6:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1488, `routeHits` 221, `blocked` 385, `ambiguous` 1536, `fixedChanged` 892, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12320.

**SHUFFLE-PROC** (0.01618100000000004 s)

```text
1:1:2:8 2:3:5:12 0:0:1:22 1:1:1:32 1:3:7:40 0:1:2:43 1:2:4:51 1:1:4:58
1:2:4:65 0:0:1:73 1:2:4:81 0:3:3:85 2:2:5:97 0:1:3:103 0:1:3:112 2:2:4:118
2:3:5:126 1:4:7:137 1:1:1:140 0:0:2:147 0:1:3:150 1:1:3:159 0:2:3:164 1:2:3:175
1:2:4:182 1:4:7:188 1:1:8:192 1:2:3:197 2:2:3:200 1:2:4:205 2:3:4:209 0:1:1:213
0:1:3:216 1:3:8:219 3:3:5:224 0:0:1:227 1:2:3:232 1:1:3:234 0:1:3:236 1:2:3:238
0:0:1:239 0:0:2:239 0:0:3:241 1:1:3:242 1:2:3:243 0:0:1:245 1:1:3:246 4:5:7:250
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1488, `routeHits` 221, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 67, `compoundUses` 0, `installed` 899, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 47, `moved` 7272, `changedReads` 3547, `completed` 366, `candidatesTried` 29888.

**WIPE-PROC** (0.007746800000000008 s)

```text
1:1:2:8 2:3:5:12 0:0:1:20 1:1:1:30 1:3:7:8 0:1:2:13 1:2:4:24 1:1:4:30
1:2:4:10 0:0:1:21 1:2:4:30 0:3:3:38 2:2:5:11 0:1:3:17 0:1:3:21 2:2:4:28
2:3:5:6 1:4:7:15 1:1:1:20 0:0:2:27 0:1:3:6 1:1:3:13 0:2:3:17 1:2:3:29
1:2:4:10 0:3:6:15 0:0:7:21 1:2:3:24 2:2:3:9 1:2:4:16 1:2:3:18 0:1:1:25
0:1:3:9 1:4:8:17 0:0:2:28 0:0:1:35 1:1:2:9 0:0:2:16 1:1:4:23 1:1:2:28
1:1:3:8 0:0:3:18 0:0:3:25 1:2:3:37 1:1:2:9 0:0:2:19 3:3:4:34 2:3:5:40
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1488, `routeHits` 221, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 9, `compoundUses` 1, `installed` 371, `afterWipe` 341, `wipes` 11, `erased` 331, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12864.

**ROOT-ONLY** (0.007819499999999948 s)

```text
1:1:2:8 2:3:5:12 0:0:1:20 1:1:1:28 1:3:7:36 0:1:2:41 1:2:4:52 1:1:4:58
1:2:4:67 0:0:1:73 1:2:4:81 0:3:3:86 2:2:5:94 0:1:3:98 0:1:3:102 2:2:4:106
2:3:5:109 1:4:7:113 1:1:1:118 0:0:2:122 2:3:5:125 1:1:3:128 1:3:4:130 2:3:4:138
3:4:6:142 0:3:6:142 2:2:9:146 1:2:3:149 3:3:4:151 1:2:4:153 3:4:5:154 3:4:4:154
1:2:4:156 3:6:10:159 0:0:2:163 3:3:4:165 3:3:4:168 4:4:6:170 5:5:6:173 4:4:5:176
2:2:4:179 2:2:4:181 2:2:5:185 3:4:4:189 5:5:6:193 5:5:7:196 5:5:6:198 7:8:10:200
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1488, `routeHits` 221, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 200, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 58, `candidatesTried` 12320.

</details>

<details>
<summary>World 7907: generations, timing and all intervention counters</summary>

Tape SHA-256: `1308601fd16acc21bca1f669490072d61d0c0493fa5c8861b69d47131b449bdf`. Ordered FULL-publication SHA-256: `78f6737f2c9f7cbf44649f3810ad96eefbabf50dfe3a48f7d193b9a5df3eb50b`. Both match in every arm.

**FULL** (0.008899599999999964 s)

```text
2:3:6:6 3:3:5:14 0:1:2:23 2:2:5:28 2:3:4:33 1:2:4:42 0:1:3:53 3:3:6:60
1:2:3:67 1:2:3:70 0:1:3:79 3:4:8:85 0:0:3:90 0:1:3:96 0:0:3:103 2:2:7:109
0:1:4:118 2:4:5:124 3:4:5:133 2:2:6:141 3:3:4:147 2:2:5:156 2:2:6:163 7:9:9:171
2:2:4:176 4:6:6:181 1:2:5:184 5:8:10:188 5:6:8:197 6:7:10:201 6:6:8:209 12:14:15:211
10:11:12:214 9:10:11:216 12:13:13:218 14:15:16:223 14:14:16:229 17:17:19:232 17:17:18:237 22:22:22:240
23:23:24:242 26:26:26:245 22:23:24:247 27:27:27:248 28:28:28:249 31:31:32:249 26:26:26:249 26:26:26:251
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1495, `routeHits` 223, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 100, `compoundUses` 1219, `installed` 251, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 362, `candidatesTried` 29536.

**DATA-MATCHED** (0.007371099999999956 s)

```text
2:3:6:0 3:3:5:0 0:1:2:0 2:2:5:0 2:3:4:0 1:2:4:0 0:1:3:0 3:3:6:0
1:2:3:0 1:2:3:0 0:1:3:0 3:4:8:0 0:0:3:0 0:1:3:0 0:0:3:0 1:1:6:0
0:1:4:0 1:3:4:0 2:3:4:0 1:1:5:0 3:3:4:0 0:0:3:0 1:1:5:0 3:5:5:0
0:0:2:0 2:4:4:0 0:1:4:0 1:4:7:0 2:3:5:0 1:2:5:0 1:1:3:0 2:4:6:0
0:1:3:0 2:3:4:0 1:3:3:0 1:2:3:0 0:2:6:0 1:1:4:0 2:2:3:0 1:1:1:0
1:1:4:0 1:1:3:0 0:1:2:0 1:1:2:0 1:2:2:0 1:1:3:0 1:4:4:0 0:0:1:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1495, `routeHits` 223, `blocked` 366, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 11712.

**BEST-FIXED** (0.012072200000000066 s)

```text
0:0:2:0 0:1:2:0 0:0:1:0 2:4:6:0 3:3:5:0 1:3:5:0 0:0:2:0 4:4:8:0
3:6:7:0 1:1:3:0 1:4:8:0 2:2:9:0 0:0:0:0 0:0:3:0 0:2:2:0 1:1:4:0
1:1:4:0 1:4:6:0 0:4:5:0 1:2:5:0 2:4:5:0 2:3:5:0 1:1:5:0 1:5:6:0
2:2:2:0 0:3:3:0 0:1:1:0 1:3:3:0 1:1:1:0 1:2:3:0 3:3:4:0 1:2:3:0
1:1:1:0 1:1:4:0 0:1:4:0 1:2:4:0 1:2:4:0 2:2:3:0 1:1:3:0 1:2:4:0
1:2:3:0 2:2:4:0 1:2:4:0 3:5:7:0 0:0:1:0 2:2:3:0 2:5:5:0 2:3:6:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1495, `routeHits` 223, `blocked` 366, `ambiguous` 1536, `fixedChanged` 938, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 11712.

**SHUFFLE-PROC** (0.011253400000000056 s)

```text
2:3:6:6 3:3:5:16 0:1:2:27 2:2:5:34 2:3:4:42 1:2:4:52 0:1:3:61 3:3:6:73
1:2:3:78 1:2:3:83 0:1:3:89 3:4:8:97 0:0:3:104 0:1:3:111 0:0:3:118 1:1:6:124
0:1:4:133 1:3:4:142 2:3:4:150 1:1:5:156 4:4:4:163 0:0:3:169 1:1:5:176 3:4:4:183
0:0:2:188 3:5:5:194 0:1:4:199 1:4:7:206 1:4:6:207 2:3:6:213 2:2:4:219 2:4:6:223
0:1:3:225 2:2:3:228 2:4:4:231 0:1:2:232 0:2:5:233 1:1:4:237 3:3:5:243 1:1:1:247
2:2:4:247 1:2:3:247 0:1:2:249 1:1:3:249 0:0:2:251 2:2:3:252 0:3:4:252 1:1:2:252
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1495, `routeHits` 223, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 67, `compoundUses` 0, `installed` 920, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 47, `moved` 7630, `changedReads` 3787, `completed` 410, `candidatesTried` 30208.

**WIPE-PROC** (0.008014900000000012 s)

```text
2:3:6:6 3:3:5:14 0:1:2:23 2:2:5:28 2:3:4:5 1:2:4:15 0:1:3:26 3:3:6:33
1:2:3:8 1:2:3:11 0:1:3:20 3:4:8:23 0:0:3:6 0:1:3:13 0:0:3:18 1:1:6:26
0:1:4:8 1:3:4:14 2:3:4:23 1:1:5:33 3:3:4:8 0:0:3:16 1:1:5:21 3:5:5:28
0:0:2:9 2:4:4:17 0:1:4:26 1:4:7:36 2:3:5:6 1:2:5:16 1:1:3:27 2:4:6:33
0:1:3:6 2:3:4:14 1:3:3:22 1:2:3:28 0:2:6:9 1:1:4:12 2:2:3:18 1:1:1:23
1:1:4:10 1:1:3:22 0:1:2:28 1:1:2:34 1:2:2:8 1:1:3:15 1:4:4:20 0:0:1:27
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1495, `routeHits` 223, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 6, `compoundUses` 1, `installed` 352, `afterWipe` 324, `wipes` 11, `erased` 325, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12320.

**ROOT-ONLY** (0.00776299999999992 s)

```text
2:3:6:6 3:3:5:14 0:1:2:23 2:2:5:28 2:3:4:32 1:2:4:41 0:1:3:50 3:3:6:55
1:2:3:61 1:2:3:63 0:1:3:69 3:4:8:72 0:0:3:76 0:1:3:81 0:0:3:84 1:1:6:89
0:1:4:95 1:3:4:99 2:3:4:104 1:1:5:110 3:3:4:115 0:0:3:123 1:1:5:126 6:8:8:131
0:0:2:134 2:4:4:140 0:1:4:143 2:5:7:147 3:4:6:152 1:2:5:155 2:2:4:160 3:5:7:162
2:3:5:165 5:6:7:166 6:7:7:169 6:7:8:171 2:3:7:174 1:1:4:174 4:4:5:176 5:5:5:180
6:6:8:182 3:3:5:185 2:3:4:187 6:6:7:191 5:6:6:193 4:4:5:194 5:8:8:194 11:11:12:195
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1495, `routeHits` 223, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 195, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 69, `candidatesTried` 11712.

</details>

<details>
<summary>World 7908: generations, timing and all intervention counters</summary>

Tape SHA-256: `ad0e94be9b3e433fd651221bbf83ee646635a28523df11f503c377ccd803fb3e`. Ordered FULL-publication SHA-256: `742f26f001d815a4c61cb19f84e5fb808e24e2adfeb755df90f1895c435b10ff`. Both match in every arm.

**FULL** (0.008417500000000019 s)

```text
1:2:3:11 0:1:3:22 0:2:8:28 3:3:7:33 0:1:2:40 3:3:5:46 5:5:6:55 0:0:1:62
0:1:5:66 2:2:2:73 1:3:6:77 0:2:5:89 1:1:4:95 2:3:5:102 1:1:3:108 1:1:4:117
2:3:6:124 2:4:4:132 1:4:7:141 3:3:6:149 2:3:4:160 4:5:8:167 6:6:9:173 1:1:2:176
3:6:7:183 6:8:11:190 4:6:9:194 7:7:9:197 9:12:12:202 11:12:12:205 11:12:12:210 7:8:10:216
10:10:10:219 11:11:12:222 14:15:15:227 18:20:20:228 12:12:14:231 13:13:15:233 24:25:26:235 18:20:20:239
19:19:19:239 18:20:21:240 18:19:20:242 21:21:22:243 26:26:26:245 25:25:25:248 28:28:28:250 29:29:29:251
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1489, `routeHits` 188, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 99, `compoundUses` 1292, `installed` 251, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 357, `candidatesTried` 29152.

**DATA-MATCHED** (0.007252700000000004 s)

```text
1:2:3:0 0:1:3:0 0:2:8:0 3:3:7:0 0:1:2:0 3:3:5:0 5:5:6:0 0:0:1:0
0:1:5:0 2:2:2:0 1:3:6:0 0:2:5:0 1:1:4:0 2:3:5:0 1:1:3:0 1:1:4:0
1:2:5:0 2:4:4:0 0:3:7:0 3:3:6:0 1:2:3:0 0:1:5:0 2:3:6:0 0:0:1:0
1:4:5:0 0:3:6:0 1:3:6:0 1:1:5:0 2:5:5:0 2:3:3:0 2:4:4:0 1:2:4:0
1:1:2:0 2:2:4:0 0:1:2:0 2:5:5:0 1:1:3:0 1:1:4:0 2:3:5:0 1:3:4:0
0:1:1:0 1:3:6:0 1:3:4:0 0:1:4:0 0:0:1:0 2:2:5:0 0:0:1:0 2:2:2:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1489, `routeHits` 188, `blocked` 352, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 11264.

**BEST-FIXED** (0.011576400000000035 s)

```text
0:1:2:0 2:4:5:0 1:1:9:0 2:3:7:0 0:0:0:0 0:0:1:0 4:4:5:0 2:3:4:0
0:1:3:0 0:0:1:0 2:3:7:0 1:2:8:0 0:1:5:0 0:3:5:0 1:1:3:0 0:3:3:0
2:2:5:0 2:3:3:0 1:2:7:0 3:3:6:0 2:3:4:0 2:2:3:0 1:2:4:0 0:1:2:0
2:3:6:0 2:4:4:0 0:2:3:0 1:2:4:0 0:1:3:0 0:0:4:0 1:2:4:0 3:4:6:0
1:4:5:0 2:5:7:0 1:1:3:0 1:1:5:0 0:1:3:0 0:1:2:0 1:2:3:0 0:1:4:0
0:2:2:0 1:2:5:0 0:0:3:0 1:1:2:0 1:2:4:0 2:3:3:0 1:2:2:0 1:2:3:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1489, `routeHits` 188, `blocked` 352, `ambiguous` 1536, `fixedChanged` 872, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 11264.

**SHUFFLE-PROC** (0.010837100000000077 s)

```text
1:2:3:11 0:1:3:22 0:2:8:28 3:3:7:34 0:1:2:40 3:3:5:43 5:5:6:51 0:0:1:60
0:1:5:65 2:2:2:73 1:3:6:81 0:2:5:92 1:1:4:100 2:3:5:107 1:1:3:114 1:1:4:120
1:2:5:126 1:4:4:137 0:3:7:141 3:3:6:148 1:2:3:159 0:1:5:164 1:2:5:167 0:0:1:175
1:3:4:182 0:3:6:186 2:4:7:189 1:1:5:193 3:6:6:197 2:3:3:202 1:4:4:204 1:2:4:210
1:1:2:214 1:1:4:216 1:2:3:220 2:5:5:224 0:1:3:224 1:1:4:228 2:2:4:232 1:2:3:236
0:1:1:236 1:4:6:238 1:3:3:239 1:2:5:242 0:0:0:242 0:0:4:243 1:1:2:244 0:2:2:246
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1489, `routeHits` 188, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 57, `compoundUses` 0, `installed` 871, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 47, `moved` 7255, `changedReads` 3324, `completed` 315, `candidatesTried` 28512.

**WIPE-PROC** (0.00816050000000007 s)

```text
1:2:3:11 0:1:3:22 0:2:8:28 3:3:7:33 0:1:2:6 3:3:5:10 5:5:6:18 0:0:1:24
0:1:5:5 2:2:2:12 1:3:6:17 0:2:5:27 1:1:4:7 2:3:5:12 1:1:3:20 1:1:4:28
1:2:5:5 2:4:4:16 0:3:7:27 3:3:6:35 1:2:3:7 0:1:5:12 2:3:6:22 0:0:1:31
1:4:5:5 0:3:6:9 1:3:6:17 1:1:5:20 2:5:5:5 2:3:3:17 2:4:4:23 1:2:4:31
1:1:2:7 2:2:4:15 0:1:2:24 2:5:5:31 1:1:3:6 1:1:4:12 2:3:5:21 1:3:4:32
0:1:1:9 1:3:6:15 1:3:4:21 0:1:4:28 0:0:1:7 2:2:5:12 0:0:1:21 2:2:2:28
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1489, `routeHits` 188, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 9, `compoundUses` 0, `installed` 348, `afterWipe` 315, `wipes` 11, `erased` 320, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 11744.

**ROOT-ONLY** (0.007139200000000074 s)

```text
1:2:3:11 0:1:3:22 0:2:8:28 3:3:7:32 0:1:2:38 3:3:5:41 5:5:6:48 0:0:1:54
0:1:5:57 2:2:2:61 1:3:6:64 0:2:5:73 1:1:4:78 2:3:5:82 1:1:3:85 1:1:4:90
1:2:5:93 2:4:4:103 0:3:7:110 3:3:6:116 1:2:3:121 0:1:5:125 2:3:6:132 0:0:1:137
1:4:5:140 2:5:8:143 1:3:6:146 1:1:5:148 4:7:7:150 3:4:4:153 3:4:4:155 2:3:5:156
3:3:3:157 3:3:5:161 2:3:4:168 5:8:8:169 2:2:4:171 3:3:6:173 12:13:15:177 4:6:7:183
1:2:2:184 6:8:11:188 7:9:10:189 4:5:7:191 6:6:6:192 5:5:8:194 1:1:2:196 12:12:12:197
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1489, `routeHits` 188, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 197, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 68, `candidatesTried` 11264.

</details>

<details>
<summary>World 7909: generations, timing and all intervention counters</summary>

Tape SHA-256: `12def26aafd3241777404233219bfece544ae3354673098c5778de454779d55b`. Ordered FULL-publication SHA-256: `550b677f522db033b8641db6519701e5606a609015b5cdbf7c44e9b0f8228dae`. Both match in every arm.

**FULL** (0.009162400000000048 s)

```text
0:1:4:8 0:1:4:17 1:1:1:27 0:0:2:35 0:1:2:43 0:0:0:56 1:2:2:61 0:0:0:70
0:0:1:78 0:2:2:81 1:2:6:88 2:4:5:94 0:1:3:101 1:1:2:111 1:1:2:116 1:3:5:126
1:3:6:136 2:3:5:143 0:1:2:154 2:3:8:162 1:1:1:165 3:4:5:171 3:3:3:178 6:7:9:185
6:8:9:188 6:7:8:193 9:11:12:198 9:11:13:203 7:7:10:208 8:9:10:215 14:14:15:220 11:11:11:224
11:12:12:227 18:18:20:232 21:21:23:235 13:14:16:237 17:17:17:239 22:22:22:241 23:24:25:244 26:26:27:247
26:26:26:247 27:27:28:248 28:29:29:248 27:27:28:250 25:25:26:252 29:29:29:252 29:29:29:253 29:29:30:253
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1478, `routeHits` 227, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 105, `compoundUses` 1472, `installed` 253, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 446, `candidatesTried` 31936.

**DATA-MATCHED** (0.007379700000000071 s)

```text
0:1:4:0 0:1:4:0 1:1:1:0 0:0:2:0 0:1:2:0 0:0:0:0 1:2:2:0 0:0:0:0
0:0:1:0 0:2:2:0 1:2:6:0 1:3:4:0 0:1:3:0 1:1:2:0 1:1:2:0 1:3:5:0
0:2:5:0 2:3:5:0 0:1:2:0 0:1:6:0 0:0:0:0 0:1:2:0 2:2:2:0 1:2:5:0
2:4:5:0 2:3:4:0 1:4:5:0 1:3:5:0 0:0:3:0 0:1:2:0 0:0:2:0 2:2:2:0
0:2:2:0 1:3:6:0 1:1:4:0 0:1:3:0 1:1:1:0 1:2:2:0 0:3:6:0 1:3:7:0
4:5:6:0 2:3:6:0 3:4:5:0 2:2:4:0 1:2:4:0 1:1:1:0 1:3:4:0 2:3:6:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1478, `routeHits` 227, `blocked` 392, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12544.

**BEST-FIXED** (0.012103700000000004 s)

```text
1:1:1:0 0:1:4:0 0:0:0:0 0:2:3:0 1:2:3:0 0:0:1:0 0:0:1:0 0:1:2:0
1:1:1:0 0:1:3:0 0:1:7:0 1:2:5:0 0:1:1:0 1:1:2:0 1:1:5:0 1:2:5:0
4:5:6:0 1:3:4:0 2:2:3:0 0:0:4:0 0:0:1:0 0:1:3:0 2:2:3:0 1:2:4:0
1:2:6:0 3:5:8:0 2:2:4:0 0:0:3:0 0:2:3:0 2:2:6:0 0:1:3:0 0:2:3:0
2:3:4:0 3:5:6:0 1:2:4:0 0:0:2:0 0:2:5:0 0:0:0:0 1:3:5:0 2:4:7:0
2:3:6:0 2:2:5:0 1:1:3:0 0:1:2:0 0:1:1:0 2:4:6:0 2:6:8:0 0:3:4:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1478, `routeHits` 227, `blocked` 392, `ambiguous` 1536, `fixedChanged` 910, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12544.

**SHUFFLE-PROC** (0.010894499999999994 s)

```text
0:1:4:8 0:1:4:15 1:1:1:24 0:0:2:32 0:1:2:41 0:0:0:52 1:2:2:57 0:0:0:67
0:0:1:76 0:2:2:81 1:2:6:91 1:3:4:97 0:1:3:109 1:1:2:118 1:1:2:126 1:3:5:135
0:2:5:146 2:3:5:150 0:1:2:159 0:1:6:165 0:0:0:171 0:1:2:180 2:2:2:184 1:2:5:190
2:3:5:199 2:2:3:207 0:4:5:211 1:3:5:217 2:2:5:221 0:1:2:225 1:1:3:227 1:2:2:233
0:2:2:237 1:3:5:243 1:2:5:243 0:1:3:244 2:3:3:244 2:3:3:246 2:3:6:248 3:5:8:251
1:6:7:252 2:3:6:252 2:5:5:252 0:2:4:254 0:1:3:254 2:2:3:254 3:4:6:254 2:3:6:254
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1478, `routeHits` 227, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 53, `compoundUses` 0, `installed` 1006, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 47, `moved` 7905, `changedReads` 4262, `completed` 511, `candidatesTried` 33120.

**WIPE-PROC** (0.0075738000000000055 s)

```text
0:1:4:8 0:1:4:17 1:1:1:27 0:0:2:35 0:1:2:6 0:0:0:17 1:2:2:21 0:0:0:28
0:0:1:13 0:2:2:18 1:2:6:27 1:3:4:32 0:1:3:9 1:1:2:20 1:1:2:26 1:3:5:36
0:2:5:11 2:3:5:20 0:1:2:34 0:1:6:42 0:0:0:8 0:1:2:18 2:2:2:26 1:2:5:39
2:4:5:10 2:3:4:21 1:4:5:27 1:3:5:36 0:0:3:5 0:1:2:8 0:0:2:15 2:2:2:21
0:2:2:5 1:3:6:10 1:1:4:16 0:1:3:21 1:1:1:9 1:2:2:18 0:3:6:27 1:3:7:35
4:5:6:5 2:3:6:9 3:4:5:14 2:2:4:23 1:2:4:8 1:1:1:13 1:3:4:21 2:3:6:28
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1478, `routeHits` 227, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 10, `compoundUses` 2, `installed` 376, `afterWipe` 341, `wipes` 11, `erased` 348, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12992.

**ROOT-ONLY** (0.007363699999999995 s)

```text
0:1:4:8 0:1:4:17 1:1:1:25 0:0:2:33 0:1:2:39 0:0:0:49 1:2:2:53 0:0:0:58
0:0:1:64 0:2:2:66 1:2:6:71 2:4:5:73 0:1:3:80 1:1:2:89 1:1:2:94 1:3:5:100
0:2:5:107 2:3:5:112 0:1:2:122 1:2:7:126 0:0:0:130 1:2:3:134 3:3:3:138 1:2:5:147
4:6:7:150 2:3:4:157 6:8:9:159 2:4:6:162 2:2:5:165 2:3:4:166 2:2:4:169 5:5:5:172
1:3:3:173 2:4:7:175 5:5:7:178 1:2:4:181 6:6:6:184 7:8:8:187 5:8:11:192 4:6:8:197
11:12:13:198 6:7:9:199 7:8:9:200 6:6:8:202 9:9:11:204 9:9:9:205 5:7:8:208 10:11:13:209
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1478, `routeHits` 227, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 209, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 98, `candidatesTried` 12544.

</details>

<details>
<summary>World 7910: generations, timing and all intervention counters</summary>

Tape SHA-256: `3259769b49a1e3d75d7b9c7b04285288c83be14898b5fa6a30864220a1518795`. Ordered FULL-publication SHA-256: `b6af223f580cc9c913b39b897052f93fcf9d958f091778c1b2e69f5093a5ddec`. Both match in every arm.

**FULL** (0.012887100000000032 s)

```text
1:2:3:7 2:2:5:20 0:1:2:27 0:2:4:39 1:3:6:45 1:1:3:50 1:1:4:56 1:2:2:61
3:6:6:67 0:0:2:75 1:2:3:83 0:1:3:90 0:1:4:101 2:4:4:113 1:2:5:124 2:2:3:133
0:1:3:141 3:4:8:150 1:2:2:158 5:10:10:164 3:4:5:173 5:5:7:179 5:6:9:185 9:9:10:189
6:7:9:198 8:9:12:203 11:11:14:209 9:9:10:214 17:17:18:220 15:15:19:221 14:15:16:223 15:16:16:225
17:17:20:228 19:19:19:231 18:18:18:233 20:20:20:234 16:16:16:236 17:17:17:242 24:25:25:246 20:21:22:246
22:23:23:249 27:27:28:249 28:28:29:250 27:27:27:250 30:30:30:250 31:31:31:250 26:27:27:250 27:27:28:250
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1481, `routeHits` 200, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 101, `compoundUses` 1555, `installed` 250, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 479, `candidatesTried` 31712.

**DATA-MATCHED** (0.007650800000000004 s)

```text
1:2:3:0 2:2:5:0 0:1:2:0 0:2:4:0 1:3:6:0 1:1:3:0 1:1:4:0 1:2:2:0
3:6:6:0 0:0:2:0 1:2:3:0 0:1:3:0 0:1:4:0 0:2:2:0 1:2:5:0 2:2:3:0
0:1:3:0 1:2:6:0 1:2:2:0 3:8:8:0 0:1:2:0 1:1:3:0 1:2:5:0 1:1:4:0
1:2:4:0 1:2:5:0 1:1:5:0 1:1:2:0 1:1:3:0 1:1:6:0 0:2:3:0 1:2:2:0
2:2:6:0 5:6:7:0 3:4:6:0 0:0:1:0 2:2:2:0 0:0:1:0 1:3:4:0 1:2:4:0
0:2:2:0 1:1:3:0 2:3:4:0 1:2:8:0 0:1:4:0 1:4:5:0 2:3:4:0 0:1:4:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1481, `routeHits` 200, `blocked` 366, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 11712.

**BEST-FIXED** (0.012246499999999855 s)

```text
1:2:5:0 0:0:1:0 0:1:3:0 0:4:6:0 0:0:3:0 0:0:3:0 1:1:3:0 1:1:1:0
1:3:4:0 0:0:1:0 0:2:4:0 1:2:4:0 3:6:7:0 1:3:3:0 1:1:5:0 0:1:3:0
1:2:3:0 0:0:4:0 1:1:1:0 1:2:7:0 0:1:2:0 0:1:3:0 3:3:6:0 0:1:1:0
0:0:4:0 1:1:2:0 1:1:3:0 2:2:2:0 2:2:4:0 1:4:8:0 1:1:3:0 2:4:4:0
0:2:4:0 4:5:8:0 1:3:5:0 2:3:3:0 0:2:4:0 0:0:1:0 0:0:1:0 0:0:3:0
1:1:2:0 1:3:5:0 2:3:4:0 1:2:5:0 0:0:5:0 1:5:7:0 0:2:3:0 0:3:6:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1481, `routeHits` 200, `blocked` 366, `ambiguous` 1536, `fixedChanged` 890, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 11712.

**SHUFFLE-PROC** (0.0111570999999999 s)

```text
1:2:3:7 2:2:5:19 0:1:2:25 0:2:4:33 1:3:6:37 1:1:3:42 1:1:4:50 1:2:2:62
3:6:6:70 0:0:2:74 1:2:3:83 0:1:3:91 0:1:4:100 0:2:2:109 1:2:5:123 1:2:3:128
0:1:3:135 1:2:6:144 1:2:2:157 3:8:8:166 1:2:3:175 1:1:3:178 1:2:5:183 2:2:5:188
1:2:4:196 1:2:5:200 1:1:5:202 1:1:2:205 2:2:4:211 1:1:5:215 0:1:3:217 1:2:2:223
1:1:6:227 3:5:7:231 2:3:5:233 0:0:1:237 0:1:1:238 0:0:1:239 3:4:6:239 0:2:4:240
0:2:2:241 0:1:2:243 1:3:4:245 1:3:9:246 2:2:5:247 2:4:4:248 3:5:6:250 0:1:4:250
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1481, `routeHits` 200, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 50, `compoundUses` 0, `installed` 959, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 47, `moved` 7622, `changedReads` 3803, `completed` 408, `candidatesTried` 31360.

**WIPE-PROC** (0.007508199999999988 s)

```text
1:2:3:7 2:2:5:20 0:1:2:27 0:2:4:39 1:3:6:5 1:1:3:10 1:1:4:17 1:2:2:26
3:6:6:6 0:0:2:11 1:2:3:19 0:1:3:29 0:1:4:10 0:2:2:15 1:2:5:27 2:2:3:34
0:1:3:6 1:2:6:18 1:2:2:21 3:8:8:27 0:1:2:9 1:1:3:14 1:2:5:20 1:1:4:28
1:2:4:9 1:2:5:16 1:1:5:26 1:1:2:34 1:1:3:11 1:1:6:21 0:2:3:31 1:2:2:39
2:2:6:11 5:6:7:17 3:4:6:24 0:0:1:29 2:2:2:5 0:0:1:16 1:3:4:28 1:2:4:35
0:2:2:5 1:1:3:12 2:3:4:20 1:2:8:28 0:1:4:9 1:4:5:15 2:3:4:23 0:1:4:24
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1481, `routeHits` 200, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 11, `compoundUses` 0, `installed` 372, `afterWipe` 333, `wipes` 11, `erased` 348, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12320.

**ROOT-ONLY** (0.0074608000000000625 s)

```text
1:2:3:7 2:2:5:20 0:1:2:26 0:2:4:35 1:3:6:40 1:1:3:43 1:1:4:48 1:2:2:54
3:6:6:60 0:0:2:65 1:2:3:71 0:1:3:78 0:1:4:87 0:2:2:92 1:2:5:100 2:2:3:105
0:1:3:109 2:3:7:114 1:2:2:117 4:9:9:122 2:3:4:128 2:2:4:131 1:2:5:134 2:2:5:138
2:3:5:146 1:2:5:150 2:2:5:154 3:3:4:158 3:3:5:161 2:2:7:167 2:4:5:170 3:4:4:171
5:5:9:173 8:8:8:174 5:6:7:179 5:5:5:180 6:6:6:181 4:4:5:186 4:6:7:189 5:6:8:190
4:6:6:192 5:5:6:194 6:7:8:196 5:6:9:199 9:10:12:199 13:15:15:200 6:7:8:203 4:5:7:203
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1481, `routeHits` 200, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 203, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 94, `candidatesTried` 11712.

</details>

<details>
<summary>World 7911: generations, timing and all intervention counters</summary>

Tape SHA-256: `080317ec2895ae1c8c6965de12ee1ff69aa34818d9422ad9b93b9fb63619ebc3`. Ordered FULL-publication SHA-256: `05b1200458c71a4c5631b8afa5eec87be6e7f222085a09883ae27cfbebcf467b`. Both match in every arm.

**FULL** (0.0093436999999999 s)

```text
3:4:6:6 1:2:3:16 2:4:5:27 2:2:4:35 0:1:2:40 1:4:6:43 2:2:4:55 3:4:8:66
0:1:2:71 0:4:5:75 0:0:1:80 1:1:4:89 2:2:4:93 3:3:5:100 1:3:3:101 3:3:5:105
1:2:5:117 0:2:4:124 0:0:0:133 0:2:2:142 1:1:4:152 5:5:7:157 5:7:8:165 4:7:9:173
5:5:7:181 6:8:8:184 9:10:11:188 8:8:10:194 8:8:10:199 6:7:9:203 9:9:11:207 11:11:12:212
12:12:15:215 14:15:19:217 9:9:10:219 19:19:19:222 13:13:13:228 18:19:19:231 15:15:17:236 21:21:21:238
23:24:24:239 25:25:26:241 24:24:25:244 23:23:23:246 26:26:27:246 25:26:26:247 24:24:24:248 26:26:26:248
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1496, `routeHits` 218, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 104, `compoundUses` 1373, `installed` 248, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 380, `candidatesTried` 28352.

**DATA-MATCHED** (0.0077481000000000225 s)

```text
3:4:6:0 1:2:3:0 2:4:5:0 2:2:4:0 0:1:2:0 1:4:6:0 2:2:4:0 3:4:8:0
0:1:2:0 0:4:5:0 0:0:1:0 0:0:3:0 2:2:4:0 3:3:5:0 1:3:3:0 3:3:5:0
0:1:4:0 0:2:4:0 0:0:0:0 0:2:2:0 1:1:4:0 2:2:4:0 1:3:4:0 1:5:7:0
0:0:4:0 0:3:3:0 1:2:3:0 2:2:4:0 0:2:4:0 0:1:4:0 2:2:5:0 3:3:4:0
1:1:6:0 2:3:7:0 1:1:2:0 2:4:5:0 0:0:0:0 3:4:6:0 0:0:4:0 0:0:1:0
0:2:4:0 1:3:4:0 2:3:6:0 0:0:2:0 1:1:4:0 1:3:5:0 2:2:3:0 2:3:5:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1496, `routeHits` 218, `blocked` 370, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 11840.

**BEST-FIXED** (0.01200850000000014 s)

```text
0:1:2:0 1:2:3:0 4:6:9:0 1:2:4:0 0:0:1:0 1:2:5:0 0:0:2:0 2:4:5:0
2:4:5:0 1:2:3:0 1:1:1:0 0:5:7:0 1:3:3:0 0:1:3:0 1:3:4:0 1:2:3:0
0:1:4:0 1:1:3:0 0:0:1:0 1:3:3:0 3:4:5:0 2:3:8:0 1:1:3:0 1:4:7:0
0:1:1:0 2:4:6:0 0:1:3:0 2:4:8:0 2:2:8:0 1:2:5:0 0:3:3:0 3:4:7:0
1:2:4:0 1:2:4:0 2:2:2:0 0:0:4:0 0:0:2:0 2:4:7:0 0:0:3:0 0:0:0:0
1:2:3:0 0:1:2:0 1:1:4:0 1:2:3:0 0:0:1:0 1:2:4:0 0:2:5:0 0:1:1:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1496, `routeHits` 218, `blocked` 370, `ambiguous` 1536, `fixedChanged` 879, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 11840.

**SHUFFLE-PROC** (0.01095010000000002 s)

```text
3:4:6:6 1:2:3:15 2:4:5:20 2:2:4:26 0:1:2:30 1:4:6:33 2:2:4:43 3:4:8:54
0:1:2:62 0:4:5:67 0:0:1:74 0:0:3:80 2:2:4:85 3:3:5:92 1:3:3:96 3:3:5:100
0:1:4:108 0:2:4:119 0:0:0:126 0:2:2:131 1:1:4:138 2:2:4:142 1:3:4:149 1:5:6:154
0:0:4:163 0:3:3:171 1:2:3:172 2:2:4:176 0:2:4:186 0:1:4:193 3:3:6:198 3:3:4:203
0:0:5:206 2:3:7:210 1:1:2:214 2:5:6:216 1:1:1:222 2:4:6:226 0:0:4:228 1:1:1:229
0:2:4:232 1:2:3:233 2:3:4:233 0:0:2:234 1:2:5:236 1:3:5:237 2:2:2:237 2:3:6:239
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1496, `routeHits` 218, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 38, `compoundUses` 0, `installed` 792, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 47, `moved` 6778, `changedReads` 2881, `completed` 272, `candidatesTried` 26208.

**WIPE-PROC** (0.008108799999999973 s)

```text
3:4:6:6 1:2:3:16 2:4:5:27 2:2:4:35 0:1:2:5 1:4:6:8 2:2:4:19 3:4:8:30
0:1:2:8 0:4:5:13 0:0:1:18 0:0:3:26 2:2:4:3 3:3:5:10 1:3:3:16 3:3:5:18
0:1:4:8 0:2:4:15 0:0:0:24 0:2:2:33 1:1:4:8 2:2:4:16 1:3:4:22 1:5:7:28
0:0:4:7 0:3:3:14 1:2:3:23 2:2:4:30 0:2:4:11 0:1:4:17 2:2:5:24 3:3:4:31
1:1:6:13 2:3:7:20 1:1:2:31 2:4:5:44 0:0:0:5 3:4:6:12 0:0:4:18 0:0:1:24
0:2:4:10 1:3:4:16 2:3:6:25 0:0:2:31 1:1:4:13 1:3:5:19 2:2:3:26 2:3:5:38
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1496, `routeHits` 218, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 14, `compoundUses` 2, `installed` 368, `afterWipe` 333, `wipes` 11, `erased` 330, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12608.

**ROOT-ONLY** (0.007385700000000043 s)

```text
3:4:6:6 1:2:3:15 2:4:5:21 2:2:4:27 0:1:2:31 1:4:6:34 2:2:4:45 3:4:8:55
0:1:2:60 0:4:5:64 0:0:1:68 0:0:3:76 2:2:4:77 3:3:5:83 1:3:3:85 3:3:5:86
0:1:4:93 0:2:4:98 0:0:0:104 0:2:2:108 1:1:4:113 2:2:4:118 1:3:4:122 1:5:7:125
2:2:5:128 2:5:5:130 1:2:3:136 3:3:5:137 1:3:5:141 3:4:7:144 2:2:5:148 5:5:6:150
3:3:8:155 4:5:9:157 1:1:2:162 4:5:6:168 2:2:2:171 6:7:9:174 2:2:6:176 6:6:7:181
5:7:8:183 9:11:12:185 8:8:11:188 1:1:3:191 9:9:10:193 8:10:11:194 8:8:8:196 11:11:13:196
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1496, `routeHits` 218, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 196, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 83, `candidatesTried` 11840.

</details>

<details>
<summary>World 7912: generations, timing and all intervention counters</summary>

Tape SHA-256: `b217e12843470382004256a699780068e045bf2362cf5032985d20e1751d038f`. Ordered FULL-publication SHA-256: `86f2d90c7a43b354a77c6445f51d8a6fb00526113058aeb301b367ff8f27e8ac`. Both match in every arm.

**FULL** (0.009576299999999947 s)

```text
2:2:5:9 0:1:4:17 1:2:5:28 0:2:7:33 1:2:4:42 0:1:2:48 0:3:3:57 2:4:7:63
2:3:3:73 0:0:2:80 0:0:0:87 0:0:7:96 1:2:5:101 0:2:3:105 0:1:3:118 0:1:1:125
1:2:4:133 1:5:6:145 3:4:8:150 2:4:7:158 2:6:7:164 7:7:8:177 2:4:9:186 1:2:3:193
5:6:8:203 12:12:12:209 10:11:11:215 14:14:16:217 11:15:16:221 15:17:17:224 17:19:19:226 16:16:17:230
16:16:18:232 21:21:21:235 18:18:20:237 19:19:20:238 21:21:22:239 22:22:22:241 16:16:18:241 24:24:24:242
21:22:22:242 21:21:21:244 27:27:27:244 23:23:23:245 24:24:24:246 25:25:25:247 27:28:29:247 26:26:26:248
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1478, `routeHits` 247, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 87, `compoundUses` 1311, `installed` 248, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 449, `candidatesTried` 32096.

**DATA-MATCHED** (0.012480400000000145 s)

```text
2:2:5:0 0:1:4:0 1:2:5:0 0:2:7:0 1:2:4:0 0:1:2:0 0:3:3:0 2:4:7:0
2:3:3:0 0:0:2:0 0:0:0:0 0:0:7:0 1:2:5:0 0:2:3:0 0:1:3:0 0:1:1:0
1:2:4:0 0:4:5:0 1:2:6:0 1:3:6:0 1:5:6:0 1:1:2:0 0:3:8:0 0:1:2:0
2:3:5:0 4:4:5:0 1:4:5:0 1:1:5:0 2:6:7:0 0:3:6:0 6:8:9:0 0:0:3:0
0:1:3:0 2:2:4:0 2:2:7:0 6:8:9:0 2:3:6:0 1:1:4:0 1:1:4:0 2:2:3:0
0:1:2:0 2:3:3:0 0:0:0:0 2:2:4:0 2:4:7:0 0:1:1:0 0:1:4:0 0:0:0:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1478, `routeHits` 247, `blocked` 415, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 13280.

**BEST-FIXED** (0.013274599999999965 s)

```text
2:5:7:0 0:1:3:0 1:2:3:0 0:0:1:0 2:2:3:0 3:4:4:0 2:5:7:0 2:5:8:0
0:1:1:0 0:1:2:0 0:0:0:0 0:0:2:0 1:1:4:0 2:2:3:0 1:1:6:0 0:0:1:0
1:2:4:0 2:4:10:0 2:4:5:0 0:1:4:0 2:2:4:0 1:1:1:0 3:3:7:0 1:1:3:0
0:1:5:0 0:0:2:0 1:3:7:0 0:3:5:0 1:2:7:0 1:1:7:0 2:3:4:0 0:0:1:0
2:2:3:0 1:3:6:0 2:3:8:0 1:3:6:0 1:1:3:0 0:1:3:0 1:2:5:0 1:1:4:0
1:1:1:0 2:5:6:0 2:3:7:0 0:1:3:0 0:1:3:0 0:0:2:0 0:1:2:0 0:2:3:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1478, `routeHits` 247, `blocked` 415, `ambiguous` 1536, `fixedChanged` 874, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 13280.

**SHUFFLE-PROC** (0.010743200000000116 s)

```text
2:2:5:9 0:1:4:16 1:2:5:27 0:2:7:32 1:2:4:41 0:1:2:48 0:3:3:55 2:4:7:62
2:3:3:72 0:0:2:77 0:0:0:80 0:0:7:88 1:2:5:95 0:2:3:102 0:1:3:109 0:1:1:114
1:2:4:123 0:4:5:131 1:2:6:138 1:3:6:147 1:5:6:151 1:1:2:158 0:3:8:168 0:1:2:174
1:2:4:182 4:4:5:188 1:4:5:193 1:1:5:199 3:7:8:205 0:3:6:206 4:7:8:210 1:1:3:214
0:0:1:218 1:2:4:221 2:3:7:226 2:8:9:229 3:5:8:231 1:2:5:233 1:1:4:235 0:1:2:236
1:2:3:237 2:2:2:240 1:1:1:242 1:2:4:242 2:5:7:243 2:2:2:244 2:3:4:245 2:2:2:247
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1478, `routeHits` 247, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 38, `compoundUses` 0, `installed` 912, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 47, `moved` 7315, `changedReads` 3462, `completed` 340, `candidatesTried` 29856.

**WIPE-PROC** (0.0075009999999999764 s)

```text
2:2:5:9 0:1:4:17 1:2:5:28 0:2:7:33 1:2:4:10 0:1:2:17 0:3:3:27 2:4:7:33
2:3:3:10 0:0:2:16 0:0:0:22 0:0:7:32 1:2:5:6 0:2:3:13 0:1:3:23 0:1:1:35
1:2:4:6 0:4:5:18 1:2:6:27 1:3:6:35 1:5:6:7 1:1:2:19 0:3:8:29 0:1:2:36
2:3:5:16 4:4:5:23 1:4:5:33 1:1:5:39 2:6:7:14 0:3:6:25 6:8:9:36 0:0:3:43
0:1:3:9 2:2:4:14 2:2:7:24 6:8:9:37 2:3:6:7 1:1:4:15 1:1:4:24 2:2:3:32
0:1:2:7 2:3:3:12 0:0:0:27 2:2:4:35 2:4:7:9 0:1:1:19 0:1:4:25 0:0:0:33
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1478, `routeHits` 247, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 16, `compoundUses` 3, `installed` 423, `afterWipe` 390, `wipes` 11, `erased` 390, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 14240.

**ROOT-ONLY** (0.007683700000000044 s)

```text
2:2:5:9 0:1:4:17 1:2:5:28 0:2:7:33 1:2:4:41 0:1:2:46 0:3:3:52 2:4:7:55
2:3:3:63 0:0:2:67 0:0:0:72 0:0:7:80 1:2:5:84 0:2:3:89 0:1:3:95 0:1:1:101
1:2:4:105 0:4:5:115 1:2:6:119 1:3:6:126 1:5:6:131 2:2:3:141 0:3:8:146 1:2:3:149
2:3:5:158 6:6:7:161 3:5:6:165 2:2:6:166 3:7:8:171 1:4:7:175 10:12:13:180 3:3:5:180
5:6:8:183 9:9:10:185 3:3:8:187 8:9:10:191 9:10:13:194 5:5:7:196 3:3:6:197 11:11:11:199
7:8:9:200 7:8:8:201 5:5:5:202 4:4:5:202 10:12:14:205 8:8:8:206 10:11:13:207 11:11:11:209
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1478, `routeHits` 247, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 209, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 115, `candidatesTried` 13280.

</details>

<details>
<summary>World 7913: generations, timing and all intervention counters</summary>

Tape SHA-256: `742d10dbf80a0c5337a0d6df10fe0cfea7757014de0a3e7a8d7152e9189da1fe`. Ordered FULL-publication SHA-256: `77038919345a6aeeaabad289b2d75e6c1b4116c641bf0909a4768ac0515a75c0`. Both match in every arm.

**FULL** (0.009256900000000087 s)

```text
1:2:6:9 1:5:6:15 1:1:3:22 0:2:2:25 0:1:3:32 0:0:3:39 2:4:7:48 1:2:3:55
1:2:5:63 0:2:3:73 1:2:3:83 1:1:3:92 0:1:1:94 0:2:6:100 0:1:4:106 0:4:4:117
2:2:7:127 0:0:4:133 0:4:6:138 0:0:3:143 0:1:3:151 3:3:6:155 2:3:6:165 1:1:1:173
3:3:5:182 3:6:7:185 7:7:7:192 6:6:7:197 4:4:4:202 9:11:14:206 10:10:11:210 11:11:13:212
10:11:11:217 16:16:17:220 14:14:15:223 17:18:20:225 11:11:11:226 13:14:15:231 20:21:22:234 18:19:20:235
15:16:16:239 18:18:19:242 21:21:21:243 22:22:23:244 20:21:21:246 26:26:26:249 28:28:28:250 28:29:29:252
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1491, `routeHits` 237, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 110, `compoundUses` 1384, `installed` 252, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 342, `candidatesTried` 28928.

**DATA-MATCHED** (0.007253399999999828 s)

```text
1:2:6:0 1:5:6:0 1:1:3:0 0:2:2:0 0:1:3:0 0:0:3:0 2:4:7:0 1:2:3:0
1:2:5:0 0:2:3:0 1:2:3:0 1:1:3:0 0:1:1:0 0:2:6:0 0:1:4:0 0:4:4:0
1:1:6:0 0:0:4:0 0:4:6:0 0:0:3:0 0:1:3:0 2:2:5:0 0:1:4:0 1:1:1:0
0:0:2:0 1:4:5:0 2:2:3:0 1:1:3:0 0:0:1:0 0:2:5:0 0:0:2:0 3:3:5:0
1:2:5:0 2:4:5:0 0:0:3:0 3:4:6:0 0:1:3:0 0:1:4:0 1:2:5:0 2:3:6:0
2:3:4:0 0:0:1:0 1:1:2:0 1:2:6:0 0:1:2:0 1:2:5:0 0:0:3:0 3:6:6:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1491, `routeHits` 237, `blocked` 399, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12768.

**BEST-FIXED** (0.011659199999999828 s)

```text
0:1:5:0 0:0:2:0 0:2:3:0 2:2:5:0 1:4:5:0 1:2:2:0 3:5:8:0 2:2:3:0
0:2:6:0 1:2:5:0 0:2:4:0 0:2:4:0 1:2:4:0 1:1:5:0 1:2:7:0 1:2:4:0
2:4:6:0 0:0:3:0 1:1:2:0 2:2:3:0 1:2:3:0 0:1:2:0 1:4:6:0 2:3:4:0
3:4:4:0 0:0:2:0 1:1:1:0 0:0:2:0 0:2:3:0 1:1:5:0 2:2:4:0 2:3:8:0
1:2:6:0 0:0:2:0 1:2:2:0 1:4:5:0 0:3:5:0 0:0:3:0 1:1:4:0 0:0:1:0
1:3:3:0 1:2:4:0 0:1:2:0 0:1:3:0 2:3:5:0 2:3:7:0 1:1:3:0 0:1:3:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1491, `routeHits` 237, `blocked` 399, `ambiguous` 1536, `fixedChanged` 864, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12768.

**SHUFFLE-PROC** (0.010813200000000052 s)

```text
1:2:6:9 1:5:6:15 1:1:3:22 0:2:2:28 0:1:3:35 0:0:3:43 2:4:7:53 1:2:3:60
1:2:5:67 0:2:3:75 1:2:3:84 1:1:3:91 0:1:1:97 0:2:6:103 0:1:4:111 0:4:4:120
1:1:6:132 0:0:4:140 0:4:6:147 0:0:3:154 0:1:3:158 2:2:5:165 0:1:4:170 1:1:1:176
0:0:2:180 1:4:5:185 1:2:3:192 1:1:3:200 0:0:1:204 0:2:5:209 2:2:4:213 3:3:6:217
2:4:7:222 1:3:4:225 1:1:4:230 2:3:6:233 1:2:4:237 1:2:5:239 2:4:5:240 3:4:7:244
2:3:5:246 2:2:3:248 1:2:2:248 0:1:5:248 0:1:2:248 1:2:4:248 1:1:3:248 0:6:6:248
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1491, `routeHits` 237, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 45, `compoundUses` 0, `installed` 896, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 47, `moved` 7420, `changedReads` 3681, `completed` 389, `candidatesTried` 29984.

**WIPE-PROC** (0.007492199999999912 s)

```text
1:2:6:9 1:5:6:15 1:1:3:22 0:2:2:25 0:1:3:6 0:0:3:15 2:4:7:25 1:2:3:31
1:2:5:7 0:2:3:14 1:2:3:19 1:1:3:28 0:1:1:6 0:2:6:10 0:1:4:17 0:4:4:24
1:1:6:11 0:0:4:18 0:4:6:24 0:0:3:32 0:1:3:8 2:2:5:16 0:1:4:22 1:1:1:30
0:0:2:11 1:4:5:17 2:2:3:22 1:1:3:30 0:0:1:9 0:2:5:24 0:0:2:31 3:3:5:38
1:2:5:11 2:4:5:19 0:0:3:32 3:4:6:39 0:1:3:5 0:1:4:16 1:2:5:24 2:3:6:33
2:3:4:11 0:0:1:18 1:1:2:28 1:2:6:38 0:1:2:9 1:2:5:15 0:0:3:24 3:6:6:32
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1491, `routeHits` 237, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 5, `compoundUses` 0, `installed` 380, `afterWipe` 355, `wipes` 11, `erased` 348, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 13184.

**ROOT-ONLY** (0.00767859999999996 s)

```text
1:2:6:9 1:5:6:15 1:1:3:21 0:2:2:24 0:1:3:29 0:0:3:37 2:4:7:47 1:2:3:52
1:2:5:59 0:2:3:66 1:2:3:71 1:1:3:76 0:1:1:79 0:2:6:80 0:1:4:84 0:4:4:89
1:1:6:97 0:0:4:103 0:4:6:106 0:0:3:110 0:1:3:115 3:3:6:119 1:2:5:123 1:1:1:126
0:0:2:134 1:4:5:136 3:3:4:137 2:2:3:142 0:0:1:145 1:3:6:153 3:3:4:156 4:4:6:157
4:5:6:160 4:5:6:161 2:2:5:170 4:5:7:172 2:3:5:174 4:5:7:178 5:6:9:179 6:7:9:181
3:4:5:186 2:2:3:188 4:4:5:189 7:7:10:191 8:9:9:193 3:4:7:193 4:4:6:195 6:9:9:195
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1491, `routeHits` 237, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 195, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 62, `candidatesTried` 12768.

</details>

<details>
<summary>World 7914: generations, timing and all intervention counters</summary>

Tape SHA-256: `f366b3864b204b6a333b6e40354af3e7f5fe49ec40978ccba193d86fcfe8fa54`. Ordered FULL-publication SHA-256: `9cf3f508ca1520fd331b9f547d42bf7062df54b629de34f605926413b86864d9`. Both match in every arm.

**FULL** (0.008880599999999959 s)

```text
0:0:2:9 1:4:5:19 0:0:2:29 0:1:5:37 0:1:3:44 3:3:7:51 0:0:2:64 1:1:2:74
0:2:4:78 2:2:5:88 1:1:2:93 1:2:5:100 1:2:5:109 1:1:7:120 1:3:5:127 2:2:3:136
1:1:2:140 0:1:5:144 1:1:3:151 4:5:7:159 3:4:6:166 3:3:4:173 6:6:9:180 3:4:7:182
6:7:7:187 5:6:9:192 6:7:8:197 9:10:12:200 8:9:11:205 13:13:15:212 16:17:18:217 14:14:15:220
12:14:17:225 14:16:17:226 9:9:10:230 16:19:19:232 20:22:25:234 16:16:17:234 13:13:14:237 19:20:20:239
23:24:24:242 22:23:23:245 22:22:23:246 25:25:26:247 30:30:30:247 25:27:27:248 23:23:23:248 26:26:26:249
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1488, `routeHits` 208, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 113, `compoundUses` 1638, `installed` 249, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 392, `candidatesTried` 31424.

**DATA-MATCHED** (0.007334599999999909 s)

```text
0:0:2:0 1:4:5:0 0:0:2:0 0:1:5:0 0:1:3:0 3:3:7:0 0:0:2:0 1:1:2:0
0:2:4:0 1:1:4:0 1:1:2:0 1:2:5:0 1:2:5:0 1:1:7:0 1:3:5:0 1:1:2:0
1:1:2:0 0:1:5:0 0:0:2:0 3:4:6:0 1:2:4:0 2:2:3:0 1:1:4:0 1:2:6:0
1:4:4:0 0:1:5:0 0:2:3:0 3:4:7:0 1:2:4:0 2:2:5:0 2:3:8:0 0:0:3:0
1:4:7:0 1:4:6:0 2:2:3:0 0:4:5:0 0:2:5:0 1:1:2:0 0:1:2:0 0:2:2:0
2:3:5:0 2:3:3:0 1:1:2:0 0:0:5:0 2:4:7:0 0:3:5:0 0:1:3:0 1:2:2:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1488, `routeHits` 208, `blocked` 374, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 11968.

**BEST-FIXED** (0.011882400000000189 s)

```text
3:5:5:0 2:4:6:0 0:1:7:0 1:1:4:0 0:2:4:0 2:5:6:0 0:0:1:0 1:1:4:0
0:0:4:0 0:3:7:0 0:2:2:0 3:4:5:0 0:1:2:0 2:2:4:0 1:1:7:0 0:3:3:0
1:2:6:0 2:3:3:0 0:1:2:0 1:4:7:0 1:1:6:0 0:1:1:0 1:1:3:0 1:4:6:0
1:2:3:0 0:0:4:0 3:3:4:0 0:0:3:0 0:1:3:0 2:2:5:0 0:1:2:0 0:0:2:0
0:0:3:0 2:4:6:0 1:1:2:0 1:3:6:0 1:1:5:0 1:2:4:0 1:3:5:0 1:1:1:0
0:2:3:0 2:3:5:0 1:1:3:0 1:1:4:0 1:1:4:0 1:2:4:0 0:0:7:0 2:4:4:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1488, `routeHits` 208, `blocked` 374, `ambiguous` 1536, `fixedChanged` 859, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 11968.

**SHUFFLE-PROC** (0.01063650000000007 s)

```text
0:0:2:9 1:4:5:19 0:0:2:30 0:1:5:38 0:1:3:46 3:3:7:52 0:0:2:57 1:1:2:65
0:2:4:76 1:1:4:85 1:1:2:87 1:2:5:96 1:2:5:102 1:1:7:110 1:3:5:113 1:1:2:120
1:1:2:126 0:1:5:132 0:0:2:141 3:4:6:151 1:2:4:161 2:2:3:172 1:1:4:179 1:2:6:185
1:4:4:189 0:1:5:192 0:2:3:196 3:4:7:201 1:2:4:211 1:1:5:216 1:2:7:218 2:2:5:222
1:3:7:225 2:5:7:228 1:1:3:233 1:3:6:234 1:2:6:236 1:1:2:240 1:2:3:245 0:0:2:247
1:3:5:248 0:2:2:251 1:2:3:252 0:0:4:252 2:4:7:252 1:2:4:252 2:3:4:254 1:1:1:254
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1488, `routeHits` 208, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 40, `compoundUses` 0, `installed` 953, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 47, `moved` 7617, `changedReads` 3934, `completed` 430, `candidatesTried` 31424.

**WIPE-PROC** (0.007172900000000027 s)

```text
0:0:2:9 1:4:5:19 0:0:2:29 0:1:5:37 0:1:3:10 3:3:7:16 0:0:2:24 1:1:2:31
0:2:4:8 1:1:4:18 1:1:2:22 1:2:5:30 1:2:5:8 1:1:7:15 1:3:5:19 1:1:2:26
1:1:2:8 0:1:5:11 0:0:2:22 3:4:6:31 1:2:4:6 2:2:3:13 1:1:4:25 1:2:6:35
1:4:4:6 0:1:5:17 0:2:3:25 3:4:7:32 1:2:4:5 2:2:5:12 2:3:8:22 0:0:3:26
1:4:7:10 1:4:6:20 2:2:3:30 0:4:5:38 0:2:5:9 1:1:2:16 0:1:2:25 0:2:2:30
2:3:5:9 2:3:3:15 1:1:2:23 0:0:5:30 2:4:7:6 0:3:5:7 0:1:3:15 1:2:2:19
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1488, `routeHits` 208, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 6, `compoundUses` 1, `installed` 365, `afterWipe` 328, `wipes` 11, `erased` 346, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12416.

**ROOT-ONLY** (0.007611200000000053 s)

```text
0:0:2:9 1:4:5:19 0:0:2:28 0:1:5:35 0:1:3:42 3:3:7:47 0:0:2:55 1:1:2:61
0:2:4:64 1:1:4:72 1:1:2:76 1:2:5:81 1:2:5:86 1:1:7:93 1:3:5:94 1:1:2:100
1:1:2:104 0:1:5:106 0:0:2:110 3:4:6:118 3:4:6:122 2:2:3:126 2:2:5:133 1:2:6:137
2:5:5:141 1:2:6:146 1:2:3:150 5:6:9:151 3:4:6:152 3:3:6:156 4:5:8:160 2:2:5:163
4:7:10:166 3:6:8:168 4:4:5:172 3:7:8:174 2:4:7:177 4:4:5:181 2:3:4:184 5:7:7:188
6:7:9:192 8:9:9:193 8:8:9:195 4:4:9:195 7:9:11:195 4:7:9:195 6:7:8:196 8:9:9:197
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1488, `routeHits` 208, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 197, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 81, `candidatesTried` 11968.

</details>

<details>
<summary>World 7915: generations, timing and all intervention counters</summary>

Tape SHA-256: `8785cc17f1d5a007137db50a0f11f8d818049c757e290e259813d602cea31ca6`. Ordered FULL-publication SHA-256: `10696a5fd9b9f24c230867097905083afcdda64628c10f26067196b036f45459`. Both match in every arm.

**FULL** (0.020488200000000005 s)

```text
4:5:5:8 1:4:6:18 1:3:5:29 0:1:2:35 0:1:5:42 2:3:6:48 0:1:4:58 1:2:5:70
0:1:2:82 0:1:2:96 1:2:3:101 0:2:4:106 0:2:4:114 1:1:4:120 2:4:9:129 3:5:9:137
2:3:5:147 2:3:4:155 4:4:4:163 4:4:5:168 6:7:9:173 5:5:7:178 2:2:3:182 6:7:9:184
3:4:8:189 6:7:8:195 10:10:10:196 7:8:14:200 7:8:11:208 5:5:5:212 11:12:12:213 7:9:12:215
9:11:13:219 15:16:20:221 10:10:11:225 13:13:14:230 19:19:19:235 23:23:23:238 17:17:19:239 23:24:24:240
22:23:23:241 22:23:23:244 24:24:24:244 20:20:21:244 24:26:26:246 26:27:27:246 28:28:28:247 23:24:24:248
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1484, `routeHits` 218, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 105, `compoundUses` 1409, `installed` 248, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 390, `candidatesTried` 31872.

**DATA-MATCHED** (0.007101400000000012 s)

```text
4:5:5:0 1:4:6:0 1:3:5:0 0:1:2:0 0:1:5:0 2:3:6:0 0:1:4:0 1:2:5:0
0:1:2:0 0:1:2:0 1:2:3:0 0:2:4:0 0:2:4:0 1:1:4:0 2:4:9:0 3:5:9:0
0:2:4:0 0:1:2:0 1:1:1:0 1:1:2:0 1:2:4:0 1:1:3:0 1:1:3:0 0:1:3:0
0:1:5:0 2:3:4:0 3:3:5:0 1:2:8:0 1:3:6:0 0:0:0:0 0:1:1:0 0:3:6:0
2:5:7:0 0:2:6:0 0:0:1:0 0:0:1:0 0:2:3:0 0:0:0:0 0:0:5:0 1:3:4:0
0:2:2:0 2:3:4:0 0:2:2:0 1:2:4:0 3:5:5:0 1:3:4:0 1:2:3:0 1:2:4:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1484, `routeHits` 218, `blocked` 387, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12384.

**BEST-FIXED** (0.012233199999999897 s)

```text
0:1:3:0 1:2:2:0 0:3:9:0 1:1:2:0 0:1:3:0 1:1:3:0 0:0:3:0 0:0:2:0
1:1:1:0 1:1:1:0 0:1:2:0 0:1:2:0 0:1:3:0 0:2:5:0 1:2:5:0 1:2:3:0
1:3:6:0 0:1:3:0 1:2:5:0 0:4:5:0 0:1:3:0 3:4:4:0 1:4:6:0 1:2:3:0
3:4:6:0 1:1:5:0 1:2:4:0 3:5:7:0 0:0:5:0 1:2:5:0 0:1:1:0 1:4:6:0
3:5:7:0 1:4:8:0 0:0:2:0 0:2:3:0 2:3:5:0 1:3:3:0 1:1:3:0 2:3:4:0
1:1:4:0 3:4:6:0 1:1:4:0 2:2:5:0 0:1:3:0 0:2:2:0 1:3:3:0 3:3:6:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1484, `routeHits` 218, `blocked` 387, `ambiguous` 1536, `fixedChanged` 901, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12384.

**SHUFFLE-PROC** (0.011148799999999938 s)

```text
4:5:5:8 1:4:6:18 1:3:5:31 0:1:2:38 0:1:5:46 2:3:6:54 0:1:4:61 1:2:5:71
0:1:2:82 0:1:2:90 1:2:3:97 0:2:4:104 0:2:4:115 1:1:4:124 2:4:9:133 3:5:9:139
0:2:4:144 0:1:2:153 1:1:1:160 1:1:2:163 0:1:4:171 1:1:3:175 1:1:3:180 0:1:3:185
0:1:5:190 2:3:4:201 3:3:5:208 1:2:7:216 1:2:4:217 0:0:0:220 2:3:3:223 0:3:6:224
1:4:7:227 0:2:6:231 1:1:2:233 0:0:0:233 0:2:3:233 2:2:2:236 1:1:6:237 1:2:3:237
1:2:2:238 2:3:4:241 1:2:3:242 0:2:4:245 1:3:5:246 1:3:4:246 1:1:3:247 1:1:4:248
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1484, `routeHits` 218, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 58, `compoundUses` 0, `installed` 950, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 47, `moved` 7796, `changedReads` 3938, `completed` 420, `candidatesTried` 31648.

**WIPE-PROC** (0.007042100000000119 s)

```text
4:5:5:8 1:4:6:18 1:3:5:29 0:1:2:35 0:1:5:7 2:3:6:13 0:1:4:23 1:2:5:33
0:1:2:12 0:1:2:20 1:2:3:24 0:2:4:34 0:2:4:5 1:1:4:8 2:4:9:19 3:5:9:28
0:2:4:9 0:1:2:19 1:1:1:26 1:1:2:35 1:2:4:6 1:1:3:15 1:1:3:21 0:1:3:26
0:1:5:10 2:3:4:17 3:3:5:23 1:2:8:25 1:3:6:7 0:0:0:18 0:1:1:26 0:3:6:36
2:5:7:8 0:2:6:17 0:0:1:27 0:0:1:35 0:2:3:8 0:0:0:17 0:0:5:27 1:3:4:32
0:2:2:9 2:3:4:14 0:2:2:19 1:2:4:25 3:5:5:12 1:3:4:17 1:2:3:24 1:2:4:27
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1484, `routeHits` 218, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 10, `compoundUses` 2, `installed` 371, `afterWipe` 336, `wipes` 11, `erased` 344, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12896.

**ROOT-ONLY** (0.007192900000000009 s)

```text
4:5:5:8 1:4:6:18 1:3:5:29 0:1:2:34 0:1:5:41 2:3:6:45 0:1:4:53 1:2:5:62
0:1:2:72 0:1:2:80 1:2:3:83 0:2:4:89 0:2:4:92 1:1:4:93 2:4:9:102 3:5:9:109
0:2:4:116 0:1:2:122 1:1:1:127 1:1:2:132 1:2:4:135 2:2:4:139 1:1:3:140 3:4:6:142
1:2:6:145 2:3:4:148 5:5:7:149 1:2:8:151 2:4:7:153 0:0:0:157 2:3:3:161 2:4:7:164
3:6:8:166 3:5:9:169 2:2:3:175 3:3:4:177 4:6:7:180 6:6:6:183 3:3:8:185 8:9:10:187
1:3:3:190 7:8:9:193 4:6:6:195 8:9:10:199 8:10:10:202 7:8:9:202 7:8:9:203 11:12:14:204
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1484, `routeHits` 218, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 204, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 89, `candidatesTried` 12384.

</details>

<details>
<summary>World 7916: generations, timing and all intervention counters</summary>

Tape SHA-256: `bb8bc64617242d5c603afa51723141081cf161725a8c171738fba0cf2f0756b3`. Ordered FULL-publication SHA-256: `ffc1fad7b3e0ffe8246345078142c513c1e8a2b45410a4999cde9e8de9216d77`. Both match in every arm.

**FULL** (0.008444999999999937 s)

```text
1:1:2:6 0:0:5:14 1:1:3:21 1:1:3:28 0:1:2:39 0:2:4:49 0:0:1:60 1:2:3:67
2:4:8:73 3:3:4:81 3:3:5:92 1:1:2:100 1:1:2:108 3:4:6:111 0:2:3:117 1:2:5:125
1:2:5:133 1:3:8:142 0:2:4:148 2:4:4:158 1:1:2:161 3:4:8:167 7:7:11:175 5:7:12:182
7:8:9:189 5:6:9:196 8:8:10:202 8:8:10:208 8:8:8:213 10:11:12:215 15:17:19:217 13:14:15:222
12:12:12:225 11:11:12:229 16:16:16:233 20:21:22:236 19:19:20:238 19:19:22:239 24:24:24:240 23:23:23:240
23:23:23:243 23:25:25:245 25:25:25:246 28:28:29:247 30:30:30:247 22:22:23:247 28:28:28:247 24:24:25:247
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1483, `routeHits` 231, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 89, `compoundUses` 1290, `installed` 247, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 421, `candidatesTried` 31584.

**DATA-MATCHED** (0.006739900000000034 s)

```text
1:1:2:0 0:0:5:0 1:1:3:0 1:1:3:0 0:1:2:0 0:2:4:0 0:0:1:0 1:2:3:0
2:4:8:0 3:3:4:0 3:3:5:0 1:1:2:0 1:1:2:0 3:4:6:0 0:2:3:0 1:2:5:0
0:1:4:0 1:3:8:0 0:2:4:0 1:3:3:0 0:0:1:0 2:3:7:0 2:2:6:0 1:3:8:0
0:1:2:0 0:1:5:0 1:1:4:0 0:0:2:0 1:1:2:0 2:3:5:0 2:4:7:0 0:1:3:0
0:0:1:0 0:0:1:0 4:5:5:0 1:2:5:0 3:3:5:0 1:1:4:0 2:3:8:0 1:1:3:0
0:0:1:0 0:2:3:0 2:4:7:0 0:2:5:0 4:4:7:0 2:4:9:0 1:2:3:0 1:2:4:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1483, `routeHits` 231, `blocked` 385, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12320.

**BEST-FIXED** (0.011360699999999951 s)

```text
3:3:3:0 0:0:2:0 0:0:2:0 0:0:2:0 1:3:4:0 1:1:2:0 1:3:7:0 2:3:8:0
3:4:6:0 1:1:1:0 1:5:6:0 0:0:1:0 1:2:2:0 1:1:3:0 1:1:5:0 0:1:3:0
0:0:4:0 1:5:8:0 0:1:2:0 1:2:3:0 0:0:1:0 0:1:3:0 4:6:8:0 3:4:6:0
0:1:1:0 1:1:5:0 2:2:3:0 1:1:2:0 1:3:4:0 2:2:5:0 1:2:8:0 1:2:3:0
0:0:1:0 2:3:4:0 1:2:2:0 0:0:5:0 1:2:3:0 0:0:3:0 3:3:5:0 0:1:3:0
2:4:6:0 0:0:1:0 0:2:6:0 0:1:4:0 1:1:4:0 2:3:7:0 0:0:3:0 2:2:3:0
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1483, `routeHits` 231, `blocked` 385, `ambiguous` 1536, `fixedChanged` 880, `compoundFirst` 0, `compoundUses` 0, `installed` 0, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12320.

**SHUFFLE-PROC** (0.010253500000000032 s)

```text
1:1:2:6 0:0:5:15 1:1:3:22 1:1:3:28 0:1:2:39 0:2:4:46 0:0:1:54 1:2:3:63
2:4:8:72 3:3:4:78 3:3:5:85 1:1:2:96 1:1:2:106 3:4:6:109 0:2:3:117 1:2:5:127
0:1:4:141 1:3:8:145 0:2:4:153 1:3:3:158 0:0:1:164 2:3:7:167 1:1:5:172 1:3:8:186
0:1:2:193 0:1:5:199 1:1:4:200 0:0:2:202 1:1:2:209 0:3:5:210 1:3:7:212 0:1:2:214
1:1:2:219 1:1:2:221 2:4:4:225 0:1:5:226 2:2:4:231 1:1:4:233 2:3:8:236 0:0:3:237
1:1:2:241 0:1:2:242 2:4:6:243 1:3:6:246 1:5:8:247 4:7:10:250 0:1:2:250 1:2:5:250
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1483, `routeHits` 231, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 55, `compoundUses` 0, `installed` 905, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 47, `moved` 7513, `changedReads` 3745, `completed` 382, `candidatesTried` 30048.

**WIPE-PROC** (0.007033799999999929 s)

```text
1:1:2:6 0:0:5:14 1:1:3:21 1:1:3:28 0:1:2:11 0:2:4:23 0:0:1:34 1:2:3:44
2:4:8:7 3:3:4:15 3:3:5:23 1:1:2:30 1:1:2:10 3:4:6:15 0:2:3:24 1:2:5:33
0:1:4:5 1:3:8:11 0:2:4:18 1:3:3:28 0:0:1:5 2:3:7:16 2:2:6:27 1:3:8:41
0:1:2:7 0:1:5:12 1:1:4:21 0:0:2:31 1:1:2:12 2:3:5:18 2:4:7:25 0:1:3:32
0:0:1:4 0:0:1:11 4:5:5:20 1:2:5:29 3:3:5:6 1:1:4:13 2:3:8:19 1:1:3:26
0:0:1:7 0:2:3:15 2:4:7:24 0:2:5:32 4:4:7:6 2:4:9:12 1:2:3:21 1:2:4:25
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1483, `routeHits` 231, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 9, `compoundUses` 0, `installed` 379, `afterWipe` 351, `wipes` 11, `erased` 354, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 0, `candidatesTried` 12992.

**ROOT-ONLY** (0.007907999999999901 s)

```text
1:1:2:6 0:0:5:14 1:1:3:21 1:1:3:27 0:1:2:36 0:2:4:46 0:0:1:55 1:2:3:63
2:4:8:69 3:3:4:75 3:3:5:81 1:1:2:87 1:1:2:92 3:4:6:93 0:2:3:97 1:2:5:104
0:1:4:109 1:3:8:115 0:2:4:120 1:3:3:127 0:0:1:130 2:3:7:134 2:2:6:141 4:6:11:146
0:1:2:148 1:2:6:153 2:2:5:158 2:2:4:164 4:4:4:170 2:3:5:172 7:9:12:174 5:6:8:176
2:2:3:178 5:5:6:182 6:7:7:185 6:7:10:187 8:8:9:188 5:5:8:190 7:8:12:191 6:6:8:194
8:8:8:195 8:10:11:197 10:10:13:199 10:12:14:200 7:7:10:201 3:5:10:202 7:8:8:204 4:5:7:205
```

`labels` 47616, `archiveReads` 1536, `archiveNonzero` 1483, `routeHits` 231, `blocked` 0, `ambiguous` 1536, `fixedChanged` 0, `compoundFirst` 0, `compoundUses` 0, `installed` 205, `afterWipe` 0, `wipes` 0, `erased` 0, `shuffles` 0, `moved` 0, `changedReads` 0, `completed` 104, `candidatesTried` 12320.

</details>
