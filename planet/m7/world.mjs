export const CFG = Object.freeze({ flies: 16, roots: 8, branches: 4, depth: 12, frequencies: 4096,
  field: 17, life: 2000, wipe: 5000, sample: 100, t0: 20000, t1: 80000 });
export const ARMS = ['FULL', 'FEED', 'FROZEN', 'WIPE', 'NOINHERIT', 'VMFEED', 'SRCONLY'];
// Milestone 7 (blind universes): design I2's world with a pluggable FOREST. A blind author's module exports
// createForest(seed, plot) -> { roots, root(i), fanout(id, level), child(id, j), frequency(id), law(id) -> [a, b] }.
// Without opts.forest the default forest reproduces I2 exactly (fixture). Everything else (learner, arms, budgets,
// ticket tape, gate) is I2's, unchanged. Author outputs are range-checked; a violation throws.
// VMFEED (required change 3): per plot, exactly FULL's total grant count on the same world, placed uniformly without
// replacement over ticks 1..T1 on a separate tape; a grant at a placed tick is outcome-independent. It sees no
// future ticks, FULL targets or answers, and keeps its own source policy.
// SRCONLY (reviewer's near-match, reported only): a fly visiting a fitted address gets the child reading whether or
// not its answer is correct; surface readings come from the ordinary blind FEED tape.
const { flies, roots, branches, depth, frequencies, field, life, wipe, sample } = CFG;
const totalPerPlot = roots * (branches ** (depth + 1) - 1) / (branches - 1);

function hash(x) {
  x = Math.imul(x ^ x >>> 16, 0x21f0aaad);
  x = Math.imul(x ^ x >>> 15, 0x735a2d97);
  return (x ^ x >>> 15) >>> 0;
}
function stream(seed) {
  let state = seed >>> 0;
  return () => hash(state = (state + 0x9e3779b9) >>> 0);
}
function fieldDraw(r) {
  let w;
  do { w = r(); } while (w === 0xffffffff);
  return w % field;
}
const mod = x => ((x % field) + field) % field;
const inv = Array.from({ length: field }, (_, i) => {
  for (let j = 1; j < field; j++) if (i * j % field === 1) return j;
  return 0;
});
export function fit(x0, y0, x1, y1) {
  if (x0 === x1) throw new Error('distinct inputs required');
  const a = mod((y1 - y0) * inv[mod(x1 - x0)]);
  return [a, mod(y0 - a * x0)];
}
function landscape(key) {
  return {
    frequency: id => hash(key[0] ^ id) % frequencies,
    a: id => hash(key[1] ^ id) % field,
    b: id => hash(key[2] ^ id) % field,
  };
}
function book() {
  return { notes: new Map(), bands: new Map(), fitted: 0, nonleaf: 0, childSum: 0 };
}
// The notebook sees one named observation, never the map's hidden coefficients.
function observe(bk, id, level, band, x, y, tick, fan) {
  const n = bk.notes.get(id);
  if (!n) {
    bk.notes.set(id, { x, y });
    return null;
  }
  if (n.a !== undefined || n.x === x) return null;
  const [a, b] = fit(n.x, n.y, x, y);
  const rec = { id, level, a, b, tick };
  bk.notes.set(id, rec);
  if (!bk.bands.has(band)) bk.bands.set(band, []);
  bk.bands.get(band).push(rec);
  bk.fitted++;
  if (fan > 0) { bk.nonleaf++; bk.childSum += fan; }
  return rec;
}

