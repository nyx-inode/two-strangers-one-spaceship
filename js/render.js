// Plain-text DOM helpers. Every string goes in through textContent, never innerHTML (Req 14.9).

export function el(tag, text, attrs) {
  const node = document.createElement(tag);
  if (text !== undefined && text !== null) node.textContent = String(text);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  }
  return node;
}

export function clear(node) {
  node.replaceChildren();
  return node;
}

// Event handlers go through on(). Each node gets at most one real listener per event type; it calls whatever handler
// is currently registered. When mount() keeps an existing node and discards its freshly built twin, the twin's handlers
// replace the old ones, so listeners are never duplicated and always see the latest render's state.
// Handlers must use event.currentTarget, not a captured node: the captured node may be the discarded twin.
const handlers = new WeakMap(); // node -> Map<type, fn>

function setHandler(node, type, fn) {
  let map = handlers.get(node);
  if (!map) { map = new Map(); handlers.set(node, map); }
  if (!map.has(type)) {
    node.addEventListener(type, (event) => {
      const current = handlers.get(node)?.get(type);
      if (current) current(event);
    });
  }
  map.set(type, fn);
}

export function on(node, type, fn) {
  setHandler(node, type, fn);
  return node;
}

const isElement = (node) => node.nodeType === undefined || node.nodeType === 1;
const idOf = (node) => node.getAttribute('id') || '';

function compatible(a, b) {
  return a.tagName === b.tagName
    && (a.namespaceURI ?? null) === (b.namespaceURI ?? null)
    && idOf(a) === idOf(b)
    && a.getAttribute('aria-labelledby') === b.getAttribute('aria-labelledby');
}

function attributeNames(node) {
  return typeof node.getAttributeNames === 'function' ? node.getAttributeNames() : Array.from(node.attributes.keys());
}

// A canvas bitmap is owned by its painter: setting or removing width/height would clear it, so mount() leaves them alone.
const BITMAP_ATTRS = new Set(['width', 'height']);

function syncNode(oldNode, newNode) {
  const wanted = attributeNames(newNode);
  const owned = newNode.tagName === 'CANVAS' ? BITMAP_ATTRS : null;
  for (const name of wanted) {
    if (owned?.has(name)) continue;
    const value = newNode.getAttribute(name);
    if (oldNode.getAttribute(name) !== value) oldNode.setAttribute(name, value);
  }
  for (const name of attributeNames(oldNode)) {
    if (!wanted.includes(name) && !owned?.has(name)) oldNode.removeAttribute(name);
  }
  // Properties set directly by the views (not always reflected as attributes).
  if ('disabled' in newNode || 'disabled' in oldNode) {
    if (Boolean(oldNode.disabled) !== Boolean(newNode.disabled)) oldNode.disabled = Boolean(newNode.disabled);
  }
  if (newNode.tagName === 'TEXTAREA' && oldNode.value !== newNode.value) oldNode.value = newNode.value;
  const next = handlers.get(newNode);
  const prev = handlers.get(oldNode);
  if (next) for (const [type, fn] of next) setHandler(oldNode, type, fn);
  if (prev) for (const type of prev.keys()) if (!next?.has(type)) prev.delete(type);
  patchContent(oldNode, newNode);
}

function patchContent(oldNode, newNode) {
  const newKids = Array.from(newNode.childNodes);
  if (!newKids.some(isElement)) {
    const oldHasElements = Array.from(oldNode.childNodes).some(isElement);
    if (oldHasElements || oldNode.textContent !== newNode.textContent) oldNode.textContent = newNode.textContent;
    return;
  }
  if (!newKids.every(isElement)) { // mixed text and elements: not used by the views, replace to stay correct
    oldNode.replaceChildren(...newKids);
    return;
  }
  patchList(oldNode, newKids);
}

// Match by id when present, otherwise by position among id-less siblings. Matched old nodes are updated in place;
// everything else is removed or adopted from the new tree. Nodes are moved only when their position changed.
function patchList(parent, newKids) {
  const oldKids = Array.from(parent.childNodes);
  const byId = new Map();
  const plain = [];
  for (const old of oldKids) {
    if (!isElement(old)) continue;
    const id = idOf(old);
    if (id) { if (!byId.has(id)) byId.set(id, old); } else plain.push(old);
  }
  const claimed = new Set();
  const desired = [];
  let plainIndex = 0;
  for (const kid of newKids) {
    const id = idOf(kid);
    const candidate = id ? byId.get(id) : plain[plainIndex++];
    if (candidate && !claimed.has(candidate) && compatible(candidate, kid)) {
      claimed.add(candidate);
      syncNode(candidate, kid);
      desired.push(candidate);
    } else {
      desired.push(kid);
    }
  }
  for (const old of oldKids) if (!claimed.has(old)) parent.removeChild(old);
  desired.forEach((node, index) => {
    if (parent.childNodes[index] !== node) parent.insertBefore(node, parent.childNodes[index] ?? null);
  });
}

function contains(root, node) {
  for (let n = node; n; n = n.parentNode) if (n === root) return true;
  return false;
}

// Updates root to show `children`. Structurally compatible nodes keep their identity (focus, caret, running CSS
// animations); a different screen (different id or aria-labelledby) is replaced wholesale.
export function mount(root, ...children) {
  const doc = root.ownerDocument ?? globalThis.document;
  const active = doc?.activeElement;
  const focusedId = active && active !== root && contains(root, active) ? idOf(active) : '';
  const start = focusedId ? active.selectionStart : null;
  const end = focusedId ? active.selectionEnd : null;
  patchList(root, children);
  if (focusedId && doc.activeElement !== active && !contains(root, active)) {
    const next = doc.getElementById(focusedId);
    if (next && contains(root, next) && !next.disabled) {
      next.focus();
      if (start !== null && typeof next.setSelectionRange === 'function') {
        try { next.setSelectionRange(start, end); } catch { /* selection is best effort */ }
      }
    }
  }
  return root;
}
