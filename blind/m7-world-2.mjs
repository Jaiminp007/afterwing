// Milestone 7 blind world family 2: "five habitats".
//
// Each (seed, plot) independently draws a habitat for its forest shape, a
// frequency scheme and a law scheme. A seed-level "climate" tilts the odds of
// each habitat and scheme, so different seeds favour different mixes.
//
// Shape (habitat):
//   meadow  - many roots (24-64), shallow (depth cap 1-4), bushy fan-out up to 16.
//   thicket - 4-24 roots, ragged fan-out (0..B, B 4-10), leaf odds rise with depth, cap 5-12.
//   taproot - 1-4 roots, mostly single-child chains with rare forks, very deep (cap 60-400).
//   fern    - 2-10 roots, fan-out shrinks with depth (fractal taper), cap 6-20.
//   sparse  - 8-48 roots, 70-92% of sites are leaves, the rest fan out 1..B (B up to 16), cap 8-30.
//
// Frequencies (0-4095):
//   uniform  - independent uniform per site.
//   clusters - 2-12 centres with jitter of 0-64.
//   lineage  - roots uniform; a child keeps its parent's frequency with prob 0.3-0.9,
//              otherwise drifts a little or (rarely) jumps anywhere.
//   depth    - each depth level has its own band (centre + jitter).
//   channels - the whole plot uses only 1-6 frequencies.
//
// Laws [a, b] (answer (a*x + b) mod 17):
//   independent - uniform a, b.
//   inherited   - roots uniform; a child copies its parent's law and mutates a or b
//                 with prob 0.1-0.6 (a +-1 step or b reroll).
//   siblings    - each parent has a pool of 1-3 laws that its children draw from.
//   skewed      - a from a plot-specific weighted few, b biased toward small values.
//   repertoire  - the whole plot uses only 1-8 distinct laws.
//
// Ids: roots are 0..R-1; child j of site id is R + id*B + j (B = plot max fan-out),
// which is injective, so every site has exactly one parent. Fan-out is cut so
// child ids never exceed Number.MAX_SAFE_INTEGER. Everything is computed lazily
// from ids with a counter-based hash of (seed, plot, id, tag); no state is kept
// apart from the per-plot parameters fixed in createForest.

const TWO32 = 4294967296;

function mix(h) {
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b);
  h ^= h >>> 16;
  return h >>> 0;
}

function hash(seed, plot, id, tag) {
  const lo = id >>> 0;
  const hi = Math.floor(id / TWO32) >>> 0;
  let h = mix((seed >>> 0) ^ 0x9e3779b9);
  h = mix(h ^ Math.imul(plot + 1, 0x85ebca6b));
  h = mix(h ^ lo);
  h = mix(h ^ Math.imul(hi + 0x632be5ab, 0xc2b2ae35));
  h = mix(h ^ Math.imul(tag + 1, 0x27d4eb2f));
  return h;
}

function pickWeighted(u, weights) {
  let total = 0;
  for (const w of weights) total += w;
  let x = u * total;
  for (let i = 0; i < weights.length; i++) {
    x -= weights[i];
    if (x < 0) return i;
  }
  return weights.length - 1;
}

const HABITATS = ['meadow', 'thicket', 'taproot', 'fern', 'sparse'];
const FREQS = ['uniform', 'clusters', 'lineage', 'depth', 'channels'];
const LAWS = ['independent', 'inherited', 'siblings', 'skewed', 'repertoire'];

