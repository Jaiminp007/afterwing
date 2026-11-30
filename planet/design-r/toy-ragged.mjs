// Registrant's scree, not a blind draw. Variable branching, local rockfalls
// at every depth, uneven frequency density, and occasional dead ends.
const h = x => { x = Math.imul(x ^ x >>> 15, 0x2c1b3c6d); return (Math.imul(x ^ x >>> 12, 0x297a2d39) ^ x >>> 15) >>> 0; };
export function createForest(seed, plot) {
  const key = h(seed + 53 * plot), roots = 9;
  return { roots, root: i => i, fanout(id, level) {
    const z = h(id + key);
    return level >= 15 || (level > 1 && z % 13 === 0) ? 0 : 2 + z % 4;
  }, child: (id, j) => roots + 5 * id + j,
  frequency(id) { const z = h(id ^ key); return z % 5 === 0 ? z % 1024 : (z >>> 14) % 4096; },
  law(id, epoch) {
    const z = h(key ^ id ^ 0x4a372a61), period = z % 4 === 0 ? 4 + z % 11 : 110 + z % 350;
    const cycle = Math.floor((epoch + (z >>> 16) % period) / period), v = h(z ^ Math.imul(cycle, 0x1d8e4e27));
    return [v % 17, (v >>> 16) % 17];
  } };
}
