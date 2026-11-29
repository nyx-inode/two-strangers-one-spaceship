// Hash routes shared by the entry module and route-lifecycle tests. Room screens have
// explicit names so a late room poll cannot overwrite a different room-scoped view.
const decode = (value) => decodeURIComponent(value);
const roomRoute = (name, roomId, extra = {}) => {
  const route = { name, param: roomId, ...extra };
  Object.defineProperty(route, 'roomId', { value: roomId, enumerable: false });
  return route;
};

export function parseRoute(hash) {
  const path = (hash || '').replace(/^#/, '') || '/';
  const parts = path.split('/').filter(Boolean);
  if (parts.length === 0) return { name: 'home' };
  try {
    if (parts[0] === 'room' && parts[1]) {
      const roomId = decode(parts[1]);
      if (parts.length === 2) return roomRoute('room', roomId);
      if (parts.length === 3 && parts[2] === 'cockpit') return roomRoute('room', roomId);
      if (parts.length === 3 && parts[2] === 'journal') return roomRoute('journal', roomId);
      if (parts.length === 3 && parts[2] === 'elysium') return roomRoute('revisit', roomId);
      // Legacy alias retained for existing links. New links use /elysium.
      if (parts.length === 3 && parts[2] === 'explore') return roomRoute('revisit', roomId);
      if (parts.length === 3 && parts[2] === 'treasure') return roomRoute('chest', roomId);
      if (parts.length === 3 && parts[2] === 'after-hours') return roomRoute('after_hours', roomId);
      if (parts.length === 4 && parts[2] === 'explore') {
        const mission = Number(decode(parts[3]));
        if (Number.isInteger(mission) && mission >= 1 && mission <= 5) return roomRoute('explore', roomId, { mission });
      }
      if (parts.length === 4 && parts[2] === 'treasure') {
        const treasureId = decode(parts[3]);
        if (treasureId) return roomRoute('treasure', roomId, { treasureId });
      }
    }
    if (parts[0] === 'gallery' && parts.length === 2 && parts[1]) return { name: 'gallery', param: decode(parts[1]) };
    if (parts[0] === 'join' && parts.length === 2 && parts[1]) return { name: 'join', param: decode(parts[1]) };
  } catch {
    return { name: 'notfound' };
  }
  return { name: 'notfound' };
}

export function isGalleryRoute(hash) {
  return parseRoute(hash).name === 'gallery';
}

/** The cockpit route. Other room-scoped screens must use their own guard. */
export function isRoomRoute(hash) {
  return parseRoute(hash).name === 'room';
}
export function isJournalRoute(hash) {
  return parseRoute(hash).name === 'journal';
}
export function isRevisitRoute(hash) {
  return parseRoute(hash).name === 'revisit';
}
export function isExploreRoute(hash) {
  return parseRoute(hash).name === 'explore';
}
export function isTreasureRoute(hash) {
  return parseRoute(hash).name === 'treasure';
}
export function isChestRoute(hash) {
  return parseRoute(hash).name === 'chest';
}
export function isRoomScopedRoute(hash) {
  return ['room', 'journal', 'chest', 'revisit', 'explore', 'treasure', 'after_hours'].includes(parseRoute(hash).name);
}
