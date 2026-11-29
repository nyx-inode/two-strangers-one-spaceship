// 13.3 step 2: Explore Mode for all five missions, discovery session, Golden Ticket reveal and Revisit Explored Worlds.
import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { readFileSync } from 'node:fs';
import { makeDocument, allNodes } from './fake-dom.js';

const doc = makeDocument();
globalThis.document = doc;
const T = await import('../../js/content/treasures.js');
const X = await import('../../js/explore.js');
const { createDiscovery, GOLDEN_REWARD_ID } = await import('../../js/elysium/discovery.js');
const { buildDiscoveryNotice, buildGoldenTicket, SAFELY_STORED, UNSAVED_TITLE } = await import('../../js/elysium/discovery_ui.js');
const { revisitRows, revisitAvailable, countLabel } = await import('../../js/elysium/revisit_view.js');
const { buildRevisitScreen } = await import('../../js/elysium/revisit_ui.js');
const { parseRoute, isRoomRoute, isRevisitRoute, isExploreRoute, isTreasureRoute, isChestRoute, isJournalRoute } = await import('../../js/route.js');
const { GOLDEN_TICKET_ART, rewardById } = await import('../../js/content/rewards.js');
const { environmentFor, safeAssetUrl } = await import('../../js/cinematic/manifest.js');
const { buildExplore } = await import('../../js/explore_ui.js');
const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const byId = (root, id) => allNodes(root).find((n) => n.getAttribute?.('id') === id);
const MISSIONS = [1, 2, 3, 4, 5];
const all = MISSIONS.flatMap((m) => T.spotsFor(m));

test('frames come from the manifest and have the sizes the hotspot data assumes', () => {
  assert.deepEqual(MISSIONS.map((m) => [T.frameFor(m).w, T.frameFor(m).h]), [[1881, 836], [1280, 720], [1920, 1080], [1920, 1080], [1920, 1080]]);
  for (const m of MISSIONS) assert.equal(T.frameFor(m).image, environmentFor('elysium', m).image);
  assert.equal(T.aspectFor(1), 2.25);
});

test('every treasure has exactly one genuine hotspot, in its own mission, with the catalogue name and art', () => {
  const genuine = all.filter((s) => s.kind === 'genuine');
  assert.equal(genuine.length, 9);
  assert.deepEqual(genuine.map((s) => s.treasure).sort(), [...T.SORTED_TREASURE_IDS]);
  for (const s of genuine) {
    const t = T.physicalTreasureById(s.treasure);
    assert.equal(s.mission, t.mission, `${s.treasure} lives in its mission`);
    assert.equal(s.name, t.name);
    assert.equal(s.sprite, t.art.code);
    assert.ok(s.foundLine.length > 10 && s.foundLine.length < 200);
  }
  assert.deepEqual(MISSIONS.map((m) => T.genuineSpots(m).length), [2, 2, 2, 2, 1]);
});

test('the old river decoy is gone, so the pebble can only be found once, in Mission 2', () => {
  assert.equal(all.some((s) => s.id === 'river'), false);
  assert.equal(all.filter((s) => s.treasure === 'autograph_pebble').length, 1);
  assert.equal(T.spotById(2, 'shore').treasure, 'autograph_pebble');
  assert.equal(T.spotsFor(1).some((s) => s.treasure === 'autograph_pebble' || s.treasure === 'confident_rock'), false);
  assert.equal(T.spotsFor(1).filter((s) => s.kind === 'herring').length, 2);
  for (const m of MISSIONS) assert.ok(T.spotsFor(m).filter((s) => s.kind === 'herring').length <= 2, `at most two herrings in mission ${m}`);
});

test('hotspot ids are unique, labels describe the place only, herrings have three distinct short lines', () => {
  assert.equal(new Set(all.map((s) => s.id)).size, all.length);
  for (const s of all) {
    assert.match(s.label, /^Curious object/);
    assert.doesNotMatch(s.label, /treasure|seed|pearl|compass|shard|heart|pebble|genuine|decoy|herring|ticket/i, s.id);
    if (s.kind === 'herring') {
      assert.equal(new Set(s.lines).size, 3, s.id);
      s.lines.forEach((l) => assert.ok(l.length > 10 && l.length < 120, `${s.id}: ${l}`));
    }
  }
});

