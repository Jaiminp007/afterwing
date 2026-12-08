import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { ARMS, CFG, checkSeed, run } from './world.mjs';
import { score, verdict } from './gate.mjs';
import { pilotHome, uniformDrift } from '../design-r2/review-forests.mjs';

const [family, spec, out] = process.argv.slice(2);
if (!family || !/^\d+-\d+$/.test(spec) || !out || process.argv.length !== 5)
  throw new Error('usage: node stage.mjs <family.mjs|home> <lo-hi> <out.json>');
const [lo, hi] = spec.split('-').map(Number);
checkSeed(lo); checkSeed(hi);
if (hi < lo || (lo <= 5 && hi > 5))
  throw new RangeError('invalid or reserved seed range');
if (['R_RUN_ID','R2_RUN_ID','R3_RUN_ID'].some(k => (process.env[k] || '').trim()))
  throw new Error('exploration only; no registered stage');
const seeds = Array.from({ length: hi - lo + 1 }, (_, i) => i + lo);
const forest = family === 'home' ? undefined : family === 'pilotHome' ? pilotHome :
  family === 'uniformDrift' ? uniformDrift : (await import(pathToFileURL(resolve(family)))).createForest;
if (family !== 'home' && typeof forest !== 'function') throw new TypeError('family must export createForest');
writeFileSync(out, '', { flag: 'wx' });
const rows = [], start = performance.now(), cpuStart = process.cpuUsage();
for (const seed of seeds) {
  let full;
  for (const arm of ARMS) {
    const t = performance.now();
    const r = run(seed, arm, CFG.t1, { forest,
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
const json = JSON.stringify({ runId: null, family, seeds, cfg: CFG, arms: ARMS, node: process.version,
  rows, verdict: v, elapsedSec, cpuSec }, (_, x) => typeof x === 'bigint' ? String(x) : x);
writeFileSync(out, out.endsWith('.gz') ? gzipSync(json) : json);
for (const a of ARMS) console.log(a, 'order/factor/A+', v.own[a].order.wins, v.own[a].factor.wins, v.own[a].Aplus.wins,
  'paired D/A', v.paired[a]?.wins ?? '-', v.pairedA[a]?.wins ?? '-', 'of', seeds.length);
console.log({ a: v.a, b: v.b, headroom: v.headroom, late: v.late, c: v.c, d: v.d, e: v.e,
  integrity: v.integrity, part2: v.part2, pass: v.pass, elapsedSec, cpuSec });
