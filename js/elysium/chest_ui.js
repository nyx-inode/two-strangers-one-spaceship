// SD-14 13.3 step 3: DOM builders for "Your Elysium Treasures". Thin: every decision lives in chest_view.js and collection.js.
// Plain text only (el() uses textContent), handlers through on(), stable ids so mount() keeps focus and the voucher canvases.
import { el, on } from '../render.js';
import { buildChestEmblem } from '../art/treasure_art.js';
import { artFor } from '../treasure_chest_ui.js';
import { FILTERS, REDEMPTION_NOTE, RESPONSES } from './chest_view.js';
import { SHARE_FORMATS } from './share.js';
import { renderVoucher } from '../vouchers/voucher_render.js';

export const TREASURES_TITLE = 'Your Elysium Treasures';

/** Entry button used on the journal and revisit screens. */
export function buildChestEntry(onOpen, label = 'Open your Elysium Treasures') {
  const button = el('button', label, { type: 'button', id: 'open-treasures', class: 'treasures-entry' });
  on(button, 'click', () => onOpen());
  return button;
}

function bulkExportActions(view, h) {
  const count = view.progress.count;
  const row = el('div', undefined, { class: 'treasure-bulk-actions', role: 'group', 'aria-label': 'Download individual treasure vouchers' });
  const download = el('button', 'Download All Treasures', { type: 'button', id: 'download-all-treasures', class: 'treasure-button' });
  download.disabled = count === 0 || view.state.bulk?.busy;
  on(download, 'click', () => h.onOpenBulk('zip'));
  row.append(download);
  return row;
}

