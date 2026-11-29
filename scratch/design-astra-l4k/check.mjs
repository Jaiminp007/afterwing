import assert from 'node:assert/strict';
import { A, AMP, B, BIAS, D, T, dot } from './world.mjs';
import { grids, make, oracle } from './arms.mjs';

const near = (a, b, eps = 1e-10) => assert(Math.abs(a - b) <= eps, `${a} != ${b}`);
const w = Float64Array.from({ length: D }, (_, i) => (i % 2 ? -AMP : AMP));
let plus = .5, last;
const l = make(oracle);
for (let t = 0; t < 100; t++) {
  const c = Int8Array.from({ length: D }, (_, i) => ((i * 17 + t * 7) % 13 < 6 ? 1 : -1));
  const s = [1,-1,-1][t % 3], y = [1,1,-1,1,-1][t % 5];
  const f = 1 / (1 + Math.exp(-BIAS - dot(w,c)));
  const p = (1 - f)*plus + f*(1 - plus);
  let total = 0, hMean = 0, next = 0, both = 0;
  for (const orientation of [-1,1]) for (const h of [-1,1]) {
    const prior = (orientation === 1 ? p : 1-p) / 2;
    const scout = (1 + A*s*h*orientation)/2, probe = (1 + T*y*h)/2;
    total += prior * scout; hMean += h*prior*scout;
    both += prior*scout*probe;
    if (orientation === 1) next += prior*scout*probe;
  }
  near(l.predict(c,s,t === 0,w),hMean/total); l.observe(y);
  plus = next/both; near(l.inherit()[D], 2*plus - 1);
  last = c;
}
// Distinct computations: score the L2 intervention, or the raw observed pair.
for (const rate of [.025,.09,.25]) {
  let m = make({kind:'meta',rate}), p = make({kind:'marginal',rate});
  for (let t = 0; t < 450; t++) {
    const c = Int8Array.from({length:D}, (_,i) => (i*i+3*t*i+t)%17 < 8 ? -1 : 1);
    const s = t % 3 ? -1 : 1, y = t % 7 < 3 ? 1 : -1;
    near(m.predict(c,s,t%128===0),p.predict(c,s,t%128===0));
    m.observe(y); p.observe(y);
    if (t%32===31) {
      const ms=m.inherit(), ps=p.inherit();
      ms.forEach((x,i)=>near(x,ps[i]));
      m=make({kind:'meta',rate},ms); p=make({kind:'marginal',rate},ps);
    }
  }
}
for (const a of Object.values(grids).flat()) {
  const l = make(a); l.predict(last,-1,true); l.observe(-1);
  const st = l.inherit(); assert(st.length <= B && st.every(Number.isFinite));
  assert(Number.isFinite(make(a,st).predict(last,1,false)));
}
console.log('Brute force hidden orientations and food signs, gradient equality across births and resets, inherited budgets: OK.');
