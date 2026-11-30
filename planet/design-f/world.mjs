// Afterwing Planet, design F: "The Method Foundry" (RSI-3).
// Flies own bounded procedure libraries of learned nonlinear Boolean modules (depth 1..L) and compose
// higher-level candidate modules from earlier ones. Better procedures both learn new laws from fewer
// labeled examples and unlock discovery of higher-level procedures.
//
// Arms:
//   FULL           - flies learn modules by trial & error, order by utility, compose higher levels,
//                    and culturally inherit/recombine procedures from two tournament-selected mentors.
//   DATA-MATCHED   - same hidden world and identical label count L(t) at every tick, procedure frozen at P0.
//   BEST-FIXED     - best fixed (non-adapting) procedure selected on dev seeds 1-5; no adaptation in test world.
//   SHUFFLE-PROC   - inherited procedures scrambled blind to truth (same count, levels, scores; chance-correct ok).
//   WIPE-PROC      - every T/3 ticks every fly's procedure library is wiped back to P0; certified laws kept.
//   NOINHERIT-PROC - learns within life, but newborns start from P0 with no inherited procedure.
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
const eqTT = (a, b) => { for (let i = 0; i < W; i++) if (a[i] !== b[i]) return false; return true; };

// Precomputed input bit truth tables X[0..9].
export const X_TT = Array.from({ length: D }, (_, b) => {
  const a = new Uint32Array(W);
  for (let x = 0; x < N_IN; x++) if ((x >> b) & 1) a[x >> 5] |= 1 << (x & 31);
  return a;
});
export const BASE_MODS = X_TT.map((tt, b) => ({ lvl: 0, hid: b + 1, tt }));

// Canonical order-invariant nonlinear combinator on 3 distinct modules: MUX(w, ~v, u) = (w & ~v) | (~w & u).
// Balanced, anti-monotone, degree-2 signature (uw ^ vw) uniquely identifies all 3 inputs -> zero linear aliases.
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

// All 120 Level-1 base triples, precomputed once.
export const ALL_L1 = [];
const L1_IDX = new Map();
for (let i = 0; i < D; i++)
  for (let j = i + 1; j < D; j++)
    for (let l = j + 1; l < D; l++) {
      L1_IDX.set((i << 8) | (j << 4) | l, ALL_L1.length);
      ALL_L1.push(comb(BASE_MODS[i], BASE_MODS[j], BASE_MODS[l]));
    }
const l1Index = (i, j, l) => L1_IDX.get((i << 8) | (j << 4) | l);

// 175 linear masks (10 singletons + 45 pairs + 120 triples) -> 350 affine residuals (mask ^ c).
const LIN_MASKS = [];
for (let i = 0; i < D; i++) LIN_MASKS.push(1 << i);
for (let i = 0; i < D; i++) for (let j = i + 1; j < D; j++) LIN_MASKS.push((1 << i) | (1 << j));
for (let i = 0; i < D; i++) for (let j = i + 1; j < D; j++) for (let l = j + 1; l < D; l++) LIN_MASKS.push((1 << i) | (1 << j) | (1 << l));
export const N_RES = LIN_MASKS.length * 2; // 350
const RW = Math.ceil(N_RES / 32); // 11 Uint32 words
const LAST_MASK = ((1 << (N_RES - (RW - 1) * 32)) - 1) >>> 0; // 30 bits -> 0x3fffffff

// Separation-check linear truth tables (0 + singletons + pairs = 56).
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

// Fast 11-word residual lookup tables per input x in 0..1023.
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
const ttKey = tt => { let s = ''; for (let i = 0; i < W; i++) s += tt[i].toString(16).padStart(8, '0'); return s; };

export const CFG = Object.freeze({
  P: 32,          // fixed population
  Lf: 200,        // fixed lifespan (1-for-1 age replacement)
  L: 6,           // hierarchical module levels (L1..L6)
  K: 6,           // secret modules per level (36 total -> 12600 distinct laws)
  B: 12,          // parallel candidate slots evaluated per label
  Lmax: 40,       // max modules in a fly's procedure library
  compCap: 24,    // max Stage-2 compositional proposals per task
  exploreCap: 48, // max Stage-3 base L1 proposals per task
  mConf: 26,      // consecutive matches after unique residual survival to certify
  qTour: 2,       // tournament size per mentor pick (2 mentors recombined)
  ticks: 4500,    // horizon (divisible by 3 * every)
  every: 25,      // trajectory sample interval
  // Locked BEST-FIXED specification (BF_BATCH_L1: winner of dev seeds 1-5 sweep; disclosed in report.md).
  bestFixed: Object.freeze({ kind: 'L1_ENUM', exploreCap: 120, beam: 120 }),
});

