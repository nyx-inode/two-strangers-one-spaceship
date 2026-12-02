// Browser acceptance for the four ending cinematics (approved disposable project only; see README.md).
// The cinematic is designed to start after the Mission 5 reveal is seen live (js/main.js renderReveal sets the ending input;
// js/cinematic/ending_controller.js plays once per room per client). A completed room loaded cold does not play it. So each case:
//   1. Creates a room through the public RPCs and completes missions 1-4 (captain and copilot choices from the approved balance).
//   2. Captain submits Mission 5. The captain's browser context is opened on that room, waiting for the partner.
//   3. Copilot submits Mission 5 through the RPC. The captain's page reveals it live and the cinematic should follow.
//   4. Checks: the database ending_code matches the expected ending; the cinematic starts and reaches rest; the approved title and
//      destination are shown; post-ending navigation is offered; a reload does not replay the cinematic; no page errors.
// Captain's browser only. The copilot is driven through RPC, not a browser.
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { approvedPublicConfig, repoRequire, toolRequire, makeRecorder, APP_URL, EVIDENCE_DIR, REPO } from './browser_env.mjs';

const { createClient } = repoRequire()('@supabase/supabase-js');
const { chromium } = toolRequire()('playwright-core');
const cfg = approvedPublicConfig(); // throws unless the approved disposable project is configured
const storageKey = `sb-${new URL(cfg.url).hostname.split('.')[0]}-auth-token`;
const { ENDINGS } = await import(pathToFileURL(join(REPO, 'js/content/endings.js')).href);
const { rows, record } = makeRecorder();
const EVID = join(EVIDENCE_DIR, 'endings');
mkdirSync(EVID, { recursive: true });

// [captain, copilot] zero-based choices for missions 1-5 (V2 sequences, verified against sql/10 and endings.js).
const CASES = [
  { code: 'starlight_synchrony', pairs: [[3, 1], [0, 0], [0, 0], [0, 0], [0, 0]] },
  { code: 'glorious_detour', pairs: [[3, 0], [0, 0], [0, 0], [0, 0], [0, 0]] },
  { code: 'beautifully_unqualified', pairs: [[0, 0], [3, 1], [0, 0], [0, 0], [0, 0]] },
  { code: 'questionable_success', pairs: [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]] },
];
const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const must = (result, label) => { if (result.error) throw new Error(`${label}: ${result.error.message}`); return result.data; };

// Steps 1 and 2: setup through missions 1-4, then the captain's Mission 5 choice.
async function setupRoom(testCase) {
  const captain = createClient(cfg.url, cfg.anon, options);
  const copilot = createClient(cfg.url, cfg.anon, options);
  const capAuth = await captain.auth.signInAnonymously();
  const copAuth = await copilot.auth.signInAnonymously();
  if (capAuth.error || copAuth.error) throw new Error('anonymous sign-in failed');
  const created = must(await captain.rpc('create_room'), 'create_room');
  must(await copilot.rpc('join_room', { p_token: created[0].invite_token }), 'join_room');
  const roomId = created[0].room_id;
  for (let m = 1; m <= 4; m += 1) {
    const [c, p] = testCase.pairs[m - 1];
    must(await captain.rpc('submit_decision', { p_room_id: roomId, p_mission_number: m, p_choice: c }), `captain m${m}`);
    must(await copilot.rpc('submit_decision', { p_room_id: roomId, p_mission_number: m, p_choice: p }), `copilot m${m}`);
    must(await captain.rpc('advance_mission', { p_room_id: roomId, p_expected_mission: m }), `advance ${m}`);
  }
  must(await captain.rpc('submit_decision', { p_room_id: roomId, p_mission_number: 5, p_choice: testCase.pairs[4][0] }), 'captain m5');
  return { roomId, copilot, captain, session: capAuth.data.session, copilotChoice: testCase.pairs[4][1] };
}

