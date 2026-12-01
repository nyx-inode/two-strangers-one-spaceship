// Deterministic live verification of two AIRLOCK formats: Read More (a long scenario card) and Black Box.
//
// How the fixture is deterministic (no bank change, no seed change, no preview, no fake API):
//   1. The harness creates the room and both players' anonymous sessions through the real RPCs, and gives each browser
//      context its own session (localStorage), so the browsers are the two real players.
//   2. start_after_hours returns a new session with a server-generated seed. The harness reads that seed (the player's own
//      row) and evaluates the production generator, the same call planNext makes, for round 1 at Spicy 18+ with the room's
//      fingerprint history. A session whose predicted card is not the wanted format is ended and the next one is started.
//      No round is opened during the search.
//   3. The browsers then play the session through the real UI. The production planner opens the round, and the harness checks
//      that the server stored exactly the predicted fingerprint and kind.
//
// Safeguards: the configured host must be the approved disposable project; every write is an authorised RPC for a member of
// the room; a session the run opens is ended through end_after_hours in a finally block, even when a check fails.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { REPO, APP_URL, EVIDENCE_DIR, toolRequire, repoRequire, approvedPublicConfig, makeRecorder } from './browser_env.mjs';

const { chromium } = toolRequire()('playwright-core');
const { createClient } = repoRequire()('@supabase/supabase-js');
const { generate } = await import(pathToFileURL(join(REPO, 'js/after_hours/generator.js')).href);
const { record, rows } = makeRecorder();
mkdirSync(EVIDENCE_DIR, { recursive: true });
const shot = (page, name) => page.screenshot({ path: join(EVIDENCE_DIR, `${name}.png`) }).catch(() => {});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vis = (page, sel) => page.locator(sel).first().isVisible().catch(() => false);
const count = (page, sel) => page.locator(sel).count().catch(() => 0);
const waitVis = (page, sel, ms = 30000) => page.locator(sel).first().waitFor({ state: 'visible', timeout: ms }).then(() => true, () => false);
const waitEnabled = async (page, sel, ms = 40000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (await page.locator(sel).first().isEnabled().catch(() => false)) return true; await sleep(500); }
  return false;
};
const textOf = (page, sel) => page.locator(sel).first().textContent().catch(() => '');

const cfg = approvedPublicConfig();
const clientOptions = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
const capNode = createClient(cfg.url, cfg.anon, clientOptions);
const copNode = createClient(cfg.url, cfg.anon, clientOptions);
const capAuth = await capNode.auth.signInAnonymously();
const copAuth = await copNode.auth.signInAnonymously();
if (capAuth.error || copAuth.error) throw new Error('anonymous sign-in failed');
const storageKey = `sb-${new URL(cfg.url).hostname.split('.')[0]}-auth-token`;

const openSessions = new Set(); // sessions this run started and has not ended
let browser = null;
const pageErrors = [];
const { rows: _rows } = { rows: rows };

