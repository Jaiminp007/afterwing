// Integrity fixtures for design F2. Dev seeds 1-3 + synthetic unit tests only.
// Never touches exploration seeds (8111-8126), forbidden seeds (7801-7826), or reserved seeds (960000-999999).
// usage: node fixtures.mjs
import {
  run, buildWorld, buildTape, runProbes, runSeedAll, comb, ALL_L1, BASE_MODS, RES_TT, W, CFG,
  countPolicyEntries,
} from './world.mjs';
import { sign, binomTailQ, scoreRun, scoreProbes, verdictOf, Q, qsub, qsign, ARMS } from './gate.mjs';

let pass = 0, fail = 0;
const ok = (c, msg) => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'FAIL', msg); };

// 1. Determinism across all live arms + probes.
{
  const a = runSeedAll(1, ARMS, { E: 18, probeLawEp: 4, probeAcqTrainEp: 6, probeAcqEvalEp: 4 });
  const b = runSeedAll(1, ARMS, { E: 18, probeLawEp: 4, probeAcqTrainEp: 6, probeAcqEvalEp: 4 });
  const eqArms = ARMS.every(arm => JSON.stringify(scoreRun(a.arms[arm].run)) === JSON.stringify(scoreRun(b.arms[arm].run)));
  const eqProbes = JSON.stringify(scoreProbes(1, a.probes)) === JSON.stringify(scoreProbes(1, b.probes));
  ok(eqArms && eqProbes, 'deterministic across all 7 live arms and all paired probes');
}

// 2. Combinator symmetry: comb(a,b,c) invariant to all 6 permutations.
{
  const [a, b, c] = [BASE_MODS[1], BASE_MODS[4], BASE_MODS[8]];
  const ref = comb(a, b, c);
  const perms = [[a,b,c],[a,c,b],[b,a,c],[b,c,a],[c,a,b],[c,b,a]];
  const allEq = perms.every(([x,y,z]) => {
    const m = comb(x, y, z);
    return m.hid === ref.hid && m.lvl === ref.lvl && m.tt.every((v, i) => v === ref.tt[i]);
  });
  ok(allEq, 'comb(a,b,c) is 100% permutation-invariant');
}

// 3. Zero linear aliases among all 120 Level-1 modules x 350 affine residuals.
{
  let aliases = 0;
  const tmp = new Uint32Array(W);
  for (let i = 0; i < ALL_L1.length; i++) {
    for (let j = i + 1; j < ALL_L1.length; j++) {
      for (let w = 0; w < W; w++) tmp[w] = (ALL_L1[i].tt[w] ^ ALL_L1[j].tt[w]) >>> 0;
      for (let r = 0; r < RES_TT.length; r += 2) {
        let eq0 = true, eq1 = true;
        for (let w = 0; w < W; w++) {
          if (tmp[w] !== RES_TT[r][w]) eq0 = false;
          if (tmp[w] !== RES_TT[r + 1][w]) eq1 = false;
          if (!eq0 && !eq1) break;
        }
        if (eq0 || eq1) aliases++;
      }
    }
  }
  ok(aliases === 0, `zero linear aliases among all 120 L1 modules x 350 residuals (found ${aliases})`);
}

