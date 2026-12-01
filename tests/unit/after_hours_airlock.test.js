// SD-12 task 12.3: AIRLOCK client game loop (view-model, prompt resolution, controller, minimal UI) against an in-memory
// stand-in for sql/05_after_hours.sql. Nothing here touches a real database or browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createFakeAirlock, createFakeTimers } from './fake-airlock-api.js';
import { allNodes, makeDocument } from './fake-dom.js';
import { generate } from '../../js/after_hours/generator.js';
import { createAirlockController, bothYes } from '../../js/after_hours/airlock_controller.js';
import { planNext, resolveRoundPrompt, overrideFingerprint } from '../../js/after_hours/airlock_prompt.js';
import {
  CATEGORY_IDS, CATEGORY_NAMES, buildAirlockView, categorySubtitle, checkOverride, initialLocal, pickSession, sealPayload,
} from '../../js/after_hours/airlock_view.js';
import { buildAirlockScreen } from '../../js/after_hours/airlock_ui.js';
import { ERROR_MESSAGES, mapError } from '../../js/api.js';
import { mount } from '../../js/render.js';

const doc = makeDocument();
globalThis.document = doc;
const flush = async () => { for (let i = 0; i < 20; i += 1) await Promise.resolve(); await new Promise((r) => setImmediate(r)); };

function seedWhere(round, level, test) {
  for (let seed = 1; seed < 2000; seed += 1) if (test(generate(seed, round, level, 0, []))) return seed;
  throw new Error('no seed found');
}
const seedOptions = () => seedWhere(1, 2, (g) => g.kind === 'standard' && g.options && g.options.length >= 2);
// The bank has no free-text questions (free text is off unless an authored entry says otherwise), so the free-text answer
// path is exercised through a Manual Override round, which is the production way a free-text prompt reaches the screen.
async function openFreeText(controller, text = 'What is one small thing you would like us to do more often?') {
  controller.startOverride();
  controller.setOverrideText(text);
  controller.reviewOverride();
  await controller.sendOverride();
}
const seedKind = (kind) => seedWhere(3, 3, (g) => g.kind === kind);

function game({ seed = seedOptions(), wrap = {} } = {}) {
  const fake = createFakeAirlock({ seed });
  const timers = createFakeTimers();
  const make = (role) => {
    const api = { ...fake.apiFor(fake.users[role]), ...(wrap[role] || {}) };
    const views = [];
    const controller = createAirlockController({
      roomId: fake.roomId, userId: fake.users[role], api, timers, now: timers.now, onChange: (view) => views.push(view),
    });
    return { controller, views, api, role };
  };
  return { fake, timers, cap: make('captain'), cop: make('copilot') };
}
const phase = (p) => p.controller.getView().phase;

async function consentBoth(g, capLevel = 2, copLevel = 2) {
  await g.cap.controller.refresh();
  await g.cap.controller.openAirlock();
  await g.cop.controller.refresh();
  g.cap.controller.setAdult(true); g.cap.controller.setPickLevel(capLevel);
  if (capLevel === 4) g.cap.controller.confirmSpicyAdult();
  await g.cap.controller.submitConsent();
  g.cop.controller.setAdult(true); g.cop.controller.setPickLevel(copLevel);
  if (copLevel === 4) g.cop.controller.confirmSpicyAdult();
  await g.cop.controller.submitConsent();
  await g.cap.controller.refresh();
  await g.cop.controller.refresh();
}

function answer(p, { choice = 0, text = 'slow dancing in the quiet corridor' } = {}) {
  const view = p.controller.getView();
  if (view.prompt.options) p.controller.selectAnswer(choice);
  else p.controller.setAnswerText(text);
}

async function playRound(g, capPick, copPick) {
  answer(g.cap, capPick); answer(g.cop, copPick);
  await g.cap.controller.seal();
  await g.cop.controller.seal();
  await g.cap.controller.refresh();
}

test('consent: each role sees its own pick; a mismatch keeps the session in consent until either player resolves it', async () => {
  const g = game();
  await g.cap.controller.refresh();
  assert.equal(phase(g.cap), 'start');
  await g.cap.controller.openAirlock();
  assert.equal(phase(g.cap), 'consent');
  assert.equal(g.cap.controller.getView().consent.canSubmit, false, 'needs the 18+ confirmation first');
  g.cap.controller.setAdult(true); g.cap.controller.setPickLevel(3);
  await g.cap.controller.submitConsent();
  assert.equal(phase(g.cap), 'consent_waiting');
  await g.cop.controller.refresh();
  assert.equal(phase(g.cop), 'consent');
  assert.equal(g.cop.controller.getView().consent.partnerConfirmed, true);
  g.cop.controller.setAdult(true); g.cop.controller.setPickLevel(2);
  await g.cop.controller.submitConsent();
  await g.cap.controller.refresh();
  await g.cop.controller.refresh();
  // Each player keeps their own pick. A mismatch is stored, and it does not activate the session.
  const session = g.fake.db.sessions[0];
  assert.equal(session.captain_level, 3);
  assert.equal(session.copilot_level, 2);
  assert.equal(session.captain_consent && session.copilot_consent, true, 'both general consents stand');
  assert.equal(session.status, 'consent', 'a mismatch does not activate the session');
  assert.equal(g.cap.controller.getView().levels.my, 3);
  assert.equal(g.cap.controller.getView().levels.partner, 2);
  assert.equal(g.cop.controller.getView().levels.my, 2);
  assert.equal(g.cop.controller.getView().levels.partner, 3);
  assert.equal(g.cap.controller.getView().levels.shared, null);
  assert.equal(g.cap.controller.getView().levels.mismatch, true);
  assert.equal(phase(g.cap), 'consent_waiting');
  assert.equal(phase(g.cop), 'consent_waiting');
  // A second consent call cannot change a standing pick. Only set_after_hours_level can.
  await assert.rejects(g.fake.apiFor(g.fake.users.copilot).setConsent(session.id, true, 1), (e) => e.code === 'bad_input');
  assert.equal(session.copilot_level, 2, 'the rejected call changed nothing');
  const consentsBefore = g.fake.calls.filter((c) => c.name === 'consent').length;
  // Either player resolves it: the copilot raises to 3. No new consent is asked for, and the session activates.
  await g.cop.controller.changeLevel(1);
  await g.cap.controller.refresh();
  assert.equal(session.status, 'active');
  for (const p of [g.cap, g.cop]) assert.equal(phase(p), 'transmission');
  assert.equal(g.cap.controller.getView().levels.shared, 3);
  assert.equal(g.fake.calls.filter((c) => c.name === 'consent').length, consentsBefore, 'resolving sent no new consent');
});

