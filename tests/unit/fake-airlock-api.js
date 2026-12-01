// In-memory stand-in for sql/05_after_hours.sql as amended by sql/08_after_hours_category_agreement.sql. It mirrors the RPC
// semantics and the RLS read paths. Not a test file (no .test suffix). apiFor(userId) returns the same shape the AIRLOCK
// controller expects (read and RPC wrappers). Errors are thrown as mapped api.js errors ({ code, message, retryable }).
//
// Category model (sql/08, the server is authoritative). Spicy needs a separate p_confirm_spicy, not the general 18+ confirmation:
//   - Each player keeps an independent pick. There is no lower-pick rule and no effective level.
//   - General consent and Spicy consent are separate. Spicy (level 4) needs an explicit confirmation from that player.
//   - A mismatch is stored. It keeps the session in its current status and blocks only new rounds (category_mismatch).
//   - Leaving Spicy (4 -> 1..3) clears that player's Spicy flag, voids unrevealed level-4 rounds and keeps general consent.
// Privacy: the partner's answer is returned only after the round is revealed, is not skipped and is not a black box.

import { ERROR_MESSAGES } from '../../js/api.js';

const FP = /^[a-z0-9:_-]{8,128}$/;

export function createFakeTimers() {
  let clock = 0;
  let nextId = 1;
  const items = new Map();
  const api = {
    setTimeout: (fn, ms) => { const id = nextId++; items.set(id, { fn, at: clock + ms, every: null }); return id; },
    clearTimeout: (id) => { items.delete(id); },
    setInterval: (fn, ms) => { const id = nextId++; items.set(id, { fn, at: clock + ms, every: ms }); return id; },
    clearInterval: (id) => { items.delete(id); },
  };
  return {
    ...api,
    now: () => clock,
    pending: () => items.size,
    advance(ms) {
      const target = clock + ms;
      for (;;) {
        const due = [...items.entries()].filter(([, item]) => item.at <= target).sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        const [id, item] = due;
        clock = item.at;
        if (item.every) item.at += item.every; else items.delete(id);
        item.fn();
      }
      clock = target;
    },
  };
}

