import assert from 'node:assert/strict';
import { ARMS, CFG, fit, run } from './world.mjs';
import { display, score, sign, slope, verdict } from './gate.mjs';
import { validate } from './validate.mjs';
import { createForest as toy } from './toy-family.mjs';

for (let a = 0; a < 17; a++) for (let b = 0; b < 17; b++)
  for (let x = 0; x < 17; x++) for (let z = x + 1; z < 17; z++)
    assert.deepEqual(fit(x, (a*x+b)%17, z, (a*z+b)%17), [a,b]);
assert.deepEqual(slope([[1, 1], [2, 2], [3, 2]], 1), [3n, 6n]);
assert.equal(sign([...Array(14).fill(1n), -1n, 0n]).tail, '137/65536');
assert.equal(sign([...Array(13).fill(1n), ...Array(3).fill(0n)]).pass, false);
assert.equal(sign([...Array(33).fill(1n), ...Array(15).fill(0n)]).pass, true);
assert.equal(sign([...Array(32).fill(1n), ...Array(16).fill(0n)]).pass, false);
const traj = Array.from({ length: CFG.t1 / CFG.sample }, (_, i) => {
  const t = (i+1)*CFG.sample, q = Math.ceil(t/CFG.t0);
  return [t, (q-1)*q*CFG.t0/2 + q*(t-(q-1)*CFG.t0), t, 0];
});
const m = score({ traj });
assert.deepEqual(m.s.map(display), [1,2,3,4]);
assert.ok(m.order > 0n && m.ratio > 0n && m.late === 0n && m.A[0] === 0n);
assert.throws(() => score({ traj: traj.slice(1) }), /sample/);
// Exact input integers. A one-count perturbation disappears when the two slopes are rounded.
const almost = traj.map(([t]) => [t, 1e11*t + Number(t === 70100), 0, 0]);
const tiny = score({ traj: almost });
assert.equal(display(tiny.s[1]), display(tiny.s[3]));
assert.ok(tiny.D[0] > 0n);

// A known root switches its intercept once. No coefficient is revealed by a failed attempt.
const switcher = () => ({ roots: 1, root: () => 5, fanout: () => 0,
  child: () => { throw new Error('leaf'); }, frequency: () => 1, law: (_, epoch) => [0, Number(epoch >= 10)] });
const runs = new Map();
for (const arm of ARMS) {
  const full = runs.get('FULL'), r = run(1, arm, CFG.t1, { forest: switcher,
    grantsPerPlot: full?.grantsPerPlot, fitsPerPlot: full?.fitsPerPlot });
  runs.set(arm, r);
  assert.equal(r.attempts, 1280000); assert.equal(r.cap, r.blindWins + r.keyedWins);
}
const full = runs.get('FULL'), blind = runs.get('SRCONLY'), clk = runs.get('CLOCK');
assert.equal(full.traj[99][2], 16); assert.equal(full.k, 16);
// Amendment R1: the outcome-blind arm revises its stale root from contradicting surface labels, never from the score.
assert.equal(blind.k, 16); assert.ok(blind.contradictions > 0 && blind.refutations === 0);
assert.equal(full.refutations + full.contradictions, 16); assert.equal(full.grants, full.cap);
assert.equal(full.refutations, full.keyed - full.keyedWins); assert.equal(blind.refutations, 0);
assert.ok(blind.keyed >= blind.keyedWins); assert.equal(runs.get('ALLGRANT').grants, 1280000);
assert.equal(runs.get('FROZEN').k, 0);
assert.equal(clk.grants, 0); assert.equal(clk.refutations, 0);
assert.deepEqual(clk.fitsPerPlot, full.fitsPerPlot); assert.equal(clk.k, 16);
assert.deepEqual(clk.fitsPerPlot, Array(16).fill(2));
assert.equal(clk.traj[398][2], 0); assert.equal(clk.traj[399][2], 16);
assert.deepEqual(runs.get('VMFEED').grantsPerPlot, full.grantsPerPlot);
const vm = runs.get('VMFEED'), ni = runs.get('NOINHERIT');
assert.ok(ni.keyed && ni.erasedFits && ni.inheritedUses === 0);
const result = () => verdict([...runs.values()], [1]);
assert.ok(result().integrity);
clk.fitsPerPlot[0]++; assert.ok(!result().clockMatched); clk.fitsPerPlot[0]--;
vm.grantsPerPlot[0]++; assert.ok(!result().vmMatched); vm.grantsPerPlot[0]--;

