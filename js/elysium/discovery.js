// SD-14 13.3 step 2: the client side of treasure discovery for one room. Holds the RLS-filtered rows, the in-flight claim per
// treasure, the unsaved ("found, not yet saved") finds, and the notices. No DOM. The server decides rewards, ownership and
// timestamps (elysium_discover); this module never invents an entitlement. If the SQL is not applied (error code not_deployed) a find
// is kept in memory as "pending" and is sent again when the vault answers, so it can never be mistaken for a saved one.
import { TREASURE_CATALOGUE, physicalTreasureById } from '../content/treasures.js';
import { missionReached } from '../explore.js';
import { rewardById } from '../content/rewards.js';
import { buildTreasureStates } from './treasure_state.js';

export const GOLDEN_REWARD_ID = '31';
export const PARTNER_NOTICE_MS = 9000;
const REFRESH_MS = 3000; // minimum gap between reads while the vault answers
const OFFLINE_REFRESH_MS = 30000; // while the vault is missing

const emptyRows = () => ({ assignments: [], discoveries: [], entitlements: [] });

/**
 * api: { read(roomId) -> rows, discover(roomId, treasureId) -> { discovery, reward_id, entitlements } }
 * getRoom: () => the current room row (status, current_mission), used for the mission gate before any request is sent.
 * legacyIds: ids found earlier in this page session by the old in-memory prototype; they are queued as pending (never fabricated).
 */
