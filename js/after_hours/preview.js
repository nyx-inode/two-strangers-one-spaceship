// AIRLOCK 2.0 development preview helper. Pure batch generation; no route or UI control.
import { generate, canonicalCategory } from './generator.js';

export function previewCategory(seed, category, count = 1, { pressure = 0, history = [], startRound = 1, salt = '' } = {}) {
  const safeCount = Math.max(0, Math.trunc(Number(count)) || 0);
  const out = [];
  const fingerprints = Array.isArray(history) ? history.slice() : [];
  for (let index = 0; index < safeCount; index += 1) {
    const item = generate(seed, startRound + index, category, pressure, fingerprints, null, salt);
    out.push(item);
    if (!item.exhausted) fingerprints.push(item.fingerprint);
  }
  return out;
}

export function previewBatch(seed, categories, count = 1, options = {}) {
  const ids = (Array.isArray(categories) ? categories : [categories]).map(canonicalCategory).filter(Boolean);
  return Object.fromEntries(ids.map((category) => [category, previewCategory(seed, category, count, options)]));
}
