/**
 * l3x-world-1 — Pairwise-interaction ecological world family for fly foraging.
 *
 * Interface:
 *   export function createRule(seed, B = 12) -> { step(tick), value(bits) }
 *
 *   - seed: 32-bit integer seeding all randomness (splitmix32 -> sfc32).
 *           Deterministic, pure, zero globals, no Math.random, no I/O.
 *   - B:    Number of odor bits (default 12).
 *   - step(tick): Advances hidden ecological state for tick = 1..20000.
 *           Returns true if food values changed on this tick, false otherwise.
 *   - value(bits): Pure function of a B-element {-1, +1} array. Returns a finite
 *           number whose sign decides nutrition (> 0 nutritious, <= 0 toxic).
 *
 * Declared scope & ecological design:
 *   Food nutritiousness depends on interactions between pairs of odor bits
 *   (x_i * x_j, i < j) and linear or disjunctive combinations thereof.
 *   Each seed draws one of six ecological archetypes and its parameters,
 *   spanning sparsity (1 to all B*(B-1)/2 pairs), tempo (sub-generational to
 *   multi-generational), abruptness (sharp shocks vs smooth drift vs hybrids),
 *   within-world regime/tempo shifts, and degree of persistent regularity:
 *
 *   1. punctuated-sparse:
 *      Small sets of active pairs (1 or 3..7) with bursty calm/turbulent
 *      waiting times. Per-seed persistence mode: partial pair turnover,
 *      fixed-support polarity flips, or minor tremors + catastrophic resets.
 *
 *   2. seasonal-repertoire:
 *      Recurring cycle of 2..4 seasonal pairwise profiles (with partial or
 *      disjoint pair overlap), jittered season lengths with occasional long
 *      anomalies, sharp or smooth cross-fade transitions, and either exact
 *      recurrence or slow secular drift across cycles.
 *
 *   3. core-and-periphery:
 *      Two-timescale ecology combining a persistent (or ultra-slow) core of
 *      2..4 independent pairs with a fast-churning periphery of 3..6 pairs
 *      (smooth OU drift or abrupt flips). The core/periphery variance ratio
 *      modulates slowly over time within the world.
 *
 *   4. continuous-drift:
 *      Smoothly evolving pairwise landscape without abrupt shocks, using
 *      either a sparse drifting support with smooth pair birth/death or dense
 *      competing low-rank factors (u u^T - v v^T). Drift speed modulates
 *      between calm plateaus and turbulent surges within the world.
 *
 *   5. keystone-modulation:
 *      One or two keystone odor bits gate suites of partner bits
 *      (x_h * sum_j a_j x_j), either as a linear pairwise sum with partner
 *      drift and periodic keystone takeovers/inversions, or as a two-niche
 *      disjunctive combination max(niche1(x), niche2(x)) + bias.
 *
 *   6. regime-mosaic:
 *      Heterogeneous within-world meta-dynamics traversing epochs of distinct
 *      pairwise regimes (static sparse, drifting web, oscillating cluster,
 *      modular split) with mixed abrupt and cross-faded transitions and
 *      occasional partial memory of earlier pair supports.
 *
 * Sign balance:
 *   Non-degenerate pair construction plus gap-safe quantile calibration over a
 *   seeded 512-code probe set keeps nutritious fraction reliably inside
 *   ~35-65% (well within 30-70%) among random codes at all ticks.
 */

// ---------------------------------------------------------------------------
// Deterministic PRNG (splitmix32 seed mixer -> sfc32)
// ---------------------------------------------------------------------------

function createRng(seed) {
  let z = (seed | 0) >>> 0;
  function splitmix32() {
    z = (z + 0x9e3779b9) >>> 0;
    let t = z;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  }

  let a = splitmix32();
  let b = splitmix32();
  let c = splitmix32();
  let d = splitmix32();

  function nextU32() {
    const t = (a + b) >>> 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) >>> 0;
    c = ((c << 21) | (c >>> 11)) >>> 0;
    d = (d + 1) >>> 0;
    const out = (t + d) >>> 0;
    c = (c + out) >>> 0;
    return out;
  }

  for (let i = 0; i < 16; i++) nextU32();

  let spareGauss = null;

  function random() {
    return nextU32() / 4294967296;
  }

  function int(min, max) {
    return min + Math.floor(random() * (max - min + 1));
  }

  function range(min, max) {
    return min + random() * (max - min);
  }

  function sign() {
    return (nextU32() & 1) === 0 ? 1 : -1;
  }

  function pick(arr) {
    return arr[Math.floor(random() * arr.length)];
  }

  function gauss() {
    if (spareGauss !== null) {
      const v = spareGauss;
      spareGauss = null;
      return v;
    }
    let u = 0;
    let v = 0;
    while (u <= 1e-12) u = random();
    v = random();
    const r = Math.sqrt(-2 * Math.log(u));
    const theta = 2 * Math.PI * v;
    spareGauss = r * Math.sin(theta);
    return r * Math.cos(theta);
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  return { random, int, range, sign, pick, gauss, shuffle };
}

// ---------------------------------------------------------------------------
// Pair-space indexing & vector utilities
// ---------------------------------------------------------------------------

function buildPairTable(B) {
  const M = (B * (B - 1)) / 2;
  const a = new Uint8Array(M);
  const b = new Uint8Array(M);
  const indexOf = new Int16Array(B * B);
  indexOf.fill(-1);
  let p = 0;
  for (let i = 0; i < B; i++) {
    for (let j = i + 1; j < B; j++) {
      a[p] = i;
      b[p] = j;
      indexOf[i * B + j] = p;
      indexOf[j * B + i] = p;
      p++;
    }
  }
  return { B, M, a, b, indexOf };
}

function pairIdx(table, i, j) {
  return table.indexOf[i * table.B + j];
}

function normL2(vec) {
  let s = 0;
  for (let i = 0; i < vec.length; i++) s += vec[i] * vec[i];
  return Math.sqrt(s);
}

function normalizeInPlace(vec) {
  const n = normL2(vec);
  if (n > 1e-12) {
    const inv = 1 / n;
    for (let i = 0; i < vec.length; i++) vec[i] *= inv;
  }
  return n;
}

function dot(u, v) {
  let s = 0;
  for (let i = 0; i < u.length; i++) s += u[i] * v[i];
  return s;
}

function sampleForestPairIndices(rng, table, k) {
  const { B, M, a, b } = table;
  const maxEdges = Math.min(k, B - 1);
  const order = new Int16Array(M);
  for (let i = 0; i < M; i++) order[i] = i;
  rng.shuffle(order);

  const parent = new Int16Array(B);
  for (let i = 0; i < B; i++) parent[i] = i;
  function find(x) {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  }

  const chosen = [];
  for (let idx = 0; idx < M && chosen.length < maxEdges; idx++) {
    const p = order[idx];
    const ra = find(a[p]);
    const rb = find(b[p]);
    if (ra !== rb) {
      parent[ra] = rb;
      chosen.push(p);
    }
  }
  return chosen;
}