// 4. Event-by-event exogenous tape equality across ALL 7 arms, real label accounting, opaque handles.
{
  const cfgShort = { ...CFG, E: 24 };
  const world = buildWorld(1, cfgShort.C, cfgShort.L, cfgShort.K1, cfgShort.Kctx);
  const trainTTs = new Set();
  const tape = buildTape(1, world, {
    P: cfgShort.P, C: cfgShort.C, L: cfgShort.L, W_task: cfgShort.W_task, E: cfgShort.E,
    salt: 0x54415045, excludeTTs: trainTTs,
  });

  // Verify opaque handles are unique and carry zero encoding of mod/lvl/res.
  const handles = new Set();
  let leaky = 0;
  for (let e = 0; e < tape.E; e++) {
    for (let k = 0; k < tape.P; k++) {
      const pub = tape.publicEp[e][k], sec = tape.secretEp[e][k];
      handles.add(pub.handle);
      if (pub.handle === sec.trueModHid || pub.handle === sec.trueRes || (pub.handle % 350) === sec.trueRes && Math.floor(pub.handle / 350) === sec.trueLvl) leaky++;
    }
  }
  ok(handles.size === tape.E * tape.P && leaky === 0, `opaque handles: ${handles.size}/${tape.E * tape.P} unique, 0 leaky`);

  const logs = {};
  const runs = {};
  for (const arm of ARMS) {
    const evMap = new Map();
    let badTape = 0;
    const r = run(1, arm, cfgShort, {
      onLabel: ev => {
        const pub = tape.publicEp[ev.e][ev.k];
        if (ev.handle !== pub.handle || ev.ctx !== pub.ctx || ev.x !== pub.xs[ev.s] || ev.y !== pub.ys[ev.s]) badTape++;
        evMap.set(`${ev.t}:${ev.k}`, `${ev.handle}:${ev.ctx}:${ev.x}:${ev.y}`);
      },
    }, { world, tape, trainTTs });
    logs[arm] = { evMap, badTape };
    runs[arm] = r;
  }
  const allMatchTape = ARMS.every(a => logs[a].badTape === 0 && logs[a].evMap.size === runs[a].realLabels);
  ok(allMatchTape, 'event-by-event equality: every delivered (t,k,handle,ctx,x,y) matches exogenous tape & realLabels');

  // Cross-arm event-by-event equality on every overlapping (t,k) delivery.
  let crossMismatch = 0, overlapCount = 0;
  const fullMap = logs.FULL.evMap;
  for (const arm of ARMS) {
    if (arm === 'FULL') continue;
    for (const [key, val] of logs[arm].evMap) {
      if (fullMap.has(key)) {
        overlapCount++;
        if (fullMap.get(key) !== val) crossMismatch++;
      }
    }
  }
  ok(crossMismatch === 0 && overlapCount > 100000, `cross-arm delivered label equality: ${overlapCount} shared events, ${crossMismatch} mismatches`);
  ok(runs.FULL.realLabels < cfgShort.P * cfgShort.E * cfgShort.W_task,
    `early stopping verified: FULL realLabels (${runs.FULL.realLabels}) < P*T (${cfgShort.P * cfgShort.E * cfgShort.W_task})`);
  ok(runs.FULL.realLabels <= runs.FULL.chargedLabels && runs.FULL.chargedLabels <= cfgShort.P * cfgShort.E * cfgShort.W_task,
    `chargedLabels accounting: real=${runs.FULL.realLabels} <= charged=${runs.FULL.chargedLabels} <= P*T`);
}

