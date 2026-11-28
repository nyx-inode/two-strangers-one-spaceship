import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDocument, allNodes } from './fake-dom.js';
const doc = makeDocument();
globalThis.document = doc;
const { CARDS, ACCENTS, FALLBACK_CARD, cardFor, cardOrFallback } = await import('../../js/content/cards.js');
const { MISSIONS } = await import('../../js/content/missions.js');
const { ICON_IDS, buildIcon, hasIcon } = await import('../../js/art/card_icons.js');
const { choiceCards, waitingCards, revealCards, nextCardIndex } = await import('../../js/card_view.js');
const { choiceCardButton, faceUpCard, thinkingCard } = await import('../../js/card_ui.js');

const words = (text) => text.trim().split(/\s+/).length;

test('20 card entries, 3-6 word labels, known accents, one-to-one with mission options', () => {
  assert.equal(CARDS.length, 5);
  const all = CARDS.flat();
  assert.equal(all.length, 20);
  CARDS.forEach((row) => assert.equal(row.length, MISSIONS[0].options.length));
  for (const c of all) {
    assert.ok(words(c.label) >= 3 && words(c.label) <= 6, c.label);
    assert.ok(ACCENTS.includes(c.accent), c.accent);
  }
  assert.equal(new Set(all.map((c) => c.label)).size, 20);
});

test('every icon id has an illustration; each mission has 4 distinct icons; 20 icons overall', () => {
  CARDS.forEach((row) => {
    assert.equal(new Set(row.map((c) => c.icon)).size, 4);
    row.forEach((c) => assert.ok(hasIcon(c.icon), c.icon));
  });
  assert.equal(new Set(CARDS.flat().map((c) => c.icon)).size, 20);
  assert.equal(ICON_IDS.length, 20);
});

test('icons are decorative svg with a motion class, no inline style attribute, unique root ids per slot', () => {
  for (const id of ICON_IDS) {
    const node = buildIcon(id, 's', doc);
    assert.equal(node.getAttribute('aria-hidden'), 'true');
    assert.equal(node.getAttribute('focusable'), 'false');
    assert.equal(node.getAttribute('viewBox'), '0 0 48 48');
    assert.match(node.getAttribute('class'), /card-icon idle-\w+/);
    assert.equal(node.getAttribute('style'), null);
    assert.equal(node.getAttribute('id'), `art-s-${id}`);
    assert.ok(allNodes(node).length >= 3);
  }
  assert.equal(buildIcon('nope', 's', doc), null);
  assert.equal(buildIcon(null, 's', doc), null);
});

test('lookup is total for valid choices and safe for invalid ones', () => {
  for (let m = 1; m <= 5; m += 1) for (let c = 0; c < 4; c += 1) assert.ok(cardFor(m, c));
  for (const [m, c] of [[0, 0], [6, 0], [1, 4], [1, -1], [1.5, 0], [1, '0'], [null, 1], [undefined, undefined], [NaN, NaN]]) {
    assert.equal(cardFor(m, c), null);
    assert.equal(cardOrFallback(m, c), FALLBACK_CARD);
  }
  assert.equal(FALLBACK_CARD.icon, null);
});

const mission = MISSIONS[1];
const choosing = { phase: 'choosing', selected: 2 };

test('choice cards: full option text is the accessible name, one selected, disabled while submitting', () => {
  const cards = choiceCards(mission, choosing);
  assert.equal(cards.length, 4);
  cards.forEach((c, i) => {
    assert.equal(c.ariaLabel, `${i + 1}. ${mission.options[i]}`);
    assert.equal(c.selected, i === 2);
    assert.equal(c.disabled, false);
  });
  assert.ok(choiceCards(mission, { phase: 'submitting', selected: 0 }).every((c) => c.disabled));
});

