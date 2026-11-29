// SD-14 13.3 step 3: controller for "Your Elysium Treasures": filter, detail, the redemption workflow and sharing. No DOM.
// The server owns every result. After each RPC (success or failure) the controller re-reads the vault and shows what the rows say;
// it never flips a status locally. One action runs at a time (busy), so a double click sends one request.
// Sharing and saving use share.js only and can never reach the redemption functions (they are not even in its scope).
import { chestCards, detailModel, filterCards, filterCounts, incomingRequests, progress, FILTER_IDS } from './chest_view.js';
import { exportData, exportFileName, makePng, saveBlob as defaultSave, shareBlob as defaultShare, copyText as defaultCopy, suggestedMessage } from './share.js';

const FALLBACK_ERROR = 'The ship could not complete that. Please try again in a moment.';

/**
 * source: { states(), reload() }  (createDiscovery)
 * api: { request(roomId, id), respond(roomId, id, action), cancel(roomId, id), fulfil(roomId, id) }
 * share: optional overrides { makePng, saveBlob, shareBlob, copyText } for tests.
 */
export function createCollection({ source, api, roomId, getRole, now = () => Date.now(), onChange = () => {}, share = {}, doc = globalThis.document }) {
  const s = { filter: 'all', selectedId: null, confirming: false, busy: false, error: null, notice: null, sharing: { open: false, format: 'story', personalise: false, busy: false, message: null } };
  const png = share.makePng ?? makePng;
  const save = share.saveBlob ?? defaultSave;
  const shareFn = share.shareBlob ?? defaultShare;
  const copy = share.copyText ?? defaultCopy;
  const changed = () => onChange();
  const nowIso = () => new Date(now()).toISOString();
  const states = () => source.states();
  const stateFor = (id) => states().find((t) => t.id === id && t.discovered) ?? null;

  async function run(entitlementId, call, doneNotice) {
    if (s.busy) return { status: 'busy' };
    s.busy = true; s.error = null; s.notice = null; changed();
    let result = { status: 'ok' };
    try {
      await call();
      s.notice = doneNotice ?? null;
    } catch (error) {
      s.error = error?.message ? String(error.message) : FALLBACK_ERROR;
      result = { status: 'error', error };
    }
    try { await source.reload(); } catch { /* the next poll reads again */ }
    // A request acknowledgement is transient. Once the authoritative poll has
    // returned, the detail status is the only feedback that remains.
    if (doneNotice === 'Request sent. Your copilot will see it on their next visit.') s.notice = null;
    s.confirming = false;
    s.busy = false;
    changed();
    return result;
  }

  const api2 = {
    snapshot: () => ({ ...s, sharing: { ...s.sharing } }),
    view() {
      const all = states();
      const role = getRole();
      const cards = chestCards(all);
      const detail = s.selectedId ? detailModel(stateFor(s.selectedId), { myRole: role, now: now() }) : null;
      return Object.freeze({
        role, progress: progress(all), cards, visible: filterCards(cards, s.filter), counts: filterCounts(cards), filter: s.filter,
        detail, incoming: incomingRequests(all, role), state: { ...s, sharing: { ...s.sharing } },
      });
    },
    setFilter(id) { if (FILTER_IDS.includes(id) && id !== s.filter) { s.filter = id; changed(); } },
    select(id) {
      if (!stateFor(id)) return;
      s.selectedId = id; s.confirming = false; s.error = null; s.notice = null; s.sharing = { ...s.sharing, open: false, message: null };
      changed();
    },
    /** Route restoration selects a server-discovered treasure without emitting from inside a mount. */
    ensureSelected(id) {
      if (!id || !stateFor(id)) return false;
      if (s.selectedId === id) return true;
      s.selectedId = id; s.confirming = false; s.error = null; s.notice = null; s.sharing = { ...s.sharing, open: false, message: null };
      return true;
    },
    back() { if (s.selectedId) { s.selectedId = null; s.confirming = false; s.error = null; s.notice = null; s.sharing = { ...s.sharing, open: false, message: null }; changed(); } },
    /** The confirm step shows the full reward before anything is sent. */
    askRedeem() {
      const d = api2.view().detail;
      if (!d?.canRedeem || s.busy) return;
      s.confirming = true; s.error = null; changed();
    },
    cancelConfirm() { if (s.confirming) { s.confirming = false; changed(); } },
    confirmRedeem() {
      const d = api2.view().detail;
      if (!s.confirming || !d?.canRedeem || !d.mine) return Promise.resolve({ status: 'ignored' });
      return run(d.mine.id, () => api.request(roomId, d.mine.id), 'Request sent. Your copilot will see it on their next visit.');
    },
    cancelRequest() {
      const d = api2.view().detail;
      if (!d?.canCancel) return Promise.resolve({ status: 'ignored' });
      return run(d.mine.id, () => api.cancel(roomId, d.mine.id), 'Request withdrawn. The favour is still yours.');
    },
    respond(action, treasureId = s.selectedId) {
      const d = detailModel(stateFor(treasureId), { myRole: getRole(), now: now() });
      if (!d?.canRespond || !['accept', 'decline', 'defer'].includes(action)) return Promise.resolve({ status: 'ignored' });
      const text = { accept: 'Accepted. The ship has noted your word.', decline: 'Declined. The favour stays unspent.', defer: 'Not right now. The request waits patiently.' }[action];
      return run(d.respondEntitlementId, () => api.respond(roomId, d.respondEntitlementId, action), text);
    },
    fulfil() {
      const d = api2.view().detail;
      if (!d?.canFulfil) return Promise.resolve({ status: 'ignored' });
      return run(d.mine.id, () => api.fulfil(roomId, d.mine.id), 'Marked as fulfilled. Stamped.');
    },

    // ---- sharing (never calls the api above) ----
    openShare() { if (s.selectedId) { s.sharing = { ...s.sharing, open: true, message: null }; changed(); } },
    closeShare() { if (s.sharing.open) { s.sharing = { ...s.sharing, open: false, message: null }; changed(); } },
    setShareFormat(format) { if (['original', 'story', 'feed'].includes(format)) { s.sharing = { ...s.sharing, format, message: null }; changed(); } },
    setPersonalise(on) { s.sharing = { ...s.sharing, personalise: Boolean(on), message: null }; changed(); },
    /** Voucher data for the selected treasure (what the detail view and the export both draw). */
    voucherData({ personalise = false } = {}) {
      const d = api2.view().detail;
      if (!d) return null;
      return exportData({ artifactId: d.id, rewardId: d.rewardId, status: d.mine?.status ?? 'available', discoveredAt: d.discoveredAt, now: nowIso(), personalise, ownerRole: getRole() });
    },
    message() {
      const d = api2.view().detail;
      return d ? suggestedMessage({ artifactName: d.name, rewardId: d.rewardId, rewardDescription: d.description }) : '';
    },
    async exportPng({ format = 'original', personalise = false } = {}) {
      const data = api2.voucherData({ personalise });
      const d = api2.view().detail;
      if (!data || !d) return null;
      return { blob: await png(data, { format, doc }), name: exportFileName(d.id, format), data };
    },
    async savePng({ format = 'original', personalise = false } = {}) {
      if (s.sharing.busy) return { status: 'busy' };
      s.sharing = { ...s.sharing, busy: true, message: null }; changed();
      let result;
      try {
        const out = await api2.exportPng({ format, personalise });
        result = out ? save(out.blob, out.name, { doc }) : { status: 'error' };
        s.sharing = { ...s.sharing, busy: false, message: result.status === 'saved' ? 'Saved to your device.' : 'The image could not be created.' };
      } catch {
        result = { status: 'error' };
        s.sharing = { ...s.sharing, busy: false, message: 'The image could not be created, so nothing was saved. Please try again.' };
      }
      changed();
      return result;
    },
    async shareCard() {
      if (s.sharing.busy) return { status: 'busy' };
      s.sharing = { ...s.sharing, busy: true, message: null }; changed();
      let result;
      try {
        const out = await api2.exportPng({ format: s.sharing.format, personalise: s.sharing.personalise });
        const d = api2.view().detail;
        result = out ? await shareFn(out.blob, { name: out.name, title: `${d.name} from Elysium`, text: api2.message() }) : { status: 'error' };
      } catch { result = { status: 'error', message: 'The image could not be created, so nothing was shared.' }; }
      // A cancelled share sheet shows nothing and changes nothing.
      const message = { shared: 'Shared.', unsupported: 'Sharing is not available here. Use Save PNG, then share the image yourself.', error: result.message ?? 'The image could not be shared.' }[result.status] ?? null;
      s.sharing = { ...s.sharing, busy: false, message };
      changed();
      return result;
    },
    async copyMessage() {
      const result = await copy(api2.message());
      s.sharing = { ...s.sharing, message: { copied: 'Message copied.', unsupported: 'Copying is not available here. Select the message text instead.', error: 'The message could not be copied.' }[result.status] ?? null };
      changed();
      return result;
    },
    reset() { s.filter = 'all'; s.selectedId = null; s.confirming = false; s.error = null; s.notice = null; s.sharing = { open: false, format: 'story', personalise: false, busy: false, message: null }; },
  };
  return api2;
}
