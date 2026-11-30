// Dev-only check (seeds 101-148): does WIPE's sawtooth phase bias slope3 > slope1?
import { run, CFG } from '../world.mjs';
const T = CFG.ticks, [arm, cfgJson] = process.argv.slice(2), cfg = JSON.parse(cfgJson || '{}');
const ols = pts => { const n = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n; let sxy = 0, sxx = 0; for (const [x, y] of pts) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; } return sxy / sxx; };
let k = 0; const rs = [];
for (let s = 101; s <= 148; s++) { const pts = run(s, arm, cfg).traj.map(x => [x.t, x.cap]); const s1 = ols(pts.filter(p => p[0] <= T / 3)), s3 = ols(pts.filter(p => p[0] > 2 * T / 3)); if (s3 > s1) k++; rs.push(s3 / s1); }
rs.sort((a, b) => a - b); console.log(arm, JSON.stringify(cfg), `accel ${k}/48`, 'median ratio', rs[24].toFixed(3));
