// SD-14 13.3 step 2: thin DOM builders for the discovery notification, the Golden Ticket reveal and the partner notice.
// Plain text only (el() uses textContent). No inline styles: the ticket crop is done by classes in css/discovery.css.
import { el, on } from '../render.js';
import { buildTreasureArt, buildTreasureSprite } from '../art/treasure_art.js';
import { safeAssetUrl } from '../cinematic/manifest.js';
import { GOLDEN_TICKET_ART } from '../content/rewards.js';
import { physicalTreasureById } from '../content/treasures.js';

export const SAFELY_STORED = 'Safely stored in your Elysium Treasure Chest';
export const UNSAVED_TITLE = 'Found (not yet saved)';

/** The Golden Ticket picture: the approved ElysiumTicket.png, cropped by CSS only (the file is never changed). */
export function buildGoldenTicket(doc = globalThis.document) {
  const frame = el('div', undefined, { class: 'golden-crop', id: 'golden-ticket-art' });
  const src = safeAssetUrl(GOLDEN_TICKET_ART);
  if (src) frame.append(el('img', undefined, { class: 'golden-crop-img', src, alt: 'The Golden Ticket certificate, glowing', decoding: 'async', draggable: 'false' }));
  return frame;
}

function treasurePicture(view, doc) {
  const t = physicalTreasureById(view.treasureId);
  const art = t?.art.kind === 'treasure' ? buildTreasureArt(t.art.code, `notice-${t.id}`, doc) : buildTreasureSprite(t?.art.code, `notice-${t?.id}`, doc);
  const box = el('div', undefined, { class: 'notice-art' });
  box.append(art);
  return box;
}

/**
 * The notification card. `view` comes from createDiscovery().noticeView(); handlers: { onContinue, onView, onReveal }.
 * Whispering Seed first shows the Seed with a single button; opening it shows the Golden Ticket and the usual details.
 */
export function buildDiscoveryNotice(doc, view, handlers) {
  const card = el('section', undefined, { id: 'elysium-notice', class: `elysium-notice${view.golden ? ' is-golden' : ''}`, 'aria-label': view.stage === 'seed' ? 'Something is stirring' : 'Treasure discovered' });
  if (view.stage === 'seed') {
    const open = el('button', 'Open the Seed', { type: 'button', id: 'elysium-reveal', class: 'notice-action notice-primary' });
    on(open, 'click', () => handlers.onReveal?.());
    card.append(
      treasurePicture(view, doc),
      el('p', 'New treasure discovered', { class: 'notice-kicker', role: 'status' }),
      el('h3', view.name, { class: 'notice-name' }),
      el('p', 'It is humming. Something inside is waiting to be let out.', { class: 'notice-desc' }),
      open,
    );
    return card;
  }
  const art = view.golden ? buildGoldenTicket(doc) : treasurePicture(view, doc);
  card.append(art, el('p', view.golden ? 'The Whispering Seed opened' : 'New treasure discovered', { class: 'notice-kicker', role: 'status' }));
  card.append(el('h3', view.golden ? 'The Golden Ticket' : view.name, { class: 'notice-name' }));
  if (view.golden) card.append(el('p', view.name, { class: 'notice-sub' }));
  if (view.saved && view.rewardTitle) {
    card.append(
      el('p', `Unlocked · ${view.rewardTitle}`, { class: 'notice-unlocked' }),
      el('p', view.rewardDescription ?? '', { class: 'notice-desc' }),
      el('p', SAFELY_STORED, { class: 'notice-stored' }),
    );
  } else {
    card.append(
      el('p', UNSAVED_TITLE, { class: 'notice-unlocked' }),
      el('p', 'The treasure vault is not connected to this ship yet. This find stays on this page and will be saved when the vault answers.', { class: 'notice-desc' }),
    );
  }
  const row = el('div', undefined, { class: 'notice-row' });
  const cont = el('button', 'Continue Exploring', { type: 'button', id: 'elysium-continue', class: 'notice-action' });
  on(cont, 'click', () => handlers.onContinue?.());
  row.append(cont);
  if (view.saved) {
    const see = el('button', 'View Treasure', { type: 'button', id: 'elysium-view', class: 'notice-action notice-primary' });
    on(see, 'click', () => handlers.onView?.(view.treasureId));
    row.append(see);
  }
  card.append(row);
  return card;
}

/** Short, non-disruptive line for the partner's find ("Your copilot found X"). */
export function partnerNoticeText(treasureId, partnerRole) {
  const t = physicalTreasureById(treasureId);
  if (!t) return '';
  return `Your ${partnerRole === 'captain' ? 'captain' : 'copilot'} found ${t.name}.`;
}
export function buildPartnerNotice(treasureId, partnerRole) {
  const text = partnerNoticeText(treasureId, partnerRole);
  if (!text) return null;
  const box = el('p', text, { id: 'elysium-partner-notice', class: 'elysium-partner-notice', role: 'status' });
  return box;
}
