// Design F gate (definitions.md). Exact one-sided sign tests over ALL seeds; a tie counts as a non-win
// and stays in the denominator. Every sign entering a test is computed EXACTLY in BigInt rational arithmetic.
// Floats are kept for display only.
//   Window efficiencies: E1 = dK*(0,T/3]/dL, E2 = dK*(T/3,2T/3]/dL, E3 = dK*(2T/3,T]/dL; dE = E3 - E2.
//   (a) G_IMP  FULL: dE > 0 (p<.01).
//   (b) G_DM   paired FULL vs DATA-MATCHED: dE_FULL > dE_DM (p<.01) AND E3_FULL > E3_DM (p<.01).
//   (c) G_BF   paired FULL vs BEST-FIXED:   dE_FULL > dE_BF (p<.01) AND E3_FULL > E3_BF (p<.01).
//   (d) G_CTRL each X in SHUFFLE-PROC, WIPE-PROC, NOINHERIT-PROC:
//              paired dE_FULL > dE_X (p<.01), paired E3_FULL > E3_X (p<.01), AND X does not pass (a) on its own.
//   PASS = G_IMP && G_DM && G_BF && G_CTRL(all three).
// usage: node gate.mjs <lo-hi> <out.json>   (refuses to overwrite an existing output)
import { run, CFG } from './world.mjs';
import { writeFileSync } from 'node:fs';

export const CONTROLS = ['SHUFFLE-PROC', 'WIPE-PROC', 'NOINHERIT-PROC'];
export const ARMS = ['FULL', 'DATA-MATCHED', 'BEST-FIXED', ...CONTROLS];

// Exact rationals [num, den] with den > 0 (BigInt).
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

const binomTail = (k, n) => {
  let p = 0;
  for (let i = k; i <= n; i++) {
    let c = 1;
    for (let j = 0; j < i; j++) c = c * (n - j) / (j + 1);
    p += c;
  }
  return p / 2 ** n;
};
export const sign = signs => {
  const k = signs.filter(x => x > 0).length, n = signs.length;
  return { k, n, ties: signs.filter(x => x === 0).length, p: n ? binomTail(k, n) : 1 };
};
const med = xs => {
  const s = [...xs].sort((a, b) => a - b), n = s.length;
  return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0;
};

export function score(r, ticks = CFG.ticks) {
  const tr = r.traj;
  const t1 = Math.floor(ticks / 3), t2 = Math.floor(2 * ticks / 3), t3 = ticks;
  const p1 = tr.findLast(p => p.t <= t1), p2 = tr.findLast(p => p.t <= t2), p3 = tr.findLast(p => p.t <= t3);
  const dk1 = BigInt(p1.kStar), dl1 = BigInt(p1.labels);
  const dk2 = BigInt(p2.kStar - p1.kStar), dl2 = BigInt(p2.labels - p1.labels);
  const dk3 = BigInt(p3.kStar - p2.kStar), dl3 = BigInt(p3.labels - p2.labels);
  const E1 = Q(dk1, dl1), E2 = Q(dk2, dl2), E3 = Q(dk3, dl3);
  const dE = qsub(E3, E2), dE31 = qsub(E3, E1);
  const at = i => tr.findLast(p => p.t <= Math.floor(i * ticks / 6));
  const sixths = [1, 2, 3, 4, 5, 6].map(i => at(i));
  const kSixths = sixths.map((p, idx) => idx ? p.kStar - sixths[idx - 1].kStar : p.kStar);
  const lSixths = sixths.map((p, idx) => idx ? p.labels - sixths[idx - 1].labels : p.labels);
  const eSixths = kSixths.map((dk, idx) => +(dk / Math.max(1, lSixths[idx])).toFixed(6));
  return {
    seed: r.seed,
    E1: qnum(E1), E2: qnum(E2), E3: qnum(E3), dE: qnum(dE),
    q: { E1: E1.map(String), E2: E2.map(String), E3: E3.map(String), dE: dE.map(String), dE31: dE31.map(String) },
    kStarT: p3.kStar, labelsT: p3.labels, k1: Number(dk1), k2: Number(dk2), k3: Number(dk3),
    l1: Number(dl1), l2: Number(dl2), l3: Number(dl3),
    kStarByLvl: r.kStarByLvl, falseCerts: r.falseCerts, dupCerts: r.dupCerts, exhausted: r.exhausted,
    meanProcT: p3.meanProc, maxLvlT: p3.maxLvl, trueDiscoveredByLvl: r.trueDiscoveredByLvl,
    eSixths, kSixths,
    shufBirths: r.shufBirths, shufMods: r.shufMods, shufChanceCorrect: r.shufChanceCorrect, shufTests: r.shufTests,
    wipeEvents: r.wipeEvents, modulesWiped: r.modulesWiped, epochPeakProc: r.epochPeakProc,
    inLifeDiscoveries: r.inLifeDiscoveries, birthsReset: r.birthsReset,
  };
}

