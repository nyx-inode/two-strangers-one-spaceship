import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { animationKey, chunkLine, fullText, revealAt, totalDuration } from '../../js/terminal_view.js';
import { MUTE_KEY, createTerminalAudio } from '../../js/terminal_audio.js';
import { createTerminalController } from '../../js/terminal_ui.js';
import { makeDocument } from './fake-dom.js';

const SAMPLE = ['Well, that went badly.\nSecond line, with punctuation!', '  Spaced   out… really?  ', 'Short.'];
const textArb = fc.string({ minLength: 1, maxLength: 60 });

// ---- terminal_view.js ----

test('chunks of a line always join back to the exact line', () => {
  fc.assert(fc.property(fc.string({ maxLength: 80 }), (text) => chunkLine(text).join('') === text));
});

test('reveal progression is monotonic and the final state equals the original text exactly', () => {
  fc.assert(fc.property(fc.array(textArb, { minLength: 1, maxLength: 4 }), (comments) => {
    const end = totalDuration(comments);
    let prevChunks = -1;
    let prevLen = -1;
    for (let t = 0; t <= end + 100; t += Math.max(1, Math.floor(end / 40))) {
      const view = revealAt(comments, t);
      const len = view.lines.join('').length;
      assert.ok(view.chunks >= prevChunks && len >= prevLen);
      view.lines.forEach((shown, i) => assert.ok(comments[i].startsWith(shown)));
      prevChunks = view.chunks;
      prevLen = len;
    }
    const final = revealAt(comments, end);
    assert.equal(final.done, true);
    assert.deepEqual(final.lines, comments);
    assert.equal(final.lines.join('\n'), fullText(comments));
  }));
});

test('lines start one after another and early time shows only the first chunk', () => {
  const start = revealAt(SAMPLE, 0);
  assert.equal(start.done, false);
  assert.equal(start.started, 1);
  assert.equal(start.lines[1], '');
  assert.ok(SAMPLE[0].startsWith(start.lines[0]) && start.lines[0].length > 0);
});

test('reduced motion returns the complete text immediately', () => {
  const view = revealAt(SAMPLE, 0, { reducedMotion: true });
  assert.equal(view.done, true);
  assert.deepEqual(view.lines, SAMPLE);
});

test('invalid input is safe', () => {
  for (const bad of [undefined, null, 5, {}, [], [null, 3, '']]) {
    const view = revealAt(bad, 10);
    assert.equal(view.done, true);
    assert.deepEqual(view.lines, []);
  }
  assert.deepEqual(revealAt(['a b', 7, 'c'], NaN).lines.filter(Boolean), ['a ']);
  assert.equal(revealAt(['x'], -5).done, false);
  assert.equal(typeof animationKey(undefined, 'x', null), 'string');
});

test('animation key is stable for the same reveal and differs for a new one', () => {
  const a = animationKey('room-1', 2, SAMPLE);
  assert.equal(a, animationKey('room-1', 2, SAMPLE.slice()));
  assert.notEqual(a, animationKey('room-1', 3, SAMPLE));
  assert.notEqual(a, animationKey('room-2', 2, SAMPLE));
  assert.notEqual(a, animationKey('room-1', 2, [...SAMPLE, 'More.']));
  assert.notEqual(a, animationKey('room-1', 2, ['Well, that went badly.', 'x']));
});

// ---- terminal_audio.js ----

function fakeAudio({ state = 'running' } = {}) {
  const log = { oscillators: [], created: 0, resumed: 0 };
  const makeParam = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {} });
  const factory = () => {
    log.created += 1;
    const ctx = {
      state,
      currentTime: 1,
      destination: {},
      resume() { log.resumed += 1; ctx.state = 'running'; return Promise.resolve(); },
      createGain: () => ({ gain: makeParam(), connect() {}, disconnect() {} }),
      createOscillator: () => {
        const osc = {
          type: '', frequency: { value: 0 }, started: 0, stopped: 0, connect() {}, disconnect() {},
          start() { osc.started += 1; }, stop() { osc.stopped += 1; },
        };
        log.oscillators.push(osc);
        return osc;
      },
    };
    log.ctx = ctx;
    return ctx;
  };
  return { factory, log };
}

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return { data, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); } };
}

function engine(opts = {}) {
  const fake = fakeAudio(opts.fake);
  let now = 0;
  const audio = createTerminalAudio({
    audioContextFactory: opts.factory ?? fake.factory,
    clock: () => now,
    storage: opts.storage ?? memoryStorage(),
    random: () => 0.5,
    reducedMotion: opts.reducedMotion ?? (() => false),
  });
  return { audio, fake, advance: (ms) => { now += ms; } };
}

