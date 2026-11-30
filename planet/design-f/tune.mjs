// Dev-only diagnostic and BEST-FIXED selector on dev seeds 1-5 ONLY.
// Never touches exploration seeds (7801-7816) or reserved seeds (960000-999999).
import { run, buildWorld, CFG } from './world.mjs';
import { score, verdictOf, ARMS } from './gate.mjs';

const DEV_SEEDS = [1, 2, 3, 4, 5];

// 1. Collect dev-world modules from dev seeds 1-5 for the BF_DEVPRIOR candidate.
//    To avoid evaluating a dev seed on its own modules, BF_DEVPRIOR uses modules from the OTHER dev seeds
//    (or top modules from dev seeds 1-2 tested on 3-5, and vice versa); for test worlds, all 5 dev seeds'
//    most frequent / sampled modules are available (capped at 18: 6 L1 + 6 L2 + 6 L3 from dev seed 1).
const devWorld1 = buildWorld(1, CFG.L, CFG.K);
const devPresetMods = [...devWorld1.levels[0], ...devWorld1.levels[1], ...devWorld1.levels[2]];

const FIXED_MENU = [
  { name: 'BF_P12',       spec: { kind: 'L1_ENUM', exploreCap: 12 } },
  { name: 'BF_P24',       spec: { kind: 'L1_ENUM', exploreCap: 24 } },
  { name: 'BF_P48',       spec: { kind: 'L1_ENUM', exploreCap: 48 } },
  { name: 'BF_P72',       spec: { kind: 'L1_ENUM', exploreCap: 72 } },
  { name: 'BF_P120',      spec: { kind: 'L1_ENUM', exploreCap: 120 } },
  { name: 'BF_MIX_L2',    spec: { kind: 'L1_ENUM', exploreCap: 60, randL2: 24 } },
  { name: 'BF_RAND_LIB',  spec: { kind: 'RAND_LIB', counts: [[1, 6], [2, 6], [3, 6]], exploreCap: 48 } },
  { name: 'BF_DEVPRIOR',  spec: { kind: 'PRESET_MODS', mods: devPresetMods, exploreCap: 48 } },
  { name: 'BF_BATCH_L1',  spec: { kind: 'L1_ENUM', exploreCap: 120, beam: 120 } },
];

console.log('=== BEST-FIXED menu sweep on dev seeds 1-5 ===');
let bestName = null, bestMeanK = -1;
for (const item of FIXED_MENU) {
  // For BF_DEVPRIOR, exclude seed 1 (whose modules it carries) when computing out-of-world dev mean!
  const evalSeeds = item.name === 'BF_DEVPRIOR' ? [2, 3, 4, 5] : DEV_SEEDS;
  let sumK = 0, sumE3 = 0;
  for (const seed of evalSeeds) {
    const r = run(seed, 'BEST-FIXED', { fixedSpec: item.spec });
    const sc = score(r);
    sumK += sc.kStarT; sumE3 += sc.E3;
  }
  const meanK = sumK / evalSeeds.length, meanE3 = sumE3 / evalSeeds.length;
  console.log(item.name.padEnd(14), `meanK*=${meanK.toFixed(1)}`, `meanE3=${(meanE3 * 1e3).toFixed(3)}e-3`, `L/law=${(1 / (meanE3 || 1e-9)).toFixed(0)}`);
  if (meanK > bestMeanK) { bestMeanK = meanK; bestName = item.name; }
}
console.log('Winner on dev seeds:', bestName);

console.log('\n=== All arms check on dev seeds 1-5 ===');
const R = {};
for (const arm of ARMS) {
  R[arm] = DEV_SEEDS.map(seed => {
    const t0 = Date.now(), r = run(seed, arm);
    return { ...score(r), sec: +((Date.now() - t0) / 1000).toFixed(3) };
  });
}
const { S, v } = verdictOf(R);
for (const arm of ARMS) {
  const s = S[arm];
  const ex = R[arm][0];
  console.log(
    arm.padEnd(15),
    `dE>0 ${s.imp.k}/${s.imp.n}`,
    `E1/E2/E3=${(s.medE1*1e3).toFixed(2)}/${(s.medE2*1e3).toFixed(2)}/${(s.medE3*1e3).toFixed(2)}e-3`,
    `K*=${s.medKStarT}`,
    `false=${s.medFalseCerts}`,
    `sec=${ex.sec}s`,
    arm === 'FULL' ? `byLvl=${JSON.stringify(ex.kStarByLvl)} disc=${JSON.stringify(ex.trueDiscoveredByLvl)} maxL=${ex.maxLvlT} proc=${ex.meanProcT}` : '',
    arm === 'SHUFFLE-PROC' ? `shufBirths=${ex.shufBirths} mods=${ex.shufMods} tests=${ex.shufTests} chanceOk=${ex.shufChanceCorrect}` : '',
    arm === 'WIPE-PROC' ? `wipes=${ex.wipeEvents} wiped=${ex.modulesWiped} peaks=${JSON.stringify(ex.epochPeakProc)}` : '',
    arm === 'NOINHERIT-PROC' ? `inLife=${ex.inLifeDiscoveries} reset=${ex.birthsReset}` : ''
  );
}
console.log('\nFULL per-seed sixths (E * 1e3) and kStarByLvl:');
for (const row of R.FULL) {
  console.log(`  seed ${row.seed}: e6=[${row.eSixths.map(x=>(x*1e3).toFixed(2)).join(', ')}] kByLvl=${JSON.stringify(row.kStarByLvl)} disc=${JSON.stringify(row.trueDiscoveredByLvl)} K*=${row.kStarT} false=${row.falseCerts} exh=${row.exhausted}`);
}
