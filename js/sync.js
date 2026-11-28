// Realtime nudges plus an always-on five-second polling fallback. Reads remain authoritative.
import { readRoomState, subscribeRoom, touchPresence } from './api.js';
import { createRoomState, mergeRoomState, partnerStatus } from './state.js';

export function createRoomSync({
  roomId,
  userId,
  onState,
  onStatus,
  read = readRoomState,
  subscribe = subscribeRoom,
  presence = touchPresence,
  intervalMs = 5000,
  heartbeatMs = 15000,
} = {}) {
  let state = createRoomState(roomId, userId);
  let stopped = false;
  let started = false;
  let pollTimer;
  let heartbeatTimer;
  let unsubscribe;
  let refreshInFlight;
  let failures = 0;
  let hasRead = false;
  let realtimeReady = false;

  const pollInterval = Math.min(5000, Math.max(1, Number(intervalMs) || 5000));
  const heartbeatInterval = Math.min(15000, Math.max(1, Number(heartbeatMs) || 15000));

  const emit = () => onState?.(state);

  const setStatus = (status) => {
    if (stopped) return;
    state = { ...state, connection: status };
    onStatus?.(status, state);
    emit();
  };

  const refresh = async () => {
    if (stopped) return state;
    if (refreshInFlight) return refreshInFlight;

    refreshInFlight = (async () => {
      try {
        const snapshot = await read(roomId);
        if (stopped) return state;
        failures = 0;
        hasRead = true;
        state = mergeRoomState(state, snapshot);
        setStatus(realtimeReady ? 'connected' : 'reconnecting');
        return state;
      } catch (error) {
        if (stopped) return state;
        failures += 1;
        const status = typeof navigator !== 'undefined' && navigator.onLine === false
          ? 'offline' : failures >= 3 ? 'offline' : 'reconnecting';
        state = { ...state, connection: status, error };
        onStatus?.(status, state);
        emit();
        return state;
      } finally {
        refreshInFlight = null;
      }
    })();

    return refreshInFlight;
  };

  const sendPresence = () => {
    if (stopped) return;
    Promise.resolve(presence(roomId)).catch(() => {});
  };

  const handleRealtimeStatus = (status) => {
    if (stopped) return;
    if (status === 'SUBSCRIBED') {
      realtimeReady = true;
      if (hasRead && failures === 0) setStatus('connected');
      return;
    }
    if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
      realtimeReady = false;
      setStatus('reconnecting');
    }
  };

  const start = async () => {
    if (started) return state;
    started = true;
    stopped = false;
    setStatus('reconnecting');

    // Polling is deliberately independent of Realtime and starts before the first read.
    pollTimer = setInterval(refresh, pollInterval);
    heartbeatTimer = setInterval(sendPresence, heartbeatInterval);
    sendPresence();

    const subscription = Promise.resolve()
      .then(() => subscribe(roomId, refresh, handleRealtimeStatus))
      .then((cleanup) => {
        if (stopped) cleanup?.();
        else unsubscribe = cleanup;
      })
      .catch(() => {
        realtimeReady = false;
        setStatus('reconnecting');
      });

    await refresh();
    await subscription;
    return state;
  };

  const stop = () => {
    if (stopped) return;
    stopped = true;
    clearInterval(pollTimer);
    clearInterval(heartbeatTimer);
    unsubscribe?.();
    unsubscribe = undefined;
  };

  return {
    start,
    stop,
    refresh,
    getState: () => state,
    getPartnerStatus: (now) => partnerStatus(state, now),
  };
}
