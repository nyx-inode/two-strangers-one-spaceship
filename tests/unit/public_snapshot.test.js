import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeDocument, allNodes } from './fake-dom.js';
import { buildPublicGallery, snapshotVouchers, SNAPSHOT_TOKEN } from '../../js/elysium/public_gallery.js';
import { parseRoute, isGalleryRoute } from '../../js/route.js';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const doc = makeDocument();
globalThis.document = doc;
const snapshot = {
  version: 1,
  vouchers: [
    { treasure_id: 'babel_pearl', reward_id: '03', status: 'available', discovered_at: '2026-03-01T10:00:00Z' },
    { treasure_id: 'whispering_seed', reward_id: '31', status: 'redeemed', discovered_at: '2026-03-02T10:00:00Z' },
  ],
};
const nodes = (root) => allNodes(root);

// **Validates: SD-14 public snapshot boundary and read-only token gallery**
test('public snapshot payload keeps only valid individual vouchers and rejects unsafe rows', () => {
  const result = snapshotVouchers({ vouchers: [...snapshot.vouchers, { treasure_id: 'unknown', reward_id: '03', status: 'available' }, { treasure_id: 'babel_pearl', reward_id: '03', status: 'secret' }] });
  assert.deepEqual(result.map((item) => item.artifactId), ['babel_pearl', 'whispering_seed']);
  assert.equal(result[0].artifactName, 'Babel Pearl');
  assert.equal(result[0].displayNames, undefined);
  assert.deepEqual(snapshotVouchers({ vouchers: null }), []);
});

test('gallery route renders individual voucher canvases without room or redemption controls', () => {
  const root = buildPublicGallery(snapshot);
  assert.equal(root.getAttribute('id'), 'public-gallery');
  assert.equal(nodes(root).filter((node) => node.tagName === 'CANVAS').length, 2);
  assert.equal(nodes(root).some((node) => node.tagName === 'BUTTON'), false);
  assert.equal(nodes(root).some((node) => /redeem|room/i.test(node.getAttribute?.('id') ?? '')), false);
});

test('gallery route accepts only token-shaped links and never becomes a room route', () => {
  const token = '0123456789abcdef0123456789abcdef';
  assert.equal(SNAPSHOT_TOKEN.test(token), true);
  assert.equal(SNAPSHOT_TOKEN.test('too-short'), false);
  assert.deepEqual(parseRoute(`#/gallery/${token}`), { name: 'gallery', param: token });
  assert.equal(isGalleryRoute(`#/gallery/${token}`), true);
  assert.equal(parseRoute('#/room/abc/gallery/token').name, 'notfound');
});

test('snapshot SQL is unapplied, token-hashed, owner-scoped, and read-only publicly', () => {
  const sql = read('sql/07_elysium_public_snapshots.sql');
  assert.match(sql, /UNAPPLIED MIGRATION/);
  assert.match(sql, /gen_random_bytes\(16\)/);
  assert.match(sql, /digest\(v_token, 'sha256'\)/);
  assert.match(sql, /owner_user_id = auth\.uid\(\)/);
  assert.match(sql, /revoke all on table public\.elysium_public_snapshots from public, anon, authenticated/);
  assert.match(sql, /grant execute on function public\.read_elysium_public_snapshot\(text\) to anon, authenticated/);
  assert.match(sql, /grant execute on function public\.create_elysium_public_snapshot\(uuid\) to authenticated/);
  assert.match(sql, /grant execute on function public\.revoke_elysium_public_snapshot\(uuid\) to authenticated/);
  assert.doesNotMatch(sql, /grant (select|insert|update|delete).*elysium_public_snapshots.*(anon|authenticated)/is);
  assert.match(sql, /'treasure_id'/);
  assert.match(sql, /'reward_id'/);
  assert.doesNotMatch(sql, /'room_id'\s*,\s*e\.room_id/);
  assert.doesNotMatch(sql, /elysium_(request|respond|cancel|fulfil)/);
});

test('public gallery loading calls the token read RPC without starting a room session', () => {
  const api = read('js/api.js');
  const main = read('js/main.js');
  assert.match(api, /createPublicSnapshot = \(roomId\) => rpc\('create_elysium_public_snapshot'/);
  assert.match(api, /revokePublicSnapshot = \(snapshotId\) => rpc\('revoke_elysium_public_snapshot'/);
  assert.match(api, /readPublicSnapshot = \(token\) => rpc\('read_elysium_public_snapshot'/);
  assert.match(main, /loadPublicGallery\(route, routeGeneration\)/);
  assert.match(main, /if \(route\.name === 'gallery'\)/);
  const galleryBranch = main.slice(main.indexOf('async function loadPublicGallery'), main.indexOf('async function loadJoin'));
  assert.doesNotMatch(galleryBranch, /startSession|createRoomSync|requestRedemption|respondToRedemption|fulfilRedemption|cancelRedemption/);
});
