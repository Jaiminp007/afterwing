# F2 pre-freeze review: does the learning procedure improve at equal knowledge?

**NO-GO for RSI-3 as a separation from knowledge accumulation. Do not spend the registered bank.** F2 answers a question F did not: at the very same module library, retaining the history of which modules worked in the current context substantially improves search. The reported 8.00x and 4.00x gains are real against the two named orders. Neither order has that history. A fixed, fly-local reader with FULL's information reproduced **82,944/82,944 live decisions and 16,384/16,384 complete exam queues**. Even a fixed ascending-ID order restricted first to modules previously seen in the context beat FULL's late efficiency on 13 of 16 fresh worlds. There is a useful result here, but no residual advantage to call a better learning algorithm at equal information.

I audited F2 as introduced in `7d98bfc`, recomputed the saved 8111-8126 screen from its rows, and ran Node 22.19.0 in memory on exploration worlds **8681-8696**. I did not rerun the designer's screen, run a reserved seed, or change the implementation. The independent unit is a world; the task counts below check equality, not statistical power.

## A fixed rule matches FULL exactly

The "utility" in FULL is an integer count. For each fly, keep the ordinary facts `n[ctx,hid]`, initially zero. On **any submission**, including a wrong one, add the proposed module to `M` and increment its count in that context. At birth, use the same fixed mentor tournaments, merge their libraries using the same capacity rule, and keep the **maximum**, not the sum, of the two counts for each retained pair. On a task, test positive-count modules in that context by descending count, breaking ties by `hid`. Form triples among their same-level members, highest level first, using the same shuffle. Then use the ordinary blind and exploration stages. No world-specific constants, evaluator flags, learned update rule, or population archive are needed ([updates and public records, world:858-874][updates]; [tournaments and merge, world:750-797][birth]; [queue, world:291-385][queue]).

By induction the counts equal FULL's scores. The same counts, `M`, and random stream give the same queue, label prefix, submission, mentor statistics, parents and next counts. **FULL is this fixed rule.** Nothing distinguishes their external behavior, observations, or required storage and computation. The verification adapter below projects a flat map into the existing queue API; a runtime reader can store its counts directly in those maps, exactly as FULL does. This is not an argument for unlimited archive rescans. Conversely, summing the *whole population's* public records need not reconstruct a fly's exact table: the public records do not identify its two mentors.

I ran the fixed reader closed-loop from empty state, using its own submissions and independently implemented counters, inheritance and mentor selection. It matched FULL's abstentions, submitted module/residual and real prefix length on all 5,184 tasks per world, including 161 false FULL submissions across the 16 worlds. Both snapshots matched in every fly. The entire ordered queue matched on both 512-task fresh exams per world, not merely the winning score. On `PROBE_ACQ` the two readers also tied on **all 16** worlds on `newMods`, training certifications and real/charged labels, and every reported final-exam field. A strict superiority gate against this reader has zero wins on any bank.

I also tested rules that are **not** algebraic copies of FULL. Each frozen exam holds per-fly `M`, public query context, queue operations, solver, 5 slots, task randomness and ordered labels fixed. Acquisition holds `M` fixed at the start only. Efficiencies are correct laws per **1,000 charged labels**; entries are medians of 16 worlds. Signs use unrounded per-world fractions.

| Comparison, worlds 8681-8696 | FULL | Fixed reader | FULL wins / ties / losses |
|---|---:|---:|---:|
| Early frozen exam, population-wide context counts | 3.767 | 4.167 | 2 / 0 / 14 |
| Late frozen exam, population-wide context counts | 11.189 | 11.853 | 3 / 0 / 13 |
| Late frozen exam, **local seen-in-context bit only**, ascending `hid` within group | 11.189 | 11.194 | 3 / 0 / 13 |
| Acquisition, number of distinct high modules, population-count start | 38 | 37 | 8 / 3 / 5 |
| Acquisition, final-exam efficiency, population-count start | 7.894 | 7.828 | 8 / 0 / 8 |

