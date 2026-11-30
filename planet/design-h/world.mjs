// Afterwing Planet, design H: "The Stratified Almanac" (Milestone 6: no fade).
// Open-ended stratified causal DAG of GF(2)-affine laws, fixed population P, identical effort per tick.
//
// Strata L = 0, 1, 2, ... (unbounded, lazily instantiated on demand from seed):
//   - Stratum 0 has S0 base laws: y_{0,i}(x) = x_a XOR c. Hypothesis space H_0 = 2 * d.
//   - Stratum L >= 1 has S_L = S0 * b^L laws (b = 3), partitioned into parent blocks of width w_L
//     in Stratum L - 1 (w_L strictly grows with L). Within each block of pLen parents and b * pLen
//     children, every parent is the unique true prerequisite of exact b children:
//       y_{L,i}(x) = x_a XOR c XOR y_{L-1, p_i}(x),  H_L = 2 * d * pLen.
//   - Reachable law space at any tick is exact: Reach(t) = S0 + b * usable(t), so K*/Reach < 1/b = 1/3.
//
// Puzzles (stationary, identical across all arms and all ticks):
//   - Random sensory input x in {0,1}^d and r distinct aspects with strata L ~ Geom(1 - rho) on L >= 0.
//   - Usable correct aspect succeeds with prob 1 - eps/2; usable wrong with eps/2; unknown with 0.5.
//   - Puzzle solves if at least tau of the r bits succeed (exact precomputed DP probability f.prob).
//   - Passive experiment (E2-style): solving runs experiment(f) on the r aspects of f.mask only.
//
// Arms: FULL, FEED, FROZEN, WIPE, NOINHERIT, SHUFFLE (E2 Amendment-1 handoff rule).

export function rng32(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export const mix = x => {
  x = (x >>> 0) ^ 0x9e3779b9;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) || 1;
};

export const CFG = Object.freeze({
  P: 128,
  Lf: 4000,
  S0: 32,
  b: 3,
  d: 28,
  w1: 32,
  wGrow: 1.15,
  r: 60,
  rho: 0.88,
  tau: 44,
  eps: 0.05,
  m: 5,
  T0: 20000,
  ticks: 80000,
  every: 100,
  wipeEvery: 16000,
});

// Precompute exact solve probability table P(score >= tau | nGood, nBad, nUnk = r - nGood - nBad).
export function buildProbTable(r, tau, eps) {
  const pG = 1 - eps / 2, pB = eps / 2;
  const stride = r + 1;
  const table = new Float64Array(stride * stride);
  // Precompute tail of Binomial(nUnk, 0.5) for all nUnk = 0..r.
  // unkTail[u][k] = P(Bin(u, 0.5) >= k) for k = 0..u+1.
  const unkTail = new Array(stride);
  let pmf = new Float64Array([1]);
  for (let u = 0; u <= r; u++) {
    const tail = new Float64Array(r + 2);
    let acc = 0;
    for (let s = u; s >= 0; s--) { acc += pmf[s]; tail[s] = acc; }
    unkTail[u] = tail;
    if (u < r) {
      const next = new Float64Array(u + 2);
      for (let s = 0; s <= u; s++) { const v = pmf[s] * 0.5; next[s] += v; next[s + 1] += v; }
      pmf = next;
    }
  }
  // Incrementally convolve nGood (Bernoulli pG), then for each nGood convolve nBad (Bernoulli pB).
  let dpG = new Float64Array([1]);
  for (let g = 0; g <= r; g++) {
    let dp = dpG;
    for (let bad = 0; bad <= r - g; bad++) {
      const u = r - g - bad;
      const tail = unkTail[u];
      let prob = 0;
      for (let s = 0; s <= g + bad; s++) {
        const need = tau - s;
        if (need <= 0) prob += dp[s];
        else if (need <= u) prob += dp[s] * tail[need];
      }
      table[g * stride + bad] = prob;
      if (bad < r - g) {
        const next = new Float64Array(g + bad + 2);
        const qB = 1 - pB;
        for (let s = 0; s <= g + bad; s++) { const v = dp[s]; next[s] += v * qB; next[s + 1] += v * pB; }
        dp = next;
      }
    }
    if (g < r) {
      const next = new Float64Array(g + 2);
      const qG = 1 - pG;
      for (let s = 0; s <= g; s++) { const v = dpG[s]; next[s] += v * qG; next[s + 1] += v * pG; }
      dpG = next;
    }
  }
  return table;
}

