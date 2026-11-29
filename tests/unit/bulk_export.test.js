import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDocument, allNodes } from './fake-dom.js';
import { REWARDS } from '../../js/content/rewards.js';
import { buildBulkVoucherData, bulkZipName, voucherPngName, zipBlob, zipBytes } from '../../js/vouchers/bulk_export.js';
import { shareBlob } from '../../js/elysium/share.js';
import { buildCollection } from '../../js/elysium/chest_ui.js';
import { createCollection } from '../../js/elysium/collection.js';

const doc = makeDocument();
globalThis.document = doc;
const byId = (root, id) => allNodes(root).find((node) => node.getAttribute?.('id') === id);
const reward = REWARDS.find((item) => item.id === '31');
const states = [
  {
    id: 'whispering_seed', name: 'Whispering Seed', mission: 5, discovered: true, discoveredAt: '2026-03-01T10:00:00.000Z', rewardId: '31', reward,
    mine: { status: 'requested', displayStatus: 'requested' }, partner: { status: 'available', displayStatus: 'available' },
  },
  { id: 'babel_pearl', name: 'Babel Pearl', mission: 2, discovered: false, discoveredAt: null, rewardId: null, reward: null, mine: null, partner: null },
];
const viewFor = (bulk = { open: false, mode: 'zip', format: 'original', busy: false, message: null }) => ({
  role: 'captain', progress: { count: 1, total: 9, label: '1 / 9' }, cards: [], visible: [], counts: {}, filter: 'all', detail: null, incoming: [],
  state: { bulk },
});
const handlerSet = (overrides = {}) => ({
  onFilter() {}, onSelect() {}, onBack() {}, onAskRedeem() {}, onCancelConfirm() {}, onConfirmRedeem() {}, onCancelRequest() {}, onFulfil() {},
  onRespond() {}, onOpenShare() {}, onCloseShare() {}, onFormat() {}, onShare() {}, onSave() {}, onCopy() {},
  onOpenBulk() {}, onCloseBulk() {}, onBulkFormat() {}, onBulkExport() {}, ...overrides,
});

function read16(bytes, at) { return bytes[at] | (bytes[at + 1] << 8); }
function read32(bytes, at) { return (bytes[at] | (bytes[at + 1] << 8) | (bytes[at + 2] << 16) | (bytes[at + 3] << 24)) >>> 0; }
function parseStoredZip(bytes) {
  const end = bytes.length - 22;
  assert.equal(read32(bytes, end), 0x06054b50);
  const count = read16(bytes, end + 10);
  const directorySize = read32(bytes, end + 12);
  const directoryOffset = read32(bytes, end + 16);
  assert.equal(directoryOffset + directorySize, end);
  const result = [];
  let at = directoryOffset;
  for (let i = 0; i < count; i += 1) {
    assert.equal(read32(bytes, at), 0x02014b50);
    const nameLength = read16(bytes, at + 28);
    const extraLength = read16(bytes, at + 30);
    const commentLength = read16(bytes, at + 32);
    const size = read32(bytes, at + 24);
    const offset = read32(bytes, at + 42);
    const name = new TextDecoder().decode(bytes.slice(at + 46, at + 46 + nameLength));
    const localNameLength = read16(bytes, offset + 26);
    const localExtraLength = read16(bytes, offset + 28);
    const start = offset + 30 + localNameLength + localExtraLength;
    result.push({ name, data: bytes.slice(start, start + size) });
    at += 46 + nameLength + extraLength + commentLength;
  }
  return result;
}

test('bulk data includes discovered own vouchers only and keeps the renderer contract whitelisted', () => {
  const input = JSON.parse(JSON.stringify(states));
  const data = buildBulkVoucherData(states, { now: '2026-03-02T10:00:00.000Z' });
  assert.equal(data.length, 1);
  assert.deepEqual(data.map((item) => item.artifactId), ['whispering_seed']);
  assert.equal(data[0].status, 'requested');
  assert.equal(data[0].data.displayNames, null);
  assert.equal(data[0].data.roomId, undefined);
  assert.deepEqual(states, input);
  assert.equal(voucherPngName('whispering_seed', 'bogus'), 'elysium-whispering_seed-original.png');
  assert.equal(bulkZipName('feed'), 'elysium-treasure-vouchers-feed.zip');
});