test('the Quarters stay locked unless the room is completed', async () => {
  const fake = createFakeAirlock({ roomStatus: 'active' });
  const controller = createAirlockController({ roomId: fake.roomId, userId: fake.users.captain, api: fake.apiFor(fake.users.captain) });
  await controller.refresh();
  assert.equal(controller.getView().phase, 'locked');
  await assert.rejects(fake.apiFor(fake.users.captain).startAfterHours(), (e) => e.code === 'room_not_completed');
  controller.dispose();
});

test('both clients get the identical prompt from the same server data, whoever opens the round', async () => {
  const g = game();
  await consentBoth(g);
  await g.cap.controller.openNext();
  await g.cop.controller.refresh();
  const a = g.cap.controller.getView();
  const b = g.cop.controller.getView();
  assert.equal(a.phase, 'sealing');
  assert.equal(b.phase, 'sealing');
  assert.equal(a.prompt.text, b.prompt.text);
  assert.deepEqual(a.prompt.options, b.prompt.options);
  assert.equal(a.prompt.fingerprint, g.fake.db.rounds[0].fingerprint);
  // A reloaded client (fresh controller, nothing cached) finds the same text.
  const fresh = createAirlockController({ roomId: g.fake.roomId, userId: g.fake.users.copilot, api: g.fake.apiFor(g.fake.users.copilot) });
  await fresh.refresh();
  assert.equal(fresh.getView().prompt.text, a.prompt.text);
  fresh.dispose();
});

test('both clients opening at once is idempotent: one round, one prompt', async () => {
  const g = game();
  await consentBoth(g);
  await Promise.all([g.cap.controller.openNext(), g.cop.controller.openNext()]);
  await g.cap.controller.refresh(); await g.cop.controller.refresh();
  assert.equal(g.fake.db.rounds.length, 1);
  assert.equal(g.fake.db.fingerprints.length, 1);
  assert.equal(g.cap.controller.getView().prompt.text, g.cop.controller.getView().prompt.text);
});

test('duplicate_prompt regenerates with the next sub-seed and retries; the partner still resolves it', async () => {
  const g = game();
  await consentBoth(g);
  const session = pickSession(await g.cap.api.read(), initialLocal());
  const first = planNext({ session, fingerprints: [] });
  g.fake.db.fingerprints.push({ fingerprint: first.fingerprint }); // used elsewhere after this client's last read
  const before = g.fake.calls.filter((c) => c.user === g.fake.users.captain && c.name === 'open').length;
  await g.cap.controller.openNext();
  const tries = g.fake.calls.filter((c) => c.user === g.fake.users.captain && c.name === 'open').length - before;
  assert.ok(tries >= 2, 'first open was refused as duplicate_prompt and retried');
  assert.equal(g.cap.controller.getView().error, null);
  assert.notEqual(g.fake.db.rounds[0].fingerprint, first.fingerprint);
  await g.cop.controller.refresh();
  assert.equal(g.cop.controller.getView().prompt.text, g.cap.controller.getView().prompt.text);
});

test('resolving works after pressure rose since the round was opened', async () => {
  const g = game();
  await consentBoth(g);
  await g.cap.controller.openNext();
  const server = await g.cap.api.read();
  const session = { ...pickSession(server, initialLocal()), pressure: 1 };
  const prompt = resolveRoundPrompt({ session, round: server.rounds[0], fingerprints: server.fingerprints });
  assert.equal(prompt.fingerprint, server.rounds[0].fingerprint);
});

test('sealed and revealed come from server data, never from a local selection', async () => {
  const g = game();
  await consentBoth(g);
  await g.cap.controller.openNext();
  answer(g.cap, { choice: 1 });
  assert.equal(phase(g.cap), 'sealing', 'choosing is not sealing');
  assert.equal(g.fake.db.answers.length, 0);
  await g.cap.controller.seal();
  assert.equal(g.fake.db.answers.length, 1);
  assert.equal(phase(g.cap), 'waiting');
  // A view built from a snapshot where the server has no answer is still "sealing", whatever the local state says.
  const server = await g.cap.api.read();
  server.rounds = server.rounds.map((r) => ({ ...r, captain_sealed: false }));
  server.answers = [];
  const local = { ...initialLocal(), sessionId: server.session.id, draft: { roundId: server.rounds[0].id, choice: 1, text: '' } };
  assert.equal(buildAirlockView(server, local, { userId: g.fake.users.captain, prompts: {} }).phase, 'sealing');
  await g.cop.controller.refresh();
  assert.equal(phase(g.cop), 'sealing', 'the partner is not affected by the captain\'s answer');
});

