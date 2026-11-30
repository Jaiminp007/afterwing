// Afterwing Planet (v2): an open-ended built world for the flies.
//
// World. N x N torus. Each cell has food that regrows, and may hold one structure of level L >= 1.
// Structures enrich food around them (a richer world feeds more flies) and act as tools (more nearby
// structure means faster work). They persist across generations.
// Open-ended tech tree. Level k is built on a cell that has a level k-1 structure within radius R
// (level 1 needs none). Its hidden recipe has k positions, each one of A symbols; the builders find it
// by trial and error. Partial progress lives in the world as a scaffold on the cell (stigmergy), so
// every fly working there pools its attempts, and later generations continue it. Each level k needs a
// hidden material mat[k] (one of M), drawn per world.
// The flies' own learning (learning by doing). Each fly has a craft skill per material, sigma[m].
// Its attempts per tick on a level that needs material m are sigma[m] * (1 + local tool sum / toolDiv)
// (stochastic rounding), and every attempt it makes improves sigma[m] by eta (practice). So skill makes
// practice faster and practice raises skill: the improver improves itself.
// Inheritance. A child inherits its parent's skill vector (cultural transmission of craft).
// Endpoint. frontier(t) = highest structure level standing at t.
//
// Arms (registered controls):
//   FULL      everything on.
//   NOLEARN   no learning by doing: sigma stays at its starting value.
//   NOINHERIT children start with sigma = 1 (nothing passed on).
//   SHUFFLE   children inherit the parent's skill vector randomly permuted across materials
//             (same amount of skill, information about which craft is which destroyed).
//   WIPE      every structure and scaffold is destroyed every wipeEvery ticks.
export function rng32(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
export const mix = x => { x = (x >>> 0) ^ 0x9e3779b9; x = Math.imul(x ^ x >>> 16, 0x85ebca6b); x = Math.imul(x ^ x >>> 13, 0xc2b2ae35); return (x ^ x >>> 16) >>> 0 || 1; };

export const CFG = Object.freeze({
  N: 32, A: 16, M: 6, R: 2, ticks: 30000, every: 500,
  founders: 60, cap: 600, maxAge: 300, metab: 1, moveNoise: .15,
  food0: 3, foodCap: 4, regrow: .02, enrich: .01, capPerLevel: .3, enrichMax: 2,
  eat: 3, repAt: 30, eta: .02, toolDiv: 8, wipeEvery: 300, skillPerLevel: 3, matBlock: 10, maxFrontier: 3000,
});

export function run(seed, arm, cfg = {}) {
  const C = { ...CFG, ...cfg }, N = C.N, NN = N * N;
  const rWorld = rng32(mix(seed ^ 0x504c414e)), rBeh = rng32(mix(seed)), rArm = rng32(mix(seed ^ 0x41524d53)), rSearch = rng32(mix(seed ^ 0x53524348));
  const zipf = []; { let z = 0; for (let m = 0; m < C.M; m++) z += 1 / (m + 1); let c = 0; for (let m = 0; m < C.M; m++) { c += 1 / (m + 1) / z; zipf.push(c); } }
  const mat = []; const matOf = k => { const b = Math.floor(k / C.matBlock); while (mat.length <= b) { const u = rWorld(); let m = 0; while (m < C.M - 1 && u > zipf[m]) m++; mat.push(m); } return mat[b]; };
  // craft depth: level k's depth in its own material = how many levels <= k use that material.
  // Working on level k needs skill >= 1 + depth(k) / skillPerLevel in that material.
  const depth = [0]; const depthOf = k => { while (depth.length <= k) { const j = depth.length, m = matOf(j); let d = 0; for (let i = j; i >= 1 && d < 1e9; i--) if (matOf(i) === m) d++; depth.push(d); } return depth[k]; };
  const need = k => 1 + depthOf(k) / C.skillPerLevel;
  const level = new Int32Array(NN), food = new Float64Array(NN).fill(C.food0);
  // scaffold per cell: target level, current position, remaining attempts needed for this position
  const scTarget = new Int32Array(NN), scPos = new Int32Array(NN), scNeed = new Float64Array(NN);
  const idx = (x, y) => ((y + N) % N) * N + ((x + N) % N);
  const newFly = (x, y, e, sigma) => ({ x, y, e, age: 0, sigma });
  let flies = [];
  for (let i = 0; i < C.founders; i++) flies.push(newFly(Math.floor(rBeh() * N), Math.floor(rBeh() * N), 15, new Float64Array(C.M).fill(1)));
  const traj = []; let builds = 0, reseeds = 0;
  const drawNeed = () => 1 + Math.floor(rSearch() * C.A); // position of the right symbol in a random search order
  // neighbours only (the cell itself excluded): height needs a broad base of other structures
  function local(x, y) { let s = 0, mx = 0; for (let dy = -C.R; dy <= C.R; dy++) for (let dx = -C.R; dx <= C.R; dx++) { if (!dx && !dy) continue; const L = level[idx(x + dx, y + dy)]; s += L; if (L > mx) mx = L; } return [s, mx]; }

  for (let t = 1; t <= C.ticks; t++) {
    if (arm === 'WIPE' && t % C.wipeEvery === 0) { level.fill(0); scTarget.fill(0); }
    for (let i = 0; i < NN; i++) { const L = level[i]; food[i] = Math.min(C.foodCap + C.capPerLevel * Math.min(L, 40), food[i] + C.regrow + Math.min(C.enrichMax, C.enrich * L)); }
    const born = [];
    for (let fi = flies.length - 1; fi >= 0; fi--) {
      const f = flies[fi];
      let bx = f.x, by = f.y, bv = food[idx(f.x, f.y)];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = food[idx(f.x + dx, f.y + dy)]; if (v > bv) { bv = v; bx = f.x + dx; by = f.y + dy; } }
      if (rBeh() < C.moveNoise) { const d = Math.floor(rBeh() * 4); bx = f.x + [1, -1, 0, 0][d]; by = f.y + [0, 0, 1, -1][d]; }
      f.x = (bx + N) % N; f.y = (by + N) % N;
      const c = idx(f.x, f.y), take = Math.min(C.eat, food[c]); food[c] -= take; f.e += take - C.metab; f.age++;
      // work on the scaffold here
      const [sum, mx] = local(f.x, f.y), target = mx + 1;
      if (level[c] < target) {
        if (scTarget[c] !== target) { scTarget[c] = target; scPos[c] = 0; scNeed[c] = drawNeed(); }
        const m = matOf(target), rate = f.sigma[m] >= need(target) ? Math.sqrt(f.sigma[m]) * (1 + sum / C.toolDiv) : 0;
        let att = Math.floor(rate) + (rArm() < rate - Math.floor(rate) ? 1 : 0), used = 0;
        while (att > 0) {
          const step = Math.min(att, scNeed[c]); scNeed[c] -= step; att -= step; used += step;
          if (scNeed[c] <= 0) { scPos[c]++; if (scPos[c] >= target) { level[c] = target; builds++; scTarget[c] = 0; break; } scNeed[c] = drawNeed(); }
        }
        if (arm !== 'NOLEARN') f.sigma[m] += C.eta * Math.max(used, rate === 0 ? 1 : 0) / (1 + f.sigma[m]);
      }
      if (f.e >= C.repAt && flies.length + born.length < C.cap) {
        f.e /= 2;
        let s;
        if (arm === 'NOINHERIT') s = new Float64Array(C.M).fill(1);
        else if (arm === 'SHUFFLE') { const p = [...Array(C.M).keys()]; for (let i = C.M - 1; i > 0; i--) { const j = Math.floor(rArm() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } s = Float64Array.from(p, i => f.sigma[i]); }
        else s = Float64Array.from(f.sigma);
        born.push(newFly((f.x + 1) % N, f.y, f.e, s));
      }
      if (f.e <= 0 || f.age >= C.maxAge) { flies[fi] = flies[flies.length - 1]; flies.pop(); }
    }
    for (const b of born) flies.push(b);
    if (!flies.length) { reseeds++; for (let i = 0; i < 10; i++) flies.push(newFly(Math.floor(rBeh() * N), Math.floor(rBeh() * N), 15, new Float64Array(C.M).fill(1))); }
    if (t % C.every === 0 || t === C.ticks) {
      let mx = 0, sum = 0; for (let i = 0; i < NN; i++) { if (level[i] > mx) mx = level[i]; sum += level[i]; }
      let sg = 0; for (const f of flies) sg += Math.log(Math.max(...f.sigma)); traj.push({ t, frontier: mx, built: sum, pop: flies.length, logSkill: flies.length ? sg / flies.length : 0 });
      if (mx > C.maxFrontier) { traj.capped = t; break; }
    }
  }
  return { seed, arm, traj, builds, reseeds, final: traj[traj.length - 1] };
}
