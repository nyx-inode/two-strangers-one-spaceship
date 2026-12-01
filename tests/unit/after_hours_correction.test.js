// Focused regression tests for the AIRLOCK correction pass (sql/08 atomic migration, separate Spicy confirmation, stale
// controller, Seal gating, swap eligibility, pressure removal). They use the in-memory fake, which is a sequential model of
// the RPC contract. Ordering checks here are not database concurrency evidence (see tests/sql for the live suites).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createFakeAirlock, createFakeTimers } from './fake-airlock-api.js';
import { allNodes, makeDocument } from './fake-dom.js';
import { createAirlockController } from '../../js/after_hours/airlock_controller.js';
import { openCurrentAirlock } from '../../js/after_hours/airlock_launch.js';
import { buildAirlockScreen } from '../../js/after_hours/airlock_ui.js';
import { AIRLOCK_BLURB } from '../../js/after_hours/quarters_view.js';
import { ERROR_MESSAGES } from '../../js/api.js';
import { mount } from '../../js/render.js';

globalThis.document = makeDocument();

function game() {
  const fake = createFakeAirlock({ seed: 4503599627370496 + 777 });
  const timers = createFakeTimers();
  const make = (role) => {
    const calls = [];
    const base = fake.apiFor(fake.users[role]);
    // Spy wrapper: records every write the controller sends, with its arguments.
    const api = new Proxy(base, {
      get(target, name) {
        const value = target[name];
        if (typeof value !== 'function') return value;
        return (...args) => { calls.push({ name, args }); return value.apply(target, args); };
      },
    });
    const views = [];
    const controller = createAirlockController({
      roomId: fake.roomId, userId: fake.users[role], api, timers, now: timers.now, onChange: (view) => views.push(view),
    });
    return { controller, views, api, calls, role };
  };
  return { fake, timers, cap: make('captain'), cop: make('copilot') };
}

async function openSession(g) {
  await g.cap.controller.refresh();
  await g.cap.controller.openAirlock();
  await g.cop.controller.refresh();
  return g.fake.db.sessions[0];
}

// A matched active session at one category with both players confirmed. Level 4 uses the Spicy confirmation.
async function activeAt(g, level) {
  await openSession(g);
  for (const p of [g.cap, g.cop]) {
    p.controller.setAdult(true);
    p.controller.setPickLevel(level);
    if (level === 4) p.controller.confirmSpicyAdult();
    await p.controller.submitConsent();
  }
  await g.cap.controller.refresh();
  await g.cop.controller.refresh();
  return g.fake.db.sessions[0];
}

const writes = (p, name) => p.calls.filter((c) => c.name === name);

// ---- separate general and Spicy confirmation (M-1, sql/08 p_confirm_spicy) --------------------------------------------

test('general 18+ confirmation never stands in for Spicy: level 4 consent without p_confirm_spicy is refused', async () => {
  const g = game();
  const session = await openSession(g);
  const api = g.fake.apiFor(g.fake.users.captain);
  await assert.rejects(api.setConsent(session.id, true, 4, null), (e) => e.code === 'no_consent');
  await assert.rejects(api.setConsent(session.id, true, 4), (e) => e.code === 'no_consent');
  assert.equal(g.fake.db.sessions[0].captain_consent, false, 'a refused call changes nothing');
  await api.setConsent(session.id, true, 2, null);
  assert.equal(g.fake.db.sessions[0].captain_consent, true, 'levels 1 to 3 need no Spicy confirmation');
  assert.equal(g.fake.db.sessions[0].captain_spicy_consent, false);
});

test('the controller sends p_confirm_spicy only with the Spicy step, and general consent alone never sends it', async () => {
  const g = game();
  await openSession(g);
  g.cap.controller.setAdult(true);
  g.cap.controller.setPickLevel(4);
  assert.equal(await g.cap.controller.submitConsent(), false, 'no Spicy step: nothing is sent');
  assert.equal(writes(g.cap, 'setConsent').length, 0);
  g.cap.controller.confirmSpicyAdult();
  await g.cap.controller.submitConsent();
  const [sent] = writes(g.cap, 'setConsent');
  assert.deepEqual(sent.args, [g.fake.db.sessions[0].id, true, 4, true], 'general true, level 4, Spicy confirmation true');
});

test('the in-session Spicy step sends a separate confirmation: setLevel(4, true), never setLevel(4) alone', async () => {
  const g = game();
  await activeAt(g, 2);
  await g.cap.controller.changeLevel(1); // 2 -> 3, no confirmation
  await g.cap.controller.changeLevel(1); // 3 -> 4 opens the Spicy step and sends nothing
  assert.equal(writes(g.cap, 'setLevel').length, 1, 'only the ordinary 2 -> 3 change was sent');
  await g.cap.controller.confirmSpicy();
  const sent = writes(g.cap, 'setLevel').at(-1);
  assert.deepEqual(sent.args, [g.fake.db.sessions[0].id, 4, true]);
  assert.equal(g.fake.db.sessions[0].captain_spicy_consent, true);
});

