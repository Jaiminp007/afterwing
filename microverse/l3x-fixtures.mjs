// L3-X fixtures: with no world module, l3x.mjs is bit-identical to l3v.mjs; with a module, it runs.
import assert from 'node:assert/strict';
import * as V from './l3v.mjs';
import * as X from './l3x.mjs';
const cfg = { ticks: 2500, lateFrom: 1000 };
let n = 0;
for (const arm of ['NOREV', 'FIXED_U', 'FIXED_DECK', 'META', 'SHAM', 'META_RESET', 'ORACLE_L2']) {
  const a = V.runOne(901, arm, cfg, { hashes: true }), b = X.runOne(901, arm, cfg, { hashes: true });
  assert.deepEqual(b.hashes, a.hashes, arm); assert.equal(b.popSum, a.popSum); n++;
}
const a = V.runOne(901, 'EVOR', { ...cfg, evorVariant: 'J25' }, { hashes: true }), b = X.runOne(901, 'EVOR', { ...cfg, evorVariant: 'J25' }, { hashes: true });
assert.deepEqual(b.hashes, a.hashes); n++;
const toy = { createRule: (seed) => { let m = 0b11, s = 1; return { step: t => { if (t % 400) return false; m = m === 0b11 ? 0b1100 : 0b11; s = -s; return true; }, value: bits => s * V.walsh(m, bits) }; } };
for (const arm of ['NOREV', 'FIXED_U', 'META', 'SHAM']) { const r = X.runOne(902, arm, cfg, {}, toy); assert.ok(Number.isInteger(r.popSum)); n++; }
assert.throws(() => X.runOne(902, 'ORACLE_L2', cfg, {}, toy)); n++;
console.log(`${n} L3-X fixtures passed`);
