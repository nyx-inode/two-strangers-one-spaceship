// SD-14 Phase 2: pure voucher layout. No DOM, no canvas. Everything that needs text widths takes a `measure(text, spec)` function so
// the tests can use a fake measurer and the renderer can use ctx.measureText. All numbers are in "logical" pixels of the 846x900
// reference certificate (assets/Artwork relics/ElysiumTicket.png); the renderer scales the whole composition uniformly.
import { rewardById } from '../content/rewards.js';
import { addDays, effectiveStatus, formatDate, resolveTiming } from '../content/reward_timing.js';
export { addDays, formatDate };
export const BASE = Object.freeze({ w: 846, h: 900 });
export const SAFE_WIDTH = 750; // 48 px side margins
export const FORMATS = Object.freeze({
  original: Object.freeze({ id: 'original', label: 'Original (about 0.94)', fixed: false }),
  story: Object.freeze({ id: 'story', label: 'Instagram Story 1080x1920', fixed: true, w: 1080, h: 1920 }),
  feed: Object.freeze({ id: 'feed', label: 'Feed post 1080x1350', fixed: true, w: 1080, h: 1350 }),
});
export const DEFAULT_SCALE = 2;
/** Story 1080x1920 = 846 x 1600 logical at 1.2. Safe zone (px): 250 top, 300 bottom, 64 sides. */
export const STORY = Object.freeze({ scale: 1.2, h: 1600, safeTop: 250, safeBottom: 300, safeSide: 64, hShift: 207, bShift: 465, maxHs: 1.3 });
export const PILL_INSET = 40; // divider and status bar inset from the image edge (was 7)
// Colours sampled from the reference PNG with getImageData (see docs/ELYSIUM_TREASURE_REWARDS.md).
export const COLORS = Object.freeze({
  bg: '#111023', haloOuter: '#18152e', haloInner: '#251e3d', gold: '#f3dba6', goldElysium: '#e8cf94', sparkle: '#e7c989',
  goldValue: '#f3dba6', pillBorder: '#b29458', headerA: '#cfc3e8', grey: '#dedfdd', desc: '#fcf2ff', note: '#ccb9e4',
  divider: '#564868', dot: '#8f88a1', footer: '#dddddb', expired: '#9b97ad',
});
export const FONT_STACK = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
/** Illustration crop of ElysiumTicket.png: ticket, halo, sparkles and star trail. Inside the 846x900 image, clear of its 6 px edge. */
export const GOLDEN_CROP = Object.freeze({ x: 6, y: 118, w: 834, h: 430, haloCx: 423, haloCy: 326 });
export const GOLDEN_SHORT_DESCRIPTION = 'One reasonable wish or favor from your copilot.';
export const LIMITS = Object.freeze({ name: 60, title: 60, description: 400, note: 160, person: 24, validity: 40 });
const ZONE_TOP = 124;
const MIN_ZONE = 240;
const BLOCK_BOTTOM = 680;
const ZONE_GAP = 18;
const TIERS = Object.freeze([
  Object.freeze({ kicker: 14, head: 26, desc: 19, note: 16 }),
  Object.freeze({ kicker: 13, head: 24, desc: 17, note: 15 }),
  Object.freeze({ kicker: 12, head: 20, desc: 15, note: 13 }),
]);
export const FONT_FLOORS = Object.freeze({ kicker: 12, head: 20, desc: 15, note: 13 });

/** Plain text only: drops control and bidi-override characters, collapses whitespace, caps the length. Never HTML-escapes (text is drawn with fillText). */
export function sanitizeText(value, max = 200) {
  if (value === null || value === undefined) return '';
  const text = String(value)
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, ' ')
    .replace(/\s+/g, ' ').trim();
  return Array.from(text).slice(0, max).join('').trim();
}
export const fontString = (spec) => `${spec.italic ? 'italic ' : ''}${spec.weight ?? 400} ${spec.size}px ${FONT_STACK}`;