The population reader counts every past `(ctx,modHid)` in FULL's published prefix, errors included. At each checkpoint it intersects those facts with the fly's own `M`. At acquisition it keeps only the L1-L2 entries and uses the same subsequent learning as `FULL-START`. It gets no exam labels or answers in advance. Its late paired margins (reader minus FULL) ranged from -0.073 to +1.811 per 1,000 charged labels. It uses the *public*, population-wide information promised to DATA-MATCHED, not a claim that every fly has that information for free. The local bit reader needs **less** inherited information than FULL: increment becomes "seen", mentor max becomes OR, and every positive entry has weight one. I tested it by setting every positive score in each frozen final snapshot to one; the paired margins were -0.246 to +0.433. Neither 13/16 result establishes that the reader is *better* at .01 (`697/65536`); neither leaves an 8x advantage for FULL. The pointwise tie above needs no statistical inference.

## What changed since the F review

**Required change 1: common tasks and ordered inputs, yes; common delivered history and opaque handles, no.** `runSeedAll` builds one world and one tape, and each arm visits the same `(e,k)` without pulling the next task forward. Labels come from the same indexed array while an arm is active. I checked all 2,820,139 real deliveries across the seven arms on 8681 against `(e,k,s,t,handle,ctx,x,y)`, with no mismatch. This fixes F's arm-dependent task selection. It does **not** mean identical label counts or full streams: FULL consumed 409,770 labels, INIT 487,461, and BEST-FIXED 108,461 (417,610 charged). A submission ends the prefix; exhausting the queue also ends it, charging the full 96 on abstention. A false early submission costs its actual prefix, not 96. This is legitimate for a declared opportunity/efficiency assay, not literal equal data delivery ([world:473-502,528-540][solver]; [world:960-983][runner]; [fixture:76-111][delivery]).

FULL logs every submission, not only evaluator-approved answers. `byEpEnd[e]` correctly indexes records strictly before `e`. The other arms receive a reference to the *whole* log, fetch the prefix **length**, and `void` it. No record reaches `buildQueue` or the solver. Replacing all past submitted functions by junk with the same boundaries cannot change INIT. There is neither a functioning history-reading DATA-MATCHED competitor nor an enforced past-only interface. The current solver reads `xs[s],ys[s]` in order and I found no evaluator-correctness feedback into search. Nevertheless runner code has the world, the full tape including future labels, and `secretEp`; give new learners a prefix-only interface rather than relying on their not looking ([world:714-740][archive]; [world:840-850,858-874][runstep]; [world:901-910][prefix]).

Handles have no old `taskId % 350` encoding, but **"leak nothing" is false**. The accepted residual, handle and future inputs are successive outputs of the *same* reversible 32-bit `rng32`. A handle is `1 + floor(rTape() * 0x7fffffff)`, a 31-bit-range value, unique **within that tape**. It narrows the generator's post-handle state to at most three possibilities. Thus it limits the entire upcoming input sequence to at most three, and, with no handle-collision retry (guaranteed on the first task), likewise limits the preceding residual draw to at most three out of 350. No access to a private truth table is needed for that information bound. The fixture tests only uniqueness and three old arithmetic coincidences, not independence. I found no intentional decoding by the published learner; probes do use the handle to seed proposal shuffles. `ctx` itself is an intentional public clue, not an oracle. Use a namespaced task ordinal independent of contents and a separate learner-randomness stream ([world:5-13,223-265][tape]; [world:554-561][exam]; [fixtures:64-75][handlefixture]).

**Required change 2: separable intervention and stronger arms, yes; equal-information superiority, no.** INIT is frozen, BEST-FIXED comes from eight dev candidates with a different-world donor for the two prior candidates, and the requested live fixed-order accumulator exists. The static winner tests 120 L1 hypotheses in parallel to FULL's 5; it is a strong L1 specialist, not an archive reader. FIXED-ACCUM can grow `M` and is not required to stay flat. It disables both contextual routing and tournament-based mentor selection, so its live gap is not an ordering-only effect ([tune:38-70][menu]; [world:698-712][arm]; [world:750-781][birth]; [gate:179-196][gates]).

