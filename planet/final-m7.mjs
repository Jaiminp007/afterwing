// Registered runner for milestone 7 (blind universes). usage: node planet/final-m7.mjs <1|2> <B|final>
// Family K is blind/m7-world-K.mjs, written by a blind author. Guards (same as the E2/I2 runners, plus the family):
//  (1) every defining file is committed and matches planet/m7/frozen.json; the family file is committed, passes
//      planet/m7/validate.mjs, and its sha256 is bound into every record;
//  (2) one stage record per family and stage, machine-wide (git common dir) and checked on origin/l3-continue;
//      a stage whose record exists anywhere is refused, and the stage runner never overwrites its output;
//  (3) a run id binds marker, result and a completion record holding the sha256 of the result bytes;
//  (4) a family's final requires its stage B records (identical locally and machine-wide, committed and pushed), the
//      same family hash, the exact bank, frozen code, config and arms, and PASS on a verdict recomputed from the rows.
import { execSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs';
const BANKS = { 1: { B: [977901, 977948], final: [978501, 978548] }, 2: { B: [978601, 978648], final: [979401, 979448] } };
const fam = process.argv[2], stage = process.argv[3];
if (!BANKS[fam] || !BANKS[fam][stage]) { console.error('usage: final-m7.mjs <1|2> <B|final>'); process.exit(2); }
const BANK = BANKS[fam], FAMILY = `blind/m7-world-${fam}.mjs`, FROZEN = 'planet/m7/frozen.json';
const die = (code, msg) => { console.error('REFUSING: ' + msg); process.exit(code); };
const sh = cmd => execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
const hash = buf => createHash('sha256').update(buf).digest('hex');
if (!fs.existsSync(FAMILY)) die(3, 'family file missing: ' + FAMILY);
const frozen = JSON.parse(fs.readFileSync(FROZEN, 'utf8')).sha256;
const files = [...Object.keys(frozen), FROZEN, 'docs/FLY_RSI_GOALS.md', FAMILY];
const dirty = sh(`git status --porcelain -- ${files.join(' ')}`);
if (dirty) die(3, 'uncommitted code, definitions or family\n' + dirty);
try { sh(`git cat-file -e HEAD:${FAMILY}`); } catch { die(3, 'family file is not committed'); }
const sha = Object.fromEntries(Object.keys(frozen).map(f => [f, hash(fs.readFileSync(f))]));
for (const f in frozen) if (sha[f] !== frozen[f]) die(3, `${f} does not match the frozen reference`);
const famSha = hash(fs.readFileSync(FAMILY));
try { sh(`node planet/m7/validate.mjs ${FAMILY}`); } catch { die(3, 'family failed structural validation'); }
const common = sh('git rev-parse --path-format=absolute --git-common-dir'), G = `${common}/m7-stages`;
const P = s => ({ meta: `results/m7/f${fam}-${s}.meta.json`, out: `results/m7/f${fam}-${s}.json`, done: `results/m7/f${fam}-${s}.done.json`,
  gStart: `${G}/f${fam}-${s}.start.json`, gDone: `${G}/f${fam}-${s}.done.json` });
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
  if (m.stage !== 'B' || m.family !== fam || JSON.stringify(m.bank) !== JSON.stringify(BANK.B)) die(5, 'stage B marker does not match the registered family and bank');
  if (JSON.stringify(m.sha) !== JSON.stringify(frozen)) die(5, 'stage B ran on different code than the frozen reference');
  if (m.famSha !== famSha) die(5, 'family file changed since stage B');
  if (!m.runId || dn.runId !== m.runId || b.runId !== m.runId) die(5, 'stage B run id mismatch between marker, completion record and result');
  if (dn.sha256 !== hash(bytes)) die(5, 'stage B result bytes do not match its completion record');
  if (!onRemote(p.meta) || !onRemote(p.out) || !onRemote(p.done)) die(5, 'stage B records are not committed and pushed to origin/l3-continue');
  const { CFG, ARMS } = await import('./m7/world.mjs'), { verdict } = await import('./m7/gate.mjs');
  const want = seedsOf(BANK.B);
  if (JSON.stringify(b.seeds) !== JSON.stringify(want)) die(5, 'stage B seed list mismatch');
  if (JSON.stringify(b.cfg) !== JSON.stringify(CFG) || JSON.stringify(b.arms) !== JSON.stringify(ARMS)) die(5, 'stage B config or arms mismatch');
  for (const a of ARMS) if (JSON.stringify(b.rows.filter(r => r.arm === a).map(r => r.seed)) !== JSON.stringify(want)) die(5, `stage B arm ${a} incomplete or out of order`);
  const rows = b.rows.map(({ metrics, sec, ...r }) => r), v = verdict(rows, want);
  if (v.pass !== true || b.verdict.pass !== true) die(5, 'stage B did not pass (recomputed verdict)');
}
const p = P(stage);
for (const f of [p.meta, p.out, p.done, p.gStart, p.gDone]) if (fs.existsSync(f)) die(4, `stage already started (never rerun a seen result): ${f}`);
if (onRemote(p.meta) || onRemote(p.out)) die(4, `family ${fam} stage ${stage} already has a record on origin/l3-continue`);
fs.mkdirSync('results/m7', { recursive: true }); fs.mkdirSync(G, { recursive: true });
const rec = JSON.stringify({ design: 'M7', family: fam, famSha, stage, bank: BANK[stage], runId: randomUUID(), node: process.version,
  head: sh('git rev-parse HEAD'), cwd: process.cwd(), sha, started: new Date().toISOString() }, null, 1);
try { fs.writeFileSync(p.gStart, rec, { flag: 'wx' }); } catch { die(4, 'machine-wide stage record already exists: ' + p.gStart); }
fs.writeFileSync(p.meta, rec, { flag: 'wx' });
const runId = JSON.parse(rec).runId;
execSync(`node planet/m7/stage.mjs ${FAMILY} ${BANK[stage].join('-')} ${p.out}`, { stdio: 'inherit', env: { ...process.env, M7_RUN_ID: runId } });
const done = JSON.stringify({ runId, sha256: hash(fs.readFileSync(p.out)), finished: new Date().toISOString() }, null, 1);
fs.writeFileSync(p.done, done, { flag: 'wx' }); fs.writeFileSync(p.gDone, done, { flag: 'wx' });
console.log(`family ${fam} stage ${stage} complete: run ${runId}. Commit and push results/m7/f${fam}-${stage}.* now.`);