/** Greedy word wrap. A single word wider than the line is broken by characters, so nothing is ever clipped or abbreviated. */
export function wrapText(text, maxWidth, measure, spec) {
  const words = String(text).split(' ').filter(Boolean);
  const lines = [];
  let line = '';
  const flushWord = (word) => {
    let rest = Array.from(word);
    while (rest.length && measure(rest.join(''), spec) > maxWidth) {
      let n = rest.length;
      while (n > 1 && measure(rest.slice(0, n).join(''), spec) > maxWidth) n -= 1;
      lines.push(rest.slice(0, n).join(''));
      rest = rest.slice(n);
    }
    return rest.join('');
  };
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (measure(candidate, spec) <= maxWidth) { line = candidate; continue; }
    if (line) lines.push(line);
    line = measure(word, spec) <= maxWidth ? word : flushWord(word);
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}
/** Largest size in [floor, base] whose wrap fits `maxLines`; at the floor every line is kept even if there are more than maxLines. */
export function fitText(text, { base, floor, maxLines, maxWidth, weight = 400, italic = false, tracking = 0, balance = false }, measure) {
  for (let size = base; size >= floor; size -= 1) {
    const spec = { size, weight, italic, tracking };
    let lines = wrapText(text, maxWidth, measure, spec);
    if (lines.length <= maxLines) {
      // Balanced wrap (headlines): narrowest width that keeps the same line count, so no single word is left alone on the last line.
      if (balance && lines.length > 1) {
        let lo = maxWidth / 2; let hi = maxWidth;
        for (let n = 0; n < 12; n += 1) {
          const mid = (lo + hi) / 2;
          if (wrapText(text, mid, measure, spec).length === lines.length) hi = mid; else lo = mid;
        }
        const tight = wrapText(text, hi, measure, spec);
        if (tight.length === lines.length && tight.every((l) => measure(l, spec) <= maxWidth)) lines = tight;
      }
      return { spec, lines };
    }
  }
  const spec = { size: floor, weight, italic, tracking };
  return { spec, lines: wrapText(text, maxWidth, measure, spec) };
}

/** Presentation labels. The internal state ids (available, requested, accepted, redeemed, expired) are unchanged. */
export const STATUS_TEXT = Object.freeze({
  available: 'READY TO REDEEM', requested: 'REDEMPTION REQUESTED', accepted: 'ACCEPTED · AWAITING FULFILMENT', redeemed: 'REDEEMED', expired: 'EXPIRED',
});
export const STATUSES = Object.freeze(Object.keys(STATUS_TEXT));
export const statusText = (status) => STATUS_TEXT[status] ?? STATUS_TEXT.available;
/** VALIDITY value: only from the reward definition plus the discovery time (see js/content/reward_timing.js). */
export const validityText = (reward, { discoveredAt = null, now = null } = {}) => resolveTiming(reward, { discoveredAt }).validityLabelAt(now);
export const REDEMPTIONS_TEXT = 'One favor';
export const FOOTER_TEXT = 'Some treasures are worth more than gold.';

/** Canvas size for a format. Original scales the 846x900 logical size (default 2x); story and feed are fixed pixel sizes. */
export function formatDims(format, { scale = DEFAULT_SCALE, logicalHeight = BASE.h } = {}) {
  const f = FORMATS[format] ?? FORMATS.original;
  if (f.fixed) return { width: f.w, height: f.h };
  return { width: Math.round(BASE.w * scale), height: Math.round(logicalHeight * scale) };
}
/** Where the voucher composition sits on the canvas: the largest uniform scale that fits, centred, never stretched or cropped. */
export function placement(format, { scale = DEFAULT_SCALE, logicalHeight = BASE.h } = {}) {
  const { width, height } = formatDims(format, { scale, logicalHeight });
  // Story is recomposed (layoutVoucher with format 'story'), not shrunk: fixed 1.2 scale over a 846 x 1600 logical canvas, full height.
  if (format === 'story') return { width, height, scale: STORY.scale, x: (width - BASE.w * STORY.scale) / 2, y: 0 };
  const s = Math.min(width / BASE.w, height / logicalHeight);
  return { width, height, scale: s, x: (width - BASE.w * s) / 2, y: (height - logicalHeight * s) / 2 };
}