// Step 4 readback helper.
async function readEnding(captain, roomId) {
  const { data } = await captain.from('rooms').select('ending_code, status').eq('id', roomId).single();
  return data ?? {};
}

async function openRoom(browser, room) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(([key, value]) => { try { if (!localStorage.getItem(key)) localStorage.setItem(key, value); } catch { /* about:blank */ } },
    [storageKey, JSON.stringify(room.session)]);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('about:blank');
  await page.goto(`${APP_URL}#/room/${room.roomId}`, { waitUntil: 'load', timeout: 60000 });
  return { ctx, page, errors };
}

// Returns the distinct overlay phases seen in order, until 'resting' (if requested) or the deadline.
async function watchPhases(page, untilResting, ms) {
  const seen = [];
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const phase = await page.locator('#ending-overlay').getAttribute('data-phase').catch(() => null);
    if (phase && seen[seen.length - 1] !== phase) seen.push(phase);
    if (untilResting && phase === 'resting') break;
    await sleep(500);
  }
  return seen;
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const [index, testCase] of CASES.entries()) {
    const n = index + 1;
    const expected = ENDINGS.find((e) => e.code === testCase.code);
    const room = await setupRoom(testCase);
    const live = await openRoom(browser, room); // captain's page waits on Mission 5
    await sleep(4000); // let the captain's page render the waiting mission before the partner's choice arrives
    must(await room.copilot.rpc('submit_decision', { p_room_id: room.roomId, p_mission_number: 5, p_choice: room.copilotChoice }), 'copilot m5');
    const phases = await watchPhases(live.page, true, 300000);
    await live.page.screenshot({ path: join(EVID, `${testCase.code}-resting.png`) }).catch(() => {});

    const endingRow = await readEnding(room.captain, room.roomId);
    record(`E${n}.0`, `${testCase.code}: database ending_code matches the approved balance`,
      endingRow.ending_code === testCase.code && endingRow.status === 'completed', `ending=${endingRow.ending_code} status=${endingRow.status}`);
    record(`E${n}.1`, `${testCase.code}: cinematic starts after the live Mission 5 reveal (loading or playing)`,
      phases.some((p) => p === 'loading' || p === 'playing'), phases.join(' > ') || 'no overlay phase observed');
    record(`E${n}.2`, `${testCase.code}: cinematic reaches rest`, phases.includes('resting'), phases.join(' > '));
    const heading = (await live.page.locator('#ending-heading').textContent().catch(() => '')).trim();
    record(`E${n}.3`, `${testCase.code}: heading shows the approved title`, heading === expected.title, heading);
    const destination = (await live.page.locator('#ending-destination').textContent().catch(() => '')).trim();
    record(`E${n}.4`, `${testCase.code}: destination shows the approved destination`,
      destination === `Destination: ${expected.destination}`, destination);
    const offers = await live.page.locator('#ending-journal-offer, #journal-offer').count().catch(() => 0);
    record(`E${n}.5`, `${testCase.code}: post-ending navigation offered (Adventure Journal)`, offers > 0, `controls=${offers}`);
    const liveErrors = [...live.errors];
    await live.ctx.close();

    // Reload: the cinematic must not replay.
    const again = await openRoom(browser, room);
    const after = await watchPhases(again.page, false, 30000);
    const replayed = after.some((p) => p === 'loading' || p === 'playing' || p === 'hud-out' || p === 'cockpit-out');
    record(`E${n}.6`, `${testCase.code}: no cinematic replay after reload`, !replayed, after.join(' > ') || 'overlay idle');
    record(`E${n}.7`, `${testCase.code}: no page errors`, liveErrors.length === 0 && again.errors.length === 0,
      [...liveErrors, ...again.errors].slice(0, 2).join(' | ') || 'none');
    await again.ctx.close();
  }
} finally {
  await browser.close();
}
const failed = rows.filter((r) => r.ok !== true);
console.log(`ending acceptance: ${rows.length - failed.length}/${rows.length} pass`);
process.exit(failed.length ? 1 : 0);
