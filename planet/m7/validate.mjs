// Structural validation of a blind family before any scored run (registered step; dev seeds 1-2 only, no arms run).
// Checks: export shape, determinism, range limits, unique site ids (tree) over a breadth-first sample of 20000 sites per
// plot. (Amendment 1: the former 'at least two distinct frequencies' rule was removed; the brief never stated it and
// explicitly allowed few frequencies.) usage: node planet/m7/validate.mjs <family.mjs>
const famPath = process.argv[2];
const { createForest } = await import(new URL(famPath, `file:///${process.cwd().replace(/\\/g, '/')}/`).href);
const fail = msg => { console.error('INVALID: ' + msg); process.exit(1); };
if (typeof createForest !== 'function') fail('no createForest export');
const int = (v, lo, hi) => Number.isSafeInteger(v) && v >= lo && v <= hi;
for (const seed of [1, 2]) for (let plot = 0; plot < 16; plot++) {
  const f = createForest(seed, plot), g = createForest(seed, plot);
  if (!int(f.roots, 1, 64) || f.roots !== g.roots) fail(`roots seed ${seed} plot ${plot}`);
  const seen = new Set(), freqs = new Set(), queue = [];
  for (let i = 0; i < f.roots; i++) queue.push([f.root(i), 0]);
  let n = 0;
  while (queue.length && n < 20000) {
    const [id, level] = queue.shift(); n++;
    if (!int(id, 0, Number.MAX_SAFE_INTEGER) || seen.has(id)) fail(`site id ${id} invalid or repeated (seed ${seed} plot ${plot})`);
    seen.add(id);
    const fr = f.frequency(id), [a, b] = f.law(id), fan = f.fanout(id, level);
    if (!int(fr, 0, 4095) || !int(a, 0, 16) || !int(b, 0, 16) || !int(fan, 0, 16)) fail(`range at site ${id}`);
    if (fr !== g.frequency(id) || g.law(id)[0] !== a || g.law(id)[1] !== b || g.fanout(id, level) !== fan) fail(`nondeterministic at ${id}`);
    freqs.add(fr);
    for (let j = 0; j < fan; j++) queue.push([f.child(id, j), level + 1]);
  }
}
console.log('valid:', famPath);
