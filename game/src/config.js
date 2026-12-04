// config.js — tuning numbers and the seeded random generator.
//
// Letterbrew is fully deterministic for a given seed: the same seed always
// picks the same brews in the same order, so a screenshot URL can replay
// an exact round (?shot=play&seed=7). A normal game seeds from the clock.

export const POINTS = {
  roundBase: 100, // points for solving a round at all
  perSpareGuess: 20, // bonus for each guess left unused
  streakBonus: 15, // bonus per round of the current win streak
  hintCost: 25, // points a hint takes off the round score
  maxHintsPerRound: 2, // hints allowed in one round
};

export const ROUND_LENGTHS = [4, 4, 5, 5, 6, 6, 7, 7];

// mulberry32: a tiny deterministic PRNG. `seed` is any integer.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick `count` different items from `pool` with `rng`, in drawn order.
export function drawWithoutReplacement(pool, count, rng) {
  const copy = pool.slice();
  const out = [];
  while (out.length < count && copy.length > 0) {
    const i = Math.floor(rng() * copy.length);
    out.push(copy.splice(i, 1)[0]);
  }
  return out;
}

// Shuffle a copy of an array with `rng` (Fisher-Yates).
export function shuffle(array, rng) {
  const copy = array.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