async function main() {
  // ---- room and missions through the RPCs (setup, not the feature under test) --------------------------------------
  const created = await capNode.rpc('create_room');
  if (created.error) throw new Error('create_room failed');
  const room = created.data[0];
  const roomId = room.room_id;
  const joined = await copNode.rpc('join_room', { p_token: room.invite_token });
  if (joined.error) throw new Error('join_room failed');
  for (let m = 1; m <= 5; m += 1) {
    for (const c of [capNode, copNode]) {
      const r = await c.rpc('submit_decision', { p_room_id: roomId, p_mission_number: m, p_choice: 0 });
      if (r.error) throw new Error(`submit_decision ${m} failed`);
    }
    if (m < 5) {
      const a = await capNode.rpc('advance_mission', { p_room_id: roomId, p_expected_mission: m });
      if (a.error) throw new Error('advance failed');
    }
  }
  record('S0', 'Fixture room created and both players are members (RPC setup)', true, `room prefix ${roomId.slice(0, 8)}; missions complete`);

  const roomFingerprints = async () => {
    const { data, error } = await capNode.from('after_hours_fingerprints').select('fingerprint, used_at').eq('room_id', roomId).order('used_at', { ascending: true });
    if (error) throw new Error('fingerprint read failed');
    return data.map((row) => row.fingerprint);
  };
  const findSession = async (predicate, label, maxTries = 90) => {
    for (let i = 1; i <= maxTries; i += 1) {
      const started = await capNode.rpc('start_after_hours', { p_room_id: roomId });
      if (started.error) throw new Error(`start_after_hours failed during search: ${started.error.message}`);
      const session = started.data;
      openSessions.add(session.id);
      const history = await roomFingerprints();
      const predicted = generate(String(session.seed), 1, 4, session.pressure ?? 0, history, null, '');
      if (predicate(predicted)) return { session, predicted, tries: i, history };
      const ended = await capNode.rpc('end_after_hours', { p_session: session.id });
      if (ended.error) throw new Error('end_after_hours failed during search');
      openSessions.delete(session.id);
    }
    throw new Error(`no ${label} session in ${maxTries} tries`);
  };
  const firstRound = async (sessionId) => {
    const { data } = await capNode.from('after_hours_rounds').select('id, round_number, kind, fingerprint, level').eq('session_id', sessionId).order('round_number');
    return data || [];
  };

  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const contextFor = async (session) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript(([key, value]) => { try { if (!localStorage.getItem(key)) localStorage.setItem(key, value); } catch { /* about:blank has no storage */ } }, [storageKey, JSON.stringify(session)]);
    return ctx;
  };
  const cap = await (await contextFor(capAuth.data.session)).newPage();
  const cop = await (await contextFor(copAuth.data.session)).newPage();
  for (const p of [cap, cop]) p.on('pageerror', (e) => pageErrors.push(e.message.slice(0, 140)));

  // A fresh document for every entry: a same-URL hash navigation does not reload the app state.
  const enterAirlock = async (page) => {
    await page.goto('about:blank');
    await page.goto(`${APP_URL}#/room/${roomId}/after-hours`, { waitUntil: 'load', timeout: 60000 });
    for (let i = 0; i < 6; i += 1) {
      if (await vis(page, '#airlock-screen')) break;
      if (await vis(page, '#quarters-play-airlock')) await page.locator('#quarters-play-airlock').click();
      else if (await vis(page, '#quarters-adult-confirm')) await page.locator('#quarters-adult-confirm').click();
      else if (await vis(page, '#open-after-hours')) await page.locator('#open-after-hours').click();
      else await sleep(700);
    }
    return waitVis(page, '#airlock-screen', 60000);
  };
  // Both players confirm Spicy 18+ through the explicit consent form (general tick, Spicy tick, submit).
  const consentSpicy = async (page) => {
    if (await vis(page, '#airlock-open')) await page.locator('#airlock-open').click();
    if (!(await waitVis(page, '#airlock-adult', 30000))) return false;
    await page.locator('#airlock-adult').check().catch(() => page.locator('#airlock-adult').click());
    await page.locator('#airlock-level-4').click();
    await page.locator('#airlock-spicy-confirm').click();
    await page.locator('#airlock-consent').click();
    return waitVis(page, '#airlock-status', 30000);
  };

  // ---- Phase BB: Black Box, round 1 -----------------------------------------------------------------------------------
  let bb = null;
  try {
    bb = await findSession((g) => g.kind === 'black_box', 'black box', 200);
    record('F0a', 'Black Box fixture: a session whose predicted round 1 at Spicy 18+ is a Black Box card', true, `found after ${bb.tries} session(s); predicted kind ${bb.predicted.kind}, format ${bb.predicted.format}`);
  } catch (error) {
    record('F0a', 'Black Box fixture', false, error.message);
  }
  if (bb) {
    const enteredCap = await enterAirlock(cap);
    const enteredCop = await enterAirlock(cop);
    record('BB1', 'Both players reach AIRLOCK for the Black Box session', enteredCap && enteredCop, `captain ${enteredCap}; copilot ${enteredCop}`);
    const consentCap = await consentSpicy(cap);
    const consentCop = await consentSpicy(cop);
    const active = await waitVis(cap, '#airlock-open-next', 40000);
    record('BB2', 'Both players confirm Spicy 18+ explicitly; the session becomes active', consentCap && consentCop && active, `consent captain ${consentCap}; copilot ${consentCop}; round control on captain ${active}`);
    await shot(cap, 'bb-consent-captain');
    await cap.locator('#airlock-open-next').click();
    const capCase = await waitVis(cap, '#airlock-case', 40000);
    const copCase = await waitVis(cop, '#airlock-case', 40000);
    const stored = (await firstRound(bb.session.id))[0];
    record('BB3', 'Black Box round opens on both screens; the server stored the predicted kind and fingerprint',
      capCase && copCase && stored && stored.kind === 'black_box' && stored.fingerprint === bb.predicted.fingerprint,
      `black-box case visible captain ${capCase}, copilot ${copCase}; stored kind ${stored && stored.kind}; stored fingerprint equals prediction: ${Boolean(stored && stored.fingerprint === bb.predicted.fingerprint)}`);
    await shot(cap, 'bb-sealing-captain');
    await shot(cop, 'bb-sealing-copilot');

    const controlsCap = await count(cap, '#airlock-answer-0, #airlock-answer-1');
    const controlsCop = await count(cop, '#airlock-answer-0, #airlock-answer-1');
    const labels = await cap.locator('#airlock-answer-0, #airlock-answer-1').evaluateAll((nodes) => nodes.map((n) => n.getAttribute('aria-label')));
    record('BB4', 'Both players see the same two private answer controls for the Black Box', controlsCap === 2 && controlsCop === 2, `controls captain ${controlsCap}, copilot ${controlsCop}; labels: ${labels.join(' | ').slice(0, 160)}`);

    // Partner privacy before both seal: the captain seals; the copilot is still sealing and sees no reveal.
    await cap.locator('#airlock-answer-0').click();
    await cap.locator('#airlock-seal').click();
    const waitingCap = await waitVis(cap, '#airlock-status', 30000);
    await sleep(1500);
    const copRevealBefore = await count(cop, '[id^=airlock-reveal]');
    const copStillSealing = await vis(cop, '#airlock-seal');
    record('BB5', 'Partner privacy before both seal: the copilot still seals and sees no reveal or outcome', waitingCap && copRevealBefore === 0 && copStillSealing,
      `captain waiting ${waitingCap}; copilot reveal elements ${copRevealBefore}; copilot seal control visible ${copStillSealing}`);

    await cop.locator('#airlock-answer-1').click();
    await cop.locator('#airlock-seal').click();
    const revealCap = await waitVis(cap, '[id^=airlock-reveal]', 45000);
    const revealCop = await waitVis(cop, '[id^=airlock-reveal]', 45000);
    const resultCap = await textOf(cap, '#airlock-reveal-result');
    const resultCop = await textOf(cop, '#airlock-reveal-result');
    const mutual = /black box (opens|stays sealed)/i.test(resultCap);
    record('BB6', 'After legitimate reveal both players see the same mutual result (the Black Box outcome, not either answer)', revealCap && revealCop && mutual && resultCap === resultCop,
      `captain "${resultCap.slice(0, 80)}"; copilot "${resultCop.slice(0, 80)}"; identical: ${resultCap === resultCop}`);
    await shot(cap, 'bb-reveal-captain');
    await shot(cop, 'bb-reveal-copilot');

    const revealText = await cap.locator('[id^=airlock-reveal], #airlock-reveal-result').evaluateAll((n) => n.map((x) => x.textContent).join(' | '));
    const leaked = labels.filter((label) => label && revealText.includes(label.replace(/^Your answer: /, '')));
    record('BB7', 'Individual Black Box answers are not disclosed in the reveal', leaked.length === 0, `answer labels found in the reveal area: ${leaked.length}`);

    const nextReady = await waitEnabled(cap, '#airlock-open-next', 30000);
    if (nextReady) await cap.locator('#airlock-open-next').click();
    const round2 = await waitVis(cop, '#airlock-seal', 40000);
    record('BB8', 'Continuation: the next round opens for both players at the same agreed Spicy category', nextReady && round2, `next round opened: ${round2}`);
    // The Black Box session's fixture is ended before the next search (the room history keeps its fingerprints).
    const ended = await capNode.rpc('end_after_hours', { p_session: bb.session.id });
    if (!ended.error) openSessions.delete(bb.session.id);
  }

  // ---- Phase RM: Read More, a long scenario card ----------------------------------------------------------------------
  let rm = null;
  try {
    rm = await findSession((g) => g.kind === 'standard' && g.format === 'scenario', 'scenario');
    record('F0b', 'Read More fixture: a session whose predicted round 1 at Spicy 18+ is a long scenario card', true, `found after ${rm.tries} session(s); predicted format ${rm.predicted.format}; room history size ${rm.history.length}`);
  } catch (error) {
    record('F0b', 'Read More fixture', false, error.message);
  }
  if (rm) {
    const reCap = await enterAirlock(cap);
    const reCop = await enterAirlock(cop);
    const consentCap2 = await consentSpicy(cap);
    const consentCop2 = await consentSpicy(cop);
    const enabled = await waitEnabled(cap, '#airlock-open-next', 40000);
    record('RM1', 'Both players reach AIRLOCK and confirm Spicy 18+ for the Read More session', reCap && reCop && consentCap2 && consentCop2 && enabled,
      `entered ${reCap}/${reCop}; consent ${consentCap2}/${consentCop2}; open-next enabled ${enabled}`);
    if (enabled) await cap.locator('#airlock-open-next').click();
    await waitVis(cop, '#airlock-seal', 40000);
    const storedRm = (await firstRound(rm.session.id))[0];
    const titleCap = await textOf(cap, '#airlock-scenario-title');
    const titleCop = await textOf(cop, '#airlock-scenario-title');
    const promptCap = await textOf(cap, '#airlock-prompt');
    const promptCop = await textOf(cop, '#airlock-prompt');
    record('RM2', 'Both players receive the same question; the server stored the predicted scenario fingerprint',
      Boolean(storedRm && storedRm.fingerprint === rm.predicted.fingerprint) && titleCap === titleCop && promptCap === promptCop && promptCap.length > 0,
      `stored fingerprint equals prediction: ${Boolean(storedRm && storedRm.fingerprint === rm.predicted.fingerprint)}; title captain "${titleCap.slice(0, 50)}" identical on copilot: ${titleCap === titleCop}; prompt identical: ${promptCap === promptCop}`);
    await shot(cap, 'rm-collapsed-captain');

    const roundLabelBefore = await textOf(cap, '#airlock-round');
    const readMoreVisible = await vis(cap, '#airlock-read-more');
    if (readMoreVisible) await cap.locator('#airlock-read-more').click({ timeout: 10000 });
    await sleep(400);
    const expanded = await vis(cap, '#airlock-read-less');
    const descAfter = await cap.locator('[id^=airlock-scenario-desc]').evaluateAll((n) => n.map((x) => x.textContent).join(' ')).catch(() => '');
    const promptAfterExpand = await textOf(cap, '#airlock-prompt');
    const roundLabelAfter = await textOf(cap, '#airlock-round');
    record('RM3', 'Read More expands the scenario text; the question and the round are unchanged',
      readMoreVisible && expanded && descAfter.length > 0 && promptAfterExpand === promptCap && roundLabelAfter === roundLabelBefore,
      `read more visible ${readMoreVisible}; read less shown ${expanded}; description length ${descAfter.length}; question unchanged ${promptAfterExpand === promptCap}; round label unchanged ${roundLabelAfter === roundLabelBefore}`);
    await shot(cap, 'rm-expanded-captain');
    if (await vis(cop, '#airlock-read-more')) await cop.locator('#airlock-read-more').click({ timeout: 10000 }).catch(() => {});
    await sleep(400);
    const copExpanded = await vis(cop, '#airlock-read-less');
    record('RM4', 'Each player can expand the card on their own screen; the shared question is identical',
      copExpanded && (await textOf(cop, '#airlock-prompt')) === promptCap, `copilot read less shown ${copExpanded}; prompt identical ${(await textOf(cop, '#airlock-prompt')) === promptCap}`);
    await cap.locator('#airlock-read-less').click({ timeout: 10000 }).catch(() => {});
    const collapsedAgain = !(await vis(cap, '#airlock-read-less'));
    record('RM5', 'Read less collapses the scenario text again', collapsedAgain, `read less hidden after collapse: ${collapsedAgain}`);

    const answers = await count(cap, '[id^=airlock-answer-]');
    const minTarget = await cap.evaluate(() => Math.min(...Array.from(document.querySelectorAll('#airlock-screen button'))
      .filter((b) => b.getBoundingClientRect().width > 0).map((b) => Math.min(b.getBoundingClientRect().width, b.getBoundingClientRect().height))));
    record('RM6', 'Answer controls are present and touch targets are at least 44 px on the Read More card', answers >= 2 && minTarget >= 44,
      `answer controls ${answers}; smallest button side ${Math.round(minTarget)} px`);
    await shot(cap, 'rm-controls-captain');

    await cap.locator('#airlock-answer-0').click();
    await cap.locator('#airlock-seal').click();
    await waitVis(cap, '#airlock-status', 30000);
    await cop.locator('#airlock-answer-1').click();
    await cop.locator('#airlock-seal').click();
    const rc = await waitVis(cap, '[id^=airlock-reveal]', 45000);
    const rp = await waitVis(cop, '[id^=airlock-reveal]', 45000);
    record('RM7', 'The Read More round completes normally: both answers revealed on both screens', rc && rp, `reveal captain ${rc}; copilot ${rp}`);
    await shot(cap, 'rm-reveal-captain');
    await shot(cop, 'rm-reveal-copilot');
  }
}

let exitCode = 1;
try {
  await main();
} catch (error) {
  record('X', 'Run aborted', false, String(error.message || error).split('\n')[0].slice(0, 200));
} finally {
  // Every session this run opened and did not end is ended through the authorised RPC (captain identity, room member).
  for (const id of openSessions) {
    const r = await capNode.rpc('end_after_hours', { p_session: id });
    record(`Z-${id.slice(0, 8)}`, 'Session opened by this run is ended through the authorised RPC', !r.error, r.error ? r.error.message : 'ended');
  }
  if (browser) await browser.close();
  const failed = rows.filter((r) => r.ok === false);
  const notTested = rows.filter((r) => r.ok === null).map((r) => r.id);
  writeFileSync(join(EVIDENCE_DIR, 'formats-results.json'), JSON.stringify({ rows, pageErrors, notTested }, null, 2));
  console.error(`FORMATS: ${failed.length === 0 ? 'PASSED' : 'NOT PASSED'} (${rows.filter((r) => r.ok === true).length}/${rows.length} pass; not tested: ${notTested.join(',') || 'none'}); page errors: ${pageErrors.length}`);
  exitCode = failed.length === 0 ? 0 : 1;
}
process.exit(exitCode);
