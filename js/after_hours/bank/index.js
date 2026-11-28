// AIRLOCK question bank. Validates every authored entry and exports the usable bank.
// Invalid entries are left out of BANK (so a content slip can never reach players) and listed in BANK_ISSUES; the test suite
// fails when BANK_ISSUES is not empty, so a slip is caught in review, not in a room.
import { collectBatches } from './batches.js';
import { ROMANTIC_BATCHES } from './romantic.js';
import { DEEP_BATCHES } from './deep.js';
import { FUNNY_BATCHES } from './funny.js';
import { SPICY_BATCHES } from './spicy.js';
import { bankDuplicateIssues, fingerprintOf } from '../dedupe.js';
import { validateEntry } from '../validate.js';
export const CATEGORY_IDS = ['romantic', 'deep', 'funny', 'spicy_18'];
export const CATEGORY_MODELS = {
  romantic: { id: 'romantic', name: 'Romantic', subtitle: 'The Little Things That Make Us Feel Loved' },
  deep: { id: 'deep', name: 'Deep', subtitle: "The Things We Don't Usually Say Out Loud" },
  funny: { id: 'funny', name: 'Funny', subtitle: 'Confessions, Chaos and Questionable Life Choices' },
  spicy_18: { id: 'spicy_18', name: 'Spicy 18+', subtitle: 'Adults Only, Only If You Both Want To' },
};
// Each category is its batch modules (pilot, b01, b02, ...) collected in id order. Everything below reads this shape.
const RAW = {
  romantic: collectBatches(ROMANTIC_BATCHES), deep: collectBatches(DEEP_BATCHES),
  funny: collectBatches(FUNNY_BATCHES), spicy_18: collectBatches(SPICY_BATCHES),
};
const issues = [];
const BY_CATEGORY = {};
for (const category of CATEGORY_IDS) {
  const valid = [];
  for (const entry of RAW[category]) {
    const checked = validateEntry(entry);
    if (entry.category !== category) issues.push(`${entry.id}: listed in the ${category} module but category is ${entry.category}`);
    else if (!checked.ok) issues.push(`${entry.id}: ${checked.reasons.join(', ')}`);
    else valid.push(Object.freeze(entry));
  }
  BY_CATEGORY[category] = Object.freeze(valid);
}
const all = CATEGORY_IDS.flatMap((category) => BY_CATEGORY[category]);
issues.push(...bankDuplicateIssues(all));
export const BANK = Object.freeze(BY_CATEGORY);
export const BANK_ISSUES = Object.freeze(issues);
export const ENTRY_BY_ID = new Map(all.map((entry) => [entry.id, entry]));
export const RAW_BANK = RAW;
export const entriesOf = (category) => BANK[category] || [];
export const findEntry = (id) => ENTRY_BY_ID.get(id) || null;
export const fingerprintFor = (entry) => fingerprintOf(entry.id);

// Expansion targets (task 12.2, full-bank expansion). The pilot batch is the frozen floor; the targets are the ceiling.
// During expansion a category count may sit anywhere between the two. AIRLOCK_EXPECT_FINAL=1 asks for exact targets
// (see tests/unit/after_hours_bank_targets.test.js and docs/TESTING.md).
export const BANK_TARGETS = Object.freeze({ romantic: 250, deep: 250, funny: 300, spicy_18: 250 });
export const PILOT_COUNTS = Object.freeze({ romantic: 30, deep: 30, funny: 30, spicy_18: 30 });
/** Per-category progress: count, pilot floor, target, remaining, and whether the count is inside [pilot, target] / exactly the target. */
export function bankProgress(bank = BANK) {
  const progress = {};
  for (const category of CATEGORY_IDS) {
    const count = (bank[category] || []).length;
    progress[category] = {
      count, pilot: PILOT_COUNTS[category], target: BANK_TARGETS[category], remaining: Math.max(0, BANK_TARGETS[category] - count),
      inRange: count >= PILOT_COUNTS[category] && count <= BANK_TARGETS[category], complete: count === BANK_TARGETS[category],
    };
  }
  return progress;
}
/** Problems with the bank size. Default: every category in [pilot, target]. `final: true`: every category exactly at its target. */
export function bankProgressProblems({ final = false, bank = BANK } = {}) {
  const problems = [];
  for (const [category, row] of Object.entries(bankProgress(bank))) {
    if (final ? !row.complete : !row.inRange) problems.push(`${category}: ${row.count} cards (${final ? 'expected exactly' : 'expected between'} ${final ? row.target : `${row.pilot} and ${row.target}`})`);
  }
  return problems;
}
export const BANK_PROGRESS = bankProgress();
