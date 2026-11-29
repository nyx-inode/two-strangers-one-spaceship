import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import fc from 'fast-check';
import { REWARDS, BANK_VERSION, CATEGORIES, rewardById, GOLDEN_TICKET_ART } from '../../js/content/rewards.js';
import { assignRewards, assignmentFor, ASSIGNMENT_VERSION, FIXED_REWARD_MAPPINGS, FIXED_REWARD_IDS } from '../../js/content/reward_assignment.js';
import { TREASURES, PHYSICAL_TREASURES, SORTED_TREASURE_IDS } from '../../js/content/treasures.js';

const CODES = PHYSICAL_TREASURES.map((t) => t.id);
const TICKET_SHA = '2a73acb26e3d3cc775750b8b707784e4edf7d384db32fe4bc666ae69bb3fc5fc';
const rid = (n) => String(n).padStart(2, '0');

test('bank: exactly 50 rewards, ids 01..50 unique, version 1', () => {
  assert.equal(BANK_VERSION, 1);
  assert.equal(REWARDS.length, 50);
  assert.deepEqual(REWARDS.map((r) => r.id), Array.from({ length: 50 }, (_, i) => rid(i + 1)));
  assert.equal(new Set(REWARDS.map((r) => r.title)).size, 50);
});
test('bank: required fields valid, ten per category', () => {
  const kinds = ['anytime', 'within_days_of_discovery', 'never_expires'];
  const fk = ['none', 'prompt', 'morning_after', 'within_hours', 'within_days', 'active_for_hours', 'active_for_days', 'open_after_days'];
  for (const r of REWARDS) {
    assert.ok(r.title && r.description);
    assert.ok(CATEGORIES.includes(r.category));
    assert.ok(kinds.includes(r.validity.kind));
    assert.ok(fk.includes(r.fulfilment.kind));
    if (r.validity.kind === 'within_days_of_discovery') assert.ok(r.validity.days > 0);
    if (['within_hours', 'within_days', 'active_for_hours', 'active_for_days', 'open_after_days'].includes(r.fulfilment.kind)) assert.ok(r.fulfilment.value > 0);
    assert.equal(Object.hasOwn(r, 'rewardArt'), r.id === '31');
  }
  for (const c of CATEGORIES) assert.equal(REWARDS.filter((r) => r.category === c).length, 10);
});
test('bank: canonical text, fixed five and spot checks (verbatim)', () => {
  const t = (id) => [rewardById(id).title, rewardById(id).description];
  assert.deepEqual(t('01'), ['The Confession Pass', "Entitles you to one free confession from your love interest. Something they've never quite found the moment to tell you. No excuses."]);
  assert.deepEqual(t('02'), ['Love Letter Delivery', 'A handwritten note, photographed and sent to you right away. No copying romantic quotes from Google.']);
  assert.deepEqual(t('11'), ['Netflix Royalty Pass', "Congratulations! You've unlocked one Netflix party pass and show pick. Full control over what to watch and snack syncing. Your copilot has temporarily lost their voting privileges."]);
  assert.deepEqual(t('21'), ['The Wardrobe Director', 'Choose what your copilot wears for your next video call, from clothes they already own, or request a spontaneous selfie.']);
  assert.deepEqual(t('31'), ['The Golden Ticket', 'You found the golden ticket! Entitles you to one reasonable wish or favor from your copilot, redeemable anytime.']);
  assert.equal(rewardById('31').note, 'No wishing for unlimited wishes.');
  assert.equal(rewardById('05').title, 'Good Morning VIP');
  assert.equal(rewardById('40').title, 'One Hour of Undivided Attention');
  assert.equal(rewardById('50').description, 'Your copilot writes a short message for the two of you to open together 30 days from now.');
  assert.ok(rewardById('09').description.includes('seven days'));
});
test('bank: validity and fulfilment rules for the ten special cases', () => {
  const v = (id) => rewardById(id).validity;
  const f = (id) => rewardById(id).fulfilment;
  assert.deepEqual(v('11'), { kind: 'within_days_of_discovery', days: 30 });
  assert.deepEqual(f('17'), { kind: 'within_days', value: 30 });
  assert.deepEqual(f('05'), { kind: 'morning_after' });
  assert.deepEqual(f('02'), { kind: 'prompt' });
  assert.deepEqual(f('26'), { kind: 'within_hours', value: 24 });
  assert.deepEqual(f('49'), { kind: 'within_hours', value: 48 });
  assert.deepEqual(f('09'), { kind: 'active_for_days', value: 7 });
  assert.deepEqual(f('28'), { kind: 'active_for_hours', value: 24 });
  assert.deepEqual(f('50'), { kind: 'open_after_days', value: 30 });
  assert.deepEqual(v('31'), { kind: 'never_expires' });
  const special = new Set(['11', '17', '05', '02', '26', '49', '09', '28', '50', '31']);
  for (const r of REWARDS) if (!special.has(r.id)) { assert.deepEqual(r.validity, { kind: 'anytime' }); assert.deepEqual(r.fulfilment, { kind: 'none' }); }
});
test('Golden Ticket art path is exact, exists, and matches the baseline hash', () => {
  assert.equal(rewardById('31').rewardArt, 'assets/Artwork relics/ElysiumTicket.png');
  assert.equal(GOLDEN_TICKET_ART, 'assets/Artwork relics/ElysiumTicket.png');
  const url = new URL(`../../${GOLDEN_TICKET_ART}`, import.meta.url);
  assert.ok(existsSync(url));
  assert.equal(createHash('sha256').update(readFileSync(url)).digest('hex'), TICKET_SHA);
  const base = JSON.parse(readFileSync(new URL('../../docs/ELYSIUM_ARTWORK_BASELINE.json', import.meta.url), 'utf8'));
  assert.equal(base.files[GOLDEN_TICKET_ART].sha256, TICKET_SHA);
});
test('catalogue: ONE nine-treasure catalogue in mission order; TREASURES and PHYSICAL_TREASURES derive from it (13.3 step 1)', () => {
  assert.equal(PHYSICAL_TREASURES.length, 9);
  assert.deepEqual(PHYSICAL_TREASURES.map((t) => t.id), [
    'dramatic_lightbulb', 'magical_mushroom', 'babel_pearl', 'autograph_pebble', 'starlight_compass',
    'confident_rock', 'frozen_memory_shard', 'heart_of_the_cosmos', 'whispering_seed',
  ]);
  assert.deepEqual(PHYSICAL_TREASURES.map((t) => t.mission), [1, 1, 2, 2, 3, 3, 4, 4, 5]);
  assert.deepEqual(PHYSICAL_TREASURES.map((t) => t.name), [
    'One Very Dramatic Lightbulb', 'Magical Mushroom', 'Babel Pearl', 'Pebble That Will Not Be Taking Autographs', 'Starlight Compass',
    'Rock With Confidence Issues', 'Frozen Memory Shard', 'Heart of the Cosmos', 'Whispering Seed',
  ]);
  assert.equal(new Set(CODES).size, 9);
  assert.equal(TREASURES.length, 9);
  assert.deepEqual(TREASURES.map((t) => t.code), CODES);
  assert.deepEqual([...SORTED_TREASURE_IDS], [...CODES].sort());
  assert.equal(PHYSICAL_TREASURES.filter((t) => t.source === 'catalogue').length, 5);
});
test('assignment: fixed mappings, 45-reward pool for the rest, no duplicates, versioned', () => {
  const out = assignRewards({ adventureSeed: 'room-1', treasureIds: CODES, bankVersion: BANK_VERSION });
  assert.equal(out.assignmentVersion, ASSIGNMENT_VERSION);
  assert.equal(ASSIGNMENT_VERSION, 2);
  assert.equal(out.bankVersion, BANK_VERSION);
  assert.deepEqual(Object.keys(out.assignments).sort(), [...CODES].sort());
  assert.deepEqual(FIXED_REWARD_MAPPINGS, { dramatic_lightbulb: '01', magical_mushroom: '11', confident_rock: '21', whispering_seed: '31', autograph_pebble: '02' });
  for (const [id, reward] of Object.entries(FIXED_REWARD_MAPPINGS)) assert.equal(out.assignments[id], reward);
  const ids = Object.values(out.assignments);
  assert.equal(new Set(ids).size, 9);
  ids.forEach((id) => assert.ok(rewardById(id)));
  for (const t of ['babel_pearl', 'starlight_compass', 'frozen_memory_shard', 'heart_of_the_cosmos']) assert.ok(!FIXED_REWARD_IDS.includes(out.assignments[t]));
  assert.equal(Object.hasOwn(out, 'unresolvedFixed'), false);
});
test('assignment: a subset or different order gives each treasure the same favour as the full set', () => {
  fc.assert(fc.property(fc.string({ minLength: 1, maxLength: 20 }), fc.shuffledSubarray(CODES, { minLength: 1 }), (seed, subset) => {
    const full = assignRewards({ adventureSeed: seed, treasureIds: CODES }).assignments;
    const part = assignRewards({ adventureSeed: seed, treasureIds: [...subset].reverse() }).assignments;
    for (const id of subset) assert.equal(part[id], full[id]);
  }), { numRuns: 100 });
});
test('assignment: deterministic, stable, independent of input order (property)', () => {
  fc.assert(fc.property(fc.string({ minLength: 1, maxLength: 20 }), fc.shuffledSubarray(CODES, { minLength: 1 }), (seed, subset) => {
    const a = assignRewards({ adventureSeed: seed, treasureIds: subset });
    const b = assignRewards({ adventureSeed: seed, treasureIds: [...subset].reverse() });
    assert.deepEqual(a, b);
    assert.deepEqual(a, assignRewards({ adventureSeed: seed, treasureIds: subset }));
    const ids = Object.values(a.assignments);
    assert.equal(new Set(ids).size, ids.length);
  }), { numRuns: 100 });
});
test('assignment: different seeds give different non-fixed assignments; unknown bank version throws', () => {
  const pick = (seed) => JSON.stringify(Object.entries(assignRewards({ adventureSeed: seed, treasureIds: CODES }).assignments).filter(([k]) => k !== 'whispering_seed'));
  const variants = new Set(['a', 'b', 'c', 'd', 'e', 'f'].map(pick));
  assert.ok(variants.size > 1);
  assert.throws(() => assignRewards({ adventureSeed: 'x', treasureIds: CODES, bankVersion: 2 }), RangeError);
});
test('assignmentFor returns a stored assignment untouched, otherwise computes from room.id', () => {
  const stored = { assignmentVersion: 2, bankVersion: 1, assignments: { whispering_seed: '31', babel_pearl: '03' } };
  assert.equal(assignmentFor({ id: 'r', rewardAssignment: stored }, CODES), stored);
  assert.deepEqual(assignmentFor({ id: 'r' }, CODES), assignRewards({ adventureSeed: 'r', treasureIds: CODES }));
});
