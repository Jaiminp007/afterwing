// node one.mjs <seed> <ARM> [cfg-json]  -> one run, trajectory at tenths of T.
import { run, CFG } from './world.mjs';
const [seed, arm, cfgJson] = [+process.argv[2], process.argv[3], process.argv[4] || '{}'];
const cfg = JSON.parse(cfgJson), T = cfg.ticks || CFG.ticks;
const t0 = Date.now(); const r = run(seed, arm, cfg);
const pick = r.traj.filter(x => x.t % (T / 10) === 0).map(x => `${x.t}:${x.cap}/d${x.meanDepth.toFixed(1)}/${x.maxDepth}`);
console.log(arm, seed, ((Date.now() - t0) / 1000).toFixed(2) + 's', 'acc', r.accepts, 'false', r.falseAccepts, '|', pick.join(' '));
