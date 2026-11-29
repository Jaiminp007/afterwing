import { mix, rng32 } from '../../microverse/l4h.mjs';

export const D = 24, B = D + 1, LIFE = 32, GENS = 48, SKIP = 12, EPOCH = 12;
export const A = .92, T = .68, K = A * T, BIAS = -1.3, AMP = 3.6 / Math.sqrt(D);
export const dot = (a, b) => {
  let v = 0;
  for (let j = 0; j < D; j++) v += a[j] * b[j];
  return v;
};
export function balanced(r) {
  const a = Float64Array.from({ length: D }, (_, j) => j < D / 2 ? AMP : -AMP);
  for (let i = D - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function createWorld(seed, dim) {
  if (dim !== D) throw Error('dimension');
  const r = rng32(seed), laws = Array.from({ length: GENS / EPOCH }, () => balanced(r));
  const cue = new Int8Array(D);
  let t = r() < .5 ? -1 : 1, h, epoch, flips = 0;
  return {
    cue, laws,
    step(bout) {
      epoch = Math.floor(bout / (LIFE * EPOCH));
      for (let j = 0; j < D; j++) cue[j] = r() < .5 ? -1 : 1;
      if (r() < 1 / (1 + Math.exp(-(BIAS + dot(laws[epoch], cue))))) { t = -t; flips++; }
      h = r() < .5 ? -1 : 1;
      return true;
    },
    value(probe) { return probe ? h : t * h; },
    noiseSd(probe) { const u = probe ? T : A; return Math.sqrt(1 - u * u); },
    get epoch() { return epoch; }, get flips() { return flips; },
  };
}
export function run(seed, spec, make) {
  if (!Number.isInteger(seed) || seed < 954001 || seed > 954032) throw Error('seed outside screen');
  const world = createWorld(mix(seed ^ 0x52554c45), D);
  let born = 0, bites = 0, good = 0, writes = 0, scouts = 0, probes = 0;
  const birth = st => {
    if (st && (st.length > B || !st.every(Number.isFinite))) throw Error('bad heredity');
    const i = ++born;
    return { l: make(spec, st, rng32(mix(seed ^ Math.imul(i, 7919) ^ 0x6c656172))),
      r: rng32(mix(seed ^ Math.imul(i, 104729) ^ 0x666c79)), hits: 0 };
  };
  let flies = Array.from({ length: 48 }, () => birth(null));
  const pops = [], lateBites = [], lateGood = [];
  for (let g = 0; g < GENS; g++) {
    let gh = 0;
    for (let u = 0; u < LIFE; u++) {
      world.step(g * LIFE + u);
      const c = world.cue, s = world.value(false), p = world.value(true);
      const reset = u === 0 && g % EPOCH === 0;
      const law = spec.kind === 'oracle' ? world.laws[world.epoch] :
        spec.kind === 'hindsight' ? world.laws[spec.index] : undefined;
      for (const f of flies) {
        // The scout is marginally fair for every policy. Demodulating a chosen
        // complementary fruit leaves this private noisy orientation as its taste.
        const scoutAction = f.r() < .5 ? -1 : 1;
        const y1 = s * (f.r() < (1 - A) / 2 ? -1 : 1);
        const y2 = p * (f.r() < (1 - T) / 2 ? -1 : 1);
        const tie = f.r() < .5 ? -1 : 1;
        const pred = f.l.predict(c, y1, reset, law);
        if (!Number.isFinite(pred)) throw Error(`prediction ${spec.name}`);
        const hit1 = +(scoutAction === s), hit2 = +((Math.sign(pred) || tie) === p);
        f.hits += hit1 + hit2; gh += hit1 + hit2; scouts += hit1; probes += hit2;
        f.l.observe(y2);
      }
    }
    const n = flies.length, next = [];
    for (const f of flies) {
      const clutch = Math.floor((.5 + 3 * f.hits / (2 * LIFE)) / (1 + n / 32) + f.r());
      const st = clutch ? f.l.inherit() : null;
      for (let i = 0; i < clutch; i++) next.push(birth(st));
      writes += f.l.writes ?? 0;
    }
    bites += 2 * LIFE * n; good += gh;
    lateBites.push(2 * LIFE * n); lateGood.push(gh); pops.push(next.length); flies = next;
  }
  return { seed, arm: spec.name, pops, flips: world.flips, bites, good, scouts, probes, born, writes,
    lateBites, lateGood, popSum: pops.slice(SKIP).reduce((a, b) => a + b, 0) };
}
