// AIRLOCK launch guard (SD-12, M-3). Pure: no DOM, no network. main.js uses it so that a route change while the session
// is still being created never leaves a controller polling the room the player has already left.

/**
 * Creates the controller only while the route that asked for it is still current.
 * - `ensureSession` is awaited first. A route change during that await returns null and creates nothing.
 * - If the route changed again before the controller was created, nothing is created.
 * - If `createController` produced a controller and the route changed during creation, that controller is disposed.
 * Returns the controller, or null when the route is no longer current.
 */
export async function openCurrentAirlock({ isCurrent, ensureSession, createController }) {
  const session = await ensureSession();
  if (!isCurrent()) return null;
  const controller = createController(session);
  if (!isCurrent()) {
    controller?.dispose?.();
    return null;
  }
  return controller;
}
