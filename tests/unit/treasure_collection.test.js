import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import fc from 'fast-check';
import { makeDocument, allNodes } from './fake-dom.js';
const doc = makeDocument();
globalThis.document = doc;
const { buildTreasureStates } = await import('../../js/elysium/treasure_state.js');
const V = await import('../../js/elysium/chest_view.js');
const { createCollection } = await import('../../js/elysium/collection.js');
const { createDiscovery } = await import('../../js/elysium/discovery.js');
const S = await import('../../js/elysium/share.js');
const { buildCollection, buildIncomingBanner } = await import('../../js/elysium/chest_ui.js');
const { assignRewards } = await import('../../js/content/reward_assignment.js');
const { SORTED_TREASURE_IDS } = await import('../../js/content/treasures.js');
const { computeEnding } = await import('../../js/content/endings.js');
const { parseRoute, isRoomRoute, isRevisitRoute, isTreasureRoute, isChestRoute, isGalleryRoute } = await import('../../js/route.js');
// **Validates: SD-14 13.3 step 3 (chest, redemption workflow, sharing, cockpit collectible removal, ending preservation)**
const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const text = (root) => allNodes(root).map((n) => n.textContent ?? '').join(' | ');
const byId = (root, id) => allNodes(root).find((n) => n.getAttribute?.('id') === id);

const ROOM = '11111111-2222-3333-4444-555555555555';
const CAP = 'u-captain'; const COP = 'u-copilot';
const NOW = Date.parse('2026-02-01T12:00:00.000Z');
const assigned = assignRewards({ adventureSeed: ROOM, treasureIds: [...SORTED_TREASURE_IDS] }).assignments;
const assignments = Object.entries(assigned).map(([treasure_id, reward_id]) => ({ room_id: ROOM, treasure_id, reward_id }));

/** Fake backend with the step 1 RPC semantics (owner/partner roles, idempotent repeats, decline/defer never consume, fulfil once). */
function fakeServer({ found = ['babel_pearl'], nowMs = () => NOW } = {}) {
  let seq = 0;
  const rows = { assignments, discoveries: [], entitlements: [] };
  const calls = [];
  const addTreasure = (id, at = '2026-01-20T00:00:00.000Z') => {
    rows.discoveries.push({ room_id: ROOM, treasure_id: id, discovered_by: CAP, discovered_at: at });
    for (const owner of [CAP, COP]) {
      rows.entitlements.push({ id: `e${seq += 1}`, room_id: ROOM, treasure_id: id, owner_user_id: owner, reward_id: assigned[id], status: 'available', redemption_deadline: null, requested_at: null, deferred_at: null, accepted_at: null, fulfilment_deadline: null, active_until: null, redeemed_at: null });
    }
  };
  found.forEach((id) => addTreasure(id));
  const err = (code, message) => Object.assign(new Error(message), { code });
  const get = (id) => rows.entitlements.find((e) => e.id === id) ?? (() => { throw err('invalid_transition', 'Nothing like that in the log.'); })();
  const iso = () => new Date(nowMs()).toISOString();
  const as = (user) => ({
    read: async () => { calls.push(['read', user]); return JSON.parse(JSON.stringify(rows)); },
    discover: async () => ({}),
    request: async (room, id) => {
      calls.push(['request', user, id]);
      const e = get(id);
      if (e.owner_user_id !== user) throw err('not_owner', 'Only the owner can ask for this favour.');
      if (e.status === 'requested') return e;
      if (e.status !== 'available') throw err('invalid_transition', 'That favour cannot be requested right now.');
      if (e.redemption_deadline && nowMs() > Date.parse(e.redemption_deadline)) throw err('expired', 'That favour has expired.');
      Object.assign(e, { status: 'requested', requested_at: iso() });
      return e;
    },
    respond: async (room, id, action) => {
      calls.push(['respond', user, id, action]);
      const e = get(id);
      if (e.owner_user_id === user) throw err('not_copilot', 'Only the partner can answer that.');
      if (e.status !== 'requested') throw err('invalid_transition', 'There is no request to answer.');
      if (action === 'accept') Object.assign(e, { status: 'accepted', accepted_at: iso(), deferred_at: null });
      else if (action === 'decline') Object.assign(e, { status: 'available', requested_at: null, deferred_at: null });
      else e.deferred_at = iso();
      return e;
    },
    cancel: async (room, id) => {
      calls.push(['cancel', user, id]);
      const e = get(id);
      if (e.owner_user_id !== user) throw err('not_owner', 'Only the owner can withdraw that.');
      if (e.status === 'requested') Object.assign(e, { status: 'available', requested_at: null, deferred_at: null });
      return e;
    },
    fulfil: async (room, id) => {
      calls.push(['fulfil', user, id]);
      const e = get(id);
      if (e.owner_user_id !== user) throw err('not_owner', 'Only the owner can mark that.');
      if (e.status !== 'accepted') throw err('invalid_transition', 'That favour is not waiting to be fulfilled.');
      Object.assign(e, { status: 'redeemed', redeemed_at: iso() });
      return e;
    },
  });
  return { rows, calls, as, addTreasure };
}
function client(server, user, role, { share = {}, nowMs = () => NOW } = {}) {
  const api = server.as(user);
  let changes = 0;
  const discovery = createDiscovery({ api: { read: api.read, discover: api.discover }, roomId: ROOM, userId: user, getRoom: () => ({ status: 'completed', current_mission: 5 }), now: nowMs, onChange: () => { changes += 1; } });
  const collection = createCollection({ source: discovery, api, roomId: ROOM, getRole: () => role, now: nowMs, onChange: () => { changes += 1; }, share });
  return { discovery, collection, api, changes: () => changes };
}
async function ready(server, user, role, opts) {
  const c = client(server, user, role, opts);
  await c.discovery.refresh({ force: true });
  return c;
}

