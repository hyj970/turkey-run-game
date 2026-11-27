// A tiny seeded generator (mulberry32) so a fixed ?seed= always deals the same farm:
// the same obstacles, the same corn, the same screenshots, run after run.
export function createRandom(seed) {
  let state = seed >>> 0;
  return {
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    },
    range(min, max) {
      return min + this.next() * (max - min);
    },
    pickWeighted(entries) {
      let total = 0;
      for (const entry of entries) total += entry.weight;
      let roll = this.next() * total;
      for (const entry of entries) {
        roll -= entry.weight;
        if (roll <= 0) return entry;
      }
      return entries[entries.length - 1];
    },
  };
}
