// L4-X scorer: microverse/l4d-score.mjs verbatim (same arms, grids, gate), bound to a blind world draw.
//   usage: node microverse/l4x-score.mjs <draw 1|2> <mode> ...   (modes as below)
// L4-D (L4 at the L3 standard) scorer. Locks pick the best mean popSum; ties break by name.
//   armsA1 <out.json>                         FIXED grid + same-channel L2 class (IDBD, AUTO, RMS, SNR, COV*, DIRECT du/dtrace)
//   lock1  <A1.ndjson> <lock1.json>           FIXED, L2BEST (best of L2 class), AUTO (META3's base rate)
//   armsA2 <lock1.json> <out.json>            META3 grid + EVO-R grid on AUTO
//   lock2  <A2.ndjson> <lock1.json> <lock.json>
//   armsB  <lock.json> <out.json>             gate arms
//   gate   <batch.ndjson> <lock.json> <B|FINAL>   (exit 1 on GATE FAIL)
import fs from 'node:fs';
import { signflip, bootCI, mean } from '../docs/paper/stats.mjs';
const [DRAW, mode, ...rest] = process.argv.slice(2);
if (!['1', '2'].includes(DRAW)) { console.error('draw must be 1 or 2'); process.exit(2); }
const readJ = f => JSON.parse(fs.readFileSync(f, 'utf8')), writeJ = (f, o) => fs.writeFileSync(f, JSON.stringify(o, null, 1));
const CODE = ['microverse/l4x.mjs', 'microverse/l4x-run.mjs', 'microverse/l4x-score.mjs', 'docs/paper/stats.mjs', `microverse/l4x-world-${DRAW}.mjs`];
const NLATE = 100;
// Registered seed specs per stage (review fix 1): every stage is bound to these, not to its own header.
const BANKS = { 1: ['960001-960016', '961001-961048'], 2: ['962001-962016', '963001-963048'] };
const SEEDSPEC = { A1: BANKS[DRAW][0], A2: BANKS[DRAW][0], B: '101-116,301-332', FINAL: BANKS[DRAW][1] };
const expand = spec => spec.split(',').flatMap(r => { const [lo, hi] = r.split('-').map(Number); return Array.from({ length: (hi ?? lo) - lo + 1 }, (_, i) => lo + i); });
import { createHash } from 'node:crypto';
const fileSha = f => createHash('sha256').update(fs.readFileSync(new URL('../' + f, import.meta.url))).digest('hex').slice(0, 12);
// Bind a batch to its stage: registered seeds, the canonical arm list (deep-equal per row), and
// code hashes equal to the frozen files now on disk (and to the previous stage's hashes if given).
function bind(file, stage, canonArms, prevSha) {
  const L = load(file), want = expand(SEEDSPEC[stage]);
  if (L.h.seedSpec !== SEEDSPEC[stage] || JSON.stringify(L.h.seeds) !== JSON.stringify(want)) throw new Error(`${stage}: seeds are not the registered ${SEEDSPEC[stage]}`);
  if (JSON.stringify(L.h.armNames) !== JSON.stringify(canonArms.map(a => a.name))) throw new Error(`${stage}: arm list differs from canonical`);
  const canon = new Map(canonArms.map(a => [a.name, JSON.stringify(a)]));
  for (const r of L.rows) if (JSON.stringify(r.arm) !== canon.get(r.armName)) throw new Error(`${stage}: row arm differs from canonical ${r.armName}`);
  for (const k of CODE) { if (L.h.sha[k] !== fileSha(k)) throw new Error(`${stage}: ${k} hash differs from frozen file`); if (prevSha && L.h.sha[k] !== prevSha[k]) throw new Error(`${stage}: ${k} changed since previous stage`); }
  return L;
}

