import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'node:fs';

function readTestEnvironment() {
  const values = {};
  if (existsSync('.env.test')) {
    for (const line of readFileSync('.env.test', 'utf8').split(/\r?\n/)) {
      const match = line.trim().match(/^(SUPABASE_URL|SUPABASE_ANON_KEY)=(.*)$/);
      if (match) values[match[1]] = match[2].trim().replace(/^['"]|['"]$/g, '');
    }
  }
  return {
    SUPABASE_URL: process.env.SUPABASE_URL || values.SUPABASE_URL,
    SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || values.SUPABASE_ANON_KEY,
  };
}

const APPROVED_HOSTED_HOSTNAME = 'dqzzmdwimuwdtpfpwhcp.supabase.co';
const LOCAL_HOSTNAMES = ['localhost', '127.0.0.1', '::1', '[::1]'];

function isApprovedTarget(url) {
  if (typeof url !== 'string') return false;
  const schemeEnd = url.indexOf('://');
  if (schemeEnd !== -1) {
    const authority = url.slice(schemeEnd + 3).split(/[/?#]/, 1)[0];
    if (authority.includes('@')) return false;
  }
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.username !== '' || parsed.password !== '') return false;
  if (parsed.search !== '' || parsed.hash !== '') return false;
  if (parsed.protocol === 'http:') return LOCAL_HOSTNAMES.includes(parsed.hostname);
  return parsed.protocol === 'https:' && parsed.hostname === APPROVED_HOSTED_HOSTNAME &&
    parsed.port === '' && (parsed.pathname === '/' || parsed.pathname === '');
}

const env = readTestEnvironment();
const configured = Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY &&
  !env.SUPABASE_URL.includes('your-') && !env.SUPABASE_ANON_KEY.includes('your-') &&
  isApprovedTarget(env.SUPABASE_URL));
const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
const makeClient = () => createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, options);
const first = (data) => Array.isArray(data) ? data[0] : data;
const ok = (result, label) => {
  assert.ifError(result.error && new Error(`${label}: ${result.error.message}`));
  return result.data;
};
const fails = (result, pattern, label) => {
  assert.ok(result.error, `${label} must fail`);
  assert.match(result.error.message, pattern, label);
};

let clients;
after(async () => {
  if (!clients) return;
  await Promise.allSettled(clients.map((client) => client.auth.signOut()));
});

// **Validates: owner-scoped public snapshot, opaque token privacy and read-only gallery boundary**
test('Layer A public snapshots use fresh data and expose only the owner voucher list', { skip: !configured ? 'no approved target and public anon key' : false }, async () => {
  const owner = makeClient();
  const partner = makeClient();
  const nonMember = makeClient();
  const publicReader = makeClient();
  clients = [owner, partner, nonMember, publicReader];
  for (const client of [owner, partner, nonMember]) {
    const session = await client.auth.signInAnonymously();
    assert.ifError(session.error);
    assert.ok(session.data.session?.user?.id);
  }

  const created = first(ok(await owner.rpc('create_room'), 'create_room'));
  assert.match(created.invite_token, /^[0-9a-f]{32}$/);
  const roomId = created.room_id;
  ok(await partner.rpc('join_room', { p_token: created.invite_token }), 'join_room');

  // One discovered treasure creates two independent entitlements. The owner snapshot must contain one.
  ok(await owner.rpc('elysium_discover', {
    p_room_id: roomId,
    p_treasure_id: 'magical_mushroom',
  }), 'elysium_discover');
  const entitlements = ok(await owner.from('elysium_entitlements').select('*').eq('room_id', roomId), 'read entitlements');
  const ownerUser = (await owner.auth.getUser()).data.user;
  assert.ok(ownerUser);
  const own = entitlements.find((row) => row.owner_user_id === ownerUser.id);
  const partnerEntitlement = entitlements.find((row) => row.owner_user_id !== ownerUser.id);
  assert.ok(own);
  assert.ok(partnerEntitlement);
  assert.equal(own.status, 'available');
  assert.equal(partnerEntitlement.status, 'available');

  const createdSnapshot = first(ok(await owner.rpc('create_elysium_public_snapshot', { p_room_id: roomId }), 'create snapshot'));
  assert.ok(createdSnapshot.snapshot_id);
  assert.match(createdSnapshot.access_token, /^[0-9a-f]{32}$/);
  assert.notEqual(createdSnapshot.access_token, roomId);

  const snapshotTableRead = await owner.from('elysium_public_snapshots').select('*').eq('id', createdSnapshot.snapshot_id);
  assert.ok(snapshotTableRead.error, 'snapshot table is not client-readable');

  const readArgs = { p_token: createdSnapshot.access_token };
  const publicPayload = ok(await publicReader.rpc('read_elysium_public_snapshot', readArgs), 'anonymous public read');
  const nonMemberPayload = ok(await nonMember.rpc('read_elysium_public_snapshot', readArgs), 'non-member public read');
  assert.deepEqual(nonMemberPayload, publicPayload);
  assert.equal(publicPayload.version, 1);
  assert.equal(publicPayload.vouchers.length, 1, 'undiscovered treasures and partner entitlement are excluded');
  assert.deepEqual(Object.keys(publicPayload.vouchers[0]).sort(), ['discovered_at', 'reward_id', 'status', 'treasure_id']);
  assert.equal(publicPayload.vouchers[0].treasure_id, 'magical_mushroom');
  assert.equal(publicPayload.vouchers[0].status, 'available');
  assert.equal('room_id' in publicPayload, false);
  assert.equal('owner_user_id' in publicPayload, false);
  assert.equal('token_hash' in publicPayload, false);
  assert.equal('entitlement_id' in publicPayload.vouchers[0], false);

  // Reading a public link cannot reach the room or redemption surface.
  const publicEntitlements = await publicReader.from('elysium_entitlements').select('*').eq('room_id', roomId);
  assert.ok(publicEntitlements.error, 'anonymous reader cannot query entitlements');
  fails(await publicReader.rpc('elysium_request', {
    p_room_id: roomId,
    p_entitlement_id: own.id,
  }), /permission denied|not_member/i, 'public reader redemption RPC');
  const before = ok(await owner.from('elysium_entitlements').select('id,status').in('id', [own.id, partnerEntitlement.id]), 'status before revoke');
  assert.deepEqual(before.map((row) => row.status).sort(), ['available', 'available']);

  fails(await partner.rpc('revoke_elysium_public_snapshot', { p_snapshot_id: createdSnapshot.snapshot_id }), /snapshot_not_found/, 'non-owner revoke');
  assert.equal(ok(await owner.rpc('revoke_elysium_public_snapshot', { p_snapshot_id: createdSnapshot.snapshot_id }), 'owner revoke'), true);
  const after = ok(await owner.from('elysium_entitlements').select('id,status').in('id', [own.id, partnerEntitlement.id]), 'status after revoke');
  assert.deepEqual(after.map((row) => row.status).sort(), ['available', 'available'], 'snapshot revoke does not alter redemption status');

  for (const [label, token] of [
    ['malformed token', 'not-a-token'],
    ['unknown token', '0123456789abcdef0123456789abcdef'],
    ['revoked token', createdSnapshot.access_token],
  ]) {
    fails(await publicReader.rpc('read_elysium_public_snapshot', { p_token: token }), /invalid_snapshot/, label);
  }
});
