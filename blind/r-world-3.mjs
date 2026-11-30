// Stratified Reef & Kelp-Vein Forests (draw K = 3):
// Each plot grows 12-28 rooted trees across four morphological guilds: deep kelp pillars
// (long main stalks with side fronds reaching depths 40+), broad shallow coral fans,
// supercritical mycelial veins, and short barnacle stubs (including surface leaves),
// addressed cleanly to depth 50 inside safe integers. Frequencies cluster around 4-7
// plot-specific resonant bands and evolve along branches via local pitch drift, harmonic
// overtone jumps, band switches, and occasional scatter. Affine laws (mod 17) mix clade
// inheritance with local retuning, drifting across epochs 0..79 through three layers:
// depth-attenuated periodic surface tides (levels 0..5), episodic clade-wide storm/tectonic
// shifts at root, mid, and deep anchors, and site-local crystalline, punctuated, bistable,
// or labile schedules affecting slope, offset, or both.

const MAX_LEVEL = 50;
const ROOT_CAP = 32;

const RADIX = Object.freeze(
  Array.from({ length: MAX_LEVEL }, (_, d) => {
    if (d === 0) return 10;
    if (d === 1) return 6;
    if (d === 2) return 5;
    if (d <= 4) return 4;
    if (d <= 7) return 3;
    if (d <= 21) return 2;
    return (d & 1) === 0 ? 2 : 1;
  }),
);

const LEVEL_OFF = (() => {
  const off = new Array(MAX_LEVEL + 2);
  off[0] = 0;
  let count = ROOT_CAP;
  for (let d = 0; d < MAX_LEVEL; d++) {
    off[d + 1] = off[d] + count;
    count *= RADIX[d];
  }
  off[MAX_LEVEL + 1] = off[MAX_LEVEL] + count;
  return Object.freeze(off);
})();

const TAG_PLOT = 0x101;
const TAG_BAND = 0x102;
const TAG_GUILD = 0x103;
const TAG_GUILD_SHUFFLE = 0x104;
const TAG_FANOUT = 0x201;
const TAG_FREQ_ROOT = 0x301;
const TAG_FREQ_STEP = 0x302;
const TAG_LAW_ROOT = 0x401;
const TAG_LAW_STEP = 0x402;
const TAG_TIDE_SITE = 0x501;
const TAG_CLADE = 0x502;
const TAG_CLADE_EVT = 0x503;
const TAG_LOCAL_CLASS = 0x504;
const TAG_LOCAL_EVT = 0x505;

const TIDE_WAVE = Object.freeze([0, 1, 2, 1]);
const HARMONIC_MULT = Object.freeze([2, 3, 5, 7]);

