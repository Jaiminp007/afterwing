// l3x-world-2: a family of worlds with time-varying pairwise odor-bit interactions.
//
// Food value for a 12-bit odor code b (entries -1/+1) is
//
//     value(b) = bias + sum_k w_k * b[i_k] * b[j_k]
//
// so every term rewards (w > 0) or punishes (w < 0) agreement between bits i_k and j_k.
// There are no single-bit terms, so a code and its full complement always taste the same.
// The terms come from one or more components. Each component has its own dynamics, and
// the world type and all of its parameters are drawn from the seed:
//
//   seasonal    2-4 regimes, each a set of 2-6 pairs, recur in a cycle (sometimes in
//               Markov order) with a season length of 400-4000 ticks (+-jitter). Changes are
//               abrupt or crossfade over up to 300 ticks. Later regimes may reuse earlier
//               pairs, sometimes with the opposite sign. The rule is unstable but recurs.
//   drift       3-8 fixed pairs whose weights follow Ornstein-Uhlenbeck processes
//               (timescale 300-6000 ticks, updated every 4-25 ticks). Some weights revert to
//               a persistent nonzero mean, while zero-mean weights change sign slowly.
//               Occasional turnover (mean interval 800-10000 ticks, or never) crossfades the
//               weakest pair to a new one.
//   punctuated  2-6 volatile pairs, fully or partly redrawn at Poisson events (mean interval
//               300-5000 ticks). Calm (x1/3 rate) and turbulent (x3 rate) epochs alternate,
//               so the pace of change itself varies within the world.
//   flipping    3-7 fixed pairs. Each pair flips its preference between agree and disagree
//               at its own rate (mean interval 150-5000 ticks). About a quarter of the pairs
//               never flip. Flips are abrupt or fast crossfades.
//   rotating    3-6 pairs. Every T ticks the oldest pair retires and a new one fades in. The
//               new pair often shares a bit with the retiring one, a local mutation. T itself
//               performs a log random walk within 100-5000 ticks.
//   mixed       a slow, persistent core (drift with a nonzero mean and a long timescale) plus
//               one volatile component from the list above. Their relative strength is
//               random, so a regularity persists to a degree that varies across worlds.
//
// Sign balance: each world has a target nutritious fraction p in [0.42, 0.58]. Whenever the
// terms change, the exact nutritious fraction over all 4096 codes is recomputed. If it
// leaves [0.35, 0.65], the bias is re-cut at the gap in the value distribution nearest to p.
// Otherwise the bias is left alone. The bias always sits strictly between achievable values,
// so no code has a value of exactly 0.
//
// step(tick) returns true whenever any weight, pair or the bias changed. value(bits) is pure.
// All randomness comes from a mulberry32 stream seeded from `seed`.

function makeRng(seed) {
  let s = Math.imul((seed | 0) ^ 0x5eed1234, 0x9e3779b1) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function tools(rng, B) {
  const int = (n) => Math.floor(rng() * n);
  const logU = (a, b) => a * Math.exp(rng() * Math.log(b / a));
  const normal = () => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());
  const expo = (mean) => (Number.isFinite(mean) ? -mean * Math.log(1 - rng()) : Infinity);
  const signed = (scale = 1) => (rng() < 0.5 ? -1 : 1) * (0.4 + 1.2 * rng()) * scale;
  const pickPair = (pool, near) => {
    for (let tries = 0; ; tries++) {
      let i, j;
      if (near) {
        i = rng() < 0.5 ? near.i : near.j;
        j = int(B);
      } else {
        i = int(B);
        j = int(B);
      }
      if (i === j) continue;
      if (i > j) [i, j] = [j, i];
      if (tries < 60 && pool.terms.some((t) => t.i === i && t.j === j)) continue;
      return [i, j];
    }
  };
  return { int, logU, normal, expo, signed, pickPair };
}

function makePool() {
  const terms = [];
  let fades = [];
  const drop = (t) => {
    const k = terms.indexOf(t);
    if (k >= 0) terms.splice(k, 1);
  };
  return {
    terms,
    add(i, j, w, tick, len) {
      const t = { i, j, w: len > 0 ? 0 : w, fading: false };
      terms.push(t);
      if (len > 0) this.fade(t, w, tick, len);
      return t;
    },
    fade(t, to, tick, len, remove = false) {
      fades = fades.filter((f) => f.t !== t);
      if (len <= 0) {
        if (remove) drop(t);
        else t.w = to;
        t.fading = false;
        return;
      }
      t.fading = true;
      fades.push({ t, from: t.w, to, start: tick, len, remove });
    },
    advance(tick) {
      if (!fades.length) return false;
      fades = fades.filter((f) => {
        const u = Math.min(1, (tick - f.start) / f.len);
        f.t.w = f.from + (f.to - f.from) * u;
        if (u < 1) return true;
        f.t.fading = false;
        if (f.remove) drop(f.t);
        return false;
      });
      return true;
    },
  };
}

