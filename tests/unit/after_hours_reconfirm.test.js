// Fresh mutual Spicy reconfirmation, checked from both player roles against the in-memory fake (a sequential model of the
// RPCs and the guard triggers). It is not database concurrency evidence.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createFakeAirlock, createFakeTimers } from './fake-airlock-api.js';
import { allNodes, makeDocument } from './fake-dom.js';
import { createAirlockController } from '../../js/after_hours/airlock_controller.js';
import { buildAirlockScreen } from '../../js/after_hours/airlock_ui.js';

globalThis.document = makeDocument();

function game() {
  const fake = createFakeAirlock({ seed: 4503599627370496 + 4242 });
  const timers = createFakeTimers();
  const make = (role) => {
    const controller = createAirlockController({
      roomId: fake.roomId, userId: fake.users[role], api: fake.apiFor(fake.users[role]), timers, now: timers.now,
    });
    return { role, controller };
  };
  return { fake, cap: make('captain'), cop: make('copilot') };
}

async function activeAt(g, level) {
  await g.cap.controller.refresh();
  await g.cap.controller.openAirlock();
  await g.cop.controller.refresh();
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

const byRole = (g) => ({ captain: g.cap, copilot: g.cop });
const hasNode = (controller, id) => allNodes(buildAirlockScreen(controller.getView(), controller)).some((n) => n.id === id);

for (const leaver of ['captain', 'copilot']) {
  const stayer = leaver === 'captain' ? 'copilot' : 'captain';

  test(`${leaver} withdraws from Spicy: both confirmations are cleared, the voided round stays closed, and both must reconfirm`, async () => {
    const g = game();
    const session = await activeAt(g, 4);
    const people = byRole(g);
    await people.captain.controller.openNext();
    assert.equal(g.fake.db.rounds.length, 1);
    const round = g.fake.db.rounds[0];
    assert.equal(round.level, 4);
    await g.fake.apiFor(g.fake.users.captain).sealAnswer(round.id, { answerChoice: 0 });

    // The leaver steps down to 3. No confirmation is needed to leave Spicy.
    await people[leaver].controller.changeLevel(-1);
    assert.equal(session.captain_spicy_consent, false, 'captain confirmation cleared');
    assert.equal(session.copilot_spicy_consent, false, 'copilot confirmation cleared too');
    assert.equal(session.captain_consent, true, 'general consent unchanged');
    assert.equal(session.copilot_consent, true, 'general consent unchanged');
    assert.equal(session.status, 'active', 'status unchanged');
    assert.equal(round.skipped, true, 'the interrupted round is closed');
    assert.equal(round.revealed, true);
    assert.equal(g.fake.db.answers.filter((a) => a.round_id === round.id).length, 0, 'sealed answers deleted');

    // The stayer is still at 4, unconfirmed, and has an accessible reconfirmation control.
    await people[stayer].controller.refresh();
    const stayerView = people[stayer].controller.getView();
    assert.equal(stayerView.levels.my, 4);
    assert.equal(stayerView.levels.spicy.confirmed, false);
    assert.equal(stayerView.levels.spicy.partnerConfirmed, false);
    assert.equal(hasNode(people[stayer].controller, 'airlock-spicy-reconfirm'), true, 'the stayer has the reconfirmation control at once');

    // Re-entry from the leaver alone is not enough: the stayer must confirm too.
    await people[leaver].controller.changeLevel(1);
    await people[leaver].controller.confirmSpicy();
    assert.equal(session.copilot_spicy_consent === true || session.captain_spicy_consent === true, true, 'one confirmation exists');
    await people[stayer].controller.refresh();
    assert.equal(await people[stayer].controller.openNext(), false, 'no Spicy round opens with one confirmation');
    assert.equal(g.fake.db.rounds.length, 1, 'still only the voided round');

    // Both reconfirm explicitly. The stayer reconfirms through the accessible control.
    await people[stayer].controller.refresh();
    people[stayer].controller.requestSpicy();
    await people[stayer].controller.confirmSpicy();
    assert.equal(session.captain_spicy_consent, true);
    assert.equal(session.copilot_spicy_consent, true);
    await people[leaver].controller.refresh();
    await people[stayer].controller.refresh();
    await people[leaver].controller.openNext();
    assert.equal(g.fake.db.rounds.length, 2, 'a fresh Spicy round opens after both reconfirm');
    assert.equal(g.fake.db.rounds[1].level, 4);

    // The voided round cannot be resurrected by reconfirmation.
    await assert.rejects(g.fake.apiFor(g.fake.users.captain).sealAnswer(round.id, { answerChoice: 1 }), (e) => e.code === 'wrong_round');
    await assert.rejects(g.fake.apiFor(g.fake.users.copilot).revealBlackBox(round.id), (e) => e.code === 'wrong_round');
    assert.equal(g.fake.db.answers.filter((a) => a.round_id === round.id).length, 0, 'no answer came back');
    assert.equal(round.skipped && round.revealed, true, 'still closed');
  });

  test(`${leaver} withdraws: both players continue on an agreed non-Spicy category without restarting the session`, async () => {
    const g = game();
    const session = await activeAt(g, 4);
    const people = byRole(g);
    await people[leaver].controller.changeLevel(-1);
    // Both move to category 2 through their own steps; the stayer leaves 4 without any confirmation.
    await people[stayer].controller.changeLevel(-1);
    await people[stayer].controller.changeLevel(-1);
    await people[leaver].controller.changeLevel(-1); // the leaver is at 3, so one step down to 2 agrees
    assert.equal(session.captain_level, session.copilot_level, 'picks agree again');
    assert.equal(session.status, 'active', 'the session is not restarted');
    await people.captain.controller.refresh();
    await people.captain.controller.openNext();
    assert.equal(g.fake.db.rounds.length, 1);
    assert.equal(g.fake.db.rounds[0].level, session.captain_level, 'the round takes the agreed category');
    assert.notEqual(g.fake.db.rounds[0].level, 4, 'a non-Spicy round opened without any Spicy confirmation');
  });
}