test('set_after_hours_level: general consent in the old third argument does not grant Spicy', async () => {
  const g = game();
  const session = await openSession(g);
  const api = g.fake.apiFor(g.fake.users.captain);
  await api.setConsent(session.id, true, 2, null);
  await assert.rejects(api.setLevel(session.id, 4), (e) => e.code === 'no_consent');
  await assert.rejects(api.setLevel(session.id, 4, null), (e) => e.code === 'no_consent');
  assert.equal(g.fake.db.sessions[0].captain_level, 2, 'the refused level change leaves the pick alone');
});

// ---- stale and legacy callers (M-8, compatibility) ---------------------------------------------------------------------

test('a stale client calling the old two-argument level change still works for levels 1 to 3 and cannot enter Spicy', async () => {
  const g = game();
  const session = await activeAt(g, 2);
  const api = g.fake.apiFor(g.fake.users.copilot);
  await api.setLevel(session.id, 1); // old form, no confirmation: fine below level 4
  assert.equal(g.fake.db.sessions[0].copilot_level, 1);
  await assert.rejects(api.setLevel(session.id, 4), (e) => e.code === 'no_consent');
  assert.equal(g.fake.db.sessions[0].copilot_spicy_consent, false);
});

test('a stale client that sends the old general confirmation at level 4 is refused and nothing is written', async () => {
  const g = game();
  const session = await openSession(g);
  const stale = g.fake.apiFor(g.fake.users.captain);
  await assert.rejects(stale.setConsent(session.id, true, 4), (e) => e.code === 'no_consent');
  assert.equal(g.fake.db.sessions[0].captain_consent, false);
  assert.equal(g.fake.db.sessions[0].captain_level, null);
});

test('no_consent copy is short, plain and names the separate Spicy confirmation', () => {
  assert.match(ERROR_MESSAGES.no_consent, /Spicy 18\+ needs its own separate confirmation/);
  assert.ok(ERROR_MESSAGES.no_consent.length < 100);
});

// ---- legacy level-4 reconfirmation (sql/08 migration state, reconfirm control) -------------------------------------------

test('legacy level-4 session: both players reconfirm Spicy through the explicit step, then rounds open again', async () => {
  const g = game();
  const session = await activeAt(g, 4);
  // Simulate a session that reached level 4 before the Spicy flags existed: flags false, picks 4, status active.
  session.captain_spicy_consent = false;
  session.copilot_spicy_consent = false;
  await g.cap.controller.refresh();
  await g.cop.controller.refresh();
  let view = g.cap.controller.getView();
  assert.equal(view.pausedReason, 'spicy', 'new rounds wait until both confirm');
  assert.equal(view.levels.spicy.confirmed, false);
  assert.equal(view.canOpenNext, false);

  g.cap.controller.requestSpicy();
  view = g.cap.controller.getView();
  assert.equal(view.levels.spicy.pending, true, 'the explicit step opens locally');
  assert.equal(writes(g.cap, 'setLevel').length, 0, 'opening the step sends nothing');
  await g.cap.controller.confirmSpicy();
  g.cop.controller.requestSpicy();
  await g.cop.controller.confirmSpicy();
  await g.cap.controller.refresh();
  view = g.cap.controller.getView();
  assert.equal(view.pausedReason, null);
  assert.equal(view.canOpenNext, true);
  await g.cap.controller.openNext();
  assert.equal(g.fake.db.rounds.length, 1);
  assert.equal(g.fake.db.rounds[0].level, 4);
});

// ---- Seal gating for a Spicy round without mutual Spicy consent (M-4) ---------------------------------------------------

test('a Spicy round without mutual Spicy consent: Seal is off, the waiting line shows, and no seal is sent', async () => {
  const g = game();
  const session = await activeAt(g, 4);
  const round = {
    id: 'legacy-round', session_id: session.id, room_id: g.fake.roomId, round_number: 1, fingerprint: 'fp:legacy-round-x',
    kind: 'standard', level: 4, override_author_role: null, override_text: null, captain_sealed: false, copilot_sealed: false,
    revealed: false, skipped: false,
  };
  g.fake.db.rounds.push(round);
  session.round_number = 1;
  session.copilot_spicy_consent = false;
  await g.cap.controller.refresh();
  const view = g.cap.controller.getView();
  assert.equal(view.phase, 'sealing');
  assert.equal(view.spicyWaiting, true);
  assert.equal(view.canSeal, false);
  const screen = buildAirlockScreen(view, g.cap.controller);
  const line = allNodes(screen).find((n) => n.id === 'airlock-spicy-waiting');
  assert.ok(line, 'the waiting line is shown');
  assert.match(line.textContent, /waits until you both have confirmed it/);
  assert.equal(await g.cap.controller.seal(), false);
  assert.equal(writes(g.cap, 'sealAnswer').length, 0, 'nothing is sent');
});

