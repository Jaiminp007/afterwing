// Afterwing Planet v3: flies terraform a barren planet.
//
// Planet. N x N torus, barren except a small fertile seed patch. Food regrows only on fertile cells.
// A cell is fertile while some structure covers it: a structure of level L covers radius rho(L) =
// 1 + floor(L / rhoStep). Higher tech greens more land. Structures persist across generations.
// Building (the flies' own learning). A level-k structure goes on a fertile cell that has a level
// k-1 structure on a *different* cell within radius R (level 1 needs only fertility). Its hidden recipe
// has k positions of A symbols, found by trial and error; partial progress is a scaffold on the cell.
// Each level needs a material (Zipf-distributed per block of levels). A fly's attempts per tick are
// sqrt(skill[m]) * (1 + nearbyStructures / toolDiv) if its skill meets the craft depth of that level,
// else it practises (one attempt's worth of learning, no progress). Skill grows by practice with
// diminishing returns and is inherited by children.
// Capability: fertile area (cells). Also logged: frontier level, structures, population, skill.
//
// Arms: FULL | NOLEARN (skill fixed) | NOINHERIT (children start at skill 1) |
// SHUFFLE (children inherit the skill vector permuted across materials) | WIPE (all structures and
// scaffolds destroyed every wipeEvery ticks; the seed patch stays fertile).
export function rng32(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
export const mix = x => { x = (x >>> 0) ^ 0x9e3779b9; x = Math.imul(x ^ x >>> 16, 0x85ebca6b); x = Math.imul(x ^ x >>> 13, 0xc2b2ae35); return (x ^ x >>> 16) >>> 0 || 1; };

export const CFG = Object.freeze({
  N: 64, seedR: 3, A: 16, M: 6, R: 2, matBlock: 8, skillPerLevel: 4, rhoStep: 4, rhoMax: 6,
  ticks: 20000, every: 500, founders: 40, cap: 4000, maxAge: 300, metab: .5, moveNoise: .2,
  foodCap: 4, regrow: .3, eat: 2, repAt: 20, eta: .02, toolDiv: 8, wipeEvery: 300,
});

export function run(seed, arm, cfg = {}) {
  const C = { ...CFG, ...cfg }, N = C.N, NN = N * N;
  const rWorld = rng32(mix(seed ^ 0x504c414e)), rBeh = rng32(mix(seed)), rArm = rng32(mix(seed ^ 0x41524d53)), rSearch = rng32(mix(seed ^ 0x53524348));
  const idx = (x, y) => ((y + N) % N) * N + ((x + N) % N);
  const zipf = []; { let z = 0; for (let m = 0; m < C.M; m++) z += 1 / (m + 1); let c = 0; for (let m = 0; m < C.M; m++) { c += 1 / (m + 1) / z; zipf.push(c); } }
  const mat = []; const matOf = k => { const b = Math.floor(k / C.matBlock); while (mat.length <= b) { const u = rWorld(); let m = 0; while (m < C.M - 1 && u > zipf[m]) m++; mat.push(m); } return mat[b]; };
  const depth = [0]; const depthOf = k => { while (depth.length <= k) { const j = depth.length, m = matOf(j); let d = 0; for (let i = j; i >= 1; i--) if (matOf(i) === m) d++; depth.push(d); } return depth[k]; };
  const need = k => 1 + (depthOf(k) - 1) / C.skillPerLevel;
  const rho = L => L > 0 ? Math.min(C.rhoMax, 1 + Math.floor(L / C.rhoStep)) : 0;

  const level = new Int32Array(NN), cover = new Int32Array(NN), food = new Float64Array(NN);
  const scTarget = new Int32Array(NN), scPos = new Int32Array(NN), scNeed = new Float64Array(NN);
  const cx = Math.floor(N / 2), cy = Math.floor(N / 2), seedCells = new Uint8Array(NN);
  for (let dy = -C.seedR; dy <= C.seedR; dy++) for (let dx = -C.seedR; dx <= C.seedR; dx++) if (dx * dx + dy * dy <= C.seedR * C.seedR) { const i = idx(cx + dx, cy + dy); seedCells[i] = 1; food[i] = C.foodCap; }
  const fertile = i => seedCells[i] || cover[i] > 0;
  let fertileCount = seedCells.reduce((a, b) => a + b, 0);
  function setCover(c, r, delta) { const x0 = c % N, y0 = Math.floor(c / N); for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (dx * dx + dy * dy > r * r) continue; const i = idx(x0 + dx, y0 + dy); const was = fertile(i); cover[i] += delta; const now = fertile(i); if (was !== now) fertileCount += now ? 1 : -1; } }
  function setLevel(c, L) { const r0 = rho(level[c]), r1 = rho(L); if (r0) setCover(c, r0, -1); level[c] = L; if (r1) setCover(c, r1, 1); }
  const drawNeed = () => 1 + Math.floor(rSearch() * C.A);
  function local(x, y) { let n = 0, mx = 0; for (let dy = -C.R; dy <= C.R; dy++) for (let dx = -C.R; dx <= C.R; dx++) { if (!dx && !dy) continue; const L = level[idx(x + dx, y + dy)]; if (L) { n++; if (L > mx) mx = L; } } return [n, mx]; }

  const newFly = (x, y, e, sigma) => ({ x, y, e, age: 0, sigma });
  let flies = [];
  for (let i = 0; i < C.founders; i++) flies.push(newFly(cx + Math.floor(rBeh() * 5) - 2, cy + Math.floor(rBeh() * 5) - 2, 15, new Float64Array(C.M).fill(1)));
  const traj = []; let builds = 0, reseeds = 0;
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  for (let t = 1; t <= C.ticks; t++) {
    if (arm === 'WIPE' && t % C.wipeEvery === 0) { for (let i = 0; i < NN; i++) if (level[i]) setLevel(i, 0); scTarget.fill(0); }
    for (let i = 0; i < NN; i++) if (fertile(i)) food[i] = Math.min(C.foodCap, food[i] + C.regrow); else food[i] = 0;
    const born = [];
    for (let fi = flies.length - 1; fi >= 0; fi--) {
      const f = flies[fi];
      let bx = f.x, by = f.y, bv = food[idx(f.x, f.y)];
      for (const [dx, dy] of DIRS) { const v = food[idx(f.x + dx, f.y + dy)]; if (v > bv) { bv = v; bx = f.x + dx; by = f.y + dy; } }
      if (rBeh() < C.moveNoise) { const d = DIRS[Math.floor(rBeh() * 4)]; bx = f.x + d[0]; by = f.y + d[1]; }
      f.x = (bx + N) % N; f.y = (by + N) % N;
      const c = idx(f.x, f.y), take = Math.min(C.eat, food[c]); food[c] -= take; f.e += take - C.metab; f.age++;
      if (fertile(c)) {
        const [n, mx] = local(f.x, f.y), target = mx + 1;
        if (level[c] < target) {
          if (scTarget[c] !== target) { scTarget[c] = target; scPos[c] = 0; scNeed[c] = drawNeed(); }
          const m = matOf(target), ok = f.sigma[m] >= need(target);
          const rate = ok ? Math.sqrt(f.sigma[m]) * (1 + n / C.toolDiv) : 0;
          let att = Math.floor(rate) + (rArm() < rate - Math.floor(rate) ? 1 : 0), used = 0;
          while (att > 0) {
            const step = Math.min(att, scNeed[c]); scNeed[c] -= step; att -= step; used += step;
            if (scNeed[c] <= 0) { scPos[c]++; if (scPos[c] >= target) { setLevel(c, target); builds++; scTarget[c] = 0; break; } scNeed[c] = drawNeed(); }
          }
          if (arm !== 'NOLEARN') f.sigma[m] += C.eta * Math.max(used, 1) / (1 + f.sigma[m]);
        }
      }
      if (f.e >= C.repAt && flies.length + born.length < C.cap) {
        f.e /= 2;
        let s;
        if (arm === 'NOINHERIT') s = new Float64Array(C.M).fill(1);
        else if (arm === 'SHUFFLE') { const p = [...Array(C.M).keys()]; for (let i = C.M - 1; i > 0; i--) { const j = Math.floor(rArm() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } s = Float64Array.from(p, i => f.sigma[i]); }
        else s = Float64Array.from(f.sigma);
        const d = DIRS[Math.floor(rBeh() * 4)];
        born.push(newFly(f.x + d[0], f.y + d[1], f.e, s));
      }
      if (f.e <= 0 || f.age >= C.maxAge) { flies[fi] = flies[flies.length - 1]; flies.pop(); }
    }
    for (const b of born) flies.push(b);
    if (!flies.length) { reseeds++; for (let i = 0; i < 10; i++) flies.push(newFly(cx, cy, 15, new Float64Array(C.M).fill(1))); }
    if (t % C.every === 0) {
      let mx = 0, ns = 0; for (let i = 0; i < NN; i++) if (level[i]) { ns++; if (level[i] > mx) mx = level[i]; }
      let sg = 0; for (const f of flies) sg += Math.log(Math.max(...f.sigma));
      traj.push({ t, area: fertileCount, frontier: mx, structures: ns, pop: flies.length, logSkill: flies.length ? sg / flies.length : 0 });
    }
  }
  return { seed, arm, traj, builds, reseeds, final: traj[traj.length - 1] };
}
