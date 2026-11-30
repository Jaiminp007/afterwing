// Design H gate (definitions.md).
// Exact one-sided sign tests over ALL seeds (ties count as non-wins and remain in N),
// exact BigInt rational OLS slopes and comparisons, exact BigInt integer binomial tail (p < .01).
//
// Usage: node gate.mjs <lo-hi> <out.json>   (refuses to overwrite an existing output)

import { run, CFG } from './world.mjs';
import { writeFileSync } from 'node:fs';

export const CONTROLS = ['FEED', 'FROZEN', 'WIPE', 'NOINHERIT', 'SHUFFLE'];
export const ARMS = ['FULL', ...CONTROLS];

// Exact BigInt rationals [num, den] with den > 0n.
export const Q = (a, b = 1n) => (b < 0n ? [-a, -b] : [a, b]);
export const qsub = ([a, b], [c, d]) => Q(a * d - c * b, b * d);
export const qsign = ([a]) => (a > 0n ? 1 : a < 0n ? -1 : 0);
export const qgt = ([a, b], [c, d]) => a * d > c * b;
export const qgtRatio = ([a, b], [c, d], num, den) => den * a * d > num * c * b; // a/b > (num/den) * (c/d)
export const qnum = ([a, b]) => Number(a) / Number(b);

export const olsQ = pts => {
  const n = BigInt(pts.length);
  let sx = 0n, sy = 0n, sxy = 0n, sxx = 0n;
  for (const [x, y] of pts) {
    const X = BigInt(x), Y = BigInt(y);
    sx += X; sy += Y; sxy += X * Y; sxx += X * X;
  }
  const den = n * sxx - sx * sx;
  return den ? Q(n * sxy - sx * sy, den) : Q(0n);
};

// Exact integer binomial tail: P(Bin(n, 0.5) >= k) = tailNum / (2^n), exact p < 0.01 check.
export const binomTailExact = (k, n) => {
  if (n <= 0) return { tailNum: 1n, tailDen: 1n, pass: false, p: 1 };
  const N = BigInt(n);
  let tailNum = 0n;
  // Compute C(n, i) iteratively in BigInt.
  let c = 1n;
  for (let i = 0; i <= n; i++) {
    if (i >= k) tailNum += c;
    c = (c * BigInt(n - i)) / BigInt(i + 1);
  }
  const tailDen = 1n << N;
  const pass = 100n * tailNum < tailDen;
  const p = Number(tailNum) / Number(tailDen);
  return { tailNum: tailNum.toString(), tailDen: tailDen.toString(), pass, p };
};

export const signTest = wins => {
  const n = wins.length;
  const k = wins.filter(Boolean).length;
  const bt = binomTailExact(k, n);
  return { k, n, ...bt };
};

export const signTestDiffs = signs => {
  const n = signs.length;
  const k = signs.filter(x => x > 0).length;
  const ties = signs.filter(x => x === 0).length;
  const bt = binomTailExact(k, n);
  return { k, n, ties, ...bt };
};

const med = xs => {
  const s = [...xs].sort((a, b) => a - b);
  const n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
};

const winSlope = (traj, key, a, b) =>
  olsQ(traj.filter(p => p.t > a && p.t <= b).map(p => [p.t, p[key]]));

export function score(r, cfg = CFG) {
  const T1 = cfg.ticks, T0 = cfg.T0;
  const q1End = T1 / 4, q2End = T1 / 2, q3End = (3 * T1) / 4;
  const tr = r.traj;
  const atT0 = tr.findLast(p => p.t <= T0);
  const last = tr.at(-1);

  const s1 = winSlope(tr, 'cap', 0, q1End);
  const s2 = winSlope(tr, 'cap', q1End, q2End);
  const s3 = winSlope(tr, 'cap', q2End, q3End);
  const s4 = winSlope(tr, 'cap', q3End, T1);

  const k1 = winSlope(tr, 'kStar', 0, q1End);
  const k2 = winSlope(tr, 'kStar', q1End, q2End);
  const k3 = winSlope(tr, 'kStar', q2End, q3End);
  const k4 = winSlope(tr, 'kStar', q3End, T1);

  const eSlopes = Array.from({ length: 8 }, (_, i) =>
    qnum(winSlope(tr, 'cap', (i * T1) / 8, ((i + 1) * T1) / 8))
  );

  const monoWin = qgt(s4, s3) && qgt(s3, s2);
  const ratio12Win = qgtRatio(s4, s2, 6n, 5n); // s4 > 1.2 * s2
  const s4MinusS2 = qsub(s4, s2);
  const k4MinusK2 = qsub(k4, k2);
  const notExhausted = 2n * BigInt(last.kStar) <= BigInt(last.reach);

  return {
    seed: r.seed,
    CT0: atT0.cap,
    CT1: last.cap,
    kStarT0: atT0.kStar,
    kStarT1: last.kStar,
    usableT1: last.usable,
    reachT1: last.reach,
    fracFoundT1: last.kStar / last.reach,
    notExhausted,
    labelsT1: last.labels,
    maxKStar: r.maxKStar,
    maxStratumUsable: r.maxStratumUsable,
    kStarByStratum: r.kStarByStratum,
    slopes: [qnum(s1), qnum(s2), qnum(s3), qnum(s4)],
    kSlopes: [qnum(k1), qnum(k2), qnum(k3), qnum(k4)],
    eighthSlopes: eSlopes,
    ratioQ4Q2: qnum(s2) > 0 ? qnum(s4) / qnum(s2) : 0,
    monoWin,
    ratio12Win,
    kRiseWin: qsign(k4MinusK2) > 0,
    q: {
      s1: s1.map(String), s2: s2.map(String), s3: s3.map(String), s4: s4.map(String),
      s4MinusS2: s4MinusS2.map(String),
      k2: k2.map(String), k4: k4.map(String),
      k4MinusK2: k4MinusK2.map(String),
    },
    lawsFormed: r.lawsFormed,
    lawsExpired: r.lawsExpired,
    refsExpired: r.refsExpired,
    confExpired: r.confExpired,
    scrambledDirectUses: r.scrambledUses,
    shufLaws: r.shufLaws,
    shufRefs: r.shufRefs,
    shufConf: r.shufConf,
    shufDropped: r.shufDropped,
  };
}

