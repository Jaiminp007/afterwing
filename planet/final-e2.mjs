// Registered runner for RSI-2 design E2. usage: node planet/final-e2.mjs <B|final>
// Guards:
//  (1) every defining file is committed and its sha256 equals the reference in planet/design-e2/frozen.json;
//  (2) one stage record per stage, shared by every worktree on this machine (in the git common dir) and checked
//      against the remote branch: a stage whose start record exists anywhere — locally, machine-wide, or on
//      origin/l3-continue — is refused, and the gate refuses to overwrite its output;
//  (3) each start gets a random run id; the result carries it, and a completion record binds the run id to the
//      sha256 of the result bytes (written locally and machine-wide);
//  (4) the final requires stage B's start + completion records (local and machine-wide, identical), a result whose
//      bytes and run id match them, the exact bank, frozen hashes, config and six ordered 48-row arms, and
//      PASS === true on a verdict recomputed from the rows.
// After stage B, commit and push results/rsi2/e2-B.* before starting the final.
import { execSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs';
const BANK = { B: [968001, 968048], final: [969001, 969048] };
const stage = process.argv[2]; if (!BANK[stage]) { console.error('usage: final-e2.mjs <B|final>'); process.exit(2); }
const dir = 'planet/design-e2', FROZEN = `${dir}/frozen.json`;
const die = (code, msg) => { console.error('REFUSING: ' + msg); process.exit(code); };
const sh = cmd => execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
const hash = buf => createHash('sha256').update(buf).digest('hex');
const frozen = JSON.parse(fs.readFileSync(FROZEN, 'utf8')).sha256;
const files = [...Object.keys(frozen), FROZEN, 'docs/FLY_RSI_GOALS.md'];
const dirty = sh(`git status --porcelain -- ${files.join(' ')}`);
if (dirty) die(3, 'uncommitted code or definitions\n' + dirty);
const sha = Object.fromEntries(Object.keys(frozen).map(f => [f, hash(fs.readFileSync(f))]));
for (const f in frozen) if (sha[f] !== frozen[f]) die(3, `${f} does not match the frozen reference`);
const common = sh('git rev-parse --path-format=absolute --git-common-dir'), G = `${common}/rsi2-stages`;
const P = s => ({ meta: `results/rsi2/e2-${s}.meta.json`, out: `results/rsi2/e2-${s}.json`, done: `results/rsi2/e2-${s}.done.json`, gStart: `${G}/e2-${s}.start.json`, gDone: `${G}/e2-${s}.done.json` });
const onRemote = path => { try { sh(`git cat-file -e origin/l3-continue:${path}`); return true; } catch { return false; } };
const seedsOf = ([lo, hi]) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
try { sh('git fetch -q origin l3-continue'); } catch { die(6, 'cannot fetch origin/l3-continue to check for an existing stage record'); }
if (stage === 'final') {
  const p = P('B');
  for (const f of [p.meta, p.out, p.done, p.gStart, p.gDone]) if (!fs.existsSync(f)) die(5, `stage B record missing: ${f}`);
  const m = JSON.parse(fs.readFileSync(p.meta, 'utf8')), gs = JSON.parse(fs.readFileSync(p.gStart, 'utf8'));
  const dn = JSON.parse(fs.readFileSync(p.done, 'utf8')), gd = JSON.parse(fs.readFileSync(p.gDone, 'utf8'));
  const bytes = fs.readFileSync(p.out), b = JSON.parse(bytes);
  if (JSON.stringify(m) !== JSON.stringify(gs) || JSON.stringify(dn) !== JSON.stringify(gd)) die(5, 'local and machine-wide stage B records differ');
  if (m.stage !== 'B' || JSON.stringify(m.bank) !== JSON.stringify(BANK.B)) die(5, 'stage B marker does not match the registered bank');
  if (JSON.stringify(m.sha) !== JSON.stringify(frozen)) die(5, 'stage B ran on different code than the frozen reference');
  if (!m.runId || dn.runId !== m.runId || b.runId !== m.runId) die(5, 'stage B run id mismatch between marker, completion record and result');
  if (dn.sha256 !== hash(bytes)) die(5, 'stage B result bytes do not match its completion record');
  if (!onRemote(p.meta) || !onRemote(p.out) || !onRemote(p.done)) die(5, 'stage B records are not committed and pushed to origin/l3-continue');
  const { CFG } = await import('./design-e2/world.mjs'), { ARMS, verdictOf } = await import('./design-e2/gate3.mjs');
  const want = seedsOf(BANK.B);
  if (JSON.stringify(b.seeds) !== JSON.stringify(want)) die(5, 'stage B seed list mismatch');
  if (JSON.stringify(b.cfg) !== JSON.stringify(CFG) || JSON.stringify(b.arms) !== JSON.stringify(ARMS)) die(5, 'stage B config or arms mismatch');
  for (const a of ARMS) if (!Array.isArray(b.perSeed[a]) || JSON.stringify(b.perSeed[a].map(x => x.seed)) !== JSON.stringify(want)) die(5, `stage B arm ${a} incomplete or out of order`);
  const { v } = verdictOf(b.perSeed);
  if (v.PASS !== true || b.verdict.PASS !== true || JSON.stringify(v) !== JSON.stringify(b.verdict)) die(5, 'stage B did not pass (recomputed verdict)');
}
const p = P(stage);
for (const f of [p.meta, p.out, p.done, p.gStart, p.gDone]) if (fs.existsSync(f)) die(4, `stage already started (never rerun a seen result): ${f}`);
if (onRemote(p.meta) || onRemote(p.out)) die(4, `stage ${stage} already has a record on origin/l3-continue`);
fs.mkdirSync('results/rsi2', { recursive: true }); fs.mkdirSync(G, { recursive: true });
const rec = JSON.stringify({ design: 'E2', stage, bank: BANK[stage], runId: randomUUID(), node: process.version, head: sh('git rev-parse HEAD'), cwd: process.cwd(), sha, started: new Date().toISOString() }, null, 1);
try { fs.writeFileSync(p.gStart, rec, { flag: 'wx' }); } catch { die(4, 'machine-wide stage record already exists: ' + p.gStart); }
fs.writeFileSync(p.meta, rec, { flag: 'wx' });
const runId = JSON.parse(rec).runId;
execSync(`node gate3.mjs ${BANK[stage].join('-')} ../../${p.out}`, { cwd: dir, stdio: 'inherit', env: { ...process.env, E2_RUN_ID: runId } });
const done = JSON.stringify({ runId, sha256: hash(fs.readFileSync(p.out)), finished: new Date().toISOString() }, null, 1);
fs.writeFileSync(p.done, done, { flag: 'wx' }); fs.writeFileSync(p.gDone, done, { flag: 'wx' });
console.log(`stage ${stage} complete: run ${runId}. Commit and push results/rsi2/e2-${stage}.* now.`);
