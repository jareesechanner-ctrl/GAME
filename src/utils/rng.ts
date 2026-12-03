export interface SeededRng {
  next: () => number;
  int: (minInclusive: number, maxInclusive: number) => number;
  pickWeighted: <T>(items: Array<{ item: T; weight: number }>) => T;
}

/**
 * Deterministic Mulberry32 PRNG.
 * Same integer seed always produces the exact same sequence.
 */
export function createSeededRng(seed: number): SeededRng {
  let state = seed >>> 0;

  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const int = (minInclusive: number, maxInclusive: number) => {
    const span = maxInclusive - minInclusive + 1;
    return minInclusive + Math.floor(next() * span);
  };

  const pickWeighted = <T>(items: Array<{ item: T; weight: number }>): T => {
    const total = items.reduce((acc, cur) => acc + Math.max(0, cur.weight), 0);
    if (total <= 0) return items[0].item;
    let r = next() * total;
    for (const entry of items) {
      r -= Math.max(0, entry.weight);
      if (r <= 0) return entry.item;
    }
    return items[items.length - 1].item;
  };

  return { next, int, pickWeighted };
}
