// Registered runner for RSI-2 design E2. usage: node planet/final-e2.mjs <B|final>
// Guards: (1) every defining file is committed and its sha256 equals the reference frozen in
// planet/design-e2/frozen.json; (2) a stage whose marker OR result already exists is refused (never rerun a seen
// result), and the gate itself refuses to overwrite its output; (3) the final requires a completed stage B that is
// bound to its marker, exact bank, frozen hashes, config and six ordered 48-row arms, with PASS === true on a
// verdict recomputed from the rows.
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
const BANK = { B: [968001, 968048], final: [969001, 969048] };
const stage = process.argv[2]; if (!BANK[stage]) { console.error('usage: final-e2.mjs <B|final>'); process.exit(2); }
const dir = 'planet/design-e2', FROZEN = `${dir}/frozen.json`;
const die = (code, msg) => { console.error('REFUSING: ' + msg); process.exit(code); };
const frozen = JSON.parse(fs.readFileSync(FROZEN, 'utf8')).sha256;
const files = [...Object.keys(frozen), FROZEN, 'docs/FLY_RSI_GOALS.md'];
const dirty = execSync(`git status --porcelain -- ${files.join(' ')}`).toString().trim();
if (dirty) die(3, 'uncommitted code or definitions\n' + dirty);
const sha = Object.fromEntries(Object.keys(frozen).map(f => [f, createHash('sha256').update(fs.readFileSync(f)).digest('hex')]));
for (const f in frozen) if (sha[f] !== frozen[f]) die(3, `${f} does not match the frozen reference`);
const path = s => ({ meta: `results/rsi2/e2-${s}.meta.json`, out: `results/rsi2/e2-${s}.json` });
const seedsOf = ([lo, hi]) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
if (stage === 'final') {
  const { meta, out } = path('B');
  if (!fs.existsSync(meta) || !fs.existsSync(out)) die(5, 'stage B marker or result missing');
  const m = JSON.parse(fs.readFileSync(meta, 'utf8')), b = JSON.parse(fs.readFileSync(out, 'utf8'));
  if (m.stage !== 'B' || JSON.stringify(m.bank) !== JSON.stringify(BANK.B)) die(5, 'stage B marker does not match the registered bank');
  if (JSON.stringify(m.sha) !== JSON.stringify(frozen)) die(5, 'stage B ran on different code than the frozen reference');
  const { CFG } = await import('./design-e2/world.mjs'), { ARMS, verdictOf } = await import('./design-e2/gate3.mjs');
  const want = seedsOf(BANK.B);
  if (JSON.stringify(b.seeds) !== JSON.stringify(want)) die(5, 'stage B seed list mismatch');
  if (JSON.stringify(b.cfg) !== JSON.stringify(CFG) || JSON.stringify(b.arms) !== JSON.stringify(ARMS)) die(5, 'stage B config or arms mismatch');
  for (const a of ARMS) if (!Array.isArray(b.perSeed[a]) || JSON.stringify(b.perSeed[a].map(x => x.seed)) !== JSON.stringify(want)) die(5, `stage B arm ${a} incomplete or out of order`);
  const { v } = verdictOf(b.perSeed);
  if (v.PASS !== true || b.verdict.PASS !== true || JSON.stringify(v) !== JSON.stringify(b.verdict)) die(5, 'stage B did not pass (recomputed verdict)');
}
fs.mkdirSync('results/rsi2', { recursive: true });
const { meta, out } = path(stage);
if (fs.existsSync(out)) die(4, 'result already exists (never rerun a seen result): ' + out);
let fd; try { fd = fs.openSync(meta, 'wx'); } catch { die(4, 'stage already started (never rerun a seen result): ' + meta); }
fs.writeSync(fd, JSON.stringify({ design: 'E2', stage, bank: BANK[stage], node: process.version, head: execSync('git rev-parse HEAD').toString().trim(), sha, started: new Date().toISOString() }, null, 1)); fs.closeSync(fd);
execSync(`node gate3.mjs ${BANK[stage].join('-')} ../../${out}`, { cwd: dir, stdio: 'inherit' });
