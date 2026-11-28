// Safe inline-SVG builder. Policy: STRICT. Any tag, attribute or value outside the allowlists throws a TypeError;
// nothing is silently skipped. Elements come from createElementNS, attributes only via setAttribute with validated
// names, and text only via textContent. No innerHTML, no style attribute, no event handlers, no external references.
export const SVG_NS = 'http://www.w3.org/2000/svg';

export const ALLOWED_TAGS = Object.freeze(new Set([
  'svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon',
  'defs', 'linearGradient', 'radialGradient', 'stop', 'title', 'desc', 'text', 'tspan',
]));

const TEXT_TAGS = new Set(['title', 'desc', 'text', 'tspan']);

export const ALLOWED_ATTRS = Object.freeze(new Set([
  'viewBox', 'width', 'height', 'x', 'y', 'cx', 'cy', 'r', 'rx', 'ry', 'x1', 'y1', 'x2', 'y2', 'fx', 'fy',
  'd', 'points', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'opacity',
  'fill-opacity', 'stroke-opacity', 'transform', 'class', 'id', 'offset', 'stop-color', 'stop-opacity',
  'gradientUnits', 'gradientTransform', 'role', 'aria-hidden', 'aria-label', 'aria-labelledby', 'focusable',
  'preserveAspectRatio', 'text-anchor', 'font-size', 'href',
]));

const FRAGMENT = /^#[A-Za-z][\w-]*$/;
const URL_FRAGMENT = /^url\(#[A-Za-z][\w-]*\)$/;

function checkValue(name, value) {
  const text = String(value);
  if (name === 'href') {
    if (!FRAGMENT.test(text)) throw new TypeError(`svg: href must be an internal #fragment, got "${text}"`);
    return text;
  }
  // Strip whitespace and control characters so "java\nscript:" cannot slip through.
  const flat = text.replace(/[\u0000-\u0020\u007f-\u009f]/g, '').toLowerCase();
  if (/(javascript|vbscript|data):/.test(flat)) throw new TypeError(`svg: scheme not allowed in "${name}"`);
  if (flat.includes('url(') && !URL_FRAGMENT.test(text.trim())) {
    throw new TypeError(`svg: only url(#id) references are allowed in "${name}"`);
  }
  if (/[<>]/.test(text) && name !== 'aria-label') throw new TypeError(`svg: markup characters not allowed in "${name}"`);
  return text;
}

/** svg(tag, attrs, children, doc): children are SVG nodes, or strings for title/desc/text/tspan only. */
export function svg(tag, attrs = {}, children = [], doc = globalThis.document) {
  if (!ALLOWED_TAGS.has(tag)) throw new TypeError(`svg: tag not allowed: ${String(tag)}`);
  const node = doc.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attrs || {})) {
    if (/^on/i.test(name) || !ALLOWED_ATTRS.has(name)) throw new TypeError(`svg: attribute not allowed: ${name}`);
    if (value === null || value === undefined || value === false) continue;
    node.setAttribute(name, checkValue(name, value));
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (typeof child === 'string' || typeof child === 'number') {
      if (!TEXT_TAGS.has(tag)) throw new TypeError(`svg: text not allowed inside <${tag}>`);
      node.textContent = String(child);
    } else if (child && typeof child === 'object') {
      node.append(child);
    } else if (child !== null && child !== undefined) {
      throw new TypeError('svg: invalid child');
    }
  }
  return node;
}

/** Decorative four-point star path centred on (cx, cy). */
function starPath(cx, cy, r) {
  const k = r * 0.28;
  return `M${cx} ${cy - r} L${cx + k} ${cy - k} L${cx + r} ${cy} L${cx + k} ${cy + k} `
    + `L${cx} ${cy + r} L${cx - k} ${cy + k} L${cx - r} ${cy} L${cx - k} ${cy - k} Z`;
}

/** Placeholder only: a decorative stage divider with a centre star. Not character art. */
export function stageDivider(doc = globalThis.document) {
  return svg('svg', { viewBox: '0 0 200 24', 'aria-hidden': 'true', focusable: 'false', class: 'stage-divider' }, [
    svg('line', { x1: 8, y1: 12, x2: 86, y2: 12, stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.6 }, [], doc),
    svg('path', { d: starPath(100, 12, 10), fill: 'currentColor' }, [], doc),
    svg('line', { x1: 114, y1: 12, x2: 192, y2: 12, stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.6 }, [], doc),
  ], doc);
}