function driftComp(T, { K, tau, sd, meanFrac, dt, turnover, fadeLen, scale }) {
  const pool = makePool();
  const mus = new Map();
  const addTerm = (tick, len) => {
    const [i, j] = T.pickPair(pool);
    const mu = T.rng() < meanFrac ? T.signed(scale) : 0;
    const w0 = mu + sd * scale * T.normal();
    mus.set(pool.add(i, j, Math.abs(w0) < 0.05 * scale ? T.signed(scale) : w0, tick, len), mu);
  };
  for (let k = 0; k < K; k++) addTerm(0, 0);
  const a = Math.exp(-dt / tau);
  const noise = sd * scale * Math.sqrt(1 - a * a);
  let nextTurn = T.expo(turnover);
  return {
    pool,
    step(tick) {
      let changed = pool.advance(tick);
      if (Number.isFinite(tau) && tick % dt === 0) {
        for (const t of pool.terms) {
          if (t.fading) continue;
          const mu = mus.get(t);
          t.w = mu + (t.w - mu) * a + noise * T.normal();
          changed = true;
        }
      }
      if (tick >= nextTurn) {
        const live = pool.terms.filter((t) => !t.fading);
        if (live.length) {
          const weakest = live.reduce((m, t) => (Math.abs(t.w) < Math.abs(m.w) ? t : m));
          pool.fade(weakest, 0, tick, fadeLen, true);
          addTerm(tick, fadeLen);
          changed = true;
        }
        nextTurn = tick + T.expo(turnover);
      }
      return changed;
    },
  };
}

function seasonalComp(T, scale) {
  const pool = makePool();
  const R = 2 + T.int(3);
  const P = T.logU(400, 4000);
  const jitter = 0.4 * T.rng();
  const fadeLen = T.rng() < 0.4 ? 0 : Math.round(T.logU(10, 300));
  const markov = T.rng() < 0.3;
  const share = 0.5 * T.rng();
  const regimes = [];
  for (let r = 0; r < R; r++) {
    const K = 2 + T.int(5);
    const scratch = { terms: [] };
    const prev = regimes[r - 1] || [];
    const set = [];
    for (let k = 0; k < K; k++) {
      const reuse = prev[k] && T.rng() < share;
      const [i, j] = reuse ? [prev[k].i, prev[k].j] : T.pickPair(scratch);
      const w = reuse && T.rng() < 0.6 ? -prev[k].w : T.signed(scale);
      scratch.terms.push({ i, j });
      set.push({ i, j, w });
    }
    regimes.push(set);
  }
  let r = 0;
  for (const t of regimes[0]) pool.add(t.i, t.j, t.w, 0, 0);
  const seasonLen = () => Math.max(50, Math.round(P * (1 + jitter * (2 * T.rng() - 1))));
  let next = seasonLen();
  return {
    pool,
    step(tick) {
      let changed = pool.advance(tick);
      if (tick >= next) {
        for (const t of [...pool.terms]) pool.fade(t, 0, tick, fadeLen, true);
        r = markov ? (r + 1 + T.int(R - 1)) % R : (r + 1) % R;
        for (const t of regimes[r]) pool.add(t.i, t.j, t.w, tick, fadeLen);
        next = tick + seasonLen();
        changed = true;
      }
      return changed;
    },
  };
}

function punctuatedComp(T, scale) {
  const pool = makePool();
  const K = 2 + T.int(5);
  const M = T.logU(300, 5000);
  const keep = T.rng() < 0.5 ? 0 : 0.6 * T.rng();
  const fadeLen = T.rng() < 0.6 ? 0 : Math.round(T.logU(5, 100));
  const epochMean = T.logU(2000, 6000);
  let turbulent = T.rng() < 0.5;
  const meanGap = () => (turbulent ? M / 3 : M * 3);
  for (let k = 0; k < K; k++) {
    const [i, j] = T.pickPair(pool);
    pool.add(i, j, T.signed(scale), 0, 0);
  }
  let nextEvent = T.expo(meanGap());
  let nextEpoch = T.expo(epochMean);
  return {
    pool,
    step(tick) {
      let changed = pool.advance(tick);
      if (tick >= nextEpoch) {
        turbulent = !turbulent;
        nextEpoch = tick + T.expo(epochMean);
        nextEvent = tick + T.expo(meanGap());
      }
      if (tick >= nextEvent) {
        const old = pool.terms.filter((t) => !t.fading);
        const kept = old.filter(() => T.rng() < keep);
        for (const t of old) pool.fade(t, 0, tick, fadeLen, true);
        for (const t of kept) pool.add(t.i, t.j, T.signed(scale), tick, fadeLen);
        for (let k = kept.length; k < K; k++) {
          const [i, j] = T.pickPair(pool);
          pool.add(i, j, T.signed(scale), tick, fadeLen);
        }
        nextEvent = tick + T.expo(meanGap());
        changed = true;
      }
      return changed;
    },
  };
}