test('no partner content before reveal, even with a hostile row injected', async () => {
  const g = game();
  await consentBoth(g);
  await openFreeText(g.cap.controller);
  await g.cop.controller.refresh();
  answer(g.cap, { text: 'my private answer' });
  await g.cap.controller.seal();
  const server = await g.cap.api.read();
  const round = server.rounds[0];
  server.answers.push({
    round_id: round.id, user_id: g.fake.users.copilot, answer_choice: null, answer_text: 'HOSTILE-PARTNER-TEXT',
    prediction_choice: null, prediction_text: 'HOSTILE-GUESS',
  });
  const local = { ...initialLocal(), sessionId: server.session.id };
  const view = buildAirlockView(server, local, { userId: g.fake.users.captain, prompts: {} });
  assert.equal(view.phase, 'waiting');
  assert.ok(!JSON.stringify(view).includes('HOSTILE'));
  // Skipped round: a leftover partner row stays hidden as well.
  const skipped = { ...server, rounds: [{ ...round, revealed: true, skipped: true }] };
  assert.ok(!JSON.stringify(buildAirlockView(skipped, local, { userId: g.fake.users.captain, prompts: {} })).includes('HOSTILE'));
});

test('reveal shows both answers neutrally: no match, miss, guess or pressure outcome', async () => {
  const g = game();
  await consentBoth(g);
  g.cap.controller.setFollowUps(true);
  await g.cap.controller.openNext();
  await g.cop.controller.refresh();
  await playRound(g, { choice: 0 }, { choice: 1 });
  await g.cop.controller.refresh();
  for (const p of [g.cap, g.cop]) {
    const view = p.controller.getView();
    assert.equal(view.reveal.outcome, 'noted');
    assert.ok(view.reveal.mine.answer && view.reveal.partner.answer);
    assert.deepEqual(Object.keys(view.reveal.mine), ['answer']);
    assert.ok(!('pressureUp' in view.reveal) && !('followUpHint' in view.reveal));
    const text = allNodes(buildAirlockScreen(view, p.controller)).map((n) => n.textContent).join(' ');
    assert.ok(!/guess|miss|clean read|Breach/i.test(text), 'no prediction wording on screen');
  }
  assert.equal(g.fake.db.sessions[0].pressure, 0);
});

test('follow-ups: never without consent; with consent they appear and the partner resolves the same text', async () => {
  let seen = 0;
  for (let seed = 1; seed <= 60 && seen < 2; seed += 1) {
    const withConsent = game({ seed });
    const without = game({ seed });
    for (const [g, consent] of [[withConsent, true], [without, false]]) {
      await consentBoth(g);
      g.cap.controller.setFollowUps(consent);
      await g.cap.controller.openNext();
      await g.cop.controller.refresh();
      const options = Boolean(g.cap.controller.getView().prompt.options);
      if (g.cap.controller.getView().prompt.kind === 'black_box') continue;
      await playRound(g, { choice: 0, text: 'slow dancing in the quiet corridor' }, { choice: options ? 1 : 0, text: 'a long walk in the rain' });
      await g.cap.controller.refresh(); await g.cop.controller.refresh();
      await g.cap.controller.openNext();
      await g.cop.controller.refresh();
      const fp = g.fake.db.rounds[1]?.fingerprint || '';
      if (!consent) assert.ok(!fp.startsWith('fu:'), 'no follow-up without consent');
      else if (fp.startsWith('fu:')) {
        seen += 1;
        const a = g.cap.controller.getView();
        const b = g.cop.controller.getView();
        assert.equal(a.prompt.frame, 'follow_up');
        assert.equal(a.prompt.text, b.prompt.text);
      }
    }
  }
  assert.ok(seen >= 1, 'at least one follow-up appeared across the seeds tried');
});

test('black box shows only the mutual result and never either answer', async () => {
  for (const [capPick, copPick, expected] of [[0, 0, 'open'], [0, 1, 'sealed'], [1, 1, 'sealed']]) {
    const g = game({ seed: seedKind('black_box') });
    await consentBoth(g, 3, 3);
    g.fake.db.sessions[0].round_number = 2; // jump to the seeded wildcard round
    await g.cap.controller.refresh();
    await g.cap.controller.openNext();
    await g.cop.controller.refresh();
    assert.equal(g.cap.controller.getView().prompt.kind, 'black_box');
    const opts = g.cap.controller.getView().prompt.options; // shuffled by the generator: pick by label, 0 = Yes, 1 = No
    const idx = (n) => opts.indexOf(n === 0 ? 'Yes' : 'No');
    answer(g.cap, { choice: idx(capPick) }); answer(g.cop, { choice: idx(copPick) });
    await g.cap.controller.seal();
    await g.cop.controller.seal();
    await g.cap.controller.refresh();
    for (const p of [g.cap, g.cop]) {
      await flush();
      const view = p.controller.getView();
      const reveal = view.reveal;
      assert.equal(reveal.outcome, expected);
      assert.equal(reveal.mine, null);
      assert.equal(reveal.partner, null);
    }
    // Hostile partner row on a black box round stays out of the model.
    const server = await g.cap.api.read();
    server.answers.push({ round_id: server.rounds.at(-1).id, user_id: g.fake.users.copilot, answer_choice: null, answer_text: 'HOSTILE-BOX', prediction_choice: null, prediction_text: null });
    const view = buildAirlockView(server, { ...initialLocal(), sessionId: server.session.id }, { userId: g.fake.users.captain, prompts: {} });
    assert.ok(!JSON.stringify(view).includes('HOSTILE'));
  }
  assert.equal(bothYes(['Yes', 'Yes']), true);
  assert.equal(bothYes(['Yes', 'No']), false);
  assert.equal(bothYes(['Yes']), false);
});

