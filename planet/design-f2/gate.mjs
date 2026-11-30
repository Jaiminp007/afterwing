// Design F2 gate (definitions.md). Exact one-sided sign tests over ALL seeds; ties count as non-wins
// and remain in denominator n. Every sign is exact BigInt rational/integer arithmetic; p < .01 is
// checked via exact integer binomial tail (num * 100n < (1n << BigInt(n))), zero floating-point in verdicts.
// usage: node gate.mjs <lo-hi> <out.json>   (refuses overwrite)
import { runSeedAll, CFG } from './world.mjs';
import { writeFileSync } from 'node:fs';

export const CONTROLS = ['SHUFFLE-PROC', 'WIPE-PROC', 'NOINHERIT-PROC'];
export const ARMS = ['FULL', 'FIXED-ACCUM', 'INIT', 'BEST-FIXED', ...CONTROLS];

const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { const t = a % b; a = b; b = t; } return a || 1n; };
export const Q = (a, b = 1n) => {
  if (b === 0n) return [0n, 1n];
  if (b < 0n) { a = -a; b = -b; }
  const g = gcd(a, b);
  return [a / g, b / g];
};
export const qsub = ([a, b], [c, d]) => Q(a * d - c * b, b * d);
export const qsign = ([a]) => (a > 0n ? 1 : a < 0n ? -1 : 0);
export const qnum = ([a, b]) => Number(a) / Number(b);

// Exact BigInt binomial tail: sum_{i=k}^{n} C(n, i) / 2^n.
export function binomTailQ(k, n) {
  if (n <= 0) return [1n, 1n];
  if (k <= 0) return [1n, 1n];
  if (k > n) return [0n, 1n];
  let sum = 0n;
  for (let i = k; i <= n; i++) {
    let c = 1n;
    const r = i < n - i ? i : n - i;
    for (let j = 1; j <= r; j++) c = (c * BigInt(n - r + j)) / BigInt(j);
    sum += c;
  }
  return [sum, 1n << BigInt(n)];
}

export function sign(signs) {
  const k = signs.filter(x => x > 0).length;
  const n = signs.length;
  const ties = signs.filter(x => x === 0).length;
  const [pNum, pDen] = binomTailQ(k, n);
  const lt01 = n > 0 && pNum * 100n < pDen;
  return { k, n, ties, lt01, pQ: [pNum.toString(), pDen.toString()], p: Number(pNum) / Number(pDen) };
}

const med = xs => {
  const s = [...xs].sort((a, b) => a - b), n = s.length;
  return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0;
};

export function scoreRun(r, E = r.E) {
  const tr = r.traj;
  const e1 = Math.floor(E / 3), e2 = Math.floor(2 * E / 3), e3 = E;
  const p1 = tr[e1 - 1], p2 = tr[e2 - 1], p3 = tr[e3 - 1];
  const dk1 = BigInt(p1.kStar), dl1 = BigInt(p1.chargedLabels);
  const dk2 = BigInt(p2.kStar - p1.kStar), dl2 = BigInt(p2.chargedLabels - p1.chargedLabels);
  const dk3 = BigInt(p3.kStar - p2.kStar), dl3 = BigInt(p3.chargedLabels - p2.chargedLabels);
  const E1 = Q(dk1, dl1), E2 = Q(dk2, dl2), E3 = Q(dk3, dl3);
  const dE = qsub(E3, E2), dE31 = qsub(E3, E1);
  const sixths = [1, 2, 3, 4, 5, 6].map(i => tr[Math.floor(i * E / 6) - 1]);
  const kSixths = sixths.map((p, idx) => idx ? p.kStar - sixths[idx - 1].kStar : p.kStar);
  const lSixths = sixths.map((p, idx) => idx ? p.chargedLabels - sixths[idx - 1].chargedLabels : p.chargedLabels);
  const eSixths = kSixths.map((dk, idx) => +(dk / Math.max(1, lSixths[idx])).toFixed(6));
  return {
    seed: r.seed,
    E1: qnum(E1), E2: qnum(E2), E3: qnum(E3), dE: qnum(dE),
    q: { E1: E1.map(String), E2: E2.map(String), E3: E3.map(String), dE: dE.map(String), dE31: dE31.map(String) },
    kStarT: p3.kStar, realLabelsT: p3.realLabels, chargedLabelsT: p3.chargedLabels,
    k1: Number(dk1), k2: Number(dk2), k3: Number(dk3),
    l1: Number(dl1), l2: Number(dl2), l3: Number(dl3),
    kStarByLvl: r.kStarByLvl, falseCerts: r.falseCerts, dupCerts: r.dupCerts,
    meanLibT: p3.meanLib, meanPolT: p3.meanPol, maxLvlT: p3.maxLvl,
    trueDiscoveredByLvl: r.trueDiscoveredByLvl, eSixths, kSixths,
    shufBirths: r.shufBirths, shufEntries: r.shufEntries, shufChanceCorrect: r.shufChanceCorrect,
    shufEvalCands: r.shufEvalCands, shufEvalTicks: r.shufEvalTicks,
    wipeEvents: r.wipeEvents, policyEntriesWiped: r.policyEntriesWiped,
    epochPeakPolicy: r.epochPeakPolicy, policyGuidedCerts: r.policyGuidedCerts,
    inLifePolicyUpdates: r.inLifePolicyUpdates, nonemptyTransmissionsForgone: r.nonemptyTransmissionsForgone,
  };
}

