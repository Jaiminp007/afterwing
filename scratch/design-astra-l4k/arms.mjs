import { rng32 } from '../../microverse/l4h.mjs';
import { A, AMP, BIAS, D, K, T, balanced, dot } from './world.mjs';

const vec = () => new Float64Array(D);
const clip = (x, n = 5) => Math.max(-n, Math.min(n, x));
const persistence = l => -Math.tanh(l / 2);
const posterior = (m, r) => (m + K * r) / (1 + K * r * m);
const pack = (a, m) => Float64Array.from([...a, m]);
const draw = rng32(0x47415445);
const bank = Array.from({ length: 48 }, () => balanced(draw));
const makeSpec = (kind, list) => list.map((v, i) => ({ kind, name: `${kind}_${i}`, ...v }));
const cfg = (field, values) => values.map(x => ({ [field]: x }));
export const fixed = [
  ...makeSpec('local', [false, true].flatMap(carry => [.15, .45, .8, 1].map(rate => ({ carry, rate })))),
  ...makeSpec('direct', cfg('rate', [.05, .2, .5, 1])),
];
export const bases = makeSpec('l2', [
  ...cfg('bias', [-3, -1.3, -.45]), ...[.25, 1].flatMap(scale => [0, 1, 2].map(axis => ({ axis, scale }))),
]);
export const shares = makeSpec('share', [12, 48].flatMap(n => [0, .015, .12].map(share => ({ n, share }))));
export const joint = makeSpec('joint', [12, 48].flatMap(n => [0, .015].map(share => ({ n, share }))));
export const pairs = makeSpec('pairs', cfg('rate', [.025, .09, .3]));
export const cavity = makeSpec('cavity', cfg('rate', [.5, 1, 1.5]));
const rates = [.025, .09, .25];
export const marginal = makeSpec('marginal', cfg('rate', rates));
export const recursive = makeSpec('recursive', cfg('rate', rates));
export const metas = makeSpec('meta', cfg('rate', rates));
export const evos = makeSpec('evo', cfg('mutation', [0, .04, .18]));
export const oracle = { name: 'ORACLE3', kind: 'oracle' };
export const hindsight = makeSpec('hindsight', cfg('index', [0, 1, 2, 3]));
export const grids = { fixed, bases, shares, joint, pairs, cavity, marginal, recursive, evos, metas };

function fixedGain(a, st) {
  const w = st && a.kind === 'direct' ? st.slice(0, D) : vec();
  let last = st?.[D] ?? 0, v = a.carry ? st?.[0] ?? 0 : 0, c, s, pred;
  return {
    predict(x, scout, reset) {
      c = x; s = scout;
      if (reset && a.kind === 'direct') w.fill(0);
      pred = a.kind === 'local' ? v : last * (.2 + dot(w, c));
      return s * pred;
    },
    observe(y) {
      const r = y * s;
      if (a.kind === 'local') v += a.rate * (r - v);
      else {
        const step = a.rate / D * (r - pred) * last;
        for (let i = 0; i < D; i++) w[i] += step * c[i];
        last = r;
      }
    },
    inherit: () => a.kind === 'direct' ? pack(w, last) : Float64Array.of(v),
  };
}

// Experts have fixed updates. "share" transfers output mass only; "joint"
// also transports the conditional orientation when a latent setting changes.
function finite(a, st) {
  const n = a.n, p = new Float64Array(n).fill(1 / n), m = new Float64Array(n), v = m.slice();
  let s;
  if (st && n === 12) { p.set(st.subarray(0, n)); m.set(st.subarray(n)); }
  if (st && n > 12) {
    const left = new Set(Array.from({ length: n }, (_, i) => i));
    let z = 1;
    for (let j = 0; j < 24; j += 3) {
      const i = st[j]; p[i] = st[j + 1]; m[i] = st[j + 2]; z -= p[i]; left.delete(i);
    }
    for (const i of left) { p[i] = Math.max(0, z) / left.size; m[i] = st[24]; }
  }
  return {
    predict(c, scout, reset) {
      s = scout;
      let avg = 0;
      for (let i = 0; i < n; i++) avg += p[i] * m[i];
      if (reset) { p.fill(1 / n); if (a.kind === 'joint') m.fill(avg); }
      let pred = 0;
      for (let i = 0; i < n; i++) {
        const old = p[i], next = (1 - a.share) * old + a.share / n;
        if (a.kind === 'joint' && next) m[i] = ((1 - a.share) * old * m[i] + a.share * avg / n) / next;
        p[i] = next;
        const z = i < 3 ? persistence([-3, BIAS, -.45][i]) : persistence(BIAS + dot(bank[i - 3], c));
        v[i] = z * m[i]; pred += p[i] * v[i];
      }
      return s * A * pred;
    },
    observe(y) {
      let z = 0; const r = y * s;
      for (let i = 0; i < n; i++) {
        z += (p[i] *= 1 + K * r * v[i]); m[i] = posterior(v[i], r);
      }
      for (let i = 0; i < n; i++) p[i] /= z;
    },
    inherit() {
      if (n === 12) return Float64Array.from([...p, ...m]);
      const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => p[j] - p[i]);
      const st = new Float64Array(25);
      let weight = 0;
      for (let k = 0; k < n; k++) {
        const i = order[k];
        if (k < 8) { st[3*k] = i; st[3*k+1] = p[i]; st[3*k+2] = m[i]; }
        else { weight += p[i]; st[24] += p[i] * m[i]; }
      }
      st[24] /= weight || 1; return st;
    },
  };
}

