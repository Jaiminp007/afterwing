/*
 * A patch has one, three, or five active odor pairs. Each pair favors either
 * agreement or disagreement; a food is nutritious if most pairs favor it.
 * Seasonal patches alternate between two mixtures. Elsewhere one pair at a
 * time gives way to the next, except when a disturbance replaces the mixture.
 * The seed sets the pairs, the pace of turnover, and the kind of patch.
 *
 * The pairs form a tree on the odor bits. For any pattern of pair products,
 * choosing the root bit fixes all other bits, so every pattern is equally
 * common. An odd majority therefore feeds exactly half of all possible codes.
 */
export function createRule(seed, B) {
  let state = seed >>> 0;
  function pick(n) {
    state = (state + 0x6d2b79f5) >>> 0;
    let z = Math.imul(state ^ (state >>> 15), state | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return Math.floor(((z ^ (z >>> 14)) >>> 0) * n / 0x100000000);
  }

  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = pick(i + 1);
      [items[i], items[j]] = [items[j], items[i]];
    }
  }

  const bits = Array.from({ length: B }, (_, i) => i);
  shuffle(bits);
  const pairs = [];
  for (let i = 1; i < B; i++) {
    pairs.push([bits[i], bits[pick(i)], pick(2) ? 1 : -1]);
  }
  shuffle(pairs);

  const width = 1 + 2 * pick(3);
  const seasonal = pick(2) === 0;
  const secondSeason = 1 + pick(width);
  const stormInterval = 3 + pick(5); // Expected number of turnovers per storm.
  const baseDwell = 150 + pick(751);
  const dwell = () => baseDwell + pick(baseDwell);
  let start = 0;
  let nextChange = dwell();

  return {
    step(tick) {
      if (tick < nextChange) return false;
      if (seasonal) {
        start = start === 0 ? secondSeason : 0;
      } else {
        // A storm jumps to a disjoint window, including across the wrap.
        const stride = pick(stormInterval) === 0
          ? width + pick(pairs.length - 2 * width + 1)
          : 1;
        start = (start + stride) % pairs.length;
      }
      nextChange = tick + dwell();
      return true;
    },
    value(bits) {
      let sum = 0;
      for (let i = 0; i < width; i++) {
        const [a, b, sign] = pairs[(start + i) % pairs.length];
        sum += sign * bits[a] * bits[b];
      }
      return sum;
    },
  };
}