test('coordinates: inside each frame, clear of the seats and the Return bar, and apart', () => {
  for (const m of MISSIONS) {
    const f = T.frameFor(m);
    const r = T.spotRulesFor(m);
    const spots = T.spotsFor(m);
    for (const s of spots) {
      assert.ok(Number.isInteger(s.x) && Number.isInteger(s.y), `${s.id} integer pixels`);
      assert.ok(s.x >= r.xMin && s.x <= r.xMax && s.y >= r.yMin && s.y <= r.yMax, `${s.id} inside the safe zone of mission ${m}`);
      assert.ok(s.x <= f.w && s.y <= f.h);
    }
    for (let i = 0; i < spots.length; i += 1) for (let j = i + 1; j < spots.length; j += 1) {
      assert.ok(Math.hypot(spots[i].x - spots[j].x, spots[i].y - spots[j].y) >= r.minGap, `${spots[i].id}/${spots[j].id} apart in mission ${m}`);
    }
  }
  assert.deepEqual(T.spotRulesFor(1), T.SPOT_RULES, 'the fractions reproduce the Mission 1 limits exactly');
});

test('CSS has one position rule per hotspot, computed from its own frame, and the aspect variable per mission', () => {
  const css = read('css/explore.css');
  for (const s of all) {
    const p = T.spotPosition(s);
    assert.match(css, new RegExp(`\\.explore-spot-${s.id} \\{ left: ${p.left}%; top: ${p.top}%; \\}`), s.id);
    assert.equal((css.match(new RegExp(`\\.explore-spot-${s.id} \\{`, 'g')) ?? []).length, 1, `${s.id} has one rule`);
  }
  assert.match(css, /\.explore \{ --ar: 2\.25; \}/);
  assert.match(css, /\.explore:not\(\[data-mission="1"\]\) \{ --ar: 1\.7778; \}/);
  assert.ok(Math.abs(T.aspectFor(3) - 1.7778) < 0.0001 && Math.abs(T.aspectFor(2) - 1.7778) < 0.0001);
  assert.doesNotMatch(css, /explore-discovery/, 'the old demonstration banner is gone');
});

test('every hotspot is framed by a viewpoint on a phone and a tablet, and viewpoints stay distinct', () => {
  for (const m of MISSIONS) {
    const views = T.viewpointsFor(m);
    const geo = X.geometryFor(m);
    views.forEach((v) => assert.ok(v.z >= 1 && v.z <= X.ZOOM_MAX && v.x > 0 && v.x < T.frameFor(m).w));
    assert.ok(T.startViewpoint(m) < views.length);
    for (const [w, h] of [[390, 844], [768, 1024], [1440, 810]]) {
      for (const s of T.spotsFor(m).filter(() => w < 1000)) {
        const framed = views.some((v) => X.spotVisible(X.cameraFor(v.x, v.z, w, h, geo), s.x, w, h, geo));
        assert.ok(framed, `mission ${m} ${s.id} framed at ${w}x${h}`);
      }
      views.forEach((v, i) => assert.equal(X.nearestViewpoint(views, X.cameraFor(v.x, v.z, w, h, geo), w, h, geo), i, `m${m} viewpoint ${i} at ${w}x${h}`));
    }
  }
});

test('property: no frame edge is ever exposed for any pane, pan and zoom, for every mission', () => {
  fc.assert(fc.property(
    fc.constantFrom(...MISSIONS), fc.integer({ min: 280, max: 2600 }), fc.integer({ min: 400, max: 1400 }), fc.double({ min: 0, max: 1, noNaN: true }), fc.double({ min: 1, max: 1.15, noNaN: true }),
    (m, w, h, p, z) => {
      const geo = X.geometryFor(m);
      const Wd = X.worldWidth(w, h, geo);
      const R = X.panRange(w, h, geo);
      const t = -p * R * z + (w / 2) * (1 - z);
      return t <= 0.5 && t + z * Wd >= w - 0.5;
    },
  ), { numRuns: 300 });
});