// Generate the world's hidden L-level module hierarchy from rWorld.
export function buildWorld(seed, L = CFG.L, K = CFG.K) {
  const rWorld = rng32(mix(seed));
  const tmp = new Uint32Array(W);
  for (let attempt = 0; attempt < 100; attempt++) {
    const all = [], levels = [];
    const okMod = tt => {
      if (Math.abs(onesTT(tt) - 0.5) > 0.18) return false;
      for (const lin of LINS_TT) { const d = distTT(tt, lin); if (Math.min(d, 1 - d) < 0.12) return false; }
      for (const prev of all) {
        for (let i = 0; i < W; i++) tmp[i] = tt[i] ^ prev.tt[i];
        for (const lin of LINS_TT) { const d = distTT(tmp, lin); if (Math.min(d, 1 - d) < 0.12) return false; }
      }
      return true;
    };
    let ok = true;
    for (let ell = 1; ell <= L; ell++) {
      const pool = ell === 1 ? BASE_MODS : levels[ell - 2];
      const triples = [];
      for (let i = 0; i < pool.length; i++)
        for (let j = i + 1; j < pool.length; j++)
          for (let l = j + 1; l < pool.length; l++) triples.push([i, j, l]);
      for (let a = triples.length - 1; a > 0; a--) {
        const b = Math.floor(rWorld() * (a + 1));
        const t = triples[a]; triples[a] = triples[b]; triples[b] = t;
      }
      const chosen = [];
      for (const [i, j, l] of triples) {
        if (chosen.length >= K) break;
        const m = ell === 1 ? ALL_L1[l1Index(i, j, l)] : comb(pool[i], pool[j], pool[l]);
        if (okMod(m.tt)) { chosen.push(m); all.push(m); }
      }
      if (chosen.length < K) { ok = false; break; }
      levels.push(chosen);
    }
    if (ok) return { levels, mods: all };
  }
  throw new Error(`buildWorld failed for seed ${seed}`);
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
function randModAtLevel(lvl, rng, avoidHids) {
  for (let tries = 0; tries < 64; tries++) {
    const m = buildRandLevel(lvl, rng);
    if (!avoidHids || !avoidHids.has(m.hid)) return m;
  }
  return buildRandLevel(lvl, rng);
}

function buildFixedProc(spec, rng) {
  if (!spec || spec.kind === 'L1_ENUM') return [];
  if (spec.kind === 'PRESET_MODS') return spec.mods.map((mod, idx) => ({ mod, score: spec.mods.length - idx, scrambled: false }));
  if (spec.kind === 'RAND_LIB') {
    const out = [], used = new Set();
    for (const [lvl, count] of spec.counts) {
      for (let k = 0; k < count; k++) {
        const m = randModAtLevel(lvl, rng, used);
        used.add(m.hid);
        out.push({ mod: m, score: 1, scrambled: false });
      }
    }
    return out;
  }
  return [];
}

export function run(seed, arm, cfg = {}, hooks = {}) {
  const C = { ...CFG, ...cfg };
  const { P, Lf, L, K, B, Lmax, compCap, exploreCap, mConf, qTour, ticks, every } = C;
  const wipeEvery = Math.floor(ticks / 3);
  const fixedSpec = C.fixedSpec ?? C.bestFixed;
  const isFixed = arm === 'DATA-MATCHED' || arm === 'BEST-FIXED';
  const learnProc = !isFixed;
  const armExploreCap = arm === 'BEST-FIXED' && fixedSpec?.exploreCap != null ? fixedSpec.exploreCap : exploreCap;
  const armBeam = arm === 'BEST-FIXED' && fixedSpec?.beam != null ? fixedSpec.beam : B;
  const armCompCap = arm === 'BEST-FIXED' ? (fixedSpec?.compCap ?? 0) : (arm === 'DATA-MATCHED' ? 0 : compCap);
  const armRandL2 = arm === 'BEST-FIXED' ? (fixedSpec?.randL2 ?? 0) : 0;

  const { levels: trueLevels, mods: trueMods } = buildWorld(seed, L, K);
  const trueHidSet = new Set(trueMods.map(m => m.hid));
  const rBeh = rng32(mix(seed ^ 0x42454841));
  const rArm = rng32(mix(seed ^ 0x41524d53));

  const fixedBaseProc = arm === 'BEST-FIXED' ? buildFixedProc(fixedSpec, rArm) : [];

  const lawsPerLevel = K * N_RES, nLaws = L * lawsPerLevel;
  const almanac = new Uint8Array(nLaws);
  const claimed = new Uint16Array(nLaws);

  // Evaluator-side only (never read by flies).
  const certifiedTT = new Set();
  let kStar = 0, falseCerts = 0, dupCerts = 0, totalCerts = 0, labels = 0;
  const kStarByLvl = new Int32Array(L);
  const trueDiscoveredHids = Array.from({ length: L }, () => new Set());
  let exhausted = false;

  // Non-degeneracy telemetry.
  let shufBirths = 0, shufMods = 0, shufChanceCorrect = 0, shufTests = 0;
  let wipeEvents = 0, modulesWiped = 0;
  let inLifeDiscoveries = 0, birthsReset = 0;
  const epochPeakProc = [0, 0, 0];

  const evalCertify = (taskId, mod, resIdx) => {
    totalCerts++;
    const modGlobal = Math.floor(taskId / N_RES);
    const trueMod = trueMods[modGlobal], trueRes = taskId % N_RES;
    const predTT = new Uint32Array(W), trueTT = new Uint32Array(W);
    for (let i = 0; i < W; i++) {
      predTT[i] = (mod.tt[i] ^ RES_TT[resIdx][i]) >>> 0;
      trueTT[i] = (trueMod.tt[i] ^ RES_TT[trueRes][i]) >>> 0;
    }
    if (!eqTT(predTT, trueTT)) { falseCerts++; return false; }
    const key = ttKey(predTT);
    if (certifiedTT.has(key)) { dupCerts++; return false; }
    certifiedTT.add(key);
    kStar++;
    kStarByLvl[Math.floor(modGlobal / K)]++;
    return true;
  };

  const pickTask = () => {
    const startLvl = Math.floor(rBeh() * L);
    for (let dl = 0; dl < L; dl++) {
      const ell = (startLvl + dl) % L, base = ell * lawsPerLevel;
      for (let t = 0; t < 32; t++) {
        const id = base + Math.floor(rBeh() * lawsPerLevel);
        if (!almanac[id] && !claimed[id]) { claimed[id]++; return id; }
      }
      const off = Math.floor(rBeh() * lawsPerLevel);
      for (let k = 0; k < lawsPerLevel; k++) {
        const id = base + ((off + k) % lawsPerLevel);
        if (!almanac[id] && !claimed[id]) { claimed[id]++; return id; }
      }
      for (let k = 0; k < lawsPerLevel; k++) {
        const id = base + ((off + k) % lawsPerLevel);
        if (!almanac[id]) { claimed[id]++; return id; }
      }
      exhausted = true;
    }
    exhausted = true;
    return -1;
  };

  const shuffleInPlace = (arr, rng) => {
    for (let a = arr.length - 1; a > 0; a--) {
      const b = Math.floor(rng() * (a + 1));
      const t = arr[a]; arr[a] = arr[b]; arr[b] = t;
    }
  };

  const buildQueue = f => {
    const q = [], seen = new Set();
    const sorted = [...f.proc].sort((a, b) => b.score - a.score || a.mod.hid - b.mod.hid);
    for (const e of sorted) {
      if (!seen.has(e.mod.hid)) { seen.add(e.mod.hid); q.push({ mod: e.mod, scrambled: e.scrambled }); }
    }
    if (armCompCap > 0 && f.proc.length >= 3) {
      const byLvl = Array.from({ length: L }, () => []);
      for (const e of f.proc) if (e.mod.lvl >= 1 && e.mod.lvl < L) byLvl[e.mod.lvl].push(e);
      let added = 0;
      for (let ell = L - 1; ell >= 1 && added < armCompCap; ell--) {
        const arr = byLvl[ell];
        if (arr.length < 3) continue;
        const triples = [];
        for (let i = 0; i < arr.length; i++)
          for (let j = i + 1; j < arr.length; j++)
            for (let l = j + 1; l < arr.length; l++) triples.push([arr[i], arr[j], arr[l]]);
        shuffleInPlace(triples, rBeh);
        for (const [e0, e1, e2] of triples) {
          if (added >= armCompCap) break;
          const m = comb(e0.mod, e1.mod, e2.mod);
          if (!seen.has(m.hid)) {
            seen.add(m.hid);
            q.push({ mod: m, scrambled: e0.scrambled || e1.scrambled || e2.scrambled });
            added++;
          }
        }
      }
    }
    if (armRandL2 > 0) {
      for (let k = 0; k < armRandL2; k++) {
        const m = randModAtLevel(2, rArm, seen);
        seen.add(m.hid);
        q.push({ mod: m, scrambled: false });
      }
    }
    if (armExploreCap > 0) {
      const idx = Array.from({ length: ALL_L1.length }, (_, i) => i);
      const take = Math.min(armExploreCap, idx.length);
      for (let a = 0; a < take; a++) {
        const b = a + Math.floor(rBeh() * (idx.length - a));
        const t = idx[a]; idx[a] = idx[b]; idx[b] = t;
        const m = ALL_L1[idx[a]];
        if (!seen.has(m.hid)) { seen.add(m.hid); q.push({ mod: m, scrambled: false }); }
      }
    }
    return q;
  };

  // Load up to armBeam candidates into active parallel slots.
  const loadBatch = f => {
    f.slots.length = 0;
    if (!f.queue || f.qPos >= f.queue.length) return false;
    const end = Math.min(f.qPos + armBeam, f.queue.length);
    for (let i = f.qPos; i < end; i++) {
      const item = f.queue[i];
      if (item.scrambled) shufTests++;
      const alive = new Uint32Array(RW);
      alive.fill(0xFFFFFFFF);
      alive[RW - 1] = LAST_MASK;
      f.slots.push({ mod: item.mod, alive, dead: false, streak: 0 });
    }
    f.qPos = end;
    return true;
  };

  const assignNewTask = f => {
    if (f.taskId >= 0) claimed[f.taskId]--;
    f.taskId = pickTask();
    if (f.taskId < 0) { f.queue = null; f.slots.length = 0; return; }
    f.queue = buildQueue(f);
    f.qPos = 0;
    loadBatch(f);
  };

  const addOrBumpProc = (f, mod) => {
    if (!learnProc) return;
    const hit = f.proc.find(e => e.mod.hid === mod.hid);
    if (hit) { hit.score++; hit.scrambled = false; return; }
    inLifeDiscoveries++;
    if (trueHidSet.has(mod.hid) && mod.lvl >= 1 && mod.lvl <= L) trueDiscoveredHids[mod.lvl - 1].add(mod.hid);
    f.proc.push({ mod, score: 1, scrambled: false });
    if (f.proc.length > Lmax) {
      let worst = 0;
      for (let i = 1; i < f.proc.length; i++) if (f.proc[i].score < f.proc[worst].score) worst = i;
      f.proc.splice(worst, 1);
    }
  };

  let nextId = 0;
  const mkFly = (age, proc) => {
    const f = { id: nextId++, age, proc, lawsFound: 0, labelsUsed: 0, taskId: -1, queue: null, qPos: 0, slots: [] };
    assignNewTask(f);
    return f;
  };

  const cloneProc = proc => proc.map(e => ({ mod: e.mod, score: e.score, scrambled: e.scrambled }));

  const pickMentor = excludeIdx => {
    let best = -1, bestRate = -1, bestLaws = -1;
    for (let t = 0; t < qTour; t++) {
      let idx = Math.floor(rBeh() * (P - 1));
      if (idx >= excludeIdx) idx++;
      const f = flies[idx];
      const rate = f.lawsFound / (f.labelsUsed || 1);
      if (best < 0 || rate > bestRate || (rate === bestRate && f.lawsFound > bestLaws)) {
        best = idx; bestRate = rate; bestLaws = f.lawsFound;
      }
    }
    return flies[best];
  };

  const inheritProc = slotIdx => {
    if (arm === 'DATA-MATCHED') return [];
    if (arm === 'BEST-FIXED') return cloneProc(fixedBaseProc);
    if (arm === 'NOINHERIT-PROC') { birthsReset++; return []; }
    const p1 = pickMentor(slotIdx), p2 = pickMentor(slotIdx);
    const byHid = new Map();
    for (const e of p1.proc) byHid.set(e.mod.hid, { mod: e.mod, score: e.score, scrambled: e.scrambled });
    for (const e of p2.proc) {
      const ex = byHid.get(e.mod.hid);
      if (ex) { ex.score = Math.max(ex.score, e.score); ex.scrambled = ex.scrambled && e.scrambled; }
      else byHid.set(e.mod.hid, { mod: e.mod, score: e.score, scrambled: e.scrambled });
    }
    const merged = [...byHid.values()].sort((a, b) => b.score - a.score || a.mod.hid - b.mod.hid).slice(0, Lmax);
    if (arm !== 'SHUFFLE-PROC') return merged;
    if (merged.length > 0) shufBirths++;
    const used = new Set(), scrambled = [];
    for (const e of merged) {
      const m = randModAtLevel(e.mod.lvl, rArm, used);
      used.add(m.hid);
      shufMods++;
      if (trueHidSet.has(m.hid)) shufChanceCorrect++;
      scrambled.push({ mod: m, score: e.score, scrambled: true });
    }
    hooks.onShuffle?.({ before: merged, after: scrambled, p1Proc: p1.proc, p2Proc: p2.proc });
    return scrambled;
  };

  const flies = [];
  for (let k = 0; k < P; k++) {
    const initProc = arm === 'BEST-FIXED' ? cloneProc(fixedBaseProc) : [];
    flies.push(mkFly(Math.floor(rBeh() * Lf), initProc));
  }

  const traj = [];
  for (let t = 1; t <= ticks; t++) {
    if (arm === 'WIPE-PROC' && (t === wipeEvery + 1 || t === 2 * wipeEvery + 1)) {
      wipeEvents++;
      for (const f of flies) {
        modulesWiped += f.proc.length;
        f.proc = [];
        f.lawsFound = 0;
        f.labelsUsed = 0;
        if (f.taskId >= 0) {
          f.queue = buildQueue(f);
          f.qPos = 0;
          loadBatch(f);
        }
      }
      hooks.onWipe?.({ t, wipeEvents, modulesWiped });
    }

    for (let k = 0; k < P; k++) {
      const f = flies[k];
      if (f.taskId >= 0) {
        if (almanac[f.taskId]) assignNewTask(f);
        if (f.taskId >= 0 && f.slots.length === 0) assignNewTask(f);
        if (f.taskId >= 0 && f.slots.length > 0) {
          const x = Math.floor(rBeh() * N_IN);
          const modGlobal = Math.floor(f.taskId / N_RES), trueRes = f.taskId % N_RES;
          const word = x >> 5, bit = x & 31;
          const y = ((trueMods[modGlobal].tt[word] ^ RES_TT[trueRes][word]) >>> bit) & 1;
          const mBase = x * RW;
          labels++;
          f.labelsUsed++;

          let anyAlive = false, certifiedSlot = null;
          for (let si = 0; si < f.slots.length; si++) {
            const sl = f.slots[si];
            if (sl.dead) continue;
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
              if (cnt === 1 && ++sl.streak >= mConf && !certifiedSlot) certifiedSlot = sl;
            }
          }
          if (certifiedSlot) {
            const resIdx = firstBitArr(certifiedSlot.alive);
            almanac[f.taskId] = 1;
            evalCertify(f.taskId, certifiedSlot.mod, resIdx);
            addOrBumpProc(f, certifiedSlot.mod);
            f.lawsFound++;
            assignNewTask(f);
          } else if (!anyAlive) {
            if (!loadBatch(f)) assignNewTask(f);
          }
        }
      } else {
        labels++;
        f.labelsUsed++;
      }

      if (++f.age >= Lf) {
        if (f.taskId >= 0) { claimed[f.taskId]--; f.taskId = -1; }
        const childProc = inheritProc(k);
        flies[k] = mkFly(0, childProc);
      }
    }

    if (t % every === 0) {
      let sumProc = 0, maxLvl = 0;
      for (const f of flies) {
        sumProc += f.proc.length;
        for (const e of f.proc) if (e.mod.lvl > maxLvl) maxLvl = e.mod.lvl;
      }
      const meanProc = sumProc / P;
      const ep = t <= wipeEvery ? 0 : t <= 2 * wipeEvery ? 1 : 2;
      if (meanProc > epochPeakProc[ep]) epochPeakProc[ep] = meanProc;
      traj.push({ t, labels, kStar, totalCerts, falseCerts, meanProc: +meanProc.toFixed(2), maxLvl });
    }
  }

  hooks.onEnd?.({ trueMods, trueLevels, flies, kStar, kStarByLvl: [...kStarByLvl], certifiedTT, labels });
  return {
    seed, arm, traj, labels, kStar, kStarByLvl: [...kStarByLvl], totalCerts, falseCerts, dupCerts,
    exhausted, nLaws,
    trueDiscoveredByLvl: trueDiscoveredHids.map(s => s.size),
    shufBirths, shufMods, shufChanceCorrect, shufTests,
    wipeEvents, modulesWiped, epochPeakProc: epochPeakProc.map(x => +x.toFixed(2)),
    inLifeDiscoveries, birthsReset,
  };
}