function sampleDistinctPairIndices(rng, M, k, forbidden) {
  const pool = [];
  for (let p = 0; p < M; p++) {
    if (!forbidden || !forbidden.has(p)) pool.push(p);
  }
  rng.shuffle(pool);
  return pool.slice(0, Math.min(k, pool.length));
}

function enforceNonDegenerate(weights) {
  const k = weights.length;
  if (k === 3) {
    const mags = [Math.abs(weights[0]), Math.abs(weights[1]), Math.abs(weights[2])];
    let maxIdx = 0;
    if (mags[1] > mags[maxIdx]) maxIdx = 1;
    if (mags[2] > mags[maxIdx]) maxIdx = 2;
    const otherSum = mags[0] + mags[1] + mags[2] - mags[maxIdx];
    if (mags[maxIdx] >= 0.85 * otherSum) {
      const sign = weights[maxIdx] >= 0 ? 1 : -1;
      weights[maxIdx] = sign * 0.78 * otherSum;
    }
  }
}

function makeSparseVec(rng, table, k, preferForest = false) {
  const vec = new Float64Array(table.M);
  const effectiveK = k === 2 ? 3 : Math.max(1, Math.min(k, table.M));
  let chosen;
  if (effectiveK === 1) {
    chosen = [rng.int(0, table.M - 1)];
  } else if (effectiveK === 3 || (preferForest && effectiveK <= table.B - 1)) {
    chosen = sampleForestPairIndices(rng, table, effectiveK);
  } else {
    chosen = sampleDistinctPairIndices(rng, table.M, effectiveK, null);
  }
  const raw = new Float64Array(chosen.length);
  for (let i = 0; i < chosen.length; i++) {
    raw[i] = rng.sign() * rng.range(0.62, 1.38);
  }
  enforceNonDegenerate(raw);
  for (let i = 0; i < chosen.length; i++) {
    vec[chosen[i]] = raw[i];
  }
  normalizeInPlace(vec);
  return vec;
}

function makeHubVec(rng, table, hubBit, partnerCount, bgCount) {
  const vec = new Float64Array(table.M);
  const partners = [];
  for (let j = 0; j < table.B; j++) {
    if (j !== hubBit) partners.push(j);
  }
  rng.shuffle(partners);
  const k = Math.max(3, Math.min(partnerCount, partners.length));
  const used = new Set();
  const raw = new Float64Array(k);
  for (let i = 0; i < k; i++) {
    raw[i] = rng.sign() * rng.range(0.6, 1.4);
  }
  enforceNonDegenerate(raw);
  for (let i = 0; i < k; i++) {
    const p = pairIdx(table, hubBit, partners[i]);
    vec[p] = raw[i];
    used.add(p);
  }
  if (bgCount > 0) {
    const bg = sampleDistinctPairIndices(rng, table.M, bgCount, used);
    for (let i = 0; i < bg.length; i++) {
      vec[bg[i]] = rng.sign() * rng.range(0.25, 0.55);
    }
  }
  normalizeInPlace(vec);
  return vec;
}

function makeModularVec(rng, table, numModules) {
  const { B, M, a, b } = table;
  const assign = new Uint8Array(B);
  const order = [];
  for (let i = 0; i < B; i++) order.push(i);
  rng.shuffle(order);
  for (let i = 0; i < B; i++) assign[order[i]] = i % numModules;

  const withinSign = rng.sign();
  const crossSign = -withinSign;
  const keepProb = rng.range(0.45, 0.8);
  const vec = new Float64Array(M);
  let active = 0;
  for (let p = 0; p < M; p++) {
    if (rng.random() > keepProb) continue;
    const same = assign[a[p]] === assign[b[p]];
    const baseSign = same ? withinSign : crossSign;
    vec[p] = baseSign * rng.range(0.45, 1.35);
    active++;
  }
  if (active < 3) return makeSparseVec(rng, table, 5, true);
  normalizeInPlace(vec);
  return vec;
}

function writeLowRankCompeting(u, v, table, out) {
  const { M, a, b } = table;
  for (let p = 0; p < M; p++) {
    const i = a[p];
    const j = b[p];
    out[p] = u[i] * u[j] - v[i] * v[j];
  }
  normalizeInPlace(out);
}

function blendNormalized(w1, w2, alpha, bridge, out) {
  const len = out.length;
  const t = 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, alpha)));
  const align = dot(w1, w2);
  const bridgeAmp = align < -0.45 ? 0.45 * Math.sin(Math.PI * t) : 0;
  const c1 = 1 - t;
  const c2 = t;
  for (let i = 0; i < len; i++) {
    out[i] = c1 * w1[i] + c2 * w2[i] + (bridgeAmp !== 0 ? bridgeAmp * bridge[i] : 0);
  }
  if (normalizeInPlace(out) < 1e-6) {
    for (let i = 0; i < len; i++) out[i] = bridge[i];
    normalizeInPlace(out);
  }
}

function randomUnitVec(rng, dim) {
  const v = new Float64Array(dim);
  for (let i = 0; i < dim; i++) v[i] = rng.gauss();
  if (normalizeInPlace(v) < 1e-9) v[0] = 1;
  return v;
}

function orthogonalizeInPlace(v, against, rng) {
  const proj = dot(v, against);
  for (let i = 0; i < v.length; i++) v[i] -= proj * against[i];
  if (normalizeInPlace(v) < 1e-6) {
    for (let i = 0; i < v.length; i++) v[i] = rng.gauss();
    const p2 = dot(v, against);
    for (let i = 0; i < v.length; i++) v[i] -= p2 * against[i];
    normalizeInPlace(v);
  }
}

// ---------------------------------------------------------------------------
// Active rule state & gap-safe sign-balance calibration
// ---------------------------------------------------------------------------

function createState(M) {
  return {
    mode: 0, // 0 = linear pairwise sum, 1 = disjunctive max(niche1, niche2) + bias
    count: 0,
    pairA: new Uint8Array(M),
    pairB: new Uint8Array(M),
    weights: new Float64Array(M),
    count1: 0,
    a1: new Uint8Array(M),
    b1: new Uint8Array(M),
    w1: new Float64Array(M),
    count2: 0,
    a2: new Uint8Array(M),
    b2: new Uint8Array(M),
    w2: new Float64Array(M),
    bias: 0,
  };
}

