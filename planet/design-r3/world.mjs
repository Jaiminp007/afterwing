export const CFG = Object.freeze({ flies: 16, roots: 8, branches: 4, depth: 12, frequencies: 4096,
  field: 17, life: 2000, wipe: 5000, sample: 100, epochTicks: 1000, t0: 20000, t1: 80000 });
export const ARMS = Object.freeze(['FULL', 'FEED', 'FROZEN', 'WIPE', 'NOINHERIT', 'VMFEED', 'SRCONLY', 'ALLGRANT', 'CLOCK', 'CLOCK3']);
const { flies, frequencies, field, life, wipe, sample, roots, branches, depth } = CFG;
const mod = x => (x % field + field) % field;
function hash(x) {
  x = Math.imul(x ^ x >>> 16, 0x21f0aaad);
  x = Math.imul(x ^ x >>> 15, 0x735a2d97);
  return (x ^ x >>> 15) >>> 0;
}
function stream(seed) {
  let state = seed >>> 0;
  return () => hash(state = (state + 0x9e3779b9) >>> 0);
}
function draw(r, n) {
  const limit = 2 ** 32 - 2 ** 32 % n;
  let w;
  do { w = r(); } while (w >= limit);
  return w % n;
}
const inv = Array.from({ length: field }, (_, i) => {
  for (let j = 1; j < field; j++) if (i * j % field === 1) return j;
  return 0;
});
export function fit(x0, y0, x1, y1) {
  if (x0 === x1) throw new Error('distinct inputs required');
  const a = mod((y1 - y0) * inv[mod(x1 - x0)]);
  return [a, mod(y0 - a * x0)];
}

// Exposure is shared by a drainage basin; its low address digit identifies its surface root.
export function createForest(seed, plot) {
  const key = hash(seed ^ Math.imul(plot + 1, 0xae37c965));
  return { roots, root: i => i, fanout: (id, l) => l < depth ? branches : 0,
    child: (id, j) => roots * (1 + branches * Math.floor(id / roots) + j) + id % roots,
    // One member of each adjacent sibling pair may share the other's call.
    frequency: id => hash(key ^ (id >= roots && (hash(key ^ id ^ 0xf295a) & 1)
      ? id - roots * (Math.floor((id - roots) / roots) % 2) : id)) % frequencies,
    law(id, epoch) {
      const h = hash(key ^ hash(id + 0x64a3));
      const exposed = hash(key ^ (id % roots)) % 3 === 0;
      const period = id < roots ? 8 + h % 13 : exposed ? 8 + h % 12 : 100 + h % 700;
      const generation = Math.floor((epoch + (h >>> 12) % period) / period);
      const v = hash(h ^ Math.imul(generation + 1, 0x93abf75d));
      return [v % field, (v >>> 16) % field];
    } };
}
function integer(v, lo, hi, name) {
  if (!Number.isSafeInteger(v) || v < lo || v > hi) throw new RangeError('forest out of range: ' + name);
  return v;
}
export function checked(f) {
  const id = v => integer(v, 0, Number.MAX_SAFE_INTEGER, 'id');
  for (const k of ['root', 'fanout', 'child', 'frequency', 'law'])
    if (typeof f[k] !== 'function') throw new TypeError('missing forest method: ' + k);
  return { roots: integer(f.roots, 1, 64, 'roots'), root: i => id(f.root(i)),
    fanout: (s, l) => integer(f.fanout(s, l), 0, 16, 'fanout'), child: (s, j) => id(f.child(s, j)),
    frequency: s => integer(f.frequency(s), 0, frequencies - 1, 'frequency'),
    law(s, epoch) {
      const law = f.law(s, epoch);
      if (!Array.isArray(law) || law.length !== 2) throw new TypeError('expected law pair');
      integer(law[0], 0, field - 1, 'a'); integer(law[1], 0, field - 1, 'b');
      return law;
    } };
}
const book = () => ({ notes: new Map(), bands: new Map(), cues: new Map(), pending: null,
  fitted: 0, childSum: 0, votes: [0, 0] });
