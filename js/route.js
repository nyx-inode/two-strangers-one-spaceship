// Hash routes shared by the entry module and route-lifecycle tests.
export function parseRoute(hash) {
  const path = (hash || '').replace(/^#/, '') || '/';
  const parts = path.split('/').filter(Boolean);
  if (parts.length === 0) return { name: 'home' };
  try {
    if (parts[0] === 'room' && parts[1] && parts[2] === 'explore') return { name: 'revisit', param: decodeURIComponent(parts[1]) };
    if (parts[0] === 'room' && parts[1] && parts[2] === 'after-hours') return { name: 'after_hours', param: decodeURIComponent(parts[1]) };
    if (parts[0] === 'room' && parts[1]) return { name: 'room', param: decodeURIComponent(parts[1]) };
    if (parts[0] === 'join' && parts[1]) return { name: 'join', param: decodeURIComponent(parts[1]) };
  } catch {
    return { name: 'notfound' };
  }
  return { name: 'notfound' };
}

/** Room snapshots may render only while the explicit room route is still active. */
export function isRoomRoute(hash) {
  return parseRoute(hash).name === 'room';
}

/** Revisit Explored Worlds (13.3 step 2) renders only while its own route is active. */
export function isRevisitRoute(hash) {
  return parseRoute(hash).name === 'revisit';
}
