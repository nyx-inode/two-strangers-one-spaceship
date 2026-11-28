// In-memory room state. Only RLS-filtered rows from api.js enter this object.

export function createRoomState(roomId, userId = null) {
  return {
    roomId,
    userId,
    room: null,
    players: [],
    missions: [],
    decisions: [],
    logEntries: [],
    collectibles: [],
    connection: 'reconnecting',
    lastReadAt: 0,
    error: null,
  };
}

export function mergeRoomState(previous, snapshot) {
  const {
    room,
    players,
    missions,
    decisions,
    logEntries,
    collectibles,
    readAt,
  } = snapshot;
  return {
    ...previous,
    room,
    players,
    missions,
    decisions,
    logEntries,
    collectibles,
    connection: 'connected',
    error: null,
    lastReadAt: readAt || Date.now(),
  };
}

export function playerRole(state) {
  return state.players.find((player) => player.user_id === state.userId)?.role || null;
}

export function currentMission(state) {
  return state.missions.find((mission) => mission.mission_number === state.room?.current_mission) || null;
}

export function ownDecision(state, missionId = currentMission(state)?.id) {
  return state.decisions.find((decision) => decision.mission_id === missionId && decision.user_id === state.userId) || null;
}

export function pendingRole(state) {
  const mission = currentMission(state);
  if (!mission) return null;
  if (mission.captain_submitted && !mission.copilot_submitted) return 'copilot';
  if (mission.copilot_submitted && !mission.captain_submitted) return 'captain';
  return null;
}

export function partnerStatus(state, now = Date.now()) {
  const partner = state.players.find((player) => player.user_id !== state.userId);
  if (!partner) return { role: 'partner', status: 'offline' };
  const rawLastSeen = partner.last_seen ? new Date(partner.last_seen).getTime() : NaN;
  const age = now - rawLastSeen;
  return {
    role: partner.role,
    status: Number.isFinite(age) && age < 30_000 ? 'connected' : 'offline',
    lastSeen: partner.last_seen,
  };
}