test('depressurise beat: shown for a round seen unrevealed, shorter with reduced motion, skipped on reload', async () => {
  const g = game();
  await consentBoth(g);
  await g.cap.controller.openNext();
  await g.cop.controller.refresh();
  answer(g.cap, { choice: 0 }); answer(g.cop, { choice: 1 });
  await g.cap.controller.seal();
  await g.cap.controller.refresh();
  await g.cop.controller.seal();
  await g.cap.controller.refresh();
  assert.equal(phase(g.cap), 'depressurise');
  assert.equal(phase(g.cop), 'depressurise');
  g.timers.advance(2600);
  assert.equal(phase(g.cap), 'reveal');
  const reloaded = createAirlockController({ roomId: g.fake.roomId, userId: g.fake.users.captain, api: g.fake.apiFor(g.fake.users.captain) });
  await reloaded.refresh();
  assert.equal(reloaded.getView().phase, 'reveal');
  reloaded.dispose();
  const quick = createAirlockController({
    roomId: g.fake.roomId, userId: g.fake.users.captain, api: g.fake.apiFor(g.fake.users.captain), timers: g.timers, now: g.timers.now, reducedMotion: () => true,
  });
  assert.equal(quick.getView().reducedMotion, true);
  quick.dispose();
});

test('a mismatch in an active session blocks new rounds; either player resolves it without re-consent', async () => {
  const g = game();
  await consentBoth(g, 2, 2);
  const session = g.fake.db.sessions[0];
  assert.equal(session.status, 'active');
  const consentsBefore = g.fake.calls.filter((c) => c.name === 'consent').length;
  await g.cop.controller.changeLevel(-1); // copilot 2 -> 1: the picks differ now
  await g.cap.controller.refresh();
  let view = g.cap.controller.getView();
  assert.equal(session.status, 'active', 'an ordinary mismatch keeps the session active');
  assert.equal(session.captain_consent && session.copilot_consent, true, 'general consent is kept');
  assert.equal(view.levels.mismatch, true);
  assert.equal(view.pausedReason, 'mismatch');
  assert.equal(view.canOpenNext, false);
  assert.equal(await g.cap.controller.openNext(), false, 'no new round while the picks differ');
  assert.equal(g.fake.db.rounds.length, 0);
  // The captain resolves it by stepping down to 1. No new consent is asked for.
  await g.cap.controller.changeLevel(-1);
  await g.cop.controller.refresh();
  view = g.cop.controller.getView();
  assert.equal(view.levels.mismatch, false);
  assert.equal(view.canOpenNext, true);
  // The copilot moves away again, and the captain's raise resolves it this time.
  await g.cop.controller.changeLevel(1);
  await g.cap.controller.changeLevel(1);
  await g.cop.controller.refresh();
  assert.equal(g.cop.controller.getView().levels.mismatch, false);
  assert.equal(await g.cop.controller.openNext(), true);
  assert.equal(g.fake.db.rounds.length, 1);
  assert.equal(g.fake.db.rounds[0].level, 2, 'the round uses the agreed category');
  assert.equal(g.fake.calls.filter((c) => c.name === 'consent').length, consentsBefore, 'no re-consent after any resolution');
});

test('Spicy 18+ needs an explicit confirmation; cancelling sends nothing and leaves the server state unchanged', async () => {
  const g = game();
  await consentBoth(g, 2, 2);
  const cap = g.cap.controller;
  const session = g.fake.db.sessions[0];
  const pick = () => ({
    captain_level: session.captain_level,
    captain_spicy_consent: session.captain_spicy_consent,
    captain_consent: session.captain_consent,
    status: session.status,
  });
  await cap.changeLevel(1); // 2 -> 3 is an ordinary change and needs no confirmation
  assert.equal(session.captain_level, 3);
  const snapshot = pick();
  const calls = g.fake.calls.length;
  await cap.changeLevel(1); // 3 -> 4 opens the Spicy step and sends nothing
  assert.equal(cap.getView().levels.spicy.pending, true);
  assert.equal(g.fake.calls.length, calls, 'raising to Spicy sends nothing before the confirmation');
  cap.cancelSpicy();
  assert.equal(cap.getView().levels.spicy.pending, false);
  assert.equal(g.fake.calls.length, calls, 'cancelling sends nothing');
  assert.deepEqual(pick(), snapshot, 'cancelling leaves the server state unchanged');
  assert.equal(cap.getView().levels.my, 3);
  // The copilot cannot reach Spicy without the explicit confirmation either.
  const copilotApi = g.fake.apiFor(g.fake.users.copilot);
  await assert.rejects(copilotApi.setLevel(session.id, 4, null), (e) => e.code === 'no_consent');
  await assert.rejects(copilotApi.setLevel(session.id, 4, false), (e) => e.code === 'no_consent');
  assert.equal(session.copilot_level, 2);
  // With the explicit confirmation, only the captain's Spicy flag is set. The mismatch 4 against 2 keeps the session active.
  await cap.changeLevel(1);
  await cap.confirmSpicy();
  assert.equal(session.captain_level, 4);
  assert.equal(session.captain_spicy_consent, true);
  assert.equal(session.copilot_spicy_consent, false);
  assert.equal(session.status, 'active');
});

