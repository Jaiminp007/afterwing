// Afterwing Planet, design F2: "The Context-Routed Foundry" (RSI-3).
// Separates knowledge (bounded set M of nonlinear Boolean modules) from the learned decision policy pi
// (per-context module prioritization and context-guided triple composition). All live arms run on one
// exogenous chronological tape of opaque task handles, observable contexts, inputs, and labels.
export function rng32(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
export const mix = x => {
  x = (x >>> 0) ^ 0x9e3779b9;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return (x ^ (x >>> 16)) >>> 0 || 1;
};

export const D = 10, N_IN = 1 << D, W = N_IN >> 5; // 10 bits, 1024 inputs, 32 Uint32 words

const pop32 = x => {
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
};
const distTT = (a, b) => { let s = 0; for (let i = 0; i < W; i++) s += pop32(a[i] ^ b[i]); return s / N_IN; };
const onesTT = a => { let s = 0; for (let i = 0; i < W; i++) s += pop32(a[i]); return s / N_IN; };
export const eqTT = (a, b) => { for (let i = 0; i < W; i++) if (a[i] !== b[i]) return false; return true; };
export const ttKey = tt => { let s = ''; for (let i = 0; i < W; i++) s += tt[i].toString(16).padStart(8, '0'); return s; };

export const X_TT = Array.from({ length: D }, (_, b) => {
  const a = new Uint32Array(W);
  for (let x = 0; x < N_IN; x++) if ((x >> b) & 1) a[x >> 5] |= 1 << (x & 31);
  return a;
});
export const BASE_MODS = X_TT.map((tt, b) => ({ lvl: 0, hid: b + 1, tt }));

// Canonical order-invariant nonlinear combinator: MUX(w, ~v, u) = (w & ~v) | (~w & u).
export function comb(a, b, c) {
  let s0 = a, s1 = b, s2 = c, t;
  if (s0.hid > s1.hid) { t = s0; s0 = s1; s1 = t; }
  if (s1.hid > s2.hid) { t = s1; s1 = s2; s2 = t; }
  if (s0.hid > s1.hid) { t = s0; s0 = s1; s1 = t; }
  const h = mix(Math.imul(s0.hid, 73856093) ^ Math.imul(s1.hid, 19349663) ^ Math.imul(s2.hid, 83492791));
  const r = h % 3;
  const u = (r === 0 ? s0 : r === 1 ? s1 : s2).tt;
  const v = (r === 0 ? s1 : r === 1 ? s2 : s0).tt;
  const w = (r === 0 ? s2 : r === 1 ? s0 : s1).tt;
  const tt = new Uint32Array(W);
  for (let i = 0; i < W; i++) tt[i] = ((w[i] & ~v[i]) | (~w[i] & u[i])) >>> 0;
  const lvl = (s0.lvl > s1.lvl ? (s0.lvl > s2.lvl ? s0.lvl : s2.lvl) : (s1.lvl > s2.lvl ? s1.lvl : s2.lvl)) + 1;
  return { lvl, hid: h, tt };
}

export const ALL_L1 = [];
const L1_IDX = new Map();
for (let i = 0; i < D; i++)
  for (let j = i + 1; j < D; j++)
    for (let l = j + 1; l < D; l++) {
      L1_IDX.set((i << 8) | (j << 4) | l, ALL_L1.length);
      ALL_L1.push(comb(BASE_MODS[i], BASE_MODS[j], BASE_MODS[l]));
    }
const l1Index = (i, j, l) => L1_IDX.get((i << 8) | (j << 4) | l);

// 175 linear masks (1..3 bits) -> 350 affine residuals.
const LIN_MASKS = [];
for (let i = 0; i < D; i++) LIN_MASKS.push(1 << i);
for (let i = 0; i < D; i++) for (let j = i + 1; j < D; j++) LIN_MASKS.push((1 << i) | (1 << j));
for (let i = 0; i < D; i++) for (let j = i + 1; j < D; j++) for (let l = j + 1; l < D; l++) LIN_MASKS.push((1 << i) | (1 << j) | (1 << l));
export const N_RES = LIN_MASKS.length * 2; // 350
const RW = Math.ceil(N_RES / 32); // 11 Uint32 words
const LAST_MASK = ((1 << (N_RES - (RW - 1) * 32)) - 1) >>> 0;

const LINS_TT = [new Uint32Array(W), ...LIN_MASKS.slice(0, 55).map(mask => {
  const a = new Uint32Array(W);
  for (let x = 0; x < N_IN; x++) if (pop32(x & mask) & 1) a[x >> 5] |= 1 << (x & 31);
  return a;
})];
export const RES_TT = Array.from({ length: N_RES }, (_, idx) => {
  const mask = LIN_MASKS[idx >> 1], c = idx & 1;
  const a = new Uint32Array(W);
  for (let x = 0; x < N_IN; x++) if (((pop32(x & mask) ^ c) & 1)) a[x >> 5] |= 1 << (x & 31);
  return a;
});

const MASK0 = new Uint32Array(N_IN * RW), MASK1 = new Uint32Array(N_IN * RW);
for (let x = 0; x < N_IN; x++) {
  const base = x * RW;
  for (let idx = 0; idx < N_RES; idx++) {
    const bit = (pop32(x & LIN_MASKS[idx >> 1]) ^ (idx & 1)) & 1;
    if (bit) MASK1[base + (idx >> 5)] |= 1 << (idx & 31);
    else MASK0[base + (idx >> 5)] |= 1 << (idx & 31);
  }
}
const firstBitArr = arr => {
  for (let w = 0; w < RW; w++) {
    const v = arr[w];
    if (v) return (w << 5) + (Math.clz32(v & -v) ^ 31);
  }
  return -1;
};

export const CFG = Object.freeze({
  P: 32,                // fixed population
  C: 6,                 // observable task contexts
  L: 4,                 // hierarchical levels (L1..L4)
  K1: 20,               // Level-1 world module pool (each context uses Kctx)
  Kctx: 5,              // active modules per (context, level) -> 20 per ctx, 110 total
  W_task: 96,           // ticks per episode (5 full batches fit cleanly with mConf=24)
  E: 162,               // total episodes (divisible by 6: 54/third, 27/sixth; T = 15552)
  LfEp: 6,              // lifespan in episodes (Lf = 576 ticks; exact episode boundaries)
  B: 5,                 // parallel candidate slots per label (4 batches = 20 slots)
  Lmax: 120,            // bounded library capacity (>= 110 world modules)
  unmatchedLibCap: 10,  // Stage 1b prefix (2 batches) before Stage 2b blind compositions
  compCap: 15,          // max Stage-2a policy-guided compositional proposals per task
  blindCompCap: 5,      // max Stage-2b blind compositional proposals per task (1 batch)
  explorePrefix: 10,    // Stage-3a L1 exploration prefix (2 batches) before Stage 1c remainder of M
  exploreCap: 48,       // total Stage-3 base L1 proposals per task
  mConf: 24,            // consecutive matches after unique residual survival to certify
  qTour: 2,             // tournament size per mentor pick
  probeLawEp: 16,       // episodes per fly in PROBE_LAW (512 fresh tasks per checkpoint)
  probeAcqTrainEp: 24,  // Phase-1 training episodes in PROBE_ACQ (768 fresh L3-L4 tasks)
  probeAcqEvalEp: 16,   // Phase-2 held-out exam episodes in PROBE_ACQ (512 fresh L3-L4 tasks)
  // Locked BEST-FIXED specification (BF_BATCH_L1: winner of dev seeds 1-5 menu sweep; disclosed in report.md).
  bestFixed: Object.freeze({ kind: 'L1_ENUM', exploreCap: 120, beam: 120 }),
});

const shuffleArr = (arr, rng) => {
  for (let a = arr.length - 1; a > 0; a--) {
    const b = Math.floor(rng() * (a + 1));
    const t = arr[a]; arr[a] = arr[b]; arr[b] = t;
  }
};

// Generate per-world hidden context-to-module hierarchy.
export function buildWorld(seed, C = CFG.C, L = CFG.L, K1 = CFG.K1, Kctx = CFG.Kctx) {
  const rWorld = rng32(mix(seed));
  const tmp = new Uint32Array(W);
  for (let attempt = 0; attempt < 200; attempt++) {
    const all = [], allByHid = new Map();
    const okMod = tt => {
      if (Math.abs(onesTT(tt) - 0.5) > 0.18) return false;
      for (const lin of LINS_TT) { const d = distTT(tt, lin); if (Math.min(d, 1 - d) < 0.12) return false; }
      for (const prev of all) {
        for (let i = 0; i < W; i++) tmp[i] = tt[i] ^ prev.tt[i];
        for (const lin of LINS_TT) { const d = distTT(tmp, lin); if (Math.min(d, 1 - d) < 0.12) return false; }
      }
      return true;
    };
    const l1PoolIdx = Array.from({ length: ALL_L1.length }, (_, i) => i);
    shuffleArr(l1PoolIdx, rWorld);
    const l1Pool = [];
    for (const idx of l1PoolIdx) {
      if (l1Pool.length >= K1) break;
      const m = ALL_L1[idx];
      if (okMod(m.tt)) { l1Pool.push(m); all.push(m); allByHid.set(m.hid, m); }
    }
    if (l1Pool.length < K1) continue;

    // Build each context's L-level hierarchy with per-context retry on L1 subset choice.
    const ctxL1 = [];
    const levelsByCtx = Array.from({ length: C }, () => []);
    const ctxTrueHids = Array.from({ length: C }, () => new Set());
    let ok = true;
    for (let c = 0; c < C && ok; c++) {
      let builtCtx = false;
      for (let cTry = 0; cTry < 80 && !builtCtx; cTry++) {
        const idxs = Array.from({ length: K1 }, (_, i) => i);
        shuffleArr(idxs, rWorld);
        const sub = idxs.slice(0, Kctx).sort((a, b) => a - b);
        let clash = false;
        for (const prev of ctxL1) {
          let inter = 0;
          for (const x of sub) if (prev.includes(x)) inter++;
          if (inter >= 3) { clash = true; break; }
        }
        if (clash) continue;

        const addedLen = all.length;
        const addedHids = [];
        const ctxLvls = [sub.map(i => l1Pool[i])];
        let cOk = true;
        for (let ell = 1; ell < L && cOk; ell++) {
          const prev = ctxLvls[ell - 1];
          const triples = [];
          for (let i = 0; i < prev.length; i++)
            for (let j = i + 1; j < prev.length; j++)
              for (let l = j + 1; l < prev.length; l++) triples.push([prev[i], prev[j], prev[l]]);
          shuffleArr(triples, rWorld);
          const next = [];
          for (const [a, b, d] of triples) {
            if (next.length >= Kctx) break;
            const m = comb(a, b, d);
            if (!allByHid.has(m.hid) && okMod(m.tt)) {
              next.push(m); all.push(m); allByHid.set(m.hid, m); addedHids.push(m.hid);
            }
          }
          if (next.length < Kctx) cOk = false;
          else ctxLvls.push(next);
        }
        if (cOk) {
          ctxL1.push(sub);
          levelsByCtx[c] = ctxLvls;
          for (const lv of ctxLvls) for (const m of lv) ctxTrueHids[c].add(m.hid);
          builtCtx = true;
        } else {
          all.length = addedLen;
          for (const h of addedHids) allByHid.delete(h);
        }
      }
      if (!builtCtx) ok = false;
    }
    if (!ok) continue;

    const trueHidSet = new Set(all.map(m => m.hid));
    const lvlByHid = new Map(all.map(m => [m.hid, m.lvl]));
    const trueByLvl = Array.from({ length: L }, () => new Set());
    for (const m of all) trueByLvl[m.lvl - 1].add(m.hid);
    return { levelsByCtx, mods: all, allByHid, trueHidSet, lvlByHid, ctxTrueHids, trueByLvl };
  }
  throw new Error(`buildWorld failed for seed ${seed}`);
}

// Exogenous chronological tape of opaque handles, contexts, inputs, and labels.
// Private truth fields live in secretEp and are never exposed to learners.
export function buildTape(seed, world, opts) {
  const { P, C, L, W_task, E, salt, allowedLevels, excludeTTs } = opts;
  const rTape = rng32(mix(seed ^ salt));
  const usedHandles = new Set();
  const lvls = allowedLevels ?? Array.from({ length: L }, (_, i) => i);
  const publicEp = Array.from({ length: E }, () => new Array(P));
  const secretEp = Array.from({ length: E }, () => new Array(P));

  for (let e = 0; e < E; e++) {
    for (let k = 0; k < P; k++) {
      let picked = null;
      for (let tries = 0; tries < 500; tries++) {
        const ctx = Math.floor(rTape() * C);
        const lvl = lvls[Math.floor(rTape() * lvls.length)];
        const mods = world.levelsByCtx[ctx][lvl];
        const mod = mods[Math.floor(rTape() * mods.length)];
        const resIdx = Math.floor(rTape() * N_RES);
        const trueTT = new Uint32Array(W);
        for (let i = 0; i < W; i++) trueTT[i] = (mod.tt[i] ^ RES_TT[resIdx][i]) >>> 0;
        const key = ttKey(trueTT);
        if (excludeTTs && excludeTTs.has(key)) continue;
        if (excludeTTs) excludeTTs.add(key);
        picked = { ctx, lvl, mod, resIdx, trueTT, key };
        break;
      }
      if (!picked) throw new Error(`buildTape exhausted distinct laws at seed=${seed}, e=${e}, k=${k}`);

      let handle = 0;
      do { handle = (Math.floor(rTape() * 0x7fffffff) + 1) >>> 0; } while (usedHandles.has(handle));
      usedHandles.add(handle);

      const xs = new Uint16Array(W_task);
      const ys = new Uint8Array(W_task);
      for (let s = 0; s < W_task; s++) {
        const x = Math.floor(rTape() * N_IN);
        xs[s] = x;
        ys[s] = (picked.trueTT[x >> 5] >>> (x & 31)) & 1;
      }
      publicEp[e][k] = { handle, ctx: picked.ctx, xs, ys };
      secretEp[e][k] = {
        handle, ctx: picked.ctx, trueLvl: picked.lvl, trueModHid: picked.mod.hid,
        trueRes: picked.resIdx, trueTT: picked.trueTT, trueKey: picked.key,
      };
    }
  }
  return { publicEp, secretEp, E, P, W_task };
}

export const emptyPolicy = C => Array.from({ length: C }, () => new Map());
export const cloneLib = lib => new Map(lib);
export const clonePolicy = pol => pol.map(m => {
  const cp = new Map();
  for (const [hid, v] of m) cp.set(hid, { score: v.score, scrambled: v.scrambled });
  return cp;
});
export const countPolicyEntries = pol => { let s = 0; for (const m of pol) s += m.size; return s; };

function addModToLib(lib, mod, Lmax) {
  if (lib.has(mod.hid)) return false;
  lib.set(mod.hid, mod);
  if (lib.size > Lmax) {
    let maxHid = -1;
    for (const h of lib.keys()) if (h > maxHid) maxHid = h;
    lib.delete(maxHid);
  }
  return true;
}

// Unified swappable queue builder: takes separated (lib, policy, ctx) and builds candidate queue.
export function buildQueue(lib, policy, ctx, opts, rng) {
  const { L, compCap, blindCompCap = 5, explorePrefix = 5, exploreCap, unmatchedLibCap, randL2 = 0 } = opts;
  const q = [], seen = new Set();
  const polC = policy[ctx];
  const active = [], inactive = [];
  for (const mod of lib.values()) {
    const e = polC.get(mod.hid);
    if (e && e.score > 0) active.push({ mod, score: e.score, scrambled: !!e.scrambled });
    else inactive.push(mod);
  }
  active.sort((a, b) => b.score - a.score || a.mod.hid - b.mod.hid);
  inactive.sort((a, b) => a.hid - b.hid);

  // Stage 1a: policy-prioritized modules for this context.
  for (const e of active) {
    seen.add(e.mod.hid);
    q.push({ mod: e.mod, scrambled: e.scrambled });
  }

  // Stage 2a: policy-guided compositions built from active modules for this context.
  // Untried triples at each level are shuffled so non-world triples never permanently mask true ones.
  let addedComp = 0;
  if (compCap > 0 && active.length >= 3) {
    const byLvl = Array.from({ length: L }, () => []);
    for (const e of active) if (e.mod.lvl >= 1 && e.mod.lvl < L) byLvl[e.mod.lvl].push(e);
    for (let ell = L - 1; ell >= 1 && addedComp < compCap; ell--) {
      const arr = byLvl[ell];
      if (arr.length < 3) continue;
      const triples = [];
      for (let i = 0; i < arr.length; i++)
        for (let j = i + 1; j < arr.length; j++)
          for (let l = j + 1; l < arr.length; l++) {
            const m = comb(arr[i].mod, arr[j].mod, arr[l].mod);
            if (!seen.has(m.hid)) {
              triples.push({
                mod: m,
                scrambled: arr[i].scrambled || arr[j].scrambled || arr[l].scrambled,
              });
            }
          }
      shuffleArr(triples, rng);
      for (const tr of triples) {
        if (addedComp >= compCap) break;
        if (!seen.has(tr.mod.hid)) {
          seen.add(tr.mod.hid);
          q.push({ mod: tr.mod, scrambled: tr.scrambled });
          addedComp++;
        }
      }
    }
  }

  // Stage 1b: unmatched library prefix (ascending hid).
  const split = Math.min(unmatchedLibCap, inactive.length);
  for (let i = 0; i < split; i++) {
    const mod = inactive[i];
    if (!seen.has(mod.hid)) { seen.add(mod.hid); q.push({ mod, scrambled: false }); }
  }

  // Stage 2b: bounded blind random compositions from full library M.
  let addedBlind = 0;
  if (compCap > 0 && blindCompCap > 0 && addedComp < compCap && lib.size >= 3) {
    const lim = Math.min(blindCompCap, compCap - addedComp);
    const byLvl = Array.from({ length: L }, () => []);
    for (const mod of lib.values()) if (mod.lvl >= 1 && mod.lvl < L) byLvl[mod.lvl].push(mod);
    for (let ell = L - 1; ell >= 1 && addedBlind < lim; ell--) {
      const arr = byLvl[ell];
      if (arr.length < 3) continue;
      const n = arr.length;
      const totalTriples = (n * (n - 1) * (n - 2)) / 6;
      if (totalTriples <= 64) {
        const triples = [];
        for (let i = 0; i < n; i++)
          for (let j = i + 1; j < n; j++)
            for (let l = j + 1; l < n; l++) triples.push([arr[i], arr[j], arr[l]]);
        shuffleArr(triples, rng);
        for (const [m0, m1, m2] of triples) {
          if (addedBlind >= lim) break;
          const m = comb(m0, m1, m2);
          if (!seen.has(m.hid)) { seen.add(m.hid); q.push({ mod: m, scrambled: false }); addedBlind++; }
        }
      } else {
        for (let tries = 0; tries < (lim - addedBlind) * 6 && addedBlind < lim; tries++) {
          const i = Math.floor(rng() * n);
          let j = Math.floor(rng() * (n - 1)); if (j >= i) j++;
          let l = Math.floor(rng() * (n - 2));
          const lo = i < j ? i : j, hi = i < j ? j : i;
          if (l >= lo) l++;
          if (l >= hi) l++;
          const m = comb(arr[i], arr[j], arr[l]);
          if (!seen.has(m.hid)) { seen.add(m.hid); q.push({ mod: m, scrambled: false }); addedBlind++; }
        }
      }
    }
  }

  // Stage 3a: bounded L1 exploration prefix so L1 discovery is never starved when M grows.
  let l1Idx = null, l1Pos = 0, l1Take = 0;
  if (exploreCap > 0) {
    l1Idx = Array.from({ length: ALL_L1.length }, (_, i) => i);
    l1Take = Math.min(exploreCap, l1Idx.length);
    const pre = Math.min(explorePrefix, l1Take);
    for (let added = 0; l1Pos < l1Take && added < pre; l1Pos++) {
      const b = l1Pos + Math.floor(rng() * (l1Idx.length - l1Pos));
      const t = l1Idx[l1Pos]; l1Idx[l1Pos] = l1Idx[b]; l1Idx[b] = t;
      const m = ALL_L1[l1Idx[l1Pos]];
      if (!seen.has(m.hid)) { seen.add(m.hid); q.push({ mod: m, scrambled: false }); added++; }
    }
  }

  // Stage 1c: remainder of unmatched library.
  for (let i = split; i < inactive.length; i++) {
    const mod = inactive[i];
    if (!seen.has(mod.hid)) { seen.add(mod.hid); q.push({ mod, scrambled: false }); }
  }

  // Optional random L2 candidates (for BEST-FIXED menu).
  if (randL2 > 0) {
    for (let k = 0; k < randL2; k++) {
      const m = buildRandLevel(2, rng);
      if (!seen.has(m.hid)) { seen.add(m.hid); q.push({ mod: m, scrambled: false }); }
    }
  }

  // Stage 3b: remaining base Level-1 exploration.
  if (l1Idx) {
    for (; l1Pos < l1Take; l1Pos++) {
      const b = l1Pos + Math.floor(rng() * (l1Idx.length - l1Pos));
      const t = l1Idx[l1Pos]; l1Idx[l1Pos] = l1Idx[b]; l1Idx[b] = t;
      const m = ALL_L1[l1Idx[l1Pos]];
      if (!seen.has(m.hid)) { seen.add(m.hid); q.push({ mod: m, scrambled: false }); }
    }
  }
  return q;
}

function buildRandLevel(lvl, rng) {
  if (lvl <= 1) return ALL_L1[Math.floor(rng() * ALL_L1.length)];
  const kids = [], used = new Set();
  while (kids.length < 3) {
    const c = buildRandLevel(lvl - 1, rng);
    if (!used.has(c.hid)) { used.add(c.hid); kids.push(c); }
  }
  return comb(kids[0], kids[1], kids[2]);
}

function buildFixedState(spec, C, rng) {
  const lib = new Map(), pol = emptyPolicy(C);
  if (!spec || spec.kind === 'L1_ENUM') return { lib, pol };
  if (spec.kind === 'PRESET_STATE') {
    for (const m of spec.libMods) lib.set(m.hid, m);
    if (spec.polEntries) {
      for (let c = 0; c < C; c++)
        for (const [hid, score] of spec.polEntries[c]) pol[c].set(hid, { score, scrambled: false });
    }
    return { lib, pol };
  }
  if (spec.kind === 'RAND_LIB') {
    for (const [lvl, count] of spec.counts) {
      for (let k = 0; k < count; k++) {
        let m = buildRandLevel(lvl, rng);
        for (let tries = 0; tries < 32 && lib.has(m.hid); tries++) m = buildRandLevel(lvl, rng);
        lib.set(m.hid, m);
      }
    }
    if (spec.randPolicy) {
      const mods = [...lib.values()];
      for (let c = 0; c < C; c++) {
        const idx = Array.from({ length: mods.length }, (_, i) => i);
        shuffleArr(idx, rng);
        for (let k = 0; k < Math.min(spec.randPolicy, mods.length); k++) {
          pol[c].set(mods[idx[k]].hid, { score: 1, scrambled: false });
        }
      }
    }
    return { lib, pol };
  }
  return { lib, pol };
}

// Run one episode of a fly on a single public task { handle, ctx, xs, ys } using candidate queue.
function solveEpisode(task, queue, beam, mConf, hooks) {
  const { xs, ys, handle, ctx } = task;
  const W_task = xs.length;
  let qPos = 0;
  const slots = [];
  let shufEvalCands = 0, shufEvalTicks = 0;

  const loadBatch = () => {
    slots.length = 0;
    if (qPos >= queue.length) return false;
    const end = Math.min(qPos + beam, queue.length);
    for (let i = qPos; i < end; i++) {
      const item = queue[i];
      const alive = new Uint32Array(RW);
      alive.fill(0xFFFFFFFF);
      alive[RW - 1] = LAST_MASK;
      slots.push({ mod: item.mod, scrambled: item.scrambled, countedEval: false, alive, dead: false, streak: 0 });
    }
    qPos = end;
    return true;
  };
  loadBatch();

  let realLabels = 0;
  for (let s = 0; s < W_task; s++) {
    if (slots.length === 0) break;
    const x = xs[s], y = ys[s];
    const word = x >> 5, bit = x & 31, mBase = x * RW;
    realLabels++;
    hooks?.onLabel?.(s, handle, ctx, x, y);

    let anyAlive = false, certified = null;
    for (let si = 0; si < slots.length; si++) {
      const sl = slots[si];
      if (sl.dead) continue;
      if (sl.scrambled) {
        shufEvalTicks++;
        if (!sl.countedEval) { sl.countedEval = true; shufEvalCands++; }
      }
      const v = (sl.mod.tt[word] >>> bit) & 1;
      const maskTbl = (y ^ v) ? MASK1 : MASK0;
      const al = sl.alive;
      let cnt = 0;
      for (let w = 0; w < RW; w++) {
        const nw = (al[w] & maskTbl[mBase + w]) >>> 0;
        al[w] = nw;
        if (nw) cnt += pop32(nw);
      }
      if (cnt === 0) {
        sl.dead = true;
      } else {
        anyAlive = true;
        if (cnt === 1 && ++sl.streak >= mConf && !certified) certified = sl;
      }
    }
    if (certified) {
      const resIdx = firstBitArr(certified.alive);
      return {
        certified: true, mod: certified.mod, resIdx,
        realLabels, chargedLabels: realLabels, shufEvalCands, shufEvalTicks,
      };
    }
    if (!anyAlive) loadBatch();
  }
  return {
    certified: false, mod: null, resIdx: -1,
    realLabels, chargedLabels: W_task, shufEvalCands, shufEvalTicks,
  };
}

// Evaluate a frozen snapshot of P flies on a fresh unseen exam tape (read-only).
export function evalSnapshot(fliesSnap, tape, world, cfg, mode = 'FULL') {
  const { L, B, compCap, blindCompCap, explorePrefix, exploreCap, unmatchedLibCap, mConf, C } = cfg;
  const zeroPol = emptyPolicy(C);
  const certifiedTT = new Set();
  let kStar = 0, falseCerts = 0, dupCerts = 0, totalCerts = 0, realLabels = 0, chargedLabels = 0;
  const kStarByLvl = new Int32Array(L);
  const qOpts = mode === 'KM-FIXED-LIBONLY'
    ? { L, compCap: 0, blindCompCap: 0, explorePrefix: 0, exploreCap, unmatchedLibCap: 10000 }
    : { L, compCap, blindCompCap, explorePrefix, exploreCap, unmatchedLibCap };

  for (let e = 0; e < tape.E; e++) {
    for (let k = 0; k < tape.P; k++) {
      const f = fliesSnap[k];
      const pub = tape.publicEp[e][k], sec = tape.secretEp[e][k];
      const pol = mode === 'FULL' ? f.policy : zeroPol;
      const rTask = rng32(mix(pub.handle ^ 0x50524f42));
      const queue = buildQueue(f.lib, pol, pub.ctx, qOpts, rTask);
      const res = solveEpisode(pub, queue, B, mConf);
      realLabels += res.realLabels;
      chargedLabels += res.chargedLabels;
      if (res.certified) {
        totalCerts++;
        const predTT = new Uint32Array(W);
        for (let i = 0; i < W; i++) predTT[i] = (res.mod.tt[i] ^ RES_TT[res.resIdx][i]) >>> 0;
        if (!eqTT(predTT, sec.trueTT)) { falseCerts++; }
        else {
          const key = ttKey(predTT);
          if (certifiedTT.has(key)) dupCerts++;
          else { certifiedTT.add(key); kStar++; kStarByLvl[sec.trueLvl]++; }
        }
      }
    }
  }
  return {
    kStar, totalCerts, falseCerts, dupCerts, realLabels, chargedLabels,
    kStarByLvl: [...kStarByLvl], nTasks: tape.E * tape.P,
  };
}

// Run PROBE_ACQ: equal starting M_base (levels <= 2 only), fresh L3-L4 training stream (Phase 1)
// with identical learning & inheritance, followed by fresh L3-L4 held-out exam (Phase 2).
export function runAcqProbe(snapEnd, trainTape, evalTape, world, cfg, startMode = 'FULL-START') {
  const { P, C, L, B, Lmax, compCap, blindCompCap, explorePrefix, exploreCap, unmatchedLibCap, mConf, qTour, LfEp } = cfg;
  const rArm = rng32(mix(trainTape.publicEp[0][0].handle ^ 0x41435131));
  const compFirst = startMode === 'FIXED-START-COMPFIRST';
  const qOpts = compFirst
    ? { L, compCap: 25, blindCompCap: 25, explorePrefix: 0, exploreCap, unmatchedLibCap: 0 }
    : { L, compCap, blindCompCap, explorePrefix, exploreCap, unmatchedLibCap };

  // Build exact equal base library M_base (levels <= 2 only) from snapEnd.
  const flies = snapEnd.map((sf, k) => {
    const lib = new Map();
    for (const [hid, m] of sf.lib) if (m.lvl <= 2) lib.set(hid, m);
    const pol = emptyPolicy(C);
    if (startMode === 'FULL-START') {
      for (let c = 0; c < C; c++) {
        for (const [hid, v] of sf.policy[c]) {
          if (lib.has(hid)) pol[c].set(hid, { score: v.score, scrambled: false });
        }
      }
    }
    return { ageEp: k % LfEp, lib, policy: pol, lawsFound: 0, labelsUsed: 0 };
  });

  const pickMentor = excludeIdx => {
    let best = -1, bestRate = -1, bestLaws = -1;
    for (let t = 0; t < qTour; t++) {
      let idx = Math.floor(rArm() * (P - 1));
      if (idx >= excludeIdx) idx++;
      const f = flies[idx];
      const rate = f.lawsFound / (f.labelsUsed || 1);
      if (best < 0 || rate > bestRate || (rate === bestRate && f.lawsFound > bestLaws)) {
        best = idx; bestRate = rate; bestLaws = f.lawsFound;
      }
    }
    return flies[best];
  };

  const inherit = slotIdx => {
    const p1 = pickMentor(slotIdx), p2 = pickMentor(slotIdx);
    const lib = new Map();
    for (const [h, m] of p1.lib) addModToLib(lib, m, Lmax);
    for (const [h, m] of p2.lib) addModToLib(lib, m, Lmax);
    const pol = emptyPolicy(C);
    for (let c = 0; c < C; c++) {
      for (const [h, v] of p1.policy[c]) if (lib.has(h)) pol[c].set(h, { score: v.score, scrambled: false });
      for (const [h, v] of p2.policy[c]) {
        if (!lib.has(h)) continue;
        const ex = pol[c].get(h);
        if (ex) ex.score = Math.max(ex.score, v.score);
        else pol[c].set(h, { score: v.score, scrambled: false });
      }
    }
    return { lib, pol };
  };

  const discoveredHighHids = new Set();
  const certTrainTT = new Set();
  let kStarTrain = 0, realLabelsTrain = 0, chargedLabelsTrain = 0;

  for (let e = 0; e < trainTape.E; e++) {
    for (let k = 0; k < P; k++) {
      const f = flies[k];
      const pub = trainTape.publicEp[e][k], sec = trainTape.secretEp[e][k];
      const queue = buildQueue(f.lib, f.policy, pub.ctx, qOpts, rArm);
      const res = solveEpisode(pub, queue, B, mConf);
      realLabelsTrain += res.realLabels;
      chargedLabelsTrain += res.chargedLabels;
      f.labelsUsed += res.chargedLabels;
      if (res.certified) {
        f.lawsFound++;
        addModToLib(f.lib, res.mod, Lmax);
        const prev = f.policy[pub.ctx].get(res.mod.hid);
        f.policy[pub.ctx].set(res.mod.hid, { score: prev ? prev.score + 1 : 1, scrambled: false });
        if (world.trueHidSet.has(res.mod.hid) && (world.lvlByHid.get(res.mod.hid) ?? 0) >= 3) {
          discoveredHighHids.add(res.mod.hid);
        }
        const predTT = new Uint32Array(W);
        for (let i = 0; i < W; i++) predTT[i] = (res.mod.tt[i] ^ RES_TT[res.resIdx][i]) >>> 0;
        if (eqTT(predTT, sec.trueTT)) {
          const key = ttKey(predTT);
          if (!certTrainTT.has(key)) { certTrainTT.add(key); kStarTrain++; }
        }
      }
      if (++f.ageEp >= LfEp) {
        const child = inherit(k);
        flies[k] = { ageEp: 0, lib: child.lib, policy: child.pol, lawsFound: 0, labelsUsed: 0 };
      }
    }
  }

  // Phase 2: freeze learned (lib, policy) and evaluate on fresh held-out L3-L4 exam.
  const evalRes = evalSnapshot(flies, evalTape, world, cfg, 'FULL');
  return {
    newMods: discoveredHighHids.size,
    kStarTrain, realLabelsTrain, chargedLabelsTrain,
    eval: evalRes,
  };
}

// Run one arm on a pre-built (world, tape) pair (or build them automatically from seed).
export function run(seed, arm, cfg = {}, hooks = {}, shared = null) {
  const Ccfg = { ...CFG, ...cfg };
  const { P, C, L, K1, Kctx, W_task, E, LfEp, B, Lmax, unmatchedLibCap, compCap, blindCompCap, explorePrefix, exploreCap, mConf, qTour } = Ccfg;
  const ticks = E * W_task;
  const epThird = Math.floor(E / 3);
  const fixedSpec = Ccfg.fixedSpec ?? Ccfg.bestFixed;

  const world = shared?.world ?? buildWorld(seed, C, L, K1, Kctx);
  const trainTTs = shared?.trainTTs ?? new Set();
  const tape = shared?.tape ?? buildTape(seed, world, {
    P, C, L, W_task, E, salt: 0x54415045, excludeTTs: trainTTs,
  });

  const isStatic = arm === 'INIT' || arm === 'BEST-FIXED';
  const isFixedAccum = arm === 'FIXED-ACCUM';
  const learnLib = !isStatic;
  const learnPolicy = !isStatic && !isFixedAccum;
  const armBeam = arm === 'BEST-FIXED' && fixedSpec?.beam != null ? fixedSpec.beam : B;
  const armExploreCap = arm === 'BEST-FIXED' && fixedSpec?.exploreCap != null ? fixedSpec.exploreCap : exploreCap;
  const armCompCap = arm === 'BEST-FIXED' ? (fixedSpec?.compCap ?? 0) : (arm === 'INIT' ? 0 : compCap);
  const armRandL2 = arm === 'BEST-FIXED' ? (fixedSpec?.randL2 ?? 0) : 0;

  // Isolated per-arm RNG (never touches tape RNG).
  const rArm = rng32(mix(seed ^ 0x41524d53));
  const rShuf = rng32(mix(seed ^ 0x53485546));
  const fixedBase = arm === 'BEST-FIXED' ? buildFixedState(fixedSpec, C, rArm) : null;

  const qOpts = { L, compCap: armCompCap, blindCompCap: armCompCap > 0 ? blindCompCap : 0, explorePrefix, exploreCap: armExploreCap, unmatchedLibCap, randL2: armRandL2 };

  // Evaluator-side state (never read by flies).
  const certifiedTT = new Set();
  let kStar = 0, falseCerts = 0, dupCerts = 0, totalCerts = 0;
  let realLabels = 0, chargedLabels = 0;
  const kStarByLvl = new Int32Array(L);
  const trueDiscoveredHids = Array.from({ length: L }, () => new Set());
  const publicSubmissions = hooks.recordSubmissions ? [] : null;
  const archive = shared?.fullSubmissions ?? null; // read-only chronological past FULL submissions

  // Control non-degeneracy telemetry.
  let shufBirths = 0, shufEntries = 0, shufChanceCorrect = 0, shufEvalCands = 0, shufEvalTicks = 0;
  let wipeEvents = 0, policyEntriesWiped = 0;
  const epochPeakPolicy = [0, 0, 0];
  const policyGuidedCerts = [0, 0, 0];
  let inLifePolicyUpdates = 0, nonemptyTransmissionsForgone = 0;

  const evalCertify = (sec, mod, resIdx) => {
    totalCerts++;
    const predTT = new Uint32Array(W);
    for (let i = 0; i < W; i++) predTT[i] = (mod.tt[i] ^ RES_TT[resIdx][i]) >>> 0;
    if (!eqTT(predTT, sec.trueTT)) { falseCerts++; return { ok: false, predTT }; }
    const key = ttKey(predTT);
    if (certifiedTT.has(key)) { dupCerts++; return { ok: false, predTT }; }
    certifiedTT.add(key);
    kStar++;
    kStarByLvl[sec.trueLvl]++;
    return { ok: true, predTT };
  };

  const flies = [];
  for (let k = 0; k < P; k++) {
    const lib = fixedBase ? cloneLib(fixedBase.lib) : new Map();
    const policy = fixedBase ? clonePolicy(fixedBase.pol) : emptyPolicy(C);
    flies.push({ ageEp: k % LfEp, lib, policy, lawsFound: 0, labelsUsed: 0 });
  }

  const pickMentor = excludeIdx => {
    let best = -1, bestRate = -1, bestLaws = -1;
    for (let t = 0; t < qTour; t++) {
      let idx = Math.floor(rArm() * (P - 1));
      if (idx >= excludeIdx) idx++;
      if (isFixedAccum) {
        if (t === 0) best = idx; // consume identical RNG draws, always keep first sampled mentor
        continue;
      }
      const f = flies[idx];
      const rate = f.lawsFound / (f.labelsUsed || 1);
      if (best < 0 || rate > bestRate || (rate === bestRate && f.lawsFound > bestLaws)) {
        best = idx; bestRate = rate; bestLaws = f.lawsFound;
      }
    }
    return flies[best];
  };

  const inherit = slotIdx => {
    if (arm === 'INIT') return { lib: new Map(), pol: emptyPolicy(C) };
    if (arm === 'BEST-FIXED') return { lib: cloneLib(fixedBase.lib), pol: clonePolicy(fixedBase.pol) };

    const p1 = pickMentor(slotIdx), p2 = pickMentor(slotIdx);
    const lib = new Map();
    for (const m of p1.lib.values()) addModToLib(lib, m, Lmax);
    for (const m of p2.lib.values()) addModToLib(lib, m, Lmax);

    if (isFixedAccum) return { lib, pol: emptyPolicy(C) };

    if (arm === 'NOINHERIT-PROC') {
      if (countPolicyEntries(p1.policy) + countPolicyEntries(p2.policy) > 0) nonemptyTransmissionsForgone++;
      return { lib, pol: emptyPolicy(C) };
    }

    const mergedPol = emptyPolicy(C);
    for (let c = 0; c < C; c++) {
      for (const [h, v] of p1.policy[c]) {
        if (lib.has(h)) mergedPol[c].set(h, { score: v.score, scrambled: v.scrambled });
      }
      for (const [h, v] of p2.policy[c]) {
        if (!lib.has(h)) continue;
        const ex = mergedPol[c].get(h);
        if (ex) { ex.score = Math.max(ex.score, v.score); ex.scrambled = ex.scrambled && v.scrambled; }
        else mergedPol[c].set(h, { score: v.score, scrambled: v.scrambled });
      }
    }

    if (arm !== 'SHUFFLE-PROC') return { lib, pol: mergedPol };

    const shufPol = emptyPolicy(C);
    const libMods = [...lib.values()];
    let anyNonempty = false;
    for (let c = 0; c < C; c++) {
      const entries = [...mergedPol[c].values()];
      if (entries.length === 0 || libMods.length === 0) continue;
      anyNonempty = true;
      const take = Math.min(entries.length, libMods.length);
      const idxs = Array.from({ length: libMods.length }, (_, i) => i);
      for (let a = 0; a < take; a++) {
        const b = a + Math.floor(rShuf() * (idxs.length - a));
        const t = idxs[a]; idxs[a] = idxs[b]; idxs[b] = t;
        const m = libMods[idxs[a]];
        shufEntries++;
        if (world.ctxTrueHids[c].has(m.hid)) shufChanceCorrect++;
        shufPol[c].set(m.hid, { score: entries[a].score, scrambled: true });
      }
    }
    if (anyNonempty) shufBirths++;
    hooks.onShuffle?.({ before: mergedPol, after: shufPol, p1Pol: p1.policy, p2Pol: p2.policy, lib });
    return { lib, pol: shufPol };
  };

  const snapFlies = () => flies.map(f => ({ lib: cloneLib(f.lib), policy: clonePolicy(f.policy) }));
  let snapThird1 = null, snapEnd = null;
  const traj = [];

  for (let e = 0; e < E; e++) {
    const epStartTick = e * W_task + 1;
    const epIdx = e < epThird ? 0 : e < 2 * epThird ? 1 : 2;

    // Exact episode-boundary wipe for WIPE-PROC (preserves M, K*, mentor stats, zero mid-task evidence lost).
    if (arm === 'WIPE-PROC' && (e === epThird || e === 2 * epThird)) {
      wipeEvents++;
      for (const f of flies) {
        policyEntriesWiped += countPolicyEntries(f.policy);
        f.policy = emptyPolicy(C);
      }
      hooks.onWipe?.({ e, t: epStartTick, wipeEvents, policyEntriesWiped, flies });
    }

    // Chronological past FULL submissions available strictly up to episode e - 1.
    const availableArchiveCount = archive ? archive.byEpEnd[e] : 0;
    void availableArchiveCount;

    for (let k = 0; k < P; k++) {
      const f = flies[k];
      const pub = tape.publicEp[e][k], sec = tape.secretEp[e][k];
      const queue = buildQueue(f.lib, f.policy, pub.ctx, qOpts, rArm);
      const res = solveEpisode(pub, queue, armBeam, mConf, hooks.onLabel ? {
        onLabel: (s, handle, ctx, x, y) => hooks.onLabel({ t: epStartTick + s, e, k, s, handle, ctx, x, y }),
      } : null);

      realLabels += res.realLabels;
      chargedLabels += res.chargedLabels;
      f.labelsUsed += res.chargedLabels;
      shufEvalCands += res.shufEvalCands;
      shufEvalTicks += res.shufEvalTicks;

      if (res.certified) {
        f.lawsFound++;
        const wasPolicyGuided = (f.policy[pub.ctx].get(res.mod.hid)?.score ?? 0) > 0;
        const ev = evalCertify(sec, res.mod, res.resIdx);
        if (ev.ok && wasPolicyGuided) policyGuidedCerts[epIdx]++;
        if (publicSubmissions) {
          publicSubmissions.push({ e, k, handle: pub.handle, ctx: pub.ctx, modHid: res.mod.hid, resIdx: res.resIdx, predTT: ev.predTT });
        }
        if (learnLib) {
          addModToLib(f.lib, res.mod, Lmax);
          if (world.trueHidSet.has(res.mod.hid)) trueDiscoveredHids[world.lvlByHid.get(res.mod.hid) - 1].add(res.mod.hid);
        }
        if (learnPolicy) {
          const prev = f.policy[pub.ctx].get(res.mod.hid);
          f.policy[pub.ctx].set(res.mod.hid, { score: prev ? prev.score + 1 : 1, scrambled: false });
          inLifePolicyUpdates++;
        }
      }

      if (++f.ageEp >= LfEp) {
        const child = inherit(k);
        flies[k] = { ageEp: 0, lib: child.lib, policy: child.pol, lawsFound: 0, labelsUsed: 0 };
      }
    }

    let sumLib = 0, sumPol = 0, maxLvl = 0;
    for (const f of flies) {
      sumLib += f.lib.size;
      sumPol += countPolicyEntries(f.policy);
      for (const m of f.lib.values()) if (m.lvl > maxLvl) maxLvl = m.lvl;
    }
    const meanLib = sumLib / P, meanPol = sumPol / P;
    if (meanPol > epochPeakPolicy[epIdx]) epochPeakPolicy[epIdx] = meanPol;

    traj.push({
      e: e + 1, t: (e + 1) * W_task, realLabels, chargedLabels, kStar,
      totalCerts, falseCerts, meanLib: +meanLib.toFixed(2), meanPol: +meanPol.toFixed(2), maxLvl,
    });

    if (e + 1 === epThird && hooks.captureSnapshots) snapThird1 = snapFlies();
    if (e + 1 === E && hooks.captureSnapshots) snapEnd = snapFlies();
  }

  let submissionLog = null;
  if (publicSubmissions) {
    const byEpEnd = new Int32Array(E + 1);
    let idx = 0;
    for (let e = 0; e < E; e++) {
      while (idx < publicSubmissions.length && publicSubmissions[idx].e < e) idx++;
      byEpEnd[e] = idx;
    }
    byEpEnd[E] = publicSubmissions.length;
    submissionLog = { records: publicSubmissions, byEpEnd };
  }

  hooks.onEnd?.({ world, tape, flies, kStar, certifiedTT, realLabels, chargedLabels });
  return {
    seed, arm, traj, ticks, E, realLabels, chargedLabels, kStar,
    kStarByLvl: [...kStarByLvl], totalCerts, falseCerts, dupCerts,
    trueDiscoveredByLvl: trueDiscoveredHids.map(s => s.size),
    shufBirths, shufEntries, shufChanceCorrect, shufEvalCands, shufEvalTicks,
    wipeEvents, policyEntriesWiped, epochPeakPolicy: epochPeakPolicy.map(x => +x.toFixed(2)),
    policyGuidedCerts, inLifePolicyUpdates, nonemptyTransmissionsForgone,
    snapThird1, snapEnd, submissionLog,
    _world: shared ? null : world, _trainTTs: shared ? null : trainTTs,
  };
}

// Run all paired equal-knowledge probes (PROBE_LAW at T/3 and T, plus PROBE_ACQ at T) for a seed.
export function runProbes(seed, fullRun, world, trainTTs, cfg = {}) {
  const Ccfg = { ...CFG, ...cfg };
  const { P, C, L, W_task, probeLawEp, probeAcqTrainEp, probeAcqEvalEp } = Ccfg;
  const exclude = new Set(trainTTs);

  const lawTape1 = buildTape(seed, world, { P, C, L, W_task, E: probeLawEp, salt: 0x504c3131, excludeTTs: exclude });
  const lawTape3 = buildTape(seed, world, { P, C, L, W_task, E: probeLawEp, salt: 0x504c3333, excludeTTs: exclude });
  const acqTrainTape = buildTape(seed, world, {
    P, C, L, W_task, E: probeAcqTrainEp, salt: 0x50415431, allowedLevels: [2, 3], excludeTTs: exclude,
  });
  const acqEvalTape = buildTape(seed, world, {
    P, C, L, W_task, E: probeAcqEvalEp, salt: 0x50414532, allowedLevels: [2, 3], excludeTTs: exclude,
  });

  const law1Full = evalSnapshot(fullRun.snapThird1, lawTape1, world, Ccfg, 'FULL');
  const law1KM = evalSnapshot(fullRun.snapThird1, lawTape1, world, Ccfg, 'KM-FIXED');
  const law1KMLib = evalSnapshot(fullRun.snapThird1, lawTape1, world, Ccfg, 'KM-FIXED-LIBONLY');

  const law3Full = evalSnapshot(fullRun.snapEnd, lawTape3, world, Ccfg, 'FULL');
  const law3KM = evalSnapshot(fullRun.snapEnd, lawTape3, world, Ccfg, 'KM-FIXED');
  const law3KMLib = evalSnapshot(fullRun.snapEnd, lawTape3, world, Ccfg, 'KM-FIXED-LIBONLY');

  const acqFull = runAcqProbe(fullRun.snapEnd, acqTrainTape, acqEvalTape, world, Ccfg, 'FULL-START');
  const acqFixed = runAcqProbe(fullRun.snapEnd, acqTrainTape, acqEvalTape, world, Ccfg, 'FIXED-START');
  const acqFixedComp = runAcqProbe(fullRun.snapEnd, acqTrainTape, acqEvalTape, world, Ccfg, 'FIXED-START-COMPFIRST');

  return {
    law1: { FULL: law1Full, KM_FIXED: law1KM, KM_FIXED_LIBONLY: law1KMLib },
    law3: { FULL: law3Full, KM_FIXED: law3KM, KM_FIXED_LIBONLY: law3KMLib },
    acq: { FULL_START: acqFull, FIXED_START: acqFixed, FIXED_START_COMPFIRST: acqFixedComp },
  };
}

// Run all live arms + paired probes for one seed on a single shared exogenous tape.
export function runSeedAll(seed, arms, cfg = {}) {
  const Ccfg = { ...CFG, ...cfg };
  const { P, C, L, K1, Kctx, W_task, E } = Ccfg;
  const world = buildWorld(seed, C, L, K1, Kctx);
  const trainTTs = new Set();
  const tape = buildTape(seed, world, { P, C, L, W_task, E, salt: 0x54415045, excludeTTs: trainTTs });

  const out = {};
  const t0Full = Date.now();
  const fullRun = run(seed, 'FULL', Ccfg, { captureSnapshots: true, recordSubmissions: true }, { world, tape, trainTTs });
  const secFull = +((Date.now() - t0Full) / 1000).toFixed(3);
  out.FULL = { run: fullRun, sec: secFull };

  const sharedWithArchive = { world, tape, trainTTs, fullSubmissions: fullRun.submissionLog };
  for (const arm of arms) {
    if (arm === 'FULL') continue;
    const t0 = Date.now();
    const r = run(seed, arm, Ccfg, {}, sharedWithArchive);
    out[arm] = { run: r, sec: +((Date.now() - t0) / 1000).toFixed(3) };
  }

  const t0P = Date.now();
  const probes = runProbes(seed, fullRun, world, trainTTs, Ccfg);
  const secProbes = +((Date.now() - t0P) / 1000).toFixed(3);
  return { arms: out, probes, secProbes };
}
