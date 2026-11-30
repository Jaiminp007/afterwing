import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ARMS, CFG, digest, draw, evaluate, simulate } from './world.mjs';

const file = name => new URL(name, import.meta.url);
const hash = name => createHash('sha256').update(readFileSync(file(name))).digest('hex');
const inputs = () => Object.fromEntries(['definitions.md', 'world.mjs', 'gate3.mjs', '../design-e2/world.mjs'].map(n => [n, hash(n)]));
const devSeeds = [1, 2, 3, 4, 5], screenSeeds = Array.from({ length: 16 }, (_, i) => 7901 + i);
const controls = ARMS.filter(a => a !== 'FULL' && a !== 'ROOT-ONLY');

export function fitFixed() {
  const dev = devSeeds.map(seed => {
    const world = draw(seed), full = simulate(seed, world.tape, 'FULL');
    return { world, full };
  });
  const bank = dev.map(({ full }) => full.table);
  const scores = {};
  for (const id of ['flat', 'stay', ...devSeeds.map(s => `dev-${s}`), 'vote']) {
    scores[id] = dev.map(({ world, full }) => evaluate(world, simulate(world.seed, world.tape, 'BEST-FIXED', full.publications, id, bank))
      .gens.reduce((a, g) => a + g.correct, 0));
  }
  const total = id => scores[id].reduce((a, b) => a + b, 0);
  const policy = Object.keys(scores).reduce((best, id) => total(id) > total(best) ? id : best);
  return { seeds: devSeeds, scores, policy, bank, inputs: inputs() };
}

const sum = (xs, key) => xs.reduce((n, x) => n + x[key], 0);
export const rate = xs => [sum(xs, 'correct'), sum(xs, 'labels')];
const sub = ([a, b], [c, d]) => [a * d - c * b, b * d];
const signOf = ([n]) => n > 0n ? 1 : n < 0n ? -1 : 0;
const q = pair => pair.map(BigInt);
function metric(row, key) {
  const e = q(rate(row.gens.slice(0, 16))), l = q(rate(row.gens.slice(32)));
  if (key === 'I') return sub(l, e);
  if (key === 'late') return l;
  assert.equal(key, 'W');
  return q(rate(row.gens));
}
export function signTest(signs) {
  const n = signs.length, k = signs.filter(x => x > 0).length;
  let term = 1n, num = 0n;
  for (let i = 0; i <= n; i++) {
    if (i >= k) num += term;
    term = term * BigInt(n - i) / BigInt(i + 1);
  }
  const den = 1n << BigInt(n);
  return { k, n, ties: signs.filter(x => x === 0).length, tail: `${num}/${den}`, pass: 100n * num < den };
}
export function verdictOf(rows) {
  const own = {}, improvement = {}, whole = {};
  const paired = (arm, key) => signTest(rows.map(r => signOf(sub(metric(r.arms.FULL, key), metric(r.arms[arm], key)))));
  for (const arm of ARMS) {
    own[arm] = signTest(rows.map(r => signOf(metric(r.arms[arm], 'I'))));
    if (arm !== 'FULL') { improvement[arm] = paired(arm, 'I'); whole[arm] = paired(arm, 'W'); }
  }
  const rootLate = paired('ROOT-ONLY', 'late');
  const integrity = rows.every(r => {
    const arms = r.arms, d = arms['DATA-MATCHED'].c, b = arms['BEST-FIXED'].c, s = arms['SHUFFLE-PROC'].c, w = arms['WIPE-PROC'].c;
    return ARMS.every(a => arms[a].publicHash === arms.FULL.publicHash && arms[a].tapeHash === r.tapeHash &&
      arms[a].c.labels === CFG.generations * CFG.flies * 31) && d.blocked > 0 && d.archiveReads > 0 &&
      b.ambiguous > 0 && s.shuffles === CFG.generations - 1 && s.changedReads > 0 && w.wipes > 0 && w.afterWipe > 0;
  });
  const a = own.FULL.pass, b = improvement['DATA-MATCHED'].pass && whole['DATA-MATCHED'].pass;
  const c = whole['BEST-FIXED'].pass, d = controls.every(arm => improvement[arm].pass && !own[arm].pass);
  const mechanism = rootLate.pass && rows.every(r => r.arms.FULL.c.compoundFirst > 0 && r.arms.FULL.c.compoundUses > 0);
  return { own, improvement, whole, rootLate, gate: { a, b, c, d, mechanism, integrity, PASS: a && b && c && d && mechanism && integrity } };
}

export function screen(fixed) {
  assert.deepEqual(fixed.inputs, inputs());
  const rows = screenSeeds.map(seed => {
    const world = draw(seed), tapeHash = digest(world.tape), arms = {};
    let full = null;
    for (const a of ARMS) {
      const t = performance.now();
      const run = simulate(seed, world.tape, a, full, fixed.policy, fixed.bank);
      if (a === 'FULL') full = run.publications;
      for (const [i, to] of run.table.entries()) {
        if (a === 'FULL' || a === 'ROOT-ONLY' || a === 'WIPE-PROC') assert(to < 0 || to === world.truthTable[i]);
      }
      arms[a] = { ...evaluate(world, run), seconds: (performance.now() - t) / 1000, tapeHash: digest(world.tape) };
    }
    return { seed, tapeHash, arms };
  });
  return { seeds: screenSeeds, cfg: CFG, inputs: inputs(), fixedHash: hash('dev.json'), policy: fixed.policy, rows, ...verdictOf(rows) };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const mode = process.argv[2];
  assert(['dev', 'screen'].includes(mode));
  const out = file(mode === 'dev' ? 'dev.json' : 'screen-7901-7916.json');
  assert(!existsSync(out), 'Refusing to overwrite a completed result');
  const result = mode === 'dev' ? fitFixed() : screen(JSON.parse(readFileSync(file('dev.json'), 'utf8')));
  writeFileSync(out, JSON.stringify(result) + '\n', { flag: 'wx' });
  console.log(mode, result.policy, JSON.stringify(result.gate ?? result.scores));
}