export function createFakeAirlock({ seed = 4503599627370496 + 12345, roomStatus = 'completed' } = {}) {
  const roomId = 'room-1';
  const users = { captain: 'user-captain', copilot: 'user-copilot' };
  const db = {
    room: { id: roomId, status: roomStatus },
    players: [
      { room_id: roomId, user_id: users.captain, role: 'captain' },
      { room_id: roomId, user_id: users.copilot, role: 'copilot' },
    ],
    sessions: [], rounds: [], answers: [], fingerprints: [], seq: 0,
  };
  const calls = [];
  const fail = (code) => { throw { code, message: ERROR_MESSAGES[code], retryable: false }; }; // eslint-disable-line no-throw-literal
  const roleOf = (user) => db.players.find((p) => p.user_id === user)?.role;
  const member = (user) => { if (!roleOf(user)) fail('not_member'); };
  const sessionOf = (id) => db.sessions.find((s) => s.id === id) || fail('not_member');
  const live = (s) => { if (s.status === 'ended') fail('session_ended'); };
  const clone = (value) => structuredClone(value);
  const bothSpicy = (s) => s.captain_spicy_consent === true && s.copilot_spicy_consent === true;
  const matched = (s) => Number.isInteger(s.captain_level) && s.captain_level === s.copilot_level;

  // Activation (sql/08): both general consents, matching picks, and both Spicy flags when the shared pick is 4.
  // Activation only moves 'consent' to 'active'. It never moves 'active' back.
  const activateIfAgreed = (s) => {
    if (s.status === 'consent' && s.captain_consent && s.copilot_consent && matched(s)
      && (s.captain_level !== 4 || bothSpicy(s))) {
      s.status = 'active';
    }
  };

  // Withdrawal (sql/08 airlock_void_interrupted_spicy): every unrevealed level-4 round loses its answers and is closed.
  // The round keeps its row and its override text (decision: history retained).
  const voidSpicyRounds = (s) => {
    for (const round of db.rounds) {
      if (round.session_id !== s.id || round.level !== 4 || round.revealed || round.skipped) continue;
      db.answers = db.answers.filter((a) => a.round_id !== round.id);
      Object.assign(round, { skipped: true, revealed: true, captain_sealed: false, copilot_sealed: false });
    }
  };
  // Mirrors the sql/08 session guard trigger: a Spicy flag is true only while its pick is 4, and a flag that turns false
  // voids the session unrevealed level-4 rounds, whichever writer changed it.
  // `was` is the row before the write (the trigger's OLD row), taken by spicySnapshot before any field changes.
  const spicySnapshot = (s) => ({ captain: s.captain_spicy_consent === true, copilot: s.copilot_spicy_consent === true });
  const syncSpicy = (s, before) => {
    // NEW row: a flag survives only while its pick is 4 (G3).
    s.captain_spicy_consent = s.captain_spicy_consent === true && s.captain_level === 4;
    s.copilot_spicy_consent = s.copilot_spicy_consent === true && s.copilot_level === 4;
    // OLD row compared with NEW: a confirmation that turned false is a withdrawal. Fresh mutual reconfirmation: both are
    // cleared and the unrevealed Spicy rounds close.
    if ((before.captain && !s.captain_spicy_consent) || (before.copilot && !s.copilot_spicy_consent)) {
      s.captain_spicy_consent = false;
      s.copilot_spicy_consent = false;
      voidSpicyRounds(s);
    }
  };

  function apiFor(user) {
    const log = (name) => calls.push({ user, name });
    return {
      async read() {
        member(user);
        const sessions = db.sessions.slice().reverse().slice(0, 5);
        const session = sessions.find((s) => s.status !== 'ended') || sessions[0] || null;
        let rounds = [];
        let answers = [];
        if (session) {
          rounds = db.rounds.filter((r) => r.session_id === session.id).sort((a, b) => a.round_number - b.round_number).slice(-2);
          if (session.status !== 'ended') {
            answers = db.answers.filter((a) => {
              const round = rounds.find((r) => r.id === a.round_id);
              if (!round) return false;
              return a.user_id === user || (round.revealed && !round.skipped && round.kind !== 'black_box');
            });
          }
        }
        return clone({
          room: db.room, players: db.players, sessions, session, rounds, answers,
          fingerprints: db.fingerprints.map((f) => f.fingerprint), readAt: 0,
        });
      },
      async startAfterHours() {
        log('start'); member(user);
        if (db.room.status !== 'completed') fail('room_not_completed');
        let s = db.sessions.find((x) => x.status !== 'ended');
        if (!s) {
          s = {
            id: `session-${++db.seq}`, room_id: roomId, status: 'consent', seed,
            captain_level: null, copilot_level: null,
            captain_consent: false, copilot_consent: false,
            captain_spicy_consent: false, copilot_spicy_consent: false,
            pressure: 0, round_number: 0, created_at: new Date().toISOString(),
          };
          db.sessions.push(s);
        }
        return clone(s);
      },
      // set_after_hours_consent(p_confirm_adult, p_level, p_confirm_spicy). General adult consent never stands in for Spicy.
      async setConsent(sessionId, adult, level, confirmSpicy = null) {
        log('consent'); member(user);
        const s = sessionOf(sessionId);
        if (adult !== true) fail('no_consent');
        if (!Number.isInteger(level) || level < 1 || level > 4) fail('bad_level');
        live(s);
        const role = roleOf(user);
        if (s[`${role}_consent`] && s[`${role}_level`] !== level) fail('bad_input');
        if (level === 4 && confirmSpicy !== true) fail('no_consent');
        const was = spicySnapshot(s);
        s[`${role}_consent`] = true;
        s[`${role}_level`] = level;
        s[`${role}_spicy_consent`] = level === 4 && confirmSpicy === true;
        syncSpicy(s, was);
        activateIfAgreed(s);
        return clone(s);
      },
      // set_after_hours_level(p_level, p_confirm_spicy). Changes only this player's own pick. Leaving 4 is a withdrawal.
      async setLevel(sessionId, level, confirmSpicy = null) {
        log('level'); member(user);
        const s = sessionOf(sessionId);
        if (!Number.isInteger(level) || level < 1 || level > 4) fail('bad_level');
        live(s);
        const role = roleOf(user);
        if (!s[`${role}_consent`]) fail('no_consent');
        if (level === 4 && confirmSpicy !== true) fail('no_consent');
        const withdraw = s[`${role}_level`] === 4 && level !== 4;
        const was = spicySnapshot(s);
        s[`${role}_level`] = level;
        s[`${role}_spicy_consent`] = level === 4 && confirmSpicy === true;
        syncSpicy(s, was);
        activateIfAgreed(s);
        return clone(s);
      },
      async openRound(sessionId, expected, fingerprint, kind, overrideText = null) {
        log('open'); member(user);
        const s = sessionOf(sessionId);
        live(s);
        if (s.status !== 'active') fail('no_consent');
        if (!Number.isInteger(expected) || expected < 1 || expected > 200) fail('wrong_round');
        if (s.round_number === expected) {
          return clone({ round: db.rounds.find((r) => r.session_id === s.id && r.round_number === expected), already_open: true });
        }
        if (!matched(s)) fail('category_mismatch');
        if (s.captain_level === 4 && !bothSpicy(s)) fail('no_consent');
        if (s.round_number + 1 !== expected) fail('wrong_round');
        const prev = db.rounds.find((r) => r.session_id === s.id && r.round_number === s.round_number);
        if (prev && !prev.revealed) fail('wrong_round');
        if (typeof fingerprint !== 'string' || !FP.test(fingerprint)) fail('bad_input');
        if (!['standard', 'override', 'black_box', 'hold_breath'].includes(kind)) fail('bad_input');
        let override = null;
        if (kind === 'override') {
          override = String(overrideText ?? '').trim();
          if (override.length < 1 || override.length > 280) fail('bad_input');
        } else if (overrideText !== null) fail('bad_input');
        if (db.fingerprints.some((f) => f.fingerprint === fingerprint)) fail('duplicate_prompt');
        db.fingerprints.push({ fingerprint });
        const round = {
          id: `round-${++db.seq}`, session_id: s.id, room_id: roomId, round_number: expected, fingerprint, kind,
          level: s.captain_level, override_author_role: kind === 'override' ? roleOf(user) : null, override_text: override,
          captain_sealed: false, copilot_sealed: false, revealed: false, skipped: false,
        };
        db.rounds.push(round);
        s.round_number = expected;
        return clone({ round, already_open: false });
      },
      async sealAnswer(roundId, { answerChoice = null, answerText = null, predictionChoice = null, predictionText = null } = {}) {
        log('seal'); member(user);
        const round = db.rounds.find((r) => r.id === roundId) || fail('wrong_round');
        const s = sessionOf(round.session_id);
        live(s);
        const role = roleOf(user);
        let mine = db.answers.find((a) => a.round_id === roundId && a.user_id === user);
        const locked = Boolean(mine);
        if (!locked) {
          if (round.revealed) fail('wrong_round');
          if (round.level === 4 && !bothSpicy(s)) fail('no_consent');
          const ans = answerText === null ? null : String(answerText).trim();
          const pred = predictionText === null ? null : String(predictionText).trim();
          if (answerChoice !== null && !(answerChoice >= 0 && answerChoice <= 3)) fail('bad_input');
          if (predictionChoice !== null && !(predictionChoice >= 0 && predictionChoice <= 3)) fail('bad_input');
          if (ans !== null && (ans.length < 1 || ans.length > 500)) fail('bad_input');
          if (pred !== null && (pred.length < 1 || pred.length > 280)) fail('bad_input');
          if (answerChoice === null && ans === null) fail('bad_input');
          if (round.kind === 'black_box' && (ans === null || answerChoice !== null || predictionChoice !== null || pred !== null)) fail('bad_input');
          mine = {
            round_id: roundId, user_id: user, answer_choice: answerChoice, answer_text: ans,
            prediction_choice: predictionChoice, prediction_text: pred,
          };
          db.answers.push(mine);
          round[`${role}_sealed`] = true;
          if (round.captain_sealed && round.copilot_sealed) {
            round.revealed = true;
            if (round.kind !== 'black_box') {
              const cap = db.answers.find((a) => a.round_id === roundId && roleOf(a.user_id) === 'captain');
              const cop = db.answers.find((a) => a.round_id === roundId && roleOf(a.user_id) === 'copilot');
              if (cap.prediction_choice !== null && cop.prediction_choice !== null
                && cap.prediction_choice === cop.answer_choice && cop.prediction_choice === cap.answer_choice) {
                s.pressure = Math.min(10, s.pressure + 1);
              }
            }
          }
        }
        let texts = null;
        let partner = null;
        if (round.revealed && !round.skipped) {
          if (round.kind === 'black_box') texts = db.answers.filter((a) => a.round_id === roundId).map((a) => a.answer_text).sort();
          else partner = db.answers.find((a) => a.round_id === roundId && a.user_id !== user) || null;
        }
        const cut = (row) => row && {
          answer_choice: row.answer_choice, answer_text: row.answer_text,
          prediction_choice: row.prediction_choice, prediction_text: row.prediction_text,
        };
        return clone({
          round_id: roundId, already_locked: locked, revealed: round.revealed, pressure: s.pressure,
          my_answer: cut(mine), partner_answer: cut(partner), texts,
        });
      },
      async skipRound(roundId) {
        log('skip'); member(user);
        const round = db.rounds.find((r) => r.id === roundId) || fail('wrong_round');
        live(sessionOf(round.session_id));
        if (round.skipped) return { round_id: roundId, skipped: true, revealed: true };
        if (round.revealed) fail('wrong_round');
        db.answers = db.answers.filter((a) => a.round_id !== roundId);
        Object.assign(round, { skipped: true, revealed: true, captain_sealed: false, copilot_sealed: false });
        return { round_id: roundId, skipped: true, revealed: true };
      },
      async endAfterHours(sessionId) {
        log('end'); member(user);
        const s = sessionOf(sessionId);
        const ids = db.rounds.filter((r) => r.session_id === s.id).map((r) => r.id);
        db.answers = db.answers.filter((a) => !ids.includes(a.round_id));
        db.rounds = db.rounds.filter((r) => r.session_id !== s.id);
        s.status = 'ended';
        return clone(s);
      },
      async revealBlackBox(roundId) {
        log('reveal'); member(user);
        const round = db.rounds.find((r) => r.id === roundId) || fail('wrong_round');
        live(sessionOf(round.session_id));
        if (!round.revealed || round.skipped) fail('wrong_round');
        return { round_id: roundId, kind: round.kind, texts: db.answers.filter((a) => a.round_id === roundId).map((a) => a.answer_text).sort() };
      },
    };
  }

  return { db, users, roomId, calls, apiFor };
}
