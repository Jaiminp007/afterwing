// Tuning helper (seeds 7201-7204 only). usage: node tune.mjs ARM '{"cfg":1}' seed...
import { run } from './world.mjs';
const [arm, cfg, ...seeds] = process.argv.slice(2);
for (const s of seeds) { const t0 = Date.now(); const r = run(+s, arm, JSON.parse(cfg || '{}'));
  console.log(s, arm, (Date.now() - t0) + 'ms', 'C', r.traj.map(x => x.C).join(' '), '| pop', r.final.pop, 'fillmax', r.maxFillFrac.toFixed(2), 'pre', r.prebuiltFrac.toFixed(2)); }
