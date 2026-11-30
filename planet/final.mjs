// Registered-final wrapper for the planet designs.
// usage: node planet/final.mjs <b|c>
// Refuses uncommitted code, refuses to overwrite an existing final, records hashes, then runs the
// design's own screen.mjs (logic unchanged) on its registered bank.
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
const BANK = { c: '981001-981048', b: '986001-986048' };
const d = process.argv[2]; if (!BANK[d]) { console.error('design must be b or c'); process.exit(2); }
const dir = `planet/design-${d}`, files = [`${dir}/world.mjs`, `${dir}/screen.mjs`, 'planet/final.mjs'];
const dirty = execSync(`git status --porcelain ${files.join(' ')}`).toString().trim();
if (dirty) { console.error('REFUSING: uncommitted code\n' + dirty); process.exit(3); }
const out = `results/planet/final-${d}.json`, meta = `results/planet/final-${d}.meta.json`;
if (fs.existsSync(out) || fs.existsSync(meta)) { console.error('REFUSING: final already run (never rerun a seen final): ' + out); process.exit(4); }
fs.mkdirSync('results/planet', { recursive: true });
const sha = Object.fromEntries(files.map(f => [f, createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 12)]));
fs.writeFileSync(meta, JSON.stringify({ design: d, bank: BANK[d], head: execSync('git rev-parse HEAD').toString().trim(), sha, started: new Date().toISOString() }, null, 1));
execSync(`node screen.mjs ${BANK[d]} ../../${out}`, { cwd: dir, stdio: 'inherit' });
