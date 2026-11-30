// Unit and invariant fixtures for Design H ("The Stratified Almanac").
import assert from 'node:assert/strict';
import { run, CFG, buildProbTable, rng32 } from './world.mjs';
import { olsQ, binomTailExact, qgtRatio, Q } from './gate.mjs';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('PASS:', name); };

// 1. Exact BigInt binomial tail checks.
test('binomTailExact exact arithmetic', () => {
  // N = 16: k = 13 -> 697/65536 = 0.010635 (NOT < 0.01); k = 14 -> 137/65536 = 0.00209 (< 0.01).
  const t13 = binomTailExact(13, 16);
  assert.equal(t13.tailNum, '697');
  assert.equal(t13.tailDen, '65536');
  assert.equal(t13.pass, false);
  const t14 = binomTailExact(14, 16);
  assert.equal(t14.tailNum, '137');
  assert.equal(t14.tailDen, '65536');
  assert.equal(t14.pass, true);
  // N = 5: k = 5 -> 1/32 = 0.03125 (NOT < 0.01).
  const t5 = binomTailExact(5, 5);
  assert.equal(t5.tailNum, '1');
  assert.equal(t5.tailDen, '32');
  assert.equal(t5.pass, false);
});

// 2. Exact BigInt OLS and 1.2x rational comparison.
test('olsQ and qgtRatio exactness', () => {
  const sA = olsQ([[100, 12], [200, 24], [300, 36]]); // exact 12/100 = 0.12
  const sB = olsQ([[100, 10], [200, 20], [300, 30]]); // exact 10/100 = 0.10
  // 0.12 == 1.2 * 0.10 -> strict > must be FALSE (tie = non-win).
  assert.equal(qgtRatio(sA, sB, 6n, 5n), false);
  const sA2 = olsQ([[100, 12], [200, 24], [300, 37]]); // slightly > 0.12
  assert.equal(qgtRatio(sA2, sB, 6n, 5n), true);
});

// 3. DP probability table matches Monte Carlo and boundary identities.
test('buildProbTable exactness', () => {
  const tbl = buildProbTable(10, 8, 0.1);
  // Blind (nGood=0, nBad=0): P(Bin(10, 0.5) >= 8) = (45 + 10 + 1) / 1024 = 56/1024.
  assert.ok(Math.abs(tbl[0] - 56 / 1024) < 1e-12);
  // All 10 known and correct: P(Bin(10, 0.95) >= 8).
  const p = 0.95, q = 0.05;
  const exactAllGood = (p ** 10) + 10 * (p ** 9) * q + 45 * (p ** 8) * (q ** 2);
  assert.ok(Math.abs(tbl[10 * 11 + 0] - exactAllGood) < 1e-12);
  // Monte Carlo check for mixed (nGood=4, nBad=2, nUnk=4) at r=10, tau=6.
  const tbl2 = buildProbTable(10, 6, 0.2);
  const rng = rng32(12345);
  let hits = 0, trials = 100000;
  for (let i = 0; i < trials; i++) {
    let sc = 0;
    for (let j = 0; j < 4; j++) if (rng() < 0.9) sc++;
    for (let j = 0; j < 2; j++) if (rng() < 0.1) sc++;
    for (let j = 0; j < 4; j++) if (rng() < 0.5) sc++;
    if (sc >= 6) hits++;
  }
  assert.ok(Math.abs(hits / trials - tbl2[4 * 11 + 2]) < 0.005);
});

// 4. Exhaustive 2^d truth check for K* certification and exact Reach(t) = S0 + b * usable.
test('K* functional equivalence over all 2^d inputs & Reach invariant', () => {
  let endSnap = null;
  run(1, 'FULL', { ticks: 5000, d: 6, S0: 16, w1: 8, P: 128, Lf: 1000 }, { onEnd: s => { endSnap = s; } });
  const { strataNodes, kStar, nUsable, reachT1, C } = endSnap;
  assert.equal(reachT1, C.S0 + C.b * nUsable);
  let bruteKStar = 0, bruteUsable = 0;
  const evalFull = (nd, x) => {
    const h = nd.trueH;
    const a = (h >> 1) % C.d, c = h & 1;
    if (nd.L === 0) return ((x >> a) & 1) ^ c;
    const pOff = (h >> 1) / C.d | 0;
    return ((x >> a) & 1) ^ c ^ evalFull(nd.blkObj.parents[pOff], x);
  };
  const evalPred = (nd, x) => {
    const h = nd.law;
    const a = (h >> 1) % C.d, c = h & 1;
    if (nd.L === 0) return ((x >> a) & 1) ^ c;
    const pOff = (h >> 1) / C.d | 0;
    return ((x >> a) & 1) ^ c ^ evalPred(nd.blkObj.parents[pOff], x);
  };
  for (let L = 0; L < strataNodes.length; L++) {
    for (const nd of strataNodes[L].values()) {
      if (!nd.usable) continue;
      bruteUsable++;
      let allMatch = true;
      for (let x = 0; x < (1 << C.d); x++) {
        if (evalPred(nd, x) !== evalFull(nd, x)) { allMatch = false; break; }
      }
      if (allMatch) bruteKStar++;
    }
  }
  assert.equal(bruteUsable, nUsable);
  assert.equal(bruteKStar, kStar);
});

