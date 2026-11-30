/**
 * World Family m7-world-1: Hierarchical Ecological Biome Forest
 *
 * Each 32-bit `seed` defines a world climate/biome configuration across 16 plots
 * (`plot` 0..15):
 *   - World layout: coherent single-biome (~45%), bimodal two-habitat mosaic (~30%),
 *     or continuous ecological transect/gradient across plots 0..15 (~25%), plus
 *     world-level priors on root density, depth, acoustic anchors, and law mutation.
 *   - Forest shape regimes (7):
 *       1. bushy_regular   - steady moderate/high fan-out, uniform depth
 *       2. wide_shallow    - many roots (up to 64), wide surface, shallow depth
 *       3. ragged          - uneven branching with dead-end twigs and deep limbs
 *       4. deep_sparse     - pure chains, periodic-fork vines, or deep binary trees
 *       5. canopy_taproot  - bushy upper canopy narrowing into deep sparse taproots
 *       6. bottleneck      - narrow stem opening into a sudden wide subterranean burst
 *       7. galton_watson   - stochastic binomial-like branching process
 *   - Frequency ecologies (7):
 *       1. uniform          - independent uniform over 0..4095
 *       2. clustered        - triangular bands around plot/world acoustic centers
 *       3. concentrated     - many sites sharing a small (often power-skewed) palette
 *       4. lineage_shared   - inherited from parent with exact copy, local drift, or jump
 *       5. depth_stratified - frequency shifting linearly or monotonically with depth
 *       6. dispersed        - bijection-spaced frequencies avoiding sibling/local collisions
 *       7. niche_drift      - root-owned acoustic niche with depth and sub-clade drift
 *   - Law ecologies (6, affine maps (a*x + b) mod 17):
 *       1. independent        - uniform independent (a, b) in 0..16
 *       2. inherited_mutation - inherited from parent with point drift, reset, or composition
 *       3. sibling_shared     - siblings adopt a shared clutch law with occasional rogues
 *       4. skewed             - low-slope, small-palette, modal neighborhood, or degenerate mix
 *       5. canalized_heredity - one parameter (a or b) strongly conserved, the other labile
 *       6. depth_layered      - systematic depth shift or shallow-skewed / deep-diverse layering
 *
 * Site IDs use an immutable level-indexed mixed-radix bijection capped strictly within
 * Number.MAX_SAFE_INTEGER, guaranteeing unique parent-child paths across arbitrary shapes
 * (including very deep sparse forests) with pure, lazy, stateless evaluation from site IDs.
 */

const MAX_SAFE = Number.MAX_SAFE_INTEGER;
const TWO32 = 4294967296;

const SHAPE_REGIMES = [
  'bushy_regular',
  'wide_shallow',
  'ragged',
  'deep_sparse',
  'canopy_taproot',
  'bottleneck',
  'galton_watson',
];

const FREQ_REGIMES = [
  'uniform',
  'clustered',
  'concentrated',
  'lineage_shared',
  'depth_stratified',
  'dispersed',
  'niche_drift',
];

const LAW_REGIMES = [
  'independent',
  'inherited_mutation',
  'sibling_shared',
  'skewed',
  'canalized_heredity',
  'depth_layered',
];

