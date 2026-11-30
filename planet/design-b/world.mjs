// Afterwing Planet, design B: combinatorial invention (the adjacent possible).
//
// World. N x N torus. Each cell holds up to S artifact instances (physical objects). Instances wear out
// (each one vanishes with probability 1/life per tick), so the built world persists for many fly
// lifetimes but must be maintained. Primitive artifacts (P kinds, e.g. stone, fibre) appear at random
// cells; every other artifact type was invented by a fly.
// Hidden combination rules, drawn per world. Every type has a visible kind (class, one of K). Combining
// two types a,b (unordered) works iff kindMatrix[kind a][kind b] (a per-world symmetric K x K mask) and a
// per-world hash gate on (a,b). The first working combination of (a,b) invents a NEW type whose kind is
// drawn by hash; afterwards (a,b) always makes that type. So each new type enlarges the space of pairs.
// Physical presence. A fly can only combine types that have an instance within radius R of it, and the
// product is placed in a free slot within R. A type's instances exist only if someone keeps making them.
// Know-how (the flies' own learning, trial and error). Each fly has
//   - a recipe book of triples (product c, ingredient a, ingredient b) it has seen work;
//   - a kind-pair estimate W[ka][kb] (success/fail counts) that guides which new pairs to try.
// Each tick a fly either reproduces a recipe from its book whose ingredients are at hand and whose
// product is not (maintenance), or tries the most promising untried-looking local pair (exploration).
// A success adds the triple to the book; a failure updates W and drops a wrong book entry.
// Inheritance. A child copies its parent's book and W.
// Population. Fixed size: each fly lives maxAge ticks, then a random living fly within reach (else any)
// gives birth in its place.
// Capability C(t): distinct invented types with >= 1 instance present at t.
//
// Arms: FULL | NOLEARN (book and W never update) | NOINHERIT (child starts with empty book, prior W) |
// SHUFFLE (child gets the same number of triples and the same W counts, but the triples' ingredients are
// mapped through a random permutation of existing types, and W's kinds through a random permutation) |
// WIPE (every invented instance is destroyed every wipeEvery ticks; primitives stay).
export function rng32(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
export const mix = x => { x = (x >>> 0) ^ 0x9e3779b9; x = Math.imul(x ^ x >>> 16, 0x85ebca6b); x = Math.imul(x ^ x >>> 13, 0xc2b2ae35); return (x ^ x >>> 16) >>> 0 || 1; };

export const CFG = Object.freeze({
  // Resized after the smoke run (64x64x4 world hit its slot capacity): 128x128 cells x 8 slots = 131072 slots,
  // with fly count, primitive supply and birth cap scaled by area so densities match the 64x64 world.
  N: 128, S: 8, R: 2, P: 10, K: 8, kindDensity: .5, gate: .17,
  ticks: 24000, every: 800, pop: 400, beta: .3, birthRate: .05, maxBirths: 80, maxAge: 600, life: 1500, spawn: 12,
  pMaint: .5, pAct: .05, cand: 6, explore: 1, wipeEvery: 2000, maxTypes: 1 << 20,
});

export function run(seed, arm, cfg = {}) {
  const C = { ...CFG, ...cfg }, N = C.N, NN = N * N, S = C.S, K = C.K;
  const rWorld = rng32(mix(seed ^ 0x504c414e)), rBeh = rng32(mix(seed)), rArm = rng32(mix(seed ^ 0x41524d53));
  const wseed = mix(seed ^ 0x48494444);
  const kindMat = new Uint8Array(K * K);
  for (let a = 0; a < K; a++) for (let b = a; b < K; b++) kindMat[a * K + b] = kindMat[b * K + a] = rWorld() < C.kindDensity ? 1 : 0;
  const pairKey = (a, b) => a < b ? a * C.maxTypes + b : b * C.maxTypes + a;
  const h2 = (a, b) => { const lo = a < b ? a : b, hi = a < b ? b : a; return mix(mix(wseed ^ lo) ^ Math.imul(hi, 0x27d4eb2d)); };

  // types
  const kind = [], depth = [], present = [], born = []; let nTypes = 0;
  const addType = (k, d, t) => { kind.push(k); depth.push(d); present.push(0); born.push(t); return nTypes++; };
  for (let p = 0; p < C.P; p++) addType(p % K, 0, 0);
  const registry = new Map(); // pairKey -> product type, or -1 if known to fail (world fact, not fly knowledge)
  let capability = 0;
  const combine = (a, b, t) => { // the world's answer: product type or -1
    const key = pairKey(a, b); const r = registry.get(key); if (r !== undefined) return r;
    let out = -1;
    if (a !== b && kindMat[kind[a] * K + kind[b]] && (Math.max(a, b) < C.P || (h2(a, b) / 4294967296) < C.gate)) out = addType(h2(a, b) % K, 1 + Math.max(depth[a], depth[b]), t);
    registry.set(key, out); return out;
  };

  const slot = new Int32Array(NN * S).fill(-1), slotBorn = new Int32Array(NN * S);
  let filled = 0;
  const put = (s, ty, t) => { slot[s] = ty; slotBorn[s] = t; filled++; if (present[ty]++ === 0 && ty >= C.P) capability++; };
  const clear = s => { const ty = slot[s]; if (ty < 0) return; slot[s] = -1; filled--; if (--present[ty] === 0 && ty >= C.P) capability--; };
  const idx = (x, y) => ((y + N) % N) * N + ((x + N) % N);
  const OFF = []; for (let dy = -C.R; dy <= C.R; dy++) for (let dx = -C.R; dx <= C.R; dx++) if (dx * dx + dy * dy <= C.R * C.R) OFF.push([dx, dy]);

  const newFly = (x, y, book, W) => ({ x, y, age: 0, book, W });
  const priorW = () => new Float32Array(2 * K * K).fill(1);
  let flies = [];
  for (let i = 0; i < C.pop; i++) flies.push(newFly(Math.floor(rBeh() * N), Math.floor(rBeh() * N), [], priorW()));
  for (let i = 0; i < NN / 2; i++) { const s = Math.floor(rWorld() * NN) * S; if (slot[s] < 0) put(s, Math.floor(rWorld() * C.P), 0); }

  const seen = new Int32Array(C.maxTypes); let stamp = 0;
  const local = [], freeSlots = [];
  const traj = [{ t: 0, C: 0 }];
  let maxFilled = 0;
  let inventions = 0, makes = 0, inputsPrebuilt = 0, inputsTotal = 0, fails = 0;

  for (let t = 1; t <= C.ticks; t++) {
    if (arm === 'WIPE' && t > 1 && t % C.wipeEvery === 1) for (let s = 0; s < NN * S; s++) if (slot[s] >= C.P) clear(s);
    // wear and primitive supply
    let nd = NN * S / C.life; while (nd > 0) { if (nd >= 1 || rWorld() < nd) clear(Math.floor(rWorld() * NN * S)); nd--; }
    let ns = C.spawn; while (ns > 0) { if (ns >= 1 || rWorld() < ns) { const s = Math.floor(rWorld() * NN) * S + Math.floor(rWorld() * S); if (slot[s] < 0) put(s, Math.floor(rWorld() * C.P), t); } ns--; }

    for (let fi = 0; fi < flies.length; fi++) {
      const f = flies[fi];
      const d = Math.floor(rBeh() * 5); if (d === 1) f.x = (f.x + 1) % N; else if (d === 2) f.x = (f.x + N - 1) % N; else if (d === 3) f.y = (f.y + 1) % N; else if (d === 4) f.y = (f.y + N - 1) % N;
      f.age++; if (rBeh() >= C.pAct) continue;
      // perceive
      stamp++; local.length = 0; freeSlots.length = 0;
      for (const [dx, dy] of OFF) { const c = idx(f.x + dx, f.y + dy) * S; for (let k = 0; k < S; k++) { const ty = slot[c + k]; if (ty < 0) freeSlots.push(c + k); else if (seen[ty] !== stamp) { seen[ty] = stamp; local.push(ty); } } }
      if (!freeSlots.length || local.length < 2) continue;
      let a = -1, b = -1, fromBook = -1;
      if (f.book.length && rBeh() < C.pMaint) {
        for (let tr = 0; tr < 8; tr++) {
          const j = Math.floor(rBeh() * f.book.length / 3) * 3, c = f.book[j];
          if (seen[f.book[j + 1]] === stamp && seen[f.book[j + 2]] === stamp && !(c < nTypes && seen[c] === stamp)) { a = f.book[j + 1]; b = f.book[j + 2]; fromBook = j; break; }
        }
      }
      if (a < 0) { // explore: best of a few random local pairs under W (Thompson-lite)
        let best = -1;
        for (let tr = 0; tr < C.cand; tr++) {
          const x = local[Math.floor(rBeh() * local.length)], y = local[Math.floor(rBeh() * local.length)]; if (x === y) continue;
          const kk = kind[x] * K + kind[y], s1 = f.W[2 * kk], s0 = f.W[2 * kk + 1];
          const sc = s1 / (s1 + s0) + C.explore * (rBeh() - .5) / Math.sqrt(s1 + s0);
          if (sc > best) { best = sc; a = x; b = y; }
        }
        if (a < 0) continue;
      }
      const before = nTypes, out = combine(a, b, t);
      const learn = arm !== 'NOLEARN';
      const kk = kind[a] * K + kind[b], kk2 = kind[b] * K + kind[a];
      if (out >= 0) {
        put(freeSlots[Math.floor(rBeh() * freeSlots.length)], out, t); makes++;
        if (nTypes > before) { inventions++; const fb = t - f.age; for (const q of [a, b]) if (q >= C.P) { inputsTotal++; if (born[q] < fb) inputsPrebuilt++; } } // prereg addendum: invented inputs only
        if (learn) {
          if (fromBook >= 0) f.book[fromBook] = out; else { let has = false; for (let j = 0; j < f.book.length; j += 3) if (f.book[j] === out) { has = true; break; } if (!has) f.book.push(out, a, b); }
          f.W[2 * kk]++; if (kk2 !== kk) f.W[2 * kk2]++;
        }
      } else {
        fails++;
        if (learn) {
          f.W[2 * kk + 1]++; if (kk2 !== kk) f.W[2 * kk2 + 1]++;
          if (fromBook >= 0) { const L = f.book.length - 3; for (let q = 0; q < 3; q++) f.book[fromBook + q] = f.book[L + q]; f.book.length = L; }
        }
      }
    }
    // deaths by age; births refill toward the carrying capacity, which grows with the built world
    for (let fi = flies.length - 1; fi >= 0; fi--) if (flies[fi].age >= C.maxAge) { flies[fi] = flies[flies.length - 1]; flies.pop(); }
    const target = C.pop + C.beta * capability; let nb = Math.min(C.maxBirths, (target - flies.length) * C.birthRate);
    while (nb > 0 && flies.length) {
      if (nb < 1 && rBeh() >= nb) break; nb--;
      const p = flies[Math.floor(rBeh() * flies.length)];
      let book, W;
      if (arm === 'NOINHERIT') { book = []; W = priorW(); }
      else if (arm === 'SHUFFLE') {
        const perm = new Int32Array(nTypes); for (let i = 0; i < nTypes; i++) perm[i] = i; for (let i = nTypes - 1; i > 0; i--) { const j = Math.floor(rArm() * (i + 1)); const tmp = perm[i]; perm[i] = perm[j]; perm[j] = tmp; }
        book = p.book.slice(); for (let j = 0; j < book.length; j += 3) { book[j + 1] = perm[book[j + 1]]; book[j + 2] = perm[book[j + 2]]; book[j] = nTypes; } // product unknown: never blocks
        const kp = [...Array(K).keys()]; for (let i = K - 1; i > 0; i--) { const j = Math.floor(rArm() * (i + 1)); [kp[i], kp[j]] = [kp[j], kp[i]]; }
        W = new Float32Array(2 * K * K); for (let x = 0; x < K; x++) for (let y = 0; y < K; y++) { const s0 = 2 * (x * K + y), d2 = 2 * (kp[x] * K + kp[y]); W[d2] = p.W[s0]; W[d2 + 1] = p.W[s0 + 1]; }
      } else { book = p.book.slice(); W = Float32Array.from(p.W); }
      flies.push(newFly(p.x, p.y, book, W));
    }
    if (!flies.length) for (let i = 0; i < 10; i++) flies.push(newFly(Math.floor(rBeh() * N), Math.floor(rBeh() * N), [], priorW()));
    if (filled > maxFilled) maxFilled = filled;
    if (t % C.every === 0) {
      let md = 0, bk = 0; for (let ty = C.P; ty < nTypes; ty++) if (present[ty] && depth[ty] > md) md = depth[ty];
      for (const f of flies) bk += f.book.length / 3;
      traj.push({ t, C: capability, pop: flies.length, types: nTypes - C.P, maxDepth: md, book: +(bk / flies.length).toFixed(1), filled });
    }
  }
  return { seed, arm, traj, inventions, makes, fails, prebuiltFrac: inputsTotal ? inputsPrebuilt / inputsTotal : 0, maxFillFrac: maxFilled / (NN * S), final: traj[traj.length - 1] };
}

if (process.argv[1] && process.argv[1].endsWith('world.mjs')) {
  const seed = +(process.argv[2] || 7201), arm = process.argv[3] || 'FULL';
  const t0 = Date.now(); const r = run(seed, arm);
  console.log(JSON.stringify({ ...r, ms: Date.now() - t0 }));
}
