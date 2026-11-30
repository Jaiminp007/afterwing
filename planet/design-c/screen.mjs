// Screen: 5 arms x seeds 7301-7316, measures per definitions.md. Writes screen.json.
import { run, measures, CFG } from './world.mjs';
import { writeFileSync } from 'node:fs';
// Optional args (for the registered final): node screen.mjs <lo-hi> <out.json>. Logic unchanged.
const [argSeeds, argOut] = process.argv.slice(2);
const ARMS = ['FULL', 'NOLEARN', 'NOINHERIT', 'SHUFFLE', 'WIPE'], SEEDS = argSeeds ? (([lo, hi]) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i))(argSeeds.split('-').map(Number)) : [...Array(16)].map((_, i) => 7301 + i), T = CFG.ticks;
const binomTail = (k, n) => { let p = 0; for (let i = k; i <= n; i++) { let c = 1; for (let j = 0; j < i; j++) c = c * (n - j) / (j + 1); p += c; } return p / 2 ** n; };
const sign = xs => { const nz = xs.filter(x => x !== 0); const k = nz.filter(x => x > 0).length; return { k, n: nz.length, p: binomTail(k, nz.length) }; };
const med = xs => { const s = [...xs].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const R = {};
for (const arm of ARMS) {
  R[arm] = SEEDS.map(seed => { const t0 = Date.now(); const r = run(seed, arm); const m = measures(r.traj, T);
    const last = r.traj.at(-1); return { seed, sec: (Date.now() - t0) / 1000, ...m, d: m.G3 - m.G1, pop: last.pop, vocab: last.vocab, coins: r.coins, wrongReads: r.wrongReads }; });
}
const S = {};
for (const arm of ARMS) {
  const xs = R[arm];
  S[arm] = {
    curveMean: [0, 1, 2, 3, 4, 5].map(i => xs.reduce((a, x) => a + x.curve[i], 0) / xs.length),
    G1: med(xs.map(x => x.G1)), G3: med(xs.map(x => x.G3)), G5: med(xs.map(x => x.G5)), fin: med(xs.map(x => x.fin)),
    medD: med(xs.map(x => x.d)), medG5ratio: med(xs.map(x => x.G5 / x.fin)),
    accelSign: sign(xs.map(x => x.d)), notPlateauSign: sign(xs.map(x => (x.G5 >= .1 * x.fin ? 1 : -1))),
    maxSec: Math.max(...xs.map(x => x.sec)),
  };
  if (arm !== 'FULL') {
    const paired = sign(xs.map((x, i) => R.FULL[i].d - x.d));
    const b = S[arm].medD <= 0 || S[arm].medG5ratio < .1;
    S[arm].pairedVsFull = paired; S[arm].armFails = b; S[arm].stops = paired.p < .01 && b;
  }
}
writeFileSync(argOut ?? 'screen.json', JSON.stringify({ seeds: SEEDS, T, perSeed: R, summary: S }, null, 1));
for (const arm of ARMS) { const s = S[arm]; console.log(arm.padEnd(9), 'curve', s.curveMean.map(v => v.toFixed(1)).join(' '), '| med G1', s.G1.toFixed(1), 'G3', s.G3.toFixed(1), 'G5', s.G5.toFixed(1), 'fin', s.fin.toFixed(1), '| accel', `${s.accelSign.k}/${s.accelSign.n} p=${s.accelSign.p.toExponential(2)}`, 'notPlat', `${s.notPlateauSign.k}/${s.notPlateauSign.n} p=${s.notPlateauSign.p.toExponential(2)}`, s.pairedVsFull ? `| vsFULL ${s.pairedVsFull.k}/${s.pairedVsFull.n} p=${s.pairedVsFull.p.toExponential(2)} armFails=${s.armFails} STOPS=${s.stops}` : '', 'maxSec', s.maxSec); }