test('gating: reached once current_mission >= mission, always when completed, never while waiting', () => {
  const active = (n) => ({ status: 'active', current_mission: n });
  for (const cur of MISSIONS) for (const m of MISSIONS) assert.equal(X.missionReached(active(cur), m), m <= cur, `current ${cur} mission ${m}`);
  for (const m of MISSIONS) assert.equal(X.missionReached({ status: 'completed', current_mission: 5 }, m), true);
  for (const m of MISSIONS) assert.equal(X.missionReached({ status: 'waiting', current_mission: 1 }, m), false);
  assert.equal(X.missionReached(null, 1), false);
  assert.equal(X.missionReached(active(2), 0), false);
});

// ---- the discovery session ----------------------------------------------------------------------------------------------------
const ME = 'u-me';
const PARTNER = 'u-partner';
const ROOM = 'room-1';
function fakeVault({ deployed = true } = {}) {
  const calls = [];
  const state = { deployed, discoveries: [], entitlements: [], assignments: [] };
  const missing = () => Object.assign(new Error('The treasure vault is not connected'), { code: 'not_deployed' });
  const api = {
    async read() { calls.push('read'); if (!state.deployed) throw missing(); return { assignments: [...state.assignments], discoveries: [...state.discoveries], entitlements: [...state.entitlements] }; },
    async discover(room, id) {
      calls.push(`discover:${id}`);
      if (!state.deployed) throw missing();
      let d = state.discoveries.find((x) => x.treasure_id === id);
      const reward = id === 'whispering_seed' ? GOLDEN_REWARD_ID : '12';
      if (!d) {
        d = { room_id: room, treasure_id: id, discovered_by: ME, discovered_at: '2030-01-01T00:00:00Z' };
        state.discoveries.push(d);
        state.assignments.push({ room_id: room, treasure_id: id, reward_id: reward });
      }
      return { discovery: d, reward_id: reward, entitlements: [] };
    },
  };
  return { api, calls, state };
}
const harness = (over = {}) => {
  const vault = fakeVault(over.vault);
  let room = over.room ?? { status: 'active', current_mission: 5 };
  let changes = 0;
  let t = 1_000_000;
  const timers = [];
  const d = createDiscovery({
    api: vault.api, roomId: ROOM, userId: ME, getRoom: () => room, now: () => t, onChange: () => { changes += 1; },
    legacyIds: over.legacyIds, setTimer: (fn, ms) => { timers.push({ fn, ms }); return timers.length; }, clearTimer: () => {},
  });
  return { d, vault, timers, setRoom: (r) => { room = r; }, tick: (ms) => { t += ms; }, changes: () => changes };
};

test('a double click sends one request and the notice appears once', async () => {
  const h = harness();
  const [a, b] = await Promise.all([h.d.discover('dramatic_lightbulb'), h.d.discover('dramatic_lightbulb')]);
  assert.equal(a.status, 'new');
  assert.deepEqual(h.vault.calls.filter((c) => c.startsWith('discover')), ['discover:dramatic_lightbulb']);
  assert.equal(b, a, 'the second click shares the first request');
  assert.equal((await h.d.discover('dramatic_lightbulb')).status, 'already');
  assert.equal(h.vault.calls.filter((c) => c.startsWith('discover')).length, 1);
  const view = h.d.noticeView();
  assert.equal(view.saved, true);
  assert.equal(view.name, 'One Very Dramatic Lightbulb');
  assert.equal(view.rewardTitle, rewardById('12').title);
  assert.equal(view.stage, 'full');
  assert.deepEqual(h.d.foundIds(), ['dramatic_lightbulb']);
  assert.deepEqual(h.d.missionCount(1), { found: 1, total: 2 });
  h.d.dismissNotice();
  assert.equal(h.d.noticeView(), null);
});

test('exploring only ever calls the read and the elysium_discover wrapper (no mission, answer or ending calls)', async () => {
  const h = harness();
  await h.d.refresh({ force: true });
  await h.d.discover('babel_pearl');
  await h.d.discover('unknown_thing');
  assert.deepEqual(h.vault.calls, ['read', 'discover:babel_pearl']);
  const src = read('js/main.js');
  assert.match(src, /api: \{ read: readElysium, discover: discoverTreasure \}/, 'the session is wired with exactly these two functions');
  for (const f of ['js/elysium/discovery.js', 'js/explore_ui.js', 'js/explore.js', 'js/elysium/revisit_ui.js', 'js/elysium/revisit_view.js']) {
    assert.doesNotMatch(read(f), /submitDecision|advanceMission|joinRoom|createRoom|touchPresence|addInsideJoke/, f);
  }
});