function remove(bk, rec) {
  const band = bk.bands.get(rec.band);
  band.splice(band.indexOf(rec), 1);
  if (!band.length) bk.bands.delete(rec.band);
  bk.notes.delete(rec.id);
  bk.fitted--; bk.childSum -= rec.fan;
}
function install(p, id, level, law, t) {
  const bk = p.bk, old = bk.notes.get(id);
  if (old?.a !== undefined) remove(bk, old);
  const band = p.forest.frequency(id), fan = p.forest.fanout(id, level);
  const rec = { id, level, band, fan, tick: t, a: law[0], b: law[1] };
  bk.notes.set(id, rec);
  if (!bk.bands.has(band)) bk.bands.set(band, []);
  bk.bands.get(band).push(rec);
  bk.fitted++; bk.childSum += fan;
  p.fitCount++; p.ever.add(id);
  p.depthFits[level] = (p.depthFits[level] || 0) + 1;
  return rec;
}
// Score feedback removes a bad prediction but never supplies a corrected value.
function refute(p, rec, x) {
  remove(p.bk, rec);
  const trial = rec.trial;
  p.bk.notes.set(rec.id, trial && trial.x !== x ? trial : { prior: rec.a });
  if (trial) p.trialRefutations++;
}
function anchor(p, id, level, prior, x, y, t) {
  const point = { prior, x, y };
  if (p.bk.votes[Number(level > 0)] > 0) {
    install(p, id, level, [prior, mod(y - prior * x)], t).trial = point;
    p.repairTrials++;
  } else p.bk.notes.set(id, point);
}
// Only a second label at a distinct input votes, never an outcome or an evaluator lookup.
function vote(p, level, same) {
  p.bk.votes[Number(level > 0)] += same ? 1 : -1;
  if (same) p.sameSlope++; else p.changedSlope++;
}
function observe(p, id, level, x, y, t) {
  const n = p.bk.notes.get(id);
  if (!n) { p.bk.notes.set(id, { x, y }); return; }
  if (n.a !== undefined) {
    const agrees = mod(n.a * x + n.b) === y;
    if (n.trial && n.trial.x !== x) {
      vote(p, level, agrees);
      if (agrees) { delete n.trial; p.trialConfirmations++; return; }
      const { x: x0, y: y0 } = n.trial;
      remove(p.bk, n); p.contradictions++;
      install(p, id, level, fit(x0, y0, x, y), t);
    } else if (!agrees) {
      remove(p.bk, n); p.contradictions++;
      anchor(p, id, level, n.a, x, y, t);
    }
  } else if (n.x === undefined) anchor(p, id, level, n.prior, x, y, t);
  else if (n.x === x) n.y = y;
  else {
    const law = fit(n.x, n.y, x, y);
    if (n.prior !== undefined) vote(p, level, law[0] === n.prior);
    install(p, id, level, law, t);
  }
}
// A first reading reveals a tube's call and number of outlets, not its law.
function remember(p, id, level) {
  const cues = p.bk.cues;
  if (!cues.has(id)) cues.set(id, { band: p.forest.frequency(id), fan: p.forest.fanout(id, level) });
  return cues.get(id);
}
const value = (bk, cue) => cue.fan + Number(!bk.bands.has(cue.band));
function selectChild(p, source, ticket) {
  const { bk } = p;
  const ids = source.children ??= Array.from({ length: source.fan }, (_, j) => p.forest.child(source.id, j));
  // Estimate an unseen sibling's value from this brood, with one pseudo-sibling
  // worth one new band and one outlet. An unvisited site costs two readings.
  let total = 2, count = 1;
  for (const id of ids) {
    const cue = bk.cues.get(id);
    if (cue) { total += value(bk, cue); count++; }
  }
  let best = -Infinity, selected;
  for (let j = 0; j < ids.length; j++) {
    const id = ids[(ticket + j) % ids.length], n = bk.notes.get(id), cue = bk.cues.get(id);
    const score = n?.a !== undefined ? -1 : cue ? value(bk, cue) / (n?.x !== undefined ? 1 : 2) : total / (2 * count);
    if (score > best) { best = score; selected = id; }
  }
  return selected;
}
function probe(p, source, w) {
  const { bk } = p, pending = bk.pending, audit = (w >>> 29) === 0;
  // Audit slots retain uniform label-only contradiction checks, including for
  // held children while unfitted alternatives are available.
  if (!audit && pending) {
    bk.pending = null;
    const { parent, id } = pending;
    if (bk.notes.get(parent.id) === parent && bk.notes.get(id)?.a === undefined && bk.notes.get(id)?.x !== undefined)
      return { parent, id, returned: true };
  }
  if (!source.fan) return null;
  const start = (w >>> 12) % source.fan;
  return { parent: source, id: audit ? p.forest.child(source.id, start) : selectChild(p, source, start), returned: false };
}

