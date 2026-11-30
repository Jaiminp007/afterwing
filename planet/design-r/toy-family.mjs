// Registrant's estuary, not a blind draw. Three channels per fork; tides
// change a site's offset without changing its slope. Siblings share a slope.
const h = x => { x = Math.imul(x ^ x >>> 16, 0x45d9f3b); return (Math.imul(x ^ x >>> 16, 0x45d9f3b) >>> 0); };
export function createForest(seed, plot) {
  const key = h(seed + 31 * plot), roots = 12;
  return { roots, root: i => i, fanout: (id, level) => level < 14 ? 3 : 0,
    child: (id, j) => roots + 3 * id + j, frequency: id => h(id ^ key) >>> 20,
    law(id, epoch) {
      const z = h(id + key), period = id < roots ? 5 + z % 14 : 85 + z % 390;
      const cycle = Math.floor((epoch + (z >>> 12) % period) / period);
      return [h(key + Math.floor(id / 3)) % 17, (z % 17 + cycle * (1 + z % 16)) % 17];
    } };
}
