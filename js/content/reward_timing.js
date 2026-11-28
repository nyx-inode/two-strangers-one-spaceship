// SD-14 Phase 2 corrections: the single pure source of reward timing. Used by the voucher renderer and preview, and (13.3) the chest and
// server mirror. Everything derives ONLY from the reward definition (js/content/rewards.js) plus timestamps; no UI field can override it.
// Dates are en-GB ("27 Nov 2026") and always UTC; deadline = discoveredAt + N x 24 h. Expired only when now is strictly after the deadline.
// Four distinct concepts:
//   redemptionDeadline  when the holder may still ask for the favour (the only thing that can expire a reward)
//   fulfilmentDeadline  what the partner owes after acceptance (never expires a reward)
//   activeDuration      how long a redeemed favour stays in effect
//   isExpired(now)      true only when a known redemption deadline has passed
import { rewardById } from './rewards.js';

const HOUR = 3600000;
const DAY = 86400000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const toMs = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const ms = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isNaN(ms) ? null : ms;
};
const iso = (ms) => new Date(ms).toISOString();
/** en-GB style date in UTC, e.g. "30 Dec 2025". Done by hand so the result never depends on the runtime's ICU data. */
export function formatDate(value) {
  const ms = toMs(value);
  if (ms === null) return '';
  const d = new Date(ms);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
export function addDays(value, days) {
  const ms = toMs(value);
  return ms === null ? null : iso(ms + days * DAY);
}
const plural = (n, unit) => `${n} ${unit}${n === 1 ? '' : 's'}`;

function redemptionOf(validity, discoveredMs) {
  if (validity.kind === 'never_expires') return { kind: 'never', at: null, label: 'Anytime' };
  if (validity.kind === 'within_days_of_discovery') {
    const at = discoveredMs === null ? null : iso(discoveredMs + validity.days * DAY);
    return { kind: 'window', days: validity.days, at, label: at ? `Until ${formatDate(at)}` : `Within ${validity.days} days of discovery` };
  }
  return { kind: 'anytime', at: null, label: 'Anytime' };
}
function fulfilmentOf(f, acceptedMs) {
  const rel = (ms, label, kind) => (acceptedMs === null
    ? { kind, at: null, label }
    : { kind, at: iso(acceptedMs + ms), label: `By ${formatDate(acceptedMs + ms)}` });
  switch (f.kind) {
    case 'prompt': return { kind: 'prompt', at: null, label: 'Promptly' };
    case 'within_hours': return rel(f.value * HOUR, `Within ${plural(f.value, 'hour')}`, 'within');
    case 'within_days': return rel(f.value * DAY, `Within ${plural(f.value, 'day')}`, 'within');
    case 'morning_after': {
      // "The morning after": noon UTC on the day after acceptance. Time zones are unknown to the data model, so this is a documented approximation.
      if (acceptedMs === null) return { kind: 'morning_after', at: null, label: 'The morning after' };
      const d = new Date(acceptedMs);
      const noon = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 12);
      return { kind: 'morning_after', at: iso(noon), label: `By ${formatDate(noon)}, morning` };
    }
    case 'open_after_days': return acceptedMs === null
      ? { kind: 'opens', at: null, label: `Opens ${plural(f.value, 'day')} after acceptance` }
      : { kind: 'opens', at: iso(acceptedMs + f.value * DAY), label: `Opens ${formatDate(acceptedMs + f.value * DAY)}` };
    default: return null;
  }
}
function activeOf(f, redeemedMs) {
  if (f.kind !== 'active_for_days' && f.kind !== 'active_for_hours') return null;
  const ms = f.kind === 'active_for_days' ? f.value * DAY : f.value * HOUR;
  return {
    ms, label: f.kind === 'active_for_days' ? plural(f.value, 'day') : plural(f.value, 'hour'),
    until: redeemedMs === null ? null : iso(redeemedMs + ms),
  };
}
/**
 * resolveTiming(rewardOrId, { discoveredAt, acceptedAt, redeemedAt }) -> {
 *   redemptionDeadline, fulfilmentDeadline, activeDuration, validityLabel, isExpired(now) }
 * `isExpired` looks only at the redemption deadline: exactly at the deadline is still valid, one millisecond later is expired.
 */
export function resolveTiming(rewardOrId, { discoveredAt = null, acceptedAt = null, redeemedAt = null } = {}) {
  const reward = typeof rewardOrId === 'string' ? rewardById(rewardOrId) : rewardOrId;
  const validity = reward?.validity ?? { kind: 'anytime' };
  const fulfilment = reward?.fulfilment ?? { kind: 'none' };
  const redemptionDeadline = redemptionOf(validity, toMs(discoveredAt));
  const deadlineMs = toMs(redemptionDeadline.at);
  return Object.freeze({
    redemptionDeadline,
    fulfilmentDeadline: fulfilmentOf(fulfilment, toMs(acceptedAt)),
    activeDuration: activeOf(fulfilment, toMs(redeemedAt)),
    validityLabel: redemptionDeadline.label,
    /** Display rule: expired -> "Expired on D"; active timed -> "Until D"; unknown deadline -> "Within N days of discovery"; none -> "Anytime". */
    validityLabelAt(now) {
      return this.isExpired(now) ? `Expired on ${formatDate(redemptionDeadline.at)}` : redemptionDeadline.label;
    },
    isExpired(now) {
      const nowMs = toMs(now);
      return deadlineMs !== null && nowMs !== null && nowMs > deadlineMs;
    },
  });
}
/**
 * The state a voucher or chest shows. Internal state ids stay available / requested / accepted / redeemed / expired.
 * Only an unused ('available') entitlement can lapse: a request or acceptance made before the deadline keeps its state afterwards.
 */
export function effectiveStatus(state, timing, now) {
  if (state === 'available' && timing.isExpired(now)) return 'expired';
  return state;
}
