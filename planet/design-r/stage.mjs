import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ARMS, CFG, run } from './world.mjs';
import { score, verdict } from './gate.mjs';

const [family, spec, out] = process.argv.slice(2);
if (!family || !/^\d+-\d+$/.test(spec) || !out || process.argv.length !== 5)
  throw new Error('usage: node stage.mjs <family.mjs|home> <lo-hi> <out.json>');
const [lo, hi] = spec.split('-').map(Number), runId = (process.env.R_RUN_ID || '').trim() || null;
if (!(lo >= 1 && hi <= 0xffffffff && hi >= lo) || (!runId && lo <= 999999 && hi >= 960000))
  throw new RangeError('invalid or reserved seed range');
if (runId && hi - lo + 1 !== 48) throw new Error('registered stage needs 48 seeds');
const seeds = Array.from({ length: hi - lo + 1 }, (_, i) => i + lo);
const forest = family === 'home' ? undefined : (await import(pathToFileURL(resolve(family)))).createForest;
if (family !== 'home' && typeof forest !== 'function') throw new TypeError('family must export createForest');
writeFileSync(out, '', { flag: 'wx' });
const rows = [], start = performance.now(), cpuStart = process.cpuUsage();
for (const seed of seeds) {
  let full;
  for (const arm of ARMS) {
    const t = performance.now();
    const r = run(seed, arm, CFG.t1, { registered: !!runId, forest,
      grantsPerPlot: arm === 'VMFEED' ? full.grantsPerPlot : undefined,
      fitsPerPlot: arm === 'CLOCK' || arm === 'CLOCK3' ? full.fitsPerPlot : undefined });
    r.sec = (performance.now() - t) / 1000;
    if (arm === 'FULL') full = r;
    r.metrics = score(r);
    rows.push(r);
  }
  console.log('seed', seed, 'done');
}
const v = verdict(rows, seeds), cpu = process.cpuUsage(cpuStart);
const elapsedSec = (performance.now() - start) / 1000, cpuSec = (cpu.user + cpu.system) / 1e6;
writeFileSync(out, JSON.stringify({ runId, family, seeds, cfg: CFG, arms: ARMS, node: process.version,
  rows, verdict: v, elapsedSec, cpuSec }, (_, x) => typeof x === 'bigint' ? String(x) : x));
for (const a of ARMS) console.log(a, 'order/factor/A+', v.own[a].order.wins, v.own[a].factor.wins, v.own[a].Aplus.wins,
  'paired D/A', v.paired[a]?.wins ?? '-', v.pairedA[a]?.wins ?? '-', 'of', seeds.length);
console.log({ a: v.a, b: v.b, headroom: v.headroom, late: v.late, c: v.c, d: v.d, e: v.e,
  integrity: v.integrity, part2: v.part2, pass: v.pass, elapsedSec, cpuSec });