export function createDiscovery({ api, roomId, userId, getRoom = () => null, now = () => Date.now(), onChange = () => {}, legacyIds = () => [], setTimer = setTimeout, clearTimer = clearTimeout }) {
  let rows = null;
  let available = null; // null = unknown, true = vault answered, false = not deployed
  let baseline = false;
  let lastRead = 0;
  let reading = null;
  let notice = null; // { treasureId, saved, stage, rewardId }
  let partnerNotice = null; // { treasureId, at }
  let partnerTimer = null;
  let lastError = null;
  let focusWanted = false;
  let lastSig = '';
  const announced = new Set();
  const pending = new Map(); // treasureId -> { at }
  const inflight = new Map();
  for (const id of legacyIds()) if (physicalTreasureById(id)) pending.set(id, { at: now(), legacy: true });

  const serverDiscovery = (id) => (rows?.discoveries ?? []).find((d) => d.treasure_id === id) ?? null;
  const isDiscovered = (id) => Boolean(serverDiscovery(id));
  const changed = () => onChange();
  const setPartner = (treasureId) => {
    partnerNotice = { treasureId, at: now() };
    if (partnerTimer) clearTimer(partnerTimer);
    partnerTimer = setTimer(() => { partnerTimer = null; partnerNotice = null; changed(); }, PARTNER_NOTICE_MS);
  };
  function ingest(next) {
    rows = { assignments: next.assignments ?? [], discoveries: next.discoveries ?? [], entitlements: next.entitlements ?? [] };
    for (const d of rows.discoveries) {
      if (announced.has(d.treasure_id)) continue;
      announced.add(d.treasure_id);
      // The first read is the baseline: finds from before this page opened are not announced again.
      if (baseline && d.discovered_by !== userId) setPartner(d.treasure_id);
    }
    baseline = true;
    for (const id of [...pending.keys()]) if (isDiscovered(id)) pending.delete(id);
  }
  function mergeResponse(res) {
    const base = rows ?? emptyRows();
    const id = res?.discovery?.treasure_id;
    if (!id) return;
    rows = {
      assignments: [...base.assignments.filter((a) => a.treasure_id !== id), { room_id: roomId, treasure_id: id, reward_id: res.reward_id }],
      discoveries: [...base.discoveries.filter((d) => d.treasure_id !== id), res.discovery],
      entitlements: [...base.entitlements.filter((e) => e.treasure_id !== id), ...(res.entitlements ?? [])],
    };
  }

  async function discoverOne(id, { quiet = false } = {}) {
    try {
      const res = await api.discover(roomId, id);
      available = true;
      lastError = null;
      pending.delete(id);
      mergeResponse(res);
      announced.add(id);
      const mine = res?.discovery?.discovered_by === userId;
      if (!quiet && mine) {
        notice = { treasureId: id, saved: true, rewardId: res.reward_id ?? null, stage: id === 'whispering_seed' && res.reward_id === GOLDEN_REWARD_ID ? 'seed' : 'full' };
        focusWanted = true;
      } else if (!quiet) setPartner(id); // the partner got there first: a gentle note, never a second unlock
      return { status: mine ? 'new' : 'partner', response: res };
    } catch (error) {
      if (error?.code === 'not_deployed') {
        available = false;
        pending.set(id, { at: now() });
        if (!quiet) { notice = { treasureId: id, saved: false, rewardId: null, stage: 'full' }; focusWanted = true; }
        return { status: 'local' };
      }
      lastError = error?.message ? String(error.message) : 'The ship could not save that find. Please try again.';
      return { status: 'error', error };
    }
  }

  async function flush() {
    if (available !== true) return;
    const room = getRoom();
    for (const id of [...pending.keys()]) {
      if (isDiscovered(id) || inflight.has(id)) continue;
      if (!missionReached(room, physicalTreasureById(id).mission)) continue;
      const run = discoverOne(id, { quiet: true });
      inflight.set(id, run);
      try { await run; } finally { inflight.delete(id); }
    }
  }

  const api2 = {
    /** Reads the vault. Throttled; `force` skips the throttle. A missing vault is remembered and retried rarely. */
    refresh({ force = false } = {}) {
      if (reading) return reading;
      const gap = available === false ? OFFLINE_REFRESH_MS : REFRESH_MS;
      if (!force && now() - lastRead < gap) return Promise.resolve();
      lastRead = now();
      reading = (async () => {
        try {
          ingest(await api.read(roomId));
          available = true;
          await flush();
        } catch (error) {
          if (error?.code === 'not_deployed') available = false;
        } finally {
          reading = null;
          // Re-render only when something visible changed, so a quiet poll never rebuilds the screen.
          const ents = (rows?.entitlements ?? []).map((e) => `${e.id}:${e.status}:${e.deferred_at ? 'd' : ''}:${e.redeemed_at ? 'r' : ''}`).sort().join(',');
          const sig = `${available}|${[...announced].sort().join(',')}|${[...pending.keys()].join(',')}|${partnerNotice?.treasureId ?? ''}|${ents}`;
          if (sig !== lastSig) { lastSig = sig; changed(); }
        }
      })();
      return reading;
    },
    /** Re-reads after a write: waits for a read that may have started before the write, then forces a fresh one (never trusts local state). */
    async reload() { if (reading) { try { await reading; } catch { /* the forced read below reports */ } } return api2.refresh({ force: true }); },
    /** The player found a genuine hotspot. Idempotent: a known, pending or in-flight treasure sends nothing. */
    discover(treasureId) {
      if (!physicalTreasureById(treasureId)) return Promise.resolve({ status: 'unknown' });
      if (isDiscovered(treasureId) || pending.has(treasureId)) return Promise.resolve({ status: 'already' });
      if (inflight.has(treasureId)) return inflight.get(treasureId);
      if (!missionReached(getRoom(), physicalTreasureById(treasureId).mission)) return Promise.resolve({ status: 'locked' });
      const run = discoverOne(treasureId).finally(() => { inflight.delete(treasureId); changed(); });
      inflight.set(treasureId, run);
      changed();
      return run;
    },
    /** Ids shown as found: saved on the server or kept locally (not yet saved). */
    foundIds: () => TREASURE_CATALOGUE.map((t) => t.id).filter((id) => isDiscovered(id) || pending.has(id)),
    savedIds: () => TREASURE_CATALOGUE.map((t) => t.id).filter(isDiscovered),
    isPending: (id) => pending.has(id) && !isDiscovered(id),
    available: () => available,
    states: () => buildTreasureStates({ rows: rows ?? emptyRows(), userId, now: now() }),
    /** { found, total } for one mission, counting local finds. */
    missionCount(mission) {
      const ids = TREASURE_CATALOGUE.filter((t) => t.mission === mission).map((t) => t.id);
      return { found: ids.filter((id) => isDiscovered(id) || pending.has(id)).length, total: ids.length };
    },
    /** What the notification shows (null when there is none). Rewards are read from the server's assignment, never guessed. */
    noticeView() {
      if (!notice) return null;
      const treasure = physicalTreasureById(notice.treasureId);
      const reward = notice.saved && notice.rewardId ? rewardById(notice.rewardId) : null;
      return {
        treasureId: notice.treasureId, name: treasure.name, art: treasure.art, saved: notice.saved, stage: notice.stage,
        golden: notice.stage === 'seed' || (notice.treasureId === 'whispering_seed' && notice.rewardId === GOLDEN_REWARD_ID),
        rewardId: notice.rewardId, rewardTitle: reward?.title ?? null, rewardDescription: reward?.description ?? null,
      };
    },
    /** The Whispering Seed opens to show the Golden Ticket. */
    revealTicket() { if (notice?.stage === 'seed') { notice = { ...notice, stage: 'full' }; focusWanted = true; changed(); } },
    dismissNotice() { if (notice) { notice = null; changed(); } },
    /** True once per newly shown notice stage; the UI uses it to move focus to the notice. */
    consumeFocus() { const wanted = focusWanted && Boolean(notice); focusWanted = false; return wanted; },
    partnerNoticeId: () => partnerNotice?.treasureId ?? null,
    dismissPartnerNotice() { if (partnerNotice) { partnerNotice = null; if (partnerTimer) { clearTimer(partnerTimer); partnerTimer = null; } changed(); } },
    error: () => lastError,
    dispose() { if (partnerTimer) clearTimer(partnerTimer); partnerTimer = null; notice = null; partnerNotice = null; },
  };
  return api2;
}
