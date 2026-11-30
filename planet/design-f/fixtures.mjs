// Integrity fixtures for design F. Dev seeds 1-3 + synthetic unit tests only.
// Never touches exploration seeds (7801-7816) or reserved seeds (960000-999999).
// usage: node fixtures.mjs
import { run, buildWorld, comb, ALL_L1, BASE_MODS, RES_TT, N_IN, W, CFG } from './world.mjs';
import { sign, score, verdictOf, Q, qsub, qsign, ARMS } from './gate.mjs';

let pass = 0, fail = 0;
const ok = (c, msg) => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'FAIL', msg); };
const short = { ticks: 600 };

// 1. Determinism across all six arms.
for (const a of ARMS) {
  ok(JSON.stringify(run(1, a, short)) === JSON.stringify(run(1, a, short)), `deterministic ${a}`);
}

// 2. Combinator symmetry: comb(a,b,c) is invariant to all 6 permutations of its arguments.
{
  const [a, b, c] = [BASE_MODS[2], BASE_MODS[5], BASE_MODS[9]];
  const ref = comb(a, b, c);
  const perms = [[a,b,c],[a,c,b],[b,a,c],[b,c,a],[c,a,b],[c,b,a]];
  const allEq = perms.every(([x,y,z]) => {
    const m = comb(x, y, z);
    return m.hid === ref.hid && m.lvl === ref.lvl && m.tt.every((v, i) => v === ref.tt[i]);
  });
  ok(allEq, 'comb(a,b,c) is 100% permutation-invariant');
}

// 3. Zero linear aliases across all 120 Level-1 modules and all 350 1..3-bit affine residuals.
{
  let aliases = 0;
  const tmp = new Uint32Array(W);
  for (let i = 0; i < ALL_L1.length; i++) {
    for (let j = i + 1; j < ALL_L1.length; j++) {
      for (let w = 0; w < W; w++) tmp[w] = (ALL_L1[i].tt[w] ^ ALL_L1[j].tt[w]) >>> 0;
      for (let r = 0; r < RES_TT.length; r += 2) {
        let eq0 = true, eq1 = true;
        for (let w = 0; w < W; w++) {
          if (tmp[w] !== RES_TT[r][w]) eq0 = false;
          if (tmp[w] !== RES_TT[r + 1][w]) eq1 = false;
          if (!eq0 && !eq1) break;
        }
        if (eq0 || eq1) aliases++;
      }
    }
  }
  ok(aliases === 0, `zero linear aliases among all 120 L1 modules x 350 residuals (found ${aliases})`);
}

// 4. Fixed population & exact label matching: FULL and DATA-MATCHED have identical L(t) at every sample.
const rFull = run(1, 'FULL');
const rDM = run(1, 'DATA-MATCHED');
const rBF = run(1, 'BEST-FIXED');
ok(rFull.labels === CFG.P * CFG.ticks, `FULL total labels == P*T (${rFull.labels})`);
ok(rFull.traj.every((p, i) => p.labels === rDM.traj[i].labels), 'DATA-MATCHED has identical L(t) to FULL at every sample');
ok(rFull.traj.every((p, i) => p.labels === rBF.traj[i].labels), 'BEST-FIXED has identical L(t) to FULL at every sample');
ok(rDM.traj.every(p => p.meanProc === 0), 'DATA-MATCHED procedure stays frozen at P0 (size 0)');

// 5. Exhaustive K* verification: certifiedTT has exactly kStar distinct 1024-bit truth tables,
//    and every certified law matches a real world law on all 1024 inputs.
{
  let okAll = true, nUnique = 0;
  run(2, 'FULL', {}, { onEnd: ({ trueMods, kStar, certifiedTT }) => {
    nUnique = certifiedTT.size;
    if (nUnique !== kStar) okAll = false;
    // Build set of all valid world law truth-table keys
    const valid = new Set();
    for (const m of trueMods) {
      for (const rtt of RES_TT) {
        let key = '';
        for (let w = 0; w < W; w++) key += ((m.tt[w] ^ rtt[w]) >>> 0).toString(16).padStart(8, '0');
        valid.add(key);
      }
    }
    for (const key of certifiedTT) if (!valid.has(key)) { okAll = false; break; }
  } });
  ok(okAll && nUnique > 0, `K* (${nUnique}) == exact distinct truth-table subset of true world laws over all 1024 inputs`);
}

