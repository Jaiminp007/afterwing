// L4-X fixtures: without a world module l4x.mjs equals l4d.mjs exactly; with a module it runs.
import assert from 'node:assert/strict';
import * as D from './l4d.mjs';
import * as X from './l4x.mjs';
const cfg = { nBlocks: 2, blockSize: 8, nFast: 1, toxin: .78, blockEvery: 3400, modeEvery: 1000, driftEvery: 200, slowDriftEvery: 1000, ticks: 2500, every: 100, lateFrom: 1000 };
const auto = { kind: 'l2', l2: 'autostep', mu: .18, inheritL2: true };
const m3 = { ...auto, usesQ: true, inheritQ: true, l3: 'learn', l3Rule: 'du_both', eta3: .18, s2Min: 1.5, qHalf: 8 };
let n = 0;
for (const arm of [{ kind: 'fixed', alpha: .05 }, auto, m3, { ...m3, l3: 'shamwalk' }, { ...m3, l3: 'reset', inheritQ: false }, { ...auto, usesQ: true, l3: 'evor', pm: 0, standing: true }]) {
  const a = D.runOne(6201, { ...arm, name: 'x' }, cfg), b = X.runOne(6201, { ...arm, name: 'x' }, cfg);
  assert.equal(b.popSum, a.popSum); assert.equal(b.bites, a.bites); assert.equal(b.skill, a.skill); n++;
}
const toy = { createRule: () => { const w = Float64Array.from({ length: 16 }, (_, i) => (i % 3) - 1); return { step: t => { if (t % 500) return false; w.reverse(); return true; }, value: b => { let s = 0; for (let i = 0; i < 16; i++) s += w[i] * b[i]; return s; } }; } };
for (const arm of [auto, m3]) { const r = X.runOne(6202, { ...arm, name: 'x' }, cfg, toy); assert.ok(Number.isInteger(r.popSum)); n++; }
console.log(`${n} L4-X fixtures passed`);