// Static breadth-first order. Equal-depth sites that open a new band come
// first. Of sites with the same call, prefer more outlets. Never look at laws.
function* breadthFirst(f) {
  while (true) {
    const covered = new Set();
    let layer = Array.from({ length: f.roots }, (_, i) => f.root(i));
    for (let level = 0; layer.length; level++) {
      const entries = layer.map(id => ({ id, fan: f.fanout(id, level), band: f.frequency(id) }))
        .sort((a,b) => b.fan - a.fan);
      const first = [], rest = [];
      for (const entry of entries) {
        (covered.has(entry.band) ? rest : first).push(entry);
        covered.add(entry.band);
      }
      layer = [];
      for (const {id, fan} of first.concat(rest)) {
        yield [id, level];
        for (let j = 0; j < fan; j++) layer.push(f.child(id, j));
      }
    }
  }
}
function counts(vector, horizon, arm) {
  if (!Array.isArray(vector) || vector.length !== flies ||
      Array.from(vector).some(n => !Number.isSafeInteger(n) || n < 0 || n > horizon))
    throw new Error(arm + ' needs FULL per-plot counts');
  return vector;
}
function placed(budget, horizon, r) {
  const ticks = Int32Array.from({ length: horizon }, (_, i) => i + 1), mark = new Uint8Array(horizon + 1);
  for (let i = 0; i < budget; i++) {
    const j = i + draw(r, horizon - i);
    [ticks[i], ticks[j]] = [ticks[j], ticks[i]];
    mark[ticks[i]] = 1;
  }
  return mark;
}
// Observer only. The current truth and this count never enter notebook selection or refutation.
function census(plots, epoch) {
  let correct = 0, bands = 0;
  for (const { bk, forest } of plots) {
    bands += bk.bands.size;
    for (const recs of bk.bands.values()) for (const r of recs) {
      const [a, b] = forest.law(r.id, epoch);
      if (r.a === a && r.b === b) correct++;
    }
  }
  return [correct, bands];
}

