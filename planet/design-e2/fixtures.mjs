// Integrity fixtures for design E2. Exploration seeds 8801-8804 only. usage: node fixtures.mjs
import { run, CFG } from './world.mjs';
import { sign, verdictOf } from './gate3.mjs';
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

// 6. SHUFFLE handoff preserves record counts (when enough free slots) and is nonempty.
let events = 0, short_ = 0, preserved = 0, refsMoved = 0;
const sh = run(8802, 'SHUFFLE', {}, { onShuffle: e => { events++; refsMoved += e.ownRefs; if (e.free < e.need) short_++; else if (e.assigned === e.need) preserved++; } });
ok(events > 0 && refsMoved > 0, `SHUFFLE handoffs nonempty (${events} events, ${refsMoved} refutations moved)`);
ok(preserved === events - short_, `SHUFFLE count preserved at every handoff with enough slots (${preserved}/${events - short_}; short ${short_})`);
console.log(`     SHUFFLE scrambled law uses in guesses: ${sh.scrambledUses}; laws moved ${sh.shufLaws}; conf moved ${sh.shufConf}`);

// 8. WIPE: almanac is empty right after each wipe tick.
const wp = run(8803, 'WIPE');
for (const tw of [6675, 13350]) { const p = wp.traj.find(q => q.t === tw); ok(p.laws <= 1, `WIPE near-empty just after wipe (t=${tw}, laws ${p.laws})`); }

// 9. Sign test: ties count as non-wins in the denominator.
const s = sign([1, 1, 0, -1]); ok(s.k === 2 && s.n === 4 && s.ties === 1, 'sign: ties stay in denominator');
ok(Math.abs(sign(Array(48).fill(1)).p - 2 ** -48) < 1e-20, 'sign: 48/48 p = 2^-48');

// 10. Gate logic on synthetic inputs.
const mk = (accel, notPlat, A) => ({ accel, notPlat, A, CT: 1, s1: 1, s3: 1, kStarT: 0, labelsT: 0, exhausted: false });
const good = Array(20).fill(0).map(() => mk(2, 1, 1)), flat = Array(20).fill(0).map(() => mk(0, 1, 0));
const V = verdictOf({ FULL: good, FEED: flat, FROZEN: flat, NOINHERIT: flat, SHUFFLE: flat, WIPE: flat });
ok(V.v.PASS === true, 'gate: clear FULL advantage passes');
const V2 = verdictOf({ FULL: good, FEED: good, FROZEN: flat, NOINHERIT: flat, SHUFFLE: flat, WIPE: flat });
ok(V2.v.PASS === false && V2.v.M2 === false && V2.v.M3 === false, 'gate: FEED tying FULL fails M2/M3');
const V3 = verdictOf({ FULL: good, FEED: flat, FROZEN: flat, NOINHERIT: flat, SHUFFLE: flat, WIPE: good });
ok(V3.v.PASS === false && V3.v.G2.WIPE === false, 'gate: a control that compounds fails G2');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
