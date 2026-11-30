import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mix, rng32 } from '../design-e2/world.mjs';

export const CFG = Object.freeze({ flies: 32, generations: 48, states: 32, colors: 8, privateBits: 12, wipe: 4 });
export const ARMS = ['FULL', 'DATA-MATCHED', 'BEST-FIXED', 'SHUFFLE-PROC', 'WIPE-PROC', 'ROOT-ONLY'];
const { flies, generations, states, colors, privateBits } = CFG;
const cells = states * colors, empty = () => Array(cells).fill(-1);
const ids = n => Array.from({ length: n }, (_, i) => i);
const rand = (r, n) => Math.floor(r() * n);
const shuffled = (xs, r) => {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = rand(r, i + 1); [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
export const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
export function checkSeed(seed) {
  if (!Number.isInteger(seed) || !((seed >= 1 && seed <= 5) || (seed >= 7901 && seed <= 7916))) {
    throw new Error('Only dev 1-5 and screen 7901-7916 are allowed');
  }
}
const parity = x => { x ^= x >>> 8; x ^= x >>> 4; return (0x6996 >>> (x & 15)) & 1; };
const response = ([sig, end], u, x) => parity(sig & u) ^ parity(end & x);
const basis = ids(privateBits).map(i => [1 << i, 0]);
const endBasis = ids(5).map(i => 1 << i);
const addr = (s, c) => s * colors + c;
const routeKey = (s, word) => `${s}:${word.join('')}`;
const trace = (table, start, word, visit) => {
  let s = start;
  for (const c of word) {
    const a = addr(s, c);
    if (table[a] < 0) return -1;
    visit?.(a);
    s = table[a];
  }
  return s;
};

// Only the public tape crosses into simulate(). Truth stays with the evaluator.
export function draw(seed) {
  checkSeed(seed);
  const r = rng32(mix(seed)), orderR = rng32(mix(seed ^ 0x46414c4c));
  const permutations = ids(colors).map(() => shuffled(ids(states), r));
  const truthTable = ids(cells).map(a => permutations[a % colors][Math.floor(a / colors)]);
  const signatures = shuffled(ids(1 << privateBits), r);
  const tape = [], truth = [], used = new Set();
  const word = n => ids(n).map(() => rand(r, colors));
  const site = (path, end, masks) => {
    const law = [signatures.pop(), end];
    truth.push(law);
    const probes = [...basis, ...masks.map(x => [0, x])];
    return { path, examples: probes.map(([u, x]) => [u, x, response(law, u, x)]), order: shuffled(ids(states), orderR) };
  };
  for (let i = 0; i < flies * generations; i++) {
    const start = rand(r, states), lesson = word(r() < .25 ? 1 : 2 + rand(r, 3));
    const end = trace(truthTable, start, lesson);
    const l = site(lesson, end, endBasis);
    let survey;
    do { survey = word(5 + rand(r, 4)); } while (used.has(survey.join('')));
    used.add(survey.join(''));
    const x1 = 1 + rand(r, states - 1);
    let x2; do { x2 = 1 + rand(r, states - 1); } while (x2 === x1);
    tape.push({ start, lesson: l, survey: site(survey, trace(truthTable, end, survey), [x1, x2]) });
  }
  return { seed, tape, truth, truthTable };
}

const candidates = (endExamples, order) => order.filter(s => endExamples.every(([, x, y]) => parity(s & x) === y));
const fixedRank = (policy, order, state, word, bank) => {
  if (policy === 'flat') return order;
  const votes = Array(states).fill(0);
  if (policy === 'stay') votes[state]++;
  else for (const t of policy === 'vote' ? bank : [bank[Number(policy.slice(4)) - 1]]) {
    const q = trace(t, state, word);
    if (q >= 0) votes[q]++;
  }
  return [...order].sort((a, b) => votes[b] - votes[a]);
};

export function simulate(seed, tape, arm, fullPublications = null, policy = 'flat', bank = []) {
  checkSeed(seed);
  assert(ARMS.includes(arm));
  assert.equal(fullPublications === null, arm === 'FULL');
  const r = rng32(mix(seed ^ 0x53485546));
  let table = empty(), changed = Array(cells).fill(false);
  const single = Array(cells).fill(false), firstCompound = Array(cells).fill(false);
  const archive = [], byRoute = new Map(), outputs = [], log = [], visible = [];
  const c = {
    labels: 0, archiveReads: 0, archiveNonzero: 0, routeHits: 0, blocked: 0, ambiguous: 0, fixedChanged: 0,
    compoundFirst: 0, compoundUses: 0, installed: 0, afterWipe: 0, wipes: 0, erased: 0,
    shuffles: 0, moved: 0, changedReads: 0, completed: 0, candidatesTried: 0,
  };
  const publish = (site, start, law) => {
    const past = fullPublications === null ? law : fullPublications[archive.length];
    archive.push({ examples: site.examples, law: past, start, path: site.path });
    byRoute.set(routeKey(start, site.path), past[1]);
    visible.push(past);
  };
  const fit = (site, start, isSurvey) => {
    const { examples, order, path } = site;
    c.labels += examples.length;
    let sig = 0;
    for (const [u, , y] of examples.slice(0, privateBits)) if (y) sig |= u;
    const end = examples.slice(privateBits);
    let ranks = arm === 'BEST-FIXED' ? fixedRank(policy, order, start, path, bank) : order;
    const cached = byRoute.get(routeKey(start, path));
    let prior = cached;
    if (cached !== undefined) c.routeHits++;
    else {
      prior = trace(table, start, path, isSurvey ? a => {
        if (changed[a]) c.changedReads++;
        if (firstCompound[a]) c.compoundUses++;
      } : null);
      if (isSurvey && prior >= 0) c.completed++;
    }
    if (prior >= 0) ranks = [prior, ...ranks.filter(s => s !== prior)];
    const fits = candidates(end, ranks);
    assert(fits.length > 0);
    const law = [sig, fits[0]];
    if (isSurvey) {
      assert.equal(fits.length, 8);
      c.ambiguous++;
      if (arm === 'BEST-FIXED' && fits[0] !== candidates(end, order)[0]) c.fixedChanged++;
    }
    const prefixes = isSurvey ? [ranks[0], candidates(end.slice(0, 1), ranks)[0], fits[0]] : null;
    outputs.push({ law, prefixes });
    publish(site, start, law);
  };
  for (let g = 0; g < generations; g++) {
    if (g && arm === 'WIPE-PROC' && g % CFG.wipe === 0) {
      const n = table.filter(x => x >= 0).length;
      if (n) c.wipes++;
      c.erased += n;
      table = empty(); firstCompound.fill(false);
    }
    if (g && arm === 'SHUFFLE-PROC') {
      const p = shuffled(ids(cells), r), before = table;
      table = p.map(i => before[i]);
      assert.deepEqual([...table].sort((a, b) => a - b), [...before].sort((a, b) => a - b));
      changed = p.map((i, a) => table[a] >= 0 && table[a] !== before[a]);
      c.moved += p.filter((i, a) => i !== a && before[i] >= 0).length;
      firstCompound.fill(false);
      c.shuffles++;
    }
    const proposals = [];
    for (let f = 0; f < flies; f++) {
      const { start, lesson, survey } = tape[g * flies + f];
      fit(lesson, start, false);
      // A previous FULL law is useful, not just available: it is the map to this survey's start.
      const surveyStart = archive.at(-1).law[1];
      c.archiveReads++; if (surveyStart !== 0) c.archiveNonzero++;
      fit(survey, surveyStart, true);
      const path = lesson.path, one = path.length === 1;
      if (!one && arm === 'ROOT-ONLY') continue;
      const at = trace(table, start, path.slice(0, -1));
      if (at < 0) continue;
      const a = addr(at, path.at(-1));
      const trial = candidates(lesson.examples.slice(privateBits), lesson.order);
      c.candidatesTried += states;
      assert.equal(trial.length, 1);
      proposals.push({ a, to: trial[0], one });
      if (one) single[a] = true;
    }
    for (const { a, to, one } of proposals) {
      if (table[a] === to) continue;
      if (arm === 'BEST-FIXED' || arm === 'DATA-MATCHED') { c.blocked++; continue; }
      if (!one && table[a] < 0 && !single[a]) { firstCompound[a] = true; c.compoundFirst++; }
      table[a] = to; changed[a] = false; c.installed++;
      if (c.wipes) c.afterWipe++;
    }
    log.push({ generation: g + 1, labels: c.labels, occupied: table.filter(x => x >= 0).length });
  }
  return { outputs, publications: visible, table, c, log };
}

const allProbes = [...basis, ...endBasis.map(x => [0, x])];
export function certify(hyp, truth) {
  return allProbes.every(([u, x]) => response(hyp, u, x) === response(truth, u, x));
}
export function evaluate(world, run) {
  assert.equal(run.outputs.length, world.truth.length);
  let previous = 0;
  const gens = run.log.map(({ generation, labels, occupied }) => {
    let correct = 0, lessons = 0; const prefix = [0, 0, 0];
    for (let i = (generation - 1) * flies * 2; i < generation * flies * 2; i++) {
      const { law, prefixes } = run.outputs[i], truth = world.truth[i];
      const yes = Number(certify(law, truth));
      correct += yes;
      if (!prefixes) lessons += yes;
      else for (let k = 0; k < prefix.length; k++) prefix[k] += Number(certify([law[0], prefixes[k]], truth));
    }
    const row = { correct, lessons, labels: labels - previous, prefix, occupied };
    assert.equal(correct, lessons + prefix[2]);
    assert.equal(lessons, flies);
    assert.equal(row.labels, flies * 31);
    previous = labels;
    return row;
  });
  return { seed: world.seed, gens, c: run.c, publicHash: digest(run.publications) };
}
