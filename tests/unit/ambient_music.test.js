// Focused checks for the Luminous Grove ambient soundtrack: lobby start and fade-in, continuity across renders,
// looping, mute persistence, autoplay refusal, completion fade-out, stale-timer safety, audio failure, cinematic
// isolation, and the asset path. Fake audio, timers and storage. No browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createAmbientMusic, AMBIENT_SRC, AMBIENT_VOLUME, FADE_IN_MS, FADE_OUT_MS, MUTE_STORAGE_KEY,
} from '../../js/ambient_music.js';
import { createVideoAdapter } from '../../js/cinematic/travel_ui.js';

const REPO = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const flush = () => new Promise((resolve) => setImmediate(resolve));

function fakeTimers() {
  let now = 0;
  let next = 1;
  const queue = new Map();
  return {
    setTimer(fn, ms) { const id = next; next += 1; queue.set(id, { at: now + ms, fn }); return id; },
    clearTimer(id) { queue.delete(id); },
    advance(ms) {
      const end = now + ms;
      for (;;) {
        let due = null;
        for (const [id, job] of queue) if (job.at <= end && (due === null || job.at < queue.get(due).at)) due = id;
        if (due === null) break;
        const job = queue.get(due);
        queue.delete(due);
        now = job.at;
        job.fn();
      }
      now = end;
    },
  };
}

function fakeAudio() {
  const listeners = {};
  const audio = {
    src: '', paused: true, volume: 0, loop: false, preload: '', playCalls: 0, rejectNext: null,
    play() {
      audio.playCalls += 1;
      if (audio.rejectNext) { const error = audio.rejectNext; audio.rejectNext = null; return Promise.reject(error); }
      audio.paused = false;
      return Promise.resolve();
    },
    pause() { audio.paused = true; },
    addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
    fail() { (listeners.error || []).forEach((fn) => fn()); },
  };
  return audio;
}

function memoryStorage() {
  const map = new Map();
  return { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)), map };
}

function harness(storage = memoryStorage(), options = {}) {
  const timers = fakeTimers();
  const made = [];
  const music = createAmbientMusic({
    createAudio: (src) => {
      const a = fakeAudio();
      a.src = src;
      if (options.refuseFirstPlay) { const refused = new Error('NotAllowedError'); refused.name = 'NotAllowedError'; a.rejectNext = refused; }
      made.push(a);
      return a;
    },
    storage,
    setTimer: timers.setTimer,
    clearTimer: timers.clearTimer,
  });
  return { music, timers, made, storage, audio: () => made[0] };
}

test('the asset lives at the repository convention path and is the supplied MP3', () => {
  assert.equal(AMBIENT_SRC, 'assets/Audio/luminous-grove.mp3');
  const path = join(REPO, AMBIENT_SRC);
  assert.ok(existsSync(path), 'asset present in the repository');
  assert.ok(statSync(path).size > 2_000_000, 'supplied MP3 size (about 2.75 MB)');
});

test('lobby start: plays once, loops, fades in from silence to 25% over 3 s', async () => {
  const { music, timers, audio, made } = harness();
  music.setEligible(true);
  assert.equal(made.length, 1, 'one audio element for the session');
  assert.equal(audio().loop, true);
  assert.equal(audio().volume, 0, 'silent before the fade starts');
  await flush();
  assert.equal(audio().playCalls, 1);
  timers.advance(FADE_IN_MS / 2);
  assert.ok(audio().volume > 0 && audio().volume < AMBIENT_VOLUME, 'mid-fade is between 0 and the default volume');
  timers.advance(FADE_IN_MS);
  assert.ok(Math.abs(audio().volume - AMBIENT_VOLUME) < 1e-9, 'settles at the default 25%');
  assert.equal(music.view().label, 'Music on');
  assert.equal(music.view().pressed, true);
});

test('continuity: repeated renders and realtime updates do not restart the track', async () => {
  const { music, audio, timers } = harness();
  music.setEligible(true);
  await flush();
  timers.advance(FADE_IN_MS + 100);
  for (let i = 0; i < 25; i += 1) music.setEligible(true); // one call per render or realtime update
  await flush();
  assert.equal(audio().playCalls, 1, 'no second play() and no second audio element');
  assert.ok(Math.abs(audio().volume - AMBIENT_VOLUME) < 1e-9, 'no fade restarts');
});

test('leaving an adventure screen stops playback; returning resumes it with a fresh fade-in', async () => {
  const { music, audio, timers, made } = harness();
  music.setEligible(true);
  await flush();
  timers.advance(FADE_IN_MS + 100);
  music.setEligible(false); // Journal, Ship's Log, home
  assert.equal(audio().paused, true);
  assert.equal(audio().volume, 0);
  music.setEligible(true);
  await flush();
  assert.equal(audio().playCalls, 2, 'resumes on return');
  assert.equal(made.length, 1, 'still the same single audio element');
});