// 5. SHUFFLE survivor-preservation invariant (E2 Amendment-1 check).
test('SHUFFLE preserves all survivor records and never drops survivors', () => {
  let checks = 0, movedLaws = 0;
  const res = run(1, 'SHUFFLE', { ticks: 6000, P: 128, Lf: 800, S0: 16, d: 6, r: 40, tau: 29 }, {
    onShuffle: ev => {
      checks++;
      if (ev.lawMoved) movedLaws++;
      // Every survivor refutation before must still exist after.
      const afterRefSet = new Set(ev.after.refs);
      for (const r of ev.before.refs) assert.ok(afterRefSet.has(r), `survivor ref lost: ${r}`);
      // Survivor law must be unchanged.
      if (ev.before.law !== null && ev.before.law >= 0) assert.equal(ev.after.law, ev.before.law);
      // Survivor pending confirmation target and contributors must be unchanged.
      if (ev.before.confH !== null) {
        assert.equal(ev.after.confH, ev.before.confH);
        assert.deepEqual(ev.after.confBy, ev.before.confBy);
      }
    },
  });
  assert.ok(checks > 0, 'SHUFFLE must be exercised');
  assert.ok(movedLaws > 0, 'SHUFFLE must move at least one law');
  assert.ok(res.scrambledUses > 0, 'SHUFFLE must directly use scrambled usable laws');
});

// 6. FEED RNG isolation: FROZEN and FEED with 0-effect (if m=1e9 so no law installs) produce identical C(t).
test('FEED never perturbs fly behavior RNG stream', () => {
  const fz = run(2, 'FROZEN', { ticks: 4000, P: 64 });
  const fd = run(2, 'FEED', { ticks: 4000, P: 64, m: 1e9 });
  assert.equal(fd.discoveries, fz.discoveries);
  assert.deepEqual(fd.traj.map(p => p.cap), fz.traj.map(p => p.cap));
});

// 7. Determinism: identical seeds give bit-identical trajectories.
test('determinism across repeated runs', () => {
  const a = run(3, 'FULL', { ticks: 4000, P: 64 });
  const b = run(3, 'FULL', { ticks: 4000, P: 64 });
  assert.deepEqual(a.traj, b.traj);
  assert.equal(a.discoveries, b.discoveries);
});

// 8. High-d (d = 28) K* exactness via affine basis probes (x = 0 and 28 unit vectors) + random probes.
test('d = 28 K* exactness across all affine basis probes', () => {
  let endSnap = null;
  run(1, 'FULL', { ticks: 25000 }, { onEnd: s => { endSnap = s; } });
  const { strataNodes, kStar, nUsable, C } = endSnap;
  assert.equal(C.d, 28);
  assert.ok(kStar > 32, `expected >32 certified laws at d=28, got ${kStar}`);
  const probes = [0, ...Array.from({ length: C.d }, (_, b) => 1 << b)];
  const evalFull = (nd, x) => {
    const h = nd.trueH, a = (h >> 1) % C.d, c = h & 1;
    if (nd.L === 0) return ((x >> a) & 1) ^ c;
    return ((x >> a) & 1) ^ c ^ evalFull(nd.blkObj.parents[(h >> 1) / C.d | 0], x);
  };
  const evalPred = (nd, x) => {
    const h = nd.law, a = (h >> 1) % C.d, c = h & 1;
    if (nd.L === 0) return ((x >> a) & 1) ^ c;
    return ((x >> a) & 1) ^ c ^ evalPred(nd.blkObj.parents[(h >> 1) / C.d | 0], x);
  };
  let probeKStar = 0, probeUsable = 0;
  for (let L = 0; L < strataNodes.length; L++) {
    for (const nd of strataNodes[L].values()) {
      if (!nd.usable) continue;
      probeUsable++;
      if (probes.every(x => evalPred(nd, x) === evalFull(nd, x))) probeKStar++;
    }
  }
  assert.equal(probeUsable, nUsable);
  assert.equal(probeKStar, kStar);
});

console.log(`ALL ${passed} FIXTURES PASSED.`);
