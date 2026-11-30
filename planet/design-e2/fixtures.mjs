// Integrity fixtures for design E2. Exploration seeds 8801-8804 only. usage: node fixtures.mjs
import { run, CFG } from './world.mjs';
import { sign, verdictOf, score } from './gate3.mjs';
let pass = 0, fail = 0;
const ok = (c, msg) => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'FAIL', msg); };
const short = { ticks: 4000 };

// 1. Determinism.
for (const a of ['FULL', 'FEED', 'SHUFFLE', 'WIPE']) ok(JSON.stringify(run(8801, a, short)) === JSON.stringify(run(8801, a, short)), `deterministic ${a}`);

// 2. Label accounting: FULL trains on its own solves, FROZEN never, FEED near the blind rate.
const full = run(8801, 'FULL'), frozen = run(8801, 'FROZEN'), feed = run(8801, 'FEED');
ok(full.labels === full.discoveries, 'FULL labels == solves');
ok(frozen.labels === 0 && frozen.traj.at(-1).laws === 0, 'FROZEN: no labels, no laws');
const expFeed = CFG.P * 2 ** -CFG.r * CFG.ticks;
ok(Math.abs(feed.labels - expFeed) < 5 * Math.sqrt(expFeed), `FEED labels ${feed.labels} ~ ${expFeed}`);
ok(feed.labels !== feed.discoveries, 'FEED labels counted separately from solves');

// 3. Population fixed: solves per tick for FROZEN are at the blind rate P*2^-r.
ok(Math.abs(frozen.discoveries - expFeed) < 5 * Math.sqrt(expFeed), `FROZEN solves ${frozen.discoveries} ~ blind ${expFeed}`);

// 4. K* equals exhaustive functional correctness over all 2^d inputs.
for (const [seed, arm] of [[8802, 'FULL'], [8803, 'FEED'], [8804, 'SHUFFLE']]) {
  let ex = 0, kS = 0;
  run(seed, arm, {}, { onEnd: ({ law, usable, trueH, hA, hG, hC, kStar }) => {
    const n = law.length, bad = new Uint8Array(n), yt = new Uint8Array(n), yp = new Uint8Array(n);
    for (let x = 0; x < 1 << CFG.d; x++) for (let i = 0; i < n; i++) {
      const h = trueH[i], g = hG(h); yt[i] = ((x >> hA(h)) & 1) ^ hC(h) ^ (g ? yt[i - g] : 0);
      if (usable[i]) { const q = law[i], gq = hG(q); yp[i] = ((x >> hA(q)) & 1) ^ hC(q) ^ (gq ? yp[i - gq] : 0); if (yp[i] !== yt[i]) bad[i] = 1; }
    }
    for (let i = 0; i < n; i++) if (usable[i] && !bad[i]) ex++;
    kS = kStar;
  } });
  ok(ex === kS, `K* (${kS}) == exhaustive (${ex}) ${arm} ${seed}`);
}

// 5. K* trajectory never exceeds usable laws.
ok(full.traj.every(p => p.kStar <= p.usable && p.usable <= p.laws), 'K* <= usable <= laws');


// 6. SHUFFLE handoffs: survivors' records unchanged, moved counts as specified, nonempty.
const shuffleCheck = (seed, cfg) => {
  let ev = 0, bad = 0, refs = 0, laws = 0, mixed = 0, conf = 0;
  const has = (arr, x) => arr.includes(x);
  const r = run(seed, 'SHUFFLE', cfg, { onShuffle: e => {
    ev++; refs += e.refsMoved; laws += e.lawMoved; conf += e.confMoved; if (e.ownConf && e.keptConf) mixed++;
    const B = e.before, A = e.after;
    if (!B.refs.every(x => has(A.refs, x))) bad++;                         // survivors' refutations kept
    if (A.refs.length !== B.refs.length + e.refsMoved) bad++;              // exactly the moved ones added
    if (B.law !== null && A.law !== B.law) bad++;                          // a survivor's law untouched
    if (B.confH !== null && (A.confH !== B.confH || JSON.stringify(A.confBy) !== JSON.stringify(B.confBy))) bad++; // survivor pending evidence untouched
    if (B.confH !== null && A.refs.some(s => s.split(':')[0] === String(B.confH) && !B.refs.includes(s))) bad++; // ...and never refuted by a moved record
    if (e.ownLaw && !e.lawMoved) bad++;
  } });
  return { r, ev, bad, refs, laws, mixed, conf };
};
const s1 = shuffleCheck(8802, {});
ok(s1.ev > 0 && s1.refs > 0 && s1.mixed > 0 && s1.bad === 0, `SHUFFLE default: ${s1.ev} handoffs, ${s1.refs} refutations moved, ${s1.mixed} mixed-evidence handoffs, ${s1.bad} violations`);
console.log(`     SHUFFLE default: direct uses of scrambled usable laws ${s1.r.scrambledUses}; laws moved ${s1.laws}; conf moved ${s1.conf}; dropped ${s1.r.shufDropped}`);
const s2 = shuffleCheck(8802, { P: 12, n: 24, r: 4, m: 2, Lf: 15, ticks: 300 });
ok(s2.laws > 0 && s2.bad === 0, `SHUFFLE small world: ${s2.laws} laws moved, ${s2.bad} violations`);
ok(s2.r.scrambledUses > 0, `SHUFFLE small world: scrambled laws are used (${s2.r.scrambledUses} direct uses)`);

