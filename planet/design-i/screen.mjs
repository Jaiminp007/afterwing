import { createHash } from 'node:crypto';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { ARMS, CFG, run } from './world.mjs';
import { score, verdict } from './gate.mjs';

const mode = process.argv[2];
if (!['dev', 'screen'].includes(mode) || process.argv.length !== 3) throw new Error('expected dev or screen');
const seeds = mode === 'dev' ? [1, 2, 3, 4, 5] : Array.from({ length: 16 }, (_, i) => 8311 + i);
const file = name => new URL(name, import.meta.url);
const emit = obj => JSON.stringify(obj, (_, value) => typeof value === 'bigint' ? String(value) : value);
const output = file(`${mode}.ndjson`);
const hashes = Object.fromEntries(['definitions.md', 'world.mjs', 'gate.mjs', 'screen.mjs'].map(name =>
  [name, createHash('sha256').update(readFileSync(file(name))).digest('hex')]));
writeFileSync(output, emit({ mode, seeds, cfg: CFG, node: process.version, hashes }) + '\n', { flag: 'wx' });
const rows = [];
for (const seed of seeds) {
  for (const arm of ARMS) {
    const start = performance.now(), r = run(seed, arm);
    r.sec = (performance.now() - start) / 1000;
    appendFileSync(output, emit({ ...r, metrics: score(r) }) + '\n');
    rows.push(r);
  }
  console.log('finished all arms', seed);
}
const v = verdict(rows, seeds);
appendFileSync(output, emit({ verdict: v }) + '\n');
console.log(JSON.stringify(v, null, 2));