test('leaving Spicy 18+ clears both Spicy confirmations (fresh mutual reconfirmation); general consent and status stay', async () => {
  const g = game();
  await consentBoth(g, 4, 4);
  const session = g.fake.db.sessions[0];
  assert.equal(session.status, 'active');
  assert.equal(session.captain_spicy_consent && session.copilot_spicy_consent, true);
  await g.cop.controller.changeLevel(-1); // copilot 4 -> 3 is a withdrawal and needs no confirmation
  assert.equal(session.copilot_level, 3);
  assert.equal(session.copilot_spicy_consent, false);
  assert.equal(session.captain_spicy_consent, false, 'the partner confirmation is cleared as well');
  assert.equal(session.copilot_consent, true, 'general consent is kept');
  assert.equal(session.captain_consent, true, 'general consent is kept');
  assert.equal(session.captain_level, 4, 'partner pick untouched');
  assert.equal(session.status, 'active', 'the status is kept');
  // The copilot returns to Spicy with a fresh explicit confirmation. One confirmation is not enough to open a round.
  await g.cop.controller.changeLevel(1);
  assert.equal(g.cop.controller.getView().levels.spicy.pending, true);
  await g.cop.controller.confirmSpicy();
  assert.equal(session.copilot_spicy_consent, true);
  assert.equal(session.captain_spicy_consent, false, 'the captain has not reconfirmed');
  await g.cap.controller.refresh();
  assert.equal(await g.cap.controller.openNext(), false, 'no Spicy round opens with one confirmation');
  // The captain reconfirms explicitly. Now both confirmations stand.
  g.cap.controller.requestSpicy();
  await g.cap.controller.confirmSpicy();
  assert.equal(session.captain_spicy_consent, true);
  assert.equal(session.status, 'active');
});

test('a Spicy round interrupted by a withdrawal is closed and cannot be revealed after re-consent', async () => {
  const g = game();
  await consentBoth(g, 4, 4);
  await g.cap.controller.openNext();
  await g.cop.controller.refresh();
  const round = g.fake.db.rounds[0];
  assert.equal(round.level, 4);
  answer(g.cap, { choice: 0 });
  await g.cap.controller.seal();
  assert.equal(g.fake.db.answers.length, 1);
  await g.cop.controller.changeLevel(-1); // copilot leaves Spicy: the open Spicy round is voided
  assert.equal(round.skipped, true);
  assert.equal(round.revealed, true);
  assert.equal(g.fake.db.answers.length, 0, 'the sealed answer is deleted');
  await g.cap.controller.refresh();
  const closed = g.cap.controller.getView();
  assert.equal(closed.phase, 'reveal');
  assert.equal(closed.reveal.outcome, 'skipped');
  // Back to Spicy with a fresh confirmation. The voided round stays closed.
  await g.cop.controller.changeLevel(1);
  await g.cop.controller.confirmSpicy();
  assert.equal(g.fake.db.sessions[0].status, 'active');
  const captainApi = g.fake.apiFor(g.fake.users.captain);
  const copilotApi = g.fake.apiFor(g.fake.users.copilot);
  await assert.rejects(captainApi.sealAnswer(round.id, { answerChoice: 1 }), (e) => e.code === 'wrong_round');
  await assert.rejects(copilotApi.sealAnswer(round.id, { answerChoice: 1 }), (e) => e.code === 'wrong_round');
  await assert.rejects(copilotApi.revealBlackBox(round.id), (e) => e.code === 'wrong_round');
  assert.equal(g.fake.db.answers.length, 0);
  assert.equal(round.skipped && round.revealed, true);
  // The session goes on with a new round at Spicy, once the captain has reconfirmed too (the withdrawal cleared both).
  await g.cap.controller.refresh();
  assert.equal(await g.cap.controller.openNext(), false, 'the captain must reconfirm first');
  g.cap.controller.requestSpicy();
  await g.cap.controller.confirmSpicy();
  await g.cap.controller.refresh();
  assert.equal(await g.cap.controller.openNext(), true);
  assert.equal(g.fake.db.rounds.length, 2);
  assert.equal(g.fake.db.rounds[1].level, 4);
});

test('a non-Spicy round survives a mismatch: it can still be sealed and revealed, and the next round waits for agreement', async () => {
  const g = game();
  await consentBoth(g, 2, 2);
  await g.cap.controller.openNext();
  await g.cop.controller.refresh();
  const options = g.cap.controller.getView().prompt.options;
  answer(g.cap, { choice: 0 });
  await g.cap.controller.seal();
  await g.cop.controller.changeLevel(-1); // copilot 2 -> 1 in the middle of the round
  answer(g.cop, { choice: 1 });
  let view = g.cop.controller.getView();
  assert.equal(view.phase, 'sealing');
  assert.equal(view.pausedReason, 'mismatch');
  assert.equal(view.canSeal, true, 'the open round can still be answered');
  await g.cop.controller.seal();
  assert.equal(g.fake.db.rounds[0].revealed, true);
  await g.cap.controller.refresh();
  view = g.cap.controller.getView();
  assert.equal(view.reveal.partner.answer, options[1], 'the reveal still works during the mismatch');
  // The next round waits until the picks agree again.
  assert.equal(view.canOpenNext, false);
  assert.equal(await g.cop.controller.openNext(), false);
  assert.equal(g.fake.db.rounds.length, 1);
  await g.cap.controller.changeLevel(-1); // captain 2 -> 1: agreement again
  await g.cop.controller.refresh();
  assert.equal(g.cop.controller.getView().canOpenNext, true);
  await g.cop.controller.openNext();
  assert.equal(g.fake.db.rounds.length, 2);
  assert.equal(g.fake.db.rounds[1].level, 1);
});

test('Seal the hatch skips with no penalty and deletes the answers', async () => {
  const g = game();
  await consentBoth(g);
  await g.cap.controller.openNext();
  await g.cop.controller.refresh();
  answer(g.cap, { choice: 0 });
  await g.cap.controller.seal();
  assert.equal(g.fake.db.answers.length, 1);
  await g.cop.controller.skip();
  assert.equal(g.fake.db.answers.length, 0);
  await g.cap.controller.refresh();
  for (const p of [g.cap, g.cop]) {
    const view = p.controller.getView();
    assert.equal(view.phase, 'reveal');
    assert.equal(view.reveal.outcome, 'skipped');
    assert.equal(view.canOpenNext, true);
  }
  assert.equal(g.fake.db.sessions[0].pressure, 0);
});

