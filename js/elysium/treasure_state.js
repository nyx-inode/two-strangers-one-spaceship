// SD-14 13.3 step 1: pure view-model that merges the server rows (assignments, discoveries, entitlements) into one record per treasure.
// No DOM, no network, no client-only state: everything comes from the rows the RLS-filtered read returned. The display status uses
// js/content/reward_timing.js, so an unused entitlement past its redemption deadline reads 'expired' while a request or acceptance
// made earlier keeps its state.
import { TREASURE_CATALOGUE } from '../content/treasures.js';
import { rewardById } from '../content/rewards.js';
import { resolveTiming, effectiveStatus } from '../content/reward_timing.js';

const toMs = (v) => {
  if (v === null || v === undefined || v === '') return null;
  const ms = new Date(v).getTime();
  return Number.isNaN(ms) ? null : ms;
};

function entitlementView(row, discoveredAt, now) {
  if (!row) return null;
  const timing = resolveTiming(row.reward_id, { discoveredAt, acceptedAt: row.accepted_at, redeemedAt: row.redeemed_at });
  // The server's stored deadline is authoritative; the derived one is only a fallback for a row without it.
  const deadlineMs = toMs(row.redemption_deadline) ?? toMs(timing.redemptionDeadline.at);
  const nowMs = toMs(now);
  const expired = row.status === 'available' && deadlineMs !== null && nowMs !== null && nowMs > deadlineMs;
  return Object.freeze({
    id: row.id,
    ownerUserId: row.owner_user_id,
    rewardId: row.reward_id,
    status: row.status,
    displayStatus: expired ? 'expired' : effectiveStatus(row.status, timing, now),
    deferred: row.status === 'requested' && toMs(row.deferred_at) !== null,
    requestedAt: row.requested_at ?? null,
    acceptedAt: row.accepted_at ?? null,
    redeemedAt: row.redeemed_at ?? null,
    redemptionDeadline: row.redemption_deadline ?? timing.redemptionDeadline.at,
    fulfilmentDeadline: row.fulfilment_deadline ?? timing.fulfilmentDeadline?.at ?? null,
    activeUntil: row.active_until ?? timing.activeDuration?.until ?? null,
    timing,
  });
}

/**
 * buildTreasureStates({ rows: { assignments, discoveries, entitlements }, userId, now }) -> 9 records in catalogue order:
 * { id, name, mission, discovered, discoveredAt, discoveredBy, rewardId, reward, mine, partner }.
 * An undiscovered treasure exposes no reward (the assignment rows are readable, but the view never spoils them).
 */
export function buildTreasureStates({ rows = {}, userId = null, now = Date.now() } = {}) {
  const assignments = rows.assignments ?? [];
  const discoveries = rows.discoveries ?? [];
  const entitlements = rows.entitlements ?? [];
  return TREASURE_CATALOGUE.map((t) => {
    const discovery = discoveries.find((d) => d.treasure_id === t.id) ?? null;
    const assigned = assignments.find((a) => a.treasure_id === t.id) ?? null;
    const own = discovery ? entitlements.filter((e) => e.treasure_id === t.id) : [];
    const rewardId = discovery ? (assigned?.reward_id ?? own[0]?.reward_id ?? null) : null;
    const view = (row) => entitlementView(row, discovery?.discovered_at ?? null, now);
    return Object.freeze({
      id: t.id,
      name: t.name,
      mission: t.mission,
      discovered: Boolean(discovery),
      discoveredAt: discovery?.discovered_at ?? null,
      discoveredBy: discovery?.discovered_by ?? null,
      rewardId,
      reward: rewardId ? rewardById(rewardId) : null,
      mine: view(own.find((e) => e.owner_user_id === userId)),
      partner: view(own.find((e) => e.owner_user_id !== userId)),
    });
  });
}

/** Progress for the chest: how many of the nine are found. */
export const discoveredCount = (states) => states.filter((s) => s.discovered).length;
