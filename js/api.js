// Supabase client, RLS-filtered reads and SECURITY DEFINER RPC wrappers.
// The browser never receives a service credential and never writes tables directly.
import { ensureSession, recoverSession } from './session.js';

export const ERROR_MESSAGES = {
  not_member: "That room isn't yours to enter. Check your invitation link.",
  not_captain: 'Only the Captain can do that. Rank has its privileges.',
  room_full: 'This ship already has two crew members. No stowaways.',
  room_not_waiting: 'This ship has already left the dock.',
  room_not_active: 'This mission is not underway yet.',
  invalid_invite: 'That invitation is invalid or has expired. You can start a new room.',
  too_many_waiting_rooms: 'You already have three ships waiting. Fill one before building another.',
  wrong_mission: 'The ship has moved on to another mission. Refreshing the view.',
  not_revealed: 'The reveal has not happened yet. Patience, Captain.',
  bad_choice: 'That is not one of the four options.',
  bad_length: 'That text is the wrong length.',
  too_many_jokes: 'The ship log has heard enough jokes from you for now.',
  outcome_missing: 'The ship could not work out what happened. Please try again.',
  already_locked: 'Decision already locked.',
  // After Hours (SD-12)
  room_not_completed: 'The Quarters stay locked until the voyage is finished. Complete the mission first.',
  no_consent: 'Both of you need to say yes, and Spicy 18+ needs its own separate confirmation.',
  category_mismatch: 'You two picked different categories. Choose the same one to keep going.',
  bad_level: 'That is not a heat setting this ship has.',
  bad_input: 'The ship could not read that. Check the text and try again.',
  wrong_round: 'The ship has moved on to another round. Refreshing the view.',
  duplicate_prompt: 'The ship has asked that one before. Finding a fresh one.',
  session_ended: 'This airlock session has ended. Step back onto the ship.',
  session_expired: 'Your session has expired. Please rejoin through the invitation link.',
  // ELYSIUM treasures and favours (SD-14, 13.3)
  not_owner: 'That favour belongs to your co-pilot. Hands off.',
  not_copilot: 'Only the other crew member can answer that request. You cannot grant your own favours.',
  bad_treasure: 'The ship has no record of that treasure.',
  not_yet_reachable: 'That treasure is further along the journey. Finish the mission first.',
  expired: 'That favour has lapsed. Some things really do have a shelf life.',
  invalid_transition: 'That favour is not in a state where this can happen. Refreshing the view.',
  invalid_snapshot: 'That public treasure link is invalid or has been revoked.',
  snapshot_not_found: 'That public treasure snapshot is no longer available.',
  not_deployed: 'The treasure vault is not connected to this ship yet. Your find is kept on this page only.',
  network: 'Could not reach the ship. Check your connection and retry.',
  unknown: 'Something went wrong on the ship. Please retry.',
};

const KNOWN = new Set(Object.keys(ERROR_MESSAGES));

export function mapError(err) {
  if (!err) return { code: 'unknown', message: ERROR_MESSAGES.unknown, retryable: true };
  const rawMessage = typeof err.message === 'string' ? err.message.trim() : '';
  let code = KNOWN.has(rawMessage) ? rawMessage : null;
  // An auth failure is never a lapsed favour: 'JWT expired' contains the word 'expired' (step 1 added that code).
  if (!code && (err.status === 401 || /jwt/i.test(rawMessage))) code = 'session_expired';
  if (!code) code = [...KNOWN].find((candidate) => candidate !== 'unknown' && rawMessage.includes(candidate)) || null;
  // The 06_elysium_treasures.sql objects are missing (PostgREST: PGRST202 function, PGRST205 table; Postgres: 42883, 42P01).
  if (!code && (['PGRST202', 'PGRST205', '42883', '42P01'].includes(err.code) || /could not find the (function|table)/i.test(rawMessage))) code = 'not_deployed';
  if (!code && (err.code === '23505' || err.code === 'unique_violation')) code = 'already_locked';
  if (!code && KNOWN.has(err.code)) code = err.code;
  if (!code && (err.code === 'session_expired' || err.status === 401)) code = 'session_expired';
  if (!code && (err instanceof TypeError || /failed to fetch|network/i.test(rawMessage))) code = 'network';
  if (!code) code = 'unknown';
  return {
    code,
    message: ERROR_MESSAGES[code],
    retryable: code === 'network' || code === 'unknown' || code === 'outcome_missing',
  };
}

