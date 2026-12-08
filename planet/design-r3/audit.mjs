// Read archived trajectories; do not run forests. Print the tables used in the report.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { families, load, qualifies } from './campaign.mjs';
import { ARMS, CFG } from './world.mjs';
import { verdict as original } from '../design-r/gate.mjs';

const bit = v => v ? 'P' : 'F';
const sum = a => a.reduce((v,x)=>v+x,0);
const median = a => { const s = a.toSorted((a,b)=>a-b); return (s[(s.length-1)>>1]+s[s.length>>1])/2; };
const dec = x => x.toFixed(3);
const span = a => `${dec(Math.min(...a))}..${dec(Math.max(...a))}`;
const table = (title, header, rows) => {
  const line = xs => console.log('| '+xs.join(' | ')+' |');
  console.log(`### ${title}\n`); line(header); line(header.map(()=> '---')); rows.forEach(line); console.log();
};
const weights = Array.from({length:200},(_,i)=>BigInt(2*i-199));
const den = 50n * weights.reduce((s,w)=>s+w*w,0n);
const gates = [], pairs = [], own = [], access = [], timings = [], passes = {}, banks = {};
const names = Object.keys(families);
for (const name of names) {
  const {seeds, rows, stages, v} = load(name), n = seeds.length;
  assert.deepEqual(original(rows,seeds),v);
  for (const st of stages) {
    assert.deepEqual(st.arms,ARMS); assert.deepEqual(st.cfg,CFG); assert.equal(st.node,'v22.19.0');
  }
  const paired = new Map();
  for (const r of rows) {
    const [s,k] = [1,2].map(col => Array.from({length:4},(_,q)=>weights.reduce((a,w,i)=>{
      const j=q*200+i; assert.equal(r.traj[j][0],100*(j+1)); return a+w*BigInt(r.traj[j][col]);
    },0n)));
    const D = s[3]-s[1], A = k[3]-k[1];
    for (const [num,rat] of [...s.map((n,i)=>[n,r.metrics.s[i]]),...k.map((n,i)=>[n,r.metrics.k[i]]),
      [D,r.metrics.D],[A,r.metrics.A]]) assert.equal(num*BigInt(rat[1]),BigInt(rat[0])*den);
    assert.equal(r.traj.length,800); assert.equal(r.attempts,1280000); assert.equal(r.cap,r.keyedWins+r.blindWins);
    assert.ok(r.k<=r.held && r.held<=r.ever && r.labels<=r.grants);
    assert.equal(sum(r.fitsPerPlot),sum(r.depthFits));
    if (!r.arm.startsWith('CLOCK'))
      assert.equal(r.held,sum(r.fitsPerPlot)-r.contradictions-r.refutations-r.erasedFits);
    assert.ok(r.shiftedReturns<=r.returns && r.crossReturns<=r.returns && r.returns<=r.labels-r.rootLabels);
    if (r.arm==='FULL') { assert.equal(r.grants,r.cap); assert.equal(r.shiftedLabels,r.shiftedReturns); }
    if (['SRCONLY','ALLGRANT'].includes(r.arm)) assert.equal(r.refutations,0);
    paired.set(`${r.seed}:${r.arm}`,{D,A,ratio:Number(s[3])/Number(s[1]),r});
  }
  const obj = (seed,arm)=>paired.get(`${seed}:${arm}`);
  const full = seeds.map(s=>obj(s,'FULL').r);
  for (const a of ARMS.slice(1)) for (const [key,which] of [['D',v.paired],['A',v.pairedA]])
    assert.equal(seeds.filter(s=>obj(s,'FULL')[key]>obj(s,a)[key]).length, which[a].wins);
  const b = full.filter(r=>2*r.ever<=r.reachable).length, h = full.filter(r=>2*r.bands<r.bandSlots).length;
  assert.equal(v.b,b===n); assert.equal(v.headroom,h===n); assert.ok(v.integrity);
  gates.push([name,n,v.own.FULL.order.wins,v.own.FULL.factor.wins,b,h,v.lateWindow.wins,v.knowledge.wins,
    [v.c,v.d,v.e,v.integrity].map(bit).join('/'),[v.part1,v.part2,v.pass].map(bit).join('/')]);
  pairs.push([name,...ARMS.slice(1).map(a=>`${v.paired[a].wins}/${v.pairedA[a].wins}`)]);
  own.push([name,...ARMS.slice(1).map(a=>`${v.own[a].order.wins}/${v.own[a].factor.wins}`)]);
  const med = f=>median(full.map(f));
  const ratios = seeds.map(s=>obj(s,'FULL').ratio);
  const clockWins = seeds.filter(s=>obj(s,'CLOCK').r.cap>obj(s,'FULL').r.cap).length;
  access.push([name,dec(median(ratios)),span(ratios),dec(med(r=>r.ever/r.reachable)),med(r=>r.firstInterior),
    med(r=>r.crossReturns),med(r=>r.shiftedReturns),med(r=>r.k),clockWins]);
  const sec = stages.map(st=>st.elapsedSec);
  timings.push([name,n,dec(sum(sec)),dec(sum(stages.map(st=>st.cpuSec))),dec(median(sec)),span(sec)]);
  passes[name]=v.pass;
  banks[name]={seeds, verdict:v};
  if (name===Object.keys(families).at(-1) && qualifies(passes)) names.push('home48');
}
table('Gate components',['Forest','n','Order','Factor','b','Headroom','Late','A+','c/d/e/integrity','Part 1/2/all'],gates);
table('Paired wins (D/A)',['Forest',...ARMS.slice(1)],pairs);
table('Comparator own wins (order/factor)',['Forest',...ARMS.slice(1)],own);
table('Access and drift in FULL',['Forest','Q4/Q2 median','Q4/Q2 range','Ever/reachable median','First interior visits',
  'Cross-parent returns','Shifted returns','Correct laws at end','CLOCK solves more, seeds'],access);
table('Simulation time in seconds',['Forest','n','Sum seed wall','Sum seed CPU','Median seed wall','Range seed wall'],timings);
console.log('Qualifies:',qualifies(passes),'; screen passes:',Object.keys(families).filter(n=>passes[n]).join(', ') || 'none');
if (process.argv.includes('--record')) writeFileSync(new URL('./screen/banks.json',import.meta.url),
  JSON.stringify({qualifies:qualifies(passes),banks},null,2)+'\n',{flag:'wx'});