function findSplitBias(sorted, targetFrac) {
  const n = sorted.length;
  const targetIdx = Math.max(1, Math.min(n - 1, Math.round((1 - targetFrac) * n)));
  for (let d = 0; d < n; d++) {
    const hi = targetIdx + d;
    if (hi >= 1 && hi < n && sorted[hi - 1] < sorted[hi]) {
      return -0.5 * (sorted[hi - 1] + sorted[hi]);
    }
    const lo = targetIdx - d;
    if (d > 0 && lo >= 1 && lo < n && sorted[lo - 1] < sorted[lo]) {
      return -0.5 * (sorted[lo - 1] + sorted[lo]);
    }
  }
  return 0;
}

function formsTriangle(table, indices) {
  if (indices.length !== 3) return false;
  const verts = new Set();
  for (let i = 0; i < 3; i++) {
    verts.add(table.a[indices[i]]);
    verts.add(table.b[indices[i]]);
  }
  return verts.size === 3;
}

function sampleNonTriangleReplacement(rng, table, activeList, dropIdx, forbidden) {
  const pool = sampleDistinctPairIndices(rng, table.M, table.M, forbidden);
  for (let i = 0; i < pool.length; i++) {
    if (activeList.length === 3) {
      const cand = activeList.slice();
      cand[dropIdx] = pool[i];
      if (formsTriangle(table, cand)) continue;
    }
    return pool[i];
  }
  return -1;
}

function createCalibrator(rng, table) {
  const { B, M } = table;
  const N = 512;
  const FAST_N = 128;
  const probes = new Int8Array(N * B);
  for (let k = 0; k < N * B; k++) {
    probes[k] = rng.sign();
  }
  const usePairCache = M <= 256;
  const pairCache = usePairCache ? new Int8Array(N * M) : null;
  if (usePairCache) {
    for (let s = 0; s < N; s++) {
      const pBase = s * B;
      const cBase = s * M;
      for (let p = 0; p < M; p++) {
        pairCache[cBase + p] = probes[pBase + table.a[p]] * probes[pBase + table.b[p]];
      }
    }
  }
  const activeIdx = new Uint16Array(M);
  const idx1 = new Uint16Array(M);
  const idx2 = new Uint16Array(M);
  const scores = new Float64Array(N);

  function evalLinearRange(count, weights, pairA, pairB, nSamples, currBias) {
    let posAtZero = 0;
    let posAtCurr = 0;
    if (usePairCache) {
      for (let s = 0; s < nSamples; s++) {
        const cBase = s * M;
        let sum = 0;
        for (let m = 0; m < count; m++) {
          sum += weights[m] * pairCache[cBase + activeIdx[m]];
        }
        scores[s] = sum;
        if (sum > 0) posAtZero++;
        if (sum + currBias > 0) posAtCurr++;
      }
    } else {
      for (let s = 0; s < nSamples; s++) {
        const base = s * B;
        let sum = 0;
        for (let m = 0; m < count; m++) {
          sum += weights[m] * probes[base + pairA[m]] * probes[base + pairB[m]];
        }
        scores[s] = sum;
        if (sum > 0) posAtZero++;
        if (sum + currBias > 0) posAtCurr++;
      }
    }
    return { fracZero: posAtZero / nSamples, fracCurr: posAtCurr / nSamples };
  }

  function compileLinear(vec, state, targetFrac, forceRecenter) {
    state.mode = 0;
    let count = 0;
    for (let p = 0; p < M; p++) {
      const w = vec[p];
      if (w > 1e-8 || w < -1e-8) {
        state.pairA[count] = table.a[p];
        state.pairB[count] = table.b[p];
        state.weights[count] = w;
        activeIdx[count] = p;
        count++;
      }
    }
    state.count = count;

    if (count === 1) {
      state.bias = 0;
      return;
    }

    const { pairA, pairB, weights } = state;
    const currBias = state.bias;

    if (!forceRecenter && count > 12) {
      const fast = evalLinearRange(count, weights, pairA, pairB, FAST_N, currBias);
      if (Math.abs(targetFrac - 0.5) < 0.025 && fast.fracZero >= 0.43 && fast.fracZero <= 0.57) {
        state.bias = 0;
        return;
      }
      if (fast.fracCurr >= 0.42 && fast.fracCurr <= 0.58 && Math.abs(fast.fracCurr - targetFrac) <= 0.06) {
        return;
      }
    }

    const full = evalLinearRange(count, weights, pairA, pairB, N, currBias);
    if (!forceRecenter && Math.abs(targetFrac - 0.5) < 0.025 && full.fracZero >= 0.41 && full.fracZero <= 0.59) {
      state.bias = 0;
      return;
    }
    if (!forceRecenter && full.fracCurr >= 0.4 && full.fracCurr <= 0.6 && Math.abs(full.fracCurr - targetFrac) <= 0.07) {
      return;
    }
    scores.sort();
    state.bias = findSplitBias(scores, targetFrac);
  }

  function compileDisjunctive(vec1, vec2, state, targetFrac) {
    state.mode = 1;
    let c1 = 0;
    let c2 = 0;
    for (let p = 0; p < M; p++) {
      const v1 = vec1[p];
      if (v1 > 1e-8 || v1 < -1e-8) {
        state.a1[c1] = table.a[p];
        state.b1[c1] = table.b[p];
        state.w1[c1] = v1;
        idx1[c1] = p;
        c1++;
      }
      const v2 = vec2[p];
      if (v2 > 1e-8 || v2 < -1e-8) {
        state.a2[c2] = table.a[p];
        state.b2[c2] = table.b[p];
        state.w2[c2] = v2;
        idx2[c2] = p;
        c2++;
      }
    }
    state.count1 = c1;
    state.count2 = c2;

    const { a1, b1, w1, a2, b2, w2 } = state;
    if (usePairCache) {
      for (let s = 0; s < N; s++) {
        const cBase = s * M;
        let s1 = 0;
        for (let m = 0; m < c1; m++) s1 += w1[m] * pairCache[cBase + idx1[m]];
        let s2 = 0;
        for (let m = 0; m < c2; m++) s2 += w2[m] * pairCache[cBase + idx2[m]];
        scores[s] = s1 > s2 ? s1 : s2;
      }
    } else {
      for (let s = 0; s < N; s++) {
        const base = s * B;
        let s1 = 0;
        for (let m = 0; m < c1; m++) s1 += w1[m] * probes[base + a1[m]] * probes[base + b1[m]];
        let s2 = 0;
        for (let m = 0; m < c2; m++) s2 += w2[m] * probes[base + a2[m]] * probes[base + b2[m]];
        scores[s] = s1 > s2 ? s1 : s2;
      }
    }
    scores.sort();
    state.bias = findSplitBias(scores, targetFrac);
  }

  return { compileLinear, compileDisjunctive };
}

