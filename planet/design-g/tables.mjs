import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { ARMS } from './world.mjs';
import { rate, verdictOf } from './gate3.mjs';

const file = name => new URL(name, import.meta.url);
const bytes = name => readFileSync(file(name));
const hash = name => createHash('sha256').update(bytes(name)).digest('hex');
const saved = JSON.parse(bytes('screen-7901-7916.json')), dev = JSON.parse(bytes('dev.json'));
const { rows } = saved;
assert.deepEqual(saved.seeds, Array.from({ length: 16 }, (_, i) => 7901 + i));
assert.deepEqual(rows.map(r => r.seed), saved.seeds);
assert.deepEqual(saved.inputs, dev.inputs);
assert.equal(saved.fixedHash, hash('dev.json'));
for (const [name, value] of Object.entries(saved.inputs)) assert.equal(hash(name), value);
const verdict = verdictOf(rows);
for (const key of Object.keys(verdict)) assert.deepEqual(verdict[key], saved[key]);
const lines = [];
lines.push('## Paired seed ledger', '', 'Each cell is early, late, then whole-run certified laws. The denominators for each seed and arm are 15,872, 15,872 and 47,616 binary labels, respectively.', '',
  `| Seed | ${ARMS.join(' | ')} |`, `|---:|${ARMS.map(() => '---:|').join('')}`);
for (const r of rows) {
  const triplets = ARMS.map(a => {
    const x = r.arms[a], g = x.gens;
    assert.equal(x.seed, r.seed); assert.equal(g.length, 48);
    assert(g.every(v => v.labels === 992 && v.lessons === 32 && v.correct === 32 + v.prefix[2]));
    return [g.slice(0, 16), g.slice(32), g].map(window => rate(window)[0]).join(', ');
  });
  lines.push(`| ${r.seed} | ${triplets.join(' | ')} |`);
}
lines.push('', '## Complete numerical record', '',
  'All six arms share the same 992 labels per generation and certify all 32 lessons. In the generation ledger a cell is `p0:p1:p2:occupied`, with survey successes after 0, 1 and 2 endpoint readings, followed by the number of installed instructions after handoff writes. Total certified laws are exactly `32 + p2`. Generation order is 1-48. BEST-FIXED occupancy excludes the five immutable maps. `completed` counts routes completed by the mutable table, not fixed-policy votes.', '');
for (const r of rows) {
  lines.push('<details>', `<summary>World ${r.seed}: generations, timing and all intervention counters</summary>`, '',
    `Tape SHA-256: \`${r.tapeHash}\`. Ordered FULL-publication SHA-256: \`${r.arms.FULL.publicHash}\`. Both match in every arm.`, '');
  for (const a of ARMS) {
    const x = r.arms[a];
    lines.push(`**${a}** (${x.seconds} s)`, '', '```text');
    for (let i = 0; i < 48; i += 8) lines.push(x.gens.slice(i, i + 8).map(g => [...g.prefix, g.occupied].join(':')).join(' '));
    lines.push('```', '', Object.entries(x.c).map(([k, v]) => `\`${k}\` ${v}`).join(', ') + '.', '');
  }
  lines.push('</details>', '');
}
const marker = '<!-- saved ledger -->', text = bytes('report.md').toString();
assert.equal(text.split(marker).length, 2);
writeFileSync(file('report.md'), text.slice(0, text.indexOf(marker)) + marker + '\n\n' + lines.join('\n'));
console.log(`Verified ${rows.length} paired worlds, ${ARMS.length} arms, ${rows.length * ARMS.length * 48} generation rows; PASS=${verdict.gate.PASS}`);
