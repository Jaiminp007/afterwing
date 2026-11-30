// Design D gate (definitions.md, fixed before any run). Structure copied from planet/design-c/gate2.mjs.
//   slope1 = OLS slope of C(t) on t in (0, T/3];  slope3 = on (2T/3, T];  slope5 = on (4T/5, T]
//   accelerates iff slope3 > slope1;  overall = C(T)/T;  not plateaued iff slope5 >= 0.5 * overall
// Gates (exact one-sided sign tests across seeds, p < .01):
//   C1 (FULL): accel sign test p < .01 AND not-plateau sign test p < .01.
//   C3 (each control X in FROZEN, NOINHERIT, SHUFFLE, WIPE): FULL's (slope3 - slope1) > X's, paired,
//       p < .01, AND X itself fails C1.
//   C2 (built world): C3 holds for WIPE.
// usage: node gate2.mjs <lo-hi> <out.json> [cfg-json]
import { run, CFG } from './world.mjs';
import { writeFileSync } from 'node:fs';
const [spec, out, cfgJson] = process.argv.slice(2);
const cfg = JSON.parse(cfgJson || '{}');
const [lo, hi] = spec.split('-').map(Number), SEEDS = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), T = cfg.ticks || CFG.ticks;
const ARMS = ['FULL', 'FROZEN', 'NOINHERIT', 'SHUFFLE', 'WIPE'];
const ols = pts => { const n = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n; let sxy = 0, sxx = 0; for (const [x, y] of pts) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; } return sxx ? sxy / sxx : 0; };
const binomTail = (k, n) => { let p = 0; for (let i = k; i <= n; i++) { let c = 1; for (let j = 0; j < i; j++) c = c * (n - j) / (j + 1); p += c; } return p / 2 ** n; };
const sign = xs => { const nz = xs.filter(x => x !== 0), k = nz.filter(x => x > 0).length; return { k, n: nz.length, p: nz.length ? binomTail(k, nz.length) : 1 }; };
const R = {};
for (const arm of ARMS) R[arm] = SEEDS.map(seed => {
  const t0 = Date.now(), r = run(seed, arm, cfg), sec = (Date.now() - t0) / 1000, pts = r.traj.map(x => [x.t, x.cap]);
  const s1 = ols(pts.filter(p => p[0] <= T / 3)), s3 = ols(pts.filter(p => p[0] > 2 * T / 3)), s5 = ols(pts.filter(p => p[0] > 4 * T / 5));
  const CT = pts.at(-1)[1], overall = CT / T;
  const depthAt = f => r.traj.filter(x => x.t % (T / 6) === 0).map(f);
  return { seed, sec, s1, s3, s5, CT, overall, accel: s3 - s1, notPlat: s5 - .5 * overall, capSixths: depthAt(x => x.cap), meanDepthSixths: depthAt(x => +x.meanDepth.toFixed(2)), accepts: r.accepts, falseAccepts: r.falseAccepts, redraws: r.redraws };
});
const S = {};
for (const arm of ARMS) {
  const xs = R[arm], acc = sign(xs.map(x => x.accel)), np = sign(xs.map(x => x.notPlat));
  S[arm] = { accel: acc, notPlateau: np, passesC1: acc.p < .01 && np.p < .01, medCT: [...xs.map(x => x.CT)].sort((a, b) => a - b)[xs.length >> 1], medRatio: [...xs.map(x => x.s1 ? x.s3 / x.s1 : 0)].sort((a, b) => a - b)[xs.length >> 1], maxSec: Math.max(...xs.map(x => x.sec)) };
  if (arm !== 'FULL') { const paired = sign(xs.map((x, i) => R.FULL[i].accel - x.accel)); S[arm].pairedVsFull = paired; S[arm].stops = paired.p < .01 && !S[arm].passesC1; }
}
const C1 = S.FULL.passesC1, C3 = ARMS.slice(1).every(a => S[a].stops), C2 = S.WIPE.stops;
const verdict = { C1_compounding: C1, C2_builtWorld: C2, C3_necessity: C3, ALL: C1 && C2 && C3 };
writeFileSync(out, JSON.stringify({ seeds: SEEDS, T, cfg, perSeed: R, summary: S, verdict }, null, 1));
for (const a of ARMS) { const s = S[a]; console.log(a.padEnd(9), `accel ${s.accel.k}/${s.accel.n} p=${s.accel.p.toExponential(2)}`, `notPlat ${s.notPlateau.k}/${s.notPlateau.n} p=${s.notPlateau.p.toExponential(2)}`, `C1=${s.passesC1}`, `medCT ${s.medCT.toFixed(0)} medRatio ${s.medRatio.toFixed(2)} maxSec ${s.maxSec}`, s.pairedVsFull ? `| vsFULL ${s.pairedVsFull.k}/${s.pairedVsFull.n} p=${s.pairedVsFull.p.toExponential(2)} STOPS=${s.stops}` : ''); }
console.log(JSON.stringify(verdict));