test('mute preference persists across controllers, and a muted session never starts playback', async () => {
  const storage = memoryStorage();
  const first = harness(storage);
  first.music.toggle(); // mutes
  assert.equal(storage.map.get(MUTE_STORAGE_KEY), '1');
  assert.equal(first.music.view().label, 'Music off');
  const second = harness(storage); // a later page load reads the stored preference
  assert.equal(second.music.isMuted(), true);
  second.music.setEligible(true);
  await flush();
  assert.equal(second.made.length, 0, 'no audio created while muted');
  second.music.toggle(); // unmutes: explicit gesture starts playback on an eligible screen
  await flush();
  assert.equal(storage.map.get(MUTE_STORAGE_KEY), '0');
  assert.equal(second.audio().playCalls, 1);
});

test('autoplay refusal: no retry loop, shown as tap-to-play, and an explicit tap starts playback', async () => {
  const { music, audio, made } = harness(memoryStorage(), { refuseFirstPlay: true });
  music.setEligible(true); // the browser refuses this autoplay request
  await flush();
  assert.equal(music.view().state, 'blocked');
  assert.equal(music.view().label, 'Tap to play music');
  for (let i = 0; i < 5; i += 1) music.setEligible(true); // renders must not retry the refused play
  await flush();
  assert.equal(audio().playCalls, 1, 'no automatic retry after a refusal');
  music.toggle(); // the listener's own tap is an explicit user gesture
  await flush();
  assert.equal(audio().playCalls, 2);
  assert.equal(music.view().state, 'on');
  assert.equal(made.length, 1);
});

test('completion: fades out over 3 s, pauses at the end, and silenced() resolves only after the pause', async () => {
  const { music, audio, timers } = harness();
  music.setEligible(true);
  await flush();
  timers.advance(FADE_IN_MS + 100);
  let silent = false;
  music.finish();
  music.silenced().then(() => { silent = true; });
  timers.advance(FADE_OUT_MS - 200);
  await flush();
  assert.equal(audio().paused, false, 'still fading out');
  assert.equal(silent, false, 'cinematic sound still waits');
  timers.advance(400);
  await flush();
  assert.equal(audio().paused, true);
  assert.equal(audio().volume, 0);
  assert.equal(silent, true, 'cinematic sound may start only now');
});

test('silenced() never waits longer than the fade plus a short grace, even if the fade stalls', async () => {
  const { music, timers } = harness();
  music.setEligible(true);
  await flush();
  timers.advance(FADE_IN_MS + 100);
  music.finish();
  let released = false;
  music.silenced().then(() => { released = true; });
  timers.advance(FADE_OUT_MS + 600);
  await flush();
  assert.equal(released, true);
});

test('stale fade timers are cancelled by a stop: no volume change after leaving the screen', async () => {
  const { music, audio, timers } = harness();
  music.setEligible(true);
  await flush();
  timers.advance(900); // mid fade-in
  music.setEligible(false);
  const frozen = audio().volume;
  timers.advance(FADE_IN_MS * 2);
  assert.equal(audio().volume, frozen);
  assert.equal(audio().volume, 0);
});

test('a failed audio element is reported as unavailable and never blocks gameplay calls', async () => {
  const { music, audio, timers } = harness();
  music.setEligible(true);
  await flush();
  audio().fail();
  assert.equal(music.view().state, 'unavailable');
  assert.equal(music.view().disabled, true);
  assert.doesNotThrow(() => { music.setEligible(true); music.toggle(); music.finish(); });
  timers.advance(FADE_OUT_MS + 600);
  await flush();
  assert.equal(audio().playCalls, 1, 'no further play attempts after failure');
});

test('cinematic isolation: sound-bearing playback waits for the ambient gate, muted playback does not', async () => {
  const video = { muted: false, volume: 1, currentTime: 0, preload: '', played: 0, attrs: new Map(), listeners: {} };
  Object.assign(video, {
    getAttribute: (k) => (video.attrs.has(k) ? video.attrs.get(k) : null),
    setAttribute: (k, v) => video.attrs.set(k, String(v)),
    removeAttribute: (k) => video.attrs.delete(k),
    addEventListener: (type, fn) => { (video.listeners[type] ||= []).push(fn); },
    removeEventListener: (type, fn) => { video.listeners[type] = (video.listeners[type] || []).filter((x) => x !== fn); },
    play() { video.played += 1; (video.listeners.playing || []).forEach((fn) => fn()); return Promise.resolve(); },
    pause() {}, load() {},
  });
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  const gated = createVideoAdapter(video, globalThis, { beforeSound: () => gate });
  const withSound = gated.play('ending.mp4', { muted: false });
  await flush();
  assert.equal(video.played, 0, 'ending sound waits while the ambient track is audible');
  release();
  await withSound;
  assert.equal(video.played, 1);

  const quiet = createVideoAdapter(video, globalThis, { beforeSound: () => new Promise(() => {}) });
  await quiet.play('ending.mp4', { muted: true }); // never waits for the gate: no sound, no delay
  assert.equal(video.played, 2);

  const legacy = createVideoAdapter(video, globalThis);
  await legacy.play('travel.mp4', { muted: false }); // no hook: behaviour unchanged
  assert.equal(video.played, 3);
});

