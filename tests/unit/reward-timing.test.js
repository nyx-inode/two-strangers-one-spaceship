import test from 'node:test';
import assert from 'node:assert/strict';
import { REWARDS, rewardById } from '../../js/content/rewards.js';
import { resolveTiming, effectiveStatus, formatDate, addDays } from '../../js/content/reward_timing.js';

const DISC = '2025-11-30T10:00:00.000Z';
const DEADLINE = '2025-12-30T10:00:00.000Z';
test('Netflix Royalty Pass: valid before and exactly at the deadline, expired one millisecond after', () => {
  const t = resolveTiming('11', { discoveredAt: DISC });
  assert.equal(t.redemptionDeadline.at, DEADLINE);
  assert.equal(t.validityLabel, 'Until 30 Dec 2025');
  assert.equal(t.isExpired('2025-12-29T10:00:00Z'), false);
  assert.equal(t.isExpired(DEADLINE), false);
  assert.equal(t.isExpired('2025-12-30T10:00:00.001Z'), true);
  assert.equal(effectiveStatus('available', t, '2026-02-01'), 'expired');
  assert.notEqual(effectiveStatus('available', t, '2026-02-01'), 'available');
});
test('unknown discovery time gives a relative label and never expires on its own', () => {
  const t = resolveTiming('11');
  assert.equal(t.validityLabel, 'Within 30 days of discovery');
  assert.equal(t.redemptionDeadline.at, null);
  assert.equal(t.isExpired('2099-01-01'), false);
});
test('an accepted or requested entitlement before the deadline stays valid after it; redeemed stays redeemed', () => {
  const t = resolveTiming('11', { discoveredAt: DISC, acceptedAt: '2025-12-20T00:00:00Z' });
  for (const state of ['requested', 'accepted', 'redeemed']) assert.equal(effectiveStatus(state, t, '2026-06-01'), state);
  assert.equal(effectiveStatus('expired', t, DISC), 'expired');
});
test('the Golden Ticket never expires and every anytime reward never expires', () => {
  const gold = resolveTiming('31', { discoveredAt: '2000-01-01' });
  assert.equal(gold.redemptionDeadline.kind, 'never');
  assert.equal(gold.isExpired('2999-01-01'), false);
  for (const r of REWARDS.filter((x) => x.id !== '11')) {
    const t = resolveTiming(r, { discoveredAt: '2000-01-01', acceptedAt: '2000-01-02' });
    assert.equal(t.isExpired('2999-01-01'), false, r.id);
    assert.equal(effectiveStatus('available', t, '2999-01-01'), 'available', r.id);
  }
});
test('fulfilment deadlines are computed from acceptance and never expire a reward', () => {
  const acc = '2026-03-01T09:30:00.000Z';
  const f = (id) => resolveTiming(id, { acceptedAt: acc }).fulfilmentDeadline;
  assert.equal(f('17').at, '2026-03-31T09:30:00.000Z');
  assert.equal(f('26').at, '2026-03-02T09:30:00.000Z');
  assert.equal(f('49').at, '2026-03-03T09:30:00.000Z');
  assert.equal(f('05').at, '2026-03-02T12:00:00.000Z');
  assert.equal(f('50').at, '2026-03-31T09:30:00.000Z');
  assert.equal(f('50').kind, 'opens');
  assert.equal(f('02').kind, 'prompt');
  assert.equal(f('02').label, 'Promptly');
  assert.equal(resolveTiming('17').fulfilmentDeadline.label, 'Within 30 days');
  assert.equal(f('01'), null);
  for (const id of ['02', '05', '17', '26', '49', '50']) {
    const t = resolveTiming(id, { discoveredAt: acc, acceptedAt: acc });
    assert.equal(t.isExpired('2099-01-01'), false, id);
    assert.equal(effectiveStatus('accepted', t, '2099-01-01'), 'accepted', id);
  }
});
test('active durations: Nickname Licence 7 days, Profile Picture Privilege 24 hours', () => {
  const n = resolveTiming('09', { redeemedAt: '2026-03-01T00:00:00Z' }).activeDuration;
  assert.equal(n.ms, 7 * 86400000);
  assert.equal(n.label, '7 days');
  assert.equal(n.until, '2026-03-08T00:00:00.000Z');
  const p = resolveTiming('28', { redeemedAt: '2026-03-01T00:00:00Z' }).activeDuration;
  assert.equal(p.ms, 24 * 3600000);
  assert.equal(p.label, '24 hours');
  assert.equal(resolveTiming('01').activeDuration, null);
});
test('audit: every reward whose text states a timing has the matching rule; no other reward has one', () => {
  const rules = { 11: 'validity', 17: 'within_days', 26: 'within_hours', 49: 'within_hours', 50: 'open_after_days', '09': 'active_for_days', 28: 'active_for_hours', '05': 'morning_after', '02': 'prompt', 31: 'never' };
  for (const [id, kind] of Object.entries(rules)) {
    const r = rewardById(String(id).padStart(2, '0'));
    const actual = kind === 'validity' ? r.validity.kind : kind === 'never' ? r.validity.kind.replace('never_expires', 'never') : r.fulfilment.kind;
    assert.equal(actual, kind === 'validity' ? 'within_days_of_discovery' : kind, id);
  }
  const timed = REWARDS.filter((r) => r.validity.kind !== 'anytime' || r.fulfilment.kind !== 'none').map((r) => r.id).sort();
  assert.deepEqual(timed, Object.keys(rules).map((k) => String(k).padStart(2, '0')).sort());
  assert.equal(rewardById('17').fulfilment.value, 30);
  assert.equal(rewardById('26').fulfilment.value, 24);
  assert.equal(rewardById('49').fulfilment.value, 48);
  assert.equal(rewardById('09').fulfilment.value, 7);
  assert.equal(rewardById('28').fulfilment.value, 24);
  assert.match(rewardById('26').description, /24 hours/);
  assert.match(rewardById('49').description, /48 hours/);
  assert.match(rewardById('17').description, /30 days/);
  assert.match(rewardById('50').description, /30 days/);
  assert.match(rewardById('09').description, /seven days/);
  assert.match(rewardById('28').description, /24 hours/);
  assert.match(rewardById('05').description, /tomorrow/);
  assert.match(rewardById('02').description, /right away/);
});
test('dates format as en-GB day month year; invalid input is tolerated', () => {
  assert.equal(formatDate('2025-12-30T23:59:59Z'), '30 Dec 2025');
  assert.equal(formatDate('nonsense'), '');
  assert.equal(addDays('nonsense', 3), null);
  assert.equal(resolveTiming('11', { discoveredAt: 'nonsense' }).validityLabel, 'Within 30 days of discovery');
});
test('validity label wording: Until / Expired on / Within / Anytime, UTC en-GB dates, before at and after the boundary', () => {
  const t = resolveTiming('11', { discoveredAt: DISC });
  assert.equal(t.validityLabelAt('2025-12-29T10:00:00Z'), 'Until 30 Dec 2025');
  assert.equal(t.validityLabelAt(DEADLINE), 'Until 30 Dec 2025');
  assert.equal(t.validityLabelAt('2025-12-30T10:00:00.001Z'), 'Expired on 30 Dec 2025');
  assert.equal(resolveTiming('11', {}).validityLabelAt('2099-01-01'), 'Within 30 days of discovery');
  assert.equal(resolveTiming('31', { discoveredAt: DISC }).validityLabelAt('2099-01-01'), 'Anytime');
  assert.equal(resolveTiming('01', { discoveredAt: DISC }).validityLabelAt('2099-01-01'), 'Anytime');
});