// Approximate the posterior on each coefficient sign in the *world model*.
// Integrate the other signs by a logistic-normal cavity approximation.
function approxBayes(a, st) {
  const odds = st?.slice(0, D) ?? vec(), mu = vec();
  let m = st?.[D] ?? 0, mean, variance, c, s, prior;
  return {
    predict(x, scout, reset) {
      c = x; s = scout;
      if (reset) odds.fill(0);
      mean = BIAS; variance = 0;
      for (let i = 0; i < D; i++) {
        mu[i] = AMP * Math.tanh(odds[i] / 2);
        mean += mu[i] * c[i]; variance += AMP * AMP - mu[i] * mu[i];
      }
      prior = m * persistence(mean / Math.sqrt(1 + Math.PI / 8 * variance));
      return s * A * prior;
    },
    observe(y) {
      const r = y * s, b = K * r * m;
      let center = 0;
      for (let i = 0; i < D; i++) {
        const base = mean - mu[i] * c[i];
        const sd = Math.sqrt(1 + Math.PI / 8 * (variance - AMP * AMP + mu[i] * mu[i]));
        const hi = persistence((base + AMP * c[i]) / sd), lo = persistence((base - AMP * c[i]) / sd);
        center += (odds[i] = clip(odds[i] + a.rate * Math.log((1 + b * hi) / (1 + b * lo)), 12));
      }
      for (let i = 0; i < D; i++) odds[i] -= center / D;
      m = posterior(prior, r);
    },
    inherit: () => pack(odds, m),
  };
}

export function make(a, st = null, rng = () => .5) {
  const k = a.kind;
  if (k === 'local' || k === 'direct') return fixedGain(a, st);
  if (k === 'share' || k === 'joint') return finite(a, st);
  if (k === 'cavity') return approxBayes(a, st);
  const w = st?.slice(0, D) ?? vec(), trace = vec();
  if (k === 'evo') for (let j = 0; j < D; j++) {
    if (!st && a.mutation) w[j] = rng() < .5 ? AMP : -AMP;
    if (rng() < a.mutation) w[j] = rng() < .5 ? AMP : -AMP;
  }
  let m = st?.[D] ?? 0, last = 0, prior, z, c, s, writes = 0;
  const hier = ['meta', 'nowrite', 'sham'].includes(k);
  return {
    predict(x, scout, reset, law) {
      c = x; s = scout;
      if (reset && k !== 'evo') { w.fill(0); trace.fill(0); }
      const l = a.axis != null ? BIAS + a.scale * dot(bank[a.axis], x) :
        (a.bias ?? BIAS) + dot(law ?? w, x);
      z = persistence(l); prior = m * z;
      return s * A * prior;
    },
    observe(y) {
      const r = s * y, den = 1 + K * r * prior;
      if (hier || ['pairs', 'marginal', 'recursive'].includes(k)) {
        let step;
        if (hier) {
          // Score the probe under the two L1 updates L2 could have selected.
          const stay = (1 + T * y * (A * s * m)) / 2, flip = 1 - stay, h = (1 - z) / 2;
          step = h * (1 - h) * (flip - stay) / ((1 - h) * stay + h * flip);
          if (k === 'nowrite') step = 0;
          if (k === 'sham') step *= rng() < .5 ? -1 : 1;
        } else if (k === 'pairs') {
          const obs = r * last;
          step = -.5 * (1 - z*z) * K*K * obs / (1 + K*K * obs * z);
        } else step = -.5 * (1 - z*z) * K * r * m / den;
        for (let i = 0; i < D; i++) {
          const g = step * c[i] + (k === 'recursive' ? K*r*z*trace[i]/den : 0);
          w[i] = clip(w[i] + a.rate * g);
          if (k === 'recursive') trace[i] = (1 - K*K) / (den*den) * (z*trace[i] - .5*m*(1-z*z)*c[i]);
        }
        if (step) writes++;
      }
      m = posterior(prior, r); last = r;
    },
    inherit: () => pack(w, m), get writes() { return writes; },
  };
}
