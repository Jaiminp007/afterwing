// Registered-final wrapper for planet design C (gate v2). Design B was withdrawn before its final.
// usage: node planet/final.mjs c
// Refuses uncommitted code/definitions, creates the start marker exclusively (a final can never be
// rerun), records hashes of everything that defines the test, then runs gate2.mjs on the bank once.
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
const BANK = { c: '981001-981048' };
const d = process.argv[2]; if (!BANK[d]) { console.error('only design c is registered'); process.exit(2); }
const dir = `planet/design-${d}`;
const files = [`${dir}/world.mjs`, `${dir}/gate2.mjs`, `${dir}/definitions.md`, 'planet/final.mjs', 'scratch/planet-reg.md'];
const dirty = execSync(`git status --porcelain ${files.join(' ')}`).toString().trim();
if (dirty) { console.error('REFUSING: uncommitted code or definitions\n' + dirty); process.exit(3); }
fs.mkdirSync('results/planet', { recursive: true });
const meta = `results/planet/final-${d}.meta.json`, out = `results/planet/final-${d}.json`;
let fd; try { fd = fs.openSync(meta, 'wx'); } catch { console.error('REFUSING: final already started (never rerun a seen final): ' + meta); process.exit(4); }
const sha = Object.fromEntries(files.map(f => [f, createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 12)]));
fs.writeSync(fd, JSON.stringify({ design: d, bank: BANK[d], head: execSync('git rev-parse HEAD').toString().trim(), sha, started: new Date().toISOString() }, null, 1)); fs.closeSync(fd);
execSync(`node gate2.mjs ${BANK[d]} ../../${out}`, { cwd: dir, stdio: 'inherit' });
