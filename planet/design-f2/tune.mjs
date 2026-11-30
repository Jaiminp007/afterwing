// Dev-only tuning & BEST-FIXED menu sweep on dev seeds 1-5 ONLY.
// Leave-one-out evaluation for dev-prior candidates so no prior is ever scored on its own training world.
// usage: node tune.mjs
import { run, runSeedAll, buildWorld, buildTape, CFG } from './world.mjs';
import { scoreRun, scoreProbes, verdictOf, ARMS } from './gate.mjs';

const DEV_SEEDS = [1, 2, 3, 4, 5];

// Precompute shared (world, tape) for dev seeds 1-5 + FULL snapshots for leave-one-out dev priors.
const devShared = {};
const devFullStates = {};
for (const s of DEV_SEEDS) {
  const world = buildWorld(s, CFG.C, CFG.L, CFG.K1, CFG.Kctx);
  const trainTTs = new Set();
  const tape = buildTape(s, world, {
    P: CFG.P, C: CFG.C, L: CFG.L, W_task: CFG.W_task, E: CFG.E, salt: 0x54415045, excludeTTs: trainTTs,
  });
  devShared[s] = { world, tape, trainTTs };
  const rFull = run(s, 'FULL', CFG, { captureSnapshots: true }, devShared[s]);
  // Merge final population's (lib, policy) as a world prior.
  const mergedLib = new Map();
  const mergedPol = Array.from({ length: CFG.C }, () => new Map());
  for (const f of rFull.snapEnd) {
    for (const [h, m] of f.lib) mergedLib.set(h, m);
    for (let c = 0; c < CFG.C; c++) {
      for (const [h, v] of f.policy[c]) {
        const prev = mergedPol[c].get(h) ?? 0;
        if (v.score > prev) mergedPol[c].set(h, v.score);
      }
    }
  }
  devFullStates[s] = {
    libMods: [...mergedLib.values()].slice(0, CFG.Lmax),
    polEntries: mergedPol.map(m => [...m.entries()]),
  };
}

const MENU = [
  { name: 'BF_L1_B5', spec: { kind: 'L1_ENUM', exploreCap: 48, beam: CFG.B } },
  { name: 'BF_L1_B5_FULL', spec: { kind: 'L1_ENUM', exploreCap: 120, beam: CFG.B } },
  { name: 'BF_L1_B15', spec: { kind: 'L1_ENUM', exploreCap: 120, beam: 15 } },
  { name: 'BF_BATCH_L1', spec: { kind: 'L1_ENUM', exploreCap: 120, beam: 120 } },
  { name: 'BF_MIX_L2_B5', spec: { kind: 'L1_ENUM', exploreCap: 48, beam: CFG.B, randL2: 16 } },
  { name: 'BF_RAND_LIB', spec: { kind: 'RAND_LIB', counts: [[1, 20], [2, 20], [3, 20]], randPolicy: 10, exploreCap: 48, beam: CFG.B } },
  { name: 'BF_DEV_PRIOR_LOO', loo: true, withPol: true },
  { name: 'BF_DEV_LIB_LOO', loo: true, withPol: false },
];

console.log('=== BEST-FIXED menu sweep (dev seeds 1-5) ===');
for (const item of MENU) {
  let sumK = 0, sumE3 = 0;
  for (const s of DEV_SEEDS) {
    let spec = item.spec;
    if (item.loo) {
      const donor = (s % 5) + 1; // strictly held-out dev seed
      const st = devFullStates[donor];
      spec = {
        kind: 'PRESET_STATE',
        libMods: st.libMods,
        polEntries: item.withPol ? st.polEntries : null,
        exploreCap: 48,
        beam: CFG.B,
      };
    }
    const r = run(s, 'BEST-FIXED', { ...CFG, fixedSpec: spec }, {}, devShared[s]);
    const sc = scoreRun(r);
    sumK += sc.kStarT;
    sumE3 += sc.E3;
  }
  const meanK = sumK / DEV_SEEDS.length;
  const meanE3 = sumE3 / DEV_SEEDS.length;
  console.log(
    item.name.padEnd(18),
    `meanK*=${meanK.toFixed(1).padStart(7)}`,
    `meanE3=${(meanE3 * 1e3).toFixed(3).padStart(7)}e-3`,
    `L/law=${(1 / meanE3).toFixed(0).padStart(5)}`
  );
}

console.log('\n=== Full 7-arm + probes check on dev seeds 1-5 ===');
const R = Object.fromEntries(ARMS.map(a => [a, []]));
const probes = [];
for (const s of DEV_SEEDS) {
  const t0 = Date.now();
  const res = runSeedAll(s, ARMS, CFG);
  const totSec = ((Date.now() - t0) / 1000).toFixed(2);
  for (const arm of ARMS) R[arm].push({ ...scoreRun(res.arms[arm].run), sec: res.arms[arm].sec });
  const ps = scoreProbes(s, res.probes);
  probes.push(ps);
  const f = R.FULL.at(-1), fa = R['FIXED-ACCUM'].at(-1);
  console.log(
    `seed ${s} (${totSec}s) | FULL E1/2/3=${(f.E1*1e3).toFixed(2)}/${(f.E2*1e3).toFixed(2)}/${(f.E3*1e3).toFixed(2)}e-3 K*=${f.kStarT} fc=${f.falseCerts} byLvl=[${f.kStarByLvl}]`,
    `| FA E3=${(fa.E3*1e3).toFixed(2)}e-3`,
    `| KM3 ${(ps.law3.fullE*1e3).toFixed(2)} vs ${(ps.law3.kmE*1e3).toFixed(2)} (lib ${(ps.law3.kmLibE*1e3).toFixed(2)})`,
    `| ACQ mods ${ps.acq.fullNewMods}v${ps.acq.fixedNewMods}(c${ps.acq.fixedCompNewMods}) E ${(ps.acq.fullNextE*1e3).toFixed(2)}v${(ps.acq.fixedNextE*1e3).toFixed(2)}`
  );
}

console.log('\n--- Arm summary (dev 1-5) ---');
for (const a of ARMS) {
  const xs = R[a];
  const e1 = xs.map(x => (x.E1 * 1e3).toFixed(2)).join(',');
  const e2 = xs.map(x => (x.E2 * 1e3).toFixed(2)).join(',');
  const e3 = xs.map(x => (x.E3 * 1e3).toFixed(2)).join(',');
  const dPos = xs.filter(x => x.dE > 0).length;
  const extra = a === 'WIPE-PROC'
    ? ` guided=[${xs.map(x => x.policyGuidedCerts.join('/')).join(' ')}] wiped=[${xs.map(x => x.policyEntriesWiped)}]`
    : a === 'SHUFFLE-PROC'
      ? ` evalCands=[${xs.map(x => x.shufEvalCands)}]`
      : a === 'NOINHERIT-PROC'
        ? ` forgone=[${xs.map(x => x.nonemptyTransmissionsForgone)}]`
        : '';
  console.log(`${a.padEnd(15)} dE>0:${dPos}/5 | E1:[${e1}] E2:[${e2}] E3:[${e3}]${extra}`);
}