The frozen probes pass the **same library object**, `pub.ctx`, `B=5`, and 96-label opportunity to both queue builders. KM looks up that context in an **empty map for every context**. It knows the tag but not which modules have worked there, even when that relationship is known from the matched history. The arms have the same composition grammar, not equal realized candidates or metered total compute: FULL enumerates qualifying triples and can emit 15 guided proposals; empty KM can emit at most 5 blind ones. Identical per-task RNG seeds do not make draws after different shuffles identical. In **8,029/8,192** late tasks on the fresh worlds the two complete candidate-ID **sets** differed even ignoring order. LIBONLY puts all `M` first in hash order and disables composition; it addresses queue overhead, not missing context facts (L1 fallback still follows an exhausted `M`). The slot budget meters label tests, not all the `comb` calls during proposal enumeration. The unqualified "identical compute/candidates" and "equal knowledge" claims do not follow ([world:100-120][cfg]; [world:291-385][queue]; [world:543-563][exam]).

`PROBE_ACQ` is a genuine intervention: same per-fly L1-L2 `M`, same following learning and inheritance, fresh disjoint L3-L4 laws, only the starting context records differ for the primary comparator. The saved 40 vs 1 is the median **number found in 768 offered tasks**, not time to discovery at identical consumed labels. `newMods` counts a submitted HID if it belongs to the world's high-module set; it does not require that the current submission solved the law. High modules are new to the **stripped start**, not necessarily unseen earlier in the original training. At the final exam both `M` and the high-level context records differ. Its efficiency measures their joint payoff, not acquisition of a better ordering at equal final `M` ([world:585-605][acq]; [world:640-680][acqend]; [world:927-951][probes]). Similarly, a growing `G_KM_GROW` can result from an expanding `M` making context filtering more valuable; it compares different libraries and fresh exams across time. Neither ambiguity negates the causal effect of retaining the context records at a single paired checkpoint.

**Required change 3: controls and integer gate substantially implemented; freeze not yet registration-ready.** SHUFFLE preserves the per-context score multiset and actually tests marked candidates on labels (111,611-133,351 per screen world). NOINHERIT recorded 638-730 nonempty handoffs forgone and 832-978 within-life updates per world. WIPE erases policy only at episode boundaries 54 and 108; it does not clear libraries, mentor statistics, or the already scored laws. After those wipes the two intervals had respectively 223-349 and 228-292 correct submissions with an already positive context entry in every world. These are exercised interventions. They do not hold the controls' *later* libraries equal to FULL's. A positive entry at a correct submission proves reuse, not that it changed that submission relative to an unweighted queue ([world:779-819][controls]; [world:826-873][runstep]; [world:504-514][solver]; [gate:124-131][nd]; [screen telemetry, report:140-144][telemetry]).

The saved gate **does pass as written**. I reconstructed live rates from `k1..k3/l1..l3`, checked paired seed order, used exact fractions for the probe differences and checked the non-degeneracy rows. FULL improves in 16/16; every required *paired* comparison wins 16/16 without ties. SHUFFLE/WIPE/NOINHERIT improve on their own in 8/4/3 worlds, respectively. LIBONLY and COMPFIRST are diagnostics, **not** required by `PASS`. `Q` and `qsub` preserve rational signs; `Math.sign` for `newMods` uses small exact integer counts. The binomial tail is an integer sum, ties stay in `n`, and `100*num < den` is strict. Minimum wins are 14/16 (`137/65536` vs `697/65536` for 13) and 33/48. The screen's 8.00x and 4.00x are medians of paired ratios, not ratios of two medians. Failure of a control's own test is not proof of zero improvement. A mean change of zero alone does not bound the probability of a positive sign, so the designer's 96-98% post-fix pass forecast is not established ([gate:11-43,51-69][math]; [gate:157-205][gates]; [screen:12251-12354][screen]; [report:199-204][forecast]).

