// Design E2 gate (definitions.md). All tests: exact one-sided sign tests over ALL seeds; a tie counts as a
// non-win (it stays in the denominator).
//   Capability (C = cumulative solves): s1 on (0,T/3], s3 on (2T/3,T], s5 on (4T/5,T]; overall = C(T)/T.
//   G1  FULL: s3 > s1 (p<.01) and s5 >= .5*overall (p<.01).
//   M1  FULL: A = slope K* on (2T/3,T] - slope K* on (T/3,2T/3] > 0 (p<.01).
//   M2  paired: A_FULL > A_FEED (p<.01).
//   M3  paired: (s3-s1)_FULL > (s3-s1)_FEED (p<.01).
//   G2  each X in FROZEN, NOINHERIT, SHUFFLE, WIPE: paired (s3-s1)_FULL > (s3-s1)_X (p<.01) AND X does not pass
//       G1 on its own. Reported as "weaker than FULL and did not pass its own gate", not as proof of absence.
//   PASS = G1 && M1 && M2 && M3 && G2 for all four.
// usage: node gate3.mjs <lo-hi> <out.json>
import { run, CFG } from './world.mjs';
import { writeFileSync } from 'node:fs';
const T = CFG.ticks;
const CONTROLS = ['FROZEN', 'NOINHERIT', 'SHUFFLE', 'WIPE'], ARMS = ['FULL', 'FEED', ...CONTROLS];
const ols = pts => { const n = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n; let sxy = 0, sxx = 0; for (const [x, y] of pts) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; } return sxx ? sxy / sxx : 0; };
const binomTail = (k, n) => { let p = 0; for (let i = k; i <= n; i++) { let c = 1; for (let j = 0; j < i; j++) c = c * (n - j) / (j + 1); p += c; } return p / 2 ** n; };
export const sign = xs => { const k = xs.filter(x => x > 0).length, n = xs.length; return { k, n, ties: xs.filter(x => x === 0).length, p: n ? binomTail(k, n) : 1 }; };
const med = xs => { const s = [...xs].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const win = (traj, key, a, b) => ols(traj.filter(p => p.t > a && p.t <= b).map(p => [p.t, p[key]]));
export function score(r) {
  const tr = r.traj, last = tr.at(-1);
  const s1 = win(tr, 'cap', 0, T / 3), s3 = win(tr, 'cap', 2 * T / 3, T), s5 = win(tr, 'cap', 4 * T / 5, T), overall = last.cap / T;
  const kMid = win(tr, 'kStar', T / 3, 2 * T / 3), kLast = win(tr, 'kStar', 2 * T / 3, T);
  const at = i => tr.findLast(p => p.t <= i * T / 6);
  return { seed: r.seed, s1, s3, s5, CT: last.cap, overall, accel: s3 - s1, notPlat: s5 - .5 * overall, kMid, kLast, A: kLast - kMid,
    kStarT: last.kStar, lawsT: last.laws, labelsT: last.labels, depthT: last.depth, exhausted: last.kStar >= r.n,
    kStarSixths: [1, 2, 3, 4, 5, 6].map(i => at(i).kStar), capSixths: [1, 2, 3, 4, 5, 6].map(i => at(i).cap),
    scrambledUses: r.scrambledUses, shufLaws: r.shufLaws, shufRefs: r.shufRefs, shufConf: r.shufConf };
}
export function verdictOf(R) {
  const S = {};
  for (const arm of ARMS) {
    const xs = R[arm], acc = sign(xs.map(x => x.accel)), np = sign(xs.map(x => x.notPlat)), mA = sign(xs.map(x => x.A));
    S[arm] = { accel: acc, notPlateau: np, passesG1: acc.p < .01 && np.p < .01, A_pos: mA, medCT: med(xs.map(x => x.CT)), medRatio: med(xs.map(x => x.s1 ? x.s3 / x.s1 : 0)), medKStarT: med(xs.map(x => x.kStarT)), medLabelsT: med(xs.map(x => x.labelsT)), exhausted: xs.filter(x => x.exhausted).length };
    if (arm !== 'FULL') S[arm].pairedAccelVsFull = sign(xs.map((x, i) => R.FULL[i].accel - x.accel));
  }
  S.FEED.pairedA_FULLgtFEED = sign(R.FULL.map((x, i) => x.A - R.FEED[i].A));
  for (const a of CONTROLS) S[a].weakerAndFailsOwnGate = S[a].pairedAccelVsFull.p < .01 && !S[a].passesG1;
  const v = { G1: S.FULL.passesG1, M1: S.FULL.A_pos.p < .01, M2: S.FEED.pairedA_FULLgtFEED.p < .01, M3: S.FEED.pairedAccelVsFull.p < .01, G2: Object.fromEntries(CONTROLS.map(a => [a, S[a].weakerAndFailsOwnGate])) };
  v.PASS = v.G1 && v.M1 && v.M2 && v.M3 && Object.values(v.G2).every(Boolean);
  return { S, v };
}
if (process.argv[1]?.endsWith('gate3.mjs')) {
  const [spec, out] = process.argv.slice(2);
  const [lo, hi] = spec.split('-').map(Number), SEEDS = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const R = {};
  for (const arm of ARMS) R[arm] = SEEDS.map(seed => { const t0 = Date.now(), r = run(seed, arm); return { ...score(r), sec: (Date.now() - t0) / 1000 }; });
  const { S, v } = verdictOf(R);
  writeFileSync(out, JSON.stringify({ seeds: SEEDS, T, cfg: CFG, perSeed: R, summary: S, verdict: v }, null, 1));
  const f = s => `${s.k}/${s.n}${s.ties ? ` (ties ${s.ties})` : ''} p=${s.p.toExponential(2)}`;
  for (const a of ARMS) { const s = S[a]; console.log(a.padEnd(9), 'accel', f(s.accel), '| notPlat', f(s.notPlateau), '| G1', s.passesG1, '| A>0', f(s.A_pos), '| medCT', s.medCT, 'ratio', s.medRatio.toFixed(2), 'K*', s.medKStarT, 'labels', s.medLabelsT, s.pairedAccelVsFull ? `| FULL>X accel ${f(s.pairedAccelVsFull)}` : ''); }
  console.log('A_FULL > A_FEED', f(S.FEED.pairedA_FULLgtFEED));
  console.log(JSON.stringify(v));
}
