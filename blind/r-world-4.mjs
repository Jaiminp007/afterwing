// Draw 4: "clade-season" tube forests.
// Each plot is a supercritical branching forest of tubes: many single-child
// corridors, frequent forks, occasional wide fans (up to 16), and dead-end
// leaves. Sites are addressed by level plus a prefix-free path bit-string, so
// forests run dozens of levels deep before an address ceiling turns tips into
// leaves. Frequencies are partly inherited by clade (sites sharing an ancestral
// path prefix often share a call), the rest scattered uniformly.
// Drift is seasonal and clade-correlated: each top-level clade has its own
// irregular era clock (hashed breakpoints across the 80 epochs). At each era
// boundary every site in the clade may retune, with deeper sites more volatile;
// slope and offset retune independently, so a change can hit either or both.
// Some clades are calm (rare boundaries), others restless.

const LEVEL_UNIT = 2 ** 46; // id = level * 2^46 + pathString (sentinel-led)
const PATH_LIMIT = 2 ** 46;
const MAX_LEVEL = 120;
const ROOT_BITS = 6;
const EPOCHS = 80;

function mix(h, v) {
  h = Math.imul(h ^ (v >>> 0), 0x9e3779b1);
  h ^= h >>> 15;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

function hashOf(...vals) {
  let h = 0x1b873593;
  for (const v of vals) {
    const lo = v % 4294967296;
    const hi = Math.floor(v / 4294967296);
    h = mix(mix(h, lo), hi);
  }
  return h;
}

const unit = (h) => h / 4294967296;

function bitLength(s) {
  let n = 0;
  while (s >= 1) {
    s = Math.floor(s / 2);
    n++;
  }
  return n;
}

function decode(id) {
  const level = Math.floor(id / LEVEL_UNIT);
  const path = id - level * LEVEL_UNIT;
  return { level, path };
}

function codeBits(f) {
  let w = 0;
  while (2 ** w < f) w++;
  return w;
}

export function createForest(seed, plot) {
  const S = seed | 0;
  const P = plot | 0;
  const H = (...v) => hashOf(S, P, ...v);

  const roots = 24 + (H(1) % 41); // 24..64

  // Clade = sentinel + root index + up to 6 further path bits.
  function cladeOf(path, nBits) {
    const extra = Math.min(6, nBits - 1 - ROOT_BITS);
    return Math.floor(path / 2 ** (nBits - 1 - ROOT_BITS - extra));
  }

  function rawFanout(id, level) {
    const u = unit(H(2, id));
    if (level === 0) return 2 + (H(3, id) % 5); // 2..6
    const shrink = level > 30 ? 0.06 : 0; // slightly more dead ends deep down
    if (u < 0.18 + shrink) return 0;
    if (u < 0.48) return 1;
    if (u < 0.78) return 2;
    if (u < 0.9) return 3;
    if (u < 0.96) return 4;
    return 5 + (H(4, id) % 12); // 5..16
  }

  function fanout(id) {
    const { level, path } = decode(id);
    const f = rawFanout(id, level);
    if (f === 0 || level + 1 > MAX_LEVEL) return 0;
    if (path * 2 ** codeBits(f) >= PATH_LIMIT) return 0; // address ceiling
    return f;
  }

  function child(id, j) {
    const { level, path } = decode(id);
    const f = fanout(id);
    if (!(j >= 0 && j < f)) throw new RangeError(`child ${j} of ${id}`);
    const childPath = path * 2 ** codeBits(f) + j;
    return (level + 1) * LEVEL_UNIT + childPath;
  }

  function root(i) {
    if (!(i >= 0 && i < roots)) throw new RangeError(`root ${i}`);
    return 2 ** ROOT_BITS + i; // level 0, sentinel bit then 6-bit index
  }

  function frequency(id) {
    const { path } = decode(id);
    const nBits = bitLength(path);
    const clade = cladeOf(path, nBits);
    if (unit(H(5, id)) < 0.3) return H(6, clade) % 4096; // shares clade call
    return H(7, id) % 4096;
  }

  // Era clock of a clade: boundary at epoch e (1..79) with clade-specific rate.
  function eraBoundaries(clade) {
    const rate = 0.02 + 0.35 * unit(H(8, clade)) ** 2;
    const out = [];
    for (let e = 1; e < EPOCHS; e++) if (unit(H(9, clade, e)) < rate) out.push(e);
    return out;
  }

  function lastChange(id, coef, boundaries, epoch, p) {
    let last = 0;
    for (const e of boundaries) {
      if (e > epoch) break;
      if (unit(H(10, id, coef, e)) < p) last = e;
    }
    return last;
  }

  function law(id, epoch) {
    const { level, path } = decode(id);
    const nBits = bitLength(path);
    const clade = cladeOf(path, nBits);
    const boundaries = eraBoundaries(clade);
    const vol = Math.min(0.9, 0.15 + 0.02 * level); // deeper = more volatile
    const ea = lastChange(id, 0, boundaries, epoch, vol * 0.6);
    const eb = lastChange(id, 1, boundaries, epoch, vol);
    const a = 1 + (H(11, id, ea) % 16);
    const b = H(12, id, eb) % 17;
    return [a, b];
  }

  return {
    roots,
    root,
    fanout: (id, _level) => fanout(id),
    child,
    frequency,
    law,
  };
}