// ---------------------------------------------------------------------------
// Archetype 0: Punctuated Sparse (abrupt shocks with bursty waiting times)
// ---------------------------------------------------------------------------

function buildPunctuatedSparse(rng, table, calibrator, state) {
  const persistenceMode = rng.int(0, 2); // 0=turnover, 1=fixed-support polarity, 2=minor+catastrophic
  const kChoices = [1, 3, 4, 5, 6, 7];
  let activeK = persistenceMode === 1 ? rng.int(3, 6) : rng.pick(kChoices);
  const targetBase = rng.range(0.45, 0.55);

  let vec = makeSparseVec(rng, table, activeK, activeK <= 5);
  calibrator.compileLinear(vec, state, targetBase, true);

  let inBurst = rng.random() < 0.3;
  let burstRemaining = inBurst ? rng.int(2, 4) : 0;
  let eventsSinceMajor = 0;

  function scheduleNext(now) {
    if (inBurst) {
      burstRemaining--;
      if (burstRemaining <= 0) inBurst = false;
      return now + rng.int(240, 700);
    }
    if (rng.random() < 0.35) {
      inBurst = true;
      burstRemaining = rng.int(2, 4);
      return now + rng.int(350, 850);
    }
    return now + rng.int(1300, 3400);
  }

  let nextEventTick = scheduleNext(0);

  function getActiveIndices(v) {
    const out = [];
    for (let p = 0; p < table.M; p++) {
      if (v[p] !== 0) out.push(p);
    }
    return out;
  }

  function step(tick) {
    if (tick < nextEventTick) return false;
    nextEventTick = scheduleNext(tick);
    eventsSinceMajor++;

    const active = getActiveIndices(vec);

    if (persistenceMode === 0) {
      // Partial turnover: flip or replace 1..2 active pairs
      if (active.length <= 1) {
        // Flip sign or swap to a new single/triple rule
        if (rng.random() < 0.45) {
          vec[active[0]] = -vec[active[0]];
        } else {
          const nextK = rng.pick([1, 3, 4, 5]);
          const prev = active[0];
          vec = makeSparseVec(rng, table, nextK, true);
          if (nextK === 1 && vec[prev] !== 0) vec[prev] = -vec[prev];
        }
      } else {
        const edits = Math.min(active.length, rng.int(1, 2));
        const used = new Set(active);
        const curActive = active.slice();
        const order = [];
        for (let i = 0; i < curActive.length; i++) order.push(i);
        rng.shuffle(order);
        for (let e = 0; e < edits; e++) {
          const slot = order[e];
          const p = curActive[slot];
          if (rng.random() < 0.5) {
            vec[p] = -vec[p] * rng.range(0.8, 1.25);
          } else {
            const rep = sampleNonTriangleReplacement(rng, table, curActive, slot, used);
            if (rep >= 0) {
              vec[p] = 0;
              used.delete(p);
              curActive[slot] = rep;
              vec[rep] = rng.sign() * rng.range(0.65, 1.35);
              used.add(rep);
            } else {
              vec[p] = -vec[p];
            }
          }
        }
        if (curActive.length === 3) {
          const vals = [vec[curActive[0]], vec[curActive[1]], vec[curActive[2]]];
          enforceNonDegenerate(vals);
          for (let i = 0; i < 3; i++) vec[curActive[i]] = vals[i];
        }
        normalizeInPlace(vec);
      }
    } else if (persistenceMode === 1) {
      // Fixed support, abrupt sign/weight re-draws; rare single-pair swap
      const activeList = active.slice();
      if (eventsSinceMajor >= 5 && rng.random() < 0.55) {
        eventsSinceMajor = 0;
        const used = new Set(activeList);
        const dropIdx = rng.int(0, activeList.length - 1);
        const rep = sampleNonTriangleReplacement(rng, table, activeList, dropIdx, used);
        if (rep >= 0) {
          vec[activeList[dropIdx]] = 0;
          activeList[dropIdx] = rep;
        }
      }
      const nFlip = rng.int(1, Math.max(1, Math.ceil(activeList.length * 0.6)));
      const perm = activeList.slice();
      rng.shuffle(perm);
      for (let i = 0; i < nFlip; i++) {
        const p = perm[i];
        const prevSign = vec[p] >= 0 ? 1 : -1;
        vec[p] = -prevSign * rng.range(0.62, 1.38);
      }
      for (let i = nFlip; i < perm.length; i++) {
        const p = perm[i];
        const s = vec[p] >= 0 ? 1 : -1;
        vec[p] = s * rng.range(0.62, 1.38);
      }
      if (activeList.length === 3) {
        const vals = [vec[activeList[0]], vec[activeList[1]], vec[activeList[2]]];
        enforceNonDegenerate(vals);
        for (let i = 0; i < 3; i++) vec[activeList[i]] = vals[i];
      }
      normalizeInPlace(vec);
    } else {
      // Minor tremors + periodic catastrophic resets
      if (eventsSinceMajor >= rng.int(3, 5)) {
        eventsSinceMajor = 0;
        activeK = rng.pick(kChoices);
        vec = makeSparseVec(rng, table, activeK, activeK <= 5);
      } else {
        const p = rng.pick(active);
        vec[p] = -vec[p] * rng.range(0.75, 1.3);
        if (active.length === 3) {
          const vals = [vec[active[0]], vec[active[1]], vec[active[2]]];
          enforceNonDegenerate(vals);
          for (let i = 0; i < 3; i++) vec[active[i]] = vals[i];
        }
        normalizeInPlace(vec);
      }
    }

    const target = Math.max(0.42, Math.min(0.58, targetBase + rng.range(-0.04, 0.04)));
    calibrator.compileLinear(vec, state, target, true);
    return true;
  }

  return { step };
}

// ---------------------------------------------------------------------------
// Archetype 1: Seasonal Repertoire (recurring niches with optional drift)
// ---------------------------------------------------------------------------

