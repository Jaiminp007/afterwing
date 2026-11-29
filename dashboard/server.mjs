// Tiny live dashboard for the fly-RSI runs. Reads the result files on every request.
// usage: node dashboard/server.mjs [port]   (binds 0.0.0.0; open via the Tailscale IP)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, '..');
const R = p => path.join(repo, p);
const port = +(process.argv[2] ?? 8787);
const exists = p => fs.existsSync(R(p));
const lines = p => exists(p) ? fs.readFileSync(R(p), 'utf8').trim().split('\n').filter(Boolean) : [];
const json = p => { try { return JSON.parse(fs.readFileSync(R(p), 'utf8')); } catch { return null; } };
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;

// Progress of an ndjson batch (L4-X runner): rows done / header.n
function ndProgress(p) {
  const L = lines(p); if (!L.length) return null;
  const h = JSON.parse(L[0]); const rows = L.slice(1).map(l => JSON.parse(l));
  const by = {}; for (const r of rows) (by[r.armName] ??= []).push(r.pop);
  return { done: rows.length, total: h.n, means: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, mean(v)])) };
}
// Gate text (from l4x-score gate output) -> pass/fail + ratio
function gateTxt(p) {
  if (!exists(p)) return null; const t = fs.readFileSync(R(p), 'utf8');
  const ratio = +(t.match(/ratio ([\d.]+)x/)?.[1] ?? NaN);
  return { pass: /GATE PASS/.test(t), ratio };
}

// Stage pipelines. Each stage: weight 1; done when its output is complete.
function l4xFamily(d) {
  const st = [['A1', `results/l4x/d${d}-A1.ndjson`], ['A2', `results/l4x/d${d}-A2.ndjson`], ['B', `results/l4x/d${d}-B.ndjson`], ['FINAL', `results/l4x/d${d}-FINAL.ndjson`]];
  const B = gateTxt(`results/l4x/d${d}-B-gate.txt`), F = gateTxt(`results/l4x/d${d}-FINAL-gate.txt`);
  let frac = 0, active = null;
  for (const [name, p] of st) {
    const pr = ndProgress(p);
    if (name === 'FINAL' && B && !B.pass) { frac += 1; continue; } // no final after a failed B
    if (!pr) { if (!active) active = { name, done: 0, total: 1 }; continue; }
    frac += pr.done / pr.total; if (pr.done < pr.total && !active) active = { name, ...pr };
  }
  const verdict = F ? (F.pass ? 'passed' : 'failed') : B && !B.pass ? 'failed' : null;
  return { pct: Math.round(100 * frac / 4), verdict, ratio: (F ?? B)?.ratio ?? null, active, means: (ndProgress(`results/l4x/d${d}-FINAL.ndjson`) ?? ndProgress(`results/l4x/d${d}-B.ndjson`) ?? ndProgress(`results/l4x/d${d}-A2.ndjson`) ?? ndProgress(`results/l4x/d${d}-A1.ndjson`))?.means ?? {} };
}
function l3xFamily(d) {
  const g = json(`results/l3x/d${d}-F-gates.json`) ?? json(`results/l3x/d${d}-B-gates.json`);
  const finalDone = !!json(`results/l3x/d${d}-F-gates.json`), bFail = !finalDone && g && !g.allGatesPass;
  const steps = [exists(`results/l3x/d${d}-A.json`), exists(`results/l3x/d${d}-B.json`), finalDone || bFail].filter(Boolean).length;
  return { pct: Math.round(100 * steps / 3), verdict: finalDone ? (g.allGatesPass ? 'passed' : 'failed') : bFail ? 'failed' : null, ratio: g?.ratio ?? null };
}

function status() {
  const l4 = [1, 2].map(l4xFamily), l3 = [1, 2, 3].map(l3xFamily);
  const resolved = [...l4, ...l3].filter(f => f.verdict).length;
  const act = l4.map((f, i) => f.active && !f.verdict ? { fam: i + 1, ...f.active } : null).find(Boolean);
  const cur = l4[1].verdict ? l4[0] : l4[1];
  const m = cur.means, top = re => { const v = Object.entries(m).filter(([k]) => re.test(k)).map(([, x]) => x); return v.length ? Math.max(...v) : null; };
  const F = m.FIXED ?? top(/^FIX_/), L2 = m.L2BEST ?? top(/^(IDBD|AUTO|RMS|SNR|COV|DIR)/), M3 = m.META3 ?? top(/^M3_/);
  const gain = F != null && L2 != null && M3 != null && L2 > F ? (M3 - F) / (L2 - F) : null;
  return {
    updated: new Date().toISOString(),
    summary: exists('dashboard/summary.txt') ? fs.readFileSync(R('dashboard/summary.txt'), 'utf8').trim() : '',
    bars: [
      { label: 'Overall progress', pct: Math.round(100 * resolved / 5), note: `${resolved} of 5 test worlds decided` },
      { label: 'Current run', pct: act ? Math.round(100 * act.done / act.total) : 100, note: act ? `${act.done} of ${act.total} simulations` : 'idle' },
      { label: 'Improvement vs target', pct: gain == null ? 0 : Math.max(0, Math.min(100, Math.round(100 * gain / 1.5))), note: gain == null ? 'waiting for data' : `${gain.toFixed(2)}x of the 1.5x needed` },
      { label: 'L3 holds in new worlds', pct: Math.round(100 * l3.filter(f => f.verdict === 'passed').length / 3), note: `${l3.filter(f => f.verdict === 'passed').length} of 3 passed` },
      { label: 'L4 holds in new worlds', pct: Math.round(100 * l4.filter(f => f.verdict === 'passed').length / 2), note: `${l4.filter(f => f.verdict === 'passed').length} of 2 passed (1 needed)` },
    ],
    population: { 'Fixed learner': F, 'Self-tuning learner (L2)': L2, 'Learner that improves L2 (L3 on top)': M3 },
    families: { 'L4 world 1': l4[0], 'L4 world 2': l4[1], 'L3 world 1': l3[0], 'L3 world 2': l3[1], 'L3 world 3': l3[2] },
  };
}

// Current goal: if dashboard/live.json exists, it drives the page (written by the planet runs / by hand).
// It has { bars:[{label,pct,note}], population:{label:value}, popTitle }, and summary.txt gives the line.
const legacy = status;
function current() {
  const live = json('dashboard/live.json');
  if (!live) return legacy();
  return { updated: new Date().toISOString(), summary: exists('dashboard/summary.txt') ? fs.readFileSync(R('dashboard/summary.txt'), 'utf8').trim() : '', ...live };
}
// --snapshot: write dashboard/status.json (published on branch l3-continue for the public page).
if (process.argv[2] === '--snapshot') { fs.writeFileSync(path.join(here, 'status.json'), JSON.stringify(current(), null, 1)); console.log('wrote dashboard/status.json'); process.exit(0); }
http.createServer((req, res) => {
  if (req.url.startsWith('/status.json')) { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); return res.end(JSON.stringify(current())); }
  if (req.url.startsWith('/favicon.svg')) { res.writeHead(200, { 'content-type': 'image/svg+xml' }); return res.end(fs.readFileSync(path.join(here, 'favicon.svg'))); }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(fs.readFileSync(path.join(here, 'index.html')));
}).listen(port, '0.0.0.0', () => console.log(`dashboard on :${port}`));
