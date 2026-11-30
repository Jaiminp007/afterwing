// Afterwing Planet, design E2: "The Almanac of Omens", amended per the RSI-2 pre-freeze review
// (scratch/review-astra-rsi2/report.md). Nature, search, experiments and the flywheel are unchanged from
// planet/design-e/world.mjs. The changes are listed below.
//
// What changed from design E:
//   1. K* (evaluator-side only): the number of usable aspects whose prediction is functionally correct on
//      every input. Both prediction and truth are affine over GF(2) in x, so x = 0 plus the d unit vectors
//      certify the whole function. K* is never read by the flies.
//   2. FEED has its own puzzle RNG and its own mask index buffer, so it never touches the flies' streams.
//      Labels (experiments) are counted separately from scored solves in every arm.
//   3. NOINHERIT also expires the deceased writer's share of pending confirmation evidence.
//   4. SHUFFLE remaps the deceased writer's records per aspect without replacement over legal slots that no
//      survivor holds, without consulting truth: the same number of laws and refutations, chance-correct allowed.
//      Pending confirmation evidence moves to a random free slot with its count kept.
//      Uses of scrambled usable laws in guesses are counted.
//
// Arms: FULL, FROZEN, NOINHERIT, SHUFFLE, WIPE (every wipeEvery ticks the almanac, ledger and confirmations
// are destroyed), FEED (comparator: experiments arrive from an external stream at the blind solve rate
// P * 2^-r per tick, instead of from the hive's own solves).
export function rng32(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
export const mix = x => { x = (x >>> 0) ^ 0x9e3779b9; x = Math.imul(x ^ x >>> 16, 0x85ebca6b); x = Math.imul(x ^ x >>> 13, 0xc2b2ae35); return (x ^ x >>> 16) >>> 0 || 1; };

export const CFG = Object.freeze({
  P: 128, Lf: 500, n: 1024, d: 8, r: 10, w: 3, pGap0: .25, eps: .1, m: 10,
  ticks: 20000, every: 25, wipeEvery: 6667,
});

export function run(seed, arm, cfg = {}, hooks = {}) {
  const C = { ...CFG, ...cfg }, { P, n, d, r, w, m, eps } = C, G = w + 1, H = d * G * 2;
  const rWorld = rng32(mix(seed)), rBeh = rng32(mix(seed ^ 0x42454841)), rArm = rng32(mix(seed ^ 0x41524d53));
  const learn = arm !== 'FROZEN';
  const enc = (a, g, c) => (a * G + g) * 2 + c, hA = h => (h >> 1) / G | 0, hG = h => (h >> 1) % G, hC = h => h & 1;
  const trueH = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    const g = (i === 0 || rWorld() < C.pGap0) ? 0 : 1 + Math.floor(rWorld() * Math.min(w, i));
    trueH[i] = enc(Math.floor(rWorld() * d), g, rWorld() < .5 ? 1 : 0);
  }
  const perm = [];
  for (let i = 0; i < n; i++) {
    const hs = []; for (let h = 0; h < H; h++) if (hG(h) <= i) hs.push(h);
    for (let a = hs.length - 1; a > 0; a--) { const b = Math.floor(rWorld() * (a + 1)); [hs[a], hs[b]] = [hs[b], hs[a]]; }
    perm.push(Int32Array.from(hs));
  }
  // Almanac. Author ids: >= 0 a fly, -2 inherited/anonymous (SHUFFLE), -1 none.
  const law = new Int32Array(n).fill(-1), lawBy = new Int32Array(n).fill(-1);
  const refBy = new Int32Array(n * H).fill(-1);
  const nRef = new Int32Array(n), confH = new Int32Array(n).fill(-1), conf = new Int32Array(n);
  const confBy = Array.from({ length: n }, () => []); // contributor of each pending confirmation match
  const usable = new Uint8Array(n); let lawVer = 0, nUsable = 0, nLaws = 0;
  const refreshUsable = () => { nUsable = 0; nLaws = 0; for (let i = 0; i < n; i++) { const h = law[i]; if (h >= 0) nLaws++; const g = h >= 0 ? hG(h) : 0; usable[i] = h >= 0 && (g === 0 || usable[i - g]) ? 1 : 0; nUsable += usable[i]; } lawVer++; };
  const clearConf = i => { confH[i] = -1; conf[i] = 0; confBy[i].length = 0; };
  const setLaw = (i, h, by) => { law[i] = h; lawBy[i] = by; clearConf(i); };
  const refute = (i, h, by) => { if (refBy[i * H + h] === -1) nRef[i]++; refBy[i * H + h] = by; if (nRef[i] >= perm[i].length) { for (const k of perm[i]) refBy[i * H + k] = -1; nRef[i] = 0; } };
  // Puzzles. Each stream owns its RNG and mask index buffer.
  const flyIdx = Int32Array.from({ length: n }, (_, i) => i);
  let nextId = 0;
  const newPuzzle = (f, rng, idx) => {
    let x = 0; for (let b = 0; b < d; b++) if (rng() < .5) x |= 1 << b;
    f.x = x; for (let k = 0; k < r; k++) { const j = k + Math.floor(rng() * (n - k)); const t = idx[k]; idx[k] = idx[j]; idx[j] = t; f.mask[k] = idx[k]; }
    for (let i = 0; i < n; i++) { const h = trueH[i], g = hG(h); f.y[i] = ((x >> hA(h)) & 1) ^ hC(h) ^ (g ? f.y[i - g] : 0); }
    f.ver = -1;
  };
  const mkFly = (age, rng, idx) => { const f = { id: nextId++, age, x: 0, mask: new Int32Array(r), y: new Uint8Array(n), pred: new Uint8Array(n), prob: 0, ver: -1 }; newPuzzle(f, rng, idx); return f; };
  const newFly = age => mkFly(age, rBeh, flyIdx);
  const flies = []; for (let k = 0; k < P; k++) flies.push(newFly(Math.floor(rBeh() * C.Lf)));
  const predict = f => {
    for (let i = 0; i < n; i++) if (usable[i]) { const h = law[i], g = hG(h); f.pred[i] = ((f.x >> hA(h)) & 1) ^ hC(h) ^ (g ? f.pred[i - g] : 0); }
    let p = 1; for (let k = 0; k < r; k++) { const i = f.mask[k]; p *= usable[i] ? (f.pred[i] === f.y[i] ? 1 - eps / 2 : eps / 2) : .5; }
    f.prob = p; f.ver = lawVer;
  };
  const testable = (f, i, h) => { const g = hG(h); return g === 0 || usable[i - g] === 1; };
  const valueOf = (f, i, h) => { const g = hG(h); return ((f.x >> hA(h)) & 1) ^ hC(h) ^ (g ? f.pred[i - g] : 0); };
  let changed = false, labels = 0;
  const experiment = (f, by) => {
    labels++;
    for (let k = 0; k < r; k++) {
      const i = f.mask[k];
      if (law[i] >= 0) {
        if (usable[i] && f.pred[i] !== f.y[i]) { refute(i, law[i], by); setLaw(i, -1, -1); changed = true; }
        continue;
      }
      let cand = -1; for (const h of perm[i]) if (refBy[i * H + h] === -1 && testable(f, i, h)) { cand = h; break; }
      if (cand < 0) continue;
      if (confH[i] !== cand) { clearConf(i); confH[i] = cand; }
      if (valueOf(f, i, cand) !== f.y[i]) { refute(i, cand, by); clearConf(i); }
      else { conf[i]++; confBy[i].push(by); if (conf[i] >= m) { setLaw(i, cand, by); changed = true; } }
    }
  };
  // SHUFFLE handoff rule. Survivors' records (laws, refutations, and the pending confirmation target while any
  // survivor match remains) are never changed. The deceased's law and refutations move, without replacement and
  // blind to truth, to free legal slots: unrefuted, not the current law, not a survivor's pending target. A moved
  // refutation never fills the last unrefuted slot (that would reset survivors' ledger); any excess is dropped.
  // The deceased's confirmation matches move with their count to a random free slot only when no survivor shares
  // the pending target; a share of mixed evidence is dropped (it cannot move without retargeting survivors).
  let shufLaws = 0, shufRefs = 0, shufConf = 0, shufDropped = 0;
  const survivorSnap = (i, id) => {
    const refs = []; for (const h of perm[i]) { const b = refBy[i * H + h]; if (b !== -1 && b !== id) refs.push(h + ':' + b); }
    const cb = confBy[i].filter(b => b !== id);
    return { refs, law: lawBy[i] !== id ? law[i] : null, confH: cb.length ? confH[i] : null, confBy: cb };
  };
  const onDeath = id => {
    if (arm !== 'NOINHERIT' && arm !== 'SHUFFLE') return;
    for (let i = 0; i < n; i++) {
      const ownLaw = lawBy[i] === id;
      const ownRefs = []; for (const h of perm[i]) if (refBy[i * H + h] === id) ownRefs.push(h);
      const ownConf = confBy[i].reduce((a, b) => a + (b === id ? 1 : 0), 0);
      if (!ownLaw && !ownRefs.length && !ownConf) continue;
      const before = hooks.onShuffle && arm === 'SHUFFLE' ? survivorSnap(i, id) : null;
      // Expire everything the deceased wrote.
      for (const h of ownRefs) { refBy[i * H + h] = -1; nRef[i]--; }
      if (ownLaw) { law[i] = -1; lawBy[i] = -1; changed = true; }
      if (ownConf) confBy[i] = confBy[i].filter(b => b !== id);
      const keptConf = confBy[i].length; // survivors' (and anonymous) matches on the pending target
      if (arm === 'NOINHERIT') {
        if (ownConf) { conf[i] = keptConf; if (!keptConf) confH[i] = -1; }
        continue;
      }
      // SHUFFLE (rule above).
      const survTarget = keptConf > 0 ? confH[i] : -1;
      if (ownConf) { if (keptConf) { conf[i] = keptConf; shufDropped += ownConf; } else { confH[i] = -1; conf[i] = 0; } }
      const free = []; for (const h of perm[i]) if (refBy[i * H + h] === -1 && h !== law[i] && h !== survTarget) free.push(h);
      const need = (ownLaw ? 1 : 0) + ownRefs.length;
      for (let a = 0; a < Math.min(need, free.length); a++) { const b = a + Math.floor(rArm() * (free.length - a)); [free[a], free[b]] = [free[b], free[a]]; }
      let q = 0, lawMoved = 0, refsMoved = 0;
      if (ownLaw && q < free.length) { law[i] = free[q++]; lawBy[i] = -2; lawMoved = 1; shufLaws++; }
      const maxRefs = Math.max(0, perm[i].length - nRef[i] - 1);
      for (let e = 0; e < ownRefs.length && q < free.length && refsMoved < maxRefs; e++) { refute(i, free[q++], -2); refsMoved++; shufRefs++; }
      shufDropped += (ownLaw ? 1 - lawMoved : 0) + ownRefs.length - refsMoved;
      let confMoved = 0;
      if (ownConf && !keptConf && law[i] < 0) {
        const fc = free.slice(q).filter(h => refBy[i * H + h] === -1);
        if (fc.length) { confH[i] = fc[Math.floor(rArm() * fc.length)]; conf[i] = ownConf; confBy[i] = Array(ownConf).fill(-2); confMoved = ownConf; shufConf += ownConf; }
        else shufDropped += ownConf;
      }
      if (before) hooks.onShuffle({ i, ownLaw, ownRefs: ownRefs.length, ownConf, keptConf, lawMoved, refsMoved, confMoved, before, after: survivorSnap(i, -99) });
    }
  };
  const rFeed = rng32(mix(seed ^ 0x46454544)), rFeedPuz = rng32(mix(seed ^ 0x50555a46)), feedIdx = Int32Array.from({ length: n }, (_, i) => i);
  const feedP = 2 ** -r, oracle = arm === 'FEED' ? mkFly(0, rFeedPuz, feedIdx) : null;
  // Evaluator-side K*: usable aspects whose prediction equals truth on x = 0 and every unit vector.
  const probes = [0, ...Array.from({ length: d }, (_, b) => 1 << b)], yt = probes.map(() => new Uint8Array(n)), yp = probes.map(() => new Uint8Array(n));
  for (let q = 0; q < probes.length; q++) for (let i = 0; i < n; i++) { const h = trueH[i], g = hG(h); yt[q][i] = ((probes[q] >> hA(h)) & 1) ^ hC(h) ^ (g ? yt[q][i - g] : 0); }
  let kStarVer = -1, kStar = 0;
  const kStarNow = () => {
    if (kStarVer === lawVer) return kStar;
    kStar = 0;
    for (let i = 0; i < n; i++) {
      if (!usable[i]) continue;
      const h = law[i], g = hG(h); let ok = 1;
      for (let q = 0; q < probes.length; q++) { yp[q][i] = ((probes[q] >> hA(h)) & 1) ^ hC(h) ^ (g ? yp[q][i - g] : 0); if (yp[q][i] !== yt[q][i]) ok = 0; }
      kStar += ok;
    }
    kStarVer = lawVer; return kStar;
  };
  refreshUsable();
  const traj = [], dep = new Int32Array(n); let disc = 0, scrambledUses = 0;
  for (let t = 1; t <= C.ticks; t++) {
    if (arm === 'WIPE' && t % C.wipeEvery === 0) { law.fill(-1); lawBy.fill(-1); refBy.fill(-1); nRef.fill(0); for (let i = 0; i < n; i++) clearConf(i); changed = true; }
    if (changed) { refreshUsable(); changed = false; }
    if (arm === 'FEED') for (let k = 0; k < P; k++) if (rFeed() < feedP) { predict(oracle); experiment(oracle, -3); if (changed) { refreshUsable(); changed = false; } newPuzzle(oracle, rFeedPuz, feedIdx); }
    for (let k = 0; k < P; k++) {
      const f = flies[k];
      if (f.ver !== lawVer) predict(f);
      if (arm === 'SHUFFLE') for (let q = 0; q < r; q++) { const i = f.mask[q]; if (usable[i] && lawBy[i] === -2) scrambledUses++; }
      if (rBeh() < f.prob) {
        disc++;
        if (learn && arm !== 'FEED') { experiment(f, f.id); if (changed) { refreshUsable(); changed = false; } }
        newPuzzle(f, rBeh, flyIdx);
      }
      if (++f.age >= C.Lf) { onDeath(f.id); if (changed) { refreshUsable(); changed = false; } flies[k] = newFly(0); }
    }
    if (t % C.every === 0) {
      let rf = 0; for (let i = 0; i < n; i++) rf += nRef[i];
      let depth = 0; for (let i = 0; i < n; i++) { if (!usable[i]) { dep[i] = 0; continue; } const g = hG(law[i]); dep[i] = g ? dep[i - g] + 1 : 1; if (dep[i] > depth) depth = dep[i]; }
      traj.push({ t, cap: disc, labels, laws: nLaws, usable: nUsable, kStar: kStarNow(), depth, refuted: rf });
    }
  }
  hooks.onEnd?.({ law, usable, trueH, hA, hG, hC, kStar: kStarNow() });
  return { seed, arm, traj, discoveries: disc, labels, n, scrambledUses, shufLaws, shufRefs, shufConf, shufDropped };
}