function buildSeasonalRepertoire(rng, table, calibrator, state) {
  const numSeasons = rng.int(2, 4);
  const smoothTransitions = rng.random() < 0.5;
  const secularDrift = rng.random() < 0.55;
  const sharedSupport = rng.random() < 0.45;
  const basePeriod = rng.int(500, 2100);
  const dt = 15;

  const seasons = [];
  const targets = [];
  let sharedPool = null;
  if (sharedSupport) {
    sharedPool = sampleDistinctPairIndices(rng, table.M, rng.int(5, 10), null);
  }

  for (let s = 0; s < numSeasons; s++) {
    let v;
    if (sharedPool) {
      v = new Float64Array(table.M);
      const k = rng.int(3, Math.min(7, sharedPool.length));
      const poolCopy = sharedPool.slice();
      rng.shuffle(poolCopy);
      const picked = poolCopy.slice(0, k);
      if (k === 3 && formsTriangle(table, picked) && poolCopy.length > 3) {
        for (let alt = 3; alt < poolCopy.length; alt++) {
          const cand = [picked[0], picked[1], poolCopy[alt]];
          if (!formsTriangle(table, cand)) {
            picked[2] = poolCopy[alt];
            break;
          }
        }
      }
      const raw = new Float64Array(k);
      for (let i = 0; i < k; i++) raw[i] = rng.sign() * rng.range(0.62, 1.38);
      enforceNonDegenerate(raw);
      for (let i = 0; i < k; i++) v[picked[i]] = raw[i];
      normalizeInPlace(v);
    } else {
      const k = rng.pick([3, 4, 5, 6, 8]);
      v = makeSparseVec(rng, table, k, k <= 5);
    }
    seasons.push(v);
    targets.push(rng.range(0.43, 0.57));
  }

  const bridge = makeSparseVec(rng, table, 5, true);
  const work = new Float64Array(table.M);

  let curSeason = 0;
  let nextSeason = 1 % numSeasons;

  function drawDuration() {
    const anomaly = rng.random() < 0.14 ? rng.range(1.7, 2.3) : 1.0;
    return Math.max(250, Math.round(basePeriod * rng.range(0.78, 1.24) * anomaly));
  }

  let seasonStart = 0;
  let seasonDur = drawDuration();
  let fadeDur = smoothTransitions ? Math.max(90, Math.round(seasonDur * rng.range(0.18, 0.35))) : 0;

  calibrator.compileLinear(seasons[curSeason], state, targets[curSeason], true);

  function mutateSeason(idx) {
    const v = seasons[idx];
    const active = [];
    for (let p = 0; p < table.M; p++) {
      if (v[p] !== 0) active.push(p);
    }
    for (let i = 0; i < active.length; i++) {
      v[active[i]] += rng.gauss() * 0.22;
    }
    if (rng.random() < 0.32 && active.length >= 3) {
      const used = new Set(active);
      const drop = rng.pick(active);
      const rep = sampleDistinctPairIndices(rng, table.M, 1, used);
      if (rep.length > 0) {
        v[drop] = 0;
        v[rep[0]] = rng.sign() * rng.range(0.65, 1.25);
      }
    }
    if (normalizeInPlace(v) < 1e-6) {
      seasons[idx] = makeSparseVec(rng, table, 4, true);
    }
  }

  function step(tick) {
    const elapsed = tick - seasonStart;

    if (elapsed >= seasonDur) {
      const prevSeason = curSeason;
      curSeason = nextSeason;
      // Mostly cyclic, occasional jump to another season when numSeasons >= 3
      if (numSeasons >= 3 && rng.random() < 0.2) {
        const candidates = [];
        for (let s = 0; s < numSeasons; s++) {
          if (s !== curSeason) candidates.push(s);
        }
        nextSeason = rng.pick(candidates);
      } else {
        nextSeason = (curSeason + 1) % numSeasons;
      }
      if (secularDrift) mutateSeason(prevSeason);

      seasonStart = tick;
      seasonDur = drawDuration();
      fadeDur = smoothTransitions ? Math.max(90, Math.round(seasonDur * rng.range(0.18, 0.35))) : 0;
      calibrator.compileLinear(seasons[curSeason], state, targets[curSeason], true);
      return true;
    }

    if (smoothTransitions && fadeDur > 0 && elapsed > seasonDur - fadeDur && (tick % dt === 0)) {
      const alpha = (elapsed - (seasonDur - fadeDur)) / fadeDur;
      blendNormalized(seasons[curSeason], seasons[nextSeason], alpha, bridge, work);
      const target = (1 - alpha) * targets[curSeason] + alpha * targets[nextSeason];
      calibrator.compileLinear(work, state, target, false);
      return true;
    }

    return false;
  }

  return { step };
}

// ---------------------------------------------------------------------------
// Archetype 2: Core and Periphery (persistent core + fast volatile periphery)
// ---------------------------------------------------------------------------

function buildCoreAndPeriphery(rng, table, calibrator, state) {
  const coreK = rng.int(2, 4);
  const periK = rng.int(3, 6);
  const permanentCore = rng.random() < 0.5;
  const smoothPeri = rng.random() < 0.55;
  const dt = 15;

  const corePairs = sampleForestPairIndices(rng, table, coreK);
  const coreSet = new Set(corePairs);
  const periPairs = sampleDistinctPairIndices(rng, table.M, periK, coreSet);

  const coreVec = new Float64Array(table.M);
  for (let i = 0; i < corePairs.length; i++) {
    coreVec[corePairs[i]] = rng.sign() * rng.range(0.7, 1.3);
  }
  normalizeInPlace(coreVec);

  const periVec = new Float64Array(table.M);
  for (let i = 0; i < periPairs.length; i++) {
    periVec[periPairs[i]] = rng.sign() * rng.range(0.6, 1.4);
  }
  normalizeInPlace(periVec);

  const work = new Float64Array(table.M);
  const modPeriod = rng.range(3800, 8000);
  const modPhase = rng.range(0, 2 * Math.PI);
  const targetFrac = rng.range(0.45, 0.55);

  const ouTau = rng.range(350, 950);
  const ouDecay = Math.exp(-dt / ouTau);
  const ouNoise = Math.sqrt(1 - ouDecay * ouDecay);

  let nextCoreShift = permanentCore ? Infinity : rng.int(3500, 6500);
  let nextPeriEvent = smoothPeri ? Infinity : rng.int(220, 620);

  function compose(tick) {
    // Core variance share oscillates between ~0.35 and ~0.72
    const coreShare = 0.535 + 0.185 * Math.sin((2 * Math.PI * tick) / modPeriod + modPhase);
    const cCore = Math.sqrt(coreShare);
    const cPeri = Math.sqrt(1 - coreShare);
    for (let p = 0; p < table.M; p++) {
      work[p] = cCore * coreVec[p] + cPeri * periVec[p];
    }
    normalizeInPlace(work);
  }

  compose(0);
  calibrator.compileLinear(work, state, targetFrac, true);

  function step(tick) {
    let changed = false;

    if (tick >= nextCoreShift) {
      nextCoreShift = tick + rng.int(3500, 6500);
      const idx = rng.int(0, corePairs.length - 1);
      if (rng.random() < 0.5) {
        coreVec[corePairs[idx]] = -coreVec[corePairs[idx]];
      } else {
        const forbidden = new Set([...corePairs, ...periPairs]);
        const rep = sampleDistinctPairIndices(rng, table.M, 1, forbidden);
        if (rep.length > 0) {
          coreVec[corePairs[idx]] = 0;
          corePairs[idx] = rep[0];
          coreVec[rep[0]] = rng.sign() * rng.range(0.75, 1.25);
        } else {
          coreVec[corePairs[idx]] = -coreVec[corePairs[idx]];
        }
      }
      normalizeInPlace(coreVec);
      changed = true;
    }

    if (smoothPeri) {
      if (tick % dt === 0) {
        for (let i = 0; i < periPairs.length; i++) {
          const p = periPairs[i];
          periVec[p] = ouDecay * periVec[p] + ouNoise * rng.gauss() * 0.65;
        }
        if (normalizeInPlace(periVec) < 1e-6) {
          periVec[periPairs[0]] = 1;
        }
        changed = true;
      }
    } else if (tick >= nextPeriEvent) {
      nextPeriEvent = tick + rng.int(220, 650);
      const edits = rng.int(1, Math.min(3, periPairs.length));
      const used = new Set([...corePairs, ...periPairs]);
      for (let e = 0; e < edits; e++) {
        const idx = rng.int(0, periPairs.length - 1);
        const p = periPairs[idx];
        if (rng.random() < 0.55) {
          periVec[p] = -periVec[p] * rng.range(0.8, 1.25);
        } else {
          const rep = sampleDistinctPairIndices(rng, table.M, 1, used);
          if (rep.length > 0) {
            periVec[p] = 0;
            used.delete(p);
            periPairs[idx] = rep[0];
            periVec[rep[0]] = rng.sign() * rng.range(0.65, 1.35);
            used.add(rep[0]);
          } else {
            periVec[p] = -periVec[p];
          }
        }
      }
      normalizeInPlace(periVec);
      changed = true;
    }

    if (!changed) return false;
    compose(tick);
    calibrator.compileLinear(work, state, targetFrac, false);
    return true;
  }

  return { step };
}