let clientPromise = null;

export function getClient() {
  if (!clientPromise) {
    clientPromise = (async () => {
      let config;
      try {
        config = await import('../config.js');
      } catch {
        const error = new Error('Missing config.js. Copy config.example.js to config.js and fill it in.');
        error.code = 'unknown';
        throw error;
      }
      const { createClient } = await import('@supabase/supabase-js');
      return createClient(config.SUPABASE_URL, config.SUPABASE_ANON_KEY);
    })();
    clientPromise.catch(() => { clientPromise = null; });
  }
  return clientPromise;
}

export async function startSession() {
  const client = await getClient();
  return ensureSession(client);
}

async function rpc(name, args) {
  const client = await getClient();
  let { data, error } = await client.rpc(name, args);
  if (error && (error.status === 401 || /jwt/i.test(error.message || ''))) {
    await recoverSession(client).catch((cause) => { throw mapError(cause); });
    ({ data, error } = await client.rpc(name, args));
  }
  if (error) throw mapError(error);
  return data;
}

const firstRow = (data) => Array.isArray(data) ? data[0] : data;

export const createRoom = async () => firstRow(await rpc('create_room', {}));
export const joinRoom = (token) => rpc('join_room', { p_token: token });
export const regenerateInvite = (roomId) => rpc('regenerate_invite', { p_room_id: roomId });
export const advanceMission = (roomId, expected) =>
  rpc('advance_mission', { p_room_id: roomId, p_expected_mission: expected });
export const addInsideJoke = (roomId, text) =>
  rpc('add_inside_joke', { p_room_id: roomId, p_text: text });
export const touchPresence = (roomId) => rpc('touch_presence', { p_room_id: roomId });

async function readTable(client, table, roomId) {
  const { data, error } = await client.from(table).select('*').eq('room_id', roomId);
  if (error) throw mapError(error);
  return data || [];
}

/** Performs one RLS-filtered room read with the current authenticated client. */
async function readRoomStateOnce(client, roomId) {
  const [rooms, players, missions, logEntries, collectibles] = await Promise.all([
    client.from('rooms').select('*').eq('id', roomId),
    readTable(client, 'players', roomId),
    readTable(client, 'missions', roomId),
    readTable(client, 'ships_log_entries', roomId),
    readTable(client, 'collectibles', roomId),
  ]);
  if (rooms.error) throw mapError(rooms.error);
  const missionIds = missions.map((mission) => mission.id);
  let decisions = [];
  if (missionIds.length > 0) {
    const result = await client.from('decisions').select('*').in('mission_id', missionIds);
    if (result.error) throw mapError(result.error);
    decisions = result.data || [];
  }
  return {
    room: rooms.data?.[0] || null,
    players,
    missions,
    decisions,
    logEntries,
    collectibles,
    readAt: Date.now(),
  };
}

/** Reads only rows permitted by the current anonymous session's RLS policies. */
export async function readRoomState(roomId) {
  const client = await getClient();
  try {
    return await readRoomStateOnce(client, roomId);
  } catch (error) {
    if (error?.code !== 'session_expired') throw error;
    await recoverSession(client);
    return readRoomStateOnce(client, roomId);
  }
}

/** Re-reads RLS-filtered state after a duplicate-submit race. */
async function readLockedDecision(roomId, missionNumber) {
  const client = await getClient();
  const snapshot = await readRoomState(roomId);
  const mission = snapshot.missions.find((item) => item.mission_number === missionNumber);
  const { data, error } = await client.auth.getUser();
  if (error) throw mapError(error);
  const ownDecision = mission && snapshot.decisions.find((item) =>
    item.mission_id === mission.id && item.user_id === data.user?.id);
  const result = {
    mission_number: missionNumber,
    my_choice: ownDecision?.choice,
    already_locked: true,
    revealed: Boolean(mission?.revealed),
    outcome_category: mission?.outcome_category ?? null,
    collectible_code: mission?.collectible_code ?? null,
    ending_code: snapshot.room?.ending_code ?? null,
  };
  if (mission?.revealed) {
    result.partner_choice = snapshot.decisions.find((item) =>
      item.mission_id === mission.id && item.user_id !== data.user?.id)?.choice;
  }
  return result;
}

