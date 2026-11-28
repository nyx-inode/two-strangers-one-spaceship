import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDocument, totalMutations, allNodes } from './fake-dom.js';

const doc = makeDocument();
globalThis.document = doc;
const { el, mount, on } = await import('../../js/render.js');

// A small room-like screen built the same way main.js builds it: fresh tree each render, handlers via on().
function screen(state, calls, { title = 'room-title', note = true } = {}) {
  const panel = el('section', undefined, { class: 'screen', 'aria-labelledby': title });
  panel.append(el('h1', `Room ${state.room}`, { id: title }));
  const stage = el('div', undefined, { class: `mission-stage theme-${state.mission}`, 'data-phase': state.phase });
  const cards = el('div', undefined, { class: 'stage-cards' });
  const group = el('div', undefined, { role: 'radiogroup', 'aria-label': 'Decision options' });
  ['A', 'B', 'C', 'D'].forEach((text, index) => {
    const selected = state.selected === index;
    const button = el('button', `${index + 1}. ${text}`, { type: 'button', role: 'radio', 'aria-checked': selected, class: selected ? 'option selected' : 'option' });
    button.disabled = state.busy;
    on(button, 'click', () => calls.push({ index, stamp: state.stamp }));
    group.append(button);
  });
  const confirm = el('button', 'Confirm decision', { type: 'button', id: 'confirm-decision' });
  confirm.disabled = !state.canConfirm;
  on(confirm, 'click', () => calls.push({ confirm: true, stamp: state.stamp }));
  cards.append(group, confirm);
  const status = el('div', undefined, { class: 'stage-status' });
  if (note) status.append(el('p', 'Pick an option, then confirm.'));
  const label = el('label', 'Add an inside joke', { for: 'joke-input' });
  const input = el('textarea', undefined, { id: 'joke-input', rows: '2' });
  input.value = state.draft;
  on(input, 'input', (event) => { state.typed = event.currentTarget.value; });
  stage.append(cards, status, label, input);
  panel.append(stage);
  return panel;
}

const base = () => ({ room: 'abc', mission: 1, phase: 'choosing', selected: null, busy: false, canConfirm: false, draft: '', stamp: 0 });

function setup() {
  const root = doc.createElement('main');
  doc.roots = [root];
  doc.activeElement = null;
  return root;
}

test('persistent nodes keep identity across re-renders and values update in place', () => {
  const root = setup();
  const calls = [];
  mount(root, screen(base(), calls));
  const before = allNodes(root);
  const group = root.childNodes[0].childNodes[1].childNodes[0].childNodes[0];
  const radios = [...group.childNodes];
  mount(root, screen({ ...base(), selected: 2, canConfirm: true, phase: 'submitting', stamp: 1 }, calls));
  assert.equal(root.childNodes.length, 1);
  assert.deepEqual([...group.childNodes], radios);
  assert.equal(radios[2].getAttribute('aria-checked'), 'true');
  assert.equal(radios[2].getAttribute('class'), 'option selected');
  assert.equal(radios[0].getAttribute('aria-checked'), 'false');
  const confirm = root.childNodes[0].childNodes[1].childNodes[0].childNodes[1];
  assert.equal(confirm.id, 'confirm-decision');
  assert.equal(confirm.disabled, false);
  assert.equal(root.childNodes[0].childNodes[1].getAttribute('data-phase'), 'submitting');
  assert.deepEqual(allNodes(root), before);
});

test('an unchanged re-render performs zero writes on persistent nodes', () => {
  const root = setup();
  const calls = [];
  const state = { ...base(), selected: 1, canConfirm: true, draft: 'hello' };
  mount(root, screen(state, calls));
  const nodes = allNodes(root);
  const written = totalMutations(root);
  mount(root, screen({ ...state }, calls));
  mount(root, screen({ ...state }, calls));
  assert.deepEqual(allNodes(root), nodes);
  assert.equal(totalMutations(root), written);
});

test('a one-field change writes only to the affected node', () => {
  const root = setup();
  const calls = [];
  mount(root, screen(base(), calls));
  const nodes = allNodes(root);
  const counts = nodes.map((n) => n.mutations);
  mount(root, screen({ ...base(), selected: 0 }, calls));
  const changed = nodes.filter((n, i) => n.mutations !== counts[i]);
  assert.equal(changed.length, 1);
  assert.equal(changed[0].textContent, '1. A');
});