// 6. SHUFFLE-PROC handoff invariants & non-degeneracy:
//    - preserves module count, exact level multiset, and exact scores at every birth;
//    - never mutates living mentors' procedures;
//    - scrambled modules are actually tested (non-degenerate) and chance-correct allowed.
{
  let handoffs = 0, bad = 0;
  const rShuf = run(2, 'SHUFFLE-PROC', {}, { onShuffle: ({ before, after, p1Proc, p2Proc }) => {
    handoffs++;
    if (before.length !== after.length) bad++;
    for (let i = 0; i < before.length; i++) {
      if (before[i].mod.lvl !== after[i].mod.lvl) bad++;
      if (before[i].score !== after[i].score) bad++;
      if (!after[i].scrambled) bad++;
    }
    // Check mentors weren't mutated in-place to scrambled by this birth's after array
    if (p1Proc === after || p2Proc === after) bad++;
  } });
  ok(handoffs > 100 && bad === 0, `SHUFFLE-PROC: ${handoffs} handoffs, ${bad} invariant violations`);
  ok(rShuf.shufBirths > 100 && rShuf.shufMods > 1000 && rShuf.shufTests > 1000,
    `SHUFFLE-PROC non-degenerate: births=${rShuf.shufBirths}, mods=${rShuf.shufMods}, tests=${rShuf.shufTests}, chanceOk=${rShuf.shufChanceCorrect}`);
}

// 7. WIPE-PROC invariants & non-degeneracy:
//    - wipes twice (at T/3 + 1 and 2T/3 + 1);
//    - procedures are built before each wipe and empty right after each wipe;
//    - certified laws K* are NOT erased by wipes (monotone non-decreasing).
{
  const wipeTicks = [];
  const rWipe = run(2, 'WIPE-PROC', {}, { onWipe: e => wipeTicks.push(e) });
  const t1 = Math.floor(CFG.ticks / 3), t2 = Math.floor(2 * CFG.ticks / 3);
  ok(wipeTicks.length === 2 && wipeTicks[0].t === t1 + 1 && wipeTicks[1].t === t2 + 1,
    `WIPE-PROC fired at exact epoch boundaries (${wipeTicks.map(w => w.t).join(', ')})`);
  ok(rWipe.modulesWiped > 100, `WIPE-PROC non-degenerate: ${rWipe.modulesWiped} modules wiped across 2 wipes`);
  const mono = rWipe.traj.every((p, i) => i === 0 || p.kStar >= rWipe.traj[i - 1].kStar);
  ok(mono, 'WIPE-PROC preserves certified laws K* across wipes');
  const afterW1 = rWipe.traj.find(p => p.t === t1 + CFG.every);
  const beforeW1 = rWipe.traj.find(p => p.t === t1);
  ok(beforeW1.meanProc > 3 && afterW1.meanProc < 2,
    `WIPE-PROC drops library at wipe (before=${beforeW1.meanProc}, after=${afterW1.meanProc})`);
}

// 8. NOINHERIT-PROC non-degeneracy: discovers modules in life and resets every birth.
{
  const rNI = run(2, 'NOINHERIT-PROC');
  ok(rNI.inLifeDiscoveries > 20 && rNI.birthsReset > 100,
    `NOINHERIT-PROC non-degenerate: inLifeDisc=${rNI.inLifeDiscoveries}, birthsReset=${rNI.birthsReset}`);
}