test('the server rule is mirrored: an unreached mission sends nothing', async () => {
  const h = harness({ room: { status: 'active', current_mission: 2 } });
  assert.equal((await h.d.discover('starlight_compass')).status, 'locked');
  assert.equal((await h.d.discover('babel_pearl')).status, 'new');
  assert.deepEqual(h.vault.calls, ['discover:babel_pearl']);
  const done = harness({ room: { status: 'completed', current_mission: 5 } });
  assert.equal((await done.d.discover('whispering_seed')).status, 'new');
});

test('missing SQL: the find is shown as not yet saved, never as an entitlement, and is saved when the vault answers', async () => {
  const h = harness({ vault: { deployed: false } });
  const r = await h.d.discover('babel_pearl');
  assert.equal(r.status, 'local');
  const view = h.d.noticeView();
  assert.equal(view.saved, false);
  assert.equal(view.rewardId, null);
  assert.equal(view.rewardTitle, null);
  assert.deepEqual(h.d.savedIds(), []);
  assert.deepEqual(h.d.foundIds(), ['babel_pearl']);
  assert.equal(h.d.isPending('babel_pearl'), true);
  assert.equal(h.d.states().find((s) => s.id === 'babel_pearl').discovered, false, 'no saved record, no reward');
  assert.equal((await h.d.discover('babel_pearl')).status, 'already', 'a second click does not ask again');
  assert.equal(h.vault.calls.filter((c) => c.startsWith('discover')).length, 1);
  // the vault appears
  h.vault.state.deployed = true;
  h.tick(31_000);
  await h.d.refresh();
  assert.deepEqual(h.d.savedIds(), ['babel_pearl']);
  assert.equal(h.d.isPending('babel_pearl'), false);
  assert.equal(h.d.states().find((s) => s.id === 'babel_pearl').discovered, true);
  assert.equal(h.vault.state.discoveries.length, 1, 'saved exactly once');
});

test('legacy in-page finds are queued, then saved only when the room allows it', async () => {
  const h = harness({ room: { status: 'active', current_mission: 3 }, legacyIds: () => ['whispering_seed', 'babel_pearl', 'not_a_treasure'] });
  assert.deepEqual(h.d.foundIds(), ['babel_pearl', 'whispering_seed']);
  await h.d.refresh({ force: true });
  assert.deepEqual(h.vault.calls, ['read', 'discover:babel_pearl'], 'the Mission 5 seed waits for Mission 5');
  assert.deepEqual(h.d.savedIds(), ['babel_pearl']);
  h.setRoom({ status: 'active', current_mission: 5 });
  await h.d.refresh({ force: true });
  assert.deepEqual(h.d.savedIds().sort(), ['babel_pearl', 'whispering_seed']);
});

test('a network failure leaves nothing found and allows a retry', async () => {
  const h = harness();
  const orig = h.vault.api.discover;
  let fail = true;
  h.vault.api.discover = async (...a) => { if (fail) throw Object.assign(new Error('Could not reach the ship.'), { code: 'network' }); return orig(...a); };
  const r = await h.d.discover('confident_rock');
  assert.equal(r.status, 'error');
  assert.deepEqual(h.d.foundIds(), []);
  assert.equal(h.d.noticeView(), null);
  fail = false;
  assert.equal((await h.d.discover('confident_rock')).status, 'new');
});

test('the partner sees a find on their next refresh, once, without clicking; the first read is only a baseline', async () => {
  const h = harness();
  h.vault.state.discoveries.push({ room_id: ROOM, treasure_id: 'magical_mushroom', discovered_by: PARTNER, discovered_at: '2029-01-01T00:00:00Z' });
  await h.d.refresh({ force: true });
  assert.equal(h.d.partnerNoticeId(), null, 'old finds are not announced');
  h.vault.state.discoveries.push({ room_id: ROOM, treasure_id: 'heart_of_the_cosmos', discovered_by: PARTNER, discovered_at: '2030-01-01T00:00:00Z' });
  h.tick(4000);
  await h.d.refresh();
  assert.equal(h.d.partnerNoticeId(), 'heart_of_the_cosmos');
  assert.equal(h.timers.at(-1).ms, 9000, 'the notice clears itself');
  h.timers.at(-1).fn();
  assert.equal(h.d.partnerNoticeId(), null);
  h.tick(4000);
  await h.d.refresh();
  assert.equal(h.d.partnerNoticeId(), null, 'never repeated');
  assert.equal(h.d.noticeView(), null, 'no unlock card for the partner');
  assert.equal((await h.d.discover('heart_of_the_cosmos')).status, 'already', 'already found: no duplicate request');
});