function flippingComp(T, scale) {
  const pool = makePool();
  const K = 3 + T.int(5);
  const fadeLen = T.rng() < 0.5 ? 0 : Math.round(T.logU(5, 80));
  const means = new Map();
  const next = new Map();
  for (let k = 0; k < K; k++) {
    const [i, j] = T.pickPair(pool);
    const t = pool.add(i, j, T.signed(scale), 0, 0);
    means.set(t, T.rng() < 0.25 ? Infinity : T.logU(150, 5000));
    next.set(t, T.expo(means.get(t)));
  }
  return {
    pool,
    step(tick) {
      let changed = pool.advance(tick);
      for (const t of pool.terms) {
        if (tick < next.get(t) || t.fading) continue;
        pool.fade(t, -t.w, tick, fadeLen);
        next.set(t, tick + Math.max(fadeLen + 1, T.expo(means.get(t))));
        changed = true;
      }
      return changed;
    },
  };
}

function rotatingComp(T, scale) {
  const pool = makePool();
  const K = 3 + T.int(4);
  let period = T.logU(200, 2000);
  const local = T.rng();
  const fadeFrac = 0.6 * T.rng();
  for (let k = 0; k < K; k++) {
    const [i, j] = T.pickPair(pool);
    pool.add(i, j, T.signed(scale), 0, 0);
  }
  let next = Math.round(period * (0.5 + T.rng()));
  return {
    pool,
    step(tick) {
      let changed = pool.advance(tick);
      if (tick >= next) {
        const oldest = pool.terms.find((t) => !t.fading);
        if (oldest) {
          const fadeLen = Math.round(fadeFrac * period);
          const [i, j] = T.pickPair(pool, T.rng() < local ? oldest : null);
          pool.fade(oldest, 0, tick, fadeLen, true);
          pool.add(i, j, T.signed(scale), tick, fadeLen);
          changed = true;
        }
        period = Math.min(5000, Math.max(100, period * Math.exp(0.3 * T.normal())));
        next = tick + Math.max(1, Math.round(period));
      }
      return changed;
    },
  };
}

function plainDrift(T, scale) {
  return driftComp(T, {
    K: 3 + T.int(6),
    tau: T.logU(300, 6000),
    sd: 0.6 + 0.6 * T.rng(),
    meanFrac: 0.5 * T.rng(),
    dt: 4 + T.int(22),
    turnover: T.rng() < 0.3 ? Infinity : T.logU(800, 10000),
    fadeLen: Math.round(T.logU(20, 400)),
    scale,
  });
}

const VOLATILE = [seasonalComp, punctuatedComp, flippingComp, rotatingComp];
const KINDS = ["seasonal", "drift", "punctuated", "flipping", "rotating", "mixed"];

function buildWorld(T) {
  const kind = KINDS[T.int(KINDS.length)];
  if (kind === "drift") return [plainDrift(T, 1)];
  if (kind !== "mixed") return [VOLATILE[["seasonal", "punctuated", "flipping", "rotating"].indexOf(kind)](T, 1)];
  const core = driftComp(T, {
    K: 1 + T.int(3),
    tau: T.logU(3000, 20000),
    sd: 0.2 + 0.3 * T.rng(),
    meanFrac: 1,
    dt: 10 + T.int(41),
    turnover: Infinity,
    fadeLen: 0,
    scale: T.logU(0.3, 1.5),
  });
  return [core, VOLATILE[T.int(VOLATILE.length)](T, 1)];
}

const LO = 0.35;
const HI = 0.65;

export function createRule(seed, B) {
  const rng = makeRng(seed);
  const T = { rng, ...tools(rng, B) };
  const comps = buildWorld(T);
  const p = 0.42 + 0.16 * rng();
  const N = 1 << B;
  const vals = new Float64Array(N);
  let I = [];
  let J = [];
  let W = [];
  let bias = 0;

  const flatten = () => {
    I = [];
    J = [];
    W = [];
    for (const c of comps) for (const t of c.pool.terms) I.push(t.i), J.push(t.j), W.push(t.w);
  };

  const enumerate = () => {
    for (let c = 0; c < N; c++) {
      let s = 0;
      for (let k = 0; k < W.length; k++) s += W[k] * (((c >> I[k]) ^ (c >> J[k])) & 1 ? -1 : 1);
      vals[c] = s;
    }
  };

  const recut = () => {
    const sorted = Float64Array.from(vals).sort();
    const m = Math.round((1 - p) * N);
    for (let d = 0; d < N; d++) {
      for (const k of [m - d, m + d]) {
        if (k >= 1 && k <= N - 1 && sorted[k - 1] < sorted[k]) {
          bias = -(sorted[k - 1] + sorted[k]) / 2;
          return;
        }
      }
    }
  };

  const rebalance = (force) => {
    flatten();
    enumerate();
    let pos = 0;
    for (let c = 0; c < N; c++) if (vals[c] + bias > 0) pos++;
    const exactZero = vals.some((v) => v + bias === 0);
    if (force || exactZero || pos / N < LO || pos / N > HI) recut();
  };

  rebalance(true);

  return {
    step(tick) {
      let changed = false;
      for (const c of comps) changed = c.step(tick) || changed;
      if (changed) rebalance(false);
      return changed;
    },
    value(bits) {
      let s = 0;
      for (let k = 0; k < W.length; k++) s += W[k] * (bits[I[k]] * bits[J[k]]);
      return s + bias;
    },
  };
}
