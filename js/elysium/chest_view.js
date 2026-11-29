// SD-14 13.3 step 3: pure view-model for "Your Elysium Treasures". No DOM, no network. Input is buildTreasureStates() output
// (server rows merged with reward_timing), so every label here derives from the server's entitlement state, never from local state.
import { STATUS_TEXT } from '../vouchers/voucher_layout.js';
import { formatDate } from '../content/reward_timing.js';

export const TOTAL = 9;
export const FILTERS = Object.freeze([
  Object.freeze({ id: 'all', label: 'All discovered' }),
  Object.freeze({ id: 'ready', label: 'Ready to redeem' }),
  Object.freeze({ id: 'pending', label: 'Pending' }),
  Object.freeze({ id: 'redeemed', label: 'Redeemed' }),
  Object.freeze({ id: 'expired', label: 'Expired' }),
]);
export const FILTER_IDS = FILTERS.map((f) => f.id);
export const statusLabel = (status) => STATUS_TEXT[status] ?? STATUS_TEXT.available;
export const progress = (states) => {
  const count = states.filter((s) => s.discovered).length;
  return Object.freeze({ count, total: TOTAL, label: `${count} / ${TOTAL}` });
};
const roleName = (role) => (role === 'captain' ? 'captain' : 'copilot');
export const partnerRoleName = (myRole) => (myRole === 'captain' ? 'copilot' : 'captain');
const matches = (status, filter) => {
  if (filter === 'ready') return status === 'available';
  if (filter === 'pending') return status === 'requested' || status === 'accepted';
  return status === filter;
};
/** One card per treasure in catalogue order. An undiscovered slot carries only its number: no name, reward or location. */
export function chestCards(states) {
  return states.map((s, i) => {
    if (!s.discovered) return Object.freeze({ index: i + 1, id: s.id, discovered: false, key: `slot-${i + 1}`, label: `Treasure ${i + 1} of ${TOTAL}: not discovered yet.` });
    const status = s.mine?.displayStatus ?? 'available';
    return Object.freeze({
      index: i + 1, id: s.id, discovered: true, key: s.id, name: s.name, rewardTitle: s.reward?.title ?? '', status, statusLabel: statusLabel(status),
      label: `${s.name}. ${s.reward?.title ?? 'Favour'}. ${statusLabel(status)}. Open details.`,
    });
  });
}
/** 'all' lists every discovered card followed by the concealed slots; the other filters list only matching discovered cards. */
export function filterCards(cards, filter) {
  const f = FILTER_IDS.includes(filter) ? filter : 'all';
  if (f === 'all') return [...cards.filter((c) => c.discovered), ...cards.filter((c) => !c.discovered)];
  return cards.filter((c) => c.discovered && matches(c.status, f));
}
export const filterCounts = (cards) => Object.fromEntries(FILTER_IDS.map((f) => [f, f === 'all' ? cards.filter((c) => c.discovered).length : cards.filter((c) => c.discovered && matches(c.status, f)).length]));
/** Requests the partner has made of ME (their entitlement is 'requested'): the copilot's incoming summons. */
export function incomingRequests(states, myRole) {
  const from = partnerRoleName(myRole);
  return states.filter((s) => s.discovered && s.partner?.status === 'requested').map((s) => Object.freeze({
    treasureId: s.id, entitlementId: s.partner.id, rewardTitle: s.reward?.title ?? 'a favour', deferred: s.partner.deferred,
    text: `Your ${roleName(from)} has summoned ${s.reward?.title ?? 'a favour'}`,
  }));
}
/** "Until 30 Dec 2025" / "Expired on 30 Dec 2025" / "Anytime", from the entitlement's own timing. */
export function validityFor(entitlement, now) {
  if (!entitlement) return '';
  return entitlement.timing.validityLabelAt(now);
}
function fulfilmentLine(e) {
  if (!e) return '';
  if (e.status === 'accepted' || e.status === 'redeemed') {
    if (e.activeUntil && e.status === 'redeemed') return `Active until ${formatDate(e.activeUntil)}`;
    const f = e.timing.fulfilmentDeadline;
    if (f && f.label) return f.at ? `${f.label}` : f.label;
    if (e.timing.activeDuration && e.status === 'accepted') return `Active for ${e.timing.activeDuration.label} once fulfilled`;
  }
  return '';
}
function side(e) {
  if (!e) return null;
  return Object.freeze({ id: e.id, status: e.displayStatus, rawStatus: e.status, label: statusLabel(e.displayStatus), deferred: e.deferred, fulfilment: fulfilmentLine(e) });
}
/**
 * Detail for one discovered treasure. Actions are derived from state only; the server enforces them again.
 * mine = the favour I own (I ask my partner for it); partner = the favour my partner owns (they may ask me).
 */
export function detailModel(state, { myRole, now }) {
  if (!state?.discovered) return null;
  const mine = side(state.mine);
  const partner = side(state.partner);
  const expired = mine?.status === 'expired';
  return Object.freeze({
    id: state.id, name: state.name, mission: state.mission, rewardId: state.rewardId, rewardTitle: state.reward?.title ?? '', description: state.reward?.description ?? '',
    note: state.reward?.note ?? '', validity: validityFor(state.mine, now), discoveredAt: state.discoveredAt,
    mine, partner, partnerRole: partnerRoleName(myRole), partnerRoleName: roleName(partnerRoleName(myRole)),
    canRedeem: mine?.rawStatus === 'available' && !expired,
    redeemDisabledReason: expired ? 'This favour has expired and can no longer be requested.' : '',
    canCancel: mine?.rawStatus === 'requested',
    canFulfil: mine?.rawStatus === 'accepted',
    canRespond: partner?.rawStatus === 'requested',
    respondEntitlementId: partner?.rawStatus === 'requested' ? partner.id : null,
    golden: state.rewardId === '31',
  });
}
export const RESPONSES = Object.freeze([
  Object.freeze({ id: 'accept', label: 'Challenge Accepted', action: 'accept', primary: true }),
  Object.freeze({ id: 'accept2', label: 'Consider It Done', action: 'accept', primary: true }),
  Object.freeze({ id: 'accept3', label: "Let's Arrange It", action: 'accept', primary: true }),
  Object.freeze({ id: 'defer', label: 'Not right now', action: 'defer', primary: false }),
  Object.freeze({ id: 'decline', label: 'Decline', action: 'decline', primary: false }),
]);
export const REDEMPTION_NOTE = 'Favours are playful invitations. Either player can decline or negotiate.';