// ---- 1. chest view-model ----
test('progress is n / 9 and undiscovered slots expose only a number', () => {
  const server = fakeServer({ found: ['babel_pearl', 'whispering_seed'] });
  const states = buildTreasureStates({ rows: server.rows, userId: CAP, now: NOW });
  assert.equal(V.progress(states).label, '2 / 9');
  const cards = V.chestCards(states);
  assert.equal(cards.length, 9);
  for (const c of cards.filter((x) => !x.discovered)) {
    assert.deepEqual(Object.keys(c).sort(), ['discovered', 'id', 'index', 'key', 'label']);
    assert.match(c.label, /not discovered yet/);
    assert.equal(c.key.startsWith('slot-'), true, 'the key must not leak the treasure id');
  }
  const json = JSON.stringify(cards.filter((x) => !x.discovered));
  for (const t of states.filter((s) => !s.discovered)) assert.ok(!json.includes(t.name));
});
test('filters: all, ready, pending (requested or accepted), redeemed, expired; labels come from the entitlement state', () => {
  const server = fakeServer({ found: ['babel_pearl', 'confident_rock', 'whispering_seed', 'magical_mushroom', 'dramatic_lightbulb'] });
  const mine = (t) => server.rows.entitlements.find((e) => e.treasure_id === t && e.owner_user_id === CAP);
  mine('confident_rock').status = 'requested';
  Object.assign(mine('whispering_seed'), { status: 'redeemed', redeemed_at: '2026-01-25T00:00:00.000Z' });
  // Netflix pass (reward 11): discovered 40 days ago and never requested reads EXPIRED.
  server.rows.discoveries.find((d) => d.treasure_id === 'magical_mushroom').discovered_at = '2025-12-01T00:00:00.000Z';
  Object.assign(mine('dramatic_lightbulb'), { status: 'accepted' });
  const states = buildTreasureStates({ rows: server.rows, userId: CAP, now: NOW });
  const cards = V.chestCards(states);
  const ids = (f) => V.filterCards(cards, f).map((c) => c.id).sort();
  assert.deepEqual(ids('pending'), ['confident_rock', 'dramatic_lightbulb']);
  assert.deepEqual(ids('redeemed'), ['whispering_seed']);
  const mushroom = states.find((s) => s.id === 'magical_mushroom');
  if (mushroom.rewardId === '11') assert.deepEqual(ids('expired'), ['magical_mushroom']);
  assert.deepEqual(ids('ready').includes('babel_pearl'), true);
  const label = (id) => cards.find((c) => c.id === id).statusLabel;
  assert.equal(label('confident_rock'), 'REDEMPTION REQUESTED');
  assert.equal(label('dramatic_lightbulb'), 'ACCEPTED · AWAITING FULFILMENT');
  assert.equal(label('whispering_seed'), 'REDEEMED');
  assert.equal(label('babel_pearl'), 'READY TO REDEEM');
  assert.equal(V.statusLabel('expired'), 'EXPIRED');
  assert.equal(V.filterCards(cards, 'all').length, 9, 'all lists discovered cards then concealed slots');
  assert.equal(V.filterCards(cards, 'bogus').length, 9);
});
test('detail shows my status and my partner\'s separately, with correct validity text', () => {
  const server = fakeServer({ found: ['babel_pearl'] });
  server.rows.entitlements.find((e) => e.owner_user_id === COP).status = 'requested';
  const state = buildTreasureStates({ rows: server.rows, userId: CAP, now: NOW }).find((s) => s.id === 'babel_pearl');
  const d = V.detailModel(state, { myRole: 'captain', now: NOW });
  assert.equal(d.mine.label, 'READY TO REDEEM');
  assert.equal(d.partner.label, 'REDEMPTION REQUESTED');
  assert.equal(d.canRedeem, true);
  assert.equal(d.canRespond, true);
  assert.equal(d.partnerRoleName, 'copilot');
  assert.equal(V.incomingRequests([state], 'captain')[0].text.startsWith('Your copilot has summoned '), true);
  assert.equal(V.incomingRequests([state], 'copilot')[0].text.startsWith('Your captain has summoned '), true);
  assert.match(d.validity, /^(Anytime|Until .+|Within .+)$/);
});