export function scoreProbes(seed, pr) {
  const mkE = x => Q(BigInt(x.kStar), BigInt(x.chargedLabels));
  const eL1F = mkE(pr.law1.FULL), eL1K = mkE(pr.law1.KM_FIXED), eL1KL = mkE(pr.law1.KM_FIXED_LIBONLY);
  const eL3F = mkE(pr.law3.FULL), eL3K = mkE(pr.law3.KM_FIXED), eL3KL = mkE(pr.law3.KM_FIXED_LIBONLY);
  const gap1 = qsub(eL1F, eL1K), gap3 = qsub(eL3F, eL3K), gapGrow = qsub(gap3, gap1);
  const gap3Lib = qsub(eL3F, eL3KL);
  const eNextF = mkE(pr.acq.FULL_START.eval), eNextK = mkE(pr.acq.FIXED_START.eval);
  const eNextKC = mkE(pr.acq.FIXED_START_COMPFIRST.eval);
  const dNext = qsub(eNextF, eNextK), dNextC = qsub(eNextF, eNextKC);
  return {
    seed,
    law1: {
      fullE: qnum(eL1F), kmE: qnum(eL1K), kmLibE: qnum(eL1KL),
      fullK: pr.law1.FULL.kStar, kmK: pr.law1.KM_FIXED.kStar, kmLibK: pr.law1.KM_FIXED_LIBONLY.kStar,
      fullL: pr.law1.FULL.chargedLabels, kmL: pr.law1.KM_FIXED.chargedLabels, nTasks: pr.law1.FULL.nTasks,
    },
    law3: {
      fullE: qnum(eL3F), kmE: qnum(eL3K), kmLibE: qnum(eL3KL),
      fullK: pr.law3.FULL.kStar, kmK: pr.law3.KM_FIXED.kStar, kmLibK: pr.law3.KM_FIXED_LIBONLY.kStar,
      fullL: pr.law3.FULL.chargedLabels, kmL: pr.law3.KM_FIXED.chargedLabels, nTasks: pr.law3.FULL.nTasks,
      fullByLvl: pr.law3.FULL.kStarByLvl, kmByLvl: pr.law3.KM_FIXED.kStarByLvl,
    },
    acq: {
      fullNewMods: pr.acq.FULL_START.newMods,
      fixedNewMods: pr.acq.FIXED_START.newMods,
      fixedCompNewMods: pr.acq.FIXED_START_COMPFIRST.newMods,
      fullNextE: qnum(eNextF), fixedNextE: qnum(eNextK), fixedCompNextE: qnum(eNextKC),
      fullNextK: pr.acq.FULL_START.eval.kStar, fixedNextK: pr.acq.FIXED_START.eval.kStar,
      fixedCompNextK: pr.acq.FIXED_START_COMPFIRST.eval.kStar,
      nEvalTasks: pr.acq.FULL_START.eval.nTasks,
    },
    q: {
      eL1F: eL1F.map(String), eL1K: eL1K.map(String),
      eL3F: eL3F.map(String), eL3K: eL3K.map(String),
      gap1: gap1.map(String), gap3: gap3.map(String), gapGrow: gapGrow.map(String), gap3Lib: gap3Lib.map(String),
      eNextF: eNextF.map(String), eNextK: eNextK.map(String), dNext: dNext.map(String), dNextC: dNextC.map(String),
    },
  };
}

const rq = (x, k) => x.q[k].map(BigInt);

