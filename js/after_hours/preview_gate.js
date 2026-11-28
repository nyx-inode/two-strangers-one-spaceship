// AIRLOCK preview gate (task 12.3). Pure. The preview exists only on a local development host AND with ?preview=airlock,
// so a query parameter alone can never enable it on a deployed site.
export const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]', '::1'];

export function isPreviewAllowed({ hostname = '', search = '' } = {}) {
  return typeof hostname === 'string' && LOCAL_HOSTS.includes(hostname.toLowerCase())
    && typeof search === 'string' && /(^|[?&])preview=airlock(&|$)/.test(search);
}