// ---- 2. redemption workflow ----
test('request -> copilot accepts -> owner marks fulfilled; each player\'s entitlement is independent', async () => {
  const server = fakeServer();
  const cap = await ready(server, CAP, 'captain');
  const cop = await ready(server, COP, 'copilot');
  cap.collection.select('babel_pearl');
  cap.collection.askRedeem();
  assert.equal(cap.collection.view().state.confirming, true);
  await cap.collection.confirmRedeem();
  assert.equal(cap.collection.view().state.notice, null, 'request acknowledgement clears after the authoritative poll');
  assert.equal(cap.collection.view().detail.mine.label, 'REDEMPTION REQUESTED');
  assert.equal(cap.collection.view().detail.partner.label, 'READY TO REDEEM', 'the partner\'s own favour is untouched');
  await cop.discovery.reload();
  const incoming = cop.collection.view().incoming;
  assert.equal(incoming.length, 1);
  assert.match(incoming[0].text, /^Your captain has summoned /);
  cop.collection.select('babel_pearl');
  assert.equal(cop.collection.view().detail.canRedeem, true, 'the copilot may still ask for their own copy');
  await cop.collection.respond('accept');
  await cap.discovery.reload();
  assert.equal(cap.collection.view().detail.mine.label, 'ACCEPTED · AWAITING FULFILMENT');
  assert.equal(cap.collection.view().detail.canFulfil, true);
  await cap.collection.fulfil();
  assert.equal(cap.collection.view().detail.mine.label, 'REDEEMED');
  assert.equal(cap.collection.view().detail.partner.label, 'READY TO REDEEM');
  assert.equal(cap.collection.view().detail.canRedeem, false, 'consumed once');
});
test('role permissions in the UI: only the owner asks, cancels and fulfils; only the partner answers', async () => {
  const server = fakeServer();
  const cap = await ready(server, CAP, 'captain');
  const cop = await ready(server, COP, 'copilot');
  cap.collection.select('babel_pearl'); cap.collection.askRedeem(); await cap.collection.confirmRedeem();
  await cop.discovery.reload();
  cop.collection.select('babel_pearl');
  const before = server.calls.length;
  await cop.collection.cancelRequest(); await cop.collection.fulfil();
  assert.equal(server.calls.length, before, 'the copilot has no cancel or fulfil action for the captain\'s favour');
  const d = cap.collection.view().detail;
  assert.equal(d.canRespond, false, 'the owner cannot answer their own request');
  assert.equal((await cap.collection.respond('accept')).status, 'ignored');
});
test('double submit sends one request (busy state); the result is re-read from the server', async () => {
  const server = fakeServer();
  const cap = await ready(server, CAP, 'captain');
  cap.collection.select('babel_pearl'); cap.collection.askRedeem();
  const reads = server.calls.filter((c) => c[0] === 'read').length;
  const [a, b] = await Promise.all([cap.collection.confirmRedeem(), cap.collection.confirmRedeem()]);
  assert.equal(server.calls.filter((c) => c[0] === 'request').length, 1);
  assert.deepEqual([a.status, b.status].sort(), ['busy', 'ok']);
  assert.equal(server.calls.filter((c) => c[0] === 'read').length, reads + 1, 'one fresh read after the RPC');
  assert.equal(cap.collection.view().state.busy, false);
});
test('decline, defer and cancel do not consume the favour', async () => {
  const server = fakeServer();
  const cap = await ready(server, CAP, 'captain');
  const cop = await ready(server, COP, 'copilot');
  const ask = async () => { cap.collection.select('babel_pearl'); cap.collection.askRedeem(); await cap.collection.confirmRedeem(); await cop.discovery.reload(); cop.collection.select('babel_pearl'); };
  await ask();
  await cop.collection.respond('defer');
  await cap.discovery.reload();
  assert.equal(cap.collection.view().detail.mine.label, 'REDEMPTION REQUESTED');
  assert.equal(cap.collection.view().detail.mine.deferred, true);
  await cop.collection.respond('decline');
  await cap.discovery.reload();
  assert.equal(cap.collection.view().detail.mine.label, 'READY TO REDEEM');
  assert.equal(cap.collection.view().detail.canRedeem, true);
  await ask();
  await cap.collection.cancelRequest();
  assert.equal(cap.collection.view().detail.mine.label, 'READY TO REDEEM');
  await cap.collection.confirmRedeem().catch(() => {});
  assert.equal(server.rows.entitlements.some((e) => e.status === 'redeemed'), false);
});
test('an expired entitlement cannot be requested: no button action, no RPC', async () => {
  const server = fakeServer({ found: ['magical_mushroom'] });
  const seed = 'magical_mushroom';
  const rewardId = assigned[seed];
  assert.equal(rewardId, '11', 'the mushroom carries the Netflix Royalty Pass (30-day window)');
  server.rows.discoveries[0].discovered_at = '2025-12-01T00:00:00.000Z';
  const cap = await ready(server, CAP, 'captain');
  cap.collection.select(seed);
  const d = cap.collection.view().detail;
  assert.equal(d.mine.label, 'EXPIRED');
  assert.equal(d.canRedeem, false);
  assert.match(d.validity, /^Expired on 31 Dec 2025$/);
  cap.collection.askRedeem();
  assert.equal(cap.collection.view().state.confirming, false);
  assert.equal(server.calls.filter((c) => c[0] === 'request').length, 0);
});
test('a server error is shown in tone and the displayed status still comes from a fresh read', async () => {
  const server = fakeServer();
  const cap = await ready(server, CAP, 'captain');
  cap.collection.select('babel_pearl'); cap.collection.askRedeem();
  server.rows.entitlements.find((e) => e.owner_user_id === CAP).status = 'redeemed'; // changed behind the client's back
  const res = await cap.collection.confirmRedeem();
  assert.equal(res.status, 'error');
  const view = cap.collection.view();
  assert.equal(view.state.error, 'That favour cannot be requested right now.');
  assert.equal(view.detail.mine.label, 'REDEEMED');
  assert.equal(view.state.confirming, false);
});
test('concurrent discovery and repeated reads never duplicate records; a refresh restores the same view', async () => {
  const server = fakeServer({ found: [] });
  const cap = await ready(server, CAP, 'captain');
  const cop = await ready(server, COP, 'copilot');
  server.addTreasure('babel_pearl');
  await Promise.all([cap.discovery.refresh({ force: true }), cap.discovery.reload(), cop.discovery.reload()]);
  await cap.discovery.reload(); await cap.discovery.reload();
  for (const c of [cap, cop]) {
    const v = c.collection.view();
    assert.equal(v.progress.label, '1 / 9');
    assert.equal(v.cards.filter((x) => x.discovered).length, 1);
  }
  const reload = await ready(server, CAP, 'captain');
  assert.deepEqual(reload.collection.view().cards, cap.collection.view().cards);
});
test('a new incoming request makes the next poll re-render (signature includes entitlements)', async () => {
  const server = fakeServer();
  const cap = await ready(server, CAP, 'captain');
  const cop = await ready(server, COP, 'copilot');
  const before = cop.changes();
  cap.collection.select('babel_pearl'); cap.collection.askRedeem(); await cap.collection.confirmRedeem();
  await cop.discovery.refresh({ force: true });
  assert.ok(cop.changes() > before);
  assert.equal(cop.collection.view().incoming.length, 1);
  const n = cop.changes();
  await cop.discovery.refresh({ force: true });
  assert.equal(cop.changes(), n, 'an unchanged poll does not rebuild the screen');
});

