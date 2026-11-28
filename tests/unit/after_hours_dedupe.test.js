// AIRLOCK bank dedupe: standard answer scales are reusable, bespoke option sets and question meaning are not.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bankDuplicateIssues } from '../../js/after_hours/dedupe.js';
import { INTEREST_SCALE, NHIE_OPTIONS, YES_NO_OPTIONS, STANDARD_SCALES, isStandardScale } from '../../js/after_hours/scales.js';
import { SPICY_SCALE, NHIE_OPTIONS as VALIDATE_NHIE, validateEntry } from '../../js/after_hours/validate.js';

const entry = (id, topic, question, options, format = 'choice', extra = {}) => ({ id, category: 'romantic', topic, family: 'f', format, shuffle: false, question, options, ...extra });
const issuesFor = (...entries) => bankDuplicateIssues(entries);

test('standard scales are exported once and shared with the validator', () => {
  assert.equal(SPICY_SCALE, INTEREST_SCALE);
  assert.equal(VALIDATE_NHIE, NHIE_OPTIONS);
  assert.equal(STANDARD_SCALES.length, 3);
  assert.ok(isStandardScale([...INTEREST_SCALE]) && isStandardScale(NHIE_OPTIONS) && isStandardScale(YES_NO_OPTIONS));
  assert.equal(isStandardScale(['Yes', 'No', 'Maybe']), false);
});

test('distinct questions sharing the interest scale, NHIE or Yes/No options pass', () => {
  assert.deepEqual(issuesFor(
    entry('rom-001', 'rom.one', 'How interested would I be in a dance class together?', INTEREST_SCALE),
    entry('rom-002', 'rom.two', 'How appealing is a surprise weekend away to me?', INTEREST_SCALE),
    entry('rom-003', 'rom.three', 'How curious am I about trying a new cuisine together?', INTEREST_SCALE),
  ), []);
  assert.deepEqual(issuesFor(
    entry('rom-001', 'rom.one', 'Never Have I Ever: forgotten an anniversary.', NHIE_OPTIONS, 'nhie'),
    entry('rom-002', 'rom.two', 'Never Have I Ever: serenaded someone in public.', NHIE_OPTIONS, 'nhie'),
  ), []);
  assert.deepEqual(issuesFor(
    entry('rom-001', 'rom.one', 'Would you pretend to take a phone call to avoid a chat?', YES_NO_OPTIONS, 'black_box'),
    entry('rom-002', 'rom.two', 'Would you share your dessert with a stranger at the next table?', YES_NO_OPTIONS, 'black_box'),
  ), []);
});

test('the same topic, identical question text and near-identical question text still fail', () => {
  const a = entry('rom-001', 'rom.morning', 'Which gentle morning habit would you keep forever?', ['Slow coffee', 'Short walk', 'Shared playlist']);
  assert.ok(issuesFor(a, entry('rom-002', 'rom.morning', 'What is your favourite colour?', ['Blue', 'Green', 'Red'])).some((issue) => issue.includes('same topic')));
  assert.ok(issuesFor(a, entry('rom-002', 'rom.other', 'Which gentle morning habit would you keep forever?', ['Tea', 'Toast', 'Singing'])).some((issue) => issue.includes('same question text')));
  assert.ok(issuesFor(a, entry('rom-002', 'rom.other', 'Which gentle morning habit would you keep always?', ['Tea', 'Toast', 'Singing'])).some((issue) => issue.includes('semantically close')));
  // Near-identical questions fail even when they share a standard scale.
  assert.ok(issuesFor(
    entry('rom-001', 'rom.one', 'How interested would I be in a sunrise picnic together?', INTEREST_SCALE),
    entry('rom-002', 'rom.two', 'How interested would I be in a sunrise picnic outing?', INTEREST_SCALE),
  ).some((issue) => issue.includes('semantically close')));
});

test('a bespoke option set reused word for word across two cards fails, even with different questions', () => {
  const options = ['Sing loudly', 'Dance quietly', 'Cook something odd', 'Read aloud'];
  const issues = issuesFor(entry('rom-001', 'rom.one', 'Which hobby would suit a rainy afternoon?', options), entry('rom-002', 'rom.two', 'What would my ideal celebration involve?', [...options].reverse()));
  assert.ok(issues.some((issue) => issue.includes('same answer set')));
});

test('a repeated option inside one card is rejected by entry validation', () => {
  const card = entry('rom-001', 'rom.one', 'Which tiny ritual would I most like us to have?', ['A goodnight message', 'A weekly dinner', 'a goodnight message', 'A silly handshake']);
  assert.ok(validateEntry(card).reasons.includes('options:duplicate'));
});