function plotParams(seed, plot) {
  const P = 0xffffffff; // plot-level tag space; distinct from site ids via tag
  let t = 1000;
  const U = () => hash(seed, plot, P, t++) / TWO32;
  const C = (tag) => hash(seed, 99, P, tag) / TWO32; // seed-level climate
  const I = (lo, hi) => lo + Math.floor(U() * (hi - lo + 1));

  const climate = (k, n) => {
    const w = [];
    for (let i = 0; i < n; i++) w.push(0.25 + 2 * C(k * 16 + i) ** 2);
    return w;
  };
  const habitat = HABITATS[pickWeighted(U(), climate(1, HABITATS.length))];
  const freqMode = FREQS[pickWeighted(U(), climate(2, FREQS.length))];
  const lawMode = LAWS[pickWeighted(U(), climate(3, LAWS.length))];

  const p = { habitat, freqMode, lawMode };

  switch (habitat) {
    case 'meadow':
      p.R = I(24, 64); p.B = I(6, 16); p.cap = I(1, 4); p.leaf = 0.05 + 0.25 * U(); p.minF = I(1, 4);
      break;
    case 'thicket':
      p.R = I(4, 24); p.B = I(4, 10); p.cap = I(5, 12); p.leaf = 0.1 + 0.2 * U(); p.leafRise = 0.03 + 0.07 * U();
      break;
    case 'taproot':
      p.R = I(1, 4); p.B = I(1, 3); p.cap = I(60, 400); p.leaf = 0.002 + 0.02 * U(); p.fork = 0.01 + 0.08 * U();
      break;
    case 'fern':
      p.R = I(2, 10); p.B = I(5, 16); p.cap = I(6, 20); p.decay = 0.4 + 1.6 * U(); p.jit = I(0, 3);
      break;
    case 'sparse':
      p.R = I(8, 48); p.B = I(3, 16); p.cap = I(8, 30); p.leaf = 0.7 + 0.22 * U();
      break;
  }

  switch (freqMode) {
    case 'clusters': {
      const n = I(2, 12);
      p.centres = Array.from({ length: n }, () => I(0, 4095));
      p.width = I(0, 64);
      break;
    }
    case 'lineage':
      p.keep = 0.3 + 0.6 * U(); p.drift = I(1, 48); p.jump = 0.01 + 0.1 * U();
      break;
    case 'depth':
      p.width = I(0, 200);
      break;
    case 'channels': {
      const n = I(1, 6);
      p.channels = Array.from({ length: n }, () => I(0, 4095));
      break;
    }
  }

  switch (lawMode) {
    case 'inherited':
      p.mutate = 0.1 + 0.5 * U();
      break;
    case 'siblings':
      p.poolMax = I(1, 3);
      break;
    case 'skewed': {
      const k = I(1, 4);
      p.aVals = Array.from({ length: k }, () => I(0, 16));
      p.aW = Array.from({ length: k }, () => 0.2 + U());
      p.bPow = 1.5 + 3 * U();
      p.aNoise = 0.05 + 0.2 * U();
      break;
    }
    case 'repertoire': {
      const n = I(1, 8);
      p.laws = Array.from({ length: n }, () => [I(0, 16), I(0, 16)]);
      break;
    }
  }
  return p;
}

