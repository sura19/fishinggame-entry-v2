// rng.js — seeded randomness so ?seed= replays the same estuary, cast for cast.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  const next = () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
  return {
    next,
    range: (a, b) => a + next() * (b - a),
    int: (a, b) => a + Math.floor(next() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
  };
}
export function seedFromUrl() {
  const q = new URLSearchParams(location.search);
  const n = parseInt(q.get('seed') || '20261214', 10);
  return Number.isFinite(n) ? n : 20261214;
}