/** Normalised, sanitised copy of the voucher data used by the layout and the renderer. */
export function normaliseVoucher(data = {}) {
  const reference = Boolean(data.rewardArt);
  const names = data.displayNames && typeof data.displayNames === 'object' ? {
    to: sanitizeText(data.displayNames.to, LIMITS.person), from: sanitizeText(data.displayNames.from, LIMITS.person),
  } : null;
  // Only whitelisted fields are read, so nothing else on the object (room ids, tokens, emails) can ever be drawn.
  const rewardId = sanitizeText(data.rewardId, 8);
  const timing = resolveTiming(rewardById(rewardId), { discoveredAt: data.discoveredAt ?? null });
  const requested = Object.hasOwn(STATUS_TEXT, data.status) ? data.status : 'available';
  return {
    artifactId: sanitizeText(data.artifactId, 60),
    artifactName: sanitizeText(data.artifactName, LIMITS.name),
    rewardId,
    rewardTitle: sanitizeText(data.rewardTitle, LIMITS.title),
    description: sanitizeText(data.description, LIMITS.description),
    note: sanitizeText(data.note, LIMITS.note),
    reference,
    status: effectiveStatus(requested, timing, data.now ?? null),
    validity: timing.validityLabelAt(data.now ?? null),
    names: names && (names.to || names.from) ? names : null,
  };
}
/**
 * Complete layout plan. Order of give: (1) the illustration area shrinks down to MIN_ZONE, (2) text steps down tier by tier to its
 * readable floor, (3) as a last resort the certificate grows taller (extra > 0). Text is never truncated or clipped.
 */
