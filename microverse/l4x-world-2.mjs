// L4-X world family 2: "shifting linear diets".
//
// Food value is a weighted sum of odor-bit features plus a small bias:
//     value(x) = b(t) + sum_k w_k(t) * f_k(x)
// The features f_k are the 16 single bits x_i, plus (in about half of the
// worlds) 1-6 pairwise products x_i*x_j. All features are +-1 and mutually
// orthogonal over uniform random codes, so the SD of value over random codes
// equals |w|. |w| is held at a per-world scale s in [1.2, 2.6], sometimes
// modulated slowly by up to +-25%. The bias b drifts within +-0.3 s. A guard
// on 512 fixed probe codes shrinks b, or in rare few-feature cases re-centres
// it, so that 35-65% of codes stay nutritious at all times. Every regime
// vector has at least 3 active features.
//
// Each seed draws one world type. Its parameters set which features matter,
// how fast the weights change, and how abruptly:
//   drift      Ornstein-Uhlenbeck random walk on every weight. The timescale is
//              400-8000 ticks, and per-feature volatilities mean some bits
//              stay important on average.
//   switch     Abrupt regime changes at exponential intervals (mean 250-5000
//              ticks). Each new regime keeps a correlation rho in [0, 0.8]
//              with the old one.
//   seasonal   2-4 recurring regimes visited in a fixed cycle. Each regime
//              lasts 500-6000 ticks, and the change is abrupt or blended
//              linearly over up to half a season. Structure persists: past
//              regimes come back.
//   rotate     The weight vector rotates continuously in a random 2-plane
//              (period 1500-20000 ticks), or swings back and forth between
//              two directions like a pendulum.
//   sparseflip A few (3-6) active features with unequal magnitudes. At random
//              events, one active feature flips sign, or is swapped for a
//              currently inactive one.
//   coremix    A fixed core direction (30-80% of the weight) plus a changing
//              part that drifts or switches.
// Weights are recomputed every dt ticks (dt in {5,10,15,30}) or at events.
// step() returns true only when w or b actually changed.
// All randomness comes from an sfc32 generator seeded from `seed`.

function makeRng(seed) {
  let a = 0x9e3779b9 ^ (seed | 0), b = 0x243f6a88 ^ Math.imul(seed | 0, 0x85ebca6b);
  let c = 0xb7e15162, d = 0x7f4a7c15 ^ (seed >>> 0);
  const next = () => {
    a |= 0; b |= 0; c |= 0; d |= 0;
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    return (t >>> 0) / 4294967296;
  };
  for (let i = 0; i < 20; i++) next();
  return next;
}

