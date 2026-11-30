// Dev tuning script: strictly dev seeds 1-5 only.
import { run, CFG } from './world.mjs';
import { score, ARMS } from './gate.mjs';

const seeds = [1, 2, 3, 4, 5];
const extra = process.argv[2] ? JSON.parse(process.argv[2]) : {};
const cfg = { ...CFG, ...extra };

console.log('CFG:', JSON.stringify(cfg));
for (const arm of ARMS) {
  const rows = [];
  let totSec = 0;
  for (const seed of seeds) {
    const t0 = Date.now();
    const r = run(seed, arm, cfg);
    const sec = (Date.now() - t0) / 1000;
    totSec += sec;
    rows.push({ ...score(r, cfg), sec });
  }
  const avg = fn => rows.reduce((a, x) => a + fn(x), 0) / rows.length;
  const mono = rows.filter(x => x.monoWin).length;
  const r12 = rows.filter(x => x.ratio12Win).length;
  const kRise = rows.filter(x => x.kRiseWin).length;
  const maxFrac = Math.max(...rows.map(x => x.fracFoundT1));
  console.log(
    arm.padEnd(10),
    `mono:${mono}/5`,
    `>1.2x:${r12}/5`,
    `kRise:${kRise}/5`,
    `Q4/Q2:${avg(x => x.ratioQ4Q2).toFixed(2)}`,
    `slopes:[${[0,1,2,3].map(i => avg(x => x.slopes[i]).toFixed(3)).join(',')}]`,
    `kSlopes:[${[0,1,2,3].map(i => (avg(x => x.kSlopes[i]) * 1000).toFixed(2)).join(',')}]e-3`,
    `CT1:${Math.round(avg(x => x.CT1))}`,
    `K*T1:${avg(x => x.kStarT1).toFixed(1)}`,
    `maxFrac:${maxFrac.toFixed(3)}`,
    `maxL:${avg(x => x.maxStratumUsable).toFixed(1)}`,
    `formed:${Math.round(avg(x => x.lawsFormed))}`,
    `shufL:${Math.round(avg(x => x.shufLaws))}`,
    `shufUse:${Math.round(avg(x => x.scrambledDirectUses))}`,
    `(${(totSec / rows.length).toFixed(2)}s)`
  );
  if (arm === 'FULL' || arm === 'FEED') {
    for (const x of rows) {
      console.log(
        `  seed ${x.seed}: E1..E8=[${x.eighthSlopes.map(v => v.toFixed(2)).join(',')}]`,
        `k1..k4=[${x.kSlopes.map(v => (v * 1000).toFixed(2)).join(',')}]`,
        `byL=[${x.kStarByStratum.join(',')}]`,
        `frac=${x.fracFoundT1.toFixed(3)}`
      );
    }
  }
}
