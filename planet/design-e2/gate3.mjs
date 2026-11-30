// Design E2 gate (definitions.md). All tests: exact one-sided sign tests over ALL seeds; a tie counts as a
// non-win (it stays in the denominator). Every sign that enters a test is computed EXACTLY: samples are
// integers at integer times, so each OLS slope is a rational number, and differences are compared with BigInt
// arithmetic. Floats are kept for display only.
//   Capability (C = cumulative solves): s1 on (0,T/3], s3 on (2T/3,T], s5 on (4T/5,T]; overall = C(T)/T.
//   G1  FULL: s3 > s1 (p<.01) and s5 > .5*overall (p<.01; equality is a non-win).
//   M1  FULL: A = slope K* on (2T/3,T] - slope K* on (T/3,2T/3] > 0 (p<.01).
//   M2  paired: A_FULL > A_FEED (p<.01).
//   M3  paired: (s3-s1)_FULL > (s3-s1)_FEED (p<.01).
//   G2  each X in FROZEN, NOINHERIT, SHUFFLE, WIPE: paired (s3-s1)_FULL > (s3-s1)_X (p<.01) AND X does not pass
//       G1 on its own. Reported as "weaker than FULL and did not pass its own gate", not as proof of absence.
//   PASS = G1 && M1 && M2 && M3 && G2 for all four.
// usage: node gate3.mjs <lo-hi> <out.json>   (refuses to overwrite an existing output)
import { run, CFG } from './world.mjs';
import { writeFileSync } from 'node:fs';
const T = CFG.ticks;
export const CONTROLS = ['FROZEN', 'NOINHERIT', 'SHUFFLE', 'WIPE'], ARMS = ['FULL', 'FEED', ...CONTROLS];
// Exact rationals [num, den] with den > 0 (BigInt).
const Q = (a, b = 1n) => (b < 0n ? [-a, -b] : [a, b]);
const qsub = ([a, b], [c, d]) => Q(a * d - c * b, b * d);
const qsign = ([a]) => (a > 0n ? 1 : a < 0n ? -1 : 0), qnum = ([a, b]) => Number(a) / Number(b);
export const olsQ = pts => { // exact OLS slope of integer points
  const n = BigInt(pts.length); let sx = 0n, sy = 0n, sxy = 0n, sxx = 0n;
  for (const [x, y] of pts) { const X = BigInt(x), Y = BigInt(y); sx += X; sy += Y; sxy += X * Y; sxx += X * X; }
  const den = n * sxx - sx * sx; return den ? Q(n * sxy - sx * sy, den) : Q(0n);
};
const binomTail = (k, n) => { let p = 0; for (let i = k; i <= n; i++) { let c = 1; for (let j = 0; j < i; j++) c = c * (n - j) / (j + 1); p += c; } return p / 2 ** n; };
export const sign = signs => { const k = signs.filter(x => x > 0).length, n = signs.length; return { k, n, ties: signs.filter(x => x === 0).length, p: n ? binomTail(k, n) : 1 }; };
const med = xs => { const s = [...xs].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const win = (traj, key, a, b) => olsQ(traj.filter(p => p.t > a && p.t <= b).map(p => [p.t, p[key]]));
export function score(r) {
  const tr = r.traj, last = tr.at(-1);
  const s1 = win(tr, 'cap', 0, T / 3), s3 = win(tr, 'cap', 2 * T / 3, T), s5 = win(tr, 'cap', 4 * T / 5, T);
  const kMid = win(tr, 'kStar', T / 3, 2 * T / 3), kLast = win(tr, 'kStar', 2 * T / 3, T);
  const accel = qsub(s3, s1), notPlat = qsub(s5, Q(BigInt(last.cap), BigInt(2 * T))), A = qsub(kLast, kMid);
  const at = i => tr.findLast(p => p.t <= i * T / 6);
  return { seed: r.seed, s1: qnum(s1), s3: qnum(s3), s5: qnum(s5), kMid: qnum(kMid), kLast: qnum(kLast), CT: last.cap, overall: last.cap / T,
    q: { accel: accel.map(String), notPlat: notPlat.map(String), A: A.map(String) },
    kStarT: last.kStar, lawsT: last.laws, labelsT: last.labels, depthT: last.depth, exhausted: last.kStar >= r.n,
    kStarSixths: [1, 2, 3, 4, 5, 6].map(i => at(i).kStar), capSixths: [1, 2, 3, 4, 5, 6].map(i => at(i).cap),
    scrambledDirectUses: r.scrambledUses, shufLaws: r.shufLaws, shufRefs: r.shufRefs, shufConf: r.shufConf, shufDropped: r.shufDropped };
}
const rq = (x, k) => x.q[k].map(BigInt);
export function verdictOf(R) {
  const S = {};
  for (const arm of ARMS) {
    const xs = R[arm];
    const sa = xs.map(x => qsign(rq(x, 'accel'))), sn = xs.map(x => qsign(rq(x, 'notPlat'))), sA = xs.map(x => qsign(rq(x, 'A')));
    const acc = sign(sa), np = sign(sn);
    S[arm] = { accel: acc, notPlateau: np, passesG1: acc.p < .01 && np.p < .01, jointSeeds: sa.filter((s, i) => s > 0 && sn[i] > 0).length, A_pos: sign(sA),
      medCT: med(xs.map(x => x.CT)), medRatio: med(xs.map(x => x.s1 ? x.s3 / x.s1 : 0)), medKStarT: med(xs.map(x => x.kStarT)), medLabelsT: med(xs.map(x => x.labelsT)), exhausted: xs.filter(x => x.exhausted).length };
    if (arm !== 'FULL') S[arm].pairedAccelVsFull = sign(xs.map((x, i) => qsign(qsub(rq(R.FULL[i], 'accel'), rq(x, 'accel')))));
  }
  S.FEED.pairedA_FULLgtFEED = sign(R.FULL.map((x, i) => qsign(qsub(rq(x, 'A'), rq(R.FEED[i], 'A')))));
  for (const a of CONTROLS) S[a].weakerAndFailsOwnGate = S[a].pairedAccelVsFull.p < .01 && !S[a].passesG1;
  const v = { G1: S.FULL.passesG1, M1: S.FULL.A_pos.p < .01, M2: S.FEED.pairedA_FULLgtFEED.p < .01, M3: S.FEED.pairedAccelVsFull.p < .01, G2: Object.fromEntries(CONTROLS.map(a => [a, S[a].weakerAndFailsOwnGate])) };
  v.PASS = v.G1 && v.M1 && v.M2 && v.M3 && Object.values(v.G2).every(Boolean);
  return { S, v };
}
if (process.argv[1]?.endsWith('gate3.mjs')) {
  const [spec, out] = process.argv.slice(2);
  const [lo, hi] = spec.split('-').map(Number), SEEDS = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  writeFileSync(out, '', { flag: 'wx' }); // claim the output path; refuses if it exists
  const R = {};
  for (const arm of ARMS) R[arm] = SEEDS.map(seed => { const t0 = Date.now(), r = run(seed, arm); return { ...score(r), sec: (Date.now() - t0) / 1000 }; });
  const { S, v } = verdictOf(R);
  writeFileSync(out, JSON.stringify({ runId: process.env.E2_RUN_ID ?? null, seeds: SEEDS, T, cfg: CFG, arms: ARMS, perSeed: R, summary: S, verdict: v }, null, 1));
  const f = s => `${s.k}/${s.n}${s.ties ? ` (ties ${s.ties})` : ''} p=${s.p.toExponential(2)}`;
  for (const a of ARMS) { const s = S[a]; console.log(a.padEnd(9), 'accel', f(s.accel), '| notPlat', f(s.notPlateau), '| joint', s.jointSeeds, '| G1', s.passesG1, '| A>0', f(s.A_pos), '| medCT', s.medCT, 'ratio', s.medRatio.toFixed(2), 'K*', s.medKStarT, 'labels', s.medLabelsT, s.pairedAccelVsFull ? `| FULL>X accel ${f(s.pairedAccelVsFull)}` : ''); }
  console.log('A_FULL > A_FEED', f(S.FEED.pairedA_FULLgtFEED));
  console.log(JSON.stringify(v));
}