function defaultForest(keys) {
  const m = landscape(keys);
  return { roots, root: i => i, fanout: (id, level) => level < depth ? branches : 0, child: (id, j) => roots + branches * id + j,
    frequency: m.frequency, law: id => [m.a(id), m.b(id)] };
}
function checked(f) {
  const int = (v, lo, hi, what) => { if (!Number.isSafeInteger(v) || v < lo || v > hi) throw new Error('forest out of range: ' + what); return v; };
  int(f.roots, 1, 64, 'roots');
  return { roots: f.roots, root: i => int(f.root(i), 0, Number.MAX_SAFE_INTEGER, 'root'),
    fanout: (id, l) => int(f.fanout(id, l), 0, 16, 'fanout'), child: (id, j) => int(f.child(id, j), 0, Number.MAX_SAFE_INTEGER, 'child'),
    frequency: id => int(f.frequency(id), 0, frequencies - 1, 'frequency'),
    law: id => { const [a, b] = f.law(id); return [int(a, 0, field - 1, 'a'), int(b, 0, field - 1, 'b')]; } };
}
export function run(seed, arm, horizon = CFG.t1, opts = {}) {
  if (!Number.isSafeInteger(seed) || seed < 1 || seed > 0xffffffff || (seed >= 960000 && seed <= 999999 && opts.registered !== true))
    throw new RangeError('invalid or reserved seed');
  if (!ARMS.includes(arm) || ![CFG.t0, CFG.t1].includes(horizon)) throw new RangeError('unknown arm or horizon');
  const ticket = stream(hash(seed ^ 0x9a45f319)), feed = stream(hash(seed ^ 0x7134ced1));
  const plots = Array.from({ length: flies }, (_, i) => {
    const keys = [0, 1, 2].map(j => hash(hash(seed ^ 0xae37c965) + 3 * i + j));
    const forest = checked(opts.forest ? opts.forest(seed, i) : defaultForest(keys));
    const map = { frequency: forest.frequency, a: id => forest.law(id)[0], b: id => forest.law(id)[1] };
    return { forest, map, bk: book(), ever: new Set(), birth: 0,
      nextBirth: 1 + life - Math.floor((i + 0.5) * life / flies) };
  });
  let vm = null;
  if (arm === 'VMFEED') {
    const g = opts.grantsPerPlot;
    if (!Array.isArray(g) || g.length !== flies || g.some(n => !Number.isSafeInteger(n) || n < 0 || n > horizon))
      throw new Error('VMFEED needs FULL per-plot grant counts');
    const place = stream(hash(seed ^ 0x564d4645));
    vm = g.map(n => {
      const ticks = Int32Array.from({ length: horizon }, (_, i) => i + 1), mark = new Uint8Array(horizon + 1);
      for (let i = 0; i < n; i++) { const j = i + (place() % (horizon - i)); const tmp = ticks[i]; ticks[i] = ticks[j]; ticks[j] = tmp; mark[ticks[i]] = 1; }
      return mark;
    });
  }
  const grantsPerPlot = Array(flies).fill(0);
  const traj = [], depthFits = Array(depth + 1).fill(0);
  let cap = 0, k = 0, attempts = 0, grants = 0, labels = 0, keyed = 0, blindWins = 0, inheritedUses = 0;
  let deaths = 0, nonemptyErases = 0, erasedFits = 0, erasedPoints = 0, ever = 0, rootLabels = 0;
  for (let t = 1; t <= horizon; t++) {
    for (let pi = 0; pi < flies; pi++) {
      const p = plots[pi];
      const death = t === p.nextBirth;
      if (death) { deaths++; p.birth = t; p.nextBirth += life; }
      if ((arm === 'NOINHERIT' && death) || (arm === 'WIPE' && t > 1 && (t - 1) % wipe === 0)) {
        nonemptyErases += Number(p.bk.notes.size !== 0);
        erasedFits += p.bk.fitted;
        erasedPoints += p.bk.notes.size - p.bk.fitted;
        k -= p.bk.fitted;
        p.bk = book();
      }
      // Always draw the whole ticket. Branching policies cannot move later trials on the tape.
      const w = ticket(), wind = w % frequencies, choose = ticket() / 2 ** 32;
      const x = fieldDraw(ticket), guess = fieldDraw(ticket), seal = fieldDraw(ticket), px = fieldDraw(ticket);
      const blindGrant = fieldDraw(feed) === 0;
      const candidates = p.bk.bands.get(wind);
      const source = candidates?.[Math.floor(choose * candidates.length)];
      let correct;
      if (source) {
        keyed++;
        if (source.tick < p.birth) inheritedUses++;
        const answer = (source.a * x + source.b) % field;
        correct = p.map.frequency(source.id) === wind && answer === (p.map.a(source.id) * x + p.map.b(source.id)) % field;
      } else {
        correct = guess === seal;
        if (correct) blindWins++;
      }
      attempts++;
      if (correct) cap++;
      const granted = arm === 'FEED' ? blindGrant : arm === 'VMFEED' ? vm[pi][t] === 1 : arm === 'SRCONLY' ? (source ? true : blindGrant) : correct;
      if (!granted) continue;
      grants++; grantsPerPlot[pi]++;
      const fan = source ? p.forest.fanout(source.id, source.level) : 0;
      if (source && fan === 0) continue;
      // Disjoint ticket bits for frequency, child slot, and surface root.
      const target = source ? p.forest.child(source.id, (w >>> 12) % fan) : p.forest.root((w >>> 14) % p.forest.roots);
      const level = source ? source.level + 1 : 0;
      const py = (p.map.a(target) * px + p.map.b(target)) % field;
      labels++;
      if (!source) rootLabels++;
      if (arm === 'FROZEN') continue;
      const rec = observe(p.bk, target, level, p.map.frequency(target), px, py, t, p.forest.fanout(target, level));
      if (rec) {
        if (rec.a !== p.map.a(target) || rec.b !== p.map.b(target)) throw new Error('incorrect law');
        k++; depthFits[level] = (depthFits[level] || 0) + 1;
        if (!p.ever.has(target)) { p.ever.add(target); ever++; }
      }
    }
    if (t % sample === 0) traj.push([t, cap, k, plots.reduce((n, q) => n + q.bk.bands.size, 0)]);
  }
  const reachable = plots.reduce((n, p) => n + p.forest.roots + p.bk.childSum, 0);
  const bands = plots.reduce((n, p) => n + p.bk.bands.size, 0);
  if (attempts !== horizon * flies || cap !== blindWins + keyed || k !== depthFits.reduce((a, b) => a + b) - erasedFits ||
      grants > attempts || labels > grants || k > reachable || ever < k || (arm === 'FULL' && ever !== k))
    throw new Error('budget, scoring or notebook invariant');
  return { seed, arm, traj, attempts, cap, k, ever, reachable, total: opts.forest ? null : totalPerPlot * flies, bands,
    bandSlots: flies * frequencies, grantsPerPlot, depthFits, keyed, blindWins, grants, labels, rootLabels, inheritedUses,
    deaths, nonemptyErases, erasedFits, erasedPoints };
}
