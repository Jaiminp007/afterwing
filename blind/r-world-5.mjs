// Bellstone shafts fork at bedding seams and grow blind pockets between seams.
// Neighboring mouths share a pitch and a pressure pulse; some ring one overtone higher.
function mix(x) {
  x = Math.imul(x ^ (x >>> 16), 0x21f0aaad);
  x = Math.imul(x ^ (x >>> 15), 0x735a2d97);
  return (x ^ (x >>> 15)) >>> 0;
}

export function createForest(seed, plot) {
  const key = mix(seed ^ Math.imul(plot + 1, 0x9e3779b9));
  const seam = key % 3;
  function draw(id, salt) {
    return mix((id >>> 0) ^ mix(Math.floor(id / 0x100000000) ^ key ^ salt));
  }

  return {
    roots: 16,
    root: i => 16 + i,
    child: (id, j) => 2 * id + j,
    fanout(id, level) {
      if (level >= 42) return 0;
      // An odd address is the second mouth. Off a seam, it is only a pocket.
      if (level > 0 && id % 2 === 1 && (level - 1) % 3 !== seam) return 0;
      if (level % 3 === seam) return 2;
      return (draw(id, 1) & 3) === 0 ? 2 : 1;
    },
    frequency(id) {
      const pitch = draw(Math.floor(id / 2), 2) & 4095;
      return (pitch + ((draw(id, 3) & 3) === 0 ? 512 : 0)) & 4095;
    },
    law(id, epoch) {
      const stone = draw(id, 4);
      const beat = draw(Math.floor(id / 2), 5);
      const period = 7 + (beat & 7);
      const duration = 2 + ((beat >>> 3) & 3);
      const compressed = (epoch + (beat >>> 8)) % period < duration;
      const shift = compressed ? 1 + (stone >>> 28) : 0;
      return [(stone & 255) % 17, (((stone >>> 8) & 255) + shift) % 17];
    },
  };
}
