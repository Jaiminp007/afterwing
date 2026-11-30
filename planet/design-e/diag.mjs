// POST-HOC diagnostic (written after the screen): does law-finding itself speed up?
// For FULL and FEED on the screen seeds: laws K at each sixth, and the OLS slope of K(t) on the middle third
// (T/3, 2T/3] vs the last third. FEED's experiment rate is constant, so after onset its K should be near-linear
// (ratio ~ 1). A flywheel should give ratio > 1. Also: paired FULL - FEED on K(T) and C(T).
// usage: node diag.mjs <lo-hi> <out.json>
import { run, CFG } from './world.mjs';
import { writeFileSync } from 'node:fs';
const [spec, out] = process.argv.slice(2);
const [lo, hi] = spec.split('-').map(Number), SEEDS = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), T = CFG.ticks;
const ols = pts => { const n = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n; let sxy = 0, sxx = 0; for (const [x, y] of pts) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; } return sxx ? sxy / sxx : 0; };
const binomTail = (k, n) => { let p = 0; for (let i = k; i <= n; i++) { let c = 1; for (let j = 0; j < i; j++) c = c * (n - j) / (j + 1); p += c; } return p / 2 ** n; };
const sign = xs => { const nz = xs.filter(x => x !== 0), k = nz.filter(x => x > 0).length; return { k, n: nz.length, p: nz.length ? binomTail(k, nz.length) : 1 }; };
const med = xs => { const s = [...xs].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const R = {};
for (const arm of ['FULL', 'FEED']) R[arm] = SEEDS.map(seed => {
  const r = run(seed, arm), pts = r.traj.map(x => [x.t, x.laws]);
  const kMid = ols(pts.filter(p => p[0] > T / 3 && p[0] <= 2 * T / 3)), kLast = ols(pts.filter(p => p[0] > 2 * T / 3));
  const at = i => r.traj.findLast(p => p.t <= i * T / 6);
  return { seed, Ksixths: [1, 2, 3, 4, 5, 6].map(i => at(i).laws), Csixths: [1, 2, 3, 4, 5, 6].map(i => at(i).cap), depthSixths: [1, 2, 3, 4, 5, 6].map(i => at(i).depth), kMid, kLast, kRatio: kMid ? kLast / kMid : 0, KT: r.traj.at(-1).laws, CT: r.traj.at(-1).cap };
});
const S = {};
for (const arm of ['FULL', 'FEED']) { const xs = R[arm]; S[arm] = { medKRatio: med(xs.map(x => x.kRatio)), kRatioAbove1: sign(xs.map(x => x.kRatio - 1)), medKT: med(xs.map(x => x.KT)), medCT: med(xs.map(x => x.CT)), meanKsixths: [0, 1, 2, 3, 4, 5].map(i => xs.reduce((a, x) => a + x.Ksixths[i], 0) / xs.length), meanCsixths: [0, 1, 2, 3, 4, 5].map(i => xs.reduce((a, x) => a + x.Csixths[i], 0) / xs.length) }; }
S.paired = { kRatio_FULLgtFEED: sign(R.FULL.map((x, i) => x.kRatio - R.FEED[i].kRatio)), KT_FULLgtFEED: sign(R.FULL.map((x, i) => x.KT - R.FEED[i].KT)), CT_FULLgtFEED: sign(R.FULL.map((x, i) => x.CT - R.FEED[i].CT)) };
writeFileSync(out, JSON.stringify({ seeds: SEEDS, T, perSeed: R, summary: S }, null, 1));
console.log(JSON.stringify(S, (k, v) => typeof v === 'number' ? +v.toPrecision(4) : v, 1));
