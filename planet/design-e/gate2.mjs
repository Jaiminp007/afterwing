// Design E gate (definitions.md). Structure copied from planet/design-c/gate2.mjs.
//   s1 = OLS slope of C(t) on (0, T/3];  s3 = on (2T/3, T];  s5 = on (4T/5, T];  overall = C(T)/T
//   accelerates iff s3 > s1;  not plateaued iff s5 >= .5 * overall
//   G1 (FULL): both sign tests p < .01.
//   G2 (each control X): FULL's (s3 - s1) > X's, paired sign test p < .01, AND X fails G1 on its own.
//   Secondary M (not in PASS): OLS slope of laws K(t) on the last third > on the first third, sign test.
// usage: node gate2.mjs <lo-hi> <out.json>
import { run, CFG } from './world.mjs';
import { writeFileSync } from 'node:fs';
const [spec, out] = process.argv.slice(2);
const [lo, hi] = spec.split('-').map(Number), SEEDS = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), T = CFG.ticks;
const CONTROLS = ['FROZEN', 'NOINHERIT', 'SHUFFLE', 'WIPE'], ARMS = ['FULL', ...CONTROLS, 'FEED']; // FEED: diagnostic, not in PASS
const ols = pts => { const n = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n; let sxy = 0, sxx = 0; for (const [x, y] of pts) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; } return sxx ? sxy / sxx : 0; };
const binomTail = (k, n) => { let p = 0; for (let i = k; i <= n; i++) { let c = 1; for (let j = 0; j < i; j++) c = c * (n - j) / (j + 1); p += c; } return p / 2 ** n; };
const sign = xs => { const nz = xs.filter(x => x !== 0), k = nz.filter(x => x > 0).length; return { k, n: nz.length, p: nz.length ? binomTail(k, nz.length) : 1 }; };
const med = xs => { const s = [...xs].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const slopes = (traj, key) => { const pts = traj.map(x => [x.t, x[key]]); return [ols(pts.filter(p => p[0] <= T / 3)), ols(pts.filter(p => p[0] > 2 * T / 3)), ols(pts.filter(p => p[0] > 4 * T / 5))]; };
const R = {};
for (const arm of ARMS) R[arm] = SEEDS.map(seed => {
  const t0 = Date.now(), r = run(seed, arm), sec = (Date.now() - t0) / 1000;
  const [s1, s3, s5] = slopes(r.traj, 'cap'), [k1, k3] = slopes(r.traj, 'laws');
  const last = r.traj.at(-1), CT = last.cap, overall = CT / T;
  const sixths = [1, 2, 3, 4, 5, 6].map(i => r.traj.findLast(p => p.t <= i * T / 6).cap);
  return { seed, sec, s1, s3, s5, CT, overall, accel: s3 - s1, notPlat: s5 - .5 * overall, k1, k3, kAccel: k3 - k1, lawsT: last.laws, usableT: last.usable, depthT: last.depth, wrongUsable: r.wrongUsable, sixths };
});
const S = {};
for (const arm of ARMS) {
  const xs = R[arm], acc = sign(xs.map(x => x.accel)), np = sign(xs.map(x => x.notPlat)), ka = sign(xs.map(x => x.kAccel));
  S[arm] = { accel: acc, notPlateau: np, passesG1: acc.p < .01 && np.p < .01, methodsAccel: ka, medCT: med(xs.map(x => x.CT)), medRatio: med(xs.map(x => x.s1 ? x.s3 / x.s1 : 0)), medLawsT: med(xs.map(x => x.lawsT)), medDepthT: med(xs.map(x => x.depthT)), maxSec: Math.max(...xs.map(x => x.sec)) };
  if (arm !== 'FULL') { const paired = sign(xs.map((x, i) => R.FULL[i].accel - x.accel)); S[arm].pairedVsFull = paired; S[arm].stops = paired.p < .01 && !S[arm].passesG1; }
}
const G1 = S.FULL.passesG1, G2 = Object.fromEntries(CONTROLS.map(a => [a, S[a].stops]));
const verdict = { G1_fullCompounds: G1, G2_controlsStop: G2, PASS: G1 && Object.values(G2).every(Boolean), secondary_methodsAccelerate_FULL: S.FULL.methodsAccel.p < .01 };
writeFileSync(out, JSON.stringify({ seeds: SEEDS, T, cfg: CFG, perSeed: R, summary: S, verdict }, null, 1));
for (const a of ARMS) { const s = S[a]; console.log(a.padEnd(9), `accel ${s.accel.k}/${s.accel.n} p=${s.accel.p.toExponential(2)}`, `notPlat ${s.notPlateau.k}/${s.notPlateau.n} p=${s.notPlateau.p.toExponential(2)}`, `G1=${s.passesG1}`, `medCT ${s.medCT} medRatio ${s.medRatio.toFixed(2)} laws ${s.medLawsT} depth ${s.medDepthT}`, `kAccel ${s.methodsAccel.k}/${s.methodsAccel.n}`, s.pairedVsFull ? `| vsFULL ${s.pairedVsFull.k}/${s.pairedVsFull.n} p=${s.pairedVsFull.p.toExponential(2)} STOPS=${s.stops}` : '', `maxSec ${s.maxSec}`); }
console.log(JSON.stringify(verdict));