The code discloses dev-only changes to levels/slots, proposal quotas, `W_task`, and horizon/lifespan after inspecting level climb and control curves. There is a substantive spec mismatch: definitions say triples are ranked by **sum of weights**; the implementation shuffles within level. The post-wipe counter also has a different name. The definitions, code and screen first appear together in `7d98bfc`; the output records config and seeds, not input digests. The claimed pre-screen freeze is a disclosure, not independently dated evidence of the exact screened bytes ([definitions:14-22,97-113][defs]; [report:65-74][tuning]; [world:313-340][queue]; [gate:209-229][writer]).

## Fix the task sampler before a new screen

The uniqueness rejection currently redraws **context and level** as well as module and residual. Strata with more previously used truth tables lose share; shared L1 modules are especially exposed. On 8681-8696, pooled L1 shares by training third were **24.47%, 23.50%, 22.84%** (27,648 tasks per third). Moving just `ctx,lvl` outside the retry loop **in memory** gave **24.79%, 25.01%, 24.41%**, with distinct laws preserved. On 8681 the corrected counts were 429, 414, 430 out of 1,728 per third, not 432 each. The change restores uniform draws *in expectation* if the chosen stratum can supply an unused law. It cannot guarantee exactly 25%, contrary to [report:176-182][drift]. Matching arms on the same tape removes a between-arm draw difference, not an interaction between level mix and method. The probes' marginal effects need not stay the same. I did not estimate a post-fix gate probability.

For exact training shares, shuffle 72 copies of each of the 24 `(ctx,level)` cells **per third**, then redraw only module/residual within the chosen cell until its truth table is unused. Fail explicitly if the stratum exhausts the bounded retries. Use prespecified analogous quotas (rounding where necessary) on the law and acquisition exams; keep the shared exclusion set. This controls the mix, not stationarity of every feature of sampling without replacement ([world:223-248][tape]; [world:927-939][probes]).

## Registration decision

The [original requirements for F:26-30][prior] were meant to separate a learned decision from ordinary world knowledge. F2's decision object is experimentally swappable; its contents are ordinary world knowledge. The [RSI-3 brief:10-23][brief] allows a learned prior or hypothesis order and separately describes a static baseline with **no** test-world adaptation. Those are measurable claims. If "fixed" instead includes *any* prespecified same-information history reader, then any deterministic update and search algorithm can store the putative procedure as data and run the very same operations, coupling its random draws. Strict behavioral superiority over that class is unidentifiable in **any** such design, for the same reason as the [L4 argument:12-29][inline]. Banning the twin by calling its counts a "procedure" changes the comparator class, not its predictions.

**Honest label for a pass:** At fixed population and on novel laws in the same context-structured world, an inherited record of which circuits worked in each context improves certified laws per charged label over context-blind search at identical module libraries. Retaining the low-level records also helps the same fixed learner acquire high-level circuits from identical starting libraries. This is transfer of search-relevant knowledge, not more labels, memorization of repeated laws, or evidence that the learning rule improved independently of its information.

**Required before registration of a narrower claim:**

1. Get agreement on that claim and the comparator class first. Keep the exact local reader as a **positive equivalence fixture**, not a superiority gate. Include local context membership with fixed `hid` order, and a pooled public-prefix count reader if promising a public archive. Report any gain over these separately. An unrestricted RSI-3 superiority registration is a no-go regardless of seed.
2. Fix the information contract. Publish immutable past submissions including errors through an actual prefix API; don't pass the world, seed, target, future archive or future labels to the learner. Replace state-revealing handles. For literal data matching, deliver the same 96 labels to a read-only history even after an answer is irrevocable, or run a fixed-label exam; report real versus charged costs separately. Assert event alignment and that changing **past**, but not future, records can change a history reader's order.
3. Separate ranking from proposals and acquisition if claiming either beyond context lookup. For ranking, hold the materialized candidate multiset, `M`, context facts and label stream fixed, and change only the order. For proposals, meter proposal work and label-test slots separately. To claim acquisition of a better *next decision*, test the resulting high-level policies on one common `M` and a common held-out exam, with low-level routing fixed; test previous and current policies on the same assessment distribution. Otherwise retain the narrower joint-acquisition endpoint.
4. Fix the sampler and spec, then freeze code/config/seed manifest and hashes **before** a new exploration screen. Validate per-stratum quotas, unique truth tables, seed pairing and positive denominators; retain the current exact tail and per-world intervention checks. If causal post-wipe regrowth is claimed, compare the rebuilt table to the empty table on the same post-wipe frozen `M`. Publish all worlds, including failures, and leave the registered bank untouched pending that decision.

