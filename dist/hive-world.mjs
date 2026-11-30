// VIEWER COPY of planet/design-c/world.mjs (registered design C), with an optional onSnap hook for the 3D
// microverse. Not evidence; the registered code is planet/design-c/world.mjs.
// Afterwing Planet, design C: "The Written Hive". Flies build a library and a language to read it.
//
// Nature. The hive has M crafts. Craft c is an open-ended ladder of techniques. Technique L of
// craft c is one hidden symbol out of A, found by trial and error. You can only try for technique
// L+1 if you hold techniques 1..L in your head (a recipe builds on the ones before it).
// Built world (the library). When a fly discovers technique L+1, it writes it as raw comb cell L+1
// on top of comb cell L. Comb cells persist after their writer dies. Every raw cell yields phi food
// per tick: techniques feed the hive, and population follows food.
// Reading. A newborn knows nothing. To reach the frontier, it reads the comb, one chunk per r ticks,
// into a head that holds at most Hcap chunks. Lifespan is Lf ticks. Reading raw cells one by one has
// a cost linear in L (the burden of knowledge), and that alone would cap the frontier near Lf/r.
// Language (the flies' invention). A fly holding B aligned chunks of tier j (raw cells are tier 0)
// can coin a summary: a tier-(j+1) comb cell built physically on top of those cells, plus a new
// arbitrary word (key) that unlocks it. A fly that knows the word reads the whole block of B^(j+1)
// techniques in one chunk. A fly that reads the block chunk by chunk while the summary stands learns
// the word by association, and compresses its head.
// Inheritance (teaching). A child is taught its parent's vocabulary (word -> comb position). It is
// not given the parent's techniques. Those live only in heads and on the comb. With words, a
// newborn reads L techniques in O(log_B L) chunks.
// Coining happens at the frontier or, mid-read, wherever a reader holds B aligned chunks with no
// summary above them (so a missed summary is a repairable hole, not a permanent one).
// Capability C(t): the mean comb level (raw cells) over crafts (one hive, so the slots are crafts).
//
// Arms:
//   FULL      everything on.
//   NOLEARN   heads never change after birth: no reading, no trial memory, no word learning, no coining.
//             (A lucky guess can still be written to the comb.)
//   NOINHERIT children start with an empty vocabulary.
//   SHUFFLE   children get the parent's words permuted across the parent's comb positions: the same
//             number of words, with their meaning destroyed. A wrong word costs a wasted read.
//   WIPE      every wipeEvery ticks, all comb cells (raw and summary) are destroyed. Summaries sit on
//             raw cells, so nothing in the library survives. Heads survive.
export function rng32(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
export const mix = x => { x = (x >>> 0) ^ 0x9e3779b9; x = Math.imul(x ^ x >>> 16, 0x85ebca6b); x = Math.imul(x ^ x >>> 13, 0xc2b2ae35); return (x ^ x >>> 16) >>> 0 || 1; };

export const CFG = Object.freeze({
  M: 6, A: 2000, B: 4, Hcap: 24, r: 4, Lf: 400, pCoin: .05,
  F0: 100, phi: .35, pb: .02, founders: 50,
  ticks: 20000, every: 25, wipeEvery: 2000,
});

export function run(seed, arm, cfg = {}, onSnap = null, snapEvery = 50) {
  const C = { ...CFG, ...cfg }, M = C.M, B = C.B;
  const rBeh = rng32(mix(seed)), rArm = rng32(mix(seed ^ 0x41524d53)), rSearch = rng32(mix(seed ^ 0x53524348));
  const learn = arm !== 'NOLEARN';
  const POW = [1]; for (let j = 1; j < 12; j++) POW.push(POW[j - 1] * B);
  const posKey = (c, j, b) => (c * 16 + j) * 1e7 + b;
  // Comb: K[c] raw cells; summ[c][j] = Map(block -> key) for tier j >= 1.
  const K = new Int32Array(M);
  let summ = [...Array(M)].map(() => [...Array(12)].map(() => new Map()));
  let nextKey = 1;
  // Fly: { age, c, vocab, own, chunks:[tier,...], pos, busy, tries }
  const newFly = (vocab, own) => ({ age: 0, c: Math.floor(rBeh() * M), vocab, own, chunks: [], pos: 0, busy: 0, tries: 0 });
  const vset = (f, k, v) => { if (!f.own) { f.vocab = new Map(f.vocab); f.own = true; } f.vocab.set(k, v); };
  const vdel = (f, k) => { if (!f.own) { f.vocab = new Map(f.vocab); f.own = true; } f.vocab.delete(k); };
  let flies = []; for (let i = 0; i < C.founders; i++) flies.push(newFly(new Map(), true));
  const traj = []; let discoveries = 0, coins = 0, reads = 0, summaryReads = 0, wrongReads = 0, wipes = 0;

  // Compress the head's tail: B aligned chunks of tier j under an existing tier-(j+1) summary.
  function compress(f) {
    for (;;) {
      const ch = f.chunks, n = ch.length; if (n < B) return;
      const j = ch[n - 1]; let same = true; for (let i = 2; i <= B; i++) if (ch[n - i] !== j) { same = false; break; }
      if (!same) return;
      const start = f.pos - POW[j + 1]; if (start % POW[j + 1] !== 0) return;
      const key = summ[f.c][j + 1].get(start / POW[j + 1]); if (!key) return;
      vset(f, posKey(f.c, j + 1, start / POW[j + 1]), key); // association (or already known)
      ch.length = n - B; ch.push(j + 1);
    }
  }
  function canCoin(f) {
    const ch = f.chunks, n = ch.length; if (n < B) return -1;
    const j = ch[n - 1]; for (let i = 2; i <= B; i++) if (ch[n - i] !== j) return -1;
    const start = f.pos - POW[j + 1]; if (start % POW[j + 1] !== 0 || j + 1 >= 12) return -1;
    if (summ[f.c][j + 1].has(start / POW[j + 1])) return -1;
    return j;
  }

  for (let t = 1; t <= C.ticks; t++) {
    if (arm === 'WIPE' && t % C.wipeEvery === 0) { K.fill(0); summ = [...Array(M)].map(() => [...Array(12)].map(() => new Map())); wipes++; }
    for (const f of flies) {
      f.age++;
      if (f.busy > 0) { f.busy--; continue; }
      const c = f.c;
      if (f.pos > K[c]) { f.chunks.length = 0; f.pos = 0; f.tries = 0; } // the comb it stood on is gone
      if (f.pos < K[c]) {
        if (!learn) continue;
        // a reader holding B aligned unsummarised chunks may write the missing summary (patching holes)
        const jr = canCoin(f);
        if (jr >= 0 && rBeh() < C.pCoin) {
          const start = f.pos - POW[jr + 1], b = start / POW[jr + 1], key = nextKey++;
          summ[c][jr + 1].set(b, key); vset(f, posKey(c, jr + 1, b), key); coins++;
          compress(f); continue;
        }
        // read the largest chunk it can
        let done = false;
        for (let j = 11; j >= 1 && !done; j--) {
          const span = POW[j]; if (f.pos % span !== 0 || f.pos + span > K[c]) continue;
          const b = f.pos / span, key = summ[c][j].get(b); if (!key) continue;
          const mine = f.vocab.get(posKey(c, j, b)); if (mine === undefined) continue;
          if (mine !== key) { vdel(f, posKey(c, j, b)); f.busy = C.r - 1; wrongReads++; done = true; break; }
          if (f.chunks.length >= C.Hcap) { done = true; break; }
          f.chunks.push(j); f.pos += span; f.busy = C.r - 1; reads++; summaryReads++; done = true;
        }
        if (!done) {
          if (f.chunks.length >= C.Hcap) continue; // head full: stuck
          f.chunks.push(0); f.pos++; f.busy = C.r - 1; reads++;
        }
        compress(f); f.tries = 0;
        continue;
      }
      // at the frontier
      const j = learn ? canCoin(f) : -1;
      if (j >= 0 && rBeh() < C.pCoin) {
        const start = f.pos - POW[j + 1], b = start / POW[j + 1], key = nextKey++;
        summ[c][j + 1].set(b, key); vset(f, posKey(c, j + 1, b), key); coins++;
        compress(f); continue;
      }
      const p = learn ? 1 / (C.A - Math.min(f.tries, C.A - 1)) : 1 / C.A;
      if (learn) f.tries++;
      if (rSearch() < p) {
        K[c]++; discoveries++; f.tries = 0;
        if (learn && f.chunks.length < C.Hcap) { f.chunks.push(0); f.pos++; compress(f); }
      }
    }
    // food, death, birth
    let food = C.F0; for (let c = 0; c < M; c++) food += C.phi * K[c];
    const P = flies.length, kill = P > food ? (P - food) / P * .1 : 0;
    const keep = [];
    for (const f of flies) if (f.age < C.Lf && !(kill && rBeh() < kill)) keep.push(f);
    flies = keep;
    const P2 = flies.length;
    if (P2 > 0 && P2 < food) {
      const exp = C.pb * P2 * (1 - P2 / food); let nb = Math.floor(exp) + (rBeh() < exp - Math.floor(exp) ? 1 : 0);
      for (let i = 0; i < nb; i++) {
        const par = flies[Math.floor(rBeh() * P2)];
        let child;
        if (arm === 'NOINHERIT') child = newFly(new Map(), true);
        else if (arm === 'SHUFFLE') {
          const ks = [...par.vocab.keys()], vs = [...par.vocab.values()];
          for (let a = vs.length - 1; a > 0; a--) { const b = Math.floor(rArm() * (a + 1)); [vs[a], vs[b]] = [vs[b], vs[a]]; }
          const m = new Map(); for (let a = 0; a < ks.length; a++) m.set(ks[a], vs[a]); child = newFly(m, true);
        } else { par.own = false; child = newFly(par.vocab, false); }
        flies.push(child);
      }
    }
    if (!flies.length) for (let i = 0; i < 10; i++) flies.push(newFly(new Map(), true));
    if (onSnap && t % snapEvery === 0) {
      const tiers = []; for (let c = 0; c < M; c++) { let n = 0; for (let j = 1; j < 12; j++) n += summ[c][j].size; tiers.push(n); }
      const fl = []; const step = Math.max(1, Math.floor(flies.length / 400)); for (let i = 0; i < flies.length; i += step) fl.push([flies[i].c, flies[i].pos, flies[i].pos >= K[flies[i].c] ? 1 : 0]);
      onSnap({ t, K: Array.from(K), tiers, flies: fl, pop: flies.length });
    }
    if (t % C.every === 0) {
      let s = 0; for (let c = 0; c < M; c++) s += K[c];
      let vs = 0, ch = 0, front = 0, stuck = 0; for (const f of flies) { vs += f.vocab.size; ch += f.chunks.length; if (f.pos >= K[f.c]) front++; else if (f.chunks.length >= C.Hcap) stuck++; }
      traj.push({ t, cap: s / M, pop: flies.length, vocab: flies.length ? vs / flies.length : 0, chunks: flies.length ? ch / flies.length : 0, front, stuck });
    }
  }
  return { seed, arm, traj, discoveries, coins, reads, summaryReads, wrongReads, wipes };
}

// Pre-registered measures (definitions.md).
export function measures(traj, T) {
  const w = T / 12;
  const sm = t => { if (t <= 0) return 0; const xs = traj.filter(p => p.t > t - w && p.t <= t); return xs.reduce((a, p) => a + p.cap, 0) / xs.length; };
  const curve = [1, 2, 3, 4, 5, 6].map(i => sm(i * T / 6));
  const G1 = sm(T / 3) - 0, G3 = sm(T) - sm(2 * T / 3), G5 = sm(T) - sm(4 * T / 5), fin = sm(T);
  return { curve, G1, G3, G5, fin, accel: G3 > G1, plateau: G5 < .1 * fin };
}
