// Screen: FULL + 4 controls on seeds 7201-7216 (tuning used 7201-7204 only). Metrics as fixed in prereg.md.
import { run, CFG } from './world.mjs';
import { writeFileSync } from 'node:fs';
const ARMS = ['FULL', 'NOLEARN', 'NOINHERIT', 'SHUFFLE', 'WIPE'];
// Optional args (for the registered final): node screen.mjs <lo-hi> <out.json>. Logic unchanged.
const [argSeeds, argOut] = process.argv.slice(2);
const SEEDS = argSeeds ? (([lo, hi]) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i))(argSeeds.split('-').map(Number)) : Array.from({ length: 16 }, (_, i) => 7201 + i), FRESH = argSeeds ? SEEDS : SEEDS.filter(s => s >= 7205);
const T = CFG.ticks, at = (r, t) => r.traj.find(x => x.t === t).C;
const metrics = r => {
  const cp = [0, 1, 2, 3, 4, 5, 6].map(k => at(r, k * T / 6)), CT = cp[6];
  const G1 = cp[2] - cp[0], G3 = CT - cp[4], L5 = CT - at(r, 4 * T / 5);
  const accel = G3 > G1, plateau = L5 < 0.5 * CT / 5;
  return { seed: r.seed, arm: r.arm, cp, G1, G3, L5, CT, accel, plateau, pass1: accel && !plateau, prebuilt: r.prebuiltFrac, fill: r.maxFillFrac, pop: r.final.pop, ms: r.ms };
};
// exact one-sided Wilcoxon signed-rank, H1: d > 0. zeros dropped, ties get average ranks.
function wilcoxon(d) {
  d = d.filter(x => x !== 0); const n = d.length; if (!n) return 1;
  const o = d.map((x, i) => [Math.abs(x), i]).sort((a, b) => a[0] - b[0]), rk = new Array(n);
  for (let i = 0; i < n;) { let j = i; while (j + 1 < n && o[j + 1][0] === o[i][0]) j++; for (let k = i; k <= j; k++) rk[o[k][1]] = i + j + 2; i = j + 1; } // doubled ranks
  const W = d.reduce((s, x, i) => s + (x > 0 ? rk[i] : 0), 0), max = rk.reduce((a, b) => a + b, 0);
  let dist = new Float64Array(max + 1); dist[0] = 1;
  for (const r of rk) { const nd = new Float64Array(max + 1); for (let s = 0; s <= max; s++) if (dist[s]) { nd[s] += dist[s] / 2; nd[s + r] += dist[s] / 2; } dist = nd; }
  let p = 0; for (let s = W; s <= max; s++) p += dist[s]; return p;
}
const res = {};
for (const arm of ARMS) { res[arm] = []; for (const s of SEEDS) { const t0 = Date.now(); const r = run(s, arm); r.ms = Date.now() - t0; res[arm].push(metrics(r)); process.stderr.write(`${arm} ${s} ${r.ms}ms C(T)=${res[arm].at(-1).CT}\n`); } }
const med = a => { const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const summary = {};
for (const [name, set] of (argSeeds ? [['final', SEEDS]] : [['all16', SEEDS], ['fresh12', FRESH]])) {
  const pick = arm => res[arm].filter(m => set.includes(m.seed)), F = pick('FULL'), out = { n: set.length };
  out.FULL = { pass1: F.filter(m => m.pass1).length, accel: F.filter(m => m.accel).length, noPlateau: F.filter(m => !m.plateau).length, medPrebuilt: med(F.map(m => m.prebuilt)), maxFill: Math.max(...F.map(m => m.fill)) };
  for (const arm of ARMS.slice(1)) { const X = pick(arm);
    out[arm] = { pCT: wilcoxon(F.map((m, i) => m.CT - X[i].CT)), pG3: wilcoxon(F.map((m, i) => m.G3 - X[i].G3)), ownPass1: X.filter(m => m.pass1).length }; }
  summary[name] = out;
}
writeFileSync(argOut ?? new URL('./screen-results.json', import.meta.url), JSON.stringify({ cfg: CFG, res, summary }, null, 1));
console.log(JSON.stringify(summary, null, 1));
