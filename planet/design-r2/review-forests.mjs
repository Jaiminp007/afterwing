// Review describes the periods, not a separate seed mixer. Keep R's mixer, topology and redraw.
import { createForest } from '../design-r/world.mjs';

function hash(x) {
  x = Math.imul(x ^ x >>> 16, 0x21f0aaad);
  x = Math.imul(x ^ x >>> 15, 0x735a2d97);
  return (x ^ x >>> 15) >>> 0;
}
function withPeriod(seed, plot, periodFor) {
  const forest = createForest(seed, plot);
  const key = hash(seed ^ Math.imul(plot + 1, 0xae37c965));
  return { ...forest, law(id, epoch) {
    const h = hash(key ^ hash(id + 0x64a3)), period = periodFor(id, h);
    const generation = Math.floor((epoch + (h >>> 12) % period) / period);
    const v = hash(h ^ Math.imul(generation + 1, 0x93abf75d));
    return [v % 17, (v >>> 16) % 17];
  } };
}
export const pilotHome = (seed, plot) => withPeriod(seed, plot, (id, h) => id < 8 ? 4 + h % 9 : 100 + h % 700);
export const uniformDrift = (seed, plot) => withPeriod(seed, plot, (_, h) => 20 + h % 41);