export function createForest(seed, plot) {
  const p = plotParams(seed, plot);
  const { R, B } = p;
  const H = (id, tag) => hash(seed, plot, id, tag);
  const U = (id, tag) => H(id, tag) / TWO32;

  // Ancestors from root to id (inclusive). Level = length - 1.
  const lineage = (id) => {
    const path = [id];
    while (id >= R) {
      id = Math.floor((id - R) / B);
      path.push(id);
    }
    return path.reverse();
  };
  const levelOf = (id) => lineage(id).length - 1;

  const rawFanout = (id, level) => {
    if (level >= p.cap) return 0;
    const u = U(id, 1);
    const v = U(id, 2);
    switch (p.habitat) {
      case 'meadow':
        if (u < p.leaf && level > 0) return 0;
        return p.minF + Math.floor(v * (B - p.minF + 1));
      case 'thicket':
        if (u < p.leaf + p.leafRise * level) return 0;
        return 1 + Math.floor(v * v * B);
      case 'taproot':
        if (u < p.leaf) return 0;
        return v < p.fork ? 1 + Math.ceil(U(id, 3) * (B - 1)) : 1;
      case 'fern': {
        const base = B - Math.floor(level * p.decay);
        const f = base + Math.floor(v * (2 * p.jit + 1)) - p.jit;
        return Math.max(0, f);
      }
      case 'sparse':
        if (u < p.leaf) return 0;
        return 1 + Math.floor(v * B);
    }
    return 0;
  };

  const fanout = (id, level) => {
    let f = Math.min(B, Math.max(0, rawFanout(id, level ?? levelOf(id))));
    while (f > 0 && R + id * B + (f - 1) > Number.MAX_SAFE_INTEGER) f--;
    return f;
  };

  const child = (id, j) => R + id * B + j;

  const ownFreq = (id, level) => {
    const u = U(id, 10);
    switch (p.freqMode) {
      case 'uniform':
        return H(id, 11) & 4095;
      case 'clusters': {
        const c = p.centres[Math.floor(u * p.centres.length)];
        const j = Math.floor(U(id, 11) * (2 * p.width + 1)) - p.width;
        return (((c + j) % 4096) + 4096) % 4096;
      }
      case 'depth': {
        const c = hash(seed, plot, 0xfffffffe, 2000 + level) & 4095;
        const j = Math.floor(u * (2 * p.width + 1)) - p.width;
        return (((c + j) % 4096) + 4096) % 4096;
      }
      case 'channels':
        return p.channels[Math.floor(u * p.channels.length)];
    }
    return H(id, 11) & 4095;
  };

  const frequency = (id) => {
    if (p.freqMode !== 'lineage') return ownFreq(id, levelOf(id));
    const path = lineage(id);
    let f = H(path[0], 11) & 4095;
    for (let k = 1; k < path.length; k++) {
      const s = path[k];
      const u = U(s, 12);
      if (u < p.keep) continue;
      if (u < p.keep + p.jump * (1 - p.keep)) f = H(s, 13) & 4095;
      else {
        const d = 1 + Math.floor(U(s, 14) * p.drift);
        f = (f + (U(s, 15) < 0.5 ? -d : d) + 4096) % 4096;
      }
    }
    return f;
  };

  const uniformLaw = (id, tag) => [H(id, tag) % 17, H(id, tag + 1) % 17];

  const law = (id) => {
    switch (p.lawMode) {
      case 'independent':
        return uniformLaw(id, 20);
      case 'inherited': {
        const path = lineage(id);
        let [a, b] = uniformLaw(path[0], 20);
        for (let k = 1; k < path.length; k++) {
          const s = path[k];
          if (U(s, 22) >= p.mutate) continue;
          if (U(s, 23) < 0.5) a = (a + (U(s, 24) < 0.5 ? 16 : 1)) % 17;
          else b = H(s, 25) % 17;
        }
        return [a, b];
      }
      case 'siblings': {
        // Parent key: real parent id, or a virtual parent shared by all roots.
        const parent = id >= R ? Math.floor((id - R) / B) : 0xfffffffd;
        const n = 1 + (H(parent, 30) % p.poolMax);
        const pick = H(id, 31) % n;
        return uniformLaw(parent, 40 + 2 * pick);
      }
      case 'skewed': {
        const a = U(id, 50) < p.aNoise
          ? H(id, 51) % 17
          : p.aVals[pickWeighted(U(id, 52), p.aW)];
        const b = Math.min(16, Math.floor(17 * U(id, 53) ** p.bPow));
        return [a, b];
      }
      case 'repertoire': {
        const l = p.laws[H(id, 60) % p.laws.length];
        return [l[0], l[1]];
      }
    }
    return uniformLaw(id, 20);
  };

  return {
    roots: R,
    root: (i) => i,
    fanout,
    child,
    frequency,
    law,
  };
}

// Descriptive helper for checks; not part of the forest contract.
export function describePlot(seed, plot) {
  const p = plotParams(seed, plot);
  return { habitat: p.habitat, freqMode: p.freqMode, lawMode: p.lawMode, R: p.R, B: p.B, cap: p.cap };
}