// ---- 3. sharing ----
const REAL_BLOB = () => new Blob([Uint8Array.from([137, 80, 78, 71])], { type: 'image/png' });
test('Copy Message text is exact, with the Golden Ticket variant', () => {
  assert.equal(S.suggestedMessage({ artifactName: 'Babel Pearl', rewardId: '03', rewardDescription: 'Five reasons, hand-delivered.' }),
    'I found Babel Pearl in Elysium!\n\nFive reasons, hand-delivered.\n\nI\'m officially redeeming this with you.');
  assert.equal(S.suggestedMessage({ artifactName: 'Whispering Seed', rewardId: '31', rewardDescription: 'ignored' }),
    'I found The Golden Ticket in Elysium!\n\nOne reasonable wish or favor, redeemable anytime.\n\nConsider this my official request.');
});
test('Web Share Level 2: canShare is asked first; false means unsupported; AbortError changes nothing', async () => {
  const order = [];
  class FakeFile { constructor(parts, name, opts) { this.name = name; this.type = opts.type; } }
  const nav = (canShare, shareImpl) => ({ canShare: (d) => { order.push('canShare'); return canShare(d); }, share: async (d) => { order.push('share'); return shareImpl(d); } });
  const ok = await S.shareBlob(REAL_BLOB(), { name: 'a.png', title: 't', text: 'x', nav: nav(() => true, async () => {}), FileCtor: FakeFile });
  assert.equal(ok.status, 'shared');
  assert.deepEqual(order, ['canShare', 'share']);
  order.length = 0;
  const no = await S.shareBlob(REAL_BLOB(), { name: 'a.png', nav: nav(() => false, async () => {}), FileCtor: FakeFile });
  assert.equal(no.status, 'unsupported');
  assert.deepEqual(order, ['canShare']);
  assert.equal((await S.shareBlob(REAL_BLOB(), { name: 'a.png', nav: {}, FileCtor: FakeFile })).status, 'unsupported');
  const abort = await S.shareBlob(REAL_BLOB(), { name: 'a.png', nav: nav(() => true, async () => { throw Object.assign(new Error('x'), { name: 'AbortError' }); }), FileCtor: FakeFile });
  assert.equal(abort.status, 'cancelled');
  const files = []; await S.shareBlob(REAL_BLOB(), { name: 'z.png', title: 'T', nav: nav((d) => { files.push(d.files[0]); return true; }, async () => {}), FileCtor: FakeFile });
  assert.equal(files[0].type, 'image/png');
});
test('sharing, saving and copying never call a redemption function or change any row', async () => {
  const server = fakeServer();
  const saved = []; const shared = []; const copied = [];
  const cap = await ready(server, CAP, 'captain', { share: {
    makePng: async () => REAL_BLOB(), saveBlob: (blob, name) => { saved.push(name); return { status: 'saved', name }; },
    shareBlob: async (blob, o) => { shared.push(o); return { status: 'cancelled' }; }, copyText: async (t) => { copied.push(t); return { status: 'copied' }; },
  } });
  cap.collection.select('babel_pearl');
  const snapshot = JSON.stringify(server.rows);
  const callsBefore = server.calls.length;
  cap.collection.openShare(); cap.collection.setShareFormat('feed');
  await cap.collection.shareCard();
  assert.equal(cap.collection.snapshot().sharing.message, null, 'a cancelled share sheet shows nothing');
  await cap.collection.savePng({ format: 'story' }); await cap.collection.copyMessage();
  assert.equal(shared.length, 1); assert.equal(saved.length, 1); assert.equal(copied.length, 1);
  assert.equal(server.calls.length, callsBefore, 'no RPC, not even a read');
  assert.equal(JSON.stringify(server.rows), snapshot);
  assert.match(copied[0], /^I found Babel Pearl in Elysium!/);
  assert.match(saved[0], /^elysium-babel_pearl-story\.png$/);
});
test('a failed render shows an error and never saves a blank file', async () => {
  const server = fakeServer();
  let saves = 0;
  const cap = await ready(server, CAP, 'captain', { share: { makePng: async () => { throw new Error('canvas failed'); }, saveBlob: () => { saves += 1; return { status: 'saved' }; } } });
  cap.collection.select('babel_pearl');
  const r = await cap.collection.savePng();
  assert.equal(r.status, 'error'); assert.equal(saves, 0);
  assert.match(cap.collection.snapshot().sharing.message, /nothing was saved/);
  await assert.rejects(S.makePng({}, { exporter: async () => new Blob([]) }), /empty/);
});
test('individual voucher exports never add role labels or room data', async () => {
  const server = fakeServer();
  const cap = await ready(server, CAP, 'captain');
  cap.collection.select('babel_pearl');
  assert.equal(cap.collection.voucherData().displayNames, null);
  assert.equal(cap.collection.snapshot().sharing.personalise, undefined);
  const blob = JSON.stringify(cap.collection.voucherData());
  for (const secret of [ROOM, CAP, COP, 'invite', '@']) assert.ok(!blob.includes(secret), secret);
  assert.equal(S.exportData({ artifactId: 'babel_pearl', rewardId: '03' }).displayNames, null);
});
test('story, feed and original formats export at the required sizes', async () => {
  const { formatDims } = await import('../../js/vouchers/voucher_layout.js');
  assert.deepEqual(formatDims('original', { scale: 2 }), { width: 1692, height: 1800 });
  assert.deepEqual(formatDims('story'), { width: 1080, height: 1920 });
  assert.deepEqual(formatDims('feed'), { width: 1080, height: 1350 });
  assert.deepEqual(S.SHARE_FORMATS.map((f) => f.id), ['original', 'story', 'feed']);
});