test('end session: confirm first, server deletes answers, both clients close with the closing line', async () => {
  const g = game();
  await consentBoth(g);
  await g.cap.controller.openNext();
  await g.cop.controller.refresh();
  answer(g.cap, { choice: 0 });
  await g.cap.controller.seal();
  g.cap.controller.askEnd();
  assert.equal(g.cap.controller.getView().confirmEnd, true);
  assert.equal(g.fake.db.sessions[0].status, 'active', 'asking does not end it');
  await g.cap.controller.confirmEnd();
  assert.equal(phase(g.cap), 'closing');
  assert.equal(g.fake.db.answers.length, 0);
  assert.equal(g.fake.db.rounds.length, 0);
  await g.cop.controller.refresh();
  assert.equal(phase(g.cop), 'closing');
  const screen = buildAirlockScreen(g.cap.controller.getView(), g.cap.controller);
  assert.match(allNodes(screen).map((n) => n.textContent).join(' '), /every answer is gone/);
});

test('hold breath: seals what is entered when time runs out, skips when nothing is', async () => {
  for (const entered of [true, false]) {
    const g = game({ seed: seedKind('hold_breath') });
    await consentBoth(g, 3, 3);
    g.fake.db.sessions[0].round_number = 2;
    await g.cap.controller.refresh();
    await g.cap.controller.openNext();
    await g.cap.controller.refresh();
    const view = g.cap.controller.getView();
    assert.equal(view.prompt.kind, 'hold_breath');
    assert.equal(view.holdBreath.total, 20);
    assert.equal(view.holdBreath.remaining, 20);
    g.timers.advance(5000);
    assert.equal(g.cap.controller.getView().holdBreath.remaining, 15);
    if (entered) g.cap.controller.selectAnswer(1);
    g.timers.advance(16000);
    await flush();
    if (entered) {
      assert.equal(g.fake.db.answers.length, 1);
      assert.equal(g.fake.db.answers[0].answer_choice, 1);
      assert.equal(g.fake.db.answers[0].prediction_choice, null, 'no prediction is ever sent');
      assert.equal(phase(g.cap), 'waiting');
    } else {
      assert.equal(g.fake.db.rounds[0].skipped, true);
      assert.equal(phase(g.cap), 'reveal');
    }
    g.cap.controller.dispose();
    assert.equal(g.timers.pending(), 0, 'no timer survives leaving the screen');
  }
});

test('manual override: review before send, validation, recipient sees it only once sent', async () => {
  const g = game();
  await consentBoth(g);
  const good = 'What is the one thing you would never say out loud on the bridge?';
  assert.equal(checkOverride(good).ok, true);
  g.cap.controller.startOverride();
  g.cap.controller.setOverrideText('Describe your naked body');
  g.cap.controller.reviewOverride();
  assert.equal(g.cap.controller.getView().override.mode, 'compose', 'a failing question never reaches review');
  assert.ok(g.cap.controller.getView().override.messages.length > 0);
  g.cap.controller.setOverrideText(good);
  assert.equal(await g.cap.controller.sendOverride(), false, 'cannot send without the review step');
  g.cap.controller.reviewOverride();
  const review = g.cap.controller.getView();
  assert.equal(review.override.mode, 'review');
  await g.cop.controller.refresh();
  assert.equal(phase(g.cop), 'transmission', 'nothing visible before it is sent');
  assert.equal(g.fake.db.rounds.length, 0);
  await g.cap.controller.sendOverride();
  await g.cop.controller.refresh();
  const b = g.cop.controller.getView();
  assert.equal(b.phase, 'sealing');
  assert.equal(b.prompt.text, good);
  assert.equal(b.round.author.name, 'Captain');
  assert.equal(g.fake.db.rounds[0].fingerprint, overrideFingerprint(String(g.fake.db.sessions[0].seed), 1, good));
  // The recipient re-checks the text and refuses to show a question that fails the ceiling.
  const server = await g.cop.api.read();
  server.rounds[0].override_text = 'Describe your naked body';
  const view = buildAirlockView(server, { ...initialLocal(), sessionId: server.session.id }, { userId: g.fake.users.copilot, prompts: {} });
  assert.equal(view.promptBlocked, true);
  assert.equal(view.canSeal, false);
});

test('sealPayload needs only the own answer: choice or text, never a prediction', () => {
  const free = { kind: 'standard', options: null };
  const draft = { roundId: 'r', choice: null, text: '' };
  assert.equal(sealPayload(free, draft).reason, 'no_answer');
  assert.equal(sealPayload(free, { ...draft, text: 'x'.repeat(501) }).reason, 'too_long');
  assert.deepEqual(sealPayload(free, { ...draft, text: ' hello ' }).args, { answerText: 'hello' });
  const opts = { kind: 'standard', options: ['A', 'B'] };
  assert.deepEqual(sealPayload(opts, { ...draft, choice: 0 }).args, { answerChoice: 0 });
  assert.equal(sealPayload(opts, draft).reason, 'no_answer');
  for (const result of [sealPayload(opts, { ...draft, choice: 1 }), sealPayload(free, { ...draft, text: 'ok' })]) {
    assert.notEqual(result.reason, 'no_prediction');
    assert.ok(!JSON.stringify(result).includes('rediction'));
  }
  assert.deepEqual(sealPayload({ kind: 'black_box', options: ['Yes', 'No'] }, { ...draft, choice: 1 }).args, { answerText: 'No' });
});