[prior]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/scratch/review-astra-rsi3/report.md#L26-L30
[brief]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/scratch/rsi3-design-brief.md#L10-L23
[inline]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/docs/L4_INLINING_ARGUMENT.md#L12-L29
[cfg]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/world.mjs#L100-L122
[tape]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/world.mjs#L223-L265
[queue]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/world.mjs#L291-L385
[solver]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/world.mjs#L473-L540
[exam]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/world.mjs#L543-L581
[acq]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/world.mjs#L585-L605
[acqend]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/world.mjs#L640-L680
[arm]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/world.mjs#L698-L712
[archive]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/world.mjs#L714-L740
[birth]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/world.mjs#L750-L797
[controls]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/world.mjs#L779-L819
[runstep]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/world.mjs#L826-L874
[updates]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/world.mjs#L858-L874
[prefix]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/world.mjs#L901-L910
[probes]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/world.mjs#L927-L951
[runner]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/world.mjs#L960-L983
[defs]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/definitions.md#L14-L22
[menu]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/tune.mjs#L38-L70
[handlefixture]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/fixtures.mjs#L64-L75
[delivery]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/fixtures.mjs#L76-L111
[math]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/gate.mjs#L11-L69
[nd]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/gate.mjs#L124-L131
[gates]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/gate.mjs#L157-L205
[writer]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/gate.mjs#L209-L229
[screen]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/screen-8111-8126.json#L12251-L12354
[tuning]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/report.md#L65-L74
[telemetry]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/report.md#L140-L144
[drift]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/report.md#L176-L182
[forecast]: C:/Users/nisar/.t3/worktrees/fly-ecosystem/l4-work-ce23af7c179e43c3/planet/design-f2/report.md#L199-L204

## Reproduce the fixed-reader comparison

From the repository root, run the following block with `node --input-type=module` on stdin. It runs only seeds 8681-8696 and writes no files. `solveEpisode` is exposed in memory, without changing its body. The reference runner, fixed reader, and assertion code are separate. Only the assertions and the explicitly population-wide reader use FULL's output.