function bulkExportDialog(view, h) {
  const b = view.state.bulk;
  const dialog = el('section', undefined, { id: 'bulk-export-dialog', class: 'treasure-bulk-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'bulk-export-title', tabindex: '-1' });
  const format = el('select', undefined, { id: 'bulk-export-format', class: 'treasure-input', 'aria-label': 'Voucher image format' });
  for (const f of SHARE_FORMATS) format.append(el('option', f.label, { value: f.id, ...(f.id === b.format ? { selected: 'selected' } : {}) }));
  format.disabled = b.busy;
  on(format, 'change', (event) => h.onBulkFormat(event.currentTarget.value));
  const formatLabel = el('label', undefined, { class: 'treasure-field' });
  formatLabel.append(el('span', 'Image format'), format);
  const confirm = el('button', 'Download ZIP', { type: 'button', id: 'bulk-export-confirm', class: 'treasure-button is-primary' });
  confirm.disabled = b.busy;
  on(confirm, 'click', () => h.onBulkExport());
  const cancel = el('button', 'Cancel', { type: 'button', id: 'bulk-export-cancel', class: 'treasure-button' });
  cancel.disabled = b.busy;
  on(cancel, 'click', () => h.onCloseBulk());
  on(dialog, 'keydown', (event) => { if (event.key === 'Escape' && !b.busy) { event.preventDefault(); h.onCloseBulk(); } });
  dialog.append(
    el('h4', b.mode === 'zip' ? 'Download individual vouchers' : 'Save individual vouchers', { id: 'bulk-export-title' }),
    el('p', `This exports ${view.progress.count} individual voucher${view.progress.count === 1 ? '' : 's'} using the existing reward-card renderer. Redemption status is unchanged.`, { class: 'treasure-small' }),
    formatLabel,
  );
  const actions = el('div', undefined, { class: 'treasure-actions' });
  actions.append(confirm, cancel);
  dialog.append(actions);
  if (b.message) dialog.append(el('p', b.message, { id: 'bulk-export-message', class: 'treasure-note', role: 'status' }));
  return dialog;
}

function responseButtons(h, treasureId, busy, idPrefix) {
  const row = el('div', undefined, { class: 'treasure-actions', role: 'group', 'aria-label': 'Respond to the request' });
  for (const r of RESPONSES) {
    const b = el('button', r.label, { type: 'button', id: `${idPrefix}-${r.id}`, class: `treasure-button${r.primary ? ' is-primary' : ''}` });
    b.disabled = busy;
    on(b, 'click', () => h.onRespond(treasureId, r.action));
    row.append(b);
  }
  return row;
}
/** Gentle notice for a request the partner has made. Also used on the room screen outside the chest. */
export function buildIncoming(item, h, { busy = false, idPrefix = 'incoming' } = {}) {
  const box = el('section', undefined, { class: 'treasure-incoming', id: `${idPrefix}-${item.treasureId}`, role: 'status' });
  box.append(el('p', `${item.text}.`, { class: 'treasure-incoming-text' }));
  if (item.deferred) box.append(el('p', 'You said not right now. It is still waiting for you.', { class: 'treasure-small' }));
  box.append(responseButtons(h, item.treasureId, busy, `${idPrefix}-${item.treasureId}`));
  return box;
}
/** Banner for the cockpit and revisit screens: one line and a way into the chest. */
export function buildIncomingBanner(items, onOpen) {
  const first = items[0];
  const box = el('section', undefined, { id: 'treasure-incoming-banner', class: 'treasure-banner', role: 'status', 'aria-live': 'polite', 'data-request-id': first.entitlementId ?? first.treasureId });
  box.append(el('p', items.length > 1 ? `${first.text}, and ${items.length - 1} more.` : `${first.text}.`));
  const open = el('button', 'Open Treasure Chest', { type: 'button', id: 'treasure-banner-open', class: 'treasure-button is-primary' });
  on(open, 'click', () => onOpen(first.treasureId));
  box.append(open);
  return box;
}

function card(c, h) {
  const li = el('li', undefined, { class: 'treasure-item', id: `treasure-item-${c.key}` });
  if (!c.discovered) {
    const slot = el('div', undefined, { class: 'treasure-card is-empty', role: 'img', 'aria-label': c.label });
    slot.append(el('span', String(c.index), { class: 'treasure-number', 'aria-hidden': 'true' }));
    li.append(slot);
    return li;
  }
  const b = el('button', undefined, { type: 'button', id: `treasure-card-${c.id}`, class: `treasure-card status-${c.status}`, 'aria-label': c.label });
  b.append(el('span', undefined, { class: 'treasure-art', 'aria-hidden': 'true' }));
  b.append(el('strong', c.name, { class: 'treasure-name' }), el('span', c.rewardTitle, { class: 'treasure-favour' }), el('span', c.statusLabel, { class: 'treasure-status' }));
  on(b, 'click', () => h.onSelect(c.id));
  li.append(b);
  return li;
}

function statusRow(label, side) {
  const row = el('p', undefined, { class: 'treasure-side' });
  row.append(el('span', `${label}: `, { class: 'treasure-side-label' }), el('strong', side ? side.label : 'Not available', { class: `treasure-side-status status-${side?.status ?? 'none'}` }));
  if (side?.deferred) row.append(el('span', ' (not right now)', { class: 'treasure-small' }));
  return row;
}
function confirmBox(d, h, busy) {
  const box = el('section', undefined, { id: 'redeem-confirm', class: 'treasure-confirm', role: 'group', 'aria-labelledby': 'redeem-confirm-title' });
  box.append(
    el('h4', `Ask your ${d.partnerRoleName} for this favour?`, { id: 'redeem-confirm-title' }),
    el('p', d.rewardTitle, { class: 'treasure-confirm-title' }),
    el('p', d.description),
  );
  if (d.note) box.append(el('p', d.note, { class: 'treasure-small' }));
  box.append(el('p', `Valid: ${d.validity}`, { class: 'treasure-small' }), el('p', REDEMPTION_NOTE, { id: 'redeem-note', class: 'treasure-small' }));
  const row = el('div', undefined, { class: 'treasure-actions' });
  const yes = el('button', busy ? 'Sending…' : 'Send the request', { type: 'button', id: 'redeem-confirm-yes', class: 'treasure-button is-primary' });
  yes.disabled = busy;
  on(yes, 'click', () => h.onConfirmRedeem());
  const no = el('button', 'Not yet', { type: 'button', id: 'redeem-confirm-no', class: 'treasure-button' });
  no.disabled = busy;
  on(no, 'click', () => h.onCancelConfirm());
  row.append(yes, no);
  box.append(row);
  return box;
}
function sharePanel(d, view, h) {
  const sh = view.state.sharing;
  const box = el('section', undefined, { id: 'share-panel', class: 'treasure-share', role: 'group', 'aria-labelledby': 'share-title' });
  box.append(el('h4', 'Share Reward Card', { id: 'share-title' }));
  const fmt = el('select', undefined, { id: 'share-format', class: 'treasure-input', 'aria-label': 'Image format' });
  for (const f of SHARE_FORMATS) fmt.append(el('option', f.label, { value: f.id, ...(f.id === sh.format ? { selected: 'selected' } : {}) }));
  on(fmt, 'change', (e) => h.onFormat(e.currentTarget.value));
  const label = el('label', undefined, { class: 'treasure-field' });
  label.append(el('span', 'Format'), fmt);
  const stage = el('div', undefined, { class: 'treasure-share-stage' });
  stage.append(el('canvas', undefined, { id: 'share-canvas', class: `treasure-canvas format-${sh.format}`, role: 'img', 'aria-label': `Preview of the reward card, ${sh.format} format` }));
  const row = el('div', undefined, { class: 'treasure-actions' });
  const mk = (id, text, fn, primary) => {
    const b = el('button', text, { type: 'button', id, class: `treasure-button${primary ? ' is-primary' : ''}` });
    b.disabled = sh.busy;
    on(b, 'click', fn);
    return b;
  };
  row.append(mk('share-send', 'Share', () => h.onShare(), true), mk('share-save', 'Save PNG', () => h.onSave(true)), mk('share-copy', 'Copy Message', () => h.onCopy()), mk('share-close', 'Close', () => h.onCloseShare()));
  box.append(label, stage, row);
  if (sh.message) box.append(el('p', sh.message, { id: 'share-message', class: 'treasure-note', role: 'status' }));
  return box;
}
function detailView(view, h, doc) {
  const d = view.detail;
  const st = view.state;
  const box = el('div', undefined, { id: 'treasure-detail', class: 'treasure-detail' });
  const back = el('button', 'Return to Treasure Chest', { type: 'button', id: 'treasure-return', class: 'treasure-button' });
  on(back, 'click', () => h.onBack());
  box.append(back, el('h4', d.name, { id: 'treasure-detail-name', class: 'treasure-detail-name', tabindex: '-1' }));
  const art = el('div', undefined, { class: 'treasure-voucher' });
  art.append(el('canvas', undefined, { id: 'treasure-voucher', class: 'treasure-canvas', role: 'img', 'aria-label': `${d.name} reward card: ${d.rewardTitle}. ${d.mine?.label ?? ''}` }));
  box.append(art);
  box.append(el('p', d.rewardTitle, { class: 'treasure-confirm-title' }), el('p', d.description, { class: 'treasure-desc' }));
  if (d.note) box.append(el('p', d.note, { class: 'treasure-small' }));
  box.append(el('p', `Validity: ${d.validity}`, { id: 'treasure-validity' }));
  const sides = el('div', undefined, { class: 'treasure-sides' });
  sides.append(statusRow('Your favour', d.mine), statusRow(`Your ${d.partnerRoleName}'s favour`, d.partner));
  if (d.mine?.fulfilment) sides.append(el('p', `Fulfilment: ${d.mine.fulfilment}`, { id: 'treasure-fulfilment', class: 'treasure-small' }));
  box.append(sides);
  if (st.error) box.append(el('p', st.error, { id: 'treasure-error', class: 'treasure-error', role: 'alert' }));
  else if (st.notice) box.append(el('p', st.notice, { id: 'treasure-notice', class: 'treasure-note', role: 'status' }));
  if (st.confirming && d.canRedeem) box.append(confirmBox(d, h, st.busy));
  if (d.canRespond) {
    box.append(buildIncoming({ treasureId: d.id, text: `Your ${d.partnerRoleName} has summoned ${d.partner ? d.rewardTitle : ''}`, deferred: d.partner?.deferred }, h, { busy: st.busy, idPrefix: 'detail-incoming' }));
  }
  const actions = el('div', undefined, { class: 'treasure-actions', role: 'group', 'aria-label': 'Favour actions' });
  const add = (id, text, fn, { disabled = false, primary = false } = {}) => {
    const b = el('button', text, { type: 'button', id, class: `treasure-button${primary ? ' is-primary' : ''}` });
    b.disabled = disabled || st.busy;
    on(b, 'click', fn);
    actions.append(b);
  };
  if (d.mine?.rawStatus === 'available' || d.mine?.status === 'expired') add('redeem-favour', 'Redeem Favour', () => h.onAskRedeem(), { disabled: !d.canRedeem, primary: true });
  if (d.canCancel) add('redeem-cancel', 'Cancel request', () => h.onCancelRequest());
  if (d.canFulfil) add('redeem-fulfil', 'Mark as fulfilled', () => h.onFulfil(), { primary: true });
  add('share-open', 'Share Reward Card', () => h.onOpenShare());
  add('save-png', 'Save PNG', () => h.onSave(false));
  box.append(actions);
  if (!d.canRedeem && d.redeemDisabledReason) box.append(el('p', d.redeemDisabledReason, { id: 'redeem-disabled-reason', class: 'treasure-small' }));
  if (!st.sharing.open && st.sharing.message) box.append(el('p', st.sharing.message, { id: 'save-message', class: 'treasure-note', role: 'status' }));
  if (st.sharing.open) box.append(sharePanel(d, view, h));
  return box;
}

/**
 * view: collection.view(); h: handlers.
 */
export function buildCollection(doc, view, h, { unavailable = false } = {}) {
  const box = el('section', undefined, { id: 'elysium-treasures', class: 'treasure-collection', 'aria-labelledby': 'treasures-title' });
  const head = el('div', undefined, { class: 'treasure-head' });
  const emblem = el('div', undefined, { class: 'treasure-emblem', 'aria-hidden': 'true' });
  emblem.append(buildChestEmblem(doc));
  const text = el('div', undefined, { class: 'treasure-head-text' });
  text.append(
    el('h3', TREASURES_TITLE, { id: 'treasures-title', class: 'treasure-title' }),
    el('p', view.progress.label, { id: 'treasures-progress', class: 'treasure-progress', 'aria-label': `${view.progress.count} of ${view.progress.total} treasures discovered` }),
  );
  head.append(emblem, text);
  box.append(head, bulkExportActions(view, h));
  if (view.state.bulk?.open) box.append(bulkExportDialog(view, h));
  if (unavailable) box.append(el('p', 'The treasure vault is not connected to this ship yet. Finds are kept on this page until it answers.', { id: 'treasures-unavailable', class: 'treasure-note', role: 'status' }));
  if (view.detail) {
    box.append(detailView(view, h, doc));
  } else {
    for (const item of view.incoming) box.append(buildIncoming(item, h, { busy: view.state.busy }));
    if (view.state.error) box.append(el('p', view.state.error, { id: 'treasure-error', class: 'treasure-error', role: 'alert' }));
    const bar = el('div', undefined, { class: 'treasure-filters', role: 'group', 'aria-label': 'Filter treasures' });
    for (const f of FILTERS) {
      const b = el('button', `${f.label} (${view.counts[f.id]})`, { type: 'button', id: `treasure-filter-${f.id}`, class: `treasure-filter${view.filter === f.id ? ' is-active' : ''}`, 'aria-pressed': view.filter === f.id ? 'true' : 'false' });
      on(b, 'click', () => h.onFilter(f.id));
      bar.append(b);
    }
    box.append(bar);
    const list = el('ul', undefined, { class: 'treasure-grid', id: 'treasure-grid' });
    for (const c of view.visible) list.append(card(c, h));
    if (!view.visible.length) list.append(el('li', 'Nothing here yet.', { class: 'treasure-empty' }));
    box.append(list);
  }
  return box;
}

/** Fills the card thumbnails with the existing treasure artwork (sprites and SVG art are built per card). Idempotent. */
export function paintCardArt(doc, view) {
  for (const c of view.visible) {
    if (!c.discovered) continue;
    const slot = doc.getElementById(`treasure-card-${c.id}`)?.querySelector?.('.treasure-art');
    if (slot && !slot.firstChild) slot.append(artFor(c.id, 'collection', doc));
  }
}
const keyOf = (o) => JSON.stringify(o);
// mount() removes attributes it did not build, so the paint key lives here and data-state is re-applied after each mount.
const painted = new WeakMap();
async function paintCanvas(canvas, data, format, key) {
  if (!canvas) return;
  const prev = painted.get(canvas);
  if (prev?.key === key) { canvas.setAttribute('data-state', prev.state); return; }
  const entry = { key, state: 'rendering' };
  painted.set(canvas, entry);
  canvas.setAttribute('data-state', 'rendering');
  try {
    const result = await renderVoucher(canvas, data, { format, scale: 2 });
    if (painted.get(canvas) !== entry) return;
    entry.state = result.ok ? 'ready' : 'error';
  } catch { entry.state = 'error'; }
  canvas.setAttribute('data-state', entry.state);
}
/** Draws the detail voucher and its optional share preview after a mount. Skipped when nothing about the card changed. */
export function paintVouchers(doc, collection) {
  const view = collection.view();
  if (!view.detail) return Promise.resolve();
  const jobs = [];
  const base = collection.voucherData();
  jobs.push(paintCanvas(doc.getElementById('treasure-voucher'), base, 'original', keyOf({ a: view.detail.id, s: view.detail.mine?.status, v: view.detail.validity, f: 'original' })));
  if (view.state.sharing.open) {
    const sh = view.state.sharing;
    const data = collection.voucherData();
    jobs.push(paintCanvas(doc.getElementById('share-canvas'), data, sh.format, keyOf({ a: view.detail.id, s: view.detail.mine?.status, v: view.detail.validity, f: sh.format })));
  }
  return Promise.all(jobs);
}
