// Reads existing evidence only. Prints the report tables; never starts a simulation.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { verdict as frozenVerdict } from '../design-r/gate.mjs';

const stages = [
  ['home', 'home'], ['rhome', 'planet/design-r/world.mjs'],
  ['estuary', 'planet/design-r/toy-family.mjs'], ['scree', 'planet/design-r/toy-ragged.mjs'],
  ['family3', 'blind/r-world-3.mjs'], ['family4', 'blind/r-world-4.mjs'], ['family5', 'blind/r-world-5.mjs'],
  ['uniform', 'uniformDrift'], ['pilot', 'pilotHome'], ['home48', 'home']
];
const arms = ['FULL','FEED','FROZEN','WIPE','NOINHERIT','VMFEED','SRCONLY','ALLGRANT','CLOCK','CLOCK3'];
const bit = b => b ? 'P' : 'F';
const read = name => JSON.parse(gunzipSync(readFileSync(new URL(`./screen/${name}.json.gz`, import.meta.url))));
const sum = xs => xs.reduce((a,b) => a+b, 0);
const median = xs => { const x = xs.toSorted((a,b) => a-b); return (x[x.length>>1]+x[(x.length-1)>>1])/2; };
const f = n => Number(n.toFixed(3));
const extent = xs => `${f(Math.min(...xs))}..${f(Math.max(...xs))}`;
const weights = Array.from({length:200}, (_,i) => BigInt(2*i-199));
const divisor = 50n * weights.reduce((a,w) => a+w*w, 0n);
function centered(r) {
  assert.equal(r.traj.length,800);
  assert.deepEqual(r.traj.at(-1), [80000,r.cap,r.k,r.bands]);
  const sums = [1,2].map(col => Array.from({length:4}, (_,q) => weights.reduce((a,w,i) => {
    const row = r.traj[200*q+i]; assert.equal(row[0], (200*q+i+1)*100);
    return a + w * BigInt(row[col]);
  }, 0n)));
  return { s:sums[0], k:sums[1], D:sums[0][3]-sums[0][1], A:sums[1][3]-sums[1][1] };
}

