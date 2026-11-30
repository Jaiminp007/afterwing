// Dev-only sensitivity (seeds 1-4, FULL): slope ratio, C(T), mean depth at T/3 and T, level arrival times.
import { run, CFG } from '../world.mjs';
const cfg = JSON.parse(process.argv[2] || '{}'), T = cfg.ticks || CFG.ticks, arm = process.argv[3] || 'FULL';
const ols = pts => { const n = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n; let sxy = 0, sxx = 0; for (const [x, y] of pts) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; } return sxy / sxx; };
const out = [];
for (const s of [1, 2, 3, 4]) {
  const t0 = Date.now(), r = run(s, arm, cfg), sec = (Date.now() - t0) / 1000, tr = r.traj, pts = tr.map(x => [x.t, x.cap]);
  const s1 = ols(pts.filter(p => p[0] <= T / 3)), s3 = ols(pts.filter(p => p[0] > 2 * T / 3)), s5 = ols(pts.filter(p => p[0] > 4 * T / 5)), CT = pts.at(-1)[1];
  const arrive = []; for (let j = (cfg.d0 ?? CFG.d0) + 1; j < (cfg.D ?? CFG.D); j++) { const x = tr.find(p => p.meanDepth >= j - .5); if (!x) break; arrive.push(`${j}@${x.t}`); }
  out.push(`s${s} ratio ${(s3 / s1).toFixed(2)} s5/ov ${(s5 / (CT / T)).toFixed(2)} CT ${CT} depth(T/3) ${tr.find(p => p.t >= T / 3).meanDepth.toFixed(1)} depth(T) ${tr.at(-1).meanDepth.toFixed(1)} arrivals ${arrive.join(',')} ${sec}s`);
}
console.log(arm, JSON.stringify(cfg)); for (const l of out) console.log('  ' + l);