function mix32(x) {
  let h = x >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function makeRng(seed32) {
  let state = seed32 >>> 0;
  function u32() {
    state = (state + 0x9e3779b9) >>> 0;
    return mix32(state);
  }
  function float() {
    return u32() / TWO32;
  }
  function int(lo, hi) {
    if (hi <= lo) return lo;
    return lo + Math.floor(float() * (hi - lo + 1));
  }
  function pick(arr) {
    return arr[int(0, arr.length - 1)];
  }
  function chance(p) {
    return float() < p;
  }
  return { u32, float, int, pick, chance };
}

function hashId(key, id, tag) {
  const hi = Math.floor(id / TWO32) >>> 0;
  const lo = (id - hi * TWO32) >>> 0;
  let h = (key ^ Math.imul(tag | 0, 0x9e3779b1)) >>> 0;
  h = mix32((h ^ lo) >>> 0);
  h = mix32((h ^ Math.imul(hi, 0x7feb352d) ^ 0x27d4eb2d) >>> 0);
  return h;
}

function hashFloat(key, id, tag) {
  return hashId(key, id, tag) / TWO32;
}

function clampInt(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function mod17(v) {
  const r = v % 17;
  return r < 0 ? r + 17 : r;
}

function buildLevelTable(roots, plannedRadices) {
  const starts = [0];
  const counts = [roots];
  const radices = [];

  for (let d = 0; d < plannedRadices.length; d++) {
    const r = clampInt(plannedRadices[d] | 0, 0, 16);
    if (r <= 0) break;
    const count = counts[d];
    const nextStart = starts[d] + count;
    if (nextStart > MAX_SAFE) break;
    const maxNextCount = Math.floor((MAX_SAFE - nextStart) / r);
    if (count > maxNextCount) break;
    const nextCount = count * r;
    if (nextStart + nextCount > MAX_SAFE) break;
    radices.push(r);
    starts.push(nextStart);
    counts.push(nextCount);
  }

  const last = starts.length - 1;
  starts.push(starts[last] + counts[last]);
  return { starts, radices };
}

function findLevel(starts, id) {
  let lo = 0;
  let hi = starts.length - 2;
  while (lo < hi) {
    const mid = (lo + hi + 1) >>> 1;
    if (starts[mid] <= id) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

function decodePath(starts, radices, id) {
  const level = findLevel(starts, id);
  const ids = new Array(level + 1);
  const branchIdx = new Array(level + 1);
  let cur = id;
  for (let d = level; d > 0; d--) {
    ids[d] = cur;
    const off = cur - starts[d];
    const r = radices[d - 1];
    const j = off % r;
    branchIdx[d] = j;
    cur = starts[d - 1] + (off - j) / r;
  }
  ids[0] = cur;
  branchIdx[0] = cur;
  return { level, ids, branchIdx };
}

function decodeParent(starts, radices, id, level) {
  const off = id - starts[level];
  const r = radices[level - 1];
  const j = off % r;
  return { parentId: starts[level - 1] + (off - j) / r, childIdx: j };
}

function buildWorldSpec(seed) {
  const worldKey = mix32((seed >>> 0) ^ 0x51a7c3d9);
  const rng = makeRng(worldKey);

  const layoutRoll = rng.float();
  const layout =
    layoutRoll < 0.45 ? 'coherent' : layoutRoll < 0.75 ? 'mosaic' : 'gradient';

  const primary = {
    shape: rng.pick(SHAPE_REGIMES),
    freq: rng.pick(FREQ_REGIMES),
    law: rng.pick(LAW_REGIMES),
  };

  let secondary = {
    shape: rng.pick(SHAPE_REGIMES),
    freq: rng.pick(FREQ_REGIMES),
    law: rng.pick(LAW_REGIMES),
  };
  if (
    secondary.shape === primary.shape &&
    secondary.freq === primary.freq &&
    secondary.law === primary.law
  ) {
    secondary.shape = SHAPE_REGIMES[(SHAPE_REGIMES.indexOf(primary.shape) + rng.int(1, SHAPE_REGIMES.length - 1)) % SHAPE_REGIMES.length];
  }

  const pSecondary = 0.25 + rng.float() * 0.25;
  const rootBias = rng.float();
  const depthBias = rng.float();
  const mutationBias = 0.08 + rng.float() * 0.48;
  const shareAnchors = rng.chance(0.45);

  const anchorCount = rng.int(4, 16);
  const acousticAnchors = [];
  for (let i = 0; i < anchorCount; i++) acousticAnchors.push(rng.int(0, 4095));

  const lawAnchorCount = rng.int(2, 5);
  const lawAnchors = [];
  for (let i = 0; i < lawAnchorCount; i++) {
    lawAnchors.push([rng.int(0, 16), rng.int(0, 16)]);
  }

  const gradDir = rng.chance(0.5) ? 1 : -1;

  return {
    worldKey,
    layout,
    primary,
    secondary,
    pSecondary,
    rootBias,
    depthBias,
    mutationBias,
    shareAnchors,
    acousticAnchors,
    lawAnchors,
    gradDir,
  };
}

function pickPlotRegimes(world, plot, rng) {
  if (world.layout === 'coherent') {
    return { ...world.primary, grad: (plot / 15) * 0.35 };
  }
  if (world.layout === 'mosaic') {
    const useSec = rng.chance(world.pSecondary);
    return { ...(useSec ? world.secondary : world.primary), grad: rng.float() };
  }
  const t = world.gradDir > 0 ? plot / 15 : 1 - plot / 15;
  return {
    shape: t < 0.5 ? world.primary.shape : world.secondary.shape,
    freq: t < 0.5 ? world.primary.freq : world.secondary.freq,
    law: t < 0.5 ? world.primary.law : world.secondary.law,
    grad: t,
  };
}

function buildShape(rng, regime, world, grad, plotKey) {
  const rScale = 0.55 + 0.9 * (0.6 * world.rootBias + 0.4 * grad);
  const dScale = 0.65 + 0.7 * (0.6 * world.depthBias + 0.4 * grad);

  let roots;
  let plannedRadices = [];
  let fanoutImpl;

  if (regime === 'bushy_regular') {
    roots = clampInt(Math.round(rng.int(3, 24) * rScale), 1, 64);
    const baseF = rng.int(3, 10);
    const jitter = rng.chance(0.5) ? 0 : 1;
    const depth = clampInt(Math.round(rng.int(3, 7) * dScale), 2, 10);
    const maxR = Math.min(16, baseF + jitter);
    for (let d = 0; d < depth; d++) plannedRadices.push(maxR);
    fanoutImpl = (id, d, maxAllowed) => {
      if (jitter === 0) return Math.min(baseF, maxAllowed);
      const delta = (hashId(plotKey, id, 101) % 3) - 1;
      return clampInt(baseF + delta, 1, maxAllowed);
    };
  } else if (regime === 'wide_shallow') {
    roots = clampInt(Math.round(rng.int(16, 64) * (0.75 + 0.35 * world.rootBias)), 8, 64);
    const depth = clampInt(rng.int(1, 4), 1, 4);
    let r = rng.int(5, 16);
    for (let d = 0; d < depth; d++) {
      plannedRadices.push(r);
      r = Math.max(2, r - rng.int(1, 4));
    }
    const leafChance = 0.1 + rng.float() * 0.35;
    fanoutImpl = (id, d, maxAllowed) => {
      if (d === 0 && id === 0) return Math.max(1, maxAllowed);
      const h = hashFloat(plotKey, id, 102);
      if (h < leafChance) return 0;
      const minF = Math.max(1, Math.floor(maxAllowed * 0.4));
      return minF + (hashId(plotKey, id, 103) % (maxAllowed - minF + 1));
    };
  } else if (regime === 'ragged') {
    roots = clampInt(Math.round(rng.int(2, 22) * rScale), 1, 64);
    const topF = rng.int(4, 14);
    const depth = clampInt(Math.round(rng.int(5, 14) * dScale), 4, 18);
    for (let d = 0; d < depth; d++) {
      plannedRadices.push(Math.max(2, topF - Math.floor(d * 0.7)));
    }
    const pDie = 0.15 + rng.float() * 0.25;
    const pBurst = 0.12 + rng.float() * 0.2;
    fanoutImpl = (id, d, maxAllowed) => {
      if (d === 0 && id === 0) return Math.max(1, Math.min(3, maxAllowed));
      const u = hashFloat(plotKey, id, 104);
      if (u < pDie) return 0;
      if (u > 1 - pBurst) {
        const hi = maxAllowed;
        const lo = Math.max(1, Math.ceil(hi * 0.6));
        return lo + (hashId(plotKey, id, 105) % (hi - lo + 1));
      }
      const cap = Math.min(maxAllowed, 3);
      return 1 + (hashId(plotKey, id, 106) % cap);
    };
  } else if (regime === 'deep_sparse') {
    roots = clampInt(Math.round(rng.int(1, 14) * rScale), 1, 32);
    const subRoll = rng.float();
    if (subRoll < 0.35) {
      const depth = clampInt(Math.round(rng.int(28, 105) * dScale), 20, 120);
      for (let d = 0; d < depth; d++) plannedRadices.push(1);
      fanoutImpl = (id, d, maxAllowed, starts, radices) => {
        const { ids } = decodePath(starts, radices, id);
        const rootIdx = ids[0];
        const minTarget = Math.max(6, Math.floor(radices.length * 0.4));
        const target =
          rootIdx === 0
            ? radices.length
            : minTarget + (hashId(plotKey, rootIdx, 107) % (radices.length - minTarget + 1));
        return d < target ? maxAllowed : 0;
      };
    } else if (subRoll < 0.75) {
      const depth = clampInt(Math.round(rng.int(24, 78) * dScale), 18, 90);
      const forkPeriod = rng.int(2, 5);
      for (let d = 0; d < depth; d++) {
        plannedRadices.push(d % forkPeriod === 0 ? 2 : 1);
      }
      const pFork = 0.45 + rng.float() * 0.4;
      const offshootMax = rng.int(4, 14);
      fanoutImpl = (id, d, maxAllowed, starts, radices) => {
        const { ids, branchIdx } = decodePath(starts, radices, id);
        const rootIdx = ids[0];
        let lastFork = 0;
        for (let k = 1; k <= d; k++) {
          if (branchIdx[k] > 0) lastFork = k;
        }
        if (lastFork === 0) {
          const minTarget = Math.max(10, Math.floor(radices.length * 0.5));
          const target =
            rootIdx === 0
              ? radices.length
              : minTarget + (hashId(plotKey, rootIdx, 108) % (radices.length - minTarget + 1));
          if (d >= target) return 0;
          if (maxAllowed === 1) return 1;
          return hashFloat(plotKey, id, 109) < pFork ? 2 : 1;
        }
        const forkNode = ids[lastFork];
        const twigLimit = lastFork + 1 + (hashId(plotKey, forkNode, 110) % offshootMax);
        if (d >= twigLimit) return 0;
        if (maxAllowed === 1) return 1;
        return hashFloat(plotKey, id, 111) < pFork * 0.5 ? 2 : 1;
      };
    } else {
      const depth = clampInt(Math.round(rng.int(14, 34) * dScale), 12, 42);
      for (let d = 0; d < depth; d++) plannedRadices.push(2);
      const pTwo = 0.35 + rng.float() * 0.45;
      const pStop = 0.05 + rng.float() * 0.14;
      fanoutImpl = (id, d, maxAllowed, starts, radices) => {
        const { ids, branchIdx } = decodePath(starts, radices, id);
        let onSpine = ids[0] === 0;
        for (let k = 1; onSpine && k <= d; k++) {
          if (branchIdx[k] !== 0) onSpine = false;
        }
        const u = hashFloat(plotKey, id, 112);
        if (!onSpine && u < pStop) return 0;
        return u < pStop + pTwo ? maxAllowed : 1;
      };
    }
  } else if (regime === 'canopy_taproot') {
    roots = clampInt(Math.round(rng.int(2, 16) * rScale), 1, 32);
    const canopyDepth = rng.int(1, 3);
    const canopyF = rng.int(4, 10);
    const tapDepth = clampInt(Math.round(rng.int(12, 42) * dScale), 10, 50);
    const tapForkPeriod = rng.chance(0.5) ? 0 : rng.int(3, 6);
    for (let d = 0; d < canopyDepth; d++) plannedRadices.push(canopyF);
    for (let d = 0; d < tapDepth; d++) {
      plannedRadices.push(tapForkPeriod > 0 && d % tapForkPeriod === 0 ? 2 : 1);
    }
    const pTapStart = 0.3 + rng.float() * 0.45;
    const pTapStop = 0.04 + rng.float() * 0.08;
    fanoutImpl = (id, d, maxAllowed, starts) => {
      if (d < canopyDepth) {
        if (d === 0 && id === 0) return Math.max(2, maxAllowed);
        const minF = Math.max(1, Math.floor(maxAllowed * 0.5));
        return minF + (hashId(plotKey, id, 113) % (maxAllowed - minF + 1));
      }
      if (id === starts[d]) return maxAllowed;
      if (d === canopyDepth) {
        if (hashFloat(plotKey, id, 114) > pTapStart) return 0;
        return maxAllowed;
      }
      if (hashFloat(plotKey, id, 115) < pTapStop) return 0;
      return maxAllowed === 2 && hashFloat(plotKey, id, 116) < 0.5 ? 2 : 1;
    };
  } else if (regime === 'bottleneck') {
    roots = clampInt(Math.round(rng.int(1, 8) * rScale), 1, 16);
    const stemDepth = rng.int(3, 12);
    const stemF = rng.chance(0.65) ? 1 : 2;
    const burstDepth = rng.int(1, 3);
    const burstF = rng.int(5, 16);
    const tailDepth = rng.int(0, 6);
    const tailF = rng.int(1, 3);
    for (let d = 0; d < stemDepth; d++) plannedRadices.push(stemF);
    for (let d = 0; d < burstDepth; d++) plannedRadices.push(burstF);
    for (let d = 0; d < tailDepth; d++) plannedRadices.push(tailF);
    fanoutImpl = (id, d, maxAllowed) => {
      if (d < stemDepth) {
        if (maxAllowed === 1) return 1;
        return hashFloat(plotKey, id, 117) < 0.35 ? 2 : 1;
      }
      if (d < stemDepth + burstDepth) {
        const minF = Math.max(2, Math.floor(maxAllowed * 0.55));
        return minF + (hashId(plotKey, id, 118) % (maxAllowed - minF + 1));
      }
      const u = hashFloat(plotKey, id, 119);
      if (u < 0.3) return 0;
      return 1 + (hashId(plotKey, id, 120) % maxAllowed);
    };
  } else {
    // galton_watson
    roots = clampInt(Math.round(rng.int(4, 30) * rScale), 2, 64);
    const maxF = rng.int(3, 8);
    const depth = clampInt(Math.round(rng.int(7, 20) * dScale), 5, 24);
    for (let d = 0; d < depth; d++) plannedRadices.push(maxF);
    const pTrial = 0.22 + rng.float() * 0.35;
    fanoutImpl = (id, d, maxAllowed) => {
      let count = 0;
      let h = hashId(plotKey, id, 121);
      for (let k = 0; k < maxAllowed; k++) {
        h = mix32(h ^ (k + 1));
        if (h / TWO32 < pTrial) count++;
      }
      if (d === 0 && id < Math.min(roots, 3) && count === 0) return 1;
      return count;
    };
  }

  const { starts, radices } = buildLevelTable(roots, plannedRadices);

  function fanout(id, _level) {
    const d = findLevel(starts, id);
    if (d >= radices.length) return 0;
    const maxAllowed = radices[d];
    return clampInt(fanoutImpl(id, d, maxAllowed, starts, radices), 0, maxAllowed);
  }

  function child(id, j) {
    const d = findLevel(starts, id);
    const off = id - starts[d];
    return starts[d + 1] + off * radices[d] + j;
  }

  return { roots, starts, radices, fanout, child };
}

function buildFreqFn(rng, regime, world, plotKey, starts, radices) {
  if (regime === 'uniform') {
    return (id) => hashId(plotKey, id, 201) & 4095;
  }

  if (regime === 'clustered') {
    const bandCount = rng.int(2, 10);
    const centers = [];
    const widths = [];
    for (let i = 0; i < bandCount; i++) {
      const c =
        world.shareAnchors && i < world.acousticAnchors.length && rng.chance(0.6)
          ? world.acousticAnchors[i]
          : rng.int(0, 4095);
      centers.push(c);
      widths.push(rng.int(4, 48));
    }
    const pBg = rng.float() * 0.14;
    const byRoot = rng.chance(0.45);
    return (id) => {
      if (hashFloat(plotKey, id, 202) < pBg) {
        return hashId(plotKey, id, 203) & 4095;
      }
      const bIdx = byRoot
        ? decodePath(starts, radices, id).ids[0] % bandCount
        : hashId(plotKey, id, 204) % bandCount;
      const w = widths[bIdx];
      const span = 2 * w + 1;
      const u1 = hashId(plotKey, id, 205) % span;
      const u2 = hashId(plotKey, id, 206) % span;
      const offset = Math.floor((u1 + u2) / 2) - w;
      return (centers[bIdx] + offset + 4096) & 4095;
    };
  }

  if (regime === 'concentrated') {
    const paletteSize = rng.int(4, 48);
    const palette = [];
    for (let i = 0; i < paletteSize; i++) {
      const f =
        world.shareAnchors && i < world.acousticAnchors.length && rng.chance(0.65)
          ? world.acousticAnchors[i]
          : rng.int(0, 4095);
      palette.push(f);
    }
    const skewed = rng.chance(0.65);
    const power = skewed ? 1.5 + rng.float() * 2.2 : 1.0;
    return (id) => {
      const u = hashFloat(plotKey, id, 207);
      const idx = Math.min(paletteSize - 1, Math.floor(Math.pow(u, power) * paletteSize));
      return palette[idx];
    };
  }

  if (regime === 'lineage_shared') {
    const pSame = 0.5 + rng.float() * 0.38;
    const pDrift = (1 - pSame) * (0.45 + rng.float() * 0.4);
    const driftSpan = rng.int(2, 24);
    const useRootPalette = rng.chance(0.35);
    const rootPool = [];
    if (useRootPalette) {
      const n = rng.int(3, 12);
      for (let i = 0; i < n; i++) rootPool.push(rng.int(0, 4095));
    }
    return (id) => {
      const { level, ids } = decodePath(starts, radices, id);
      const rootId = ids[0];
      let freq = useRootPalette
        ? rootPool[hashId(plotKey, rootId, 208) % rootPool.length]
        : hashId(plotKey, rootId, 208) & 4095;
      for (let d = 1; d <= level; d++) {
        const sid = ids[d];
        const u = hashFloat(plotKey, sid, 209);
        if (u < pSame) continue;
        if (u < pSame + pDrift) {
          const delta = (hashId(plotKey, sid, 210) % (2 * driftSpan + 1)) - driftSpan;
          freq = (freq + delta + 4096) & 4095;
        } else {
          freq = hashId(plotKey, sid, 211) & 4095;
        }
      }
      return freq;
    };
  }

  if (regime === 'depth_stratified') {
    const monotonic = rng.chance(0.5);
    if (monotonic) {
      const strata = clampInt(radices.length + 1, 2, 16);
      const ascending = rng.chance(0.5);
      const bandWidth = Math.floor(4096 / strata);
      return (id) => {
        const d = findLevel(starts, id);
        const s = Math.min(d, strata - 1);
        const idx = ascending ? s : strata - 1 - s;
        const base = idx * bandWidth;
        const width = idx === strata - 1 ? 4096 - base : bandWidth;
        return (base + (hashId(plotKey, id, 212) % width)) & 4095;
      };
    }
    const base = rng.int(0, 4095);
    const stride = (rng.chance(0.5) ? 1 : -1) * rng.int(48, 384);
    const window = rng.int(8, 128);
    return (id) => {
      const d = findLevel(starts, id);
      const center = (base + d * stride) & 4095;
      const offset = (hashId(plotKey, id, 213) % (2 * window + 1)) - window;
      return (center + offset + 4096) & 4095;
    };
  }

  if (regime === 'dispersed') {
    const mult = (rng.int(128, 1900) * 2 + 1) & 4095;
    const offset = rng.int(0, 4095);
    return (id) => (((id % 4096) * mult + offset) & 4095);
  }

  // niche_drift
  const levelDrift = (rng.chance(0.5) ? 1 : -1) * rng.int(4, 48);
  const subSpan = rng.int(12, 96);
  const jitter = rng.int(2, 24);
  const sharedRootPool = world.shareAnchors && rng.chance(0.5);
  return (id) => {
    const { level, ids } = decodePath(starts, radices, id);
    const rootId = ids[0];
    const rootFreq = sharedRootPool
      ? world.acousticAnchors[rootId % world.acousticAnchors.length]
      : hashId(plotKey, rootId, 214) & 4095;
    const subShift =
      level >= 1 ? (hashId(plotKey, ids[1], 215) % (2 * subSpan + 1)) - subSpan : 0;
    const local = (hashId(plotKey, id, 216) % (2 * jitter + 1)) - jitter;
    return (rootFreq + level * levelDrift + subShift + local + 8192) & 4095;
  };
}

function buildLawFn(rng, regime, world, plotKey, starts, radices) {
  if (regime === 'independent') {
    return (id) => [
      hashId(plotKey, id, 301) % 17,
      hashId(plotKey, id, 302) % 17,
    ];
  }

  if (regime === 'inherited_mutation') {
    const pMut = clampInt(Math.round((world.mutationBias + (rng.float() - 0.5) * 0.25) * 100), 10, 75) / 100;
    const pSmall = 0.45 + rng.float() * 0.4;
    const stepMax = rng.int(1, 3);
    const useComposition = rng.chance(0.25);

    const stepLaw = (a, b, sid) => {
      const u = hashFloat(plotKey, sid, 303);
      if (u >= pMut) return [a, b];
      if (useComposition && hashFloat(plotKey, sid, 304) < 0.35) {
        const m = 1 + (hashId(plotKey, sid, 305) % 16);
        const shift = (hashId(plotKey, sid, 306) % (2 * stepMax + 1)) - stepMax;
        return [mod17(a * m), mod17(b * m + shift)];
      }
      const mode = hashId(plotKey, sid, 307) % 3; // 0: b only, 1: a only, 2: both
      const small = hashFloat(plotKey, sid, 308) < pSmall;
      let na = a;
      let nb = b;
      if (mode === 1 || mode === 2) {
        na = small
          ? mod17(a + ((hashId(plotKey, sid, 309) % (2 * stepMax)) + 1) * (hashId(plotKey, sid, 310) & 1 ? 1 : -1))
          : hashId(plotKey, sid, 309) % 17;
      }
      if (mode === 0 || mode === 2) {
        nb = small
          ? mod17(b + ((hashId(plotKey, sid, 311) % (2 * stepMax)) + 1) * (hashId(plotKey, sid, 312) & 1 ? 1 : -1))
          : hashId(plotKey, sid, 311) % 17;
      }
      return [na, nb];
    };

    return (id) => {
      const { level, ids } = decodePath(starts, radices, id);
      let a = hashId(plotKey, ids[0], 301) % 17;
      let b = hashId(plotKey, ids[0], 302) % 17;
      for (let d = 1; d <= level; d++) {
        [a, b] = stepLaw(a, b, ids[d]);
      }
      return [a, b];
    };
  }

  if (regime === 'sibling_shared') {
    const pClutch = 0.62 + rng.float() * 0.32;
    const inheritClutch = rng.chance(0.5);
    const pSmallRogue = 0.55;

    const parentClutch = (parentId) => {
      if (!inheritClutch) {
        return [
          hashId(plotKey, parentId, 313) % 17,
          hashId(plotKey, parentId, 314) % 17,
        ];
      }
      const { level, ids } = decodePath(starts, radices, parentId);
      let a = hashId(plotKey, ids[0], 313) % 17;
      let b = hashId(plotKey, ids[0], 314) % 17;
      for (let d = 1; d <= level; d++) {
        const sid = ids[d];
        if (hashFloat(plotKey, sid, 315) < 0.45) {
          a = mod17(a + (hashId(plotKey, sid, 316) % 5) - 2);
        }
        if (hashFloat(plotKey, sid, 317) < 0.55) {
          b = mod17(b + (hashId(plotKey, sid, 318) % 5) - 2);
        }
      }
      return [a, b];
    };

    return (id) => {
      const level = findLevel(starts, id);
      if (level === 0) {
        return [
          hashId(plotKey, id, 313) % 17,
          hashId(plotKey, id, 314) % 17,
        ];
      }
      const { parentId } = decodeParent(starts, radices, id, level);
      const [ca, cb] = parentClutch(parentId);
      if (hashFloat(plotKey, id, 319) < pClutch) return [ca, cb];
      if (hashFloat(plotKey, id, 320) < pSmallRogue) {
        const da = (hashId(plotKey, id, 321) % 5) - 2;
        const db = (hashId(plotKey, id, 322) % 5) - 2;
        return [mod17(ca + da), mod17(cb + db)];
      }
      return [
        hashId(plotKey, id, 321) % 17,
        hashId(plotKey, id, 322) % 17,
      ];
    };
  }

  if (regime === 'skewed') {
    const flavor = rng.int(0, 3);
    if (flavor === 0) {
      // low-slope / simple-transform skew
      const slopes = [0, 1, 2, 16];
      const pSimpleA = 0.68 + rng.float() * 0.22;
      const pSimpleB = 0.35 + rng.float() * 0.35;
      const shifts = [0, 1, 2, 16];
      return (id) => {
        const a =
          hashFloat(plotKey, id, 323) < pSimpleA
            ? slopes[hashId(plotKey, id, 324) % slopes.length]
            : hashId(plotKey, id, 324) % 17;
        const b =
          hashFloat(plotKey, id, 325) < pSimpleB
            ? shifts[hashId(plotKey, id, 326) % shifts.length]
            : hashId(plotKey, id, 326) % 17;
        return [a, b];
      };
    }
    if (flavor === 1) {
      // small favored palette
      const kA = rng.int(2, 6);
      const kB = rng.int(2, 6);
      const hotA = [];
      const hotB = [];
      for (let i = 0; i < kA; i++) {
        hotA.push(
          world.shareAnchors && i < world.lawAnchors.length
            ? world.lawAnchors[i][0]
            : rng.int(0, 16)
        );
      }
      for (let i = 0; i < kB; i++) {
        hotB.push(
          world.shareAnchors && i < world.lawAnchors.length
            ? world.lawAnchors[i][1]
            : rng.int(0, 16)
        );
      }
      const pHot = 0.72 + rng.float() * 0.2;
      const pow = 1.4 + rng.float() * 1.4;
      return (id) => {
        const a =
          hashFloat(plotKey, id, 327) < pHot
            ? hotA[Math.min(kA - 1, Math.floor(Math.pow(hashFloat(plotKey, id, 328), pow) * kA))]
            : hashId(plotKey, id, 328) % 17;
        const b =
          hashFloat(plotKey, id, 329) < pHot
            ? hotB[Math.min(kB - 1, Math.floor(Math.pow(hashFloat(plotKey, id, 330), pow) * kB))]
            : hashId(plotKey, id, 330) % 17;
        return [a, b];
      };
    }
    if (flavor === 2) {
      // modal neighborhood mod 17
      const [aStar, bStar] =
        world.shareAnchors && rng.chance(0.5)
          ? world.lawAnchors[0]
          : [rng.int(0, 16), rng.int(0, 16)];
      const spread = rng.int(1, 3);
      const pEsc = 0.1 + rng.float() * 0.15;
      return (id) => {
        if (hashFloat(plotKey, id, 331) < pEsc) {
          return [hashId(plotKey, id, 332) % 17, hashId(plotKey, id, 333) % 17];
        }
        const span = 2 * spread + 1;
        const da = Math.floor(((hashId(plotKey, id, 334) % span) + (hashId(plotKey, id, 335) % span)) / 2) - spread;
        const db = Math.floor(((hashId(plotKey, id, 336) % span) + (hashId(plotKey, id, 337) % span)) / 2) - spread;
        return [mod17(aStar + da), mod17(bStar + db)];
      };
    }
    // degenerate-enriched mix (constants a=0, pure scalings b=0, pure shifts a=1)
    const pDegen = 0.4 + rng.float() * 0.3;
    return (id) => {
      const u = hashFloat(plotKey, id, 338);
      if (u < pDegen * 0.4) return [0, hashId(plotKey, id, 339) % 17];
      if (u < pDegen * 0.75) return [hashId(plotKey, id, 339) % 17, 0];
      if (u < pDegen) return [1, hashId(plotKey, id, 339) % 17];
      return [hashId(plotKey, id, 339) % 17, hashId(plotKey, id, 340) % 17];
    };
  }

  if (regime === 'canalized_heredity') {
    const conserveA = rng.chance(0.5);
    const pRare = 0.05 + rng.float() * 0.12;
    const pLabile = 0.45 + rng.float() * 0.4;
    return (id) => {
      const { level, ids } = decodePath(starts, radices, id);
      let a = hashId(plotKey, ids[0], 341) % 17;
      let b = hashId(plotKey, ids[0], 342) % 17;
      for (let d = 1; d <= level; d++) {
        const sid = ids[d];
        const pA = conserveA ? pRare : pLabile;
        const pB = conserveA ? pLabile : pRare;
        if (hashFloat(plotKey, sid, 343) < pA) {
          a = hashId(plotKey, sid, 344) % 17;
        }
        if (hashFloat(plotKey, sid, 345) < pB) {
          b = hashId(plotKey, sid, 346) % 17;
        }
      }
      return [a, b];
    };
  }

  // depth_layered
  const aStep = rng.int(0, 16);
  const bStep = rng.int(1, 16);
  const pNoise = 0.15 + rng.float() * 0.3;
  const shallowSimple = rng.chance(0.5);
  return (id) => {
    const { level, ids } = decodePath(starts, radices, id);
    if (shallowSimple && level <= 1) {
      const a = hashId(plotKey, id, 347) % 3; // 0, 1, 2 near surface
      const b = hashId(plotKey, id, 348) % 17;
      return [a, b];
    }
    const baseA = hashId(plotKey, ids[0], 349) % 17;
    const baseB = hashId(plotKey, ids[0], 350) % 17;
    let a = mod17(baseA + level * aStep);
    let b = mod17(baseB + level * bStep);
    if (hashFloat(plotKey, id, 351) < pNoise) a = hashId(plotKey, id, 352) % 17;
    if (hashFloat(plotKey, id, 353) < pNoise) b = hashId(plotKey, id, 354) % 17;
    return [a, b];
  };
}

export function createForest(seed, plot) {
  const world = buildWorldSpec(seed);
  const plotInt = plot | 0;
  const plotKey = mix32(world.worldKey ^ Math.imul((plotInt + 1) >>> 0, 0x9e3779b1));
  const rng = makeRng(plotKey);

  const { shape, freq, law, grad } = pickPlotRegimes(world, plotInt, rng);
  const { roots, starts, radices, fanout, child } = buildShape(
    rng,
    shape,
    world,
    grad,
    plotKey
  );
  const frequency = buildFreqFn(rng, freq, world, plotKey, starts, radices);
  const lawFn = buildLawFn(rng, law, world, plotKey, starts, radices);

  function root(i) {
    return i;
  }

  return {
    roots,
    root,
    fanout,
    child,
    frequency,
    law: lawFn,
  };
}
