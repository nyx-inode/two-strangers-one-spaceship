// SD-14 Phase 2: canvas voucher renderer. Draws only; never inserts DOM. The canvas and document are injected so it can run against
// any canvas. Text is drawn with fillText (never HTML). Artwork is the existing SVG builders (serialised, drawn as an image) or the
// real ElysiumTicket.png through a source rectangle (the file itself is untouched).
import { safeAssetUrl } from '../cinematic/manifest.js';
import {
  BASE, COLORS, FORMATS, GOLDEN_CROP, fontString, layoutVoucher, placement, starTrail, surroundStars,
} from './voucher_layout.js';

/** Width of text with letter spacing (tracking) applied per character. Used by both measuring and drawing so they always agree. */
export function makeMeasure(ctx) {
  return (text, spec) => {
    ctx.font = fontString(spec);
    if (!spec.tracking) return ctx.measureText(text).width;
    const chars = Array.from(text);
    return chars.reduce((sum, ch) => sum + ctx.measureText(ch).width, 0) + spec.tracking * Math.max(0, chars.length - 1);
  };
}
function drawText(ctx, text, x, y, spec, color, measure) {
  ctx.font = fontString(spec);
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  if (!spec.tracking) {
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y);
    return;
  }
  ctx.textAlign = 'left';
  let cx = x - measure(text, spec) / 2;
  for (const ch of Array.from(text)) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + spec.tracking;
  }
}
function sparklePath(ctx, cx, cy, r) {
  const k = r * 0.12;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r); ctx.quadraticCurveTo(cx + k, cy - k, cx + r, cy);
  ctx.quadraticCurveTo(cx + k, cy + k, cx, cy + r); ctx.quadraticCurveTo(cx - k, cy + k, cx - r, cy);
  ctx.quadraticCurveTo(cx - k, cy - k, cx, cy - r); ctx.closePath();
}
function drawSparkle(ctx, cx, cy, r) {
  ctx.fillStyle = COLORS.sparkle;
  sparklePath(ctx, cx, cy, r);
  ctx.fill();
}
function drawDots(ctx, dots) {
  ctx.fillStyle = COLORS.dot;
  for (const d of dots) {
    ctx.globalAlpha = d.a;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function drawHalo(ctx, cx, cy, hs) {
  ctx.fillStyle = COLORS.haloOuter;
  ctx.beginPath(); ctx.ellipse(cx, cy, 253.5 * hs, 181 * hs, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = COLORS.haloInner;
  ctx.beginPath(); ctx.ellipse(cx, cy, 195 * hs, 142 * hs, 0, 0, Math.PI * 2); ctx.fill();
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function drawSeal(ctx, cx, cy, measure) {
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(-0.22);
  ctx.fillStyle = 'rgba(17,16,35,0.96)';
  ctx.beginPath(); ctx.arc(0, 0, 86, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = COLORS.goldElysium; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, 82, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, 0, 72, 0, Math.PI * 2); ctx.stroke();
  drawText(ctx, 'REDEEMED', 0, 0, { size: 19, weight: 700, italic: false, tracking: 2 }, COLORS.gold, measure);
  drawSparkle(ctx, 0, -38, 11); drawSparkle(ctx, 0, 38, 11);
  ctx.restore();
}

/** Serialises an SVG node built by the existing art builders into a data: URL (no network, allowed by img-src data:). */
export function svgToDataUrl(node, size = 512, serializer = new globalThis.XMLSerializer()) {
  node.setAttribute('width', String(size));
  node.setAttribute('height', String(size));
  if (!node.getAttribute('xmlns')) node.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serializer.serializeToString(node))}`;
}
export function defaultLoadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new globalThis.Image();
    img.onload = () => (img.naturalWidth > 0 ? resolve(img) : reject(new Error('image has no size')));
    img.onerror = () => reject(new Error('image failed to load'));
    img.src = src;
  });
}
async function loadArtwork(art, { doc, loadImage }) {
  if (!art) throw new Error('no artwork');
  if (art.kind === 'svg') {
    if (typeof art.build !== 'function') throw new Error('svg artwork needs build()');
    return loadImage(svgToDataUrl(art.build(doc), 512));
  }
  if (art.kind === 'image') {
    const url = safeAssetUrl(art.src);
    if (!url) throw new Error('unsafe image path');
    return loadImage(url);
  }
  throw new Error(`unknown artwork kind: ${art.kind}`);
}
function drawFallbackPanel(ctx, zone, message, measure) {
  const w = 300 * zone.hs; const h = 240 * zone.hs;
  ctx.save();
  ctx.strokeStyle = COLORS.divider; ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
  roundRect(ctx, zone.cx - w / 2, zone.cy - h / 2, w, h, 16); ctx.stroke();
  ctx.restore();
  drawText(ctx, message, zone.cx, zone.cy, { size: 16, weight: 400, italic: false, tracking: 0 }, COLORS.note, measure);
}
const ART_BOX = 345; // illustration box in the halo (was 300, +15%)
function drawContained(ctx, img, cx, cy, box) {
  const k = Math.min(box / img.naturalWidth, box / img.naturalHeight);
  const w = img.naturalWidth * k; const h = img.naturalHeight * k;
  ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
}

/**
 * renderVoucher(canvas, data, { format, scale, doc, loadImage, fontsReady }) -> { ok, errors, width, height, plan }
 * Waits for fonts and images first. On an image failure it draws a graceful fallback panel and returns ok:false (callers must not
 * export that canvas). It never leaves the canvas blank: the background and all text are drawn regardless.
 */
export async function renderVoucher(canvas, data, options = {}) {
  const {
    format = 'original', scale = 2, doc = globalThis.document, loadImage = defaultLoadImage,
    fontsReady = globalThis.document?.fonts?.ready ?? null,
  } = options;
  // `now` decides whether an unused entitlement has lapsed; default is the real clock. Rendering never changes any state.
  data = { ...data, now: data.now ?? new Date().toISOString() };
  if (!FORMATS[format]) throw new RangeError(`unknown format: ${format}`);
  const errors = [];
  if (fontsReady) { try { await fontsReady; } catch { /* system fonts only; carry on */ } }
  const ctx = canvas.getContext('2d');
  const measure = makeMeasure(ctx);
  const plan = layoutVoucher(data, measure, { format });
  const place = placement(format, { scale, logicalHeight: plan.height });
  const reference = plan.d.reference;
  const load = (art) => loadArtwork(art, { doc, loadImage });
  let main = null; let origin = null;
  try { main = await load(data.artwork); } catch (error) { errors.push(`artwork: ${error.message}`); }
  if (reference && data.originArtwork) {
    try { origin = await load(data.originArtwork); } catch (error) { errors.push(`origin artwork: ${error.message}`); }
  }
  canvas.width = place.width; canvas.height = place.height;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = COLORS.bg; ctx.fillRect(0, 0, place.width, place.height);
  if (format !== 'original') {
    const around = surroundStars(place.width, place.height, place);
    drawDots(ctx, around.dots);
    around.sparkles.forEach((s) => drawSparkle(ctx, s.x, s.y, s.r));
  }
  ctx.setTransform(place.scale, 0, 0, place.scale, place.x, place.y);
  ctx.fillStyle = COLORS.bg; ctx.fillRect(0, 0, BASE.w, plan.height);
  const { zone } = plan;
  const dim = plan.d.status === 'expired'; // only the pill colour changes; artwork stays full colour
  if (!reference) {
    drawDots(ctx, starTrail(format === 'story' ? { y0: zone.top, y1: zone.bottom } : undefined));
    drawHalo(ctx, zone.cx, zone.cy, zone.hs);
    drawSparkle(ctx, zone.cx - 234 * zone.hs, zone.cy - 98 * zone.hs, 30 * zone.hs);
    drawSparkle(ctx, zone.cx + 245 * zone.hs, zone.cy + 99 * zone.hs, 30 * zone.hs);
  }
  if (main && reference) {
    const c = data.artwork.crop ?? GOLDEN_CROP;
    const dw = c.w * zone.hs; const dh = c.h * zone.hs;
    ctx.drawImage(main, c.x, c.y, c.w, c.h, zone.cx - (c.haloCx - c.x) * zone.hs, zone.cy - (c.haloCy - c.y) * zone.hs, dw, dh);
  } else if (main) {
    drawContained(ctx, main, zone.cx, zone.cy, ART_BOX * zone.hs);
  } else {
    drawFallbackPanel(ctx, zone, 'Artwork unavailable', measure);
  }
  ctx.globalAlpha = 1;
  for (const item of plan.items) drawText(ctx, item.text, item.x, item.y, item.spec, item.color, measure);
  if (reference && origin) {
    const kicker = plan.items.find((i) => i.role === 'kicker');
    if (kicker) {
      const mx = kicker.x - kicker.width / 2 - 34; const my = kicker.y;
      ctx.fillStyle = COLORS.haloInner; ctx.beginPath(); ctx.arc(mx, my, 20, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = COLORS.goldElysium; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(mx, my, 20, 0, Math.PI * 2); ctx.stroke();
      drawContained(ctx, origin, mx, my, 30);
    }
  }
  ctx.strokeStyle = COLORS.divider; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(plan.divider.x1, plan.divider.y); ctx.lineTo(plan.divider.x2, plan.divider.y); ctx.stroke();
  const pill = plan.pill;
  if (plan.d.status === 'redeemed') { ctx.fillStyle = 'rgba(243,219,166,0.12)'; roundRect(ctx, pill.x, pill.y, pill.w, pill.h, pill.r); ctx.fill(); }
  ctx.strokeStyle = dim ? COLORS.expired : COLORS.pillBorder; ctx.lineWidth = 1.5;
  roundRect(ctx, pill.x, pill.y, pill.w, pill.h, pill.r); ctx.stroke();
  // The pill text was queued in plan.items before the outline; redraw it on top of the redeemed tint.
  const status = plan.items.find((i) => i.role === 'status');
  if (plan.d.status === 'redeemed' && status) drawText(ctx, status.text, status.x, status.y, status.spec, status.color, measure);
  if (plan.d.status === 'redeemed') drawSeal(ctx, zone.cx - 215 * zone.hs, zone.cy + 105 * zone.hs, measure);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return { ok: errors.length === 0, errors, width: place.width, height: place.height, plan };
}