test('no AudioContext is created and nothing plays before a user gesture', () => {
  const { audio, fake } = engine();
  assert.equal(audio.tick(), false);
  assert.equal(audio.chime(), false);
  assert.equal(fake.log.created, 0);
  audio.unlock();
  assert.equal(fake.log.created, 1);
});

test('a suspended context schedules no sound and is not forced', () => {
  const { audio, fake } = engine({ fake: { state: 'suspended' } });
  fake.log.ctx = null;
  const suspended = createTerminalAudio({
    audioContextFactory: () => {
      const ctx = fake.factory();
      ctx.resume = () => new Promise(() => {}); // never resolves, stays suspended
      return ctx;
    },
    storage: memoryStorage(),
    reducedMotion: () => false,
  });
  suspended.unlock();
  assert.equal(suspended.tick(), false);
  assert.equal(suspended.chime(), false);
  assert.equal(fake.log.oscillators.length, 0);
  assert.equal(audio.tick(), false);
});

test('ticks are short, quiet, rate limited and not one per character', () => {
  const { audio, fake, advance } = engine();
  audio.unlock();
  assert.equal(audio.tick(), true);
  advance(20);
  assert.equal(audio.tick(), false);
  advance(120);
  assert.equal(audio.tick(), true);
  assert.equal(fake.log.oscillators.length, 2);
  const f = fake.log.oscillators[0].frequency.value;
  assert.ok(f >= 1800 && f <= 2200);
  for (let i = 0; i < 100; i += 1) audio.tick(); // same instant: all rejected
  assert.equal(fake.log.oscillators.length, 2);
});

test('chime plays two notes and skip/stop halts active nodes', () => {
  const { audio, fake } = engine();
  audio.unlock();
  assert.equal(audio.chime(), true);
  assert.equal(fake.log.oscillators.length, 2);
  assert.equal(audio.activeCount(), 2);
  audio.stop();
  assert.equal(audio.activeCount(), 0);
  assert.ok(fake.log.oscillators.every((o) => o.stopped >= 1));
});

test('mute prevents scheduling, stops active nodes and persists', () => {
  const storage = memoryStorage();
  const { audio, fake } = engine({ storage });
  audio.unlock();
  audio.chime();
  audio.setMuted(true);
  assert.equal(audio.activeCount(), 0);
  assert.equal(storage.data[MUTE_KEY], '1');
  const before = fake.log.oscillators.length;
  assert.equal(audio.tick(), false);
  assert.equal(audio.chime(), false);
  assert.equal(fake.log.oscillators.length, before);
  const again = engine({ storage }).audio;
  assert.equal(again.isMuted(), true);
  assert.equal(again.toggleMuted(), false);
  assert.equal(storage.data[MUTE_KEY], '0');
});

test('reduced motion produces no ticks and no chime', () => {
  const { audio, fake } = engine({ reducedMotion: () => true });
  audio.unlock();
  assert.equal(audio.tick(), false);
  assert.equal(audio.chime(), false);
  assert.equal(fake.log.oscillators.length, 0);
});

test('unavailable or throwing AudioContext never throws', () => {
  for (const factory of [() => null, () => { throw new Error('no audio'); }]) {
    const { audio } = engine({ factory });
    assert.doesNotThrow(() => { audio.unlock(); audio.tick(); audio.chime(); audio.stop(); audio.setMuted(true); });
    assert.equal(audio.tick(), false);
  }
  const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.doesNotThrow(() => engine({ storage: broken }).audio.setMuted(true));
});

test('volume is clamped and never exceeds the master range', () => {
  const { audio } = engine();
  assert.equal(audio.setVolume(5), 1);
  assert.equal(audio.setVolume(-1), 0);
  assert.equal(audio.setVolume('abc'), 0);
});

// ---- terminal_ui.js controller ----

function harness({ reduced = false, comments = SAMPLE } = {}) {
  const doc = makeDocument();
  globalThis.document = doc;
  let now = 0;
  let pending = null;
  let notified = 0;
  const calls = { tick: 0, chime: 0, stop: 0 };
  const audio = {
    isMuted: () => false, unlock() {}, toggleMuted() {},
    tick() { calls.tick += 1; }, chime() { calls.chime += 1; }, stop() { calls.stop += 1; },
  };
  const ctl = createTerminalController({
    clock: () => now,
    setTimer: (fn) => { pending = fn; return 1; },
    clearTimer: () => { pending = null; },
    audio,
    reducedMotion: () => reduced,
    getDocument: () => doc,
    notify: () => { notified += 1; },
  });
  const show = (room = 'r', mission = 1, list = comments) => {
    const root = ctl.buildPanel(room, mission, list);
    doc.roots = [root];
    return root;
  };
  const step = (ms) => { now += ms; const fn = pending; pending = null; if (fn) fn(); };
  return { ctl, doc, show, step, calls, notified: () => notified, hasTimer: () => pending !== null };
}

