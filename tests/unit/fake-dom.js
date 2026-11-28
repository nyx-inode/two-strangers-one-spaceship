// Minimal in-test DOM fake. innerHTML/outerHTML throw so any use is caught. Not a test file (no .test suffix).
export class FakeNode {
  constructor(tag, ns = null) {
    this.tagName = tag.toUpperCase();
    this.localName = tag;
    this.namespaceURI = ns;
    this.parentNode = null;
    this.childNodes = [];
    this.attributes = new Map();
    this._text = '';
    this.setAttributeCalls = 0;
    // Write counter: every DOM-visible write on this node (attributes, text, child list, value, disabled) adds one.
    this.mutations = 0;
    this.listeners = new Map(); // type -> [fn]; addEventListener calls are counted per type
    this.ownerDocument = null;
    this._value = '';
    this._disabled = false;
    this.selectionStart = 0;
    this.selectionEnd = 0;
  }
  get value() { return this._value; }
  set value(v) { this.mutations += 1; this._value = String(v); }
  get disabled() { return this._disabled; }
  set disabled(v) { this.mutations += 1; this._disabled = Boolean(v); }
  getAttributeNames() { return Array.from(this.attributes.keys()); }
  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(fn);
  }
  listenerCount(type) { return (this.listeners.get(type) ?? []).length; }
  // Test helper: runs every listener of `type` with a minimal event whose currentTarget is this node.
  fire(type, extra = {}) { (this.listeners.get(type) ?? []).slice().forEach((fn) => fn({ type, currentTarget: this, target: this, ...extra })); }
  focus() { if (this.ownerDocument) this.ownerDocument.activeElement = this; }
  setSelectionRange(start, end) { this.selectionStart = start; this.selectionEnd = end; }
  get id() { return this.attributes.get('id') ?? ''; }
  setAttribute(name, value) { this.setAttributeCalls += 1; this.mutations += 1; this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.has(name) ? this.attributes.get(name) : null; }
  removeAttribute(name) { this.mutations += 1; this.attributes.delete(name); }
  get textContent() { return this.childNodes.length ? this.childNodes.map((c) => c.textContent).join('') : this._text; }
  set textContent(value) {
    this.mutations += 1;
    this.childNodes.forEach((c) => { this._blurInside(c); c.parentNode = null; });
    this.childNodes = [];
    this._text = String(value);
  }
  // Like a browser, removing or moving a subtree that holds focus blurs it.
  _blurInside(node) {
    const doc = this.ownerDocument;
    if (!doc || !doc.activeElement) return;
    for (let n = doc.activeElement; n; n = n.parentNode) if (n === node) { doc.activeElement = null; return; }
  }
  _detach(node) {
    this._blurInside(node);
    if (node.parentNode) node.parentNode.childNodes.splice(node.parentNode.childNodes.indexOf(node), 1);
    node.parentNode = null;
  }
  appendChild(node) { return this.insertBefore(node, null); }
  append(...nodes) { nodes.forEach((n) => this.appendChild(n)); }
  insertBefore(node, ref) {
    this.mutations += 1;
    this._detach(node);
    const index = ref ? this.childNodes.indexOf(ref) : this.childNodes.length;
    this._text = '';
    this.childNodes.splice(index, 0, node);
    node.parentNode = this;
    return node;
  }
  removeChild(node) {
    if (node.parentNode !== this) throw new Error('not a child');
    this.mutations += 1;
    this._detach(node);
    return node;
  }
  replaceChildren(...nodes) {
    this.mutations += 1;
    this.childNodes.forEach((c) => { this._blurInside(c); c.parentNode = null; });
    this.childNodes = [];
    this.append(...nodes);
  }
  set innerHTML(_v) { throw new Error('innerHTML must not be used'); }
  get innerHTML() { throw new Error('innerHTML must not be used'); }
  set outerHTML(_v) { throw new Error('outerHTML must not be used'); }
}

export function makeDocument() {
  const doc = {
    activeElement: null,
    roots: [], // trees searched by getElementById
    createElement: (tag) => { const n = new FakeNode(tag); n.ownerDocument = doc; return n; },
    createElementNS: (ns, tag) => { const n = new FakeNode(tag, ns); n.ownerDocument = doc; return n; },
    getElementById(id) {
      const walk = (n) => {
        if (n.getAttribute('id') === id) return n;
        for (const c of n.childNodes) { const hit = walk(c); if (hit) return hit; }
        return null;
      };
      for (const r of doc.roots) { const hit = walk(r); if (hit) return hit; }
      return null;
    },
  };
  return doc;
}

// Test helpers: every node under root (including root), and the total write count across them.
export function allNodes(root) {
  return [root, ...root.childNodes.flatMap((c) => allNodes(c))];
}
export function totalMutations(root) {
  return allNodes(root).reduce((sum, n) => sum + n.mutations, 0);
}