const rq = (x, k) => x.q[k].map(BigInt);

export function verdictOf(R) {
  const S = {};
  for (const arm of ARMS) {
    const xs = R[arm];
    const sImp = xs.map(x => qsign(rq(x, 'dE')));
    const sImp31 = xs.map(x => qsign(rq(x, 'dE31')));
    const imp = sign(sImp), imp31 = sign(sImp31);
    S[arm] = {
      imp, imp31, passesA: imp.p < .01,
      medE1: med(xs.map(x => x.E1)), medE2: med(xs.map(x => x.E2)), medE3: med(xs.map(x => x.E3)),
      medRatio31: med(xs.map(x => x.E1 > 0 ? x.E3 / x.E1 : 0)),
      medRatio32: med(xs.map(x => x.E2 > 0 ? x.E3 / x.E2 : 0)),
      medLabelsPerLaw3: med(xs.map(x => x.E3 > 0 ? 1 / x.E3 : Infinity)),
      medKStarT: med(xs.map(x => x.kStarT)), medLabelsT: med(xs.map(x => x.labelsT)),
      medFalseCerts: med(xs.map(x => x.falseCerts)), exhausted: xs.filter(x => x.exhausted).length,
    };
    if (arm !== 'FULL') {
      S[arm].pairedImpVsFull = sign(xs.map((x, i) => qsign(qsub(rq(R.FULL[i], 'dE'), rq(x, 'dE')))));
      S[arm].pairedE3VsFull = sign(xs.map((x, i) => qsign(qsub(rq(R.FULL[i], 'E3'), rq(x, 'E3')))));
    }
  }
  const G_IMP = S.FULL.passesA;
  const G_DM = S['DATA-MATCHED'].pairedImpVsFull.p < .01 && S['DATA-MATCHED'].pairedE3VsFull.p < .01;
  const G_BF = S['BEST-FIXED'].pairedImpVsFull.p < .01 && S['BEST-FIXED'].pairedE3VsFull.p < .01;
  const G_CTRL = {};
  for (const a of CONTROLS) {
    const weaker = S[a].pairedImpVsFull.p < .01 && S[a].pairedE3VsFull.p < .01;
    S[a].weakerAndFailsOwnA = weaker && !S[a].passesA;
    G_CTRL[a] = S[a].weakerAndFailsOwnA;
  }
  const v = { G_IMP, G_DM, G_BF, G_CTRL, PASS: G_IMP && G_DM && G_BF && Object.values(G_CTRL).every(Boolean) };
  return { S, v };
}

if (process.argv[1]?.endsWith('gate.mjs')) {
  const [spec, out] = process.argv.slice(2);
  const [lo, hi] = spec.split('-').map(Number);
  if (hi >= 960000 && lo <= 999999) { console.error('Refusing reserved seed range 960000-999999'); process.exit(2); }
  const SEEDS = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  writeFileSync(out, '', { flag: 'wx' }); // claim output path; refuses overwrite
  const R = {};
  for (const arm of ARMS) {
    R[arm] = SEEDS.map(seed => {
      const t0 = Date.now(), r = run(seed, arm);
      return { ...score(r), sec: +( (Date.now() - t0) / 1000 ).toFixed(3) };
    });
  }
  const { S, v } = verdictOf(R);
  writeFileSync(out, JSON.stringify({ seeds: SEEDS, cfg: CFG, arms: ARMS, perSeed: R, summary: S, verdict: v }, null, 1));
  const f = s => `${s.k}/${s.n}${s.ties ? `(t=${s.ties})` : ''} p=${s.p.toExponential(2)}`;
  for (const a of ARMS) {
    const s = S[a];
    console.log(
      a.padEnd(15),
      'dE>0', f(s.imp),
      '| E1/E2/E3', `${(s.medE1 * 1e3).toFixed(2)}/${(s.medE2 * 1e3).toFixed(2)}/${(s.medE3 * 1e3).toFixed(2)}e-3`,
      '| K*', s.medKStarT,
      '| L/law3', isFinite(s.medLabelsPerLaw3) ? s.medLabelsPerLaw3.toFixed(0) : 'inf',
      s.pairedImpVsFull ? `| F>X dE ${f(s.pairedImpVsFull)} E3 ${f(s.pairedE3VsFull)}` : ''
    );
  }
  console.log(JSON.stringify(v));
}