export function layoutVoucher(data, measure, { format = 'original' } = {}) {
  const d = normaliseVoucher(data);
  const story = format === 'story';
  const hShift = story ? STORY.hShift : 0;
  const bShift = story ? STORY.bShift : 0;
  const zTop = ZONE_TOP + hShift;
  const blockBottom = BLOCK_BOTTOM + bShift;
  const kickerText = (d.reference ? `DISCOVERED ARTIFACT · ${d.artifactName}` : `UNLOCKED · ${d.rewardTitle}`).toUpperCase();
  const headText = d.reference ? d.rewardTitle : d.artifactName;
  let chosen = null;
  for (let i = 0; i < TIERS.length; i += 1) {
    const t = TIERS[i];
    const kicker = fitText(kickerText, { base: t.kicker, floor: FONT_FLOORS.kicker, maxLines: 2, maxWidth: SAFE_WIDTH, tracking: 1 }, measure);
    const head = fitText(headText, { base: t.head, floor: FONT_FLOORS.head, maxLines: 3, maxWidth: SAFE_WIDTH, weight: 700, balance: true }, measure);
    const desc = fitText(d.description, { base: t.desc, floor: FONT_FLOORS.desc, maxLines: 99, maxWidth: SAFE_WIDTH }, measure);
    const note = d.note ? fitText(d.note, { base: t.note, floor: FONT_FLOORS.note, maxLines: 99, maxWidth: SAFE_WIDTH, italic: true }, measure) : null;
    const lh = (b, k) => Math.round(b.spec.size * k);
    const blocks = [
      { role: 'kicker', fit: kicker, lh: lh(kicker, 1.45), gap: 0 },
      { role: 'headline', fit: head, lh: lh(head, 1.2), gap: 6 },
      { role: 'description', fit: desc, lh: lh(desc, 1.35), gap: 10 },
    ];
    if (note) blocks.push({ role: 'note', fit: note, lh: lh(note, 1.35), gap: 7 });
    let height = 0;
    blocks.forEach((b, n) => { height += (n ? b.gap : 0) + b.lh * b.fit.lines.length; });
    const zoneBottom = blockBottom - height - ZONE_GAP;
    chosen = { tier: i, blocks, height, zoneBottom, zoneH: zoneBottom - zTop };
    if (chosen.zoneH >= MIN_ZONE) break;
  }
  // Original and feed: when even the smallest text leaves less than MIN_ZONE for art, the certificate grows taller. Story has a fixed canvas.
  const extra = story ? 0 : Math.max(0, Math.ceil(MIN_ZONE - chosen.zoneH));
  const bottom = blockBottom + extra;
  const H = story ? STORY.h : BASE.h + extra;
  const items = [];
  const push = (role, text, spec, color, y, x = BASE.w / 2) => items.push({ role, text, spec, color, x, y, width: measure(text, spec) });
  const hdr = (size, weight = 400, tracking = 1) => ({ size, weight, italic: false, tracking });
  push('header', 'TWO STRANGERS, ONE SPACESHIP', hdr(13, 400, 0.8), COLORS.headerA, 30 + hShift);
  push('elysium', '✧ ELYSIUM ✧', hdr(20, 700, 1.5), COLORS.goldElysium, 60 + hShift);
  push('certificate', 'TREASURE REWARD CERTIFICATE', hdr(15, 400, 0.8), COLORS.grey, 90 + hShift);
  if (d.names) {
    const line = fitText(`For ${d.names.to || '...'} · from ${d.names.from || '...'}`, { base: 14, floor: 11, maxLines: 1, maxWidth: SAFE_WIDTH }, measure);
    push('names', line.lines[0], line.spec, COLORS.note, 112 + hShift);
  }
  let y = bottom - chosen.height;
  chosen.blocks.forEach((b, n) => {
    if (n) y += b.gap;
    const color = { kicker: COLORS.grey, headline: COLORS.gold, description: COLORS.desc, note: COLORS.note }[b.role];
    b.fit.lines.forEach((line) => { push(b.role, line, b.fit.spec, color, y + b.lh / 2); y += b.lh; });
  });
  const shift = bShift + extra;
  const column = (centreX, label, value, key) => {
    push(`${key}-label`, label, hdr(15, 400, 0.6), COLORS.grey, 737 + shift, centreX);
    const fit = fitText(value, { base: 18, floor: 13, maxLines: 1, maxWidth: 380, weight: 600 }, measure);
    push(`${key}-value`, fit.lines[0], fit.spec, COLORS.goldValue, 766 + shift, centreX);
  };
  column(212, 'VALIDITY', d.validity, 'validity');
  column(637, 'REDEMPTIONS', REDEMPTIONS_TEXT, 'redemptions');
  push('status', statusText(d.status), hdr(17, 500, 1), d.status === 'expired' ? COLORS.expired : COLORS.gold, 819 + shift);
  push('footer', FOOTER_TEXT, hdr(16, 400, 0.3), COLORS.footer, 867 + shift);
  // Zone: the original keeps the reference geometry; the story centres a larger halo (capped) in the room above the text.
  const avail = Math.max(MIN_ZONE, chosen.zoneBottom - zTop);
  const maxHs = story ? (d.reference ? 1 : STORY.maxHs) : 1;
  const zoneH = story ? Math.min(avail, 417 * maxHs) : avail;
  const zTopAdj = story ? zTop + (avail - zoneH) / 2 : zTop;
  const hs = Math.min(maxHs, zoneH / 417);
  const inset = PILL_INSET;
  return {
    width: BASE.w, height: H, extra, tier: chosen.tier, items, d, format,
    zone: { top: zTopAdj, bottom: zTopAdj + zoneH, height: zoneH, cx: BASE.w / 2, cy: zTopAdj + zoneH / 2 - 6 * hs, hs },
    divider: { x1: inset, x2: BASE.w - inset, y: 704 + shift },
    pill: { x: inset + 0.5, y: 794.5 + shift, w: BASE.w - 2 * inset - 1, h: 49, r: 10 },
    columns: { validity: 212, redemptions: 637 },
  };
}
// Deterministic star dots (mulberry32) so a voucher looks the same every time it is drawn.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Diagonal trail of small grey dots from upper left to lower right, in certificate coordinates. */
export function starTrail(range = { y0: 125, y1: 538 }) {
  const r = rng(846900);
  const dots = [];
  const my = (y) => range.y0 + ((y - 125) / 413) * (range.y1 - range.y0);
  const big = [[43, 144, 4.5], [135, 150, 4], [226, 155, 4], [630, 433, 4], [722, 439, 4]];
  big.forEach(([x, y, rad]) => dots.push({ x, y: my(y), r: rad, a: 1 }));
  for (let i = 0; i < 38; i += 1) {
    const t = i / 37;
    const spread = 70 * Math.sin(Math.PI * t) + 12;
    const x = 20 + t * 815 + (r() - 0.5) * 30;
    const y = 125 + t * 413 + (r() - 0.5) * spread * 1.4;
    dots.push({ x, y: my(y), r: 1.1 + r() * 1.3, a: 0.55 + r() * 0.45 });
  }
  return dots;
}
/** Extra stars and two small sparkles in the space around the certificate for the story and feed formats. */
export function surroundStars(width, height, placed) {
  const r = rng(1080 + height);
  const out = { dots: [], sparkles: [] };
  const free = (x, y) => x < placed.x || x > placed.x + width - 2 * placed.x || y < placed.y || y > placed.y + (height - 2 * placed.y);
  for (let i = 0; i < 90; i += 1) {
    const x = r() * width;
    const y = r() * height;
    if (free(x, y)) out.dots.push({ x, y, r: 1 + r() * 2, a: 0.4 + r() * 0.6 });
  }
  const gap = placed.y;
  if (gap > 60) {
    out.sparkles.push({ x: width * 0.2, y: gap * 0.45, r: 22 }, { x: width * 0.82, y: height - gap * 0.4, r: 26 });
  }
  return out;
}