test('categories: four ids map to levels 1-4, names are category names, Spicy 18+ needs the adult step', async () => {
  assert.deepEqual(CATEGORY_IDS, ['romantic', 'deep', 'funny', 'spicy_18']);
  assert.deepEqual(CATEGORY_NAMES, ['Romantic', 'Deep', 'Funny', 'Spicy 18+']);
  CATEGORY_IDS.forEach((id, index) => {
    assert.equal(generate(5, 1, index + 1, 0, []).category, id);
    assert.ok(categorySubtitle(index + 1).length > 5);
  });
  const g = game();
  await g.cap.controller.refresh();
  await g.cap.controller.openAirlock();
  g.cap.controller.setAdult(true);
  for (const level of [1, 2, 3]) {
    g.cap.controller.setPickLevel(level);
    assert.equal(g.cap.controller.getView().consent.canSubmit, true);
  }
  g.cap.controller.setPickLevel(4);
  assert.equal(g.cap.controller.getView().consent.canSubmit, false, 'Spicy 18+ waits for the extra confirmation');
  const root = doc.createElement('div'); doc.roots.push(root);
  mount(root, buildAirlockScreen(g.cap.controller.getView(), g.cap.controller));
  const names = allNodes(root).filter((n) => /^airlock-level-\d$/.test(n.id)).map((n) => n.getAttribute('aria-label'));
  assert.equal(names.length, 4);
  assert.ok(!names.join(' ').match(/Slow Burn|Rising Heat|Dangerously|Uncharted/));
  assert.ok(allNodes(root).find((n) => n.id === 'airlock-spicy-confirm'));
  g.cap.controller.confirmSpicyAdult();
  assert.equal(g.cap.controller.getView().consent.canSubmit, true);
  g.cap.controller.setPickLevel(3);
  g.cap.controller.setPickLevel(4);
  assert.equal(g.cap.controller.getView().consent.canSubmit, false, 'reselecting Spicy asks again');
});

test('scenario card: title, description with Read more/less (local only), question and options', async () => {
  const seed = seedWhere(1, 4, (item) => item.format === 'scenario');
  const g = game({ seed });
  await consentBoth(g, 4, 4);
  await g.cap.controller.openNext();
  const root = doc.createElement('div'); doc.roots.push(root);
  const ui = createAirlockController({
    roomId: g.fake.roomId, userId: g.fake.users.captain, api: g.fake.apiFor(g.fake.users.captain),
    onChange: (view) => mount(root, buildAirlockScreen(view, ui)),
  });
  await ui.refresh();
  const byId = (id) => allNodes(root).find((n) => n.id === id);
  const prompt = ui.getView().prompt;
  assert.equal(prompt.format, 'scenario');
  assert.equal(byId('airlock-scenario-title').textContent, prompt.scenarioTitle);
  assert.equal(byId('airlock-prompt').textContent, prompt.question);
  assert.equal(byId(`airlock-scenario-desc-${ui.getView().round.id}`), undefined, 'collapsed by default');
  byId('airlock-answer-1').fire('click');
  const calls = g.fake.calls.length;
  byId('airlock-read-more').fire('click');
  assert.equal(byId(`airlock-scenario-desc-${ui.getView().round.id}`).textContent, prompt.description);
  assert.equal(byId('airlock-answer-1').getAttribute('aria-pressed'), 'true', 'expanding keeps the chosen answer');
  assert.equal(g.fake.calls.length, calls, 'expanding makes no server call');
  byId('airlock-read-less').fire('click');
  assert.ok(byId('airlock-read-more'));
  assert.ok(byId('airlock-answer-1'));
  ui.dispose();
});

test('free-text answers seal without any prediction and reveal neutrally', async () => {
  const g = game();
  await consentBoth(g);
  await openFreeText(g.cap.controller);
  await g.cop.controller.refresh();
  await playRound(g, { text: 'a slow walk home' }, { text: 'tea and quiet' });
  const row = g.fake.db.answers.find((a) => a.user_id === g.fake.users.captain);
  assert.equal(row.answer_text, 'a slow walk home');
  assert.equal(row.prediction_text, null);
  assert.equal(g.cap.controller.getView().reveal.partner.answer, 'tea and quiet');
});

test('conversation starter is optional: absent unless the prompt carries one', async () => {
  const g = game();
  await consentBoth(g);
  await g.cap.controller.openNext();
  await g.cop.controller.refresh();
  await playRound(g, { choice: 0 }, { choice: 1 });
  assert.equal(g.cap.controller.getView().reveal.conversationStarter, null);
  const view = { ...g.cap.controller.getView(), phase: 'reveal' };
  view.reveal = { ...view.reveal, conversationStarter: 'What made you choose that?' };
  const text = allNodes(buildAirlockScreen(view, g.cap.controller)).find((n) => n.id === 'airlock-conversation-starter');
  assert.equal(text.textContent, 'What made you choose that?');
});

test('Swap discards the open round and answers, then opens a new round in the same category', async () => {
  const g = game();
  await consentBoth(g, 2, 2);
  await g.cap.controller.openNext();
  await g.cop.controller.refresh();
  answer(g.cap, { choice: 0 });
  await g.cap.controller.seal();
  const first = g.cap.controller.getView().prompt;
  await g.cop.controller.swapQuestion();
  assert.equal(g.fake.db.answers.length, 0, 'draft answers are deleted by the server');
  assert.equal(g.fake.db.rounds.length, 2);
  assert.equal(g.fake.db.rounds[0].skipped, true);
  await g.cap.controller.refresh();
  for (const p of [g.cap, g.cop]) {
    const view = p.controller.getView();
    assert.equal(view.phase, 'sealing');
    assert.equal(view.prompt.category, first.category);
    assert.notEqual(view.prompt.fingerprint, first.fingerprint, 'the swapped question is not repeated');
  }
  assert.equal(g.fake.db.sessions[0].pressure, 0);
});