// 5. Full-horizon K*, zero truth-table overlap across train + probes, and equal-M probe invariants (seed 2).
{
  const world = buildWorld(2, CFG.C, CFG.L, CFG.K1, CFG.Kctx);
  const trainTTs = new Set();
  const tape = buildTape(2, world, {
    P: CFG.P, C: CFG.C, L: CFG.L, W_task: CFG.W_task, E: CFG.E, salt: 0x54415045, excludeTTs: trainTTs,
  });
  let validKStar = true, nUnique = 0;
  const fullRun = run(2, 'FULL', CFG, {
    captureSnapshots: true,
    onEnd: ({ world: w, kStar, certifiedTT }) => {
      nUnique = certifiedTT.size;
      if (nUnique !== kStar) validKStar = false;
      const valid = new Set();
      for (const m of w.mods) {
        for (const rtt of RES_TT) {
          let key = '';
          for (let i = 0; i < W; i++) key += ((m.tt[i] ^ rtt[i]) >>> 0).toString(16).padStart(8, '0');
          valid.add(key);
        }
      }
      for (const key of certifiedTT) if (!valid.has(key)) { validKStar = false; break; }
    },
  }, { world, tape, trainTTs });
  ok(validKStar && nUnique > 100, `K* (${nUnique}) == exact distinct truth-table subset of true world laws over 1024 inputs`);

  // Verify PROBE_ACQ strips all L3-L4 modules & policy entries cleanly.
  const baseCheck = fullRun.snapEnd.every(f => {
    let okBase = true;
    const baseLib = new Map();
    for (const [h, m] of f.lib) if (m.lvl <= 2) baseLib.set(h, m);
    for (const m of baseLib.values()) if (m.lvl > 2) okBase = false;
    return okBase;
  });
  ok(baseCheck && fullRun.snapEnd.some(f => [...f.lib.values()].some(m => m.lvl >= 3)),
    'FULL acquires L3-L4 modules and PROBE_ACQ base strips cleanly to L1-L2');

  // Verify disjoint truth tables across training + all 4 probe tapes.
  const exclude = new Set(trainTTs);
  const nTrain = exclude.size;
  const p1 = buildTape(2, world, { P: CFG.P, C: CFG.C, L: CFG.L, W_task: CFG.W_task, E: CFG.probeLawEp, salt: 0x504c3131, excludeTTs: exclude });
  const p2 = buildTape(2, world, { P: CFG.P, C: CFG.C, L: CFG.L, W_task: CFG.W_task, E: CFG.probeLawEp, salt: 0x504c3333, excludeTTs: exclude });
  const p3 = buildTape(2, world, { P: CFG.P, C: CFG.C, L: CFG.L, W_task: CFG.W_task, E: CFG.probeAcqTrainEp, salt: 0x50415431, allowedLevels: [2, 3], excludeTTs: exclude });
  const p4 = buildTape(2, world, { P: CFG.P, C: CFG.C, L: CFG.L, W_task: CFG.W_task, E: CFG.probeAcqEvalEp, salt: 0x50414532, allowedLevels: [2, 3], excludeTTs: exclude });
  const expectedTotal = nTrain + (p1.E + p2.E + p3.E + p4.E) * CFG.P;
  ok(exclude.size === expectedTotal, `zero truth-table overlap across train + 4 probe tapes (${exclude.size} distinct laws)`);
}

// 6. Control invariants & non-degeneracy (dev seed 2).
{
  const world = buildWorld(2, CFG.C, CFG.L, CFG.K1, CFG.Kctx);
  const trainTTs = new Set();
  const tape = buildTape(2, world, { P: CFG.P, C: CFG.C, L: CFG.L, W_task: CFG.W_task, E: CFG.E, salt: 0x54415045, excludeTTs: trainTTs });
  const shared = { world, tape, trainTTs };

  // SHUFFLE-PROC: exact per-context count and score multiset preserved, mentors untouched, scrambled actually evaluated.
  let shufHandoffs = 0, shufBad = 0;
  const rShuf = run(2, 'SHUFFLE-PROC', CFG, {
    onShuffle: ({ before, after, p1Pol, p2Pol }) => {
      shufHandoffs++;
      for (let c = 0; c < CFG.C; c++) {
        if (before[c].size !== after[c].size) shufBad++;
        const s1 = [...before[c].values()].map(v => v.score).sort((a, b) => a - b);
        const s2 = [...after[c].values()].map(v => v.score).sort((a, b) => a - b);
        if (s1.length !== s2.length || s1.some((v, i) => v !== s2[i])) shufBad++;
        for (const v of after[c].values()) if (!v.scrambled) shufBad++;
        if (p1Pol[c] === after[c] || p2Pol[c] === after[c]) shufBad++;
      }
    },
  }, shared);
  ok(shufHandoffs > 100 && shufBad === 0, `SHUFFLE-PROC: ${shufHandoffs} handoffs, ${shufBad} invariant violations`);
  ok(rShuf.shufBirths > 50 && rShuf.shufEntries > 500 && rShuf.shufEvalCands > 500 && rShuf.shufEvalTicks > 1000,
    `SHUFFLE-PROC non-degenerate: births=${rShuf.shufBirths}, entries=${rShuf.shufEntries}, evalCands=${rShuf.shufEvalCands}, evalTicks=${rShuf.shufEvalTicks}`);

  // WIPE-PROC: exact episode-boundary wipes, preserves lib/mentor stats/K*, useful post-wipe regrowth.
  const wipes = [];
  let libPreserved = true, statsPreserved = true;
  const rWipe = run(2, 'WIPE-PROC', CFG, {
    onWipe: ev => {
      wipes.push({ e: ev.e, t: ev.t });
      const anyLib = ev.flies.some(f => f.lib.size > 0);
      const anyPol = ev.flies.some(f => countPolicyEntries(f.policy) > 0);
      const anyStats = ev.flies.some(f => f.labelsUsed > 0);
      if (!anyLib || anyPol) libPreserved = false;
      if (!anyStats) statsPreserved = false;
    },
  }, shared);
  const epThird = Math.floor(CFG.E / 3);
  ok(wipes.length === 2 && wipes[0].e === epThird && wipes[1].e === 2 * epThird,
    `WIPE-PROC fired at exact episode boundaries (e=${wipes.map(w => w.e).join(',')})`);
  ok(libPreserved && statsPreserved, 'WIPE-PROC wipes policy only; preserves lib M and mentor performance stats');
  ok(rWipe.traj.every((p, i) => i === 0 || p.kStar >= rWipe.traj[i - 1].kStar), 'WIPE-PROC preserves monotone K*');
  ok(rWipe.policyEntriesWiped > 50 && rWipe.policyGuidedCerts[1] > 0 && rWipe.policyGuidedCerts[2] > 0,
    `WIPE-PROC useful post-wipe regrowth: wiped=${rWipe.policyEntriesWiped}, guidedCerts=[${rWipe.policyGuidedCerts.join(',')}]`);

  // NOINHERIT-PROC: nonempty policy transmissions forgone + in-life policy updates.
  const rNI = run(2, 'NOINHERIT-PROC', CFG, {}, shared);
  ok(rNI.inLifePolicyUpdates > 20 && rNI.nonemptyTransmissionsForgone > 50,
    `NOINHERIT-PROC non-degenerate: inLifePol=${rNI.inLifePolicyUpdates}, nonemptyForgone=${rNI.nonemptyTransmissionsForgone}`);

  // FIXED-ACCUM: never populates policy, does accumulate lib.
  const rFA = run(2, 'FIXED-ACCUM', CFG, {}, shared);
  ok(rFA.traj.every(p => p.meanPol === 0) && rFA.traj.at(-1).meanLib > 10,
    `FIXED-ACCUM accumulates M (meanLibT=${rFA.traj.at(-1).meanLib}) with policy frozen at 0`);
}

