// Post-screen diagnosis, not another gate: reproduce only R's FULL arm on the two motivating forests.
import { existsSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { run, CFG } from '../design-r/world.mjs';
import { checkSeed } from './world.mjs';

for (const family of [3, 5]) {
  const out = new URL(`./screen/r-baseline-${family}.json.gz`, import.meta.url);
  if (existsSync(out)) throw new Error(`output already exists: ${out}`);
  const { createForest: forest } = await import(`../../blind/r-world-${family}.mjs`);
  const start = performance.now(), cpu = process.cpuUsage(), rows = [];
  for (let seed = 9301; seed <= 9316; seed++) {
    checkSeed(seed);
    const t = performance.now(), row = run(seed, 'FULL', CFG.t1, { forest });
    row.sec = (performance.now() - t) / 1000; rows.push(row);
  }
  const used = process.cpuUsage(cpu);
  writeFileSync(out, gzipSync(JSON.stringify({ family, rows, node: process.version,
    elapsedSec: (performance.now()-start)/1000, cpuSec: (used.user+used.system)/1e6 })), { flag: 'wx' });
  console.log('R baseline', family, 'complete');
}
