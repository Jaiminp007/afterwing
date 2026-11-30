// node one.mjs <seed> <ARM> [cfg-json] : one run, prints a sparse trajectory (12 points) and timing.
import { run, CFG } from './world.mjs';
const [seed, arm, cfgJson] = [+process.argv[2], process.argv[3] || 'FULL', process.argv[4] || '{}'];
const cfg = JSON.parse(cfgJson), T = cfg.ticks || CFG.ticks;
const t0 = Date.now(); const r = run(seed, arm, cfg); const sec = (Date.now() - t0) / 1000;
const pts = [1,2,3,4,5,6,7,8,9,10,11,12].map(k => r.traj.findLast(p => p.t <= k * T / 12));
console.log(JSON.stringify({ seed, arm, sec, disc: r.discoveries, wrongUsable: r.wrongUsable }));
for (const p of pts) console.log(p.t, 'cap', p.cap, 'laws', p.laws, 'usable', p.usable, 'correct', p.correct, 'refuted', p.refuted, 'depth', p.depth);