export async function submitDecision(roomId, missionNumber, choice) {
  try {
    const result = await rpc('submit_decision', {
      p_room_id: roomId,
      p_mission_number: missionNumber,
      p_choice: choice,
    });
    return result?.already_locked ? readLockedDecision(roomId, missionNumber) : result;
  } catch (error) {
    if (error && error.code === 'already_locked') {
      return readLockedDecision(roomId, missionNumber);
    }
    throw error;
  }
}

/** Creates a Realtime nudge channel. Realtime payloads trigger reads; they never carry decisions. */
export async function subscribeRoom(roomId, onEvent, onStatus) {
  const client = await getClient();
  const channel = client.channel(`room-state-${roomId}-${Math.random().toString(36).slice(2)}`);
  const tables = ['rooms', 'players', 'missions', 'ships_log_entries', 'collectibles'];
  for (const table of tables) {
    const column = table === 'rooms' ? 'id' : 'room_id';
    channel.on('postgres_changes', {
      event: '*', schema: 'public', table, filter: `${column}=eq.${roomId}`,
    }, onEvent);
  }
  channel.subscribe((status) => onStatus?.(status));
  return () => { client.removeChannel(channel); };
}

// ---- After Hours: AIRLOCK (SD-12, task 12.3) ----
// Writes go through SECURITY DEFINER RPCs only. Reads are RLS-filtered: an own answer is readable by its author, the partner's
// only after reveal (and never for a black_box round). Answers are never logged or stored by this module.
export const startAfterHours = (roomId) => rpc('start_after_hours', { p_room_id: roomId });
// Two separate confirmations (sql/08). confirmAdult is the general 18+ confirmation. confirmSpicy is the separate Spicy 18+
// confirmation, required (true) when the category is 4. Neither is ever defaulted to true. A general confirmation never
// stands in for the Spicy one, and the server refuses level 4 without confirmSpicy = true.
export const setConsent = (sessionId, confirmAdult, level, confirmSpicy = null) =>
  rpc('set_after_hours_consent', {
    p_session: sessionId,
    p_confirm_adult: confirmAdult ?? null,
    p_level: level,
    p_confirm_spicy: confirmSpicy ?? null,
  });
// Changes only this player's own category. Leaving Spicy 18+ (4 to 1..3) passes no confirmation: none is needed. Moving
// to 4 needs confirmSpicy = true, sent only from the explicit Spicy step.
export const setLevel = (sessionId, level, confirmSpicy = null) =>
  rpc('set_after_hours_level', { p_session: sessionId, p_level: level, p_confirm_spicy: confirmSpicy ?? null });
export const openRound = (sessionId, expectedRound, fingerprint, kind, overrideText = null) =>
  rpc('open_round', {
    p_session: sessionId,
    p_expected_round: expectedRound,
    p_fingerprint: fingerprint,
    p_kind: kind,
    p_override_text: overrideText,
  });
export const sealAnswer = (roundId, { answerChoice = null, answerText = null, predictionChoice = null, predictionText = null } = {}) =>
  rpc('seal_answer', {
    p_round: roundId,
    p_answer_choice: answerChoice,
    p_answer_text: answerText,
    p_prediction_choice: predictionChoice,
    p_prediction_text: predictionText,
  });
export const skipRound = (roundId) => rpc('skip_round', { p_round: roundId });
export const endAfterHours = (sessionId) => rpc('end_after_hours', { p_session: sessionId });
/** Black Box only: returns the revealed texts without user ids. The client keeps only the mutual result. */
export const revealBlackBox = (roundId) => rpc('after_hours_reveal', { p_round: roundId });

const FINGERPRINT_READ_LIMIT = 1000;

