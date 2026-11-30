import { ARMS, CFG } from './world.mjs';

export function slope(points, column) {
  let x = 0n, y = 0n, xy = 0n, xx = 0n;
  const n = BigInt(points.length);
  for (const pt of points) {
    const t = BigInt(pt[0]), v = BigInt(pt[column]);
    x += t; y += v; xy += t * v; xx += t * t;
  }
  const den = n * xx - x * x;
  if (den <= 0n) throw new Error('undefined OLS slope');
  return [n * xy - x * y, den];
}
const sub = ([a, b], [c, d]) => [a * d - c * b, b * d];
const min = (a, b) => a < b ? a : b;
export const display = ([a, b]) => Number(a) / Number(b);
export function sign(signs) {
  const wins = signs.filter(x => x > 0n).length, n = BigInt(signs.length);
  let c = 1n, upper = 0n;
  for (let i = 0n; i <= n; i++) {
    if (i >= BigInt(wins)) upper += c;
    c = c * (n - i) / (i + 1n);
  }
  const den = 2n ** n;
  return { wins, n: Number(n), ties: signs.filter(x => x === 0n).length,
    tail: `${upper}/${den}`, p: Number(upper) / Number(den), pass: upper * 100n < den };
}
export function score(r) {
  if (r.traj.length !== CFG.t1 / CFG.sample || r.traj.some(([t], i) => t !== (i + 1) * CFG.sample))
    throw new Error('missing or shifted sample');
  const quarters = Array.from({ length: 4 }, (_, i) =>
    r.traj.filter(([t]) => t > i * CFG.t0 && t <= (i + 1) * CFG.t0));
  const s = quarters.map(q => slope(q, 1)), k = quarters.map(q => slope(q, 2));
  const order = min(sub(s[3], s[2])[0], sub(s[2], s[1])[0]);
  const ratio = 5n * s[3][0] * s[1][1] - 6n * s[1][0] * s[3][1];
  const D = sub(s[3], s[1]), A = sub(k[3], k[1]);
  return { seed: r.seed, s, k, order, ratio, D, A };
}
export function verdict(rows, seeds) {
  const scored = {}, own = {}, paired = {};
  if (rows.length !== seeds.length * ARMS.length || new Set(seeds).size !== seeds.length || !seeds.length)
    throw new Error('incomplete screen');
  for (const arm of ARMS) {
    const xs = seeds.map(seed => {
      const rs = rows.filter(r => r.arm === arm && r.seed === seed);
      if (rs.length !== 1) throw new Error(`missing or repeated ${arm} ${seed}`);
      return score(rs[0]);
    });
    scored[arm] = xs;
    const order = sign(xs.map(x => x.order)), factor = sign(xs.map(x => x.ratio));
    own[arm] = { order, factor, allThree: xs.filter(x => x.order > 0n && x.ratio > 0n).length,
      passesA: order.pass && factor.pass };
    if (arm !== 'FULL') paired[arm] = sign(xs.map((x, i) => sub(scored.FULL[i].D, x.D)[0]));
  }
  const knowledge = sign(scored.FULL.map(x => x.A[0]));
  const vsFeed = sign(scored.FULL.map((x, i) => sub(x.A, scored.FEED[i].A)[0]));
  const a = own.FULL.passesA, b = rows.filter(r => r.arm === 'FULL').every(r => 2n * BigInt(r.ever) <= BigInt(r.reachable));
  const c = Object.values(paired).every(s => s.pass), d = knowledge.pass && vsFeed.pass;
  const e = ARMS.slice(1).every(arm => !own[arm].passesA);
  const integrity = rows.every(r => r.attempts === CFG.flies * CFG.t1 &&
    (r.arm !== 'NOINHERIT' || (r.erasedFits > 0 && r.keyed > 0 && r.inheritedUses === 0)));
  return { own, paired, knowledge, vsFeed, a, b, c, d, e, integrity, pass: a && b && c && d && e && integrity };
}
