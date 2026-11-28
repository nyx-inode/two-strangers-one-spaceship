// SD-14 Phase 1: deterministic, adventure-stable assignment of favours to physical treasures. Pure, no DOM, not yet wired in.
// Independent of discovery order and of the order of `treasureIds`. Versioned: Phase 3 must persist the result (or at least the
// versions) per room so that later bank or algorithm edits never change rewards a room already holds.
import { REWARDS, BANK_VERSION, rewardById } from './rewards.js';
import { PHYSICAL_TREASURES } from './treasures.js';
// Version 2 (13.2): nine physical treasures, five fixed mappings. Nothing is persisted yet (no room stores an assignment, the module is not
// wired into the game), so there is no stored version-1 data to migrate. Phase 3 must persist assignmentVersion with each room's result.
export const ASSIGNMENT_VERSION = 2;
/** Fixed mappings by stable physical-treasure id (js/content/treasures.js PHYSICAL_TREASURES[].id). */
export const FIXED_REWARD_MAPPINGS = Object.freeze({
  dramatic_lightbulb: '01', magical_mushroom: '11', confident_rock: '21', whispering_seed: '31', autograph_pebble: '02',
});
/** Rewards reserved for the five fixed mappings. Never drawn by the shuffle. */
export const FIXED_REWARD_IDS = Object.freeze(Object.values(FIXED_REWARD_MAPPINGS).sort());
const CATALOGUE_IDS = Object.freeze(PHYSICAL_TREASURES.map((t) => t.id).sort());
function hashString(value) {
  let hash = 2166136261;
  const text = String(value);
  for (let i = 0; i < text.length; i += 1) { hash ^= text.charCodeAt(i); hash = Math.imul(hash, 16777619); }
  return hash >>> 0;
}
// mulberry32, copied so this module does not couple to the AIRLOCK modules.
function makeRng(seed) {
  let a = hashString(seed) || 0x6d2b79f5;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffled(items, rng) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
/**
 * assignRewards({ adventureSeed, treasureIds, bankVersion }) -> { assignmentVersion, bankVersion, assignments: { [treasureId]: rewardId } }
 * A treasure's favour depends only on the seed and its own id, never on which other treasures are passed or found.
 * Only bank version 1 exists; an unknown version throws instead of guessing.
 */
export function assignRewards({ adventureSeed, treasureIds, bankVersion = BANK_VERSION } = {}) {
  if (typeof adventureSeed !== 'string' || adventureSeed === '') throw new TypeError('assignRewards: adventureSeed must be a non-empty string');
  if (!Array.isArray(treasureIds)) throw new TypeError('assignRewards: treasureIds must be an array');
  if (bankVersion !== BANK_VERSION) throw new RangeError(`assignRewards: unknown bank version ${bankVersion}`);
  const ids = [...new Set(treasureIds)].sort();
  const assignments = {};
  const pool = REWARDS.map((x) => x.id).filter((id) => !FIXED_REWARD_IDS.includes(id)).sort();
  const order = shuffled(pool, makeRng(`${adventureSeed}|rewards|a${ASSIGNMENT_VERSION}|b${bankVersion}`));
  // Rank among ALL non-fixed catalogue ids (plus any unknown ids, sorted after), so a subset gets the same rewards as the full set.
  const ranked = [...CATALOGUE_IDS.filter((id) => !Object.hasOwn(FIXED_REWARD_MAPPINGS, id)), ...ids.filter((id) => !CATALOGUE_IDS.includes(id))];
  for (const id of ids) {
    assignments[id] = Object.hasOwn(FIXED_REWARD_MAPPINGS, id) ? FIXED_REWARD_MAPPINGS[id] : order[ranked.indexOf(id) % order.length];
  }
  const sorted = Object.fromEntries(Object.keys(assignments).sort().map((k) => [k, assignments[k]]));
  return { assignmentVersion: ASSIGNMENT_VERSION, bankVersion, assignments: sorted };
}
const isStored = (v) => v && typeof v === 'object' && v.assignments && typeof v.assignments === 'object'
  && Number.isInteger(v.assignmentVersion) && Number.isInteger(v.bankVersion)
  && Object.values(v.assignments).every((id) => rewardById(id));
/**
 * Phase 3 contract (pure now). `room` is { id, rewardAssignment? } where rewardAssignment is the persisted object from an earlier
 * assignRewards call. A valid stored assignment is returned untouched, so bank edits never move existing rewards; otherwise a fresh
 * one is computed from room.id. Phase 3 stores the fresh result the first time it is computed.
 */
export function assignmentFor(room, treasureIds) {
  if (isStored(room?.rewardAssignment)) return room.rewardAssignment;
  return assignRewards({ adventureSeed: String(room?.id ?? ''), treasureIds });
}
