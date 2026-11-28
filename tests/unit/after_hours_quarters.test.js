// SD-12 task 12.4: Captain's Quarters entry, hub and AIRLOCK presentation helpers. Presentation only: no game logic is tested here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { createFakeAirlock } from './fake-airlock-api.js';
import { allNodes, makeDocument } from './fake-dom.js';
import { generate } from '../../js/after_hours/generator.js';
import { createAirlockController } from '../../js/after_hours/airlock_controller.js';
import { buildAirlockScreen } from '../../js/after_hours/airlock_ui.js';
import { buildQuartersEntry, buildQuartersGate, buildQuartersHub } from '../../js/after_hours/quarters_ui.js';
import {
  BREATH_TICKS, LEVEL_BLURBS, PRESSURE_MAX, breathTicks, levelBlurb, motionState, phaseAnnouncement, phaseClass, phaseHeading,
  pressureTicks, quartersEntryVisible,
} from '../../js/after_hours/quarters_view.js';
import { CATEGORY_NAMES, LEVEL_NAMES, categorySubtitle } from '../../js/after_hours/airlock_view.js';
import { mount } from '../../js/render.js';

const doc = makeDocument();
globalThis.document = doc;
const flush = async () => { for (let i = 0; i < 20; i += 1) await Promise.resolve(); await new Promise((r) => setImmediate(r)); };
const text = (root) => allNodes(root).map((n) => n.textContent).join(' ');