test('a throttled poll does not re-render when nothing changed', async () => {
  const h = harness();
  await h.d.refresh({ force: true });
  const n = h.changes();
  h.tick(4000);
  await h.d.refresh();
  assert.equal(h.changes(), n);
});

// ---- notification and Golden Ticket -----------------------------------------------------------------------------------------------
const text = (root) => allNodes(root).map((n) => n.textContent).join('|');
test('notification shows the art, name, Unlocked line, description, stored line and both actions', async () => {
  const h = harness();
  await h.d.discover('babel_pearl');
  const calls = [];
  const card = buildDiscoveryNotice(doc, h.d.noticeView(), { onContinue: () => calls.push('continue'), onView: (id) => calls.push(`view:${id}`) });
  const nodes = allNodes(card);
  assert.ok(nodes.some((n) => String(n.getAttribute?.('class') ?? '').includes('treasure-art')), 'treasure artwork');
  const t = text(card);
  assert.match(t, /Babel Pearl/);
  assert.match(t, new RegExp(`Unlocked · ${rewardById('12').title.replace(/[()?.]/g, '\\$&')}`));
  assert.ok(t.includes(rewardById('12').description));
  assert.ok(t.includes(SAFELY_STORED));
  assert.equal(SAFELY_STORED, 'Safely stored in your Elysium Treasure Chest');
  nodes.find((n) => n.getAttribute?.('id') === 'elysium-continue').fire('click');
  nodes.find((n) => n.getAttribute?.('id') === 'elysium-view').fire('click');
  assert.deepEqual(calls, ['continue', 'view:babel_pearl']);
  assert.equal(nodes.some((n) => n.getAttribute?.('style') != null), false);
});

test('unsaved notification says so and offers no View Treasure', async () => {
  const h = harness({ vault: { deployed: false } });
  await h.d.discover('babel_pearl');
  const card = buildDiscoveryNotice(doc, h.d.noticeView(), {});
  const t = text(card);
  assert.ok(t.includes(UNSAVED_TITLE));
  assert.doesNotMatch(t, /Unlocked|Safely stored/);
  assert.equal(allNodes(card).some((n) => n.getAttribute?.('id') === 'elysium-view'), false);
});

test('Whispering Seed: the Seed first, then the Golden Ticket with the exact approved asset', async () => {
  const h = harness();
  await h.d.discover('whispering_seed');
  let view = h.d.noticeView();
  assert.equal(view.stage, 'seed');
  assert.equal(view.golden, true);
  let card = buildDiscoveryNotice(doc, view, { onReveal: () => h.d.revealTicket() });
  assert.match(text(card), /Whispering Seed/);
  assert.doesNotMatch(text(card), /Golden Ticket/, 'the ticket is not spoiled before the reveal');
  assert.equal(allNodes(card).some((n) => n.tagName === 'IMG'), false);
  allNodes(card).find((n) => n.getAttribute?.('id') === 'elysium-reveal').fire('click');
  view = h.d.noticeView();
  assert.equal(view.stage, 'full');
  card = buildDiscoveryNotice(doc, view, {});
  const img = allNodes(card).find((n) => n.tagName === 'IMG');
  assert.equal(GOLDEN_TICKET_ART, 'assets/Artwork relics/ElysiumTicket.png');
  assert.equal(decodeURIComponent(img.getAttribute('src')), 'assets/Artwork relics/ElysiumTicket.png');
  assert.equal(img.getAttribute('src'), safeAssetUrl(GOLDEN_TICKET_ART));
  assert.match(text(card), /The Golden Ticket/);
  assert.match(text(card), /Unlocked · The Golden Ticket/);
  assert.ok(text(card).includes(SAFELY_STORED));
  assert.equal(buildGoldenTicket(doc).getAttribute('class'), 'golden-crop');
  const css = read('css/discovery.css');
  // the renderer's crop (x 6, y 118, 834 x 430 of the 846 x 900 file), expressed as percentages
  assert.match(css, /aspect-ratio: 834 \/ 430/);
  assert.match(css, /width: 101\.4388%/);
  assert.match(css, /left: -0\.7194%/);
  assert.match(css, /top: -27\.4419%/);
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*\.golden-crop/);
  assert.equal((h.vault.calls.filter((c) => c.startsWith('discover'))).length, 1);
});

