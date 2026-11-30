// Registered runner for RSI-2 design E2. usage: node planet/final-e2.mjs <B|final>
// Refuses uncommitted code/definitions/registration, creates the start marker exclusively (a stage can never be
// rerun), records hashes, then runs gate3.mjs on the stage's bank once. The final refuses to start unless
// stage B's result exists and passed.
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
const BANK = { B: '968001-968048', final: '969001-969048' };
const stage = process.argv[2]; if (!BANK[stage]) { console.error('usage: final-e2.mjs <B|final>'); process.exit(2); }
const dir = 'planet/design-e2';
const files = [`${dir}/world.mjs`, `${dir}/gate3.mjs`, `${dir}/definitions.md`, `${dir}/fixtures.mjs`, 'planet/final-e2.mjs', 'docs/FLY_RSI_GOALS.md'];
const dirty = execSync(`git status --porcelain ${files.join(' ')}`).toString().trim();
if (dirty) { console.error('REFUSING: uncommitted code or definitions\n' + dirty); process.exit(3); }
fs.mkdirSync('results/rsi2', { recursive: true });
if (stage === 'final') {
  const b = 'results/rsi2/e2-B.json';
  if (!fs.existsSync(b) || !JSON.parse(fs.readFileSync(b, 'utf8')).verdict.PASS) { console.error('REFUSING: stage B missing or failed'); process.exit(5); }
}
const meta = `results/rsi2/e2-${stage}.meta.json`, out = `results/rsi2/e2-${stage}.json`;
let fd; try { fd = fs.openSync(meta, 'wx'); } catch { console.error('REFUSING: stage already started (never rerun a seen result): ' + meta); process.exit(4); }
const sha = Object.fromEntries(files.map(f => [f, createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 12)]));
fs.writeSync(fd, JSON.stringify({ design: 'E2', stage, bank: BANK[stage], node: process.version, head: execSync('git rev-parse HEAD').toString().trim(), sha, started: new Date().toISOString() }, null, 1)); fs.closeSync(fd);
execSync(`node gate3.mjs ${BANK[stage]} ../../${out}`, { cwd: dir, stdio: 'inherit' });