test('click listeners are not duplicated and run with the latest render state', () => {
  const root = setup();
  const calls = [];
  for (let stamp = 0; stamp < 4; stamp += 1) mount(root, screen({ ...base(), stamp, canConfirm: true }, calls));
  const confirm = root.childNodes[0].childNodes[1].childNodes[0].childNodes[1];
  const radio = root.childNodes[0].childNodes[1].childNodes[0].childNodes[0].childNodes[3];
  assert.equal(confirm.listenerCount('click'), 1);
  assert.equal(radio.listenerCount('click'), 1);
  confirm.fire('click');
  radio.fire('click');
  assert.deepEqual(calls, [{ confirm: true, stamp: 3 }, { index: 3, stamp: 3 }]);
});

test('a handler absent from the new render stops firing', () => {
  const root = setup();
  const calls = [];
  const build = (withHandler) => {
    const section = el('section', undefined, { 'aria-labelledby': 't' });
    const button = el('button', 'Go', { type: 'button', id: 'go' });
    if (withHandler) on(button, 'click', () => calls.push('go'));
    section.append(el('h1', 'T', { id: 't' }), button);
    return section;
  };
  mount(root, build(true));
  const button = allNodes(root).find((n) => n.id === 'go');
  mount(root, build(false));
  assert.equal(allNodes(root).find((n) => n.id === 'go'), button);
  button.fire('click');
  assert.deepEqual(calls, []);
});

test('focus, caret and selection of the joke textarea survive re-renders, including sibling shifts', () => {
  const root = setup();
  const calls = [];
  const state = { ...base(), draft: 'abcdef' };
  mount(root, screen(state, calls));
  const textarea = () => allNodes(root).find((n) => n.id === 'joke-input');
  const input = textarea();
  input.focus();
  input.setSelectionRange(2, 4);
  // A sibling before the textarea disappears (note paragraph) and the draft is unchanged.
  mount(root, screen({ ...state, selected: 1 }, calls, { note: false }));
  assert.equal(textarea(), input);
  assert.equal(doc.activeElement, input);
  assert.equal(input.selectionStart, 2);
  assert.equal(input.selectionEnd, 4);
  assert.equal(input.value, 'abcdef');
  // The draft is cleared after a successful send: the value follows state, focus stays.
  mount(root, screen({ ...state, draft: '' }, calls));
  assert.equal(textarea(), input);
  assert.equal(input.value, '');
  assert.equal(doc.activeElement, input);
});

test('typing updates state through currentTarget of the live node', () => {
  const root = setup();
  const state = base();
  mount(root, screen(state, []));
  mount(root, screen(state, []));
  const input = allNodes(root).find((n) => n.id === 'joke-input');
  input.value = 'typed';
  input.fire('input');
  assert.equal(state.typed, 'typed');
});

test('a screen change replaces the tree, and focus moves to the same id in the new screen', () => {
  const root = setup();
  const calls = [];
  const state = { ...base(), draft: 'xyz' };
  mount(root, screen(state, calls));
  const old = allNodes(root).find((n) => n.id === 'joke-input');
  old.focus();
  old.setSelectionRange(1, 3);
  const oldPanel = root.childNodes[0];
  mount(root, screen(state, calls, { title: 'other-title' }));
  assert.notEqual(root.childNodes[0], oldPanel);
  assert.equal(root.childNodes.length, 1);
  assert.equal(root.childNodes[0].getAttribute('aria-labelledby'), 'other-title');
  const next = allNodes(root).find((n) => n.id === 'joke-input');
  assert.notEqual(next, old);
  assert.equal(doc.activeElement, next);
  assert.equal(next.selectionStart, 1);
  assert.equal(next.selectionEnd, 3);
});

test('mount never uses innerHTML and keeps markup-looking text as text', () => {
  const root = setup();
  mount(root, el('p', '<b>x</b>'));
  mount(root, el('p', '<i>y</i>'));
  assert.equal(root.childNodes[0].textContent, '<i>y</i>');
});
