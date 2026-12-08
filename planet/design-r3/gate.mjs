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
// Review change 3: a row's summary fields must agree with its own trajectory before any gate reads them.
export function summaryOk(r) {
  const last = r.traj?.at(-1);
  return !!last && r.bands === last[3] && r.k === last[2] && r.cap === last[1] && r.bandSlots === CFG.flies * CFG.frequencies &&
    Array.isArray(r.depthFits) && Array.from(r.depthFits).every(n => Number.isSafeInteger(n) && n >= 0);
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
  const at = t => r.traj[t / CFG.sample - 1];
  const late = BigInt(at(80000)[1] - at(70000)[1]) - BigInt(at(70000)[1] - at(60000)[1]); // last 10k increment minus the one before
  const coverage = [20000, 40000, 60000, 80000].map(t => at(t)[3]);
  return { seed: r.seed, s, k, order, ratio, D, A, late, coverage, inc10k: [at(70000)[1] - at(60000)[1], at(80000)[1] - at(70000)[1]] };
}
// The four I2 controls must fail (a). The part-2 comparators may pass it. CLOCK3 is reported, never gated.
export const CONTROLS = ['FEED', 'FROZEN', 'WIPE', 'NOINHERIT'];
export const COMPARATORS = ['SRCONLY', 'ALLGRANT', 'CLOCK', 'VMFEED'];
export function verdict(rows, seeds) {
  const scored = {}, own = {}, paired = {}, pairedA = {};
  if (rows.length !== seeds.length * ARMS.length || new Set(seeds).size !== seeds.length || !seeds.length)
    throw new Error('incomplete screen');
  for (const arm of ARMS) {
    const xs = seeds.map(seed => {
      const rs = rows.filter(r => r.arm === arm && r.seed === seed);
      if (rs.length !== 1) throw new Error(`missing or repeated ${arm} ${seed}`);
      if (!summaryOk(rs[0])) throw new Error(`summary fields disagree with the trajectory: ${arm} ${seed}`);
      return score(rs[0]);
    });
    scored[arm] = xs;
    const order = sign(xs.map(x => x.order)), factor = sign(xs.map(x => x.ratio));
    own[arm] = { order, factor, allThree: xs.filter(x => x.order > 0n && x.ratio > 0n).length,
      passesA: order.pass && factor.pass, Aplus: sign(xs.map(x => x.A[0])) };
    if (arm !== 'FULL') {
      paired[arm] = sign(xs.map((x, i) => sub(scored.FULL[i].D, x.D)[0]));
      pairedA[arm] = sign(xs.map((x, i) => sub(scored.FULL[i].A, x.A)[0]));
    }
  }
  const full = rows.filter(r => r.arm === 'FULL');
  const knowledge = sign(scored.FULL.map(x => x.A[0]));
  const lateWindow = sign(scored.FULL.map(x => x.late));
  const a = own.FULL.passesA;
  const b = full.every(r => 2n * BigInt(r.ever) <= BigInt(r.reachable));
  const headroom = full.every(r => 2 * r.bands < r.bandSlots);
  const c = CONTROLS.every(arm => paired[arm].pass) && paired.VMFEED.pass;
  const d = knowledge.pass && pairedA.FEED.pass && pairedA.VMFEED.pass;
  const e = CONTROLS.every(arm => !own[arm].passesA);
  const matched = (arm, key, total) => full.every(f => {
    const x = rows.find(r => r.seed === f.seed && r.arm === arm);
    return [f, x].every(r => Array.isArray(r[key]) && r[key].length === CFG.flies &&
      Array.from(r[key]).every(n => Number.isSafeInteger(n) && n >= 0 && n <= CFG.t1) &&
      r[key].reduce((a, b) => a + b, 0) === total(r)) && f[key].every((n, i) => n === x[key][i]);
  });
  const vmMatched = matched('VMFEED', 'grantsPerPlot', r => r.grants);
  const clockMatched = matched('CLOCK', 'fitsPerPlot', r => r.depthFits.reduce((a, b) => a + b, 0));
  const clock3Matched = matched('CLOCK3', 'fitsPerPlot', r => r.depthFits.reduce((a, b) => a + b, 0));
  const integrity = vmMatched && clockMatched && clock3Matched && rows.every(r => r.attempts === CFG.flies * CFG.t1 &&
    (r.arm !== 'NOINHERIT' || (r.erasedFits > 0 && r.keyed > 0 && r.inheritedUses === 0)));
  const late = lateWindow.pass;
  const part2 = COMPARATORS.every(arm => paired[arm].pass && pairedA[arm].pass);
  const part1 = a && b && headroom && c && d && e && late && integrity;
  return { own, paired, pairedA, knowledge, lateWindow, a, b, headroom, c, d, e, late, vmMatched,
    clockMatched, clock3Matched, integrity, part1, part2, pass: part1 && part2 };
}