test('explore pane: found state comes from the session, the notice sits inside the pane, no inline styles', async () => {
  const h = harness();
  await h.d.discover('babel_pearl');
  const base = {
    mission: 2, open: true, seen: [], found: [], line: null, nudge: false, views: T.viewpointsFor(2), viewIndex: 1, cameraTarget: () => ({ p: 0.5, z: 1 }),
    onOpen() {}, onClose() {}, onPick() {}, onLook() {}, onView() {}, onFocusSpot() {}, onDrag() {}, onDragEnd() {},
    foundTreasures: h.d.foundIds(), notice: h.d.noticeView(), onNoticeContinue() {}, onNoticeView() {}, onNoticeReveal() {},
  };
  const [pane] = buildExplore(doc, base);
  assert.equal(pane.getAttribute('data-mission'), '2');
  const nodes = allNodes(pane);
  const spots = nodes.filter((n) => String(n.getAttribute?.('class') ?? '').split(' ').includes('explore-spot'));
  assert.equal(spots.length, 3);
  assert.deepEqual(spots.map((s) => [s.getAttribute('id'), s.getAttribute('data-state')]), [['explore-spot-sparks', 'found'], ['explore-spot-shore', 'new'], ['explore-spot-teal', 'new']]);
  const art = nodes.find((n) => n.tagName === 'IMG' && String(n.getAttribute('class')).includes('explore-art'));
  assert.equal(decodeURIComponent(art.getAttribute('src')), 'assets/elysium/destinations/02_waterfall_approach.webp');
  assert.ok(nodes.some((n) => n.getAttribute?.('id') === 'elysium-notice'));
  for (const n of nodes) assert.equal(n.getAttribute('style'), null);
  const labels = spots.map((s) => s.getAttribute('aria-label'));
  assert.equal(new Set(labels).size, 3);
  const [partner] = buildExplore(doc, { ...base, notice: null, partnerNoticeText: 'Your copilot found Babel Pearl.' });
  assert.ok(allNodes(partner).some((n) => n.textContent === 'Your copilot found Babel Pearl.'));
});

// ---- revisit ----------------------------------------------------------------------------------------------------------------------
test('revisit rows: five worlds with found counts, singular for one, all open once completed', () => {
  const counts = (found) => (m) => ({ found: found[m] ?? 0, total: m === 5 ? 1 : 2 });
  const rows = revisitRows({ status: 'completed', current_mission: 5 }, counts({ 1: 2, 2: 1, 5: 1 }));
  assert.deepEqual(rows.map((r) => r.label), ['2 of 2 treasures found', '1 of 2 treasures found', '0 of 2 treasures found', '0 of 2 treasures found', '1 of 1 treasure found']);
  assert.equal(rows.every((r) => r.open), true);
  assert.equal(countLabel(0, 1), '0 of 1 treasure found');
  const early = revisitRows({ status: 'active', current_mission: 2 }, counts({}));
  assert.deepEqual(early.map((r) => r.open), [true, true, false, false, false]);
  assert.equal(early[2].status, 'Not reached yet');
  assert.equal(revisitAvailable({ room: { status: 'completed' } }), true);
  assert.equal(revisitAvailable({ room: { status: 'active' } }), false);
  assert.equal(revisitAvailable(null), false);
});

test('revisit screen renders for each ending code and never depends on it; opening a world is a plain callback', () => {
  for (const ending of ['starlight_synchrony', 'glorious_detour', 'beautifully_unqualified', 'questionable_success']) {
    const room = { status: 'completed', current_mission: 5, ending_code: ending };
    const rows = revisitRows(room, (m) => ({ found: 1, total: m === 5 ? 1 : 2 }));
    const opened = [];
    const screen = buildRevisitScreen(rows, { onOpen: (m) => opened.push(m), onBack() {} });
    assert.equal(screen.getAttribute('aria-labelledby'), 'revisit-title');
    const buttons = allNodes(screen).filter((n) => /^revisit-open-/.test(n.getAttribute?.('id') ?? ''));
    assert.equal(buttons.length, 5);
    buttons.forEach((b) => assert.equal(b.disabled, false));
    buttons[3].fire('click');
    assert.deepEqual(opened, [4]);
    assert.ok(allNodes(screen).some((n) => n.textContent === 'Revisit Explored Worlds'));
  }
});

