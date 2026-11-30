// Toy family for fixtures only (written by the registrant, NOT a blind draw). Ternary tree, depth 9, 16 roots.
const h = x => { x = Math.imul(x ^ x >>> 16, 0x45d9f3b); x = Math.imul(x ^ x >>> 16, 0x45d9f3b); return (x ^ x >>> 16) >>> 0; };
export function createForest(seed, plot) {
  const k = h(seed * 31 + plot + 7);
  return { roots: 16, root: i => i, fanout: (id, level) => level < 9 ? 3 : 0, child: (id, j) => 16 + 3 * id + j,
    frequency: id => h(k ^ id) % 4096, law: id => [h(k + 1 ^ id) % 17, h(k + 2 ^ id) % 17] };
}