// A positive fixture for the entire decision, then defeat part 2 by an exact ALLGRANT tie.
const seeds = Array.from({ length: 8 }, (_, i) => 8501+i);
const rising = traj.map(([t,c]) => [t, c + Math.max(0, t-70000), c, 16]);
const flat = traj.map(([t]) => [t,t,0,0]);
const withTraj = (r, tr) => ({ ...r, traj: tr, cap: tr.at(-1)[1], k: tr.at(-1)[2], bands: tr.at(-1)[3] });
const synthetic = seeds.flatMap(seed => [...runs.values()].map(r => withTraj({ ...r, seed, ever: 1, reachable: 2 },
  r.arm === 'FULL' ? rising : flat)));
assert.equal(verdict(synthetic, seeds).pass, true);
for (const [i, r] of synthetic.entries()) if (r.arm === 'ALLGRANT') synthetic[i] = withTraj(r, rising);
const tie = verdict(synthetic, seeds);
assert.ok(tie.part1 && !tie.part2 && !tie.pass && tie.pairedA.ALLGRANT.ties === 8);
assert.throws(() => verdict(synthetic.slice(1), seeds), /incomplete/);
// A summary field that disagrees with the trajectory is an error (review change 3).
assert.throws(() => verdict(synthetic.map((r, i) => i ? r : { ...r, bands: r.bands + 1 }), seeds), /summary/);
// Reserved registered banks are refused without the registered flag (review change 3).
for (const seed of [960000, 983001, 999999]) assert.throws(() => run(seed, 'FULL', CFG.t0), /reserved/);
// CLOCK3 is matched like CLOCK and back-loads its deliveries.
const c3 = runs.get('CLOCK3');
assert.deepEqual(c3.fitsPerPlot, full.fitsPerPlot); clk.fitsPerPlot = clk.fitsPerPlot;
c3.fitsPerPlot[0]++; assert.ok(!result().clock3Matched); c3.fitsPerPlot[0]--;

assert.deepEqual(run(2,'FULL',CFG.t0,{forest:toy}), run(2,'FULL',CFG.t0,{forest:toy}));
assert.throws(() => run(1,'CLOCK',CFG.t0), /counts/);
assert.throws(() => run(1,'VMFEED',CFG.t0), /counts/);
assert.throws(() => validate(() => ({ ...switcher(), law: () => [0,0] })), /no law drift/);
assert.throws(() => validate(() => ({ ...switcher(), law: (_, e) => [e,0] })), /out of range/);
assert.throws(() => validate(() => ({ ...switcher(), roots: 2 })), /repeated site/);
// Review change 2: a per-instance stateful generator memoized by id passes same-order reads but not reversed reads.
const leaky = (seed, plot) => { let st = seed * 31 + plot; const memo = new Map();
  return { roots: 4, root: i => i, fanout: (id, l) => l < 6 ? 2 : 0, child: (id, j) => 4 + 2 * id + j,
    frequency: id => { if (!memo.has(id)) memo.set(id, (st = (st * 1103515245 + 12345) >>> 0) % 4096); return memo.get(id); },
    law: (id, e) => [(id + e) % 17, id % 17] }; };
assert.throws(() => validate(leaky), /nondeterministic/);
validate(toy); validate((s, p) => ({ ...switcher(), law: (_, e) => [0, Number(e >= 10)] }));
console.log('R fixtures pass: exact gate, refutation and recovery, budgets, matching, determinism, drift contract');
