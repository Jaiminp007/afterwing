import { run, measures, CFG } from './world.mjs';
const [seed, arm, cfgJson] = [+process.argv[2], process.argv[3], process.argv[4] || '{}'];
const cfg = JSON.parse(cfgJson), T = cfg.ticks || CFG.ticks;
const t0 = Date.now(); const r = run(seed, arm, cfg); const m = measures(r.traj, T);
const last = r.traj[r.traj.length - 1];
console.log(JSON.stringify({ seed, arm, sec: (Date.now() - t0) / 1000, ...m, pop: last.pop, vocab: last.vocab, chunks: last.chunks, discoveries: r.discoveries, coins: r.coins, reads: r.reads, summaryReads: r.summaryReads, wrongReads: r.wrongReads }));
