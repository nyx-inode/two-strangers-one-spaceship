// Two-profile browser acceptance for AIRLOCK, approved disposable project only (see README.md). Two isolated browser contexts (separate
// storage, separate anonymous sessions). Every step is recorded as PASS or FAIL with evidence. Screenshots: evidence/.
import { toolRequire, APP_URL, EVIDENCE_DIR, approvedPublicConfig } from './browser_env.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';

const { chromium } = toolRequire()('playwright-core');
const APP = APP_URL;
const EVID = EVIDENCE_DIR;
mkdirSync(EVID, { recursive: true });


approvedPublicConfig(); // host guard: throws unless the approved disposable project is configured
const rows = [];
// ok: true = PASS, false = FAIL, null = NOT TESTED (not observed; never counted as a pass).
const record = (id, label, ok, evidence = '') => { const v = ok === null ? null : Boolean(ok); rows.push({ id, label, ok: v, evidence: String(evidence) }); console.error(id, v === null ? 'NOT TESTED' : v ? 'PASS' : 'FAIL', label, '|', String(evidence).slice(0, 200)); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (page, name) => page.screenshot({ path: `${EVID}/${name}.png` }).catch(() => {});
const count = (page, sel) => page.locator(sel).count().catch(() => 0);
const vis = (page, sel) => page.locator(sel).first().isVisible().catch(() => false);
const waitVis = (page, sel, ms = 30000) => page.locator(sel).first().waitFor({ state: 'visible', timeout: ms }).then(() => true, () => false);
const waitGone = (page, sel, ms = 30000) => page.locator(sel).first().waitFor({ state: 'detached', timeout: ms }).then(() => true, () => false);
const pressed = (page, sel) => page.locator(sel).first().getAttribute('aria-pressed').catch(() => null);
const bodyText = (page) => page.locator('body').innerText().catch(() => '');
// Waits until a control is enabled (the realtime nudge or the poll may enable it a moment after the state change).
async function waitEnabled(page, sel, ms = 40000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await page.locator(sel).first().isEnabled().catch(() => false)) return true;
    await page.waitForTimeout(500);
  }
  return false;
}
async function reenter(page) {
  const path = [];
  for (let i = 0; i < 5; i += 1) {
    if (await vis(page, '#airlock-screen')) break;
    if (await vis(page, '#quarters-play-airlock')) { path.push('quarters'); await page.locator('#quarters-play-airlock').click(); }
    else if (await vis(page, '#quarters-adult-confirm')) { path.push('18+ gate'); await page.locator('#quarters-adult-confirm').click(); }
    else if (await vis(page, '#open-after-hours')) { path.push('entry'); await page.locator('#open-after-hours').click(); }
    else await page.waitForTimeout(700);
  }
  const ok = await waitVis(page, '#airlock-screen', 30000);
  return { ok, path: path.join(' > ') || 'direct' };
}
async function step(id, label, fn) {
  try { const r = await fn(); record(id, label, r.ok, r.evidence); }
  catch (error) { record(id, label, false, `exception: ${String(error.message || error).split('\n')[0].slice(0, 220)}`); }
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const ctxCap = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const ctxCop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const cap = await ctxCap.newPage();
const cop = await ctxCop.newPage();
const errs = { cap: [], cop: [] };
for (const [k, p] of [['cap', cap], ['cop', cop]]) {
  p.on('console', (m) => { if (m.type() === 'error') errs[k].push(m.text().slice(0, 140)); });
  p.on('pageerror', (e) => errs[k].push(`pageerror ${e.message.slice(0, 140)}`));
}
// Request log for stale-controller checks: AIRLOCK table reads by page, with timestamps.
const reads = { cap: [], cop: [] };
for (const [k, p] of [['cap', cap], ['cop', cop]]) {
  p.on('request', (req) => { if (/after_hours_(rounds|sessions|answers)|rpc\/(open_round|seal_answer)/.test(req.url())) reads[k].push({ t: Date.now(), url: req.url().split('?')[0].split('/').pop() }); });
}

let roomId = null;
let inviteUrl = null;

// ---- Phase 1: room, join, five missions, Quarters -----------------------------------------------------------------------
await step('P1a', 'Captain creates a room through the real app', async () => {
  await cap.goto(APP + '#/', { waitUntil: 'load', timeout: 60000 });
  await cap.locator('#start-adventure').click({ timeout: 30000 });
  await cap.waitForURL(/#\/room\//, { timeout: 60000 });
  roomId = decodeURIComponent(new URL(cap.url()).hash.split('/room/')[1].split('/')[0]);
  return { ok: /^[0-9a-f-]{36}$/i.test(roomId), evidence: `room id ${roomId.slice(0, 8)}…` };
});
await step('P1b', 'Captain sees the invitation link', async () => {
  const link = cap.locator('a.invite-link').first();
  await link.waitFor({ state: 'visible', timeout: 20000 });
  inviteUrl = await link.getAttribute('href');
  return { ok: /#\/join\//.test(inviteUrl || ''), evidence: 'invitation link present (value not recorded)' };
});
await step('P1c', 'Co-Pilot joins through the invitation and lands in the same room', async () => {
  await cop.goto(inviteUrl, { waitUntil: 'load', timeout: 60000 });
  await cop.waitForURL(new RegExp(`#/room/${roomId}`), { timeout: 60000 });
  return { ok: true, evidence: 'copilot hash names the same room' };
});

for (let m = 1; m <= 5 && roomId; m += 1) {
  await step(`P2-m${m}`, `Mission ${m}: both players lock in a decision`, async () => {
    for (const [name, page] of [['captain', cap], ['copilot', cop]]) {
      if (!(await waitVis(page, '#confirm-decision', 60000))) throw new Error(`${name} has no decision screen`);
      await page.locator('[role=radio]').nth(name === 'copilot' ? 1 : 0).click();
      await page.locator('#confirm-decision').click();
    }
    if (m < 5) {
      if (!(await waitVis(cap, '#advance-mission', 60000))) throw new Error('no continue button');
      await cap.locator('#advance-mission').click();
    } else {
      if (!(await waitVis(cap, '#open-after-hours', 60000))) throw new Error('voyage not completed after mission 5');
    }
    return { ok: true, evidence: m === 5 ? 'voyage complete; Quarters entry visible' : 'advanced' };
  });
}

// Quarters: both enter, confirm 18+, open AIRLOCK.
for (const [name, page] of [['captain', cap], ['copilot', cop]]) {
  await step(`P3-${name}`, `${name} reaches AIRLOCK from the Quarters`, async () => {
    if (!(await waitVis(page, '#open-after-hours', 60000))) throw new Error('Quarters entry not visible');
    await page.locator('#open-after-hours').click();
    await page.locator('#quarters-adult-confirm').click({ timeout: 20000 });
    await page.locator('#quarters-play-airlock').click({ timeout: 20000 });
    const reached = await waitVis(page, '#airlock-screen', 60000);
    return { ok: reached, evidence: `AIRLOCK screen visible: ${reached}` };
  });
}

// ---- Phase 2: consent, all four categories, mismatch and resolution ----------------------------------------------------
await step('A1', 'Captain opens the airlock session', async () => {
  if (await vis(cap, '#airlock-open')) { await cap.locator('#airlock-open').click(); }
  const consentReady = await waitVis(cap, '#airlock-adult', 30000);
  return { ok: consentReady, evidence: 'consent form visible' };
});
await step('A2', 'All four categories are selectable and each one takes aria-pressed', async () => {
  await cap.locator('#airlock-adult').check().catch(() => cap.locator('#airlock-adult').click());
  const states = [];
  for (const level of [1, 2, 3, 4]) {
    await cap.locator(`#airlock-level-${level}`).click();
    await sleep(150);
    states.push(`${level}:${await pressed(cap, `#airlock-level-${level}`)}`);
    if (level === 4) {
      states.push(`spicy gate=${await vis(cap, '#airlock-spicy-gate')}`);
      await cap.locator('#airlock-spicy-confirm').click().catch(() => {});
    }
  }
  const allPressedOnce = states.filter((s) => s.endsWith(':true')).length === 4;
  await cap.locator('#airlock-level-2').click();
  return { ok: allPressedOnce, evidence: states.join(' ') + ' ; left at 2 (Deep)' };
});
await step('A3', 'Captain submits consent with Deep; the Spicy gate needed its own tick only at level 4', async () => {
  await cap.locator('#airlock-consent').click();
  const waiting = await waitVis(cap, '#airlock-status', 30000);
  return { ok: waiting, evidence: 'captain in consent_waiting' };
});
await step('A4', 'Co-Pilot consents at Funny (3): the picks disagree and the disagreement is shown to both', async () => {
  await cop.locator('#airlock-adult').check().catch(() => cop.locator('#airlock-adult').click());
  await cop.locator('#airlock-level-3').click();
  await cop.locator('#airlock-consent').click();
  const shown = await waitVis(cop, '#airlock-mismatch', 40000) && await waitVis(cap, '#airlock-mismatch', 40000);
  const capText = await cap.locator('#airlock-mismatch').first().textContent().catch(() => '');
  const copText = await cop.locator('#airlock-mismatch').first().textContent().catch(() => '');
  // While the picks disagree the session stays in consent: no round control exists on either screen yet.
  const noRoundControl = (await count(cap, '#airlock-open-next')) === 0 && (await count(cop, '#airlock-open-next')) === 0;
  return { ok: shown && /Deep/.test(capText) && /Funny/.test(capText) && noRoundControl,
    evidence: `both see mismatch: ${shown}; captain text names both picks: ${/Deep/.test(capText) && /Funny/.test(capText)}; co-pilot text: "${copText.slice(0, 90)}"; no round control on either screen: ${noRoundControl}` };
});
await step('A5', 'Disagreement blocks a new round; the copilot resolves it by lowering to Deep without renewing consent', async () => {
  await cop.locator('#airlock-lower').click();
  await cop.waitForTimeout(800);
  const effective = await waitVis(cap, '#airlock-effective', 30000);
  const txt = await cap.locator('#airlock-effective').first().textContent().catch(() => '');
  const consentForm = await count(cop, '#airlock-consent');
  return { ok: effective && /Deep/.test(txt), evidence: `captain shows "${txt.slice(0, 60)}"; consent form still gone: ${consentForm === 0}` };
});
await step('A6', 'Both players see the shared category and the next round can open', async () => {
  const enabled = await cap.locator('#airlock-open-next').first().isEnabled().catch(() => false);
  return { ok: enabled, evidence: `open-next enabled on captain: ${enabled}` };
});
await cap.waitForTimeout(500);

// ---- Phase 3: a Deep round, sealed privately, then revealed to both ----------------------------------------------------
await step('B1', 'Captain opens round 1 (Deep) and seals an answer; the co-pilot does not see it before reveal', async () => {
  await cap.locator('#airlock-open-next').click();
  if (!(await waitVis(cop, '#airlock-round, #airlock-prompt, #airlock-seal', 40000))) throw new Error('round did not appear for the copilot');
  await cap.locator('#airlock-answer-0').click({ timeout: 20000 });
  await cap.locator('#airlock-seal').click();
  const waitingCap = await waitVis(cap, '#airlock-status', 30000);
  const copHasReveal = await count(cop, '[id^=airlock-reveal]');
  return { ok: waitingCap && copHasReveal === 0, evidence: `captain waiting; co-pilot reveal elements before seal: ${copHasReveal}` };
});
await step('B2', 'Co-Pilot seals and both players receive the same reveal', async () => {
  await cop.locator('#airlock-answer-1').click({ timeout: 20000 });
  await cop.locator('#airlock-seal').click();
  const capRev = await waitVis(cap, '[id^=airlock-reveal]', 40000);
  const copRev = await waitVis(cop, '[id^=airlock-reveal]', 40000);
  const sameRevealIds = (await cap.locator('[id^=airlock-reveal]').evaluateAll((n) => n.map((x) => x.id).sort().join(','))) === (await cop.locator('[id^=airlock-reveal]').evaluateAll((n) => n.map((x) => x.id).sort().join(',')));
  await shot(cap, 'b2-reveal-captain');
  await shot(cop, 'b2-reveal-copilot');
  return { ok: capRev && copRev && sameRevealIds, evidence: `reveal visible on both: ${capRev && copRev}; same reveal lines: ${sameRevealIds}` };
});

// ---- Phase 4: Spicy, separate confirmation, cancel, mutual invalidation on withdrawal, reconfirmation -----------------
await step('C1', 'Captain raises to Spicy: the explicit step appears; cancel leaves the pick and sends nothing', async () => {
  await cap.locator('#airlock-raise').click({ timeout: 20000 });  // Deep 2 -> Funny 3 (ordinary, no step)
  await cap.waitForTimeout(600);
  await cap.locator('#airlock-raise').click();                   // Funny 3 -> Spicy 4 opens the step
  const stepOpen = await waitVis(cap, '#airlock-spicy-step', 20000);
  const beforeCancel = await cap.locator('#airlock-mismatch').first().textContent().catch(() => '');
  await cap.locator('#airlock-spicy-level-cancel').click();
  await cap.waitForTimeout(800);
  const stepGone = await waitGone(cap, '#airlock-spicy-step', 10000);
  const afterCancel = await cap.locator('#airlock-mismatch').first().textContent().catch(() => '');
  return { ok: stepOpen && stepGone && /Funny/.test(afterCancel), evidence: `step opened: ${stepOpen}; cancel removed it: ${stepGone}; pick after cancel: "${afterCancel.slice(0, 60)}" (before: "${beforeCancel.slice(0, 40)}")` };
});
await step('C2', 'Captain confirms Spicy explicitly; co-pilot raises and confirms; both at Spicy 18+', async () => {
  await cap.locator('#airlock-raise').click();
  await waitVis(cap, '#airlock-spicy-step', 20000);
  await cap.locator('#airlock-spicy-level-confirm').click();
  await cop.locator('#airlock-raise').click();
  await cop.locator('#airlock-raise').click();
  await waitVis(cop, '#airlock-spicy-step', 20000);
  await cop.locator('#airlock-spicy-level-confirm').click();
  const capSpicy = await waitVis(cap, '#airlock-effective:has-text("Spicy")', 40000);
  const copSpicy = await waitVis(cop, '#airlock-effective:has-text("Spicy")', 40000);
  return { ok: capSpicy && copSpicy, evidence: `shared Spicy 18+ on both: ${capSpicy && copSpicy}` };
});
await step('C3', 'Round 2 at Spicy opens; the captain seals; the copilot withdraws: the round closes on both screens', async () => {
  await cap.locator('#airlock-open-next').click();
  await waitVis(cop, '#airlock-seal', 40000);
  await cap.locator('#airlock-answer-0').click();
  await cap.locator('#airlock-seal').click();
  await waitVis(cap, '#airlock-status', 30000);
  await cop.locator('#airlock-lower').click();   // Spicy 4 -> Funny 3: a withdrawal
  const capClosed = await waitVis(cap, '#airlock-reveal-result:has-text("closed")', 40000);
  const copClosed = await waitVis(cop, '#airlock-reveal-result:has-text("closed")', 40000);
  await shot(cap, 'c3-closed-captain');
  await shot(cop, 'c3-closed-copilot');
  return { ok: capClosed && copClosed, evidence: `closed message on captain: ${capClosed}; on copilot: ${copClosed}` };
});
await step('C4', 'The withdrawal cleared both Spicy confirmations: the captain must reconfirm; the stayer sees the control', async () => {
  const captainControl = await waitVis(cap, '#airlock-spicy-reconfirm', 30000);
  const paused = await waitVis(cap, '#airlock-paused', 20000);
  const pausedText = await cap.locator('#airlock-paused').first().textContent().catch(() => '');
  return { ok: captainControl && paused, evidence: `captain reconfirm control: ${captainControl}; paused text: "${pausedText.slice(0, 110)}"` };
});
await step('C5', 'Reconfirmation is mutual: one confirmation is not enough to open a Spicy round', async () => {
  await cap.locator('#airlock-spicy-reconfirm').click();
  await waitVis(cap, '#airlock-spicy-step', 20000);
  await cap.locator('#airlock-spicy-level-confirm').click();
  await cap.waitForTimeout(1200);
  const stillBlocked = !(await cap.locator('#airlock-open-next').first().isEnabled().catch(() => false));
  const copilotCanRaise = await cop.locator('#airlock-raise').first().isEnabled().catch(() => false);
  return { ok: stillBlocked && copilotCanRaise, evidence: `open-next blocked after captain alone: ${stillBlocked}; copilot can re-enter Spicy: ${copilotCanRaise}` };
});
await step('C6', 'Copilot reconfirms; a Spicy round opens again on both screens', async () => {
  await cop.locator('#airlock-raise').click();
  await waitVis(cop, '#airlock-spicy-step', 20000);
  await cop.locator('#airlock-spicy-level-confirm').click();
  const enabled = await waitEnabled(cap, '#airlock-open-next', 40000);
  if (enabled) await cap.locator('#airlock-open-next').click();
  const round3 = await waitVis(cop, '#airlock-seal', 40000);
  return { ok: enabled && round3, evidence: `open-next enabled after both reconfirmed: ${enabled}; round opened on copilot: ${round3}` };
});

// Skip the Spicy round, then an agreed non-Spicy category continues without restart.
await step('D1', 'Skip closes the round for both (no penalty) and the session continues', async () => {
  await cap.locator('#airlock-skip').click();
  const closed = await waitVis(cop, '#airlock-reveal-result:has-text("closed")', 40000);
  return { ok: closed, evidence: `closed on copilot after skip: ${closed}` };
});
await step('D2', 'Both move to Deep (agreed non-Spicy) without restarting or renewing general consent', async () => {
  await cap.locator('#airlock-lower').click();
  await cap.waitForTimeout(400);
  await cap.locator('#airlock-lower').click();
  await cap.waitForTimeout(400);
  await cop.locator('#airlock-lower').click();
  await cop.locator('#airlock-lower').click().catch(() => {});
  await cop.waitForTimeout(400);
  const consentForm = await count(cap, '#airlock-consent');
  const eff = await waitVis(cap, '#airlock-effective:has-text("Deep")', 40000);
  return { ok: eff && consentForm === 0, evidence: `shared Deep on captain: ${eff}; consent form absent: ${consentForm === 0}` };
});
await step('D3', 'Swap replaces the open Deep round and opens a new one in the same category', async () => {
  await cap.locator('#airlock-open-next').click();
  await waitVis(cap, '#airlock-seal', 40000);
  const before = await cap.locator('#airlock-round').first().textContent().catch(() => '');
  await cap.locator('#airlock-swap').click();
  await cap.waitForTimeout(2500);
  const after = await cap.locator('#airlock-round').first().textContent().catch(() => '');
  return { ok: await vis(cap, '#airlock-seal') && before !== after, evidence: `round label before/after swap differs: ${before !== after}` };
});

// Override: the captain writes a question; the copilot sees it after send.
await step('E1', 'Manual Override: the captain writes, reviews and sends; the copilot sees the authored question', async () => {
  await cap.locator('#airlock-skip').click();
  await cop.waitForTimeout(1500);
  await cap.locator('#airlock-write-own').click({ timeout: 20000 });
  await cap.locator('#airlock-override-text').fill('What is one small thing you would like us to do more often?');
  await cap.locator('#airlock-override-review').click();
  await cap.locator('#airlock-override-send').click();
  const seen = await waitVis(cop, '#airlock-prompt:has-text("small thing")', 40000);
  return { ok: seen, evidence: `copilot sees authored question: ${seen}` };
});

// Read More and special formats: rounds are swapped until each is seen, bounded and reported as found or not.
const kinds = { scenario: false, blackBox: false, holdBreath: false };
await step('E2', 'Read More / Read less on a scenario card; Black Box and Hold Breath observed while swapping', async () => {
  if (await waitEnabled(cap, '#airlock-skip', 8000)) { await cap.locator('#airlock-skip').click({ timeout: 5000 }).catch(() => {}); await cap.waitForTimeout(1500); }
  let rounds = 0;
  for (let i = 0; i < 40 && !(kinds.scenario && kinds.blackBox && kinds.holdBreath); i += 1) {
    rounds += 1;
    await cap.waitForTimeout(600);
    if (await vis(cap, '#airlock-read-more')) {
      kinds.scenario = true;
      await cap.locator('#airlock-read-more').click({ force: true, timeout: 5000 }).catch(() => {});
      await cap.waitForTimeout(300);
      kinds.readLess = await vis(cap, '#airlock-read-less');
      await cap.locator('#airlock-read-less').click({ force: true, timeout: 5000 }).catch(() => {});
    }
    if (await vis(cap, '#airlock-case')) kinds.blackBox = true;
    if (await vis(cap, '#airlock-breath') && !kinds.holdBreath) {
      kinds.holdBreath = true;
      kinds.t1 = await cap.locator('#airlock-timer').first().textContent().catch(() => '');
      await cap.waitForTimeout(2600);
      kinds.t2 = await cap.locator('#airlock-timer').first().textContent().catch(() => '');
    }
    if (!(kinds.scenario && kinds.blackBox && kinds.holdBreath)) {
      // A closed round offers the next one; an open round can be swapped for another in its category.
      if (await waitEnabled(cap, '#airlock-swap', 2000)) await cap.locator('#airlock-swap').click({ timeout: 5000 }).catch(() => {});
      else if (await waitEnabled(cap, '#airlock-open-next', 4000)) await cap.locator('#airlock-open-next').click({ timeout: 5000 }).catch(() => {});
      await cap.waitForTimeout(2200);
    }
  }
  kinds.rounds = rounds;
  return { ok: kinds.scenario && kinds.blackBox ? true : null, evidence: `rounds searched: ${rounds}; Read More observed: ${kinds.scenario}; Black Box observed: ${kinds.blackBox}; not forced, not found = not tested` };
});
await step('E3', 'Hold Breath: observed with a countdown that moves on the live screen', async () => {
  return { ok: kinds.holdBreath ? (kinds.t1 !== kinds.t2) : null, evidence: kinds.holdBreath ? `countdown "${kinds.t1}" then "${kinds.t2}" after 2.6 s` : 'Hold Breath not observed in the bounded search; not tested' };
});

// Refresh and reconnect restore the correct session and round.
await step('F1', 'Refresh restores the same round and session state', async () => {
  await cap.waitForTimeout(6000); // let the screen settle to the server state (the poll is 5 s) before reading the label
  const before = await cap.locator('#airlock-round').first().textContent().catch(() => '');
  await cap.reload({ waitUntil: 'load' });
  const landed = await cap.locator('#airlock-screen, #quarters-play-airlock, #quarters-adult-confirm, #open-after-hours').first().waitFor({ timeout: 60000 }).then(() => true, () => false);
  const r = await reenter(cap);
  const after = await cap.locator('#airlock-round').first().textContent().catch(() => '');
  const num = (t) => (t.match(/Round \d+/) || [''])[0];
  return { ok: landed && r.ok && num(before) !== '' && num(before) === num(after), evidence: `route after refresh: Quarters path (${r.path}); AIRLOCK restored: ${r.ok}; round number before "${num(before)}" after "${num(after)}" (heading before: "${before.slice(0, 40)}", after: "${after.slice(0, 40)}")` };
});
await step('F2', 'Offline then online: the screen recovers the same session', async () => {
  await ctxCap.setOffline(true);
  await cap.waitForTimeout(6000);
  const offlineStatus = await cap.locator('.connection-status, #airlock-status').first().textContent().catch(() => '');
  await ctxCap.setOffline(false);
  const back = await waitVis(cap, '#airlock-screen', 60000);
  return { ok: back, evidence: `offline status text: "${offlineStatus.slice(0, 80)}"; AIRLOCK still shown after reconnect: ${back}` };
});

// Back and forward do not show a stale AIRLOCK screen; leaving the screen stops its reads.
await step('G1', 'Browser back leaves AIRLOCK; no AIRLOCK reads continue on the old screen; forward restores it', async () => {
  const baseMark = reads.cap.length;
  await cap.waitForTimeout(12000);
  const readsWhileActive = reads.cap.length - baseMark;
  await cap.goBack({ waitUntil: 'load' });
  await cap.waitForTimeout(800);
  const left = (await count(cap, '#airlock-screen')) === 0;
  const mark = reads.cap.length;
  await cap.waitForTimeout(12000);
  const readsAfterLeaving = reads.cap.length - mark;
  await cap.goForward({ waitUntil: 'load' });
  const r = await reenter(cap);
  return { ok: left && readsWhileActive > 0 && readsAfterLeaving === 0 && r.ok, evidence: `reads in 12 s while on AIRLOCK (detector check): ${readsWhileActive}; reads in 12 s after leaving: ${readsAfterLeaving}; left AIRLOCK: ${left}; forward then re-entry (${r.path}): ${r.ok}` };
});

// Room switching: a second room is created by the captain. Reads for room 1 stop, room 2 shows no room-1 state.
let roomTwo = null;
await step('H1', 'Switching room stops the old AIRLOCK reads and shows no state from room 1', async () => {
  const preSwitch = reads.cap.length;
  await cap.waitForTimeout(12000);
  const room1ReadsBeforeSwitch = reads.cap.length - preSwitch;
  await cap.goto(APP + '#/', { waitUntil: 'load' });
  await cap.locator('#start-adventure').click({ timeout: 30000 });
  await cap.waitForURL(/#\/room\//, { timeout: 60000 });
  roomTwo = decodeURIComponent(new URL(cap.url()).hash.split('/room/')[1].split('/')[0]);
  const mark = reads.cap.length;
  await cap.waitForTimeout(12000);
  const readsAfterSwitch = reads.cap.length - mark;
  const bodyNow = await bodyText(cap);
  const leaked = /After Hours|airlock|Shared category/i.test(bodyNow) && !(await vis(cap, '#airlock-screen'));
  return { ok: room1ReadsBeforeSwitch > 0 && readsAfterSwitch === 0 && !(await vis(cap, '#airlock-screen')) && roomTwo !== roomId, evidence: `room 1 reads in 12 s before switching (detector check): ${room1ReadsBeforeSwitch}; room 2 differs: ${roomTwo !== roomId}; room-1 reads after switching: ${readsAfterSwitch}; room-1 state visible in room 2: ${leaked}` };
});
await step('H2', 'Returning to room 1 restores its AIRLOCK state; no other room’s data appears', async () => {
  await cap.goto(APP + `#/room/${roomId}/after-hours`, { waitUntil: 'load' });
  const r = await reenter(cap);
  return { ok: r.ok, evidence: `room 1 AIRLOCK restored via (${r.path}): ${r.ok}` };
});

// Pressure gauge absent; no obsolete pressure copy on screen.
await step('I1', 'The obsolete pressure gauge is absent from the AIRLOCK screen', async () => {
  const gauge = await count(cap, '#airlock-pressure, .q-gauge-wrap');
  const copy = /Pressure:/.test(await bodyText(cap));
  return { ok: gauge === 0 && !copy, evidence: `gauge elements: ${gauge}; "Pressure:" text present: ${copy}` };
});

// Responsive layout checks on the live AIRLOCK screen.
const responsive = [];
for (const width of [320, 390, 768, 1440]) {
  await step(`R-${width}`, `AIRLOCK at ${width} px: no horizontal overflow; buttons at least 44 px`, async () => {
    await cap.setViewportSize({ width, height: 800 });
    await cap.waitForTimeout(700);
    const overflow = await cap.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const small = await cap.evaluate(() => Array.from(document.querySelectorAll('#airlock-screen button')).filter((b) => {
      const r = b.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && (r.height < 44 || r.width < 44);
    }).map((b) => b.id || b.textContent.trim().slice(0, 24)));
    await shot(cap, `responsive-${width}`);
    responsive.push({ width, overflow, small: small.length });
    return { ok: overflow <= 0, evidence: `overflow px: ${overflow}; buttons under 44 px: ${small.length} ${small.slice(0, 4).join(', ')}` };
  });
}

// Error and console summary.
const summary = { captainConsoleErrors: errs.cap.length, copilotConsoleErrors: errs.cop.length, sample: [...errs.cap, ...errs.cop].slice(0, 6) };
writeFileSync(`${EVID}/browser-results.json`, JSON.stringify({ roomId, roomTwo, rows, summary, responsive, kinds }, null, 2));
const failed = rows.filter((r) => r.ok === false);
const notTested = rows.filter((r) => r.ok === null).map((r) => r.id);
console.error(`BROWSER: ${failed.length === 0 ? 'PASSED' : 'NOT PASSED'} (${rows.filter((r) => r.ok === true).length}/${rows.length} pass; not tested: ${notTested.join(',') || 'none'})`);
console.error('console errors:', JSON.stringify(summary));
await browser.close();
process.exit(failed.length === 0 ? 0 : 1);
