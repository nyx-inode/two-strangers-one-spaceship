// Seeded PRNG for the AIRLOCK generator. Same approach as js/ai/ships_ai.js
// (FNV-1a string hash feeding a small mulberry-style generator). Seeded only.

export function hashString(value) {
  const text = String(value);
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function makeRng(seed) {
  let state = hashString(seed) || 0x6d2b79f5;
  return () => {
    state = Math.imul(state ^ (state >>> 15), state | 1);
    state ^= state + Math.imul(state ^ (state >>> 7), state | 61);
    return ((state ^ (state >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one item with weight weightOf(item) (>= 0). Returns null when nothing has weight. */
export function pickWeighted(rng, items, weightOf) {
  let total = 0;
  const weights = items.map((item) => {
    const weight = Math.max(0, Number(weightOf(item)) || 0);
    total += weight;
    return weight;
  });
  if (total <= 0) return null;
  let roll = rng() * total;
  for (let index = 0; index < items.length; index += 1) {
    roll -= weights[index];
    if (roll < 0) return items[index];
  }
  return items[items.length - 1];
}

/** Weighted sample of n distinct items. Returns fewer when the pool runs dry. */
export function sampleWeighted(rng, items, count, weightOf) {
  const pool = items.slice();
  const out = [];
  while (out.length < count && pool.length > 0) {
    const picked = pickWeighted(rng, pool, weightOf);
    if (picked === null) break;
    out.push(picked);
    pool.splice(pool.indexOf(picked), 1);
  }
  return out;
}

export function shuffle(rng, items) {
  const out = items.slice();
  for (let index = out.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rng() * (index + 1));
    [out[index], out[swap]] = [out[swap], out[index]];
  }
  return out;
}
