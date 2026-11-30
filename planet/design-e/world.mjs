// Afterwing Planet, design E: "The Almanac of Omens". Laws that make the experiments that find laws.
//
// Nature (hidden, drawn per world). A puzzle shows d public features x (bits). Its answer has n hidden
// aspects y_0..y_{n-1}. Each aspect obeys a hidden law: y_i = x[a_i] XOR c_i XOR (g_i ? y_{i-g_i} : 0),
// with parent gap g_i in 0..w. So most aspects depend on an earlier aspect: the laws form a deep chain.
// A puzzle asks for its answer on a random mask of r aspects. A blind guess succeeds with prob 2^-r.
// Methods (owned by the hive, written in the built world). The almanac holds laws, one hypothesis
// (a, g, c) per aspect, and a ledger of refuted hypotheses. A law is *usable* when its parent law is
// usable too, because you can only predict y_i from y_{i-g} if you can predict y_{i-g}.
// Search. Each tick each fly makes one guess at its current puzzle. On usable aspects it follows the
// almanac's prediction with prob 1-eps; elsewhere it guesses at random.
// Trial and error over methods (the flywheel). A solved puzzle is an experiment. Its revealed answer tests
// the current candidate hypothesis of every unlawed aspect in the mask. A candidate is testable only if its
// parent is predictable (g = 0 or the parent's law is usable). A mismatch refutes the candidate, and the
// next untested one is tried. m straight matches turn it into a law. A usable law that mismatches is
// removed. Better laws mean more solves per tick, more solves mean more experiments, and more usable
// laws mean that deeper candidates become testable. The improver gets faster as it improves.
// Population: fixed P flies with lifespan Lf; a dead fly is replaced by a newborn. Food plays no part.
//
// Arms:
//   FULL      everything on. The almanac persists across generations.
//   FROZEN    no experiments: the almanac never changes, and flies search blind (the starting method).
//   NOINHERIT methods are not passed on: each law and refutation dies with the fly that wrote it.
//             Contemporaries still share them.
//   SHUFFLE   at the writer's death, its laws and refutations are passed on scrambled: each law becomes a
//             random wrong hypothesis for the same aspect, and each refutation lands on a random hypothesis
//             of the same aspect. The amount is the same, the content useless.
//   FEED      diagnostic only, see below.
//   WIPE      every wipeEvery ticks (T/3), the whole almanac (laws and ledger) is destroyed.
export function rng32(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
export const mix = x => { x = (x >>> 0) ^ 0x9e3779b9; x = Math.imul(x ^ x >>> 16, 0x85ebca6b); x = Math.imul(x ^ x >>> 13, 0xc2b2ae35); return (x ^ x >>> 16) >>> 0 || 1; };

export const CFG = Object.freeze({
  P: 128, Lf: 500, n: 1024, d: 8, r: 10, w: 3, pGap0: .25, eps: .1, m: 10,
  ticks: 20000, every: 25, wipeEvery: 6667,
});

export function run(seed, arm, cfg = {}) {
  const C = { ...CFG, ...cfg }, { P, n, d, r, w, m, eps } = C, G = w + 1, H = d * G * 2;
  const rWorld = rng32(mix(seed)), rBeh = rng32(mix(seed ^ 0x42454841)), rArm = rng32(mix(seed ^ 0x41524d53));
  const learn = arm !== 'FROZEN';
  const enc = (a, g, c) => (a * G + g) * 2 + c, hA = h => (h >> 1) / G | 0, hG = h => (h >> 1) % G, hC = h => h & 1;
  // Hidden truth.
  const trueH = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    const g = (i === 0 || rWorld() < C.pGap0) ? 0 : 1 + Math.floor(rWorld() * Math.min(w, i));
    trueH[i] = enc(Math.floor(rWorld() * d), g, rWorld() < .5 ? 1 : 0);
  }
  // The hive's fixed enumeration order of hypotheses per aspect (only those with g <= i exist).
  const perm = [];
  for (let i = 0; i < n; i++) {
    const hs = []; for (let h = 0; h < H; h++) if (hG(h) <= i) hs.push(h);
    for (let a = hs.length - 1; a > 0; a--) { const b = Math.floor(rWorld() * (a + 1)); [hs[a], hs[b]] = [hs[b], hs[a]]; }
    perm.push(Int32Array.from(hs));
  }
  // Almanac.
  const law = new Int32Array(n).fill(-1), lawBy = new Int32Array(n).fill(-1);
  const refBy = new Int32Array(n * H).fill(-1); // author id of the refutation, -1 = unrefuted, -2 = inherited/anonymous
  const nRef = new Int32Array(n), confH = new Int32Array(n).fill(-1), conf = new Int32Array(n);
  const usable = new Uint8Array(n); let lawVer = 0, nUsable = 0, nLaws = 0;
  const refreshUsable = () => { nUsable = 0; nLaws = 0; for (let i = 0; i < n; i++) { const h = law[i]; if (h >= 0) nLaws++; const g = h >= 0 ? hG(h) : 0; usable[i] = h >= 0 && (g === 0 || usable[i - g]) ? 1 : 0; nUsable += usable[i]; } lawVer++; };
  const setLaw = (i, h, by) => { law[i] = h; lawBy[i] = by; confH[i] = -1; conf[i] = 0; };
  const refute = (i, h, by) => { if (refBy[i * H + h] === -1) nRef[i]++; refBy[i * H + h] = by; if (nRef[i] >= perm[i].length) { for (const k of perm[i]) refBy[i * H + k] = -1; nRef[i] = 0; } };
  // Flies and puzzles.
  const idx = Int32Array.from({ length: n }, (_, i) => i);
  let nextId = 0;
  const newPuzzle = f => {
    let x = 0; for (let b = 0; b < d; b++) if (rBeh() < .5) x |= 1 << b;
    f.x = x; for (let k = 0; k < r; k++) { const j = k + Math.floor(rBeh() * (n - k)); const t = idx[k]; idx[k] = idx[j]; idx[j] = t; f.mask[k] = idx[k]; }
    for (let i = 0; i < n; i++) { const h = trueH[i], g = hG(h); f.y[i] = ((x >> hA(h)) & 1) ^ hC(h) ^ (g ? f.y[i - g] : 0); }
    f.ver = -1;
  };
  const newFly = age => { const f = { id: nextId++, age, x: 0, mask: new Int32Array(r), y: new Uint8Array(n), pred: new Uint8Array(n), prob: 0, ver: -1 }; newPuzzle(f); return f; };
  const flies = []; for (let k = 0; k < P; k++) flies.push(newFly(Math.floor(rBeh() * C.Lf)));
  const predict = f => {
    for (let i = 0; i < n; i++) if (usable[i]) { const h = law[i], g = hG(h); f.pred[i] = ((f.x >> hA(h)) & 1) ^ hC(h) ^ (g ? f.pred[i - g] : 0); }
    let p = 1; for (let k = 0; k < r; k++) { const i = f.mask[k]; p *= usable[i] ? (f.pred[i] === f.y[i] ? 1 - eps / 2 : eps / 2) : .5; }
    f.prob = p; f.ver = lawVer;
  };
  // Experiment: the solved puzzle tests the hive's candidate for aspect i.
  const testable = (f, i, h) => { const g = hG(h); return g === 0 || usable[i - g] === 1; };
  const valueOf = (f, i, h) => { const g = hG(h); return ((f.x >> hA(h)) & 1) ^ hC(h) ^ (g ? f.pred[i - g] : 0); };
  let changed = false;
  const experiment = f => {
    for (let k = 0; k < r; k++) {
      const i = f.mask[k];
      if (law[i] >= 0) {
        if (usable[i] && f.pred[i] !== f.y[i]) { refute(i, law[i], f.id); setLaw(i, -1, -1); changed = true; }
        continue;
      }
      let cand = -1; for (const h of perm[i]) if (refBy[i * H + h] === -1 && testable(f, i, h)) { cand = h; break; }
      if (cand < 0) continue;
      if (confH[i] !== cand) { confH[i] = cand; conf[i] = 0; }
      if (valueOf(f, i, cand) !== f.y[i]) { refute(i, cand, f.id); confH[i] = -1; conf[i] = 0; }
      else if (++conf[i] >= m) { setLaw(i, cand, f.id); changed = true; }
    }
  };
  const onDeath = id => {
    if (arm !== 'NOINHERIT' && arm !== 'SHUFFLE') return;
    for (let i = 0; i < n; i++) {
      if (lawBy[i] === id) {
        if (arm === 'NOINHERIT') setLaw(i, -1, -1);
        else { const ps = perm[i]; let h; do h = ps[Math.floor(rArm() * ps.length)]; while (h === trueH[i] && ps.length > 1); setLaw(i, h, -2); }
        changed = true;
      }
      for (const h of perm[i]) if (refBy[i * H + h] === id) {
        refBy[i * H + h] = -1; nRef[i]--;
        if (arm === 'SHUFFLE') { const ps = perm[i]; const h2 = ps[Math.floor(rArm() * ps.length)]; refute(i, h2, -2); }
      }
    }
  };
  // FEED (diagnostic, not a gated control): experiments arrive from a fixed external stream at the blind solve
  // rate (P * 2^-r per tick), not from the hive's own solves. Methods still accumulate, but better methods
  // do not speed up the experiments that find methods. Uses its own RNG so the flies' stream is unchanged.
  const rFeed = rng32(mix(seed ^ 0x46454544)), feedP = 2 ** -r, oracle = arm === 'FEED' ? newFly(0) : null;
  refreshUsable();
  const traj = [], dep = new Int32Array(n); let disc = 0;
  for (let t = 1; t <= C.ticks; t++) {
    if (arm === 'WIPE' && t % C.wipeEvery === 0) { law.fill(-1); lawBy.fill(-1); refBy.fill(-1); nRef.fill(0); confH.fill(-1); conf.fill(0); changed = true; }
    if (changed) { refreshUsable(); changed = false; }
    if (arm === 'FEED') for (let k = 0; k < P; k++) if (rFeed() < feedP) { predict(oracle); experiment(oracle); if (changed) { refreshUsable(); changed = false; } newPuzzle(oracle); }
    for (let k = 0; k < P; k++) {
      const f = flies[k];
      if (f.ver !== lawVer) predict(f);
      if (rBeh() < f.prob) {
        disc++;
        if (learn && arm !== 'FEED') { experiment(f); if (changed) { refreshUsable(); changed = false; } }
        newPuzzle(f);
      }
      if (++f.age >= C.Lf) { onDeath(f.id); if (changed) { refreshUsable(); changed = false; } flies[k] = newFly(0); }
    }
    if (t % C.every === 0) {
      let rf = 0; for (let i = 0; i < n; i++) rf += nRef[i];
      let depth = 0; for (let i = 0; i < n; i++) { if (!usable[i]) { dep[i] = 0; continue; } const g = hG(law[i]); dep[i] = g ? dep[i - g] + 1 : 1; if (dep[i] > depth) depth = dep[i]; }
      traj.push({ t, cap: disc, laws: nLaws, usable: nUsable, depth, correct: law.reduce((a, h, i) => a + (h === trueH[i] && usable[i] ? 1 : 0), 0), refuted: rf });
    }
  }
  // Diagnostic: usable laws whose predictions differ from the truth on some feature vector (functionally wrong).
  let wrong = 0; const yt = new Uint8Array(n), yp = new Uint8Array(n), bad = new Uint8Array(n);
  for (let x = 0; x < 1 << d; x++) for (let i = 0; i < n; i++) {
    const h = trueH[i], g = hG(h); yt[i] = ((x >> hA(h)) & 1) ^ hC(h) ^ (g ? yt[i - g] : 0);
    if (usable[i]) { const q = law[i], gq = hG(q); yp[i] = ((x >> hA(q)) & 1) ^ hC(q) ^ (gq ? yp[i - gq] : 0); if (yp[i] !== yt[i]) bad[i] = 1; }
  }
  for (let i = 0; i < n; i++) wrong += bad[i];
  return { seed, arm, traj, discoveries: disc, n, wrongUsable: wrong };
}
