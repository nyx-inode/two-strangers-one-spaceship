// Integrated Task 13.4 checks for treasure navigation, incoming requests, history, room isolation and responsive layout
// (approved disposable project only; see README.md). It reuses the accepted lifecycle: one discovery and one request are set up
// through the RPCs, then the browser checks what the owner needs to see. It does not repeat the full redemption lifecycle,
// the nine discoveries, the ending cinematics or the AIRLOCK suite.
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { approvedPublicConfig, repoRequire, toolRequire, makeRecorder, APP_URL, EVIDENCE_DIR, REPO } from './browser_env.mjs';

const { createClient } = repoRequire()('@supabase/supabase-js');
const { chromium } = toolRequire()('playwright-core');
const cfg = approvedPublicConfig(); // throws unless the approved disposable project is configured
const storageKey = `sb-${new URL(cfg.url).hostname.split('.')[0]}-auth-token`;
const { rows, record } = makeRecorder();
const EVID = join(EVIDENCE_DIR, 'integrated');
mkdirSync(EVID, { recursive: true });
const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
const TREASURE = 'whispering_seed';
const must = (result, label) => { if (result.error) throw new Error(`${label}: ${result.error.message}`); return result.data; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function anon() {
  const client = createClient(cfg.url, cfg.anon, options);
  const auth = await client.auth.signInAnonymously();
  if (auth.error) throw new Error('anonymous sign-in failed');
  return { client, session: auth.data.session, userId: auth.data.user.id };
}
async function completedRoom(captain, copilot, token) {
  const created = must(await captain.client.rpc('create_room'), 'create_room');
  must(await copilot.client.rpc('join_room', { p_token: created[0].invite_token }), 'join_room');
  const roomId = created[0].room_id;
  for (let m = 1; m <= 5; m += 1) {
    must(await captain.client.rpc('submit_decision', { p_room_id: roomId, p_mission_number: m, p_choice: 0 }), `captain m${m}`);
    must(await copilot.client.rpc('submit_decision', { p_room_id: roomId, p_mission_number: m, p_choice: 0 }), `copilot m${m}`);
    if (m < 5) must(await captain.client.rpc('advance_mission', { p_room_id: roomId, p_expected_mission: m }), `advance ${m}`);
  }
  return roomId;
}
async function endingOf(client, roomId) {
  const { data } = await client.from('rooms').select('ending_code, status').eq('id', roomId).single();
  return JSON.stringify(data ?? {});
}

// ---- Setup through the RPCs (not the feature under test) ---------------------------------------------------------------
const captain = await anon();
const copilot = await anon();
const outsider = await anon(); // second room's captain: used for room-switching isolation
const roomA = await completedRoom(captain, copilot);
must(await captain.client.rpc('elysium_discover', { p_room_id: roomA, p_treasure_id: TREASURE }), 'elysium_discover');
const ents = must(await captain.client.from('elysium_entitlements').select('id, owner_user_id, status').eq('room_id', roomA).eq('treasure_id', TREASURE), 'read entitlements');
const mine = ents.find((e) => e.owner_user_id === captain.userId);
must(await captain.client.rpc('elysium_request', { p_room_id: roomA, p_entitlement_id: mine.id }), 'elysium_request');
const endingBefore = await endingOf(captain.client, roomA);
const roomBCreated = must(await outsider.client.rpc('create_room'), 'create_room B');
const roomB = roomBCreated[0].room_id;

const browser = await chromium.launch({ channel: 'chrome', headless: true });
async function openPage(who, width = 1440) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  await ctx.addInitScript(([key, value]) => { try { if (!localStorage.getItem(key)) localStorage.setItem(key, value); } catch { /* about:blank */ } },
    [storageKey, JSON.stringify(who.session)]);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('about:blank');
  return { ctx, page, errors };
}
const go = async (page, hash) => {
  await page.goto(`${APP_URL}${hash}`, { waitUntil: 'load', timeout: 60000 });
  await sleep(1500);
};
const count = (page, sel) => page.locator(sel).count().catch(() => 0);