// ---------------------------------------------------------------------------
// Archetype 3: Continuous Drift (smooth evolution with variable tempo)
// ---------------------------------------------------------------------------

function buildContinuousDrift(rng, table, calibrator, state) {
  const denseMode = rng.random() < 0.5;
  const dt = rng.pick([10, 15, 20]);
  const baseSpeed = rng.range(0.00055, 0.0018); // radians or drift per tick
  const tempoPeriod = rng.range(2600, 6200);
  const tempoPhase = rng.range(0, 2 * Math.PI);
  const targetFrac = rng.range(0.46, 0.54);

  const work = new Float64Array(table.M);

  function tempoFactor(tick) {
    // Smoothly swings between ~0.35x (calm plateau) and ~2.2x (fast surge)
    const s = 0.5 + 0.5 * Math.sin((2 * Math.PI * tick) / tempoPeriod + tempoPhase);
    return 0.35 + 1.85 * s * s;
  }

  if (denseMode) {
    // Competing low-rank factors W_ij = u_i u_j - v_i v_j + optional sparse accents
    const u = randomUnitVec(rng, table.B);
    const v = randomUnitVec(rng, table.B);
    orthogonalizeInPlace(v, u, rng);
    const du = randomUnitVec(rng, table.B);
    orthogonalizeInPlace(du, u, rng);
    const dv = randomUnitVec(rng, table.B);
    orthogonalizeInPlace(dv, v, rng);

    const hasAccents = rng.random() < 0.5;
    const accents = hasAccents ? makeSparseVec(rng, table, 4, true) : null;
    const accentMix = hasAccents ? rng.range(0.25, 0.45) : 0;

    function composeDense() {
      writeLowRankCompeting(u, v, table, work);
      if (accents) {
        const cD = Math.sqrt(1 - accentMix * accentMix);
        for (let p = 0; p < table.M; p++) {
          work[p] = cD * work[p] + accentMix * accents[p];
        }
        normalizeInPlace(work);
      }
    }

    composeDense();
    calibrator.compileLinear(work, state, targetFrac, true);

    function step(tick) {
      if (tick % dt !== 0) return false;
      const stepAngle = baseSpeed * tempoFactor(tick) * dt;
      const c = Math.cos(stepAngle);
      const s = Math.sin(stepAngle);

      // Rotate u along du, v along dv, then gently perturb tangent directions
      for (let i = 0; i < table.B; i++) {
        const ui = u[i];
        const dui = du[i];
        u[i] = c * ui + s * dui;
        du[i] = -s * ui + c * dui + rng.gauss() * 0.14 * Math.sqrt(stepAngle);

        const vi = v[i];
        const dvi = dv[i];
        v[i] = c * vi + s * dvi;
        dv[i] = -s * vi + c * dvi + rng.gauss() * 0.14 * Math.sqrt(stepAngle);
      }
      normalizeInPlace(u);
      orthogonalizeInPlace(v, u, rng);
      orthogonalizeInPlace(du, u, rng);
      orthogonalizeInPlace(dv, v, rng);

      composeDense();
      calibrator.compileLinear(work, state, targetFrac, false);
      return true;
    }

    return { step };
  }

  // Sparse drifting support with smooth pair birth/death
  const k = rng.int(5, 10);
  const slots = sampleDistinctPairIndices(rng, table.M, k, null);
  const slotW = new Float64Array(k);
  const slotVel = new Float64Array(k);
  for (let i = 0; i < k; i++) {
    slotW[i] = rng.sign() * rng.range(0.5, 1.3);
    slotVel[i] = rng.gauss() * 0.4;
  }
  normalizeInPlace(slotW);

  function composeSparse() {
    work.fill(0);
    for (let i = 0; i < k; i++) work[slots[i]] = slotW[i];
    normalizeInPlace(work);
  }

  composeSparse();
  calibrator.compileLinear(work, state, targetFrac, true);

  function step(tick) {
    if (tick % dt !== 0) return false;
    const h = baseSpeed * tempoFactor(tick) * dt * 1.4;
    const damp = Math.exp(-h * 0.45);
    const noise = Math.sqrt(1 - damp * damp);

    const used = new Set(slots);
    for (let i = 0; i < k; i++) {
      const prev = slotW[i];
      slotVel[i] = damp * slotVel[i] + noise * rng.gauss() * 0.9;
      slotW[i] = prev + h * slotVel[i];
      // Smooth support turnover when a weight crosses 0
      if (prev * slotW[i] <= 0 && rng.random() < 0.35) {
        const rep = sampleDistinctPairIndices(rng, table.M, 1, used);
        if (rep.length > 0) {
          used.delete(slots[i]);
          slots[i] = rep[0];
          used.add(rep[0]);
          slotW[i] = (slotVel[i] >= 0 ? 1 : -1) * Math.max(0.02, Math.abs(slotW[i]));
        }
      }
    }
    if (normalizeInPlace(slotW) < 1e-6) {
      slotW[0] = 1;
    }

    composeSparse();
    calibrator.compileLinear(work, state, targetFrac, false);
    return true;
  }

  return { step };
}