test('a Spicy round with both flags true is sealable as before', async () => {
  const g = game();
  const session = await activeAt(g, 4);
  g.fake.db.rounds.push({
    id: 'ready-round', session_id: session.id, room_id: g.fake.roomId, round_number: 1, fingerprint: 'fp:ready-round-x',
    kind: 'standard', level: 4, override_author_role: null, override_text: null, captain_sealed: false, copilot_sealed: false,
    revealed: false, skipped: false,
  });
  session.round_number = 1;
  await g.cap.controller.refresh();
  const view = g.cap.controller.getView();
  assert.equal(view.spicyWaiting, false);
});

// ---- Black Box, Hold Breath, Override and Standard: same rules as the category ----------------------------------------

test('every round kind is refused without mutual Spicy consent (no_consent) and never opened on a mismatch (category_mismatch)', async () => {
  const kinds = ['standard', 'black_box', 'hold_breath', 'override'];
  for (const kind of kinds) {
    const g = game();
    const session = await activeAt(g, 4);
    session.copilot_spicy_consent = false; // legacy state the server cannot create through its own RPCs
    const override = kind === 'override' ? 'What would you like me to try tonight?' : null;
    await assert.rejects(
      g.fake.apiFor(g.fake.users.captain).openRound(session.id, 1, `fp:gate-${kind}`, kind, override),
      (e) => e.code === 'no_consent', `${kind} needs mutual Spicy consent`,
    );
    assert.equal(g.fake.db.rounds.length, 0);
  }
  for (const kind of kinds) {
    const g = game();
    await activeAt(g, 3);
    const session = g.fake.db.sessions[0];
    await g.cop.controller.refresh();
    await g.cop.api.setLevel(session.id, 4, true);
    const override = kind === 'override' ? 'What would you like me to try tonight?' : null;
    await assert.rejects(
      g.fake.apiFor(g.fake.users.captain).openRound(session.id, 1, `fp:mismatch-${kind}`, kind, override),
      (e) => e.code === 'category_mismatch', `${kind} on a mismatch`,
    );
  }
});

// ---- Withdrawal ordering against seal and reveal (sequential model; not database concurrency evidence) ------------------

test('withdrawal around a seal: whichever order the calls land, the round ends voided with no answer kept', async () => {
  const orders = [
    ['seal', 'withdraw', 'reveal'],
    ['withdraw', 'seal', 'reveal'],
    ['reveal', 'withdraw', 'seal'],
  ];
  for (const order of orders) {
    const g = game();
    const session = await activeAt(g, 4);
    g.fake.db.rounds.push({
      id: `race-${order.join('-')}`, session_id: session.id, room_id: g.fake.roomId, round_number: 1,
      fingerprint: `fp:race-${order.join('-')}`, kind: 'standard', level: 4, override_author_role: null, override_text: null,
      captain_sealed: false, copilot_sealed: false, revealed: false, skipped: false,
    });
    session.round_number = 1;
    const roundId = g.fake.db.rounds[0].id;
    const api = { cap: g.fake.apiFor(g.fake.users.captain), cop: g.fake.apiFor(g.fake.users.copilot) };
    const steps = {
      seal: () => api.cap.sealAnswer(roundId, { answerChoice: 0 }).catch((e) => e),
      withdraw: () => api.cop.setLevel(session.id, 3).catch((e) => e),
      reveal: () => api.cap.revealBlackBox(roundId).catch((e) => e),
    };
    for (const step of order) await steps[step]();
    const round = g.fake.db.rounds[0];
    assert.equal(round.skipped, true, `${order}: round closed`);
    assert.equal(round.revealed, true, `${order}: round closed`);
    assert.equal(g.fake.db.answers.filter((a) => a.round_id === roundId).length, 0, `${order}: no answer kept`);
    await assert.rejects(api.cap.sealAnswer(roundId, { answerChoice: 1 }), (e) => e.code === 'wrong_round');
  }
});

// ---- Stale controller after a route change (M-3) ------------------------------------------------------------------------