function load(file) {
  const lines = fs.readFileSync(file, 'utf8').trim().split('\n').map(l => JSON.parse(l));
  const h = lines[0]; if (!h.header) throw new Error('no header');
  for (const k of CODE) if (!h.sha[k]) throw new Error('missing hash ' + k);
  const rows = lines.slice(1), seen = new Set();
  for (const r of rows) { const key = r.armName + '|' + r.seed; if (seen.has(key)) throw new Error('duplicate ' + key); seen.add(key); if (!Number.isInteger(r.popSum)) throw new Error('bad popSum ' + key); }
  for (const s of h.seeds) for (const n of h.armNames) if (!seen.has(n + '|' + s)) throw new Error('missing ' + n + '|' + s);
  if (seen.size !== h.n) throw new Error('count mismatch');
  return { h, rows };
}
const byArm = rows => { const m = new Map(); for (const r of rows) { if (!m.has(r.armName)) m.set(r.armName, new Map()); m.get(r.armName).set(r.seed, r); } return m; };
function best(rows, pred) {
  let top = null;
  for (const [name, s] of [...byArm(rows.filter(r => pred(r.arm)))].sort((a, b) => a[0] < b[0] ? -1 : 1)) {
    const v = mean([...s.values()].map(r => r.popSum)); if (!top || v > top.v) top = { name, v, arm: [...s.values()][0].arm };
  }
  if (!top) throw new Error('no candidates'); return top;
}
const A = (name, o) => ({ name, ...o });
const FIXED = [.015, .03, .04, .05, .065, .08].map(alpha => A(`FIX_${alpha}`, { kind: 'fixed', alpha, cls: 'fixed' }));
const L2CLASS = [
  ...[.005, .015, .03, .06].map(theta => A(`IDBD_${theta}`, { kind: 'l2', l2: 'idbd', theta, inheritL2: true, cls: 'l2', fam: 'idbd' })),
  ...[.1, .18, .25, .35, .5].map(mu => A(`AUTO_${mu}`, { kind: 'l2', l2: 'autostep', mu, inheritL2: true, cls: 'l2', fam: 'auto' })),
  ...[[.05, .1], [.05, .2]].map(([rho, eta]) => A(`RMS_${eta}`, { kind: 'rms', rho, eta, inheritL2: true, cls: 'l2', fam: 'rms' })),
  ...[[.08, .25]].map(([rho, eta]) => A(`SNR_${eta}`, { kind: 'snr', rho, eta, inheritL2: true, cls: 'l2', fam: 'snr' })),
  A('COVW_02', { kind: 'cov_w', a0: .01, a1: .25, rho: .02, inheritL2: true, cls: 'l2', fam: 'cov' }),
  ...[[.005, .005], [.01, .005], [.03, .01]].map(([rho, slowRho]) => A(`COVDW_${rho}`, { kind: 'cov_dw', a0: .01, a1: .25, rho, slowRho, inheritL2: true, cls: 'l2', fam: 'cov' })),
  A('COVDT_01', { kind: 'cov_dtrace', a0: .01, a1: .25, rho: .01, inheritL2: true, cls: 'l2', fam: 'cov' }),
  // Fair DIRECT readers: META3's own statistics (du = u - uSlow, dTrace), used directly in raw space within life.
  ...[1, 2.5].map(dGain => A(`DIR_DU_${dGain}`, { kind: 'direct_du', mu: .25, dGain, inheritL2: true, cls: 'l2', fam: 'direct' })),
  ...[1.5, 3].map(dGain => A(`DIR_DT_${dGain}`, { kind: 'direct_dtrace', mu: .25, dGain, inheritL2: true, cls: 'l2', fam: 'direct' })),
];
const META3 = (mu, eta3, qHalf) => ({ kind: 'l2', l2: 'autostep', mu, usesQ: true, inheritL2: true, inheritQ: true, l3: 'learn', l3Rule: 'du_both', eta3, s2Min: 1.5, qHalf });
const EVO = mu => [
  A('EVO_E0', { kind: 'l2', l2: 'autostep', mu, usesQ: true, inheritL2: true, l3: 'evor', pm: 0 }),
  ...[.1, .25, .5].map(pm => A(`EVO_J${pm}`, { kind: 'l2', l2: 'autostep', mu, usesQ: true, inheritL2: true, l3: 'evor', pm, nRot: 4, angScale: .4 })),
  ...[0, .25, .5].map(pm => A(`EVO_SV${pm}`, { kind: 'l2', l2: 'autostep', mu, usesQ: true, inheritL2: true, l3: 'evor', pm, standing: true, nRot: 4, angScale: .4 })),
];

const armsA2 = L => { const mu = L.AUTO.mu; return [A('M3_12_5', META3(mu, .12, 5)), A('M3_18_8', META3(mu, .18, 8)), A('M3_24_10', META3(mu, .24, 10)), ...EVO(mu)]; };
// SHAM_SIGN: sign ablation (review fix 2) -- META3's update rule with coin-flip rotation signs.
// SHAM_FRAME: founder-frame control -- an inherited Haar-random block frame, no learning.
const armsB = L => { const m3 = L.META3; return [{ ...L.FIXED, name: 'FIXED' }, { ...L.L2BEST, name: 'L2BEST' }, { ...L.AUTO, name: 'AUTO' }, { ...m3, name: 'META3' },
  { ...m3, name: 'SHAM_SIGN', l3: 'shamwalk' },
  { kind: 'l2', l2: 'autostep', mu: m3.mu, usesQ: true, inheritL2: true, l3: 'evor', pm: 0, standing: true, name: 'SHAM_FRAME' },
  { ...L.EVOR, name: 'EVOR' }, { ...m3, name: 'RESET', l3: 'reset', inheritQ: false }]; };

