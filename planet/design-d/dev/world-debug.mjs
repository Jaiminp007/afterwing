// Afterwing Planet, design D: "The Method Comb". Flies compose prediction programs.
//
// Nature. The hive works one craft: an open-ended ladder of techniques. Technique i is a symbol of
// D base-3 digits (3^D symbols). Digit 0 is fresh noise every time. Digit j >= 1 follows a hidden
// nested rule drawn per world:
//     y_j(i) = a_j * y_j(i-1) + sum_{k<j} c_jk * y_k(i) + e_j   (mod 3),   a_j != 0, c_j,j-1 != 0
// so each digit is driven by the digits below it in the same technique. Rules are redrawn until every
// level is identifiable (full input rank on a sample), so exactly one candidate op fits each level.
// Methods. A method of depth d is a program: a chain of ops, op_j for j = 1..d, each a predictor of
// digit j from the previous technique and the lower digits the chain has already predicted. Searching
// with a depth-d method, a fly guesses digit 0 and the unpredicted digits, so each guess hits the
// frontier technique with probability 3^-(D-d) if its chain is right on that technique, else 0.
// Every fly is born with the innate chain op_1..op_d0 (instinct).
// Improving methods (trial and error). On a method tick (prob pM), a fly with chain depth d proposes a
// uniformly random op for level j = d+1 (3^(j+2) candidates: the more methods it already has, the
// more outputs there are to compose) and checks the composed program against the last h techniques
// written on the comb. It keeps the op only if the composed program retrodicts all h. A level-(d+1)
// op reads the outputs of levels 1..d, so it can be composed only on top of a depth-d chain.
// The method comb (built world). An accepted op is written into the hive's method library as a cell
// {level, op, parent cell}. A fly's head holds only a pointer (a word) to one library cell; the code
// lives in the comb. Teaching: a newborn is shown the words of nTeach random elders, checks each
// taught chain on the last h techniques, keeps its longest valid prefix, and adopts the deepest.
// Population. Fixed: exactly N flies, each dies at age Lf and is replaced at once. No food feedback.
// Capability C(t): number of techniques discovered (comb length minus the seeded prefix).
//
// Arms:
//   FULL      everything on.
//   FROZEN    methods never change: no method ticks (all ticks are search ticks), innate chain only.
//   NOINHERIT children are not taught a word; they start from the innate chain.
//   SHUFFLE   children get a chain of the depth they would have been taught, whose non-innate ops are
//             uniformly random candidates: the same amount of method, its content destroyed (the birth
//             check then runs on it as usual).
//   WIPE      every wipeEvery ticks, the method library is destroyed; every word then points nowhere,
//             so every fly falls back to the innate chain. The technique comb is kept.
export function rng32(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
export const mix = x => { x = (x >>> 0) ^ 0x9e3779b9; x = Math.imul(x ^ x >>> 16, 0x85ebca6b); x = Math.imul(x ^ x >>> 13, 0xc2b2ae35); return (x ^ x >>> 16) >>> 0 || 1; };

export const CFG = Object.freeze({
  D: 14, d0: 7, N: 1000, Lf: 400, pM: .1, h: 14, nTeach: 3, seedItems: 16,
  ticks: 20000, every: 25, wipeEvery: 2000,
});

function rank3(rows) {
  rows = rows.map(r => r.slice()); const m = rows[0].length; let rk = 0;
  for (let c = 0; c < m && rk < rows.length; c++) {
    let p = -1; for (let i = rk; i < rows.length; i++) if (rows[i][c]) { p = i; break; }
    if (p < 0) continue; [rows[rk], rows[p]] = [rows[p], rows[rk]];
    const inv = rows[rk][c]; for (let k = 0; k < m; k++) rows[rk][k] = (rows[rk][k] * inv) % 3; // 1^-1=1, 2^-1=2 mod 3
    for (let i = 0; i < rows.length; i++) if (i !== rk && rows[i][c]) { const f = rows[i][c]; for (let k = 0; k < m; k++) rows[i][k] = ((rows[i][k] - f * rows[rk][k]) % 3 + 3) % 3; }
    rk++;
  }
  return rk;
}
function identifiable(TRUE, D, r, apply) {
  let prev = new Int8Array(D).map(() => Math.floor(r() * 3)); const X = [];
  for (let i = 0; i < 600; i++) { const cur = new Int8Array(D); cur[0] = Math.floor(r() * 3); for (let j = 1; j < D; j++) cur[j] = apply(TRUE[j], j, prev, cur); if (i >= 100) X.push([prev, cur]); prev = cur; }
  for (let j = 1; j < D; j++) if (rank3(X.map(([p, c]) => [p[j], ...c.slice(0, j), 1])) < j + 2) return false;
  return true;
}

export function run(seed, arm, cfg = {}) {
  const C = { ...CFG, ...cfg }, D = C.D, d0 = C.d0, h = C.h;
  const rWorld = rng32(mix(seed)), rBeh = rng32(mix(seed ^ 0x42454856)), rArm = rng32(mix(seed ^ 0x41524d53));
  const ri3 = r => Math.floor(r() * 3);
  // Hidden rule: op = { a, c: Int8Array(j), e } for j = 1..D-1.
  const drawOp = (j, r) => { const c = new Int8Array(j); for (let k = 0; k < j; k++) c[k] = ri3(r); return { a: ri3(r), c, e: ri3(r) }; };
  const apply = (o, j, prev, cur) => { let s = o.a * prev[j] + o.e; for (let k = 0; k < j; k++) s += o.c[k] * cur[k]; return s % 3; };
  // Draw the hidden rule (a_j != 0, c_j,j-1 != 0), redrawing until every level is identifiable: on a
  // 500-technique sample the inputs of op_j have full affine rank, so exactly one candidate op fits.
  const rRule = rng32(mix(seed ^ 0x52554c45));
  let TRUE, redraws = -1;
  do {
    redraws++; TRUE = [null];
    for (let j = 1; j < D; j++) { const o = drawOp(j, rRule); if (o.c[j - 1] === 0) o.c[j - 1] = 1 + Math.floor(rRule() * 2); if (o.a === 0) o.a = 1 + Math.floor(rRule() * 2); TRUE.push(o); }
  } while (!identifiable(TRUE, D, rRule, apply));
  // Technique sequence, generated on demand.
  let cap = 1 << 16, items = new Int8Array(cap * D), n = 0;
  const nextItem = () => {
    if (n === cap) { const b = new Int8Array(cap * 2 * D); b.set(items); items = b; cap *= 2; }
    const o = n * D;
    if (n === 0) for (let j = 0; j < D; j++) items[j] = ri3(rWorld);
    else { const prev = items.subarray(o - D, o), cur = items.subarray(o, o + D); cur[0] = ri3(rWorld); for (let j = 1; j < D; j++) cur[j] = apply(TRUE[j], j, prev, cur); }
    n++;
  };
  // Comb length K: techniques 0..K-1 are discovered (written). The frontier is technique K.
  for (let i = 0; i <= C.seedItems; i++) nextItem();
  let K = C.seedItems; const K0 = K;
  const opOk = (o, j, i) => { const b = i * D; return apply(o, j, items.subarray(b - D, b), items.subarray(b, b + D)) === items[b + j]; };
  // Method cells. root = innate chain (always alive, always right). ok(i): chain right on technique i.
  let gen = 0;
  const root = { level: d0, op: null, parent: null, gen: -1, mi: -1, mv: true };
  const alive = e => e === root || e.gen === gen || e.gen === -2; // -2: private (SHUFFLE) chains
  const ok = (e, i) => { if (e === root) return true; if (e.mi === i) return e.mv; const v = ok(e.parent, i) && opOk(e.op, e.level, i); e.mi = i; e.mv = v; return v; };
  const okRecent = (e) => { for (let i = K - h; i < K; i++) if (!ok(e, i)) return false; return true; };
  let libSize = 0, accepts = 0, falseAccepts = 0, checks = 0; const acceptLog = []; const falseCells = [];
  // Fly: { age, m (cell), hits }
  const birthCheck = m => { // keep the longest valid prefix
    const chain = []; for (let e = m; e !== root; e = e.parent) chain.push(e);
    let best = root; for (let q = chain.length - 1; q >= 0; q--) { if (!okRecent(chain[q])) break; best = chain[q]; }
    return best;
  };
  const newFly = (m, age) => ({ age, m: m === root ? root : birthCheck(m), hits: 0 });
  const flies = []; for (let i = 0; i < C.N; i++) flies.push(newFly(root, Math.floor(rBeh() * C.Lf)));
  const pM = arm === 'FROZEN' ? 0 : C.pM;
  const traj = []; let discoveries = 0;
  const isTrue = (o, j) => { const t = TRUE[j]; if (o.a !== t.a || o.e !== t.e) return false; for (let k = 0; k < j; k++) if (o.c[k] !== t.c[k]) return false; return true; };

  for (let t = 1; t <= C.ticks; t++) {
    if (arm === 'WIPE' && t % C.wipeEvery === 0) { gen++; libSize = 0; for (const f of flies) f.m = root; }
    for (let q = 0; q < flies.length; q++) {
      const f = flies[q];
      if (!alive(f.m)) f.m = root;
      const d = f.m.level;
      if (rBeh() < pM) { // method tick
        if (d >= D - 1) continue;
        checks++;
        const j = d + 1, cand = drawOp(j, rBeh);
        const cell = { level: j, op: cand, parent: f.m, gen, mi: -1, mv: false };
        if (okRecent(cell)) { libSize++; accepts++; acceptLog.push([t, j, isTrue(cand, j), K]); falseCells.push(cell); if (!isTrue(cand, j)) falseAccepts++; f.m = cell; }
      } else { // search tick: one guess at the frontier technique K
        if (!ok(f.m, K)) continue;
        if (rBeh() < Math.pow(3, -(D - d))) { f.hits++; discoveries++; K++; if (K >= n) nextItem(); }
      }
    }
    // ageing, death, birth (fixed N)
    for (let q = 0; q < flies.length; q++) {
      const f = flies[q]; f.age++;
      if (f.age < C.Lf) continue;
      // Teaching: the newborn is shown the words of nTeach random elders, checks each taught chain on the
      // comb (longest valid prefix), and keeps the deepest.
      let pm = root;
      for (let u = 0; u < C.nTeach; u++) {
        let g = flies[Math.floor(rBeh() * flies.length)]; if (g === f) g = flies[(q + 1) % flies.length];
        if (!alive(g.m) || g.m.level <= pm.level) continue;
        const v = birthCheck(g.m); if (v.level > pm.level) pm = v;
      }
      let m;
      if (arm === 'NOINHERIT' || arm === 'FROZEN') m = root;
      else if (arm === 'SHUFFLE') { m = root; for (let j = d0 + 1; j <= pm.level; j++) m = { level: j, op: drawOp(j, rArm), parent: m, gen: -2, mi: -1, mv: false }; }
      else m = pm;
      flies[q] = newFly(m, 0);
    }
    if (t % C.every === 0) {
      let sd = 0, md = 0; for (const f of flies) { const d = alive(f.m) ? f.m.level : d0; sd += d; if (d > md) md = d; }
      traj.push({ t, cap: K - K0, meanDepth: sd / flies.length, maxDepth: md, lib: libSize });
    }
  }
  return { falseCells, ok, nItems: () => n, getK: () => K, seed, arm, traj, discoveries, accepts, falseAccepts, checks, redraws, acceptLog };
}
