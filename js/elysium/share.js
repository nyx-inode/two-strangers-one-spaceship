// SD-14 13.3 step 3: sharing and saving a reward card. This module imports nothing about rooms, the API or redemption: sharing or
// saving can never change an entitlement. Nothing is posted automatically; the player chooses Share, Save PNG or Copy Message.
import { exportVoucherBlob } from '../vouchers/voucher_export.js';
import { buildVoucherData, displayNamesFor } from '../vouchers/preview_data.js';
import { FORMATS } from '../vouchers/voucher_layout.js';

export const SHARE_FORMATS = Object.freeze([
  Object.freeze({ id: 'original', label: 'Original (1692 x 1800)' }),
  Object.freeze({ id: 'story', label: 'Story (1080 x 1920)' }),
  Object.freeze({ id: 'feed', label: 'Feed (1080 x 1350)' }),
]);
export const GOLDEN_REWARD_ID = '31';

/** The user's suggested message. Plain text; newlines are kept. */
export function suggestedMessage({ artifactName, rewardId, rewardDescription }) {
  if (rewardId === GOLDEN_REWARD_ID) {
    return 'I found The Golden Ticket in Elysium!\n\nOne reasonable wish or favor, redeemable anytime.\n\nConsider this my official request.';
  }
  return `I found ${artifactName} in Elysium!\n\n${rewardDescription}\n\nI'm officially redeeming this with you.`;
}
export const exportFileName = (artifactId, format) => `elysium-${String(artifactId).replace(/[^a-z0-9_-]/gi, '')}-${FORMATS[format] ? format : 'original'}.png`;

/**
 * Voucher data for an export. Personalisation is OFF unless asked for; then it reads only the two ROLE labels (the game stores no
 * names), with the correct owner. Room ids, codes, emails and answers never enter this object.
 */
export function exportData({ artifactId, rewardId, status, discoveredAt, now, personalise = false, ownerRole = 'captain', names = {} }) {
  return buildVoucherData({
    artifactId, rewardId, status, discoveredAt, now,
    displayNames: personalise ? displayNamesFor({ ownerRole, captainName: names.captain ?? 'Captain', copilotName: names.copilot ?? 'Co-Pilot' }) : null,
  });
}
/** PNG blob of the real voucher. Throws (never returns a blank file) when fonts, art or the canvas fail. */
export async function makePng(data, { format = 'original', doc = globalThis.document, exporter = exportVoucherBlob } = {}) {
  const blob = await exporter(data, { format, scale: 2, doc });
  if (!blob || blob.size === 0) throw new Error('The reward card came out empty.');
  return blob;
}
export function saveBlob(blob, name, { doc = globalThis.document, urlApi = globalThis.URL, wait = setTimeout } = {}) {
  const url = urlApi.createObjectURL(blob);
  const a = doc.createElement('a');
  a.href = url; a.download = name;
  doc.body.append(a); a.click(); a.remove();
  wait(() => urlApi.revokeObjectURL(url), 4000);
  return { status: 'saved', name };
}
/**
 * Web Share Level 2. canShare({ files }) is asked first; when it is false (or missing) the result is 'unsupported' so the UI can
 * point to Save PNG. AbortError means the player closed the share sheet: 'cancelled', nothing shown, nothing changed.
 */
export async function shareBlob(blob, { name, title, text, nav = globalThis.navigator, FileCtor = globalThis.File }) {
  if (!nav || typeof nav.share !== 'function' || typeof nav.canShare !== 'function') return { status: 'unsupported' };
  const file = new FileCtor([blob], name, { type: 'image/png' });
  if (!nav.canShare({ files: [file] })) return { status: 'unsupported' };
  try {
    await nav.share({ files: [file], title, text });
    return { status: 'shared' };
  } catch (error) {
    if (error?.name === 'AbortError') return { status: 'cancelled' };
    return { status: 'error', message: 'The share sheet could not open. You can still save the image.' };
  }
}
export async function copyText(text, { nav = globalThis.navigator } = {}) {
  if (!nav?.clipboard?.writeText) return { status: 'unsupported' };
  try { await nav.clipboard.writeText(text); return { status: 'copied' }; } catch { return { status: 'error' }; }
}