try {
  // ---- Co-Pilot: incoming request across screens -------------------------------------------------------------------
  const cop = await openPage(copilot);
  await go(cop.page, `#/room/${roomA}`);
  // The incoming list loads asynchronously after the room renders, so wait for the banner instead of sampling once.
  const bannerShown = await cop.page.locator('#treasure-banner-open').waitFor({ state: 'visible', timeout: 20000 }).then(() => true, () => false);
  record('N1', 'Incoming request banner shows on the cockpit for the partner', bannerShown);
  if (bannerShown) await cop.page.locator('#treasure-banner-open').click();
  await sleep(1200);
  // The banner opens the incoming treasure itself (its detail route); the chest list is also a correct destination.
  record('N2', 'Opening the banner reaches the incoming treasure in the Treasure Chest', cop.page.url().includes(`#/room/${roomA}/treasure`), cop.page.url());
  const accept = cop.page.getByRole('button', { name: 'Challenge Accepted' });
  record('N3', 'Incoming request offers the accept action', (await accept.count()) > 0);
  if ((await accept.count()) > 0) await accept.first().click();
  await sleep(2000);
  const copEnt = (await copilot.client.from('elysium_entitlements').select('status').eq('room_id', roomA).eq('treasure_id', TREASURE)).data;
  record('N4', 'Partner response is saved on the server (captain entitlement accepted)',
    (await captain.client.from('elysium_entitlements').select('status').eq('room_id', roomA).eq('treasure_id', TREASURE).eq('owner_user_id', captain.userId)).data?.[0]?.status === 'accepted',
    JSON.stringify(copEnt));
  await cop.page.reload({ waitUntil: 'load' });
  await sleep(1500);
  record('N5', 'After refresh the accepted request no longer shows as incoming', (await count(cop.page, '.treasure-incoming')) === 0);
  await cop.page.goBack().catch(() => {});
  await sleep(800);
  await cop.page.goForward().catch(() => {});
  await sleep(800);
  record('N6', 'Back and forward keep the chest route', cop.page.url().includes(`#/room/${roomA}/treasure`), cop.page.url());
  const cntOther = await cop.errors.length;
  record('N7', 'Co-Pilot: no page errors through the request flow', cntOther === 0, cop.errors.slice(0, 2).join(' | ') || 'none');
  await cop.ctx.close();

  // ---- Captain: status update, detail navigation, refresh, history, cross-feature navigation -------------------------
  const cap = await openPage(captain);
  await go(cap.page, `#/room/${roomA}/treasure`);
  record('C1', 'Captain sees the accepted status on the treasure card', (await count(cap.page, '.treasure-card.status-accepted')) > 0);
  await go(cap.page, `#/room/${roomA}/treasure/${TREASURE}`);
  record('C2', 'Treasure detail route renders with a return control', (await count(cap.page, '#treasure-return')) > 0);
  await cap.page.reload({ waitUntil: 'load' });
  await sleep(1500);
  record('C3', 'Treasure detail survives refresh', (await count(cap.page, '#treasure-return')) > 0);
  await cap.page.goBack().catch(() => {});
  await sleep(1000);
  record('C4', 'Back from detail returns to the chest list', cap.page.url().includes(`#/room/${roomA}/treasure`) && (await count(cap.page, '#treasure-return')) === 0, cap.page.url());
  await cap.page.goForward().catch(() => {});
  await sleep(1000);
  record('C5', 'Forward returns to the detail route', cap.page.url().includes(`/treasure/${TREASURE}`), cap.page.url());
  for (const [label, hash, ok] of [
    ['cockpit', `#/room/${roomA}`, (p) => p.url().endsWith(roomA)],
    ['Elysium revisit', `#/room/${roomA}/elysium`, (p) => p.url().includes('/elysium')],
    ['Journal (Ship\'s Log)', `#/room/${roomA}/journal`, (p) => p.url().includes('/journal')],
    ['Captain\'s Quarters route', `#/room/${roomA}/after-hours`, (p) => p.url().includes('/after-hours')],
  ]) {
    await go(cap.page, hash);
    record(`X-${label}`, `Navigation reaches ${label} without error`, ok(cap.page) && cap.errors.length === 0, cap.page.url());
  }
  // Ending state and the treasure flow must not change each other.
  const endingAfter = await endingOf(captain.client, roomA);
  record('I1', 'Treasure actions and navigation leave the ending and room state unchanged', endingBefore === endingAfter, `${endingBefore} vs ${endingAfter}`);
  await cap.ctx.close();

  // ---- Room switching and isolation -------------------------------------------------------------------------------
  const other = await openPage(outsider);
  await go(other.page, `#/room/${roomB}/treasure`);
  record('R1', 'Room B chest shows no room A card (no state leak after room switching)', (await count(other.page, `#treasure-card-${TREASURE}`)) === 0);
  record('R2', 'Room B shows no incoming banner from room A', (await count(other.page, '#treasure-banner-open')) === 0);
  await go(other.page, `#/room/${roomA}/treasure`);
  record('R3', 'Outsider is refused room A (not a member, no room content)', (await count(other.page, `#treasure-card-${TREASURE}`)) === 0);
  await other.ctx.close();

  // ---- Responsive: chest list and detail at 320, 390, 768 and 1440 px --------------------------------------------------
  for (const width of [320, 390, 768, 1440]) {
    const ctx = await openPage(captain, width);
    await go(ctx.page, `#/room/${roomA}/treasure`);
    const overflow = await ctx.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    record(`P${width}.1`, `${width}px chest: no horizontal overflow`, overflow <= 1, `overflow=${overflow}px`);
    const small = await ctx.page.evaluate(() => Array.from(document.querySelectorAll('.treasure-button, .treasure-card, .treasure-filter'))
      .filter((n) => { const b = n.getBoundingClientRect(); return b.width > 0 && (b.width < 44 || b.height < 44); })
      .map((n) => n.id || n.className).slice(0, 5));
    record(`P${width}.2`, `${width}px chest: controls at least 44 px`, small.length === 0, small.join(', ') || 'all 44 px or larger');
    await ctx.page.screenshot({ path: join(EVID, `chest-${width}.png`), fullPage: false });
    await go(ctx.page, `#/room/${roomA}/treasure/${TREASURE}`);
    const overflowDetail = await ctx.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    record(`P${width}.3`, `${width}px detail: no horizontal overflow`, overflowDetail <= 1, `overflow=${overflowDetail}px`);
    await ctx.page.screenshot({ path: join(EVID, `detail-${width}.png`), fullPage: false });
    record(`P${width}.4`, `${width}px: no page errors`, ctx.errors.length === 0, ctx.errors.slice(0, 2).join(' | ') || 'none');
    await ctx.ctx.close();
  }
} finally {
  await browser.close();
}
const failed = rows.filter((r) => r.ok !== true);
console.log(`rooms: A=${roomA.slice(0, 8)} B=${roomB.slice(0, 8)}`);
console.log(`integrated acceptance: ${rows.length - failed.length}/${rows.length} pass`);
process.exit(failed.length ? 1 : 0);
