// Ending balance preview gate. It is reachable only from a local development host
// with ?preview=endings; a query parameter alone never enables production routing.
export const ENDING_PREVIEW_HASH = '#/preview/endings';
export const LOCAL_HOSTS = Object.freeze(['localhost', '127.0.0.1', '[::1]', '::1']);

export function isEndingPreviewAllowed({ hostname = '', search = '' } = {}) {
  return typeof hostname === 'string'
    && LOCAL_HOSTS.includes(hostname.toLowerCase())
    && typeof search === 'string'
    && /(^|[?&])preview=endings(&|$)/.test(search);
}