async function readAfterHoursOnce(client, roomId) {
  const [rooms, players, sessions, fingerprints] = await Promise.all([
    client.from('rooms').select('*').eq('id', roomId),
    client.from('players').select('*').eq('room_id', roomId),
    client.from('after_hours_sessions').select('*').eq('room_id', roomId).order('created_at', { ascending: false }).limit(5),
    // Newest first so a truncated list drops the oldest entries, then reversed to oldest first for the generator.
    client.from('after_hours_fingerprints').select('fingerprint, used_at').eq('room_id', roomId)
      .order('used_at', { ascending: false }).limit(FINGERPRINT_READ_LIMIT),
  ]);
  for (const result of [rooms, players, sessions, fingerprints]) if (result.error) throw mapError(result.error);
  const open = (sessions.data || []).find((row) => row.status !== 'ended') || (sessions.data || [])[0] || null;
  let rounds = [];
  let answers = [];
  if (open) {
    const roundsResult = await client.from('after_hours_rounds').select('*').eq('session_id', open.id)
      .order('round_number', { ascending: false }).limit(2);
    if (roundsResult.error) throw mapError(roundsResult.error);
    rounds = (roundsResult.data || []).slice().reverse();
    if (rounds.length > 0) {
      const answersResult = await client.from('after_hours_answers').select('*').in('round_id', rounds.map((row) => row.id));
      if (answersResult.error) throw mapError(answersResult.error);
      answers = answersResult.data || [];
    }
  }
  return {
    room: rooms.data?.[0] || null,
    players: players.data || [],
    sessions: sessions.data || [],
    session: open,
    rounds,
    answers,
    fingerprints: (fingerprints.data || []).slice().reverse().map((row) => row.fingerprint),
    readAt: Date.now(),
  };
}

/** One RLS-filtered read of everything the AIRLOCK screen needs. Polled only while that screen is open. */
export async function readAfterHours(roomId) {
  const client = await getClient();
  try {
    return await readAfterHoursOnce(client, roomId);
  } catch (error) {
    if (error?.code !== 'session_expired') throw error;
    await recoverSession(client);
    return readAfterHoursOnce(client, roomId);
  }
}
// ---- ELYSIUM treasures and favours (SD-14, task 13.3 step 1) ----
// Writes go through SECURITY DEFINER RPCs only. The client sends a room id, a treasure id or an entitlement id and (for respond) an
// action; it never sends reward ids, deadlines or owners. Reads are RLS-filtered: members see the room's assignments, discoveries
// and BOTH players' entitlements.
export const discoverTreasure = (roomId, treasureId) =>
  rpc('elysium_discover', { p_room_id: roomId, p_treasure_id: treasureId });
export const requestRedemption = (roomId, entitlementId) =>
  rpc('elysium_request', { p_room_id: roomId, p_entitlement_id: entitlementId });
/** action: 'accept' | 'decline' | 'defer'. Only the owner's partner may call it. */
export const respondToRedemption = (roomId, entitlementId, action) =>
  rpc('elysium_respond', { p_room_id: roomId, p_entitlement_id: entitlementId, p_action: action });
export const cancelRedemption = (roomId, entitlementId) =>
  rpc('elysium_cancel', { p_room_id: roomId, p_entitlement_id: entitlementId });
export const fulfilRedemption = (roomId, entitlementId) =>
  rpc('elysium_fulfil', { p_room_id: roomId, p_entitlement_id: entitlementId });
export const createPublicSnapshot = (roomId) => rpc('create_elysium_public_snapshot', { p_room_id: roomId });
export const revokePublicSnapshot = (snapshotId) => rpc('revoke_elysium_public_snapshot', { p_snapshot_id: snapshotId });
export const readPublicSnapshot = (token) => rpc('read_elysium_public_snapshot', { p_token: token });
async function readElysiumOnce(client, roomId) {
  const [assignments, discoveries, entitlements] = await Promise.all([
    readTable(client, 'elysium_reward_assignments', roomId),
    readTable(client, 'elysium_discoveries', roomId),
    readTable(client, 'elysium_entitlements', roomId),
  ]);
  return { assignments, discoveries, entitlements, readAt: Date.now() };
}
/** One RLS-filtered read of the room's assignments, discoveries and entitlements (both players'). */
export async function readElysium(roomId) {
  const client = await getClient();
  try {
    return await readElysiumOnce(client, roomId);
  } catch (error) {
    if (error?.code !== 'session_expired') throw error;
    await recoverSession(client);
    return readElysiumOnce(client, roomId);
  }
}