if (mode === 'armsA1') { const arms = [...FIXED, ...L2CLASS]; writeJ(rest[0], { arms }); console.log(arms.length + ' arms'); }
else if (mode === 'lock1') {
  const [file, out] = rest, { h, rows } = bind(file, 'A1', [...FIXED, ...L2CLASS]);
  const F = best(rows, a => a.cls === 'fixed'), L = best(rows, a => a.cls === 'l2'), U = best(rows, a => a.fam === 'auto');
  writeJ(out, { stage: 'A1', source: file, head: h.head, sha: h.sha, FIXED: F.arm, L2BEST: L.arm, AUTO: U.arm, means: { FIXED: F.v / NLATE, L2BEST: L.v / NLATE, AUTO: U.v / NLATE } });
  console.log(`FIXED ${F.name} ${(F.v / NLATE).toFixed(2)} | L2BEST ${L.name} ${(L.v / NLATE).toFixed(2)} | AUTO ${U.name} ${(U.v / NLATE).toFixed(2)}`);
} else if (mode === 'armsA2') {
  const [lfile, out] = rest, arms = armsA2(readJ(lfile));
  writeJ(out, { arms }); console.log(arms.length + ' arms');
} else if (mode === 'lock2') {
  const [file, l1, out] = rest, L = readJ(l1), { h, rows } = bind(file, 'A2', armsA2(L), L.sha);
  const M = best(rows, a => a.l3 === 'learn'), E = best(rows, a => a.l3 === 'evor');
  writeJ(out, { ...L, stage: 'A2', source2: file, head2: h.head, sha2: h.sha, META3: M.arm, EVOR: E.arm, means2: { META3: M.v / NLATE, EVOR: E.v / NLATE } });
  console.log(`META3 ${M.name} ${(M.v / NLATE).toFixed(2)} | EVOR ${E.name} ${(E.v / NLATE).toFixed(2)}`);
} else if (mode === 'armsB') {
  const [lfile, out] = rest, arms = armsB(readJ(lfile));
  writeJ(out, { arms }); console.log(arms.map(a => a.name).join(' '));
} else if (mode === 'gate') {
  const [file, lfile, stage] = rest, L = readJ(lfile);
  if (stage !== 'B' && stage !== 'FINAL') throw new Error('stage must be B or FINAL');
  const { h, rows } = bind(file, stage, armsB(L), L.sha2);
  const m = byArm(rows), S = h.seeds, P = n => S.map(s => m.get(n).get(s).popSum), f = x => (x / NLATE).toFixed(2);
  const F = P('FIXED'), L2 = P('L2BEST'), M3 = P('META3'), diff = (a, b) => S.map((_, i) => a[i] - b[i]);
  const rep = (label, d) => { const p = signflip(d, 1), ok = p < .01 && mean(d) > 0, ci = bootCI(d.map(x => x / NLATE));
    console.log(`${label.padEnd(26)} ${f(mean(d)).padStart(7)} flies  CI [${ci[0].toFixed(2)}, ${ci[1].toFixed(2)}]  ${d.filter(x => x > 0).length}/${d.length}  p ${p.toExponential(2)}  ${ok ? 'PASS' : 'FAIL'}`); return { ok, ci }; };
  console.log(`${stage}: n ${S.length}; ` + h.armNames.map(n => `${n} ${f(mean(P(n)))}`).join('  '));
  const den = mean(L2) - mean(F);
  console.log(`L2 gain ${f(den)}; ratio ${den > 0 ? ((mean(M3) - mean(F)) / den).toFixed(2) + 'x' : 'undefined'} (needs >= 1.5)`);
  const gates = [rep('L2BEST - FIXED', diff(L2, F)), rep('d4 = 2M3 - 3L2 + F', S.map((_, i) => 2 * M3[i] - 3 * L2[i] + F[i])),
    rep('META3 - AUTO', diff(M3, P('AUTO'))),
    ...['SHAM_SIGN', 'SHAM_FRAME', 'EVOR', 'RESET'].map(n => rep('META3 - ' + n, diff(M3, P(n))))];
  // Registered sham noninferiority (review fix 2): a sham is noninferior to AUTO iff the lower 95% bootstrap
  // bound of (sham - AUTO) is > -1.0 fly. A non-noninferior sham voids mechanism attribution from beating it;
  // the numerical gate still requires META3 > AUTO at p < .01 regardless.
  console.log('sham noninferiority vs AUTO (lower CI bound > -1.0 fly):');
  for (const n of ['SHAM_SIGN', 'SHAM_FRAME']) { const r = rep(`${n} - AUTO`, diff(P(n), P('AUTO'))); console.log(`  ${n}: ${r.ci[0] > -1 ? 'noninferior' : 'NOT noninferior (mechanism attribution void)'}`); }
  rep('META3 - L2BEST (descriptive)', diff(M3, L2));
  const pass = gates.every(g => g.ok);
  console.log(pass ? 'GATE PASS' : 'GATE FAIL'); process.exit(pass ? 0 : 1);
} else { console.error('mode?'); process.exit(2); }