// ---- UI builders ----
test('collection UI: title, progress, concealed slots, filters, text only, 44 px targets in CSS', async () => {
  const server = fakeServer({ found: ['babel_pearl'] });
  const cap = await ready(server, CAP, 'captain');
  const root = buildCollection(doc, cap.collection.view(), new Proxy({}, { get: () => () => {} }), {});
  assert.equal(root.getAttribute('id'), 'elysium-treasures');
  const t = text(root);
  assert.match(t, /Your Elysium Treasures/); assert.match(t, /1 \/ 9/); assert.match(t, /READY TO REDEEM/);
  assert.equal(allNodes(root).filter((n) => /treasure-card is-empty/.test(n.getAttribute?.('class') ?? '')).length, 8);
  for (const f of V.FILTERS) assert.ok(byId(root, `treasure-filter-${f.id}`));
  cap.collection.select('babel_pearl');
  const detail = buildCollection(doc, cap.collection.view(), new Proxy({}, { get: () => () => {} }), {});
  for (const id of ['redeem-favour', 'share-open', 'save-png', 'treasure-return', 'treasure-voucher']) assert.ok(byId(detail, id), id);
  assert.equal(byId(detail, 'share-personalise'), undefined);
  assert.doesNotMatch(text(detail), /role labels|Copy Caption|Share My Collection/);
  assert.match(text(detail), /copilot's favour/);
  cap.collection.askRedeem();
  const confirm = buildCollection(doc, cap.collection.view(), new Proxy({}, { get: () => () => {} }), {});
  assert.match(text(byId(confirm, 'redeem-confirm')), /playful invitations/);
  const css = read('css/treasure_collection.css');
  assert.match(css, /min-height: 44px/);
  assert.match(css, /overflow-wrap: anywhere/);
  assert.doesNotMatch(css, /transition:.*(width|height|top|left)/);
  const discoveryCss = read('css/discovery.css');
  assert.match(discoveryCss, /max-width: calc\(100vw - 1rem\)/);
  assert.match(discoveryCss, /@media \(max-width: 420px\)/);
  const banner = buildIncomingBanner([{ treasureId: 'babel_pearl', text: 'Your copilot has summoned X' }], () => {});
  assert.match(text(banner), /Open Treasure Chest/);
});
test('the voucher itself carries no redemption note (the note is only in the dialog)', () => {
  const layout = read('js/vouchers/voucher_layout.js') + read('js/vouchers/voucher_render.js');
  assert.ok(!/playful invitations/.test(layout));
});

// ---- 4. cockpit collectible removal and ending preservation ----
test('renderReveal no longer renders a collectible chip and leaves no empty placeholder; its CSS is gone', () => {
  const main = read('js/main.js');
  const start = main.indexOf('function renderReveal(');
  const body = main.slice(start, main.indexOf('\nfunction ', start + 10));
  assert.ok(!/collectible/i.test(body), 'renderReveal must not reference collectibles');
  assert.ok(!/chip-label|chip-name|chip-desc/.test(body));
  assert.match(body, /if \(badges\.length\)/, 'the badge row exists only when there is a badge');
  for (const f of ['css/stage.css', 'css/cards.css', 'css/base.css', 'css/hologram.css']) assert.ok(!/collectible-chip|\.chip-(label|name|desc)/.test(read(f)), f);
});
test('the data, journal and Mission Log still show the six collectibles', () => {
  const main = read('js/main.js');
  assert.match(main, /found: \$\{collectible\.name\}/);
  assert.match(main, /box\.append\(el\('h3', 'Collectibles'\)\)/);
  // tests/unit/journal.test.js asserts the journal builder still lists the collectibles of revealed missions.
  assert.ok(/journal\.collectibles\.length, 5/.test(read('tests/unit/journal.test.js')));
  assert.ok(read('js/content/collectibles.js').includes('emergency_chocolate'));
});
const V2_ZERO = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]];
const V2_SUM_ONE = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 1]];
const V2_SUM_THREE = [[0, 0], [0, 0], [0, 0], [0, 0], [1, 2]];
// V2 (sql/10): five revealed missions, hand-worked in tests/unit/ending_v2_hand.test.js. Each row: categories, codes, choices, ending.
const ENDING_TABLE = [
  [['blunder', 'mischief', 'standoff', 'blunder', 'mischief'], [], V2_ZERO, 'questionable_success'],
  [['harmony', 'harmony', 'harmony', 'mischief', 'mischief'], [], V2_ZERO, 'starlight_synchrony'],
  [['harmony', 'harmony', 'chaos', 'mischief', 'mischief'], ['emergency_chocolate', 'golden_ticket'], V2_ZERO, 'starlight_synchrony'],
  [['chaos', 'chaos', 'chaos', 'harmony', 'mischief'], ['golden_ticket'], V2_ZERO, 'beautifully_unqualified'],
  [['chaos', 'chaos', 'chaos', 'harmony', 'mischief'], ['golden_ticket'], V2_ZERO, 'beautifully_unqualified'],
  [['harmony', 'harmony', 'harmony', 'chaos', 'chaos'], ['emergency_chocolate', 'golden_ticket'], V2_ZERO, 'starlight_synchrony'],
  [['blunder', 'mischief', 'standoff', 'blunder', 'mischief'], [null, null, null, null, 'useless_compass'], V2_ZERO, 'questionable_success'],
  [['mischief', 'standoff', 'blunder', 'mischief', 'standoff'], ['emergency_chocolate', 'golden_ticket'], V2_SUM_ONE, 'questionable_success'],
  [['harmony', 'harmony', 'chaos', 'chaos', 'mischief'], [], V2_SUM_THREE, 'beautifully_unqualified'],
];
test('computeEnding (V2) matches the hand-worked table, with or without treasure data around', () => {
  for (const [cats, codes, choices, expected] of ENDING_TABLE) {
    const input = {
      missions: cats.map((c, i) => ({ missionNumber: i + 1, revealed: true, outcomeCategory: c, collectibleCode: codes[i] ?? null })),
      choices,
      collectibles: codes.filter(Boolean).map((code) => ({ code })),
    };
    assert.equal(computeEnding(input), expected);
    assert.equal(computeEnding({ ...input, treasures: SORTED_TREASURE_IDS, entitlements: [{ status: 'redeemed' }], rewards: ['31'] }), expected);
  }
  fc.assert(fc.property(
    fc.array(fc.constantFrom('harmony', 'chaos', 'mischief', 'standoff', 'blunder'), { minLength: 5, maxLength: 5 }),
    fc.array(fc.constantFrom('emergency_chocolate', 'golden_ticket', 'useless_compass', null), { minLength: 5, maxLength: 5 }),
    fc.array(fc.tuple(fc.integer({ min: 0, max: 3 }), fc.integer({ min: 0, max: 3 })), { minLength: 5, maxLength: 5 }),
    (cats, codes, choices) => {
      const input = { missions: cats.map((c, i) => ({ missionNumber: i + 1, revealed: true, outcomeCategory: c, collectibleCode: codes[i] })), choices: choices.map((pair) => [...pair]) };
      return computeEnding(input) === computeEnding({ ...input, extra: { entitlements: ['x'] } });
    },
  ), { numRuns: 100 });
});

