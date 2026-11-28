// Keyed child reconciliation. Existing nodes with the same key keep their identity (focus, running CSS animations);
// only changed text/attributes are written; vanished keys are removed; order is fixed by moving only misplaced nodes.
// Uses createElement, setAttribute, removeAttribute, textContent, insertBefore, removeChild only. Never innerHTML.
//
// Descriptor: { key, tag, attrs?, text?, children? }. `children` is a nested descriptor list and takes precedence
// over `text`. With neither, the node's content is left alone (caller-managed region). Children of a reconciled parent that the helper did not create are removed.
const meta = new WeakMap(); // node -> { key, tag, attrs:Set<string> }
const ATTR_NAME = /^[A-Za-z_][\w:.-]*$/;

function checkAttr(name) {
  if (!ATTR_NAME.test(name) || /^on/i.test(name) || name.toLowerCase() === 'style') {
    throw new TypeError(`dom_update: attribute not allowed: ${name}`);
  }
}

function applyAttrs(node, info, attrs = {}) {
  const wanted = new Set();
  for (const [name, value] of Object.entries(attrs)) {
    checkAttr(name);
    if (value === null || value === undefined || value === false) continue;
    wanted.add(name);
    const next = value === true ? '' : String(value);
    if (node.getAttribute(name) !== next) node.setAttribute(name, next);
  }
  for (const name of info.attrs) {
    if (!wanted.has(name)) node.removeAttribute(name);
  }
  info.attrs = wanted;
}

function build(desc, doc) {
  const node = doc.createElement(desc.tag);
  meta.set(node, { key: desc.key, tag: desc.tag, attrs: new Set() });
  return node;
}

function fill(node, desc, doc) {
  const info = meta.get(node);
  applyAttrs(node, info, desc.attrs);
  if (Array.isArray(desc.children)) {
    reconcileChildren(node, desc.children, doc);
  } else if (desc.text !== undefined) {
    // Neither `children` nor `text`: the caller owns this node's content and it is left untouched.
    const text = desc.text === null ? '' : String(desc.text);
    if (node.textContent !== text) node.textContent = text;
  }
}

/** Reconcile parent's children to the descriptor list. Returns a Map key -> node. */
export function reconcileChildren(parent, descriptors, doc = parent.ownerDocument ?? globalThis.document) {
  const seen = new Set();
  for (const d of descriptors) {
    if (d.key === undefined || d.key === null || seen.has(d.key)) throw new TypeError('dom_update: keys must be unique and present');
    if (typeof d.tag !== 'string' || !/^[a-z][a-z0-9-]*$/i.test(d.tag)) throw new TypeError('dom_update: invalid tag');
    seen.add(d.key);
  }
  const existing = new Map();
  for (const child of Array.from(parent.childNodes)) {
    const info = meta.get(child);
    if (info && !existing.has(info.key)) existing.set(info.key, child);
    else parent.removeChild(child); // foreign or duplicate node
  }
  // Drop vanished keys first so surviving nodes are not moved around them.
  for (const [key, node] of existing) {
    if (!seen.has(key)) { parent.removeChild(node); existing.delete(key); }
  }
  const result = new Map();
  descriptors.forEach((desc, index) => {
    let node = existing.get(desc.key);
    if (node && meta.get(node).tag !== desc.tag) {
      parent.removeChild(node);
      node = undefined;
    }
    existing.delete(desc.key);
    if (!node) node = build(desc, doc);
    fill(node, desc, doc);
    if (parent.childNodes[index] !== node) parent.insertBefore(node, parent.childNodes[index] ?? null);
    result.set(desc.key, node);
  });
  return result;
}