function mix32(h) {
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

function hash6(a, b, c, d, e, f) {
  let h = (a ^ 0x9e3779b9) >>> 0;
  h = mix32(h ^ Math.imul(b >>> 0, 0x27d4eb2d));
  h = mix32(h ^ Math.imul(c >>> 0, 0x165667b1));
  h = mix32(h ^ Math.imul(d >>> 0, 0x85ebca77));
  h = mix32(h ^ Math.imul(e >>> 0, 0xc2b2ae3d));
  h = mix32(h ^ Math.imul(f >>> 0, 0x27d4eb2f));
  return h;
}

function hashId(seed, plot, tag, id, extra = 0) {
  const lo = id >>> 0;
  const hi = Math.floor(id / 0x100000000) >>> 0;
  return hash6(seed, plot, tag, lo, hi, extra);
}

function decodeLevel(id) {
  let lo = 0;
  let hi = MAX_LEVEL;
  while (lo < hi) {
    const mid = (lo + hi + 1) >>> 1;
    if (LEVEL_OFF[mid] <= id) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

function decodeLineage(id) {
  const level = decodeLevel(id);
  const path = new Array(level + 1);
  const cidx = new Array(level + 1);
  let cur = id;
  for (let d = level; d > 0; d--) {
    path[d] = cur;
    const local = cur - LEVEL_OFF[d];
    const base = RADIX[d - 1];
    const pLocal = Math.floor(local / base);
    cidx[d] = local - pLocal * base;
    cur = LEVEL_OFF[d - 1] + pLocal;
  }
  path[0] = cur;
  cidx[0] = cur;
  return { level, path, cidx };
}

function signedStep(h, minMag, maxMag) {
  const mag = minMag + ((h >>> 8) % (maxMag - minMag + 1));
  return (h & 0x80) !== 0 ? mag : -mag;
}

function applyEventDelta(he, acc) {
  const kind = (he >>> 8) & 3;
  if (kind === 0) {
    acc[1] += 1 + ((he >>> 12) % 16);
  } else if (kind === 1) {
    acc[0] += 1 + ((he >>> 12) % 16);
  } else {
    acc[0] += 1 + ((he >>> 12) % 16);
    acc[1] += 1 + ((he >>> 20) % 16);
  }
}

export function createForest(seed, plot) {
  const s0 = (seed | 0) >>> 0;
  const p0 = (plot | 0) >>> 0;

  const hp = hash6(s0, p0, TAG_PLOT, 1, 2, 3);
  const roots = 12 + (hp % 17);

  const numBands = 4 + ((hp >>> 8) % 4);
  const bands = Object.freeze(
    Array.from({ length: numBands }, (_, k) => {
      const hb = hash6(s0, p0, TAG_BAND, k, 0, 0);
      const slot = Math.floor((k * 4096) / numBands);
      const jitter = hb % Math.max(1, Math.floor(4096 / numBands));
      return (slot + jitter) & 4095;
    }),
  );

  const tidePeriod = 24 + ((hp >>> 12) % 21);
  const tidePhase = (hp >>> 16) % tidePeriod;
  const tideOffsetStep = 1 + ((hp >>> 20) % 16);
  const tideSlopeStep = 1 + ((hp >>> 24) % 16);

  const guildsMut = [0, 0, 2, 2, 1, 1, 3];
  for (let i = guildsMut.length; i < roots; i++) {
    const r = hash6(s0, p0, TAG_GUILD, i, 0, 0) % 100;
    guildsMut.push(r < 25 ? 0 : r < 55 ? 1 : r < 85 ? 2 : 3);
  }
  for (let i = roots - 1; i > 0; i--) {
    const j = hash6(s0, p0, TAG_GUILD_SHUFFLE, i, 0, 0) % (i + 1);
    const tmp = guildsMut[i];
    guildsMut[i] = guildsMut[j];
    guildsMut[j] = tmp;
  }
  const rootGuilds = Object.freeze(guildsMut);

  function root(i) {
    return i;
  }

  function fanout(id, level) {
    const d = decodeLevel(id);
    if (d >= MAX_LEVEL || level >= MAX_LEVEL) return 0;

    let cur = id;
    let onAxis = true;
    for (let k = d; k > 0; k--) {
      const local = cur - LEVEL_OFF[k];
      const base = RADIX[k - 1];
      const pLocal = Math.floor(local / base);
      if (local - pLocal * base !== 0) onAxis = false;
      cur = LEVEL_OFF[k - 1] + pLocal;
    }

    const guild = rootGuilds[cur] ?? 2;
    const cap = RADIX[d];
    const h = hashId(s0, p0, TAG_FANOUT, id, d);
    const u = h % 100;

    if (guild === 0) {
      if (d === 0) return Math.min(cap, 2 + (h % 4));
      if (onAxis) {
        if (u < 2) return 0;
        if (cap === 1) return 1;
        if (d <= 7) return Math.min(cap, u < 30 ? 1 : u < 75 ? 2 : 3);
        return u < 40 ? 1 : 2;
      }
      if (u < 22) return 0;
      if (cap === 1) return u < 68 ? 1 : 0;
      if (d <= 6) return Math.min(cap, u < 56 ? 1 : u < 86 ? 2 : 3);
      return u < 65 ? 1 : 2;
    }

    if (guild === 1) {
      if (d === 0) return Math.min(cap, 4 + (h % 7));
      if (d <= 3) return Math.min(cap, 2 + (h % Math.max(1, cap - 1)));
      if (d <= 7) {
        const leafP = 18 + (d - 4) * 9;
        if (u < leafP) return 0;
        return Math.min(cap, 1 + ((h >>> 8) % 3));
      }
      if (u < 62) return 0;
      return Math.min(cap, u < 86 ? 1 : 2);
    }

    if (guild === 2) {
      if (d === 0) return Math.min(cap, 2 + (h % 3));
      if (d <= 7) {
        if (u < 12) return 0;
        if (u < 37) return 1;
        if (u < 77) return Math.min(cap, 2);
        return Math.min(cap, 3);
      }
      if (cap === 1) return u < 8 ? 0 : 1;
      if (u < 10) return 0;
      if (u < 40) return 1;
      return 2;
    }

    if (d === 0) return u < 25 ? 0 : 1 + ((h >>> 8) % 3);
    if (d <= 2) return u < 55 ? 0 : Math.min(cap, 1 + ((h >>> 8) % 2));
    return u < 85 ? 0 : 1;
  }

  function child(id, j) {
    const d = decodeLevel(id);
    const local = id - LEVEL_OFF[d];
    return LEVEL_OFF[d + 1] + local * RADIX[d] + j;
  }

  function frequency(id) {
    const { level, path, cidx } = decodeLineage(id);
    const rootId = path[0];
    const guild = rootGuilds[rootId] ?? 2;

    const h0 = hashId(s0, p0, TAG_FREQ_ROOT, rootId);
    let freq =
      (h0 & 3) < 3
        ? (bands[(h0 >>> 2) % numBands] + (((h0 >>> 8) % 65) - 32)) & 4095
        : (h0 >>> 16) & 4095;

    for (let k = 1; k <= level; k++) {
      const hk = hashId(s0, p0, TAG_FREQ_STEP, path[k], cidx[k]);
      const mode = hk & 15;
      if (mode < 10) {
        const delta =
          guild === 1
            ? signedStep(hk, 1, 18)
            : guild === 0
              ? signedStep(hk, 4, 42)
              : signedStep(hk, 10, 96);
        freq = (freq + delta) & 4095;
      } else if (mode < 13) {
        const mult = HARMONIC_MULT[(hk >>> 4) & 3];
        const off = ((hk >>> 8) & 127) - 64;
        freq = (freq * mult + off) & 4095;
      } else if (mode < 15) {
        const band = bands[(hk >>> 8) % numBands];
        const off = ((hk >>> 16) % 49) - 24;
        freq = (band + off) & 4095;
      } else {
        freq = (hk >>> 12) & 4095;
      }
    }
    return freq;
  }

  function addCladeDrift(anchorId, tier, epoch, acc) {
    const hc = hashId(s0, p0, TAG_CLADE, anchorId, tier);
    const r = hc % 100;
    const count =
      tier === 0
        ? r < 40 ? 0 : r < 80 ? 1 : 2
        : tier === 1
          ? r < 50 ? 0 : r < 85 ? 1 : 2
          : r < 65 ? 0 : r < 93 ? 1 : 2;
    for (let e = 0; e < count; e++) {
      const he = hashId(s0, p0, TAG_CLADE_EVT, anchorId, (tier << 4) | e);
      const t = 1 + (he % 79);
      if (epoch >= t) applyEventDelta(he, acc);
    }
  }

  function law(id, epoch) {
    const { level, path, cidx } = decodeLineage(id);

    const h0 = hashId(s0, p0, TAG_LAW_ROOT, path[0]);
    let a = h0 % 17;
    let b = (h0 >>> 8) % 17;

    for (let k = 1; k <= level; k++) {
      const hk = hashId(s0, p0, TAG_LAW_STEP, path[k], cidx[k]);
      const mode = hk & 15;
      if (mode < 6) {
        if ((hk & 0x30) === 0x30) {
          a = (a + ((hk & 0x40) !== 0 ? 1 : 16)) % 17;
        }
        b = (b + 1 + ((hk >>> 8) % 16)) % 17;
      } else if (mode < 10) {
        const mult = 1 + ((hk >>> 4) % 16);
        a = a === 0 ? mult : (a * mult) % 17;
        b = (b + ((hk >>> 12) % 17)) % 17;
      } else {
        a = (hk >>> 8) % 17;
        b = (hk >>> 16) % 17;
      }
    }

    const delta = [0, 0];

    if (level <= 5) {
      const hs = hashId(s0, p0, TAG_TIDE_SITE, id);
      if (hs % 100 < 45) {
        const lag = level * 2;
        const pos = (((epoch + tidePhase - lag) % tidePeriod) + tidePeriod) % tidePeriod;
        const q = Math.floor((pos * 4) / tidePeriod);
        if (level <= 2) {
          delta[1] += TIDE_WAVE[q] * tideOffsetStep;
          if (level <= 1 && q === 2) delta[0] += tideSlopeStep;
        } else if (q === 2) {
          delta[1] += tideOffsetStep;
        }
      }
    }

    addCladeDrift(path[0], 0, epoch, delta);
    if (level >= 2) addCladeDrift(path[2], 1, epoch, delta);
    if (level >= 6) addCladeDrift(path[6], 2, epoch, delta);

    const hl = hashId(s0, p0, TAG_LOCAL_CLASS, id);
    const cls = hl % 100;
    if (cls >= 50 && cls < 80) {
      const n = 1 + ((hl >>> 8) & 1);
      for (let e = 0; e < n; e++) {
        const he = hashId(s0, p0, TAG_LOCAL_EVT, id, e);
        if (epoch >= 1 + (he % 79)) applyEventDelta(he, delta);
      }
    } else if (cls >= 80 && cls < 95) {
      const dwell = 8 + ((hl >>> 8) % 15);
      const phase = (hl >>> 16) % dwell;
      if ((Math.floor((epoch + phase) / dwell) & 1) === 1) {
        const altKind = (hl >>> 22) & 3;
        if (altKind === 0) {
          delta[1] += 1 + ((hl >>> 24) % 16);
        } else if (altKind === 1) {
          delta[0] += 1 + ((hl >>> 24) % 16);
        } else {
          delta[0] += 1 + ((hl >>> 24) % 16);
          delta[1] += 1 + (((hl >>> 28) ^ (hl >>> 12)) % 16);
        }
      }
    } else if (cls >= 95) {
      const n = 4 + ((hl >>> 8) % 5);
      for (let e = 0; e < n; e++) {
        const he = hashId(s0, p0, TAG_LOCAL_EVT, id, e);
        if (epoch >= 1 + (he % 79)) applyEventDelta(he, delta);
      }
    }

    return [(a + delta[0]) % 17, (b + delta[1]) % 17];
  }

  return { roots, root, fanout, child, frequency, law };
}
