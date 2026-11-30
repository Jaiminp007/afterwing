import assert from 'node:assert/strict';
import { CFG, fit, run } from './world.mjs';
import { display, score, sign, slope } from './gate.mjs';

for (let a = 0; a < 17; a++) for (let b = 0; b < 17; b++)
  for (let x = 0; x < 17; x++) for (let z = x + 1; z < 17; z++)
    assert.deepEqual(fit(x, (a*x+b)%17, z, (a*z+b)%17), [a,b]);
assert.deepEqual(slope([[1, 1], [2, 2], [3, 2]], 1), [3n, 6n]);
assert.equal(sign(Array(16).fill(1n)).tail, '1/65536');
assert.equal(sign([...Array(14).fill(1n), 0n, -1n]).tail, '137/65536');
assert.equal(sign([...Array(13).fill(1n), ...Array(3).fill(0n)]).pass, false);
const traj = Array.from({ length: CFG.t1 / CFG.sample }, (_, i) => {
  const t = (i+1)*CFG.sample, q = Math.ceil(t/CFG.t0);
  return [t, (q-1)*q*CFG.t0/2 + q*(t-(q-1)*CFG.t0), t, 0];
});
const m = score({ seed: 1, traj });
assert.deepEqual(m.s.map(display), [1, 2, 3, 4]);
assert.ok(m.order > 0n && m.ratio > 0n && m.A[0] === 0n);
assert.throws(() => score({ traj: traj.slice(1) }), /sample/);
const frozen = run(1, 'FROZEN', CFG.t0);
assert.equal(frozen.cap, frozen.blindWins);
assert.equal(frozen.k, 0);
assert.equal(frozen.attempts, CFG.flies*CFG.t0);
// I2: late-window and VMFEED grant matching.
assert.ok(m.late === 0n, 'linear within Q4 gives a tied late window');
const full = run(8401, 'FULL', CFG.t0), vm = run(8401, 'VMFEED', CFG.t0, { grantsPerPlot: full.grantsPerPlot });
assert.deepEqual(vm.grantsPerPlot, full.grantsPerPlot);
assert.equal(vm.attempts, full.attempts);
assert.throws(() => run(8401, 'VMFEED', CFG.t0), /grant counts/);
const src = run(8401, 'SRCONLY', CFG.t0);
assert.ok(src.grants > 0 && src.keyed > 0);
assert.throws(() => run(965000, 'FULL', CFG.t0), /reserved/);
console.log('all affine fits, exact gate fixtures and frozen T0 budget pass');
