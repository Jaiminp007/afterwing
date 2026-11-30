// Structure only. No arms, scores, capacity thresholds, or tests of the rate of drift.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { checked, createForest as home } from './world.mjs';

export function validate(createForest) {
  if (typeof createForest !== 'function') throw new TypeError('expected createForest export');
  let changed = false;
  const same = (a, b) => { if (a !== b) throw new Error(`nondeterministic: ${a} != ${b}`); };
  for (const seed of [1, 2]) for (let plot = 0; plot < 16; plot++) {
    const f = checked(createForest(seed, plot)), g = checked(createForest(seed, plot));
    same(f.roots, g.roots);
    const queue = [], seen = new Set();
    function push(id, level) {
      if (seen.has(id)) throw new Error(`repeated site ${id}, seed ${seed} plot ${plot}`);
      seen.add(id); queue.push([id, level]);
    }
    for (let i = 0; i < f.roots; i++) {
      const id = f.root(i); same(id, g.root(i)); push(id, 0);
    }
    for (let i = 0; i < queue.length && i < 20000; i++) {
      const [id, level] = queue[i], fan = f.fanout(id, level);
      same(f.frequency(id), g.frequency(id)); same(fan, g.fanout(id, level));
      // Read epochs in opposite order on fresh instances. No iteration-order RNG state is allowed.
      const epochs = i < 64 ? ALL_EPOCHS : [0, 1, 37, 79];
      const forward = epochs.map(e => [...f.law(id, e)]);
      for (let j = epochs.length - 1; j >= 0; j--) {
        const [a, b] = g.law(id, epochs[j]);
        same(forward[j][0], a); same(forward[j][1], b);
        changed ||= a !== forward[0][0] || b !== forward[0][1];
      }
      for (let j = 0; j < fan; j++) {
        const child = f.child(id, j); same(child, g.child(id, j)); push(child, level + 1);
      }
    }
  }
  if (!changed) throw new Error('no law drift in the declared structural sample');
}
const ALL_EPOCHS = Array.from({ length: 80 }, (_, i) => i);
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const family = process.argv[2];
  if (!family) throw new Error('usage: node validate.mjs <family.mjs|home>');
  validate(family === 'home' ? home : (await import(pathToFileURL(resolve(family)))).createForest);
  console.log('valid:', family, '(development seeds 1 and 2; no simulation)');
}
