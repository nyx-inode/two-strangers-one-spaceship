// PROP-03 treasure chest view-model (pure, no DOM). Local, per-player, presentational: it never touches the room, the API or
// Realtime. Phases: closed -> opening -> open -> closing -> closed. The persistent, shared collection is a separate approved step.
import { TREASURES, treasureByCode } from './content/treasures.js';
export const OPEN_MS = 1000;
export const CLOSE_MS = 900;
export const initialChest = () => ({ phase: 'closed', selected: null });
export const openChest = (s) => (s.phase === 'closed' ? { phase: 'opening', selected: null } : s);
export const finishOpen = (s) => (s.phase === 'opening' ? { ...s, phase: 'open' } : s);
export const closeChest = (s) => (s.phase === 'open' || s.phase === 'opening' ? { phase: 'closing', selected: null } : s);
export const finishClose = (s) => (s.phase === 'closing' ? { phase: 'closed', selected: null } : s);
export const resetChest = () => initialChest();
export const isStageShown = (s) => s.phase !== 'closed';
/** Only a discovered treasure can be inspected, and only while the lid is up. */
export const selectTreasure = (s, code, found) => (s.phase === 'open' && found.includes(code) ? { ...s, selected: code } : s);
export const deselectTreasure = (s) => (s.selected ? { ...s, selected: null } : s);
/** Escape steps back one level: inspection first, then the chest. */
export const escapeChest = (s) => (s.selected ? deselectTreasure(s) : closeChest(s));
export function summary(found) {
  const count = TREASURES.filter((t) => found.includes(t.code)).length;
  return { count, total: TREASURES.length, label: `${count}/${TREASURES.length} Treasures Discovered` };
}
/** One compartment per catalogue treasure (nine), in mission order. An undiscovered one shows only its number: no name, shape or hint of what it holds. */
export function compartments(found) {
  return TREASURES.map((t, i) => {
    const has = found.includes(t.code);
    return {
      index: i + 1, code: t.code, found: has,
      name: has ? t.name : '',
      label: has ? `Compartment ${i + 1}: ${t.name}. Inspect it.` : `Compartment ${i + 1}: empty. The Mission ${t.mission} treasure has not been discovered yet.`,
    };
  });
}
export function inspection(code, found) {
  const t = treasureByCode(code);
  if (!t || !found.includes(code)) return null;
  return { code: t.code, name: t.name, mission: `Mission ${t.mission}: ${t.missionTitle}`, description: t.description ?? '', aiLine: t.aiLine ?? '' };
}
