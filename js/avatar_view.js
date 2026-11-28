// Pure seat view data for the Captain and Co-Pilot avatars. No DOM. Everything here is public to both players:
// presence (players.last_seen via state.js), the missions.*_submitted flags, and the revealed flag.
// It never reads state.decisions or any choice field, so nothing about a choice can leak before the reveal.
import { currentMission, partnerStatus } from './state.js';

export const ROLES = Object.freeze(['captain', 'copilot']);
export const MOODS = Object.freeze(['idle', 'thinking', 'locked', 'reveal', 'offline']);
export const ROLE_NAME = Object.freeze({ captain: 'Captain', copilot: 'Co-Pilot' });

function presenceFor(state, role, isYou, now) {
  if (isYou) return state.connection === 'connected' ? 'connected' : 'unknown';
  if (!state.room) return 'unknown';
  const partner = partnerStatus(state, now);
  // partnerStatus reports whichever other player exists; only trust it for the seat that player holds.
  if (partner.role !== role && partner.role !== 'partner') return 'unknown';
  return partner.status === 'connected' ? 'connected' : 'offline';
}

export function moodFor({ presence, submitted, revealed, inPlay }) {
  if (presence === 'offline') return 'offline';
  if (revealed) return 'reveal';
  if (submitted) return 'locked';
  if (inPlay) return 'thinking';
  return 'idle';
}

function badgeFor({ mood, isYou }) {
  if (mood === 'offline') return 'Offline';
  if (mood === 'reveal') return 'Revealed';
  if (mood === 'locked') return 'Locked in';
  if (mood === 'thinking') return 'Thinking';
  return isYou ? 'You' : '';
}

function statusText({ role, isYou, presence, submitted, revealed, inPlay }) {
  const parts = [ROLE_NAME[role]];
  if (isYou) parts.push('you');
  parts.push(presence);
  if (revealed) parts.push('decision revealed');
  else if (submitted) parts.push('decision locked');
  else if (inPlay) parts.push('still deciding');
  return parts.join(', ');
}

/** Returns [captainSeat, copilotSeat]. Same role gives the same data for both viewers except isYou-derived text. */
export function seatViews(state, view = {}, now = Date.now()) {
  const mission = state?.room ? currentMission(state) : null;
  const revealed = Boolean(mission?.revealed);
  const inPlay = Boolean(mission) && !revealed;
  return ROLES.map((role) => {
    const isYou = Boolean(view?.role) && view.role === role;
    const presence = state ? presenceFor(state, role, isYou, now) : 'unknown';
    const flag = Boolean(mission && (role === 'captain' ? mission.captain_submitted : mission.copilot_submitted));
    const submitted = flag || (isYou && Boolean(view.submitted));
    const mood = moodFor({ presence, submitted, revealed, inPlay });
    return {
      id: `seat-${role}`,
      role,
      name: ROLE_NAME[role],
      isYou,
      presence,
      submitted,
      revealed,
      mood,
      badge: badgeFor({ mood, isYou }),
      status: statusText({ role, isYou, presence, submitted, revealed, inPlay }),
    };
  });
}