test('route stability: view state updates and reconnects never change phase or leak predictions', async () => {
  const g = game();
  await consentBoth(g);
  await g.cap.controller.openNext();
  answer(g.cap, { choice: 1 });
  await g.cap.controller.seal();
  const reconnect = createAirlockController({ roomId: g.fake.roomId, userId: g.fake.users.captain, api: g.fake.apiFor(g.fake.users.captain) });
  await reconnect.refresh();
  const view = reconnect.getView();
  assert.equal(view.phase, 'waiting');
  assert.ok(!JSON.stringify(view).toLowerCase().includes('prediction'));
  await reconnect.refresh();
  assert.equal(reconnect.getView().phase, 'waiting');
  reconnect.dispose();
});

test('new error codes map to short in-tone messages', () => {
  for (const code of ['not_member', 'room_not_completed', 'no_consent', 'bad_level', 'bad_input', 'wrong_round', 'duplicate_prompt', 'session_ended', 'already_locked', 'category_mismatch']) {
    assert.ok(ERROR_MESSAGES[code] && ERROR_MESSAGES[code].length < 100, code);
    assert.equal(mapError(new Error(code)).code, code);
  }
});

test('a failed seal keeps the draft and the retry succeeds', async () => {
  let fail = true;
  const g = game();
  const real = g.fake.apiFor(g.fake.users.captain);
  g.cap.controller.dispose();
  const controller = createAirlockController({
    roomId: g.fake.roomId, userId: g.fake.users.captain, timers: g.timers, now: g.timers.now,
    api: { ...real, sealAnswer: async (...args) => { if (fail) { fail = false; throw mapError(new TypeError('Failed to fetch')); } return real.sealAnswer(...args); } },
  });
  const other = g.cop.controller;
  await controller.refresh();
  await controller.openAirlock();
  controller.setAdult(true); controller.setPickLevel(2); await controller.submitConsent();
  await other.refresh(); other.setAdult(true); other.setPickLevel(2); await other.submitConsent();
  await controller.refresh();
  await openFreeText(controller);
  controller.setAnswerText('an answer worth keeping');
  await controller.seal();
  let view = controller.getView();
  assert.equal(view.phase, 'sealing');
  assert.equal(view.error.code, 'network');
  assert.equal(view.draft.text, 'an answer worth keeping');
  assert.equal(g.fake.db.answers.length, 0);
  await controller.seal();
  view = controller.getView();
  assert.equal(view.phase, 'waiting');
  assert.equal(view.error, null);
  assert.equal(g.fake.db.answers.length, 1);
  controller.dispose();
});

test('privacy: no browser storage is touched, nothing is logged, and leaving clears memory', async () => {
  const touched = [];
  const spy = new Proxy({}, { get: (_t, key) => { touched.push(String(key)); return () => null; }, set: (_t, key) => { touched.push(String(key)); return true; } });
  const saved = {};
  for (const name of ['localStorage', 'sessionStorage']) {
    saved[name] = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { value: spy, configurable: true, writable: true });
  }
  const logged = [];
  const originals = {};
  for (const key of ['log', 'info', 'warn', 'error', 'debug']) { originals[key] = console[key]; console[key] = (...args) => logged.push(args); }
  try {
    const g = game();
    await consentBoth(g);
    await openFreeText(g.cap.controller);
    await g.cop.controller.refresh();
    answer(g.cap, { text: 'SECRET-ONE' }); answer(g.cop, { text: 'SECRET-TWO' });
    await g.cap.controller.seal(); await g.cop.controller.seal();
    await g.cap.controller.refresh();
    assert.equal(g.cap.controller.getView().reveal.partner.answer, 'SECRET-TWO');
    g.cap.controller.dispose();
    const gone = g.cap.controller.getView();
    assert.equal(gone.phase, 'loading');
    assert.ok(!JSON.stringify(gone).includes('SECRET'));
    g.cop.controller.dispose();
  } finally {
    for (const [name, descriptor] of Object.entries(saved)) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor); else delete globalThis[name];
    }
    Object.assign(console, originals);
  }
  assert.deepEqual(touched, []);
  assert.ok(!JSON.stringify(logged).includes('SECRET'));
});

test('minimal UI: textContent only, stable ids, full option text in aria-label, handlers drive the controller', async () => {
  const root = doc.createElement('div');
  doc.roots.push(root);
  const g = game();
  await consentBoth(g);
  await g.cap.controller.openNext();
  let ui;
  const render = (view) => mount(root, buildAirlockScreen(view, ui));
  ui = createAirlockController({ roomId: g.fake.roomId, userId: g.fake.users.captain, api: g.fake.apiFor(g.fake.users.captain), onChange: render });
  await ui.refresh();
  const byId = (id) => allNodes(root).find((n) => n.id === id);
  const option = byId('airlock-answer-0');
  assert.ok(option, 'answer buttons exist');
  assert.match(option.getAttribute('aria-label'), new RegExp(ui.getView().prompt.options[0].slice(0, 12).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.equal(byId('airlock-seal').disabled, true);
  const same = byId('airlock-answer-0');
  same.fire('click');
  assert.equal(byId('airlock-answer-0'), same, 'node identity survives the re-render');
  assert.equal(byId('airlock-answer-0').getAttribute('aria-pressed'), 'true');
  assert.equal(byId('airlock-guess-0'), undefined, 'no prediction controls');
  assert.equal(byId('airlock-seal').disabled, false);
  byId('airlock-seal').fire('click');
  await flush();
  assert.match(byId('airlock-status').textContent, /Waiting for your Co-Pilot/);
  byId('airlock-end-start').fire('click');
  assert.ok(byId('airlock-end-ask'));
  ui.dispose();
});
