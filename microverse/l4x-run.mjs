// L4-X batch runner: l4d-run.mjs plus --world <microverse/l4x-world-K.mjs>.
// L4-D (L4 at the L3 standard) batch runner. Refuses uncommitted code; hashes every loaded file.
// usage: node microverse/l4d-run.mjs --arms <arms.json> --seeds <lo-hi[,lo-hi]> --out <file.ndjson> [--workers N]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, '..');
export const CFG = Object.freeze({ nBlocks: 2, blockSize: 8, nFast: 1, toxin: 0.78, blockEvery: 3400, modeEvery: 1000, driftEvery: 200, slowDriftEvery: 1000, ticks: 20000, every: 100, lateFrom: 10000 });

if (isMainThread) {
  const a = process.argv.slice(2), opt = {};
  for (let i = 0; i < a.length; i += 2) opt[a[i].replace(/^--/, '')] = a[i + 1];
  for (const k of ['arms', 'seeds', 'out', 'world']) if (!opt[k]) { console.error('missing --' + k); process.exit(2); }
  const rel = f => path.relative(repo, path.resolve(f)).split(path.sep).join('/');
  const files = ['microverse/l4x.mjs', 'microverse/l4x-run.mjs', 'microverse/l4x-score.mjs', 'docs/paper/stats.mjs', rel(opt.arms), rel(opt.world)];
  const dirty = execSync(`git status --porcelain -- ${files.map(f => JSON.stringify(f)).join(' ')}`, { cwd: repo }).toString().trim();
  const untracked = files.filter(f => !execSync(`git ls-files -- ${JSON.stringify(f)}`, { cwd: repo }).toString().trim());
  if (dirty || untracked.length) { console.error('REFUSING: uncommitted or untracked code:\n' + dirty + '\n' + untracked.join('\n')); process.exit(3); }
  if (fs.existsSync(opt.out)) { console.error('REFUSING: output exists (never overwrite a batch): ' + opt.out); process.exit(4); }
  const head = execSync('git rev-parse HEAD', { cwd: repo }).toString().trim();
  const sha = Object.fromEntries(files.map(f => [f, createHash('sha256').update(fs.readFileSync(path.join(repo, f))).digest('hex').slice(0, 12)]));
  const spec = JSON.parse(fs.readFileSync(opt.arms, 'utf8'));
  const seeds = opt.seeds.split(',').flatMap(r => { const [lo, hi] = r.split('-').map(Number); return Array.from({ length: (hi ?? lo) - lo + 1 }, (_, i) => lo + i); });
  const tasks = []; for (const s of seeds) for (const arm of spec.arms) tasks.push({ seed: s, arm });
  fs.writeFileSync(opt.out, JSON.stringify({ header: true, head, sha, arms: files[4], world: files[5], seedSpec: opt.seeds, seeds, armNames: spec.arms.map(x => x.name), n: tasks.length, cfg: CFG, started: new Date().toISOString() }) + '\n');
  const nW = Math.min(+(opt.workers ?? Math.max(1, os.cpus().length - 1)), tasks.length);
  let next = 0, done = 0;
  for (let k = 0; k < nW; k++) {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { world: path.resolve(opt.world) } });
    const feed = () => { if (next < tasks.length) w.postMessage(tasks[next++]); else w.terminate(); };
    w.on('message', row => { fs.appendFileSync(opt.out, JSON.stringify(row) + '\n'); if (++done % 20 === 0 || done === tasks.length) console.log(`${done}/${tasks.length}`); feed(); });
    w.on('error', e => { console.error(e); process.exit(1); });
    feed();
  }
} else {
  const { runOne } = await import(pathToFileURL(path.join(here, 'l4x.mjs')).href);
  const W = await import(pathToFileURL(workerData.world).href);
  parentPort.on('message', ({ seed, arm }) => { const o = runOne(seed, arm, CFG, W); parentPort.postMessage({ ...o, armName: arm.name, arm, nLate: 100 }); });
}