const evalVec = (vec, x, d) => {
  let v = vec & x;
  v ^= v >>> 16;
  v ^= v >>> 8;
  v ^= v >>> 4;
  v ^= v >>> 2;
  v ^= v >>> 1;
  return (v ^ (vec >>> d)) & 1;
};

export function run(seed, arm, cfg = {}, hooks = {}) {
  const C = { ...CFG, ...cfg };
  const { P, Lf, S0, b, d, w1, wGrow, r, rho, tau, eps, m } = C;
  const learn = arm !== 'FROZEN';
  const rBeh = rng32(mix(seed ^ 0x42454841));
  const rArm = rng32(mix(seed ^ 0x41524d53));
  const probTable = buildProbTable(r, tau, eps);
  const p0 = probTable[0];
  const stride = r + 1;
  const invLogRho = 1 / Math.log(rho);
  const MAX_SAFE_L = 28; // S0 * 3^28 < 2^53 for S0 <= 384

  // Stratum geometry: sizes S_L = S0 * b^L and strictly growing block widths w_L.
  const stratumSizeArr = [S0];
  const wArr = [0];
  const numBlocksArr = [1];
  const ensureStratumMeta = L => {
    while (stratumSizeArr.length <= L) {
      const l = stratumSizeArr.length;
      const prevS = stratumSizeArr[l - 1];
      const curS = prevS * b;
      stratumSizeArr.push(curS);
      const targetW = l === 1 ? w1 : Math.max(wArr[l - 1] + 1, Math.round(w1 * (wGrow ** (l - 1))));
      const wl = Math.min(prevS, Math.max(1, targetW));
      wArr.push(wl);
      numBlocksArr.push(Math.max(1, Math.floor(prevS / wl)));
    }
  };

  // Partition of Stratum L - 1 (size prevS) into numBlocks blocks.
  const blockInfo = (L, blk) => {
    ensureStratumMeta(L);
    if (L === 0) return { pStart: 0, pLen: 0, cStart: 0, cLen: S0 };
    const prevS = stratumSizeArr[L - 1];
    const nb = numBlocksArr[L];
    const base = Math.floor(prevS / nb);
    const rem = prevS % nb;
    const pLen = blk < rem ? base + 1 : base;
    const pStart = blk < rem ? blk * (base + 1) : rem * (base + 1) + (blk - rem) * base;
    return { pStart, pLen, cStart: pStart * b, cLen: pLen * b };
  };

  const parentToBlock = (L, pIdx) => {
    ensureStratumMeta(L);
    const prevS = stratumSizeArr[L - 1];
    const nb = numBlocksArr[L];
    const base = Math.floor(prevS / nb);
    const rem = prevS % nb;
    const split = rem * (base + 1);
    return pIdx < split ? Math.floor(pIdx / (base + 1)) : rem + Math.floor((pIdx - split) / base);
  };

  const childToBlock = (L, idx) => (L === 0 ? 0 : parentToBlock(L, Math.floor(idx / b)));

  // Lazy stratified storage: strata[L] is a Map<blk, Block>, and nodesByStratum[L] is a Map<idx, Node>.
  const strataBlocks = [];
  const strataNodes = [];
  const activeNodes = []; // nodes that have ever been allocated (iterated by refreshUsable / WIPE)
  const usableByStratum = [];
  const kStarByStratum = [];

  const ensureStratumMaps = L => {
    while (strataBlocks.length <= L) {
      strataBlocks.push(new Map());
      strataNodes.push(new Map());
      usableByStratum.push(0);
      kStarByStratum.push(0);
    }
  };

  const mkNode = (L, idx, blkObj, trueH, trueVec, H) => ({
    L, idx, blkObj, trueH, trueVec, H,
    law: -1, lawBy: -1, lawScrambled: 0,
    usable: 0, predVec: 0,
    // Lazily initialized when first tested by experiment():
    perm: null, refBy: null, refScrambled: null, nRef: 0, scanIdx: 0, scanVer: -1,
    confH: -1, conf: 0, confBy: [], confScrambled: 0,
  });

  const ensureBlock = (L, blk) => {
    ensureStratumMaps(L);
    const existing = strataBlocks[L].get(blk);
    if (existing) return existing;
    const info = blockInfo(L, blk);
    const parents = L === 0 ? null : new Array(info.pLen);
    if (L > 0) {
      for (let j = 0; j < info.pLen; j++) {
        const pIdx = info.pStart + j;
        const pBlk = childToBlock(L - 1, pIdx);
        const pb = ensureBlock(L - 1, pBlk);
        parents[j] = pb.nodes[pIdx - pb.cStart];
      }
    }
    const rBlk = rng32(mix(seed ^ Math.imul(L + 1, 0x27d4eb2d) ^ Math.imul(blk + 1, 0x165667b1)));
    const H = L === 0 ? 2 * d : 2 * d * info.pLen;
    const blkObj = { L, blk, pStart: info.pStart, pLen: info.pLen, cStart: info.cStart, cLen: info.cLen, parents, nodes: new Array(info.cLen), usableParents: 0 };
    // Assign exact b children to each parent in this block, uniformly shuffled.
    let parentAssign = null;
    if (L > 0) {
      parentAssign = new Int32Array(info.cLen);
      for (let j = 0; j < info.pLen; j++) for (let copy = 0; copy < b; copy++) parentAssign[j * b + copy] = j;
      for (let i = info.cLen - 1; i > 0; i--) {
        const j = Math.floor(rBlk() * (i + 1));
        const tmp = parentAssign[i]; parentAssign[i] = parentAssign[j]; parentAssign[j] = tmp;
      }
    }
    for (let off = 0; off < info.cLen; off++) {
      const idx = info.cStart + off;
      const a = Math.floor(rBlk() * d);
      const c = rBlk() < 0.5 ? 1 : 0;
      let trueH, trueVec;
      if (L === 0) {
        trueH = (a << 1) | c;
        trueVec = (1 << a) | (c << d);
      } else {
        const pOff = parentAssign[off];
        trueH = ((pOff * d + a) << 1) | c;
        trueVec = (1 << a) ^ (c << d) ^ parents[pOff].trueVec;
      }
      const nd = mkNode(L, idx, blkObj, trueH, trueVec, H);
      blkObj.nodes[off] = nd;
      strataNodes[L].set(idx, nd);
      activeNodes.push(nd);
    }
    strataBlocks[L].set(blk, blkObj);
    return blkObj;
  };

  // Initialize Stratum 0 (all S0 root laws are reachable from t = 0).
  ensureBlock(0, 0);

  const ensureSearchState = nd => {
    if (nd.perm !== null) return;
    const rPerm = rng32(mix(seed ^ 0x5045524d ^ Math.imul(nd.L + 1, 0x45d9f3b) ^ Math.imul(nd.idx + 1, 0x119de1f3)));
    const perm = new Int32Array(nd.H);
    for (let h = 0; h < nd.H; h++) perm[h] = h;
    for (let i = nd.H - 1; i > 0; i--) {
      const j = Math.floor(rPerm() * (i + 1));
      const tmp = perm[i]; perm[i] = perm[j]; perm[j] = tmp;
    }
    nd.perm = perm;
    nd.refBy = new Int32Array(nd.H).fill(-1);
    nd.refScrambled = new Uint8Array(nd.H);
  };

  const getNodeIfExists = (L, idx) => (L < strataNodes.length ? strataNodes[L].get(idx) ?? null : null);

  // Check whether any parent in child (L, idx)'s block is currently usable (without allocating block if none!).
  const hasUsableParent = (L, idx) => {
    if (L === 0) return true;
    if (L - 1 >= usableByStratum.length || usableByStratum[L - 1] === 0) return false;
    const blk = childToBlock(L, idx);
    const existing = L < strataBlocks.length ? strataBlocks[L].get(blk) : null;
    if (existing) return existing.usableParents > 0;
    const info = blockInfo(L, blk);
    const pMap = strataNodes[L - 1];
    for (let j = 0; j < info.pLen; j++) {
      const pNode = pMap.get(info.pStart + j);
      if (pNode && pNode.usable) return true;
    }
    return false;
  };

  const ensureNode = (L, idx) => {
    const existing = getNodeIfExists(L, idx);
    if (existing) return existing;
    const blk = childToBlock(L, idx);
    const blkObj = ensureBlock(L, blk);
    return blkObj.nodes[idx - blkObj.cStart];
  };

  // Track nodes authored by each living fly id for fast O(touched) onDeath.
  const authoredByFly = new Map();
  const trackAuthor = (by, nd) => {
    if (by < 0) return;
    let s = authoredByFly.get(by);
    if (!s) { s = new Set(); authoredByFly.set(by, s); }
    s.add(nd);
  };

  let lawVer = 0, nUsable = 0, nLaws = 0, kStar = 0, maxStratumUsable = -1;
  const refreshUsable = () => {
    nUsable = 0; nLaws = 0; kStar = 0; maxStratumUsable = -1;
    for (let L = 0; L < strataNodes.length; L++) {
      usableByStratum[L] = 0;
      kStarByStratum[L] = 0;
      for (const blkObj of strataBlocks[L].values()) {
        if (L > 0) {
          let up = 0;
          for (let j = 0; j < blkObj.pLen; j++) up += blkObj.parents[j].usable;
          blkObj.usableParents = up;
        }
        for (let off = 0; off < blkObj.cLen; off++) {
          const nd = blkObj.nodes[off];
          const h = nd.law;
          if (h >= 0) nLaws++;
          if (h >= 0) {
            if (L === 0) {
              const a = (h >> 1) % d, c = h & 1;
              nd.usable = 1;
              nd.predVec = (1 << a) | (c << d);
            } else {
              const pOff = (h >> 1) / d | 0, a = (h >> 1) % d, c = h & 1;
              const par = blkObj.parents[pOff];
              if (par.usable) {
                nd.usable = 1;
                nd.predVec = (1 << a) ^ (c << d) ^ par.predVec;
              } else {
                nd.usable = 0;
              }
            }
          } else {
            nd.usable = 0;
          }
          if (nd.usable) {
            nUsable++;
            usableByStratum[L]++;
            if (L > maxStratumUsable) maxStratumUsable = L;
            if (nd.predVec === nd.trueVec) {
              kStar++;
              kStarByStratum[L]++;
            }
          }
        }
      }
    }
    lawVer++;
  };

  const clearConf = nd => { nd.confH = -1; nd.conf = 0; nd.confBy.length = 0; nd.confScrambled = 0; };
  const setLaw = (nd, h, by) => {
    nd.law = h;
    nd.lawBy = by;
    nd.lawScrambled = 0;
    clearConf(nd);
    if (by >= 0) trackAuthor(by, nd);
  };
  const refute = (nd, h, by, scrambled = 0) => {
    ensureSearchState(nd);
    if (nd.refBy[h] === -1) nd.nRef++;
    nd.refBy[h] = by;
    nd.refScrambled[h] = scrambled;
    if (by >= 0) trackAuthor(by, nd);
    if (nd.nRef >= nd.H) {
      nd.refBy.fill(-1);
      nd.refScrambled.fill(0);
      nd.nRef = 0;
      nd.scanIdx = 0;
    }
  };

  // Puzzles: stationary Geom(1 - rho) over L >= 0, r distinct aspects.
  let nextId = 0;
  const newPuzzle = (f, rng) => {
    let x = 0;
    for (let bit = 0; bit < d; bit++) if (rng() < 0.5) x |= 1 << bit;
    f.x = x;
    const mL = f.maskL, mI = f.maskIdx;
    for (let k = 0; k < r; k++) {
      let L, idx;
      for (;;) {
        const u = rng();
        L = u > 0 ? Math.floor(Math.log(u) * invLogRho) : 0;
        if (L <= MAX_SAFE_L) {
          ensureStratumMeta(L);
          idx = Math.floor(rng() * stratumSizeArr[L]);
        } else {
          idx = Math.floor(rng() * 4294967296);
        }
        let dup = false;
        for (let j = 0; j < k; j++) {
          if (mL[j] === L && mI[j] === idx) { dup = true; break; }
        }
        if (!dup) break;
      }
      mL[k] = L;
      mI[k] = idx;
    }
    f.ver = -1;
  };

  const mkFly = (age, rng) => {
    const f = {
      id: nextId++, age, x: 0,
      maskL: new Int32Array(r),
      maskIdx: new Float64Array(r), // exact integers up to 2^53
      prob: p0, ver: -1, shufCount: 0,
    };
    newPuzzle(f, rng);
    return f;
  };

  const flies = [];
  for (let k = 0; k < P; k++) flies.push(mkFly(Math.floor(rBeh() * Lf), rBeh));

  const predict = f => {
    let nGood = 0, nBad = 0, shufC = 0;
    const x = f.x;
    for (let k = 0; k < r; k++) {
      const L = f.maskL[k];
      if (L >= strataNodes.length || usableByStratum[L] === 0) continue;
      const nd = strataNodes[L].get(f.maskIdx[k]);
      if (!nd || !nd.usable) continue;
      if (evalVec(nd.predVec, x, d) === evalVec(nd.trueVec, x, d)) nGood++;
      else nBad++;
      if (nd.lawScrambled) shufC++;
    }
    f.prob = probTable[nGood * stride + nBad];
    f.shufCount = shufC;
    f.ver = lawVer;
  };

  let changed = false, labels = 0, lawsFormed = 0, lawsExpired = 0, refsExpired = 0, confExpired = 0;
  let shufLaws = 0, shufRefs = 0, shufConf = 0, shufDropped = 0;

  const experiment = (f, by) => {
    labels++;
    const x = f.x;
    for (let k = 0; k < r; k++) {
      const L = f.maskL[k];
      if (L > MAX_SAFE_L) continue;
      const idx = f.maskIdx[k];
      if (!hasUsableParent(L, idx)) continue;
      const nd = ensureNode(L, idx);
      const truth = evalVec(nd.trueVec, x, d);
      if (nd.law >= 0) {
        if (nd.usable && evalVec(nd.predVec, x, d) !== truth) {
          refute(nd, nd.law, by);
          setLaw(nd, -1, -1);
          changed = true;
        }
        continue;
      }
      ensureSearchState(nd);
      if (nd.scanVer !== lawVer) { nd.scanIdx = 0; nd.scanVer = lawVer; }
      const perm = nd.perm, refBy = nd.refBy, H = nd.H;
      const parents = nd.blkObj.parents;
      let cand = -1;
      for (let s = nd.scanIdx; s < H; s++) {
        const h = perm[s];
        if (refBy[h] !== -1) {
          if (s === nd.scanIdx) nd.scanIdx++;
          continue;
        }
        if (L === 0 || parents[(h >> 1) / d | 0].usable === 1) {
          cand = h;
          break;
        }
      }
      if (cand < 0) continue;
      if (nd.confH !== cand) { clearConf(nd); nd.confH = cand; }
      const a = (cand >> 1) % d, c = cand & 1;
      const val = ((x >> a) & 1) ^ c ^ (L > 0 ? evalVec(parents[(cand >> 1) / d | 0].predVec, x, d) : 0);
      if (val !== truth) {
        refute(nd, cand, by);
        clearConf(nd);
      } else {
        nd.conf++;
        nd.confBy.push(by);
        if (by >= 0) trackAuthor(by, nd);
        if (nd.conf >= m) {
          setLaw(nd, cand, by);
          lawsFormed++;
          changed = true;
        }
      }
    }
  };

  // E2 Amendment-1 SHUFFLE handoff rule + NOINHERIT expiration.
  const survivorSnap = (nd, id) => {
    const refs = [];
    if (nd.perm) {
      for (let s = 0; s < nd.H; s++) {
        const h = nd.perm[s], bWho = nd.refBy[h];
        if (bWho !== -1 && bWho !== id) refs.push(h + ':' + bWho);
      }
    }
    const cb = nd.confBy.filter(bWho => bWho !== id);
    return { refs, law: nd.lawBy !== id ? nd.law : null, confH: cb.length ? nd.confH : null, confBy: cb };
  };

  const onDeath = (id, successorId) => {
    const touched = authoredByFly.get(id);
    if (touched) authoredByFly.delete(id);
    if (arm !== 'NOINHERIT' && arm !== 'SHUFFLE') return;
    if (!touched || touched.size === 0) return;
    for (const nd of touched) {
      const ownLaw = nd.lawBy === id;
      const ownLawWasScrambled = ownLaw && nd.lawScrambled === 1;
      const ownRefsAll = [];
      const ownRefsFresh = [];
      if (nd.perm) {
        for (let s = 0; s < nd.H; s++) {
          const h = nd.perm[s];
          if (nd.refBy[h] === id) {
            ownRefsAll.push(h);
            if (!nd.refScrambled[h]) ownRefsFresh.push(h);
          }
        }
      }
      let ownConf = 0;
      for (let q = 0; q < nd.confBy.length; q++) if (nd.confBy[q] === id) ownConf++;
      const ownConfWasScrambled = ownConf > 0 && nd.confScrambled === 1;
      if (!ownLaw && ownRefsAll.length === 0 && ownConf === 0) continue;

      const before = hooks.onShuffle && arm === 'SHUFFLE' ? survivorSnap(nd, id) : null;

      // Expire deceased's records.
      for (const h of ownRefsAll) { nd.refBy[h] = -1; nd.refScrambled[h] = 0; nd.nRef--; }
      if (ownRefsAll.length) { nd.scanIdx = 0; refsExpired += ownRefsAll.length; }
      if (ownLaw) { nd.law = -1; nd.lawBy = -1; nd.lawScrambled = 0; lawsExpired++; changed = true; }
      if (ownConf) { nd.confBy = nd.confBy.filter(bWho => bWho !== id); confExpired += ownConf; }
      const keptConf = nd.confBy.length;

      if (arm === 'NOINHERIT') {
        if (ownConf) { nd.conf = keptConf; if (!keptConf) { nd.confH = -1; nd.confScrambled = 0; } }
        continue;
      }

      // SHUFFLE: move deceased's fresh law, refutations, and unshared confirmations without replacement,
      // blind to truth, to free legal slots owned by the newborn successor (for 1 generation; already-scrambled
      // records expire after their 1 scrambled generation so nRef cannot jam at H-1). Survivors' records are untouched.
      ensureSearchState(nd);
      const survTarget = keptConf > 0 ? nd.confH : -1;
      if (ownConf) {
        if (keptConf) { nd.conf = keptConf; shufDropped += ownConf; }
        else { nd.confH = -1; nd.conf = 0; nd.confScrambled = 0; }
      }
      const moveLaw = ownLaw && !ownLawWasScrambled;
      const moveRefs = ownRefsFresh;
      const moveConf = ownConf > 0 && !ownConfWasScrambled && !keptConf;
      const free = [];
      for (let s = 0; s < nd.H; s++) {
        const h = nd.perm[s];
        if (nd.refBy[h] === -1 && h !== nd.law && h !== survTarget) free.push(h);
      }
      const need = (moveLaw ? 1 : 0) + moveRefs.length;
      const lim = Math.min(need, free.length);
      for (let a = 0; a < lim; a++) {
        const j = a + Math.floor(rArm() * (free.length - a));
        const tmp = free[a]; free[a] = free[j]; free[j] = tmp;
      }
      let q = 0, lawMoved = 0, refsMoved = 0;
      if (moveLaw && q < free.length) {
        nd.law = free[q++];
        nd.lawBy = successorId;
        nd.lawScrambled = 1;
        trackAuthor(successorId, nd);
        lawMoved = 1;
        shufLaws++;
        changed = true;
      }
      const maxRefs = Math.max(0, nd.H - nd.nRef - 1);
      for (let e = 0; e < moveRefs.length && q < free.length && refsMoved < maxRefs; e++) {
        refute(nd, free[q++], successorId, 1);
        refsMoved++;
        shufRefs++;
      }
      shufDropped += (moveLaw ? 1 - lawMoved : 0) + moveRefs.length - refsMoved;
      let confMoved = 0;
      if (moveConf && nd.law < 0) {
        const fc = [];
        for (let s = q; s < free.length; s++) if (nd.refBy[free[s]] === -1) fc.push(free[s]);
        if (fc.length) {
          nd.confH = fc[Math.floor(rArm() * fc.length)];
          nd.conf = ownConf;
          nd.confBy = Array(ownConf).fill(successorId);
          nd.confScrambled = 1;
          trackAuthor(successorId, nd);
          confMoved = ownConf;
          shufConf += ownConf;
        } else {
          shufDropped += ownConf;
        }
      }
      if (before) {
        hooks.onShuffle({
          L: nd.L, idx: nd.idx, ownLaw, ownRefs: ownRefsAll.length, ownConf, keptConf,
          lawMoved, refsMoved, confMoved, before, after: survivorSnap(nd, -99),
        });
      }
    }
  };

  // Independent FEED external stream.
  const rFeed = rng32(mix(seed ^ 0x46454544));
  const rFeedPuz = rng32(mix(seed ^ 0x50555a46));
  const oracle = arm === 'FEED' ? mkFly(0, rFeedPuz) : null;

  refreshUsable();
  const traj = [];
  let disc = 0, scrambledUses = 0, maxKStar = 0;

  for (let t = 1; t <= C.ticks; t++) {
    if (arm === 'WIPE' && t % C.wipeEvery === 0) {
      for (let i = 0; i < activeNodes.length; i++) {
        const nd = activeNodes[i];
        nd.law = -1; nd.lawBy = -1; nd.lawScrambled = 0;
        if (nd.refBy) { nd.refBy.fill(-1); nd.refScrambled.fill(0); nd.nRef = 0; nd.scanIdx = 0; }
        clearConf(nd);
      }
      authoredByFly.clear();
      changed = true;
    }
    if (changed) { refreshUsable(); changed = false; }
    if (arm === 'FEED') {
      for (let k = 0; k < P; k++) {
        if (rFeed() < p0) {
          experiment(oracle, -3);
          if (changed) { refreshUsable(); changed = false; }
          newPuzzle(oracle, rFeedPuz);
        }
      }
    }
    for (let k = 0; k < P; k++) {
      const f = flies[k];
      if (f.ver !== lawVer) predict(f);
      if (arm === 'SHUFFLE') scrambledUses += f.shufCount;
      if (rBeh() < f.prob) {
        disc++;
        if (learn && arm !== 'FEED') {
          experiment(f, f.id);
          if (changed) { refreshUsable(); changed = false; }
        }
        newPuzzle(f, rBeh);
      }
      if (++f.age >= Lf) {
        const nextFly = mkFly(0, rBeh);
        onDeath(f.id, nextFly.id);
        if (changed) { refreshUsable(); changed = false; }
        flies[k] = nextFly;
      }
    }
    if (kStar > maxKStar) maxKStar = kStar;
    if (t % C.every === 0) {
      const reach = S0 + b * nUsable;
      traj.push({ t, cap: disc, labels, laws: nLaws, usable: nUsable, kStar, reach, maxL: maxStratumUsable });
    }
  }

  const reachT1 = S0 + b * nUsable;
  hooks.onEnd?.({ strataNodes, strataBlocks, activeNodes, usableByStratum, kStarByStratum, kStar, nUsable, reachT1, p0, C });
  return {
    seed, arm, traj, discoveries: disc, labels, p0,
    kStarT1: kStar, nUsableT1: nUsable, reachT1, maxKStar,
    maxStratumUsable, kStarByStratum: [...kStarByStratum], usableByStratum: [...usableByStratum],
    lawsFormed, lawsExpired, refsExpired, confExpired,
    scrambledUses, shufLaws, shufRefs, shufConf, shufDropped,
  };
}