const gate = [], pairs = [], own = [], size = [], access = [], time = [], comparison = [], replay = new Map();
for (const [name, family] of stages) {
  const st = read(name), {rows, seeds, verdict:v} = st, n = name === 'home48' ? 48 : 16;
  const start = name === 'home48' ? 9317 : 9301;
  assert.equal(st.family, family); assert.equal(st.runId, null); assert.deepEqual(st.arms, arms);
  assert.deepEqual(seeds, Array.from({length:n},(_,i)=>start+i)); assert.equal(rows.length,10*n);
  assert.deepEqual(frozenVerdict(rows,seeds), v);
  const full = rows.filter(r => r.arm==='FULL'), seconds = [];
  for (const r of rows) {
    const m = centered(r);
    for (const [key,nums] of Object.entries(m)) {
      const many = Array.isArray(nums), exact = many ? r.metrics[key] : [r.metrics[key]];
      (many ? nums : [nums]).forEach((num,i) => assert.equal(num*BigInt(exact[i][1]), BigInt(exact[i][0])*divisor));
    }
    assert.equal(r.cap, r.blindWins+r.keyedWins); assert.equal(r.attempts,1280000);
    assert.ok(r.k <= r.held && r.held <= r.ever && r.keyedWins <= r.keyed && r.labels <= r.grants);
    assert.equal(sum(r.depthFits),sum(r.fitsPerPlot));
    if (!r.arm.startsWith('CLOCK')) assert.equal(r.held, sum(r.fitsPerPlot)-r.erasedFits-r.refutations-r.contradictions);
    if (r.arm==='SRCONLY' || r.arm==='ALLGRANT') assert.equal(r.refutations,0);
    if (name==='home' || name==='rhome') {
      const {sec,...untimed} = r, key = `${r.seed}-${r.arm}`;
      const hash = createHash('sha256').update(JSON.stringify(untimed)).digest('hex');
      if (name==='home') replay.set(key,hash); else assert.equal(hash,replay.get(key));
    }
  }
  for (const seed of seeds) seconds.push(sum(rows.filter(r=>r.seed===seed).map(r=>r.sec)));
  const b = full.filter(r=>2*r.ever<=r.reachable).length, h = full.filter(r=>2*r.bands<r.bandSlots).length;
  assert.equal(v.b,b===n); assert.equal(v.headroom,h===n); assert.equal(v.integrity,true);
  gate.push([name,n,v.own.FULL.order.wins,v.own.FULL.factor.wins,b,h,v.lateWindow.wins,v.knowledge.wins,
    [v.c,v.d,v.e,v.integrity].map(bit).join('/'), [v.part1,v.part2,v.pass].map(bit).join('/')]);
  pairs.push([name,n,...arms.slice(1).map(a=>`${v.paired[a].wins}/${v.pairedA[a].wins}`)]);
  own.push([name,n,...arms.slice(1).map(a=>[v.own[a].order.wins,v.own[a].factor.wins,v.own[a].Aplus.wins].join('/'))]);
  const ratios = full.map(r=>{const m=r.metrics.s;return (Number(m[3][0])/Number(m[3][1]))/(Number(m[1][0])/Number(m[1][1]));});
  const med = k => f(median(full.map(r=>r[k])));
  const clockMore = full.filter(r=>rows.find(c=>c.seed===r.seed && c.arm==='CLOCK').cap>r.cap).length;
  size.push([name,f(median(ratios)), extent(ratios), med('repairTrials'), med('trialConfirmations'), med('trialRefutations'),
    med('sameSlope'),med('changedSlope'),clockMore]);
  access.push([name,med('k'),med('held'),med('ever'),med('reachable'),f(median(full.map(r=>r.ever/r.reachable))),
    f(median(full.map(r=>100*r.rootLabels/r.labels))),median(full.map(r=>r.depthFits.length-1))]);
  time.push([name,n,f(st.elapsedSec),f(st.cpuSec),f(median(seconds)),extent(seconds)]);
  if (name==='family3' || name==='family5') {
    const baseline = read(`r-baseline-${name.at(-1)}`);
    assert.deepEqual(baseline.rows.map(r=>r.seed),seeds);
    const ds = [], as = [], diffs = {k:[],cap:[],held:[]};
    for (const r of full) {
      const r1 = baseline.rows.find(row=>row.seed===r.seed);
      assert.equal(r1.arm,'FULL'); assert.equal(r1.attempts,r.attempts);
      const a=centered(r), b=centered(r1);
      ds.push(Number(a.D-b.D)/Number(divisor)); as.push(Number(a.A-b.A)/Number(divisor));
      for(const k of Object.keys(diffs)) diffs[k].push(r[k]-r1[k]);
    }
    const cell = xs => `${Number(median(xs).toPrecision(5))} (${xs.filter(d=>d>0).length}/${n})`;
    comparison.push([name,cell(diffs.k),cell(diffs.held),cell(diffs.cap),cell(ds),cell(as),f(baseline.elapsedSec),f(baseline.cpuSec)]);
  }
}

function table(header,rows) {
  const print = cells=>console.log('| '+cells.join(' | ')+' |');
  print(header);print(header.map(()=> '---'));rows.forEach(print);console.log();
}
console.log('### Frozen gate components\n');
table(['Run','n','Order','Factor','b','Headroom','Late','A+','c/d/e/integrity','Part 1/2/all'],gate);
console.log('### Paired wins, FULL D / FULL A\n');
table(['Run','n',...arms.slice(1)],pairs);
console.log('### Comparator own wins, order / factor / A positive\n');
table(['Run','n',...arms.slice(1)],own);
console.log('### Repair use and growth\n');
table(['Run','Median Q4/Q2','Range','Trial installs','Second label confirms','Score refutes trial','Same votes','Changed votes','CLOCK solves more (seeds)'],size);
console.log('### Paired R2 minus R, FULL only\n');
table(['Run','Final K','Held','Solves','D','A','R wall s','R CPU s'],comparison);
console.log('### FULL access at the horizon, seed medians\n');
table(['Run','Correct K','Held','Ever','Reachable','Ever/reachable','Root labels (%)','Deepest fitted level'],access);
console.log('### Runtime\n');
table(['Run','n','Stage wall s','CPU s','Median s/seed','Range s/seed'],time);
