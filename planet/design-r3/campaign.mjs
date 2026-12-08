// Each seed gets an exclusive archive. A process failure cannot lose other seeds.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { verdict } from './gate.mjs';

export const families = Object.freeze({
  home:'home', rhome:'planet/design-r/world.mjs', estuary:'planet/design-r/toy-family.mjs',
  scree:'planet/design-r/toy-ragged.mjs', family3:'blind/r-world-3.mjs',
  family4:'blind/r-world-4.mjs', family5:'blind/r-world-5.mjs', uniform:'uniformDrift', pilot:'pilotHome'
});
const dir = fileURLToPath(new URL('./', import.meta.url));
const cwd = fileURLToPath(new URL('../../', import.meta.url));
const archive = (name, seed) => `${dir}screen/${name}-${seed}.json.gz`;
export const seedsFor = name => Array.from({length:name === 'home48' ? 48 : 16}, (_, i) => (name === 'home48' ? 9417 : 9401) + i);
const familyFor = name => name === 'home48' ? 'home' : families[name];
export function load(name) {
  const seeds = seedsFor(name);
  const stages = seeds.map(seed => {
    const st = JSON.parse(gunzipSync(readFileSync(archive(name,seed))));
    assert.deepEqual(st.seeds,[seed]); assert.equal(st.family,familyFor(name)); assert.equal(st.runId,null);
    return st;
  });
  const rows = stages.flatMap(st => st.rows);
  return {seeds, rows, stages, v:verdict(rows,seeds)};
}
export function qualifies(passes) {
  return Object.keys(families).filter(n=>passes[n]).length >= 6 &&
    ['family3','family4','family5'].filter(n=>passes[n]).length >= 2;
}
async function runOne(name,seed) {
  const file = archive(name,seed);
  if (existsSync(file)) {
    // Do not silently count interrupted/empty outputs as completed work.
    const st = JSON.parse(gunzipSync(readFileSync(file)));
    assert.equal(st.family,familyFor(name)); assert.deepEqual(st.seeds,[seed]); verdict(st.rows,[seed]);
    return;
  }
  const child = spawn(process.execPath,[`${dir}stage.mjs`,familyFor(name),`${seed}-${seed}`,file],
    {cwd,stdio:['ignore','ignore','inherit'],windowsHide:true});
  await new Promise((ok,fail) => {
    child.on('error',fail);
    child.on('exit',c => c === 0 ? ok() : fail(new Error(`${name} ${seed} exit ${c}`)));
  });
  console.log(new Date().toISOString(),name,seed,'done');
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const mode = process.argv[2];
  assert.ok(['screen','extension'].includes(mode));
  if (mode === 'extension') assert.ok(qualifies(Object.fromEntries(Object.keys(families).map(n=>[n,load(n).v.pass]))),
    'home extension requires the completed qualifying screen');
  const names = mode === 'screen' ? Object.keys(families) : ['home48'];
  const queue = seedsFor(names[0]).flatMap(s => names.map(n=>[n,s]));
  // Start the slow family early. Remaining workers service other forests while it runs.
  const heavy = queue.filter(([n])=>n==='family4'), rest = queue.filter(([n])=>n!=='family4');
  async function worker(a,b) { for (;;) { const job = a.shift() ?? b.shift(); if (!job) return; await runOne(...job); } }
  await Promise.all(Array.from({length:6},(_,i)=> i < 2 ? worker(heavy,rest) : worker(rest,heavy)));
  console.log(new Date().toISOString(),'complete',mode);
}
