// SD-14 Phase 2: voucher data for the local-only preview. Pure (art builders are lazy functions of a document). Nothing here is wired to
// gameplay. The nine physical treasures come from js/content/treasures.js PHYSICAL_TREASURES.
import { REWARDS, rewardById } from '../content/rewards.js';
import { PHYSICAL_TREASURES } from '../content/treasures.js';
import { assignRewards } from '../content/reward_assignment.js';
import { buildTreasureArt, buildTreasureSprite } from '../art/treasure_art.js';
import { GOLDEN_CROP, GOLDEN_SHORT_DESCRIPTION, sanitizeText, LIMITS } from './voucher_layout.js';
import { resolveTiming } from '../content/reward_timing.js';

const artFor = (t) => ({
  kind: 'svg',
  build: (doc) => (t.art.kind === 'sprite' ? buildTreasureSprite(t.art.code, 'voucher', doc) : buildTreasureArt(t.art.code, 'voucher', doc)),
});
// Preview-only seed so non-fixed treasures show a stable, plausible favour. Real rooms use their own seed (13.3).
const PREVIEW_ASSIGNMENT = assignRewards({ adventureSeed: 'preview-fixture', treasureIds: PHYSICAL_TREASURES.map((t) => t.id) }).assignments;
/** Preview artifacts: `catalogue` marks the five catalogue treasures; `rewardId` is the preview assignment. */
export const PREVIEW_ARTIFACTS = Object.freeze(PHYSICAL_TREASURES.map((t) => Object.freeze({
  id: t.id, name: t.name, rewardId: PREVIEW_ASSIGNMENT[t.id], catalogue: t.source === 'catalogue', art: artFor(t),
  source: t.source === 'catalogue' ? `Catalogue treasure ${t.id}` : `Promoted Mission 1 herring (hotspot "${t.from}")`,
})));
/** The nine treasure ids, in the user's order. */
export const NINE_IDS = Object.freeze(PREVIEW_ARTIFACTS.map((a) => a.id));
export const artifactById = (id) => PREVIEW_ARTIFACTS.find((a) => a.id === id) ?? null;
export const REWARD_OPTIONS = Object.freeze(REWARDS.map((r) => Object.freeze({ id: r.id, title: r.title })));
/**
 * Display names for a voucher: "For [owner] . from [copilot]". The entitlement owner is whichever role holds it; the other player is the
 * one who fulfils it. Names are sanitised (plain text, control characters stripped, capped).
 */
export function displayNamesFor({ ownerRole = 'captain', captainName = '', copilotName = '' } = {}) {
  const captain = sanitizeText(captainName, LIMITS.person);
  const copilot = sanitizeText(copilotName, LIMITS.person);
  return ownerRole === 'copilot' ? { to: copilot, from: captain } : { to: captain, from: copilot };
}
/**
 * Builds the data object the renderer takes. Validity and status are NOT passed in: the layout derives them from `rewardId`,
 * `discoveredAt` and `now` through js/content/reward_timing.js. A reward with `rewardArt` (only 31, the Golden Ticket) uses the real
 * ElysiumTicket.png as the main visual and the artifact art as the origin medallion.
 */
export function buildVoucherData({ artifactId, rewardId = null, status = 'available', discoveredAt = null, now = null, displayNames = null } = {}) {
  const artifact = artifactById(artifactId);
  if (!artifact) throw new RangeError(`unknown artifact: ${artifactId}`);
  const reward = rewardById(rewardId ?? artifact.rewardId);
  if (!reward) throw new RangeError(`unknown reward: ${rewardId}`);
  const golden = Boolean(reward.rewardArt);
  const data = {
    artifactId: artifact.id,
    artifactName: artifact.name,
    artwork: golden ? { kind: 'image', src: reward.rewardArt, crop: GOLDEN_CROP } : artifact.art,
    rewardId: reward.id,
    rewardTitle: reward.title,
    description: golden ? GOLDEN_SHORT_DESCRIPTION : reward.description,
    note: reward.note ?? '',
    rewardArt: golden ? reward.rewardArt : null,
    discoveredAt,
    now,
    status,
    displayNames,
  };
  if (golden) data.originArtwork = artifact.art;
  return data;
}
/** Display deadline for the preview captions (same module the voucher uses). */
export const deadlineFor = (rewardId, discoveredAt) => resolveTiming(rewardId, { discoveredAt }).redemptionDeadline.at;
