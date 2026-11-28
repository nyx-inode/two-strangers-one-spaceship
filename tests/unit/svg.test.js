import test from 'node:test';
import assert from 'node:assert/strict';
import { SVG_NS, stageDivider, svg } from '../../js/svg.js';
import { makeDocument } from './fake-dom.js';

const doc = makeDocument();
const build = (tag, attrs, children) => svg(tag, attrs, children, doc);

test('allowed tags build in the SVG namespace with allowed attributes', () => {
  const root = build('svg', { viewBox: '0 0 10 10', 'aria-hidden': 'true' }, [
    build('circle', { cx: 5, cy: 5, r: 2, fill: 'url(#glow)' }),
    build('path', { d: 'M0 0 L1 1', stroke: 'currentColor' }),
  ]);
  assert.equal(root.namespaceURI, SVG_NS);
  assert.equal(root.getAttribute('viewBox'), '0 0 10 10');
  assert.equal(root.childNodes.length, 2);
  assert.equal(root.childNodes[0].namespaceURI, SVG_NS);
  assert.equal(root.childNodes[0].getAttribute('cx'), '5');
});

test('disallowed tags are rejected', () => {
  for (const tag of ['script', 'foreignObject', 'image', 'style', 'use', 'a', 'animate', 'set', 'iframe', 'div']) {
    assert.throws(() => build(tag, {}), TypeError, tag);
  }
});

test('disallowed attributes are rejected', () => {
  for (const name of ['onclick', 'onload', 'ONERROR', 'style', 'xlink:href', 'src', 'srcdoc', 'is', 'foo']) {
    assert.throws(() => build('rect', { [name]: 'x' }), TypeError, name);
  }
});

test('javascript:, data: and external references are rejected', () => {
  assert.throws(() => build('rect', { fill: 'javascript:alert(1)' }), TypeError);
  assert.throws(() => build('rect', { fill: 'java\nscript:alert(1)' }), TypeError);
  assert.throws(() => build('rect', { fill: 'data:text/html,x' }), TypeError);
  assert.throws(() => build('rect', { fill: 'url(https://evil.example/x.svg#a)' }), TypeError);
  assert.throws(() => build('rect', { href: 'https://evil.example/x.svg#a' }), TypeError);
  assert.throws(() => build('rect', { href: 'javascript:alert(1)' }), TypeError);
  assert.throws(() => build('rect', { class: '"><script>' }), TypeError);
  assert.equal(build('rect', { href: '#local', fill: 'url(#grad)' }).getAttribute('href'), '#local');
});

test('text goes through textContent and is never parsed as markup', () => {
  const payload = '<script>alert(1)</script><img src=x onerror=alert(1)>';
  const node = build('text', {}, [payload]);
  assert.equal(node.textContent, payload);
  assert.equal(node.childNodes.length, 0);
  assert.throws(() => build('g', {}, ['plain text']), TypeError);
  assert.throws(() => build('g', {}, [{}.x ?? 5n]), TypeError);
});

test('stage divider placeholder is decorative and valid', () => {
  const node = stageDivider(doc);
  assert.equal(node.getAttribute('aria-hidden'), 'true');
  assert.equal(node.childNodes.length, 3);
});