```js
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync('planet/design-f2/world.mjs', 'utf8') + '\nexport { solveEpisode };';
const { CFG:g, run, buildWorld, buildTape, buildQueue, solveEpisode, rng32, mix,
  evalSnapshot, runAcqProbe, emptyPolicy } =
  await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
const key = (c,h) => c * 2**32 + h;
const newborn = (age=0) => ({age, M:new Map(), n:new Map(), laws:0, labels:0});
function add(M,m) {
  if (!M.has(m.hid)) M.set(m.hid,m);
  if (M.size > g.Lmax) M.delete(Math.max(...M.keys()));
}
function view(lib,n) {
  const policy = emptyPolicy(g.C);
  for (const [i,score] of n)
    policy[Math.floor(i / 2**32)].set(i>>>0,{score,scrambled:false});
  return {lib,policy};
}
let live=0, exams=0, differentSets=0, falseSubs=0;
for (let seed=8681; seed<=8696; seed++) {
  const world=buildWorld(seed), excludeTTs=new Set();
  const tape=(E,salt,allowedLevels)=>buildTape(seed,world,{...g,E,salt,allowedLevels,excludeTTs});
  const train=tape(g.E,0x54415045), deliveries=new Uint8Array(g.E*g.P);
  const full=run(seed,'FULL',g,{recordSubmissions:true,captureSnapshots:true,
    onLabel:({e,k})=>deliveries[e*g.P+k]++},{world,tape:train,trainTTs:excludeTTs});
  const subs=new Map(full.submissionLog.records.map(x=>[x.e*g.P+x.k,x]));
  falseSubs+=full.falseCerts;
  const rng=rng32(mix(seed^0x41524d53)), fs=Array.from({length:g.P},(_,k)=>newborn(k%g.LfEp));
  function donor(k) {
    const rate=f=>f.laws/(f.labels||1);
    let best=null;
    for (let j=0;j<g.qTour;j++) {
      const i=Math.floor(rng()*(g.P-1)), a=fs[i+(i>=k)];
      if (!best || rate(a)>rate(best) || (rate(a)===rate(best) && a.laws>best.laws)) best=a;
    }
    return best;
  }
  const checkpoints=[];
  for (let e=0;e<g.E;e++) {
    for (let k=0;k<g.P;k++) {
      const f=fs[k], p=train.publicEp[e][k];
      const queue=buildQueue(f.M,view(f.M,f.n).policy,p.ctx,g,rng);
      const r=solveEpisode(p,queue,g.B,g.mConf), s=subs.get(e*g.P+k);
      assert.equal(r.certified,!!s); assert.equal(r.realLabels,deliveries[e*g.P+k]);
      if (s) { assert.equal(r.mod.hid,s.modHid); assert.equal(r.resIdx,s.resIdx); }
      live++; f.labels+=r.chargedLabels;
      if (r.certified) {
        f.laws++; add(f.M,r.mod);
        const i=key(p.ctx,r.mod.hid); f.n.set(i,(f.n.get(i)||0)+1);
      }
      if (++f.age===g.LfEp) {
        const parents=[donor(k),donor(k)], z=newborn();
        for (const d of parents) for (const m of d.M.values()) add(z.M,m);
        for (const d of parents) for (const [i,v] of d.n)
          if (z.M.has(i>>>0)) z.n.set(i,Math.max(v,z.n.get(i)||0));
        fs[k]=z;
      }
    }
    if (e+1!==g.E/3 && e+1!==g.E) continue;
    const snap=fs.map(f=>view(new Map(f.M),f.n)), ref=e+1===g.E?full.snapEnd:full.snapThird1;
    for (let k=0;k<g.P;k++) {
      assert.deepEqual(snap[k].lib,ref[k].lib); assert.deepEqual(snap[k].policy,ref[k].policy);
    }
    const counts=new Map();
    for (const r of full.submissionLog.records) {
      if (r.e>e) break;
      const i=key(r.ctx,r.modHid); counts.set(i,(counts.get(i)||0)+1);
    }
    const pooled=snap.map(f=>view(f.lib,[...counts].filter(([i])=>f.lib.has(i>>>0))));
    checkpoints.push([ref,snap,pooled]);
  }
  const row={seed};
  for (const j of [0,1]) {
    const t=tape(g.probeLawEp,[0x504c3131,0x504c3333][j]);
    const [a,b,c]=checkpoints[j], ev=f=>evalSnapshot(f,t,world,g);
    const x=ev(a), y=ev(b), z=ev(c); assert.deepEqual(x,y);
    for (let e=0;e<t.E;e++) for (let k=0;k<t.P;k++) {
      const p=t.publicEp[e][k];
      const ids=(f,pol)=>buildQueue(f.lib,pol,p.ctx,g,rng32(mix(p.handle^0x50524f42))).map(u=>u.mod.hid);
      const qa=ids(a[k],a[k].policy); assert.deepEqual(qa,ids(b[k],b[k].policy)); exams++;
      if (j===1) {
        const qk=new Set(ids(a[k],emptyPolicy(g.C)));
        if (qk.size!==qa.length || qa.some(h=>!qk.has(h))) differentSets++;
      }
    }
    row[j?'late':'early']=[x.kStar,x.chargedLabels,z.kStar,z.chargedLabels];
  }
  const tr=tape(g.probeAcqTrainEp,0x50415431,[2,3]), ex=tape(g.probeAcqEvalEp,0x50414532,[2,3]);
  const [x,y,z]=checkpoints[1].map(f=>runAcqProbe(f,tr,ex,world,g,'FULL-START'));
  assert.deepEqual(x,y);
  row.acq=[x.newMods,z.newMods,x.eval.kStar,x.eval.chargedLabels,z.eval.kStar,z.eval.chargedLabels];
  console.log(JSON.stringify(row));
}
console.log({live,exams,differentSets,falseSubs});
```
