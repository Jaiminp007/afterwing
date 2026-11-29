// Seeds choose one of three food ecologies: abrupt shifts between patches,
// recurring seasons with gradual transitions, or slow succession with some
// persistent cues. Each weight profile has a few strong odor cues; cue strength
// and the time spent in each phase vary. A cue is either a bit or a product of
// three distinct bits. Flipping every bit negates the score, and one odd integer
// weight keeps it from tying at zero. Scaling sets the RMS over all odor codes.
export function createRule(seed, D) {
  let rng = seed >>> 0;
  function random() {
    rng = (rng + 0x6d2b79f5) >>> 0;
    let n = Math.imul(rng ^ (rng >>> 15), rng | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  }
  function integer(min, max) {
    return min + Math.floor(random() * (max - min + 1));
  }
  function signed(magnitude) {
    return random() < 0.5 ? -magnitude : magnitude;
  }

  const mode = ["patches", "seasons", "succession"][integer(0, 2)];
  const order = Uint8Array.from({ length: D }, (_, i) => i);
  for (let i = D - 1; i > 0; i--) {
    const j = integer(0, i);
    [order[i], order[j]] = [order[j], order[i]];
  }
  const plainCount = D - integer(0, Math.floor(D / 2) - 1);
  const pairs = Array.from({ length: D - plainCount }, () => {
    const a = integer(0, plainCount - 1);
    const b = (a + integer(1, plainCount - 1)) % plainCount;
    return [order[a], order[b]];
  });

  const rms = 1.75 + 0.6 * random();
  const density = 0.35 + 0.5 * random();
  const phaseLength = mode === "patches" ? integer(300, 900)
    : mode === "seasons" ? integer(650, 1300)
    : integer(1000, 1900);
  const cadence = integer(6, 18);
  const anchor = signed(2 * integer(0, 6) + 1);
  const baseline = new Int16Array(D);
  if (mode === "succession") {
    const cues = integer(2, 4);
    for (let i = 1; i <= cues; i++) baseline[i] = signed(integer(22, 44));
  }

  function drawProfile() {
    const profile = baseline.slice();
    const focus = integer(1, D - 1);
    for (let i = 1; i < D; i++) {
      if (i === focus || random() < density) {
        profile[i] += signed(integer(10, 32) * (i === focus ? 2 : 1));
      }
    }
    return profile;
  }

  const seasons = mode === "seasons" ? Array.from({ length: 3 }, drawProfile) : null;
  let season = 0;
  let to = seasons ? seasons[0] : drawProfile();
  let from;
  let end;
  let rampStart;

  function beginPhase(tick) {
    from = to;
    if (seasons) season = (season + 1) % seasons.length;
    to = seasons ? seasons[season] : drawProfile();
    const duration = Math.round(phaseLength * (0.65 + 0.7 * random()));
    const hold = mode === "patches" ? 1
      : mode === "seasons" ? 0.25 + 0.4 * random()
      : 0.25 * random();
    end = tick + duration;
    rampStart = tick + Math.round(duration * hold);
  }

  const weights = new Int16Array(D);
  weights[0] = anchor;
  let scale;

  function applyProfile(progress) {
    let changed = false;
    let squaredNorm = anchor * anchor;
    for (let i = 1; i < D; i++) {
      const weight = 2 * Math.round(from[i] + progress * (to[i] - from[i]));
      if (weights[i] !== weight) changed = true;
      weights[i] = weight;
      squaredNorm += weight * weight;
    }
    scale = rms / Math.sqrt(squaredNorm);
    return changed;
  }

  beginPhase(0);
  applyProfile(0);
  return {
    step(tick) {
      if (tick === end) {
        const changed = applyProfile(1);
        beginPhase(tick);
        return changed;
      }
      if (tick <= rampStart || (tick - rampStart) % cadence !== 0) return false;
      return applyProfile((tick - rampStart) / (end - rampStart));
    },
    value(bits) {
      let sum = 0;
      for (let i = 0; i < plainCount; i++) sum += weights[i] * bits[order[i]];
      for (let i = 0; i < pairs.length; i++) {
        const [a, b] = pairs[i];
        const j = plainCount + i;
        sum += weights[j] * bits[order[j]] * bits[a] * bits[b];
      }
      return sum * scale;
    },
  };
}