// 8. WIPE: almanac is empty right after each wipe tick.
const wp = run(8803, 'WIPE');
for (const tw of [6675, 13350]) { const p = wp.traj.find(q => q.t === tw); ok(p.laws <= 1, `WIPE near-empty just after wipe (t=${tw}, laws ${p.laws})`); }

// 9. Sign test: ties count as non-wins in the denominator.
const s = sign([1, 1, 0, -1]); ok(s.k === 2 && s.n === 4 && s.ties === 1, 'sign: ties stay in denominator');
ok(Math.abs(sign(Array(48).fill(1)).p - 2 ** -48) < 1e-20, 'sign: 48/48 p = 2^-48');

// 10. Exact-tie regression (compliance review): translated steps give equal slopes, so A must be exactly 0.
const T = CFG.ticks, times = Array.from({ length: T / CFG.every }, (_, k) => (k + 1) * CFG.every);
const synth = (kf, cf) => ({ seed: 1, n: 1024, traj: times.map(t => ({ t, kStar: kf(t), cap: cf(t / CFG.every), laws: 0, labels: 0, depth: 0 })), scrambledUses: 0 });
const stepFull = synth(t => (t >= 7100 ? 1 : 0) + (t >= 13775 ? 1 : 0), j => j + Math.max(0, j - 266));
const flatArm = synth(() => 0, j => j);
const sf = score(stepFull);
ok(sf.q.A[0] === '0', `exact tie: translated step A = ${sf.q.A.join('/')} (float would be ${sf.kLast - sf.kMid})`);
const rows = (r, k) => Array(k).fill(0).map(() => score(r));
const Vt = verdictOf({ FULL: rows(stepFull, 48), FEED: rows(flatArm, 48), FROZEN: rows(flatArm, 48), NOINHERIT: rows(flatArm, 48), SHUFFLE: rows(flatArm, 48), WIPE: rows(flatArm, 48) });
ok(Vt.v.M1 === false && Vt.v.M2 === false && Vt.v.PASS === false, 'exact tie: 48 tied rows give no M1/M2 wins and no PASS');
const lin = synth(() => 0, j => 2 * j); // s5 exactly equals .5*overall? no: equal slopes, overall = s -> notPlat > 0
const half = synth(() => 0, j => (j <= 640 ? 2 * j : 1280)); // flat last fifth
ok(score(half).q.notPlat[0].startsWith('-'), 'exact: flat tail is plateaued');
ok(BigInt(score(lin).q.notPlat[0]) > 0n, 'exact: straight line is not plateaued');

// 11. Gate logic on real-scored synthetic arms.
const conv = synth(t => Math.floor((t / 2000) ** 2), j => Math.floor(j * j / 50) + j);
const Vg = verdictOf({ FULL: rows(conv, 20), FEED: rows(flatArm, 20), FROZEN: rows(flatArm, 20), NOINHERIT: rows(flatArm, 20), SHUFFLE: rows(flatArm, 20), WIPE: rows(flatArm, 20) });
ok(Vg.v.PASS === true && Vg.S.FULL.jointSeeds === 20, 'gate: convex FULL vs flat arms passes, joint count reported');
const Vf = verdictOf({ FULL: rows(conv, 20), FEED: rows(conv, 20), FROZEN: rows(flatArm, 20), NOINHERIT: rows(flatArm, 20), SHUFFLE: rows(flatArm, 20), WIPE: rows(flatArm, 20) });
ok(Vf.v.M2 === false && Vf.v.M3 === false && Vf.v.PASS === false, 'gate: FEED tying FULL fails M2/M3');
const Vw = verdictOf({ FULL: rows(conv, 20), FEED: rows(flatArm, 20), FROZEN: rows(flatArm, 20), NOINHERIT: rows(flatArm, 20), SHUFFLE: rows(flatArm, 20), WIPE: rows(conv, 20) });
ok(Vw.v.G2.WIPE === false && Vw.v.PASS === false, 'gate: a control that compounds fails G2');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);