export function createRule(seed, D = 16) {
  const R = makeRng(seed);
  const uni = (lo, hi) => lo + (hi - lo) * R();
  const logU = (lo, hi) => Math.exp(uni(Math.log(lo), Math.log(hi)));
  const randint = (n) => Math.floor(R() * n);
  const gauss = () => {
    const u = 1 - R(), v = R();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const expo = (mean) => -mean * Math.log(1 - R());

  // ---- features ----
  const nPairs = R() < 0.5 ? 0 : 1 + randint(6);
  const pa = [], pb = [];
  while (pa.length < nPairs) {
    const i = randint(D), j = randint(D);
    if (i === j) continue;
    const lo = Math.min(i, j), hi = Math.max(i, j);
    let dup = false;
    for (let k = 0; k < pa.length; k++) if (pa[k] === lo && pb[k] === hi) dup = true;
    if (!dup) { pa.push(lo); pb.push(hi); }
  }
  const F = D + nPairs;
  const pairRel = uni(0.3, 1.2); // relative prominence of pair features

  // ---- global amplitude and bias ----
  const scale = uni(1.2, 2.6);
  const ampA = R() < 0.4 ? uni(0, 0.25) : 0;
  const ampP = logU(1500, 15000), ampPh = uni(0, 2 * Math.PI);
  const b0frac = uni(-0.2, 0.2);
  const bAfrac = R() < 0.5 ? uni(0, 0.3 - Math.abs(b0frac)) : 0;
  const bP = logU(1000, 12000), bPh = uni(0, 2 * Math.PI);
  const dt = [5, 10, 15, 30][randint(4)];

  // ---- helpers ----
  const norm = (v) => { let s = 0; for (let k = 0; k < F; k++) s += v[k] * v[k]; return Math.sqrt(s); };
  const normalize = (v) => { const n = norm(v) || 1; for (let k = 0; k < F; k++) v[k] /= n; return v; };
  const density = uni(0.25, 1);
  const heavy = uni(0, 1);
  const prof = new Float64Array(F); // persistent per-feature prominence
  for (let k = 0; k < F; k++) prof[k] = Math.exp(heavy * gauss()) * (k >= D ? pairRel : 1);
  const drawVec = () => {
    const v = new Float64Array(F);
    let nAct = 0;
    for (let k = 0; k < F; k++) {
      if (R() < density) { v[k] = gauss() * prof[k]; nAct++; }
    }
    while (nAct < 3) { // at least 3 features, so values are not too discrete
      const k = randint(F);
      if (v[k] === 0) { v[k] = gauss() * prof[k]; nAct++; }
    }
    return normalize(v);
  };

  const TYPES = ['drift', 'switch', 'seasonal', 'rotate', 'sparseflip', 'coremix'];
  const type = TYPES[randint(TYPES.length)];

  // makeProcess returns { u: Float64Array (direction), tick(t) -> bool changed }
  function makeDrift(tau) {
    const u = new Float64Array(F);
    for (let k = 0; k < F; k++) u[k] = gauss() * prof[k];
    const e = Math.exp(-dt / tau), s = Math.sqrt(1 - e * e);
    return {
      u,
      tick(t) {
        if (t % dt) return false;
        for (let k = 0; k < F; k++) u[k] = e * u[k] + s * gauss() * prof[k];
        return true;
      },
    };
  }
  function makeSwitch(meanInt, rho) {
    const u = drawVec();
    let next = expo(meanInt);
    return {
      u,
      tick(t) {
        if (t < next) return false;
        next = t + Math.max(30, expo(meanInt));
        const z = drawVec(), c = Math.sqrt(1 - rho * rho);
        for (let k = 0; k < F; k++) u[k] = rho * u[k] + c * z[k];
        normalize(u);
        return true;
      },
    };
  }

  let proc;
  if (type === 'drift') {
    proc = makeDrift(logU(400, 8000));
  } else if (type === 'switch') {
    proc = makeSwitch(logU(250, 5000), uni(0, 0.8));
  } else if (type === 'seasonal') {
    const nReg = 2 + randint(3);
    const regs = [];
    for (let r = 0; r < nReg; r++) regs.push(drawVec());
    const dur = [];
    const baseDur = logU(500, 6000);
    for (let r = 0; r < nReg; r++) dur.push(Math.round(baseDur * uni(0.6, 1.4)));
    const cycle = dur.reduce((a, b) => a + b, 0);
    const blend = R() < 0.5 ? 0 : uni(0.05, 0.5);
    const phase = randint(cycle);
    const u = new Float64Array(F);
    let lastKey = '';
    proc = {
      u,
      tick(t) {
        let m = (t + phase) % cycle, r = 0;
        while (m >= dur[r]) { m -= dur[r]; r++; }
        const bw = blend * dur[r];
        const start = dur[r] - bw;
        let f = 0;
        if (bw > 0 && m >= start) {
          if (t % dt) return false;
          f = (m - start) / bw;
        }
        const key = r + ':' + f;
        if (key === lastKey) return false;
        lastKey = key;
        const A = regs[r], B = regs[(r + 1) % nReg];
        for (let k = 0; k < F; k++) u[k] = (1 - f) * A[k] + f * B[k];
        return true;
      },
    };
  } else if (type === 'rotate') {
    const a = drawVec(), b = drawVec();
    let dot = 0; for (let k = 0; k < F; k++) dot += a[k] * b[k];
    for (let k = 0; k < F; k++) b[k] -= dot * a[k];
    normalize(b);
    const P = logU(1500, 20000);
    const pendulum = R() < 0.4;
    const amp = uni(Math.PI / 4, Math.PI / 2);
    const th0 = uni(0, 2 * Math.PI), dir = R() < 0.5 ? 1 : -1;
    const u = new Float64Array(F);
    proc = {
      u,
      tick(t) {
        if (t % dt) return false;
        const th = pendulum
          ? amp * Math.sin(2 * Math.PI * t / P + th0)
          : th0 + dir * 2 * Math.PI * t / P;
        const c = Math.cos(th), s = Math.sin(th);
        for (let k = 0; k < F; k++) u[k] = c * a[k] + s * b[k];
        return true;
      },
    };
  } else if (type === 'sparseflip') {
    const kAct = 3 + randint(4);
    const meanInt = logU(200, 3000);
    const pFlip = uni(0.3, 0.8);
    const u = new Float64Array(F);
    const active = [];
    while (active.length < kAct) {
      const k = randint(F);
      if (!active.includes(k)) active.push(k);
    }
    const mag = () => uni(0.5, 1.5);
    for (const k of active) u[k] = (R() < 0.5 ? -1 : 1) * mag();
    let next = expo(meanInt);
    proc = {
      u,
      tick(t) {
        if (t < next) return false;
        next = t + Math.max(30, expo(meanInt));
        const slot = randint(kAct), k = active[slot];
        if (R() < pFlip) {
          u[k] = -u[k];
        } else {
          let n;
          do { n = randint(F); } while (active.includes(n));
          u[n] = (R() < 0.5 ? -1 : 1) * mag();
          u[k] = 0;
          active[slot] = n;
        }
        return true;
      },
    };
  } else { // coremix
    const core = drawVec();
    const alpha = uni(0.3, 0.8);
    const sub = R() < 0.5 ? makeDrift(logU(400, 6000)) : makeSwitch(logU(250, 4000), uni(0, 0.6));
    const u = new Float64Array(F);
    const fill = () => {
      const n = norm(sub.u) || 1;
      for (let k = 0; k < F; k++) u[k] = alpha * core[k] + (1 - alpha) * sub.u[k] / n;
    };
    fill();
    proc = { u, tick(t) { if (!sub.tick(t)) return false; fill(); return true; } };
  }

  // ---- realized weights ----
  const w = new Float64Array(F);
  let bias = 0;
  // Fixed probe codes (feature values) for the sign-balance guard.
  const NPROBE = 512;
  const probe = new Int8Array(NPROBE * F);
  for (let p = 0; p < NPROBE; p++) {
    const o = p * F;
    for (let i = 0; i < D; i++) probe[o + i] = R() < 0.5 ? -1 : 1;
    for (let q = 0; q < nPairs; q++) probe[o + D + q] = probe[o + pa[q]] * probe[o + pb[q]];
  }
  const fracPos = (bb) => {
    let pos = 0;
    for (let p = 0; p < NPROBE; p++) {
      let v = bb;
      const o = p * F;
      for (let k = 0; k < F; k++) v += w[k] * probe[o + k];
      if (v > 0) pos++;
    }
    return pos / NPROBE;
  };
  const realize = (t) => {
    const amp = scale * (1 + ampA * Math.sin(2 * Math.PI * t / ampP + ampPh));
    const n = norm(proc.u) || 1;
    let changed = false;
    for (let k = 0; k < F; k++) {
      const nv = amp * proc.u[k] / n;
      if (nv !== w[k]) { w[k] = nv; changed = true; }
    }
    let nb = scale * (b0frac + bAfrac * Math.sin(2 * Math.PI * t / bP + bPh));
    // Guard: shrink the bias until 35-65% of probe codes are nutritious.
    // If that fails (few features, e.g. an AND-like bit pair), set the bias to
    // the gap between probe values that comes closest to a 50% split.
    let f = fracPos(nb);
    for (let it = 0; it < 12 && (f < 0.35 || f > 0.65); it++) { nb /= 2; f = fracPos(nb); }
    if (f < 0.35 || f > 0.65 || nb === 0) {
      const s = new Float64Array(NPROBE);
      for (let p = 0; p < NPROBE; p++) {
        let v = 0;
        const o = p * F;
        for (let k = 0; k < F; k++) v += w[k] * probe[o + k];
        s[p] = v;
      }
      s.sort();
      let best = Infinity;
      for (let p = 1; p < NPROBE; p++) {
        if (s[p] - s[p - 1] < 1e-9) continue;
        const d = Math.abs(NPROBE - p - NPROBE / 2); // codes above the cut
        if (d < best) { best = d; nb = -(s[p] + s[p - 1]) / 2; }
      }
      if (nb === 0) nb = 1e-9;
    }
    if (nb !== bias) { bias = nb; changed = true; }
    return changed;
  };
  proc.tick(0);
  realize(0);

  const smoothGlobal = ampA > 0 || bAfrac > 0;

  return {
    step(tick) {
      const pc = proc.tick(tick);
      const gc = smoothGlobal && tick % dt === 0;
      if (!pc && !gc) return false;
      return realize(tick);
    },
    value(bits) {
      let v = bias;
      for (let i = 0; i < D; i++) v += w[i] * bits[i];
      for (let p = 0; p < nPairs; p++) v += w[D + p] * bits[pa[p]] * bits[pb[p]];
      return v;
    },
  };
}