test('entry exists for completed rooms only', () => {
  for (const status of ['waiting', 'active', 'abandoned', undefined]) {
    assert.equal(quartersEntryVisible({ status }), false, String(status));
    assert.equal(buildQuartersEntry({ room: { id: 'r', status } }), null, `no entry for ${status}`);
  }
  assert.equal(quartersEntryVisible(null), false);
  assert.equal(buildQuartersEntry({}), null);
  let entered = 0;
  const entry = buildQuartersEntry({ room: { id: 'r', status: 'completed' } }, { onEnter: () => { entered += 1; } });
  assert.ok(entry);
  const all = allNodes(entry);
  assert.match(text(entry), /Captain's Quarters/);
  assert.match(text(entry), /18\+/);
  assert.match(text(entry), /The crew is offline\. The lights are low\. One channel is still open\./);
  const button = all.find((n) => n.id === 'open-after-hours');
  assert.ok(button);
  button.fire('click');
  assert.equal(entered, 1);
});

test('the 18+ notice comes first and names nothing playable; the hub lists AIRLOCK as the only game', () => {
  const gate = buildQuartersGate({});
  assert.match(text(gate), /18 or older/);
  assert.ok(allNodes(gate).some((n) => n.id === 'quarters-adult-confirm'));
  assert.ok(!allNodes(gate).some((n) => n.id === 'quarters-play-airlock'), 'no game button before the notice is confirmed');
  const hub = buildQuartersHub({});
  const games = allNodes(hub).filter((n) => n.localName === 'article');
  assert.equal(games.length, 1);
  assert.match(games[0].textContent, /AIRLOCK/);
  assert.doesNotMatch(text(hub), /coming soon|locked|soon/i);
  assert.ok(allNodes(hub).some((n) => n.id === 'quarters-back'), 'a way back to the journal and ship stays on the hub');
});

test('phase helpers: class mapping, headings, announcements, reduced-motion state', () => {
  assert.equal(phaseClass('sealing'), 'airlock-phase-sealing');
  assert.equal(phaseClass('nonsense'), 'airlock-phase-loading');
  assert.equal(motionState({ reducedMotion: true }), 'reduced');
  assert.equal(motionState({}), 'full');
  assert.equal(phaseHeading({ phase: 'sealing', round: { number: 3 } }), 'Round 3 \u00b7 Seal');
  assert.equal(phaseHeading({ phase: 'consent' }), 'Consent');
  assert.equal(phaseHeading({ phase: 'loading' }), '');
  const phases = ['loading', 'denied', 'locked', 'start', 'consent', 'consent_waiting', 'transmission', 'sealing', 'waiting', 'depressurise', 'reveal', 'closing'];
  for (const phase of phases) assert.ok(phaseAnnouncement({ phase, round: { number: 2 }, partnerName: 'Co-Pilot', waitingFor: 'Co-Pilot', reveal: { outcome: 'match' } }).length > 0, phase);
  // The sentence depends on the phase, not on the countdown, so it is read once.
  const a = phaseAnnouncement({ phase: 'sealing', round: { number: 2 }, holdBreath: { remaining: 19, total: 20 } });
  const b = phaseAnnouncement({ phase: 'sealing', round: { number: 2 }, holdBreath: { remaining: 3, total: 20 } });
  assert.equal(a, b);
  assert.equal(LEVEL_BLURBS.length, LEVEL_NAMES.length);
  LEVEL_NAMES.forEach((_, i) => assert.ok(levelBlurb(i + 1).length > 10));
  assert.equal(levelBlurb(9), '');
});

test('property: gauge and breath tick counts stay inside their rings', () => {
  fc.assert(fc.property(fc.double({ noNaN: true, min: -50, max: 50 }), (p) => {
    const n = pressureTicks(p);
    return n >= 0 && n <= PRESSURE_MAX && Number.isInteger(n);
  }));
  fc.assert(fc.property(fc.integer({ min: -5, max: 60 }), fc.integer({ min: 1, max: 40 }), (remaining, total) => {
    const n = breathTicks({ remaining, total });
    return n >= 0 && n <= BREATH_TICKS;
  }));
  assert.equal(breathTicks(null), 0);
  assert.ok(pressureTicks(4) < pressureTicks(5));
});

function seedOptions() {
  for (let seed = 1; seed < 2000; seed += 1) {
    const g = generate(seed, 1, 2, 0, []);
    if (g.kind === 'standard' && g.options && g.options.length >= 2) return seed;
  }
  throw new Error('no seed');
}

test('airlock screen: live region changes once per phase, fog is keyed per round, no inline styles, reduced motion marks the screen', async () => {
  const fake = createFakeAirlock({ seed: seedOptions() });
  const captain = fake.apiFor(fake.users.captain);
  const copilot = fake.apiFor(fake.users.copilot);
  const session = await captain.startAfterHours(fake.roomId);
  await captain.setConsent(session.id, true, 2);
  await copilot.setConsent(session.id, true, 2);
  const partner = createAirlockController({ roomId: fake.roomId, userId: fake.users.copilot, api: copilot });
  await partner.refresh();
  await partner.openNext();
  const root = doc.createElement('div');
  doc.roots.push(root);
  let ui;
  let reduced = false;
  const render = (view) => mount(root, buildAirlockScreen(view, ui));
  ui = createAirlockController({ roomId: fake.roomId, userId: fake.users.captain, api: captain, onChange: render, reducedMotion: () => reduced });
  await ui.refresh();
  const byId = (id) => allNodes(root).find((n) => n.id === id);
  assert.equal(ui.getView().phase, 'sealing');
  const announcer = byId('airlock-announcer');
  assert.equal(announcer.getAttribute('aria-live'), 'polite');
  const first = announcer.textContent;
  assert.match(first, /Round 1/);
  const fog = allNodes(root).find((n) => n.id.startsWith('airlock-fog-'));
  assert.ok(fog, 'fog wrapper keyed by round');
  assert.match(fog.getAttribute('class'), /is-arriving/);
  // The words are present at once for assistive technology (the fog is a visual layer only).
  assert.equal(byId('airlock-prompt').textContent, ui.getView().prompt.text);
  // Choosing an answer re-renders the screen but must not touch the live region or restart the fog.
  const before = announcer.mutations;
  byId('airlock-answer-0').fire('click');
  assert.equal(byId('airlock-announcer'), announcer);
  assert.equal(announcer.mutations, before, 'no write to the live region within a phase');
  assert.equal(allNodes(root).find((n) => n.id.startsWith('airlock-fog-')), fog, 'same fog node, so the animation does not replay');
  byId('airlock-seal').fire('click');
  await flush();
  assert.notEqual(byId('airlock-announcer').textContent, first);
  assert.match(byId('airlock-announcer').textContent, /sealed/i);
  assert.doesNotMatch(allNodes(root).find((n) => n.id.startsWith('airlock-fog-')).getAttribute('class'), /is-arriving/);
  // Hygiene: no inline style attribute anywhere; consent and controls remain on screen.
  assert.ok(allNodes(root).every((n) => !n.attributes.has('style')), 'no inline style attributes');
  assert.ok(byId('airlock-end-start') && byId('airlock-lower') && byId('airlock-skip'), 'controls always visible');
  assert.equal(byId('airlock-screen').getAttribute('data-motion'), 'full');
  reduced = true;
  render(ui.getView());
  assert.equal(byId('airlock-screen').getAttribute('data-motion'), 'reduced');
  ui.dispose();
  partner.dispose();
});

test('consent screen shows every category with its subtitle', async () => {
  const fake = createFakeAirlock({ seed: seedOptions() });
  const captain = fake.apiFor(fake.users.captain);
  const root = doc.createElement('div');
  doc.roots.push(root);
  let ui;
  ui = createAirlockController({ roomId: fake.roomId, userId: fake.users.captain, api: captain, onChange: (view) => mount(root, buildAirlockScreen(view, ui)) });
  await ui.refresh();
  await ui.openAirlock();
  await flush();
  const content = text(root);
  CATEGORY_NAMES.forEach((name, i) => {
    assert.ok(content.includes(name), name);
    assert.ok(content.includes(categorySubtitle(i + 1)), `subtitle for ${name}`);
  });
  ui.dispose();
});
