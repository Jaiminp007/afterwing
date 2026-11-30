// Milestone 7: runs every I2 arm, unchanged, in a blind family's forest on a seed range; one JSON result, never overwritten.
// usage: node stage.mjs <family.mjs> <lo-hi> <out.json>   (env M7_RUN_ID is recorded when set by the registered runner)
import { writeFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { ARMS, CFG, run } from './world.mjs';
import { score, verdict } from './gate.mjs';
const [famPath, spec, out] = process.argv.slice(2);
const { createForest } = await import(new URL(famPath, `file:///${process.cwd().replace(/\\/g, '/')}/`).href);
if (typeof createForest !== 'function') throw new Error('family must export createForest');
const [lo, hi] = spec.split('-').map(Number), seeds = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
writeFileSync(out, '', { flag: 'wx' });
const emit = obj => JSON.stringify(obj, (_, v) => typeof v === 'bigint' ? String(v) : v, 1);
const registered = !!process.env.M7_RUN_ID; // only the registered runner sets this; reserved banks need it
const rows = [];
for (const seed of seeds) {
  const byArm = {};
  for (const arm of ARMS) {
    const t0 = performance.now();
    const r = run(seed, arm, CFG.t1, arm === 'VMFEED' ? { grantsPerPlot: byArm.FULL.grantsPerPlot, registered, forest: createForest } : { registered, forest: createForest });
    r.sec = (performance.now() - t0) / 1000;
    byArm[arm] = r; rows.push(r);
  }
  console.log('seed', seed, 'done');
}
const v = verdict(rows, seeds);
const slim = rows.map(r => ({ ...r, metrics: score(r) }));
writeFileSync(out, emit({ runId: process.env.M7_RUN_ID ?? null, family: famPath, seeds, cfg: CFG, arms: ARMS, node: process.version, rows: slim, verdict: v }));
const f = s => `${s.wins}/${s.n} p=${s.p.toExponential(2)}`;
for (const a of ARMS) console.log(a.padEnd(9), 'order', f(v.own[a].order), 'factor', f(v.own[a].factor), 'A+', f(v.own[a].Aplus), v.paired[a] ? `| FULL>X D ${f(v.paired[a])} A ${f(v.pairedA[a])}` : '');
console.log('late window', f(v.lateWindow), '| knowledge', f(v.knowledge));
console.log(JSON.stringify({ a: v.a, b: v.b, headroom: v.headroom, c: v.c, d: v.d, e: v.e, late: v.late, integrity: v.integrity, pass: v.pass }));
