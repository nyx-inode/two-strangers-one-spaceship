// PROP-03 local DEMONSTRATION store for the treasure chest prototype. It lives in this page's memory only: nothing is written to
// Supabase, localStorage or anywhere else, it is per player, and it resets on reload. The persistent, server-authoritative
// collection (claim_treasure) is a separate, unapproved step. Used only when the Explore flag is on.
import { TREASURES } from './content/treasures.js';
const found = new Set();
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn());
export const demoFound = () => TREASURES.filter((t) => found.has(t.code)).map((t) => t.code);
export const isFound = (code) => found.has(code);
export function markFound(code) {
  if (!TREASURES.some((t) => t.code === code) || found.has(code)) return false;
  found.add(code);
  notify();
  return true;
}
/** Review helper (?demo=all): fills every compartment with demonstration data so the finished chest can be judged. */
export function fillDemo() {
  TREASURES.forEach((t) => found.add(t.code));
  notify();
}
export function resetDemo() { found.clear(); notify(); }
// 13.3 live fix: the page can move from one room to another without reloading (create or join a second room). The local finds belong to
// the room they were made in, so entering a different room clears them; otherwise they were queued as "legacy" finds and silently
// discovered in the new room.
let demoRoom = null;
export function enterDemoRoom(roomId) {
  const changed = demoRoom !== null && demoRoom !== roomId;
  demoRoom = roomId;
  if (changed) resetDemo();
  return changed;
}
export function subscribeDemo(fn) { listeners.add(fn); return () => listeners.delete(fn); }
