// Re-score saved stages without importing the decision code or simulating a world.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const range = a => [Math.min(...a), Math.max(...a)].map(n => +n.toFixed(5));
const median = a => { const s = a.toSorted((x,y) => x-y); return (s[(s.length-1)>>1] + s[s.length>>1])/2; };
for (const path of process.argv.slice(2)) {
  const bytes = readFileSync(path), st = JSON.parse(path.endsWith('.gz') ? gunzipSync(bytes) : bytes);
  const { rows, seeds, arms, verdict: v } = st;
  assert.deepEqual(arms, ['FULL','FEED','FROZEN','WIPE','NOINHERIT','VMFEED','SRCONLY','ALLGRANT','CLOCK']);
  assert.equal(rows.length, arms.length*seeds.length);
  assert.equal(new Set(seeds).size, seeds.length);
  const byArm = Object.fromEntries(arms.map(a => [a,[]]));
  const bySeed = [], misses = [];
  // At 200 equally spaced sample times, the exact centered OLS numerator
  // is proportional to sum((2*i-199)*y[i]); every slope has the same divisor.
  const weight = Array.from({ length: 200 }, (_, i) => BigInt(2*i-199));
  const den = 50n*weight.reduce((s,w) => s+w*w,0n);
  const value = n => Number(n)/Number(den);
  for (const seed of seeds) {
    const paired = {};
    for (const arm of arms) {
      const hits = rows.filter(r => r.seed === seed && r.arm === arm);
      assert.equal(hits.length,1);
      const [r] = hits; assert.equal(r.attempts,1280000); assert.equal(r.traj.length,800);
      assert.equal(r.cap,r.keyedWins+r.blindWins); assert.ok(r.keyed >= r.keyedWins);
      assert.deepEqual(r.traj.at(-1), [80000,r.cap,r.k,r.bands]);
      const [s,k] = [1,2].map(col => Array.from({length:4}, (_,q) => weight.reduce((acc,w,i) => {
        const idx = 200*q+i; assert.equal(r.traj[idx][0],100*(idx+1));
        return acc+w*BigInt(r.traj[idx][col]);
      },0n)));
      const D = s[3]-s[1], A = k[3]-k[1], late = r.traj[799][1]-2*r.traj[699][1]+r.traj[599][1];
      for (const [n,[a,b]] of [...s.map((x,i) => [x,r.metrics.s[i]]), ...k.map((x,i) => [x,r.metrics.k[i]]),
        [D,r.metrics.D], [A,r.metrics.A]]) assert.equal(n*BigInt(b),BigInt(a)*den);
      const obj = {D,A,r,late,order:s[3]>s[2] && s[2]>s[1],factor:5n*s[3]>6n*s[1],ratio:Number(s[3])/Number(s[1])};
      byArm[arm].push(obj); paired[arm] = obj;
    }
    const {FULL:f,VMFEED:vm,CLOCK:clock,NOINHERIT:ni} = paired;
    assert.deepEqual(f.r.grantsPerPlot,vm.r.grantsPerPlot); assert.deepEqual(f.r.fitsPerPlot,clock.r.fitsPerPlot);
    assert.ok(ni.r.keyed > 0 && ni.r.erasedFits > 0 && ni.r.inheritedUses === 0);
    const fail = [];
    if (!f.order) fail.push('order'); if (!f.factor) fail.push('factor');
    if (f.A<=0n) fail.push('A+'); if (f.late<=0) fail.push('late');
    if (2*f.r.ever>f.r.reachable) fail.push('b'); if (2*f.r.bands>=f.r.bandSlots) fail.push('headroom');
    for (const a of arms.slice(1)) {
      if (f.D<=paired[a].D) fail.push('D:'+a); if (f.A<=paired[a].A) fail.push('A:'+a);
    }
    if (fail.length) misses.push({seed, fail});
    bySeed.push(arms.reduce((t,a)=>t+paired[a].r.sec,0));
  }
  const full = byArm.FULL, out = {};
  for (const a of arms) {
    const x = byArm[a], winsD = x.filter((z,i)=>full[i].D>z.D).length, winsA = x.filter((z,i)=>full[i].A>z.A).length;
    const own = [x.filter(z=>z.order).length,x.filter(z=>z.factor).length,x.filter(z=>z.A>0n).length];
    assert.deepEqual(own,[v.own[a].order.wins,v.own[a].factor.wins,v.own[a].Aplus.wins]);
    if (a !== 'FULL') assert.deepEqual([winsD,winsA],[v.paired[a].wins,v.pairedA[a].wins]);
    out[a] = {own, paired: a==='FULL' ? null : [winsD,winsA], medianDA:[median(x.map(z=>value(z.D))),median(x.map(z=>value(z.A)))],
      refuted:range(x.map(z=>z.r.refutations)),shifted:range(x.map(z=>z.r.shiftedLabels)),
      grants:range(x.map(z=>z.r.grants)), cap:range(x.map(z=>z.r.cap)), seconds:range(x.map(z=>z.r.sec))};
  }
  console.log(path,JSON.stringify({arms:out,misses,elapsed:st.elapsedSec,cpu:st.cpuSec,secPerSeed:range(bySeed),
    ratio:range(full.map(z=>z.ratio)),late:range(full.map(z=>z.late)),
    occupiedPct:range(full.map(z=>100*z.r.bands/z.r.bandSlots)),everReachPct:range(full.map(z=>100*z.r.ever/z.r.reachable)),
    // Even removing 16 children for every stale held record yields this conservative upper bound on the fraction.
    everCertifiedReachUpperPct:range(full.map(z=>100*z.r.ever/(z.r.reachable-16*(z.r.held-z.r.k)))),
    clockDmargin:range(full.map((z,i)=>value(z.D-byArm.CLOCK[i].D))),
    fullCapsBelowClock:full.filter((z,i)=>z.r.cap<byArm.CLOCK[i].r.cap).length,
    fullFitEvents:range(full.map(z=>z.r.fitsPerPlot.reduce((a,b)=>a+b,0))),
    niErased:range(byArm.NOINHERIT.map(z=>z.r.erasedFits)),niKeyed:range(byArm.NOINHERIT.map(z=>z.r.keyed)),
    bandsQuarterMedian:[199,399,599,799].map(i=>median(full.map(z=>z.r.traj[i][3]))),
    lateIncrements:[0,1].map(i=>range(full.map(z=>z.r.metrics.inc10k[i]))),
    fullLabelRoots:range(full.map(z=>z.r.rootLabels)),fullLabelChildren:range(full.map(z=>z.r.labels-z.r.rootLabels))}));
}