test('waiting render data holds only the own card and a generic placeholder (no partner choice)', () => {
  // Hostile view: partner fields populated although the phase is waiting. They must be ignored.
  const view = { phase: 'waiting', myChoice: 1, pendingRole: 'copilot', captainChoice: 1, copilotChoice: 3, partnerChoice: 3 };
  const data = waitingCards(mission, view);
  assert.equal(data.mine.choice, 1);
  assert.deepEqual(Object.keys(data.partner).sort(), ['role', 'roleName', 'thinking']);
  assert.equal(data.partner.thinking, true);
  const partnerCard = cardFor(2, 3);
  const dump = JSON.stringify(data.partner);
  assert.ok(!dump.includes(partnerCard.label) && !dump.includes(partnerCard.icon) && !dump.includes(mission.options[3]));
  assert.equal(waitingCards(mission, { ...view, myChoice: null }).mine, null);
});

test('choosing render data never mentions a partner choice', () => {
  const dump = JSON.stringify(choiceCards(mission, { ...choosing, partnerChoice: 3, captainChoice: 3, copilotChoice: 3 }));
  assert.ok(!/partner|captain|copilot/i.test(dump));
});

test('thinking card DOM carries no choice-derived text or icon', () => {
  const node = thinkingCard('Co-Pilot');
  const text = node.textContent;
  assert.ok(text.includes('Thinking'));
  assert.equal(allNodes(node).filter((n) => n.localName === 'svg').length, 0);
  assert.ok(!/button|aria-checked/.test(node.getAttribute('role') ?? ''));
});

test('reveal data shows both chosen cards, null for unknown sides', () => {
  const both = revealCards(mission, { captainChoice: 0, copilotChoice: 3 });
  assert.equal(both.captain.label, cardFor(2, 0).label);
  assert.equal(both.copilot.icon, cardFor(2, 3).icon);
  assert.equal(both.captain.ariaLabel, `Captain chose: ${mission.options[0]}`);
  const part = revealCards(mission, { captainChoice: 0, copilotChoice: null });
  assert.equal(part.copilot, null);
});

test('arrow keys move through the 2x2 grid with wrap; other keys are not handled', () => {
  assert.equal(nextCardIndex(0, 'ArrowRight'), 1);
  assert.equal(nextCardIndex(3, 'ArrowRight'), 0);
  assert.equal(nextCardIndex(0, 'ArrowLeft'), 3);
  assert.equal(nextCardIndex(1, 'ArrowDown'), 2);
  assert.equal(nextCardIndex(0, 'ArrowUp'), 3);
  assert.equal(nextCardIndex(null, 'ArrowRight'), 0);
  assert.equal(nextCardIndex(null, 'ArrowLeft'), 3);
  assert.equal(nextCardIndex(2, 'Home'), 0);
  assert.equal(nextCardIndex(1, 'End'), 3);
  for (const key of ['Enter', ' ', 'Tab', 'a', undefined]) assert.equal(nextCardIndex(1, key), null);
});

test('choice card button: radio semantics, aria-label, check badge only when selected, handlers wired', () => {
  const calls = [];
  const [first, , third] = choiceCards(mission, choosing);
  const sel = choiceCardButton(third, { onSelect: () => calls.push('s'), onKey: () => calls.push('k') });
  const plain = choiceCardButton(first, { onSelect: () => {}, onKey: () => {} });
  assert.equal(sel.tagName, 'BUTTON');
  assert.equal(sel.getAttribute('role'), 'radio');
  assert.equal(sel.getAttribute('aria-checked'), 'true');
  assert.equal(plain.getAttribute('aria-checked'), 'false');
  assert.equal(sel.getAttribute('aria-label'), third.ariaLabel);
  assert.ok(sel.textContent.includes('\u2713') && !plain.textContent.includes('\u2713'));
  assert.ok(allNodes(sel).some((n) => n.localName === 'svg'));
  sel.fire('click'); sel.fire('keydown');
  assert.deepEqual(calls, ['s', 'k']);
});

test('face-up locked card shows the lock badge and short label, not the long text', () => {
  const [card] = [waitingCards(mission, { myChoice: 0, pendingRole: 'captain' }).mine];
  const node = faceUpCard(card, { kind: 'locked', caption: 'You', slot: 'mine' });
  assert.ok(node.textContent.includes('Locked'));
  assert.ok(node.textContent.includes(card.label));
  assert.ok(!node.textContent.includes(mission.options[0]));
  assert.equal(node.getAttribute('aria-label'), `Your locked choice: ${mission.options[0]}`);
});
