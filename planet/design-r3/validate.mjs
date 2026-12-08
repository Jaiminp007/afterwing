// Structure only. No arms, scores, capacity thresholds, or tests of the rate of drift.
// Review change 2: values are recorded from one instance in breadth-first order, then re-read from a fresh instance in
// REVERSED order, so a forest whose answers depend on call order (stateful generators) is rejected. A deep walk follows
// the first and last child of every root to a leaf or level 40, so very bushy families are probed below the sample.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { checked, createForest as home } from './world.mjs';

const ALL_EPOCHS = Array.from({ length: 80 }, (_, i) => i);
export function validate(createForest) {
  if (typeof createForest !== 'function') throw new TypeError('expected createForest export');
  let changed = false;
  const same = (a, b, what) => { if (a !== b) throw new Error(`nondeterministic ${what}: ${a} != ${b}`); };
  for (const seed of [1, 2]) for (let plot = 0; plot < 16; plot++) {
    const f = checked(createForest(seed, plot));
    const queue = [], seen = new Set(), rec = [];
    const push = (id, level) => {
      if (seen.has(id)) throw new Error(`repeated site ${id}, seed ${seed} plot ${plot}`);
      seen.add(id); queue.push([id, level]);
    };
    const roots = Array.from({ length: f.roots }, (_, i) => f.root(i));
    roots.forEach(id => push(id, 0));
    for (let i = 0; i < queue.length && i < 20000; i++) {
      const [id, level] = queue[i], fan = f.fanout(id, level), epochs = i < 64 ? ALL_EPOCHS : [0, 1, 37, 79];
      const laws = epochs.map(e => [...f.law(id, e)]), children = [];
      for (let j = 0; j < fan; j++) { const c = f.child(id, j); children.push(c); push(c, level + 1); }
      changed ||= laws.some(([a, b]) => a !== laws[0][0] || b !== laws[0][1]);
      rec.push({ id, level, fan, freq: f.frequency(id), epochs, laws, children });
    }
    // Fresh instance, reversed order: sites, epochs and children all read backwards.
    const g = checked(createForest(seed, plot));
    same(g.roots, f.roots, 'roots');
    for (let i = roots.length - 1; i >= 0; i--) same(g.root(i), roots[i], 'root');
    for (let i = rec.length - 1; i >= 0; i--) {
      const r = rec[i];
      for (let j = r.epochs.length - 1; j >= 0; j--) {
        const [a, b] = g.law(r.id, r.epochs[j]);
        same(a, r.laws[j][0], 'law'); same(b, r.laws[j][1], 'law');
      }
      for (let j = r.fan - 1; j >= 0; j--) same(g.child(r.id, j), r.children[j], 'child');
      same(g.fanout(r.id, r.level), r.fan, 'fanout'); same(g.frequency(r.id), r.freq, 'frequency');
    }
    // Deep walk on a third fresh instance; ids along a path must be new to the path and in range (checked()).
    const h = checked(createForest(seed, plot));
    for (const start of roots) for (const pick of ['first', 'last']) {
      const path = new Set();
      let id = start, level = 0;
      while (level < 40) {
        if (path.has(id)) throw new Error(`repeated site ${id} on a deep path, seed ${seed} plot ${plot}`);
        path.add(id); h.frequency(id); h.law(id, 79);
        const fan = h.fanout(id, level);
        if (!fan) break;
        id = h.child(id, pick === 'first' ? 0 : fan - 1); level++;
      }
    }
  }
  if (!changed) throw new Error('no law drift in the declared structural sample');
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const family = process.argv[2];
  if (!family) throw new Error('usage: node validate.mjs <family.mjs|home>');
  validate(family === 'home' ? home : (await import(pathToFileURL(resolve(family)))).createForest);
  console.log('valid:', family, '(development seeds 1 and 2; no simulation)');
}
