import { run } from './world.mjs';
const r = run(+process.argv[2], process.argv[3] || 'FULL', JSON.parse(process.argv[4] || '{}'));
for (const p of r.traj.filter((_, i) => i % 40 === 39)) console.log(p.t, p.cap.toFixed(1), p.pop, p.front, p.stuck, p.vocab.toFixed(0), p.chunks.toFixed(1));
