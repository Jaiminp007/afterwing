// Display only: deterministic rerun of the frozen code on the screen seeds, sampling C and mean depth at the
// 25-tick grid point at or below iT/6 (gate2.mjs's sixths field was empty: T/6 is not on the grid).
import { run, CFG } from '../world.mjs';
const T = CFG.ticks, at = tr => [1, 2, 3, 4, 5, 6].map(i => tr.filter(p => p.t <= i * T / 6).at(-1));
for (const a of ['FULL', 'FROZEN', 'NOINHERIT', 'SHUFFLE', 'WIPE']) {
  console.log(`\n#### ${a}\n\n| seed | C at ~T/6 … T | mean depth at ~T/6 … T |\n|---|---|---|`);
  for (let s = 7601; s <= 7616; s++) { const xs = at(run(s, a).traj); console.log(`| ${s} | ${xs.map(x => x.cap).join(', ')} | ${xs.map(x => x.meanDepth.toFixed(1)).join(', ')} |`); }
}
