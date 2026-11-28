// Treasure voucher preview gate (SD-14 Phase 2). Mirrors js/after_hours/preview_gate.js: a local development host AND ?preview=treasure,
// so a query parameter alone can never enable it on a deployed site.
export const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]', '::1'];
export const TREASURE_HASH = '#/preview/treasure';
export function isTreasurePreviewAllowed({ hostname = '', search = '' } = {}) {
  return typeof hostname === 'string' && LOCAL_HOSTS.includes(hostname.toLowerCase())
    && typeof search === 'string' && /(^|[?&])preview=treasure(&|$)/.test(search);
}