const visible = (doc, n) => Array.from({ length: n }, (_, i) => doc.getElementById(`terminal-text-${i}`).textContent);

test('terminal keeps full text for assistive tech and re-render shows current progress', () => {
  const h = harness();
  const root = h.show();
  assert.equal(root.getAttribute('id'), 'ships-ai-terminal');
  const list = root.childNodes[1];
  assert.equal(list.getAttribute('aria-label'), 'Ships AI comments');
  SAMPLE.forEach((text, i) => {
    assert.equal(h.doc.getElementById(`terminal-full-${i}`).textContent, text);
    assert.equal(h.doc.getElementById(`terminal-text-${i}`).getAttribute('aria-hidden'), 'true');
  });
  h.step(500);
  const mid = visible(h.doc, 3);
  const again = h.show(); // a poll re-render must not restart
  assert.deepEqual(visible(h.doc, 3), mid);
  assert.ok(again.childNodes[0].childNodes.some((n) => n.getAttribute('id') === 'skip-transmission'));
  assert.ok(mid[0].length > 0 && mid[0].length <= SAMPLE[0].length);
});

test('the animation finishes with exact text, one chime, and no skip button; it never replays', () => {
  const h = harness();
  h.show();
  for (let i = 0; i < 400 && h.hasTimer(); i += 1) h.step(40);
  assert.deepEqual(visible(h.doc, 3), SAMPLE);
  assert.equal(h.calls.chime, 1);
  assert.ok(h.calls.tick >= 1 && h.calls.tick < SAMPLE.join('').length / 3);
  assert.equal(h.notified(), 1);
  const root = h.show();
  assert.ok(!root.childNodes[0].childNodes.some((n) => n.getAttribute('id') === 'skip-transmission'));
  assert.equal(h.hasTimer(), false);
});

test('skip completes immediately, stops audio, plays no chime', () => {
  const h = harness();
  h.show();
  h.step(100);
  h.ctl.skip();
  assert.deepEqual(visible(h.doc, 3), SAMPLE);
  assert.equal(h.calls.chime, 0);
  assert.ok(h.calls.stop >= 1);
  assert.equal(h.hasTimer(), false);
});

test('reduced motion shows everything at once with no timer, ticks or chime', () => {
  const h = harness({ reduced: true });
  h.show();
  assert.deepEqual(visible(h.doc, 3), SAMPLE);
  assert.equal(h.hasTimer(), false);
  assert.equal(h.calls.tick + h.calls.chime, 0);
});

test('a new key cancels the old reveal; leaving the view stops it quietly', () => {
  const h = harness();
  h.show('r', 1);
  h.step(60);
  h.show('r', 2, ['Another one.']);
  assert.ok(h.calls.stop >= 1);
  assert.equal(h.ctl.isDone(), false);
  h.step(60); // panel seen in the DOM
  h.doc.roots = []; // the panel left the DOM
  h.step(60);
  assert.equal(h.ctl.isDone(), true);
  assert.equal(h.hasTimer(), false);
  assert.equal(h.calls.chime, 0);
});

test('hidden tab completes the reveal without a chime', () => {
  const h = harness();
  h.show();
  h.ctl.hidden();
  assert.deepEqual(visible(h.doc, 3), SAMPLE);
  assert.equal(h.calls.chime, 0);
});
test('a reveal built in a hidden tab does not run unseen; it animates once the tab is visible', () => {
  const h = harness();
  h.doc.hidden = true;
  h.show();
  assert.equal(h.hasTimer(), false);
  h.step(60000); // a long time passes while hidden
  assert.equal(h.ctl.isDone(), false);
  assert.equal(h.ctl.current().done, false);
  h.doc.hidden = false;
  h.ctl.visible();
  assert.equal(h.hasTimer(), true);
  h.step(200);
  const mid = visible(h.doc, 3);
  assert.ok(mid[0].length > 0 && mid.join('').length < SAMPLE.join('').length);
  assert.equal(h.ctl.isDone(), false);
  assert.equal(h.calls.chime, 0);
});
