import assert from 'node:assert/strict';
import fs from 'node:fs';
import { mean, signflip } from '../../docs/paper/stats.mjs';
import { at, checked, read, GENS, EPOCH, SKIP } from './screen.mjs';
import { hindsight, oracle } from './arms.mjs';

const { wins: w, mate } = read('hold.json'), n = GENS-SKIP;
const sum = xs => xs.reduce((s,x)=>s+x,0);
const saved = Object.fromEntries(['tune','hold','learned'].map(s=>[s,checked(s)]));
const output = {};
const sd = a => Math.sqrt(sum(a.map(x => (x-mean(a))**2)) / (a.length-1));
function stats(x) {
  assert(x.length === 16 && x.every(Number.isInteger));
  const p = signflip(x,1);
  let tail = 0;
  const count = (i,s) => { if (i===x.length) { if (s>=sumX) tail++; } else { count(i+1,s+x[i]); count(i+1,s-x[i]); } };
  const sumX = sum(x); count(0,0); assert.equal(p,tail/65536);
  const v=x.map(j=>j/n);
  return {mean:mean(v),sd:sd(v),lo:Math.min(...v),hi:Math.max(...v),wins:x.filter(j=>j>0).length,
    ties:x.filter(j=>j===0).length,p,counts:x};
}
const appendix = ['# All seed endpoints', '',
  'Cells are integer sums of 36 late offspring censuses. Divide by 36 for flies. The raw NDJSON files retain all census and feeding counts.',''];
for(const [stage,rr] of Object.entries(saved)) {
  const j=read(stage+'.json');
  assert.equal(j.seeds.length,16); assert.equal(read(stage+'.complete.json').count,rr.length);
  appendix.push(`## ${stage}`,'',`| Arm | ${j.seeds.join(' | ')} |`,`|---|${j.seeds.map(()=> '---:|').join('')}`);
  for(const s of j.specs) appendix.push(`| ${s.name} | ${j.seeds.map(seed=>rr.find(r=>r.seed===seed&&r.arm===s.name).popSum).join(' | ')} |`);
  appendix.push('');
}
for(const [stage,rr] of [['tune',saved.tune],['hold',[...saved.hold,...saved.learned]]]) {
  const seeds=read(stage+'.json').seeds;
  const row=(s,seed)=>rr.find(r=>r.seed===seed&&r.arm===(s.name??s));
  const pop=(s,seed)=>row(s,seed).popSum;
  const vs=(a,b)=>stats(seeds.map(i=>pop(a,i)-pop(b,i)));
  const d4=(a,b)=>stats(seeds.map(i=>2*pop(a,i)-3*pop(b,i)+pop(w.fixed,i)));
  const cells={}, contrasts={};
  for(const arm of [...new Set(rr.map(r=>r.arm))]) {
    const rows=seeds.map(seed=>row(arm,seed)), v=rows.map(r=>r.popSum/n);
    cells[arm]={mean:mean(v),sd:sd(v),probeAccuracy:mean(rows.map(r=>2*r.probes/r.bites)),
      lateNutritious:mean(rows.map(r=>sum(r.lateGood.slice(SKIP))/sum(r.lateBites.slice(SKIP))))};
  }
  const b=seeds.map(i=>{
    const rows=[w.bases,...hindsight].map(s=>row(s,i));
    const parts=Array.from({length:(GENS-SKIP)/EPOCH},(_,g)=>rows.map(r=>
      sum(r.pops.slice(SKIP+g*EPOCH,SKIP+(g+1)*EPOCH))));
    const splice=sum(parts.map(a=>Math.max(...a)));
    const single=Math.max(...rows.map(r=>r.popSum));
    return {seed:i,splice,single,constant:pop(w.bases,i),choices:parts.map(a=>rows[a.indexOf(Math.max(...a))].arm)};
  });
  Object.assign(contrasts,{a:vs(w.bases,w.fixed),flatHeadroom:vs(w.F,w.fixed),
    bVsLocked:stats(b.map(v=>v.splice-v.constant)),bVsBestSingle:stats(b.map(v=>v.splice-v.single)),
    bTwiceSurplus:stats(b.map(v=>2*(v.splice-v.single)-v.constant+pop(w.fixed,v.seed))),
    oracleD4:d4(oracle,w.F),oracleVsF:vs(oracle,w.F),metaD4:d4(w.metas,w.F),metaVsF:vs(w.metas,w.F),
    metaVsMate:vs(w.metas,mate),metaVsBase:vs(w.metas,w.bases),metaVsEvo:vs(w.metas,w.evos),
    metaVsFixed:vs(w.metas,w.fixed),flatVsMix:vs(w.F,w.shares)});
  if(stage==='hold') for (const arm of ['NOWRITE','SHAM']) contrasts['metaVs'+arm]=vs(w.metas,arm);
  const same=(a,b)=>seeds.every(seed=>['pops','lateGood','scouts','probes','bites','born'].every(key=>
    JSON.stringify(row(a,seed)[key])===JSON.stringify(row(b,seed)[key])));
  assert(same(w.metas,mate));
  if(stage==='tune') assert(same('local_6',w.bases)&&same('local_7',w.bases));
  if(stage==='hold') assert(same('NOWRITE',w.bases)&&same(w.bases,w.evos));
  output[stage]={cells,contrasts,b,flatMateIdentical:true};
}
output.coverage=Object.fromEntries(Object.entries(saved).map(([k,rs])=>[k,{
  n:rs.length,bites:sum(rs.map(r=>r.bites)),extinct:rs.filter(r=>!r.pops.at(-1)).length,
}]));
fs.writeFileSync(at('analysis.json'),JSON.stringify(output,null,2)+'\n');
fs.writeFileSync(at('endpoints.md'),appendix.join('\n')+'\n');
for(const stage of ['tune','hold']) {
  console.log(stage);
  for(const [name,o] of Object.entries(output[stage].contrasts)) {
    console.log(name, ...['mean','sd','lo','hi','wins','ties','p'].map(k=>o[k]));
  }
}
console.log(output.coverage);