const rq = (x, k) => x.q[k].map(BigInt);

export function verdictOf(R) {
  const S = {};
  for (const arm of ARMS) {
    const xs = R[arm];
    const a1 = signTest(xs.map(x => x.monoWin));
    const a2 = signTest(xs.map(x => x.ratio12Win));
    const passesA = a1.pass && a2.pass;
    const notExhaustedAll = xs.every(x => x.notExhausted);
    const d1 = signTestDiffs(xs.map(x => qsign(rq(x, 'k4MinusK2'))));
    S[arm] = {
      a1_mono: a1,
      a2_ratio12: a2,
      passesA,
      notExhaustedCount: xs.filter(x => x.notExhausted).length,
      notExhaustedAll,
      maxFracFoundT1: Math.max(...xs.map(x => x.fracFoundT1)),
      medFracFoundT1: med(xs.map(x => x.fracFoundT1)),
      kRise: d1,
      medCT0: med(xs.map(x => x.CT0)),
      medCT1: med(xs.map(x => x.CT1)),
      medKStarT0: med(xs.map(x => x.kStarT0)),
      medKStarT1: med(xs.map(x => x.kStarT1)),
      medReachT1: med(xs.map(x => x.reachT1)),
      medRatioQ4Q2: med(xs.map(x => x.ratioQ4Q2)),
      medSlopes: [0, 1, 2, 3].map(i => med(xs.map(x => x.slopes[i]))),
      medKSlopes: [0, 1, 2, 3].map(i => med(xs.map(x => x.kSlopes[i]))),
      medLawsFormed: med(xs.map(x => x.lawsFormed)),
      medLawsExpired: med(xs.map(x => x.lawsExpired)),
      medShufLaws: med(xs.map(x => x.shufLaws)),
      medScrambledUses: med(xs.map(x => x.scrambledDirectUses)),
    };
    if (arm !== 'FULL') {
      S[arm].pairedAccelVsFull = signTestDiffs(
        xs.map((x, i) => qsign(qsub(rq(R.FULL[i], 's4MinusS2'), rq(x, 's4MinusS2'))))
      );
    }
  }
  S.FEED.pairedKRiseVsFull = signTestDiffs(
    R.FULL.map((x, i) => qsign(qsub(rq(x, 'k4MinusK2'), rq(R.FEED[i], 'k4MinusK2'))))
  );

  const v = {
    a_noFade: S.FULL.passesA,
    b_notExhausted: S.FULL.notExhaustedAll,
    c_pairedAccel: Object.fromEntries(CONTROLS.map(a => [a, S[a].pairedAccelVsFull.pass])),
    d1_fullKRise: S.FULL.kRise.pass,
    d2_pairedKRiseVsFeed: S.FEED.pairedKRiseVsFull.pass,
    e_controlsFailA: Object.fromEntries(CONTROLS.map(a => [a, !S[a].passesA])),
  };
  v.PASS =
    v.a_noFade &&
    v.b_notExhausted &&
    Object.values(v.c_pairedAccel).every(Boolean) &&
    v.d1_fullKRise &&
    v.d2_pairedKRiseVsFeed &&
    Object.values(v.e_controlsFailA).every(Boolean);

  return { S, v };
}

if (process.argv[1]?.endsWith('gate.mjs')) {
  const [spec, out] = process.argv.slice(2);
  if (!spec || !out) {
    console.error('usage: node gate.mjs <lo-hi> <out.json>');
    process.exit(1);
  }
  const [lo, hi] = spec.split('-').map(Number);
  if (lo >= 960000 || hi >= 960000) {
    console.error('FORBIDDEN seed range 960000-999999');
    process.exit(1);
  }
  const SEEDS = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  writeFileSync(out, '', { flag: 'wx' }); // refuse overwrite
  const R = {};
  for (const arm of ARMS) {
    R[arm] = SEEDS.map(seed => {
      const t0 = Date.now();
      const r = run(seed, arm);
      const sec = (Date.now() - t0) / 1000;
      const sc = { ...score(r), sec };
      return sc;
    });
  }
  const { S, v } = verdictOf(R);
  writeFileSync(out, JSON.stringify({ seeds: SEEDS, cfg: CFG, arms: ARMS, perSeed: R, summary: S, verdict: v }, null, 1));
  const f = s => `${s.k}/${s.n}${s.ties ? `(t${s.ties})` : ''} p=${s.p.toExponential(2)}`;
  for (const a of ARMS) {
    const s = S[a];
    console.log(
      a.padEnd(10),
      'a1(mono)', f(s.a1_mono),
      '| a2(>1.2x)', f(s.a2_ratio12),
      '| passA', String(s.passesA).padEnd(5),
      '| kRise', f(s.kRise),
      '| medCT1', Math.round(s.medCT1),
      '| Q4/Q2', s.medRatioQ4Q2.toFixed(2),
      '| K*T1', s.medKStarT1,
      '| frac', s.medFracFoundT1.toFixed(3),
      s.pairedAccelVsFull ? `| FULL>X ${f(s.pairedAccelVsFull)}` : ''
    );
  }
  console.log('kRise FULL>FEED:', f(S.FEED.pairedKRiseVsFull));
  console.log('VERDICT:', JSON.stringify(v));
}