test('endings.js and sql/10_compute_ending_v2.sql pin the approved V2 bytes; sql/04 stays as the historical pre-V2 record', () => {
  const sha = (f) => createHash('sha256').update(readFileSync(new URL(`../../${f}`, import.meta.url))).digest('hex');
  assert.equal(sha('js/content/endings.js'), 'be7c63644c235c58073c2420cce940e373d3026c845ccf4f56c5ceaae7a3b7b5');
  assert.equal(sha('sql/10_compute_ending_v2.sql'), 'b0999a92203553556cc3dd89d64877e7ad270d57aa61f595bf5200367a7d4976');
  assert.equal(sha('sql/04_compute_ending.sql'), '326d394fd64e34f541a03585bf067c5335c12736bfb30bbae815cc07fdfe9cce');
});

test('js/elysium never imports endings or collectibles and never names the mission RPCs', () => {
  for (const f of readdirSync(new URL('../../js/elysium', import.meta.url))) {
    const src = read(`js/elysium/${f}`);
    assert.ok(!/from '[^']*(endings|collectibles)\.js'/.test(src), `${f} imports endings/collectibles`);
    assert.ok(!/submit_decision|advance_mission|submitDecision|advanceMission|compute_ending|computeEnding/.test(src.replace(/\/\/.*$/gm, '')), `${f} names a mission RPC`);
  }
  const share = read('js/elysium/share.js');
  assert.ok(!/api\.js|requestRedemption|respondToRedemption|fulfilRedemption|cancelRedemption/.test(share.replace(/\/\/.*$/gm, '')), 'share.js cannot reach redemption');
});
test('every redemption flow touches only the elysium RPC surface (API spy)', async () => {
  const server = fakeServer();
  const cap = await ready(server, CAP, 'captain');
  const cop = await ready(server, COP, 'copilot');
  cap.collection.select('babel_pearl'); cap.collection.askRedeem(); await cap.collection.confirmRedeem();
  await cop.discovery.reload(); cop.collection.select('babel_pearl'); await cop.collection.respond('accept'); await cap.discovery.reload(); await cap.collection.fulfil();
  const kinds = new Set(server.calls.map((c) => c[0]));
  for (const k of kinds) assert.ok(['read', 'request', 'respond', 'cancel', 'fulfil'].includes(k), k);
});