export function nonDegenerate(arm, row) {
  if (arm === 'SHUFFLE-PROC') return row.shufBirths > 0 && row.shufEntries > 0 && row.shufEvalCands > 0;
  if (arm === 'WIPE-PROC') {
    return row.wipeEvents === 2 && row.policyEntriesWiped > 0
      && row.policyGuidedCerts[1] > 0 && row.policyGuidedCerts[2] > 0;
  }
  if (arm === 'NOINHERIT-PROC') return row.inLifePolicyUpdates > 0 && row.nonemptyTransmissionsForgone > 0;
  return true;
}

export function verdictOf(R, probes) {
  const S = {};
  for (const arm of ARMS) {
    const xs = R[arm];
    const imp = sign(xs.map(x => qsign(rq(x, 'dE'))));
    const imp31 = sign(xs.map(x => qsign(rq(x, 'dE31'))));
    S[arm] = {
      imp, imp31, passesA: imp.lt01,
      medE1: med(xs.map(x => x.E1)), medE2: med(xs.map(x => x.E2)), medE3: med(xs.map(x => x.E3)),
      medRatio31: med(xs.map(x => x.E1 > 0 ? x.E3 / x.E1 : 0)),
      medRatio32: med(xs.map(x => x.E2 > 0 ? x.E3 / x.E2 : 0)),
      medLabelsPerLaw3: med(xs.map(x => x.E3 > 0 ? 1 / x.E3 : Infinity)),
      medKStarT: med(xs.map(x => x.kStarT)),
      medRealLabelsT: med(xs.map(x => x.realLabelsT)),
      medChargedLabelsT: med(xs.map(x => x.chargedLabelsT)),
      medFalseCerts: med(xs.map(x => x.falseCerts)),
    };
    if (arm !== 'FULL') {
      S[arm].pairedImpVsFull = sign(xs.map((x, i) => qsign(qsub(rq(R.FULL[i], 'dE'), rq(x, 'dE')))));
      S[arm].pairedE3VsFull = sign(xs.map((x, i) => qsign(qsub(rq(R.FULL[i], 'E3'), rq(x, 'E3')))));
    }
  }

  const P = {
    kmLate: sign(probes.map(p => qsign(rq(p, 'gap3')))),
    kmLateLibOnly: sign(probes.map(p => qsign(rq(p, 'gap3Lib')))),
    kmGrow: sign(probes.map(p => qsign(rq(p, 'gapGrow')))),
    acqMods: sign(probes.map(p => Math.sign(p.acq.fullNewMods - p.acq.fixedNewMods))),
    acqNext: sign(probes.map(p => qsign(rq(p, 'dNext')))),
    acqModsCompFirst: sign(probes.map(p => Math.sign(p.acq.fullNewMods - p.acq.fixedCompNewMods))),
    acqNextCompFirst: sign(probes.map(p => qsign(rq(p, 'dNextC')))),
    medLaw1FullE: med(probes.map(p => p.law1.fullE)),
    medLaw1KmE: med(probes.map(p => p.law1.kmE)),
    medLaw3FullE: med(probes.map(p => p.law3.fullE)),
    medLaw3KmE: med(probes.map(p => p.law3.kmE)),
    medLaw3KmLibE: med(probes.map(p => p.law3.kmLibE)),
    medLaw3Ratio: med(probes.map(p => p.law3.kmE > 0 ? p.law3.fullE / p.law3.kmE : Infinity)),
    medAcqFullMods: med(probes.map(p => p.acq.fullNewMods)),
    medAcqFixedMods: med(probes.map(p => p.acq.fixedNewMods)),
    medAcqFixedCompMods: med(probes.map(p => p.acq.fixedCompNewMods)),
    medAcqFullNextE: med(probes.map(p => p.acq.fullNextE)),
    medAcqFixedNextE: med(probes.map(p => p.acq.fixedNextE)),
    medAcqFixedCompNextE: med(probes.map(p => p.acq.fixedCompNextE)),
  };

  const G_IMP = S.FULL.passesA;
  const G_KM_LATE = P.kmLate.lt01;
  const G_KM_GROW = P.kmGrow.lt01;
  const G_ACQ = P.acqMods.lt01 && P.acqNext.lt01;
  const G_KM = G_KM_LATE && G_KM_GROW && G_ACQ;
  const G_FA = S['FIXED-ACCUM'].pairedE3VsFull.lt01;
  const G_INIT = S.INIT.pairedImpVsFull.lt01 && S.INIT.pairedE3VsFull.lt01;
  const G_BF = S['BEST-FIXED'].pairedImpVsFull.lt01 && S['BEST-FIXED'].pairedE3VsFull.lt01;
  const G_COMP = G_FA && G_INIT && G_BF;

  const G_CTRL = {};
  for (const a of CONTROLS) {
    const weaker = S[a].pairedImpVsFull.lt01 && S[a].pairedE3VsFull.lt01;
    const nonDegCount = R[a].filter(row => nonDegenerate(a, row)).length;
    const allNonDeg = nonDegCount === R[a].length;
    S[a].nonDegSeeds = nonDegCount;
    S[a].weakerAndFailsOwnA = weaker && !S[a].passesA && allNonDeg;
    G_CTRL[a] = S[a].weakerAndFailsOwnA;
  }

  const v = {
    G_IMP,
    G_KM_LATE, G_KM_GROW, G_ACQ, G_KM,
    G_FA, G_INIT, G_BF, G_COMP,
    G_CTRL,
    PASS: G_IMP && G_KM && G_COMP && Object.values(G_CTRL).every(Boolean),
  };
  return { S, P, v };
}