test('store ZIP writer emits a deterministic readable archive with UTF-8 names and no duplicate or unsafe paths', () => {
  const bytes = zipBytes([
    { name: 'one.png', data: Uint8Array.from([1, 2, 3]) },
    { name: 'two-é.png', data: new TextEncoder().encode('hello') },
  ]);
  const files = parseStoredZip(bytes);
  assert.deepEqual(files.map((file) => file.name), ['one.png', 'two-é.png']);
  assert.deepEqual([...files[0].data], [1, 2, 3]);
  assert.equal(new TextDecoder().decode(files[1].data), 'hello');
  assert.throws(() => zipBytes([{ name: 'one.png', data: new Uint8Array() }, { name: 'one.png', data: new Uint8Array() }]), /duplicate/);
  assert.throws(() => zipBytes([{ name: '../secret.png', data: new Uint8Array() }]), /unsafe/);
  const blob = zipBlob([{ name: 'voucher.png', data: Uint8Array.from([137, 80, 78, 71]) }]);
  assert.equal(blob.type, 'application/zip');
  assert.ok(blob.size > 22);
});

test('Treasure Chest keeps individual voucher ZIP download and removes collection/caption/role-label controls', () => {
  const opened = [];
  const root = buildCollection(doc, viewFor(), handlerSet({ onOpenBulk: (mode) => opened.push(mode) }));
  assert.equal(byId(root, 'download-all-treasures').textContent, 'Download All Treasures');
  assert.equal(byId(root, 'share-my-collection'), undefined);
  byId(root, 'download-all-treasures').fire('click');
  assert.deepEqual(opened, ['zip']);
  const dialog = buildCollection(doc, viewFor({ open: true, mode: 'zip', format: 'feed', busy: false, message: null }), handlerSet());
  assert.equal(byId(dialog, 'bulk-export-dialog').getAttribute('role'), 'dialog');
  assert.equal(byId(dialog, 'bulk-export-dialog').getAttribute('aria-modal'), 'true');
  assert.ok(allNodes(dialog).some((node) => node.tagName === 'OPTION' && node.getAttribute('value') === 'feed' && node.getAttribute('selected') === 'selected'));
  assert.equal(byId(dialog, 'bulk-export-confirm').textContent, 'Download ZIP');
  assert.doesNotMatch(allNodes(dialog).map((node) => node.textContent).join(' '), /role labels|Collection|Caption/);
});

test('bulk PNG and ZIP export render through the existing PNG hook and never call redemption APIs', async () => {
  const calls = [];
  const saved = [];
  const source = { states: () => states, reload: async () => { calls.push('reload'); } };
  const api = new Proxy({}, { get: () => () => { calls.push('api'); } });
  const c = createCollection({
    source, api, roomId: 'room-not-exported', getRole: () => 'captain', now: () => Date.parse('2026-03-02T10:00:00.000Z'), doc,
    share: {
      makePng: async () => new Blob([Uint8Array.from([137, 80, 78, 71])], { type: 'image/png' }),
      saveBlob: (blob, name) => { saved.push({ blob, name }); return { status: 'saved', name }; },
    },
  });
  c.openBulk('png');
  const png = await c.exportBulk();
  assert.equal(png.status, 'saved');
  assert.equal(png.count, 1);
  assert.equal(saved[0].name, 'elysium-whispering_seed-original.png');
  c.closeBulk(); c.openBulk('zip');
  const zip = await c.exportBulk();
  assert.equal(zip.status, 'saved');
  assert.equal(zip.count, 1);
  assert.equal(saved[1].name, 'elysium-treasure-vouchers-original.zip');
  assert.equal(saved[1].blob.type, 'application/zip');
  assert.deepEqual(calls, []);
});

test('individual voucher Web Share feature-detects support and treats AbortError as a silent cancellation', async () => {
  class FakeFile { constructor(parts, name, options) { this.name = name; this.type = options.type; } }
  const blob = new Blob([Uint8Array.from([137, 80, 78, 71])], { type: 'image/png' });
  const unsupported = await shareBlob(blob, { name: 'collection.png', nav: { canShare: () => false, share: async () => { throw new Error('must not open'); } }, FileCtor: FakeFile });
  assert.equal(unsupported.status, 'unsupported');
  const cancelled = await shareBlob(blob, { name: 'collection.png', nav: {
    canShare: () => true,
    share: async () => { throw Object.assign(new Error('closed'), { name: 'AbortError' }); },
  }, FileCtor: FakeFile });
  assert.equal(cancelled.status, 'cancelled');
});