test('routes: room screens have explicit guards and restore the selected Elysium view', () => {
  assert.deepEqual(parseRoute('#/room/abc/elysium'), { name: 'revisit', param: 'abc' });
  assert.deepEqual(parseRoute('#/room/abc/explore'), { name: 'revisit', param: 'abc' });
  assert.deepEqual(parseRoute('#/room/abc/explore/4'), { name: 'explore', param: 'abc', mission: 4 });
  assert.deepEqual(parseRoute('#/room/abc/treasure'), { name: 'chest', param: 'abc' });
  assert.deepEqual(parseRoute('#/room/abc/treasure/babel_pearl'), { name: 'treasure', param: 'abc', treasureId: 'babel_pearl' });
  assert.deepEqual(parseRoute('#/room/abc/journal'), { name: 'journal', param: 'abc' });
  assert.deepEqual(parseRoute('#/room/abc/after-hours'), { name: 'after_hours', param: 'abc' });
  assert.equal(isRoomRoute('#/room/abc/elysium'), false, 'cockpit callbacks cannot overwrite Elysium');
  assert.equal(isRevisitRoute('#/room/abc/elysium'), true);
  assert.equal(isExploreRoute('#/room/abc/explore/4'), true);
  assert.equal(isTreasureRoute('#/room/abc/treasure/babel_pearl'), true);
  assert.equal(isChestRoute('#/room/abc/treasure'), true);
  assert.equal(isJournalRoute('#/room/abc/journal'), true);
  assert.equal(isRevisitRoute('#/room/abc/after-hours'), false);
  const revisit = buildRevisitScreen(revisitRows({ status: 'completed', current_mission: 5 }, () => ({ found: 0, total: 2 })), { onOpen() {}, onBack() {} });
  assert.equal(revisit.getAttribute('id'), 'revisit-screen');
  assert.ok(byId(revisit, 'revisit-open-1'));
  const [world] = buildExplore(doc, {
    mission: 1, open: true, seen: [], found: [], line: null, nudge: false, views: T.viewpointsFor(1), viewIndex: 0,
    cameraTarget: () => ({ p: 0.5, z: 1 }), onOpen() {}, onClose() {}, onPick() {}, onLook() {}, onView() {}, onFocusSpot() {}, onDrag() {}, onDragEnd() {},
  });
  assert.equal(world.getAttribute('id'), 'explore');
  assert.ok(byId(world, 'explore-return'));
  const src = read('js/main.js');
  assert.match(src, /function mountRoom\(state, sync\) \{[\s\S]{0,500}route\.name/);
  assert.match(src, /function mountRevisit\(state, route/);
  assert.match(src, /function mountTreasure\(state, sync, route/);
  assert.match(src, /route\.name === 'treasure'\) mountTreasure/);
  assert.match(src, /route\.name === 'explore'\) \{/);
  assert.match(src, /routeGeneration/);
});

test('cockpit stays canonical: Explore and Revisit never touch the scene shell, mission state or cinematics', () => {
  for (const f of ['js/elysium/discovery.js', 'js/elysium/revisit_ui.js', 'js/elysium/revisit_view.js', 'js/elysium/discovery_ui.js']) {
    assert.doesNotMatch(read(f), /scene_shell|showMissionEnvironment|travel|endingCinematic|createTravel|current_mission\s*=/, f);
  }
  const main = read('js/main.js');
  const revisit = main.slice(main.indexOf('function mountRevisit'), main.indexOf('// SD-12 After Hours: polls'));
  assert.doesNotMatch(revisit, /showMissionEnvironment|sceneShell\.|travel\.|ending\.|advanceMission|submitDecision/);
  assert.match(main, /const settling = Boolean\(travel\?\.isBusy\(\)\) \|\| Boolean\(ending\?\.active\(\)\);/, 'explore is off while a cinematic settles');
});
