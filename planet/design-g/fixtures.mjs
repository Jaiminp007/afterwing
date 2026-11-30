import assert from 'node:assert/strict';
import { certify, CFG, draw, simulate } from './world.mjs';
import { signTest } from './gate3.mjs';

const w = draw(1), words = new Set(), signatures = new Set();
for (const [i, pair] of w.tape.entries()) {
  const key = pair.survey.path.join('');
  assert(!words.has(key)); words.add(key);
  for (const [j, site] of [pair.lesson, pair.survey].entries()) {
    const truth = w.truth[2 * i + j];
    assert(!signatures.has(truth[0])); signatures.add(truth[0]);
    assert.equal(site.examples.length, j ? 14 : 17);
    assert(!certify([truth[0], truth[1] ^ 8], truth));
    assert(!certify([truth[0] ^ 1024, truth[1]], truth));
  }
}
const full = simulate(1, w.tape, 'FULL');
assert(full.table.every((v, a) => v < 0 || v === w.truthTable[a]));
const data = simulate(1, w.tape, 'DATA-MATCHED', full.publications);
assert(data.table.every(v => v === -1));
assert.deepEqual(data.publications, full.publications);
assert(data.c.blocked > 0);
// Changing one published lesson in the replay changes the start at use, not the fly's own fitted lesson.
const altered = [...full.publications], start = altered[0][1];
altered[0] = [altered[0][0], start ? 0 : 1];
const replay = simulate(1, w.tape, 'DATA-MATCHED', altered);
assert.deepEqual(replay.outputs[0], data.outputs[0]);
assert.equal(replay.c.archiveNonzero - data.c.archiveNonzero, start ? -1 : 1);
assert.equal(data.c.archiveReads, CFG.flies * CFG.generations);
assert.deepEqual(signTest([...Array(13).fill(1), 0, 0, 0]), { k: 13, n: 16, ties: 3, tail: '697/65536', pass: false });
assert.deepEqual(signTest([...Array(14).fill(1), 0, 0]), { k: 14, n: 16, ties: 2, tail: '137/65536', pass: true });
console.log('Dev 1: unique site functions and survey words, certification, write blocking, archive read intervention, and exact sign thresholds passed.');