// ---------------------------------------------------------------------------
// Archetype 4: Keystone Modulation (hub-gated pairs & two-niche disjunctive)
// ---------------------------------------------------------------------------

function buildKeystoneModulation(rng, table, calibrator, state) {
  const disjunctive = rng.random() < 0.4;
  const smoothPartners = rng.random() < 0.55;
  const dt = 15;
  const targetFrac = rng.range(0.45, 0.55);

  if (disjunctive) {
    // Two competing pairwise niches: nutritious if max(niche1, niche2) + bias > 0
    let hub1 = rng.int(0, table.B - 1);
    let hub2 = (hub1 + rng.int(1, table.B - 1)) % table.B;
    let vec1 = makeHubVec(rng, table, hub1, rng.int(4, 7), 0);
    let vec2 = makeHubVec(rng, table, hub2, rng.int(4, 7), 0);

    calibrator.compileDisjunctive(vec1, vec2, state, targetFrac);

    let nextSwitch1 = rng.int(2200, 4600);
    let nextSwitch2 = rng.int(1600, 3600);
    let nextPartnerJump = smoothPartners ? Infinity : rng.int(400, 950);

    function driftActive(vec, rate) {
      for (let p = 0; p < table.M; p++) {
        if (vec[p] !== 0) {
          vec[p] = vec[p] * (1 - rate * 0.15) + rng.gauss() * rate;
        }
      }
      normalizeInPlace(vec);
    }

    function step(tick) {
      let changed = false;
      if (tick >= nextSwitch1) {
        nextSwitch1 = tick + rng.int(2400, 5000);
        if (rng.random() < 0.35) {
          for (let p = 0; p < table.M; p++) vec1[p] = -vec1[p];
        } else {
          hub1 = (hub1 + rng.int(1, table.B - 1)) % table.B;
          if (hub1 === hub2) hub1 = (hub1 + 1) % table.B;
          vec1 = makeHubVec(rng, table, hub1, rng.int(4, 7), 0);
        }
        changed = true;
      }
      if (tick >= nextSwitch2) {
        nextSwitch2 = tick + rng.int(1800, 4200);
        if (rng.random() < 0.35) {
          for (let p = 0; p < table.M; p++) vec2[p] = -vec2[p];
        } else {
          hub2 = (hub2 + rng.int(1, table.B - 1)) % table.B;
          if (hub2 === hub1) hub2 = (hub2 + 1) % table.B;
          vec2 = makeHubVec(rng, table, hub2, rng.int(4, 7), 0);
        }
        changed = true;
      }
      if (smoothPartners) {
        if (tick % dt === 0) {
          // Niche 2 drifts faster than Niche 1
          driftActive(vec1, 0.025);
          driftActive(vec2, 0.055);
          changed = true;
        }
      } else if (tick >= nextPartnerJump) {
        nextPartnerJump = tick + rng.int(400, 1000);
        const target = rng.random() < 0.45 ? vec1 : vec2;
        const active = [];
        for (let p = 0; p < table.M; p++) {
          if (target[p] !== 0) active.push(p);
        }
        const flips = rng.int(1, Math.min(2, active.length));
        rng.shuffle(active);
        for (let i = 0; i < flips; i++) {
          target[active[i]] = -target[active[i]] * rng.range(0.8, 1.25);
        }
        normalizeInPlace(target);
        changed = true;
      }

      if (!changed) return false;
      calibrator.compileDisjunctive(vec1, vec2, state, targetFrac);
      return true;
    }

    return { step };
  }

  // Linear keystone hub (single or dual hub + optional background pairs)
  let hub = rng.int(0, table.B - 1);
  const partnerCount = rng.int(4, Math.min(9, table.B - 1));
  const bgCount = rng.int(0, 3);
  let vec = makeHubVec(rng, table, hub, partnerCount, bgCount);
  calibrator.compileLinear(vec, state, targetFrac, true);

  let nextKeystoneEvent = rng.int(2200, 5200);
  let nextPartnerEvent = smoothPartners ? Infinity : rng.int(420, 1050);

  function step(tick) {
    let changed = false;

    if (tick >= nextKeystoneEvent) {
      nextKeystoneEvent = tick + rng.int(2200, 5200);
      if (rng.random() < 0.35) {
        // Sudden keystone polarity inversion
        for (let p = 0; p < table.M; p++) vec[p] = -vec[p];
      } else {
        // Keystone takeover by a new bit
        hub = (hub + rng.int(1, table.B - 1)) % table.B;
        vec = makeHubVec(rng, table, hub, rng.int(4, Math.min(9, table.B - 1)), rng.int(0, 3));
      }
      changed = true;
    } else if (smoothPartners) {
      if (tick % dt === 0) {
        for (let p = 0; p < table.M; p++) {
          if (vec[p] !== 0) {
            vec[p] = vec[p] * 0.992 + rng.gauss() * 0.04;
          }
        }
        normalizeInPlace(vec);
        changed = true;
      }
    } else if (tick >= nextPartnerEvent) {
      nextPartnerEvent = tick + rng.int(420, 1050);
      const active = [];
      for (let p = 0; p < table.M; p++) {
        if (vec[p] !== 0) active.push(p);
      }
      const flips = rng.int(1, Math.min(3, active.length));
      rng.shuffle(active);
      for (let i = 0; i < flips; i++) {
        vec[active[i]] = -vec[active[i]] * rng.range(0.8, 1.25);
      }
      normalizeInPlace(vec);
      changed = true;
    }

    if (!changed) return false;
    calibrator.compileLinear(vec, state, targetFrac, false);
    return true;
  }

  return { step };
}

// ---------------------------------------------------------------------------
// Archetype 5: Regime Mosaic (within-world meta-dynamics across regime types)
// ---------------------------------------------------------------------------