test('a route change during session creation: no controller is created and nothing polls the previous room', async () => {
  const timers = createFakeTimers();
  let created = 0;
  let current = true;
  const result = await openCurrentAirlock({
    isCurrent: () => current,
    ensureSession: async () => { current = false; return { user: { id: 'user-captain' } }; },
    createController: () => { created += 1; return {}; },
  });
  assert.equal(result, null);
  assert.equal(created, 0, 'the controller is never created for a stale route');
  assert.equal(timers.pending(), 0);
});

test('a route change during session creation leaves no polling behind, even with the real controller', async () => {
  const fake = createFakeAirlock({ seed: 4503599627370496 + 9 });
  const timers = createFakeTimers();
  let reads = 0;
  const api = fake.apiFor(fake.users.captain);
  const counting = { ...api, read: async (...args) => { reads += 1; return api.read(...args); } };
  let current = true;
  let controller = null;
  const result = await openCurrentAirlock({
    isCurrent: () => current,
    ensureSession: async () => { current = false; return { user: { id: fake.users.captain } }; },
    createController: (session) => createAirlockController({
      roomId: fake.roomId, userId: session.user.id, api: counting, timers, now: timers.now,
    }),
  });
  controller = result;
  assert.equal(controller, null);
  timers.advance(60000);
  assert.equal(reads, 0, 'no read happened for the stale room');
  assert.equal(timers.pending(), 0);
});

test('a route change after creation disposes the controller, so its polling stops', async () => {
  const fake = createFakeAirlock({ seed: 4503599627370496 + 10 });
  const timers = createFakeTimers();
  let current = true;
  let made = null;
  const result = await openCurrentAirlock({
    isCurrent: () => current,
    ensureSession: async () => ({ user: { id: fake.users.captain } }),
    createController: (session) => {
      made = createAirlockController({ roomId: fake.roomId, userId: session.user.id, api: fake.apiFor(fake.users.captain), timers, now: timers.now });
      current = false; // the route changes while the controller is being created
      return made;
    },
  });
  assert.equal(result, null);
  assert.ok(made, 'a controller was created');
  assert.equal(timers.pending(), 0, 'the disposed controller started no timers');
});

test('a current route returns the controller, which the caller starts', async () => {
  const fake = createFakeAirlock({ seed: 4503599627370496 + 11 });
  const timers = createFakeTimers();
  const controller = await openCurrentAirlock({
    isCurrent: () => true,
    ensureSession: async () => ({ user: { id: fake.users.captain } }),
    createController: (session) => createAirlockController({
      roomId: fake.roomId, userId: session.user.id, api: fake.apiFor(fake.users.captain), timers, now: timers.now,
    }),
  });
  assert.ok(controller && typeof controller.start === 'function');
});

// ---- Swap eligibility follows view.canSwap (L-4) -------------------------------------------------------------------------

test('swap is refused while the picks differ, and no skip or open is sent', async () => {
  const g = game();
  await activeAt(g, 2);
  await g.cap.controller.openNext(); // an open round exists, so swap is the action under test
  await g.cap.controller.refresh();
  assert.equal(g.cap.controller.getView().canSwap, true, 'precondition: swap is offered while the picks agree');
  await g.cop.controller.changeLevel(-1); // picks differ now: new rounds paused
  await g.cap.controller.refresh();
  assert.equal(g.cap.controller.getView().canSwap, false);
  g.cap.calls.length = 0; // only writes sent from here on count
  assert.equal(await g.cap.controller.swapQuestion(), false);
  assert.equal(writes(g.cap, 'skipRound').length, 0);
  assert.equal(writes(g.cap, 'openRound').length, 0);
});

// ---- Pressure is removed from the visible interface (M-7) ----------------------------------------------------------------

test('the visible AIRLOCK screen has no pressure gauge, and the blurb mentions no scoring', async () => {
  const g = game();
  await activeAt(g, 2);
  const view = g.cap.controller.getView();
  assert.equal(view.session.pressure, 0, 'the compatibility field is still in the view model');
  const screen = buildAirlockScreen(view, g.cap.controller);
  const nodes = allNodes(screen);
  assert.equal(nodes.some((n) => n.id === 'airlock-pressure'), false, 'no pressure readout');
  assert.equal(nodes.some((n) => /Pressure:/.test(n.textContent || '')), false, 'no pressure text');
  assert.doesNotMatch(AIRLOCK_BLURB, /pressure|match/i);
});

test('mount of the corrected screen renders without a pressure gauge element', async () => {
  const g = game();
  await activeAt(g, 2);
  const host = makeDocument().createElement('div');
  mount(host, buildAirlockScreen(g.cap.controller.getView(), g.cap.controller));
  const nodes = allNodes(host);
  assert.equal(nodes.some((n) => n.id === 'airlock-pressure'), false);
});
