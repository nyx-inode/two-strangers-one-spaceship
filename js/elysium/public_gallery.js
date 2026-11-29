// Read-only public ELYSIUM voucher gallery. It accepts only the frozen payload returned by the public snapshot RPC.
// No room state, session, redemption RPC or owner data enters this module.
import { el } from '../render.js';
import { artifactById, buildVoucherData } from '../vouchers/preview_data.js';
import { rewardById } from '../content/rewards.js';
import { renderVoucher } from '../vouchers/voucher_render.js';

export const SNAPSHOT_TOKEN = /^[0-9a-f]{32}$/i;
const STATUSES = new Set(['available', 'requested', 'accepted', 'redeemed']);

export function snapshotVouchers(snapshot) {
  if (!snapshot || typeof snapshot !== 'object' || !Array.isArray(snapshot.vouchers)) return [];
  return snapshot.vouchers.flatMap((item) => {
    const artifact = artifactById(item?.treasure_id);
    const reward = rewardById(item?.reward_id);
    if (!artifact || !reward || !STATUSES.has(item?.status)) return [];
    return [{
      artifactId: artifact.id,
      artifactName: artifact.name,
      rewardId: reward.id,
      status: item.status,
      discoveredAt: typeof item.discovered_at === 'string' ? item.discovered_at : null,
    }];
  });
}

export function buildPublicGallery(snapshot) {
  const vouchers = snapshotVouchers(snapshot);
  const screen = el('section', undefined, { id: 'public-gallery', class: 'screen glass-panel public-gallery', 'aria-labelledby': 'public-gallery-title' });
  screen.append(
    el('p', 'ELYSIUM // PUBLIC TREASURE GALLERY', { class: 'eyebrow' }),
    el('h1', 'Elysium Treasure Gallery', { id: 'public-gallery-title' }),
    el('p', 'A read-only gallery of individual vouchers. This link cannot open the room or redeem a favour.'),
  );
  const grid = el('div', undefined, { class: 'public-gallery-grid', id: 'public-gallery-grid' });
  if (!vouchers.length) grid.append(el('p', 'This gallery has no vouchers to display.', { class: 'treasure-note' }));
  vouchers.forEach((voucher, index) => {
    const card = el('article', undefined, { class: 'public-voucher', id: `public-voucher-${index + 1}` });
    card.append(el('h2', voucher.artifactName, { class: 'public-voucher-title' }));
    card.append(el('canvas', undefined, { id: `public-voucher-canvas-${index + 1}`, class: 'treasure-canvas', role: 'img', 'aria-label': `${voucher.artifactName} voucher` }));
    grid.append(card);
  });
  screen.append(grid);
  return screen;
}

export async function paintPublicGallery(doc, snapshot) {
  const vouchers = snapshotVouchers(snapshot);
  await Promise.all(vouchers.map(async (voucher, index) => {
    const canvas = doc.getElementById(`public-voucher-canvas-${index + 1}`);
    if (!canvas) return;
    const result = await renderVoucher(canvas, buildVoucherData(voucher), { format: 'original', scale: 1, doc });
    canvas.setAttribute('data-state', result.ok ? 'ready' : 'error');
  }));
}
