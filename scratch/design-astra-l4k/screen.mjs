import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { mean } from '../../docs/paper/stats.mjs';
import { grids, hindsight, make, oracle } from './arms.mjs';
import { EPOCH, GENS, LIFE, SKIP, run } from './world.mjs';

export const at = name => new URL(name, import.meta.url);
const path = fileURLToPath(import.meta.url);
export const read = name => JSON.parse(fs.readFileSync(at(name), 'utf8'));
const save = (name, x) => fs.writeFileSync(at(name), JSON.stringify(x, null, 2) + '\n', { flag: 'wx' });
export const raw = stage => fs.readFileSync(at(`${stage}.ndjson`), 'utf8').trim().split('\n').map(JSON.parse);
const hashes = () => Object.fromEntries(['arms.mjs', 'world.mjs', 'screen.mjs', 'protocol.md'].map(n =>
  [n, createHash('sha256').update(fs.readFileSync(at(n))).digest('hex')]));
const sum = a => a.reduce((s, x) => s + x, 0);
export function checked(stage) {
  const { specs, seeds, hash } = read(`${stage}.json`), rr = raw(stage), seen = new Set(), flips = new Map();
  assert.deepEqual(hash, hashes());
  assert.equal(rr.length, specs.length * seeds.length);
  for (const r of rr) {
    assert(seeds.includes(r.seed) && specs.some(s => s.name === r.arm));
    const key = `${r.seed}:${r.arm}`; assert(!seen.has(key)); seen.add(key);
    assert.equal(r.pops.length, GENS);
    assert(r.pops.every(n => Number.isInteger(n) && n >= 0));
    assert.equal(r.popSum, sum(r.pops.slice(SKIP))); assert.equal(r.born, 48 + sum(r.pops));
    assert.equal(r.bites, sum(r.lateBites)); assert.equal(r.good, sum(r.lateGood));
    assert.equal(r.scouts + r.probes, r.good); assert(r.bites > 0);
    assert(r.lateBites.every((n, j) => n === 2 * LIFE * (j ? r.pops[j-1] : 48)));
    assert(r.lateGood.every((n, j) => n >= 0 && n <= r.lateBites[j]));
    if (flips.has(r.seed)) assert.equal(r.flips, flips.get(r.seed)); else flips.set(r.seed, r.flips);
  }
  return rr;
}
const flatGroups = ['fixed', 'bases', 'shares', 'joint', 'pairs', 'cavity', 'marginal', 'recursive', 'evos'];
const best = (rr, arr) => {
  const score = s => mean(rr.filter(r => r.arm === s.name).map(r => r.popSum));
  return arr.reduce((a, s) => score(s) > score(a) ? s : a);
};
function lock(stage) {
  const seeds = Array.from({ length: 16 }, (_, i) => (stage === 'tune' ? 954001 : 954017) + i);
  if (stage === 'tune') return { seeds, specs: [...Object.values(grids).flat(), ...hindsight, oracle], hash: hashes() };
  if (stage === 'hold') {
    const rr = checked('tune'), wins = Object.fromEntries(Object.entries(grids).map(([g, a]) => [g, best(rr, a)]));
    wins.F = best(rr, flatGroups.map(g => wins[g]));
    const mate = grids.marginal.find(s => s.rate === wins.metas.rate);
    const specs = [...new Map([...flatGroups.map(g => wins[g]), mate, oracle, ...hindsight].map(s => [s.name, s])).values()];
    const controls = ['nowrite', 'sham'].map(kind => ({ name: kind.toUpperCase(), kind, rate: wins.metas.rate }));
    return { seeds, specs, hash: hashes(), wins, conditional: [wins.metas, ...controls], mate };
  }
  assert.equal(stage, 'learned');
  const h = read('hold.json'), rr = checked('hold'), { F, fixed } = h.wins;
  const total = s => sum(rr.filter(r => r.arm === s.name).map(r => r.popSum));
  assert(2 * total(oracle) - 3 * total(F) + total(fixed) > 0, 'oracle stopped the learned batch');
  return { seeds, specs: h.conditional, hash: hashes() };
}
async function batch(stage) {
  const job = read(stage + '.json'); assert.deepEqual(job.hash, hashes());
  const items = job.specs.flatMap(s => job.seeds.map(seed => [seed, s]));
  const fd = fs.openSync(at(stage + '.ndjson'), 'wx');
  let count = 0;
  await Promise.all(Array.from({ length: 5 }, () => new Promise((ok, fail) => {
    const w = new Worker(path, { workerData: true });
    w.on('error', fail);
    w.on('exit', code => code === 0 ? ok() : fail(Error('worker ' + code)));
    w.on('message', r => {
      if (r) { fs.writeSync(fd, JSON.stringify(r) + '\n'); count++; }
      w.postMessage(items.pop() ?? null);
    });
  })));
  fs.closeSync(fd); checked(stage); save(stage + '.complete.json', { count, at: new Date().toISOString() });
}
if (!isMainThread) {
  assert(workerData);
  parentPort.on('message', args => {
    if (!args) return parentPort.close();
    parentPort.postMessage(run(...args, make));
  });
  parentPort.postMessage(null);
} else if (process.argv[1] === path) {
  const [action, stage] = process.argv.slice(2);
  if (action === 'launch') {
    assert(['tune','hold','learned'].includes(stage));
    const job = lock(stage); save(stage + '.json', { ...job, lockedAt: new Date().toISOString() });
    const fd = fs.openSync(at(stage + '.out'), 'wx');
    const child = spawn(process.execPath, [path, 'run', stage], { detached: true, windowsHide: true, stdio: ['ignore', fd, fd] });
    child.unref(); fs.closeSync(fd); console.log(stage, child.pid, job.specs.length, job.seeds);
  } else if (action === 'run') await batch(stage);
  else throw Error('use launch tune, hold or learned');
}
export { EPOCH, GENS, SKIP };
