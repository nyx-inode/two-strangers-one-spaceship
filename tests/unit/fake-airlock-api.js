// In-memory stand-in for sql/05_after_hours.sql, mirroring its RPC semantics and RLS read paths. Not a test file (no .test suffix).
// apiFor(userId) returns the same shape the AIRLOCK controller expects (read, RPC wrappers). Errors are thrown as mapped
// api.js errors ({ code, message, retryable }).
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
  const refreshSession = (s) => {
    s.effective_level = s.captain_level && s.copilot_level ? Math.min(s.captain_level, s.copilot_level) : null;
    return s;
  };
  const sessionOf = (id) => db.sessions.find((s) => s.id === id) || fail('not_member');
  const live = (s) => { if (s.status === 'ended') fail('session_ended'); };
  const clone = (value) => structuredClone(value);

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
          s = refreshSession({
            id: `session-${++db.seq}`, room_id: roomId, status: 'consent', seed, captain_level: null, copilot_level: null,
            captain_consent: false, copilot_consent: false, pressure: 0, round_number: 0, created_at: new Date().toISOString(),
          });
          db.sessions.push(s);
        }
        return clone(s);
      },
      async setConsent(sessionId, adult, level) {
        log('consent'); member(user);
        const s = sessionOf(sessionId);
        if (adult !== true) fail('no_consent');
        if (!Number.isInteger(level) || level < 1 || level > 4) fail('bad_level');
        live(s);
        const role = roleOf(user);
        s[`${role}_consent`] = true;
        s[`${role}_level`] = level;
        if (s.status === 'consent' && s.captain_consent && s.copilot_consent) s.status = 'active';
        return clone(refreshSession(s));
      },
      async setLevel(sessionId, level) {
        log('level'); member(user);
        const s = sessionOf(sessionId);
        if (!Number.isInteger(level) || level < 1 || level > 4) fail('bad_level');
        live(s);
        const role = roleOf(user);
        if (!s[`${role}_consent`]) fail('no_consent');
        s[`${role}_level`] = level;
        return clone(refreshSession(s));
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
          level: s.effective_level, override_author_role: kind === 'override' ? roleOf(user) : null, override_text: override,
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
