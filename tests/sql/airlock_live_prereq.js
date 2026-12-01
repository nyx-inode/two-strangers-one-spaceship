// Prerequisite probe for the live AIRLOCK suites. Not a test file (no .test suffix).
//
// It runs before any sign-in or fixture creation, with an anonymous client that has no session. It makes no write:
//   - a function the anonymous role may not execute answers 42501 "permission denied": the function exists;
//   - a missing function answers PGRST202 (or "does not exist"): the function is not installed;
//   - the four-argument set_after_hours_level is probed by name (p_confirm_spicy), so a three-argument or two-argument
//     draft reads as missing. That is the sql/08 signature this suite needs.
// Minimum side effect: none. The probe sends two RPC calls with a zero UUID, and no row is read or written.

export const ZERO_UUID = '00000000-0000-0000-0000-000000000000';

export const isMissingFunction = (error) => Boolean(error) &&
  (error.code === 'PGRST202' || /Could not find the function|does not exist|Could not choose/i.test(error.message || ''));

/** Returns { ok: true } or { ok: false, reason } without creating anything. */
export async function probePrerequisites(anonClient) {
  const sql05 = await anonClient.rpc('start_after_hours', { p_room_id: ZERO_UUID });
  if (isMissingFunction(sql05.error)) {
    return { ok: false, reason: 'sql/05_after_hours.sql is not applied on the target (start_after_hours is missing)' };
  }
  const sql08 = await anonClient.rpc('set_after_hours_level', { p_session: ZERO_UUID, p_level: 1, p_confirm_spicy: null });
  if (isMissingFunction(sql08.error)) {
    return { ok: false, reason: 'sql/08_after_hours_category_agreement.sql is not applied on the target (four-argument set_after_hours_level is missing)' };
  }
  return { ok: true };
}