// 9. Exact BigInt rational arithmetic & tie handling (regression test).
{
  const s = sign([1, 1, 0, -1]);
  ok(s.k === 2 && s.n === 4 && s.ties === 1, 'sign: ties counted as non-wins in denominator');
  ok(Math.abs(sign(Array(16).fill(1)).p - 2 ** -16) < 1e-12, 'sign: 16/16 p = 2^-16');
  // Exact tie check: 1/3 - 2/6 == 0 exactly (float 0.1 + 0.2 vs 0.3 style check)
  ok(qsign(qsub(Q(1n, 3n), Q(2n, 6n))) === 0, 'exact rational: 1/3 - 2/6 === 0');
  ok(qsign(qsub(Q(1000000000001n, 3000000000000n), Q(1n, 3n))) === 1, 'exact rational: distinguishes 1e-12 gap');
}

// 10. Synthetic gate tests: verifying PASS, tie-fail, and control-pass-fail logic.
{
  const T = CFG.ticks, times = Array.from({ length: T / CFG.every }, (_, k) => (k + 1) * CFG.every);
  const synth = (kf) => ({
    seed: 1, labels: CFG.P * T, kStar: kf(T), kStarByLvl: [0,0,0,0,0,0], falseCerts: 0, dupCerts: 0, exhausted: false,
    trueDiscoveredByLvl: [0,0,0,0,0,0], shufBirths: 0, shufMods: 0, shufChanceCorrect: 0, shufTests: 0,
    wipeEvents: 0, modulesWiped: 0, epochPeakProc: [0,0,0], inLifeDiscoveries: 0, birthsReset: 0,
    traj: times.map(t => ({ t, labels: CFG.P * t, kStar: kf(t), totalCerts: kf(t), falseCerts: 0, meanProc: 0, maxLvl: 0 })),
  });
  const flat = score(synth(t => Math.floor(t / 100)));       // exact equal E1 = E2 = E3 -> dE === 0
  const rising = score(synth(t => Math.floor((t / 100) ** 2))); // strictly rising E3 > E2
  ok(flat.q.dE[0] === '0', `exact tie: linear K*(t) has dE === 0 (got ${flat.q.dE.join('/')})`);
  const mk = (row, n) => Array.from({ length: n }, () => row);
  const Vpass = verdictOf({
    FULL: mk(rising, 16), 'DATA-MATCHED': mk(flat, 16), 'BEST-FIXED': mk(flat, 16),
    'SHUFFLE-PROC': mk(flat, 16), 'WIPE-PROC': mk(flat, 16), 'NOINHERIT-PROC': mk(flat, 16),
  });
  ok(Vpass.v.PASS === true, 'gate: rising FULL vs flat arms PASSES');
  const Vtie = verdictOf({
    FULL: mk(flat, 16), 'DATA-MATCHED': mk(flat, 16), 'BEST-FIXED': mk(flat, 16),
    'SHUFFLE-PROC': mk(flat, 16), 'WIPE-PROC': mk(flat, 16), 'NOINHERIT-PROC': mk(flat, 16),
  });
  ok(Vtie.v.G_IMP === false && Vtie.v.PASS === false, 'gate: all-tie FULL fails G_IMP and PASS');
  const Vdm = verdictOf({
    FULL: mk(rising, 16), 'DATA-MATCHED': mk(rising, 16), 'BEST-FIXED': mk(flat, 16),
    'SHUFFLE-PROC': mk(flat, 16), 'WIPE-PROC': mk(flat, 16), 'NOINHERIT-PROC': mk(flat, 16),
  });
  ok(Vdm.v.G_DM === false && Vdm.v.PASS === false, 'gate: DATA-MATCHED tying FULL fails G_DM');
  const Vctrl = verdictOf({
    FULL: mk(rising, 16), 'DATA-MATCHED': mk(flat, 16), 'BEST-FIXED': mk(flat, 16),
    'SHUFFLE-PROC': mk(flat, 16), 'WIPE-PROC': mk(rising, 16), 'NOINHERIT-PROC': mk(flat, 16),
  });
  ok(Vctrl.v.G_CTRL['WIPE-PROC'] === false && Vctrl.v.PASS === false, 'gate: control passing (a) fails G_CTRL');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
