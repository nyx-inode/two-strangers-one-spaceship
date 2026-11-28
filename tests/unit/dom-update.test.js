import test from 'node:test';
import assert from 'node:assert/strict';
import { reconcileChildren } from '../../js/dom_update.js';
import { makeDocument } from './fake-dom.js';

const doc = makeDocument();
const item = (key, text, attrs = {}) => ({ key, tag: 'li', text, attrs });
const parent = () => doc.createElement('ul');

test('same keys keep node identity and update text and attributes in place', () => {
  const ul = parent();
  const first = reconcileChildren(ul, [item('a', 'A', { class: 'x' }), item('b', 'B')], doc);
  const second = reconcileChildren(ul, [item('a', 'A2', { class: 'y' }), item('b', 'B')], doc);
  assert.equal(second.get('a'), first.get('a'));
  assert.equal(second.get('b'), first.get('b'));
  assert.equal(second.get('a').textContent, 'A2');
  assert.equal(second.get('a').getAttribute('class'), 'y');
});

test('unchanged attributes are not rewritten and removed attributes are dropped', () => {
  const ul = parent();
  const first = reconcileChildren(ul, [item('a', 'A', { class: 'x', title: 't' })], doc);
  const node = first.get('a');
  const calls = node.setAttributeCalls;
  reconcileChildren(ul, [item('a', 'A', { class: 'x' })], doc);
  assert.equal(node.setAttributeCalls, calls);
  assert.equal(node.getAttribute('title'), null);
});

test('vanished keys are removed and new keys are added', () => {
  const ul = parent();
  const first = reconcileChildren(ul, [item('a', 'A'), item('b', 'B'), item('c', 'C')], doc);
  const next = reconcileChildren(ul, [item('a', 'A'), item('d', 'D')], doc);
  assert.equal(first.get('b').parentNode, null);
  assert.equal(first.get('c').parentNode, null);
  assert.deepEqual(ul.childNodes.map((n) => n.textContent), ['A', 'D']);
  assert.equal(next.get('a'), first.get('a'));
});

test('reorder moves existing nodes without recreating them', () => {
  const ul = parent();
  const first = reconcileChildren(ul, [item('a', 'A'), item('b', 'B'), item('c', 'C')], doc);
  const next = reconcileChildren(ul, [item('c', 'C'), item('a', 'A'), item('b', 'B')], doc);
  assert.deepEqual(ul.childNodes.map((n) => n.textContent), ['C', 'A', 'B']);
  for (const key of ['a', 'b', 'c']) assert.equal(next.get(key), first.get(key));
});

test('a focus-bearing node survives updates, removal of siblings and reorder', () => {
  const ul = parent();
  const first = reconcileChildren(ul, [item('x', 'X'), item('input', 'in'), item('y', 'Y')], doc);
  const focused = first.get('input');
  focused.focused = true; // stand-in for document.activeElement
  const next = reconcileChildren(ul, [item('input', 'in2'), item('z', 'Z')], doc);
  assert.equal(next.get('input'), focused);
  assert.equal(focused.parentNode, ul);
  assert.equal(focused.focused, true);
  assert.equal(focused.textContent, 'in2');
});

test('nested children reconcile with identity preserved; tag change replaces the node', () => {
  const ul = parent();
  const tree = (label, tag = 'div') => [{ key: 'row', tag, children: [{ key: 'label', tag: 'span', text: label }] }];
  const first = reconcileChildren(ul, tree('one'), doc);
  const inner = first.get('row').childNodes[0];
  reconcileChildren(ul, tree('two'), doc);
  assert.equal(ul.childNodes[0], first.get('row'));
  assert.equal(inner.textContent, 'two');
  const replaced = reconcileChildren(ul, tree('two', 'section'), doc);
  assert.notEqual(replaced.get('row'), first.get('row'));
  assert.equal(ul.childNodes.length, 1);
});

test('descriptors without text or children leave caller-managed content alone', () => {
  const ul = parent();
  const first = reconcileChildren(ul, [{ key: 'region', tag: 'div' }], doc);
  const region = first.get('region');
  region.append(doc.createElement('p'));
  reconcileChildren(ul, [{ key: 'region', tag: 'div' }], doc);
  assert.equal(region.childNodes.length, 1);
});

test('bad input is rejected and innerHTML is never touched', () => {
  const ul = parent();
  assert.throws(() => reconcileChildren(ul, [item('a', 'A'), item('a', 'B')], doc), TypeError);
  assert.throws(() => reconcileChildren(ul, [{ tag: 'li' }], doc), TypeError);
  assert.throws(() => reconcileChildren(ul, [item('a', 'A', { onclick: 'x' })], doc), TypeError);
  assert.throws(() => reconcileChildren(ul, [item('a', 'A', { style: 'color:red' })], doc), TypeError);
  // Markup-looking text stays text; the fake throws if innerHTML is used.
  const out = reconcileChildren(parent(), [item('a', '<b>x</b>')], doc);
  assert.equal(out.get('a').textContent, '<b>x</b>');
});
