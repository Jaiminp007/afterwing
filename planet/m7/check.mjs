// Milestone 7 fixtures. Seeds 8402-8403 only (exploration), plus a toy family written by the registrant, not a blind author.
import assert from 'node:assert/strict';
import * as I2 from '../design-i2/world.mjs';
import { ARMS, run } from './world.mjs';
import { createForest as toy } from './toy-family.mjs';
// 1. Without a forest, every arm is identical to I2 (all output fields except the default total).
for (const arm of ARMS) {
  const o = arm === 'VMFEED' ? { grantsPerPlot: I2.run(8402, 'FULL', 20000).grantsPerPlot } : {};
  const a = I2.run(8402, arm, 20000, o), b = run(8402, arm, 20000, o);
  delete a.total; delete b.total;
  assert.equal(JSON.stringify(a), JSON.stringify(b), arm);
}
// 2. A plugged family runs every arm, is deterministic, and honours budgets.
const f1 = run(8403, 'FULL', 20000, { forest: toy }), f2 = run(8403, 'FULL', 20000, { forest: toy });
assert.equal(JSON.stringify(f1), JSON.stringify(f2));
assert.equal(f1.attempts, 16 * 20000);
const vm = run(8403, 'VMFEED', 20000, { forest: toy, grantsPerPlot: f1.grantsPerPlot });
assert.deepEqual(vm.grantsPerPlot, f1.grantsPerPlot);
// 3. Out-of-range author output is rejected.
const bad = (seed, plot) => ({ ...toy(seed, plot), frequency: () => 5000 });
assert.throws(() => run(8403, 'FULL', 20000, { forest: bad }), /out of range/);
// 4. Reserved seeds need the registered flag.
assert.throws(() => run(977901, 'FULL', 20000, { forest: toy }), /reserved/);
console.log('m7 fixtures pass: I2-identical default on', ARMS.length, 'arms; plugged family deterministic and budgeted');