function buildRegimeMosaic(rng, table, calibrator, state) {
  const dt = 15;
  const bridge = makeSparseVec(rng, table, 5, true);
  const work = new Float64Array(table.M);
  const history = []; // archive of past regime vectors for occasional partial recall

  // Regime kinds: 0=static-sparse, 1=drifting-web, 2=oscillating-cluster, 3=modular-split
  function createRegime(prevKind, prevVec) {
    const kinds = [0, 1, 2, 3].filter((k) => k !== prevKind);
    const kind = rng.pick(kinds);
    const duration = rng.int(1400, 3800);
    const targetFrac = rng.range(0.43, 0.57);
    let vec;

    if (history.length > 0 && rng.random() < 0.35 && kind !== 3) {
      // Partially recall an earlier regime's pair support
      const old = rng.pick(history);
      vec = new Float64Array(old);
      for (let p = 0; p < table.M; p++) {
        if (vec[p] !== 0) {
          vec[p] *= (rng.random() < 0.3 ? -1 : 1) * rng.range(0.75, 1.3);
        }
      }
      normalizeInPlace(vec);
    } else if (kind === 0) {
      vec = makeSparseVec(rng, table, rng.pick([1, 3, 4, 5]), true);
    } else if (kind === 1) {
      vec = makeSparseVec(rng, table, rng.int(6, 12), false);
    } else if (kind === 2) {
      vec = makeSparseVec(rng, table, rng.int(4, 6), true);
    } else {
      vec = makeModularVec(rng, table, rng.int(2, 3));
    }

    // Optional partial inheritance of 1..2 pairs from immediate predecessor
    if (prevVec && rng.random() < 0.35) {
      const prevActive = [];
      for (let p = 0; p < table.M; p++) {
        if (prevVec[p] !== 0) prevActive.push(p);
      }
      if (prevActive.length > 0) {
        const keep = rng.pick(prevActive);
        vec[keep] = prevVec[keep] * rng.range(0.7, 1.1);
        normalizeInPlace(vec);
      }
    }

    const active = [];
    for (let p = 0; p < table.M; p++) {
      if (vec[p] !== 0) active.push(p);
    }
    const oscPairs = kind === 2 ? active.slice(0, Math.max(1, Math.floor(active.length / 2))) : [];
    const oscPeriod = kind === 2 ? rng.int(180, 420) : 0;

    return {
      kind,
      vec,
      active,
      oscPairs,
      oscPeriod,
      nextOscTick: oscPeriod,
      duration,
      targetFrac,
      driftRate: kind === 1 ? rng.range(0.03, 0.065) : kind === 3 ? rng.range(0.015, 0.035) : 0,
    };
  }

  let cur = createRegime(-1, null);
  history.push(new Float64Array(cur.vec));
  let regimeStart = 0;

  let fading = false;
  let fadeStart = 0;
  let fadeDur = 0;
  let fadeFrom = new Float64Array(table.M);
  let fadeFromTarget = cur.targetFrac;

  calibrator.compileLinear(cur.vec, state, cur.targetFrac, true);

  function step(tick) {
    const elapsed = tick - regimeStart;

    if (elapsed >= cur.duration) {
      const prevVec = new Float64Array(cur.vec);
      const prevTarget = cur.targetFrac;
      if (history.length < 6) history.push(prevVec);
      else history[rng.int(0, history.length - 1)] = prevVec;

      cur = createRegime(cur.kind, prevVec);
      cur.nextOscTick = tick + cur.oscPeriod;
      regimeStart = tick;

      if (rng.random() < 0.5) {
        fading = true;
        fadeStart = tick;
        fadeDur = rng.int(240, 520);
        fadeFrom = prevVec;
        fadeFromTarget = prevTarget;
        blendNormalized(fadeFrom, cur.vec, dt / fadeDur, bridge, work);
        calibrator.compileLinear(work, state, fadeFromTarget, false);
      } else {
        fading = false;
        calibrator.compileLinear(cur.vec, state, cur.targetFrac, true);
      }
      return true;
    }

    if (fading) {
      if (tick - fadeStart >= fadeDur) {
        fading = false;
        calibrator.compileLinear(cur.vec, state, cur.targetFrac, true);
        return true;
      }
      if (tick % dt === 0) {
        const alpha = (tick - fadeStart) / fadeDur;
        blendNormalized(fadeFrom, cur.vec, alpha, bridge, work);
        const target = (1 - alpha) * fadeFromTarget + alpha * cur.targetFrac;
        calibrator.compileLinear(work, state, target, false);
        return true;
      }
      return false;
    }

    if (cur.kind === 0) {
      return false;
    }

    if (cur.kind === 1 || cur.kind === 3) {
      if (tick % dt !== 0) return false;
      for (let i = 0; i < cur.active.length; i++) {
        const p = cur.active[i];
        cur.vec[p] = cur.vec[p] * 0.992 + rng.gauss() * cur.driftRate;
      }
      normalizeInPlace(cur.vec);
      calibrator.compileLinear(cur.vec, state, cur.targetFrac, false);
      return true;
    }

    // kind === 2: oscillating cluster
    if (tick >= cur.nextOscTick) {
      cur.nextOscTick = tick + cur.oscPeriod;
      for (let i = 0; i < cur.oscPairs.length; i++) {
        const p = cur.oscPairs[i];
        cur.vec[p] = -cur.vec[p];
      }
      calibrator.compileLinear(cur.vec, state, cur.targetFrac, true);
      return true;
    }

    return false;
  }

  return { step };
}

// ---------------------------------------------------------------------------
// Public entry point
// ---------------------------------------------------------------------------

export function createRule(seed, B = 12) {
  const dim = Math.max(2, B | 0);
  const rng = createRng(seed);
  const table = buildPairTable(dim);
  const state = createState(table.M);
  const calibrator = createCalibrator(rng, table);

  const archetype = rng.int(0, 5);
  let engine;
  if (archetype === 0) engine = buildPunctuatedSparse(rng, table, calibrator, state);
  else if (archetype === 1) engine = buildSeasonalRepertoire(rng, table, calibrator, state);
  else if (archetype === 2) engine = buildCoreAndPeriphery(rng, table, calibrator, state);
  else if (archetype === 3) engine = buildContinuousDrift(rng, table, calibrator, state);
  else if (archetype === 4) engine = buildKeystoneModulation(rng, table, calibrator, state);
  else engine = buildRegimeMosaic(rng, table, calibrator, state);

  let internalTick = 0;

  function step(tick) {
    internalTick = typeof tick === "number" ? tick : internalTick + 1;
    return engine.step(internalTick);
  }

  function value(bits) {
    if (state.mode === 0) {
      const { count, pairA, pairB, weights } = state;
      let sum = state.bias;
      for (let m = 0; m < count; m++) {
        sum += weights[m] * bits[pairA[m]] * bits[pairB[m]];
      }
      return sum;
    }
    const { count1, a1, b1, w1, count2, a2, b2, w2 } = state;
    let s1 = 0;
    for (let m = 0; m < count1; m++) {
      s1 += w1[m] * bits[a1[m]] * bits[b1[m]];
    }
    let s2 = 0;
    for (let m = 0; m < count2; m++) {
      s2 += w2[m] * bits[a2[m]] * bits[b2[m]];
    }
    return (s1 > s2 ? s1 : s2) + state.bias;
  }

  return { step, value };
}