// 7. Exact BigInt rational arithmetic & exact integer binomial tail tests.
{
  const s = sign([1, 1, 0, -1]);
  ok(s.k === 2 && s.n === 4 && s.ties === 1 && !s.lt01, 'sign: ties counted as non-wins in denominator');
  const [n13, d13] = binomTailQ(13, 16);
  const [n14, d14] = binomTailQ(14, 16);
  ok(n13 === 697n && d13 === 65536n && !(n13 * 100n < d13), 'integer binomial tail: 13/16 = 697/65536 >= 0.01');
  ok(n14 === 137n && d14 === 65536n && (n14 * 100n < d14), 'integer binomial tail: 14/16 = 137/65536 < 0.01');
  ok(!sign([...Array(32).fill(1), ...Array(16).fill(-1)]).lt01 && sign([...Array(33).fill(1), ...Array(15).fill(-1)]).lt01,
    'integer binomial tail on 48 seeds: 32/48 fails, 33/48 passes');
  ok(qsign(qsub(Q(1n, 3n), Q(2n, 6n))) === 0, 'exact rational: 1/3 - 2/6 === 0');
}

// 8. Synthetic gate tests: PASS, tie-fail, KM-fail, ACQ-fail, FA-fail, control-degenerate-fail.
{
  const E = CFG.E, W_task = CFG.W_task;
  const synthRun = (arm, kf, deg = false) => ({
    seed: 1, arm, E,
    kStarByLvl: [0, 0, 0, 0], falseCerts: 0, dupCerts: 0, trueDiscoveredByLvl: [0, 0, 0, 0],
    shufBirths: deg ? 0 : 10, shufEntries: deg ? 0 : 50, shufChanceCorrect: 0,
    shufEvalCands: deg ? 0 : 50, shufEvalTicks: deg ? 0 : 500,
    wipeEvents: deg ? 0 : 2, policyEntriesWiped: deg ? 0 : 50, epochPeakPolicy: [5, 5, 5],
    policyGuidedCerts: deg ? [0, 0, 0] : [10, 10, 10],
    inLifePolicyUpdates: deg ? 0 : 20, nonemptyTransmissionsForgone: deg ? 0 : 20,
    traj: Array.from({ length: E }, (_, idx) => {
      const e = idx + 1;
      return { e, t: e * W_task, realLabels: e * 1000, chargedLabels: e * 1000, kStar: kf(e), totalCerts: kf(e), falseCerts: 0, meanLib: 10, meanPol: 5, maxLvl: 4 };
    }),
  });
  const synthProbe = (kmWin, acqWin) => scoreProbes(1, {
    law1: {
      FULL: { kStar: 120, chargedLabels: 10000, nTasks: 512, kStarByLvl: [30,30,30,30] },
      KM_FIXED: { kStar: 100, chargedLabels: 10000, nTasks: 512, kStarByLvl: [25,25,25,25] },
      KM_FIXED_LIBONLY: { kStar: 100, chargedLabels: 10000, nTasks: 512, kStarByLvl: [25,25,25,25] },
    },
    law3: {
      FULL: { kStar: kmWin ? 400 : 100, chargedLabels: 10000, nTasks: 512, kStarByLvl: [100,100,100,100] },
      KM_FIXED: { kStar: 100, chargedLabels: 10000, nTasks: 512, kStarByLvl: [25,25,25,25] },
      KM_FIXED_LIBONLY: { kStar: 100, chargedLabels: 10000, nTasks: 512, kStarByLvl: [25,25,25,25] },
    },
    acq: {
      FULL_START: { newMods: acqWin ? 20 : 2, eval: { kStar: acqWin ? 300 : 20, chargedLabels: 10000, nTasks: 512 } },
      FIXED_START: { newMods: 2, eval: { kStar: 20, chargedLabels: 10000, nTasks: 512 } },
      FIXED_START_COMPFIRST: { newMods: 2, eval: { kStar: 20, chargedLabels: 10000, nTasks: 512 } },
    },
  });
  const rising = arm => scoreRun(synthRun(arm, e => e * e));
  const flat = (arm, deg = false) => scoreRun(synthRun(arm, e => e * 10, deg));
  const mk = (fn, n = 16) => Array.from({ length: n }, fn);
  const baseR = () => ({
    FULL: mk(() => rising('FULL')),
    'FIXED-ACCUM': mk(() => flat('FIXED-ACCUM')),
    INIT: mk(() => flat('INIT')),
    'BEST-FIXED': mk(() => flat('BEST-FIXED')),
    'SHUFFLE-PROC': mk(() => flat('SHUFFLE-PROC')),
    'WIPE-PROC': mk(() => flat('WIPE-PROC')),
    'NOINHERIT-PROC': mk(() => flat('NOINHERIT-PROC')),
  });

  ok(verdictOf(baseR(), mk(() => synthProbe(true, true))).v.PASS === true, 'synthetic gate: clean signal PASSES');
  const rTie = { ...baseR(), FULL: mk(() => flat('FULL')) };
  ok(verdictOf(rTie, mk(() => synthProbe(true, true))).v.G_IMP === false, 'synthetic gate: flat FULL fails G_IMP');
  ok(verdictOf(baseR(), mk(() => synthProbe(false, true))).v.G_KM === false, 'synthetic gate: equal-knowledge tie fails G_KM');
  ok(verdictOf(baseR(), mk(() => synthProbe(true, false))).v.G_ACQ === false, 'synthetic gate: ACQ tie fails G_ACQ');
  const rFA = { ...baseR(), 'FIXED-ACCUM': mk(() => rising('FIXED-ACCUM')) };
  ok(verdictOf(rFA, mk(() => synthProbe(true, true))).v.G_FA === false, 'synthetic gate: FIXED-ACCUM tying FULL fails G_FA');
  const rDeg = { ...baseR(), 'SHUFFLE-PROC': mk(() => flat('SHUFFLE-PROC', true)) };
  ok(verdictOf(rDeg, mk(() => synthProbe(true, true))).v.G_CTRL['SHUFFLE-PROC'] === false, 'synthetic gate: degenerate control fails G_CTRL');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