// ---- route stability ----
test('routes preserve the room guard while exposing stable chest and detail markers', () => {
  assert.deepEqual(parseRoute('#/room/abc'), { name: 'room', param: 'abc' });
  assert.deepEqual(parseRoute('#/room/abc/elysium'), { name: 'revisit', param: 'abc' });
  assert.deepEqual(parseRoute('#/room/abc/treasure'), { name: 'chest', param: 'abc' });
  assert.deepEqual(parseRoute('#/room/abc/treasure/babel_pearl'), { name: 'treasure', param: 'abc', treasureId: 'babel_pearl' });
  assert.equal(isRoomRoute('#/room/abc/elysium'), false);
  assert.equal(isRevisitRoute('#/room/abc/elysium'), true);
  assert.equal(isChestRoute('#/room/abc/treasure'), true);
  assert.equal(isTreasureRoute('#/room/abc/treasure/babel_pearl'), true);
  assert.deepEqual(parseRoute('#/gallery/0123456789abcdef0123456789abcdef'), { name: 'gallery', param: '0123456789abcdef0123456789abcdef' });
  assert.equal(isGalleryRoute('#/gallery/0123456789abcdef0123456789abcdef'), true);
  const main = read('js/main.js');
  assert.match(main, /function mountTreasure\(state, sync, route\)/);
  assert.match(main, /id: 'treasure-route-screen'/);
  assert.match(main, /activeRoomHash\(discoveryRoomId, 'treasure', id\)/);
  assert.match(main, /if \(route\.name === 'treasure'\) mountTreasure\(state, sync, route\);\s*else mountRoom\(state, sync\);/, 'a fresh treasure route restores its own screen after the room snapshot');
  assert.match(main, /\['room', 'journal', 'chest', 'treasure'\]\.includes\(route\.name\)/, 'the treasure route is accepted by the room loader');
  assert.ok(!/innerHTML|insertAdjacentHTML|\.style\./.test(read('js/elysium/chest_ui.js') + read('js/elysium/collection.js') + read('js/elysium/share.js')));
});