export function run(seed, arm, horizon = CFG.t1, opts = {}) {
  checkSeed(seed);
  if (!ARMS.includes(arm) || ![CFG.t0, CFG.t1].includes(horizon)) throw new RangeError('unknown arm or horizon');
  const ticket = stream(hash(seed ^ 0x9a45f319)), feed = stream(hash(seed ^ 0x7134ced1));
  const place = stream(hash(seed ^ 0x564d4645));
  const vm = arm === 'VMFEED' ? counts(opts.grantsPerPlot, horizon, arm).map(n => placed(n, horizon, place)) : null;
  const clock = arm === 'CLOCK' || arm === 'CLOCK3' ? counts(opts.fitsPerPlot, horizon, arm) : null;
  const seesOutcome = !['SRCONLY', 'ALLGRANT', 'CLOCK', 'CLOCK3'].includes(arm);
  // CLOCK delivers evenly (gated). CLOCK3 (reported only, review change 5) delivers floor((t/T1)^3 * N) by tick t.
  const due = arm === 'CLOCK3' ? (n, t) => Number(BigInt(t) ** 3n * BigInt(n) / BigInt(horizon) ** 3n) : (n, t) => Math.floor(t * n / horizon);
  const plots = Array.from({ length: flies }, (_, i) => {
    const forest = checked((opts.forest ?? createForest)(seed, i));
    // The world API is pure. Reuse identical truth queries within one plot, arm and epoch only.
    const rawLaw = forest.law, cache = new Map();
    let cachedEpoch = -1;
    forest.law = (id, epoch) => {
      if (epoch !== cachedEpoch) { cachedEpoch = epoch; cache.clear(); }
      let law = cache.get(id);
      if (!law) { law = [...rawLaw(id, epoch)]; cache.set(id, law); }
      return law;
    };
    return { forest, bk: book(), ever: new Set(), fitCount: 0, contradictions: 0, depthFits: [], grants: 0, birth: 0,
      returns: 0, crossReturns: 0, shiftedReturns: 0, firstInterior: 0,
      repairTrials: 0, trialRefutations: 0, trialConfirmations: 0, sameSlope: 0, changedSlope: 0,
      curriculum: clock && breadthFirst(forest), nextBirth: 1 + life - Math.floor((i + 0.5) * life / flies) };
  });
  const traj = [];
  let cap = 0, attempts = 0, labels = 0, keyed = 0, keyedWins = 0, blindWins = 0, inheritedUses = 0;
  let deaths = 0, nonemptyErases = 0, erasedFits = 0, erasedPoints = 0, rootLabels = 0, refutations = 0, shiftedLabels = 0;
  for (let t = 1; t <= horizon; t++) {
    const epoch = Math.floor((t - 1) / CFG.epochTicks);
    for (let pi = 0; pi < flies; pi++) {
      const p = plots[pi], death = t === p.nextBirth;
      if (death) { deaths++; p.birth = t; p.nextBirth += life; }
      if ((arm === 'NOINHERIT' && death) || (arm === 'WIPE' && t > 1 && (t - 1) % wipe === 0)) {
        nonemptyErases += Number(p.bk.notes.size !== 0);
        erasedFits += p.bk.fitted; erasedPoints += p.bk.notes.size - p.bk.fitted;
        p.bk = book();
      }
      const w = ticket(), wind = w % frequencies, choose = ticket() / 2 ** 32;
      const x = draw(ticket, field), guess = draw(ticket, field), seal = draw(ticket, field), px = draw(ticket, field);
      const blindGrant = draw(feed, field) === 0;
      const candidates = p.bk.bands.get(wind), source = candidates?.[Math.floor(choose * candidates.length)];
      let delta = 0, correct, refuted = false;
      if (source) {
        keyed++; inheritedUses += Number(source.tick < p.birth);
        const [a, b] = p.forest.law(source.id, epoch);
        delta = mod((a - source.a) * x + b - source.b);
        correct = delta === 0;
        if (correct) keyedWins++;
        else if (seesOutcome) { refute(p, source, x); refutations++; refuted = true; }
      } else {
        correct = guess === seal;
        if (correct) blindWins++;
      }
      attempts++; cap += Number(correct);
      if (clock) {
        while (due(clock[pi], t) > p.fitCount) {
          const [id, level] = p.curriculum.next().value;
          install(p, id, level, p.forest.law(id, epoch), t);
        }
        continue;
      }
      const grant = arm === 'FEED' ? blindGrant : vm ? vm[pi][t] === 1 :
        arm === 'SRCONLY' ? !!source || blindGrant : arm === 'ALLGRANT' || correct;
      if (!grant) continue;
      p.grants++;
      // A source refuted on this tick (FEED, VMFEED external grants) gives no reading (review change 1).
      if (refuted) continue;
      const trip = source && probe(p, source, w);
      if (source && !trip) continue;
      const parent = trip?.parent;
      const target = parent ? trip.id : p.forest.root((w >>> 14) % p.forest.roots);
      const level = parent ? parent.level + 1 : 0;
      if (trip?.returned) {
        p.returns++;
        if (parent !== source) {
          p.crossReturns++;
          const [ra, rb] = p.forest.law(parent.id, epoch);
          delta = mod((ra - parent.a) * x + rb - parent.b);
        }
        p.shiftedReturns += Number(delta !== 0);
      }
      const [a, b] = p.forest.law(target, epoch);
      // The parent supplies the phase reference on a child reading. A surface reading is absolute.
      const py = (a * px + b + delta) % field;
      labels++; rootLabels += Number(!source); shiftedLabels += Number(delta !== 0);
      if (arm !== 'FROZEN') {
        p.firstInterior += Number(!!parent && !p.bk.cues.has(target));
        const cue = remember(p, target, level);
        observe(p, target, level, px, py, t);
        if (parent && !p.bk.pending && value(p.bk, cue) > 0 && p.bk.notes.get(target)?.a === undefined)
          p.bk.pending = { parent, id: target };
      }
    }
    if (t % sample === 0) traj.push([t, cap, ...census(plots, epoch)]);
  }
  const sum = xs => xs.reduce((a, b) => a + b, 0);
  const fitsPerPlot = plots.map(p => p.fitCount), grantsPerPlot = plots.map(p => p.grants);
  const contradictions = sum(plots.map(p => p.contradictions)), ever = sum(plots.map(p => p.ever.size)), held = sum(plots.map(p => p.bk.fitted));
  const reachable = sum(plots.map(p => p.forest.roots + p.bk.childSum)), grants = sum(grantsPerPlot);
  const [, , k, bands] = traj.at(-1);
  const depthFits = Array.from({ length: Math.max(...plots.map(p => p.depthFits.length)) }, (_, d) => sum(plots.map(p => p.depthFits[d] || 0)));
  if (attempts !== horizon * flies || cap !== blindWins + keyedWins || k > held || held > ever ||
      sum(depthFits) !== sum(fitsPerPlot) || (!clock && held !== sum(fitsPerPlot) - erasedFits - refutations - contradictions) ||
      (clock && fitsPerPlot.some((n, i) => n !== clock[i])) || keyedWins > keyed || grants > attempts || labels > grants || (!seesOutcome && refutations !== 0))
    throw new Error('budget, scoring or notebook invariant');
  return { seed, arm, traj, attempts, cap, k, ever, held, reachable, bands, bandSlots: flies * frequencies,
    fitsPerPlot, grantsPerPlot, depthFits, keyed, keyedWins, blindWins, grants, labels, rootLabels, shiftedLabels,
    inheritedUses, deaths, nonemptyErases, erasedFits, erasedPoints, refutations, contradictions,
    ...Object.fromEntries(['returns','crossReturns','shiftedReturns','firstInterior','repairTrials','trialRefutations','trialConfirmations','sameSlope','changedSlope']
      .map(key => [key, sum(plots.map(p => p[key]))])) };
}

export function checkSeed(seed) {
  if (!Number.isSafeInteger(seed) || !((seed >= 1 && seed <= 5) || (seed >= 9401 && seed <= 9464)))
    throw new RangeError('invalid or reserved seed (R3 exploration only)');
}