if (process.argv[1]?.endsWith('gate.mjs')) {
  const [spec, out] = process.argv.slice(2);
  const [lo, hi] = spec.split('-').map(Number);
  if (hi >= 960000 && lo <= 999999) { console.error('Refusing reserved seed range 960000-999999'); process.exit(2); }
  if (hi >= 7801 && lo <= 7826) { console.error('Refusing forbidden seed range 7801-7826'); process.exit(2); }
  const SEEDS = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  writeFileSync(out, '', { flag: 'wx' });

  const R = Object.fromEntries(ARMS.map(a => [a, []]));
  const probes = [];
  for (const seed of SEEDS) {
    const res = runSeedAll(seed, ARMS, CFG);
    for (const arm of ARMS) {
      R[arm].push({ ...scoreRun(res.arms[arm].run), sec: res.arms[arm].sec });
    }
    probes.push({ ...scoreProbes(seed, res.probes), secProbes: res.secProbes });
  }
  const { S, P, v } = verdictOf(R, probes);
  writeFileSync(out, JSON.stringify({
    seeds: SEEDS, cfg: CFG, arms: ARMS, perSeed: R, probes, summary: S, probeSummary: P, verdict: v,
  }, null, 1));

  const f = s => `${s.k}/${s.n}${s.ties ? `(t=${s.ties})` : ''} p=${s.p.toExponential(2)}`;
  for (const a of ARMS) {
    const s = S[a];
    console.log(
      a.padEnd(15),
      'dE>0', f(s.imp),
      '| E1/E2/E3', `${(s.medE1 * 1e3).toFixed(2)}/${(s.medE2 * 1e3).toFixed(2)}/${(s.medE3 * 1e3).toFixed(2)}e-3`,
      '| K*', s.medKStarT,
      s.pairedE3VsFull ? `| F>X dE ${f(s.pairedImpVsFull)} E3 ${f(s.pairedE3VsFull)}` : ''
    );
  }
  console.log('PROBE_LAW late FULL vs KM-FIXED:', f(P.kmLate),
    `med ${(P.medLaw3FullE * 1e3).toFixed(2)} vs ${(P.medLaw3KmE * 1e3).toFixed(2)}e-3 (libOnly ${(P.medLaw3KmLibE * 1e3).toFixed(2)}e-3, ${f(P.kmLateLibOnly)})`);
  console.log('PROBE_LAW grow (T - T/3):      ', f(P.kmGrow),
    `T/3 ${(P.medLaw1FullE * 1e3).toFixed(2)} vs ${(P.medLaw1KmE * 1e3).toFixed(2)}e-3`);
  console.log('PROBE_ACQ newMods:', f(P.acqMods), `med ${P.medAcqFullMods} vs ${P.medAcqFixedMods} (compFirst ${P.medAcqFixedCompMods}, ${f(P.acqModsCompFirst)})`);
  console.log('PROBE_ACQ E_next: ', f(P.acqNext), `med ${(P.medAcqFullNextE * 1e3).toFixed(2)} vs ${(P.medAcqFixedNextE * 1e3).toFixed(2)}e-3 (compFirst ${(P.medAcqFixedCompNextE * 1e3).toFixed(2)}e-3, ${f(P.acqNextCompFirst)})`);
  console.log(JSON.stringify(v));
}
