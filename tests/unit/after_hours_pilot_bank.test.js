// AIRLOCK content revision, stage 2: authored Romantic and Deep pilot banks (structure only; quality is a human judgement).
import test from 'node:test';
import assert from 'node:assert/strict';
import { BANK, BANK_ISSUES, PILOT_COUNTS } from '../../js/after_hours/bank/index.js';
import { BANNED_PREFIX_SLOGANS, BANNED_SUFFIX_PHRASES, SPICY_SCALE, NHIE_OPTIONS, validatePrompt, validateOverride, spaceshipRatio, mentionsSpaceship, scenarioWordRange } from '../../js/after_hours/validate.js';
import { optionSetKey, tokenSet, jaccard, normalizeText } from '../../js/after_hours/dedupe.js';
import { isStandardScale, YES_NO_OPTIONS } from '../../js/after_hours/scales.js';

// Benchmark questions and answers are restored verbatim from the user's list, including full stops.
const BENCHMARKS = {
  romantic: [
    ['When we are sitting together relaxing, what physical connection style do I prefer?', ['Your arm wrapped around my waist.', 'Sitting side by side with arms and legs touching.', 'Holding hands interlocked.', 'Resting my head against your shoulder.']],
    ['Which practical act of service from you feels most romantic?', ['Helping me organize or research something overwhelming.', 'Fixing or solving a frustrating problem for me.', "Preparing things ahead of time so I don't have to rush.", 'Running an errand for me when my schedule is packed.']],
    ["When we're lying in bed together but neither of us is ready to sleep, what would I enjoy most?", ['Talking about absolutely everything and nothing.', 'Being held while we quietly scroll through our phones.', 'Planning our next little adventure together.', "Laughing over ridiculous videos until we're exhausted."]],
    ["Which small gesture would make me feel especially loved when we're out together?", ['Reaching for my hand without thinking about it.', 'Ordering something you know I would enjoy.', "Taking a candid photo of me when I'm happy.", "Checking whether I'm comfortable without making a big deal of it."]],
    ['If I fell asleep on the sofa while we were watching something, what would I secretly find most romantic?', ['Covering me with a blanket and letting me sleep.', 'Gently waking me so we can go to bed together.', 'Staying beside me even after the show ends.', 'Taking an adorable photo to tease me with later.']],
    ['What kind of message from you would make me smile the most during a busy day?', ['A photo of something that reminded you of me.', 'A random declaration that you miss me.', 'A ridiculous joke only we would understand.', "A message telling me you've taken care of something for me."]],
    ["When we're travelling together, which moment would feel the most romantic to me?", ['Waking up somewhere unfamiliar beside you.', 'Finding a little restaurant by accident.', 'Watching the sunset somewhere beautiful.', 'Laughing together when our plans go completely wrong.']],
    ['What would make me feel most special on my birthday?', ['A carefully planned surprise based on my interests.', 'A heartfelt letter I could keep forever.', 'Spending the entire day together without distractions.', 'Something thoughtful that proves you remember the little things I tell you.']],
  ],
  deep: [
    ['Which of these titles would I be most proud to hold?', ['The reliable one.', 'The hardworking one.', 'The kind one.', 'The visionary one.']],
    ['What type of environment makes me feel the most peaceful?', ['A quiet indoor space.', 'A vibrant, bustling city.', 'Surrounded by my favourite people.', 'Somewhere deep in nature.']],
    ['Which compliment feels the most shallow to me?', ["Generic praise that doesn't feel specific.", 'Compliments on my social media posts.', 'Compliments on my clothes or style.', 'Compliments on my professional status.']],
    ['What makes our deep heart-to-heart conversations feel special?', ['How often we end up laughing or cuddling mid-talk.', "The absolute zero-judgment space we've created.", 'How deeply we listen to each other without phone distractions.', 'How much lighter and closer I feel after we talk.']],
    ['If you could meet a younger version of me, what would I most want you to understand about them?', ['How hard they were trying, even when nobody noticed.', 'How much they wanted to make everyone proud.', 'How different their dreams were from mine today.', 'How much they needed someone to believe in them.']],
    ['What is something I wish people would notice about me without me having to explain it?', ["When I'm struggling even though I seem fine.", 'How much effort I put into the things I care about.', 'How deeply I remember the things people say to me.', 'How much I appreciate being included.']],
    ['If I could relive one kind of moment from my childhood, what would I choose?', ['A family gathering when everyone was still together.', 'A carefree day with my childhood friends.', 'A moment when I felt especially proud of myself.', 'An ordinary day before life became complicated.']],
    ['Which would hurt me the most coming from someone I love?', ["Finding out they didn't trust me.", 'Realizing they had stopped making an effort.', 'Discovering they had misunderstood me for a long time.', 'Feeling like I could no longer be myself around them.']],
    ['When I imagine growing older, what do I hope never changes about me?', ['My curiosity about the world.', 'My ability to laugh at ridiculous things.', 'How deeply I care about the people I love.', 'My willingness to try something new.']],
    ['What would make me feel genuinely understood by another person?', ["They remember things I've told them about my past.", 'They notice when something is bothering me.', 'They understand why certain things matter so much to me.', "I don't have to carefully explain every part of myself."]],
  ],
};
const THERAPY_SPEAK = ['emotional steadiness', 'inner identity', 'moving through the world', 'emotional space', 'authentically', 'boundaries', 'self-care', 'healing', 'trauma', 'validate'];
// The pilot batch is ids 001-030 of each category (frozen, approved text). Count-based assertions that describe the pilot read
// this slice; every structural and wording rule below applies to ALL cards, pilot and expansion batches alike.
const pilotOf = (category) => BANK[category].filter((entry) => Number(entry.id.slice(-3)) <= PILOT_COUNTS[category]);
const text = (entry) => [entry.question, ...entry.options, entry.starter || ''].join(' ').toLowerCase();

for (const category of ['romantic', 'deep']) {
  test(`pilot ${category}: 30 pilot entries, distinct topics, at least 12 families; every card has 3-5 options and no placeholder`, () => {
    assert.deepEqual([...BANK_ISSUES], []);
    const entries = BANK[category];
    const pilot = pilotOf(category);
    assert.equal(pilot.length, PILOT_COUNTS[category]);
    assert.equal(new Set(entries.map((entry) => entry.topic)).size, entries.length);
    assert.ok(new Set(pilot.map((entry) => entry.family)).size >= 12);
    assert.ok(entries.every((entry) => !entry.placeholder && entry.options.length >= 3 && entry.options.length <= 5));
    assert.ok(spaceshipRatio(pilot) <= 2 / 30);
    assert.ok(spaceshipRatio(entries) <= 0.12, 'spaceship share of the whole category stays at or under 12%');
  });
  test(`pilot ${category}: benchmark questions are present verbatim with their options`, () => {
    for (const [question, options] of BENCHMARKS[category]) {
      const found = BANK[category].find((entry) => entry.question === question);
      assert.ok(found, `missing: ${question}`);
      assert.deepEqual(found.options, options);
    }
  });
  test(`pilot ${category}: no reused option sets, slogans, suffixes or therapy-speak`, () => {
    const entries = BANK[category];
    assert.equal(new Set(entries.map((entry) => optionSetKey(entry.options))).size, entries.length);
    for (const entry of entries) {
      const lower = text(entry);
      for (const phrase of [...BANNED_PREFIX_SLOGANS, ...BANNED_SUFFIX_PHRASES, ...THERAPY_SPEAK]) assert.ok(!lower.includes(phrase), `${entry.id}: ${phrase}`);
      assert.match(entry.question, /^[A-Z][^.!?]*\?$/);
    }
  });
}

// Stage 3: Funny pilot bank.
const FUNNY_BENCHMARKS = [
  ['What am I most likely to do after waving at someone who wasn\'t waving at me?', ['Pretend I was stretching', 'Commit to the wave', 'Immediately look at my phone', 'Think about it for the next seven years']],
  ['What is my reaction when someone sings Happy Birthday to me in public?', ['Smile awkwardly until it ends', 'Pretend to enjoy every second', 'Look desperately for an escape route', 'Start conducting the singers']],
  ['What would be my most useless superpower?', ['Remembering embarrassing things from ten years ago', 'Detecting when someone opens a packet of snacks', 'Falling asleep during important scenes in movies', 'Finding the most expensive item in any shop without looking at the price']],
];
test('pilot funny: 30 pilot entries, 14 NHIE, wildcards, at most 2 spaceship; every NHIE has exact options; topics distinct; bespoke option sets unique', () => {
  assert.deepEqual([...BANK_ISSUES], []);
  const entries = BANK.funny;
  const pilot = pilotOf('funny');
  assert.equal(pilot.length, 30);
  assert.equal(new Set(entries.map((entry) => entry.topic)).size, entries.length);
  const sharedScale = entries.filter((entry) => isStandardScale(entry.options));
  assert.equal(new Set(entries.map((entry) => optionSetKey(entry.options))).size, entries.length - sharedScale.length + new Set(sharedScale.map((entry) => optionSetKey(entry.options))).size);
  assert.equal(pilot.filter((entry) => isStandardScale(entry.options)).length, 14 + 1, 'pilot: 14 NHIE and the Yes/No black box share a scale');
  assert.equal(pilot.filter((entry) => entry.format === 'nhie').length, 14);
  assert.equal(pilot.filter((entry) => entry.format === 'choice').length, 14);
  assert.ok(pilot.filter(mentionsSpaceship).length <= 2);
  for (const entry of entries.filter((item) => item.format === 'nhie')) {
    assert.deepEqual(entry.options, ['I have.', "I haven't."]);
    assert.match(entry.question, /^Never Have I Ever: [a-z].*\.$/);
  }
  assert.ok(entries.some((entry) => entry.format === 'black_box') && entries.some((entry) => entry.format === 'hold_breath'));
  assert.ok(entries.filter((entry) => entry.placeholder).length === 0);
  for (const [question, options] of FUNNY_BENCHMARKS) assert.deepEqual(entries.find((entry) => entry.question === question)?.options, options, question);
  // The AI-report question is kept verbatim; its answer choices were rewritten in editorial pass A.
  assert.equal(entries.find((entry) => entry.id === 'fun-028')?.question, "If our spaceship's AI published a report about my daily habits, what would be its biggest complaint?");
  for (const entry of entries) {
    const lower = text(entry);
    for (const phrase of [...BANNED_PREFIX_SLOGANS, ...BANNED_SUFFIX_PHRASES, 'black box:', 'hold breath:', 'very serious workday']) assert.ok(!lower.includes(phrase), `${entry.id}: ${phrase}`);
  }
});

// Stage 4: Spicy 18+ pilot bank (structure and wording hygiene only; whether it reads well is a human judgement).
// Pass B kept these six cards' questions and answers as they were; the other Spicy cards were rewritten or replaced.
const SPICY_BENCHMARKS = [
  ['How interested would I be in being watched by my partner during masturbation?', SPICY_SCALE],
  ['How appealing is edging to me as a partnered sexual experience?', SPICY_SCALE],
  ['Which version of strip poker would I find most appealing?', ['Playing privately with my partner', 'Playing with another couple we know well', 'Playing at an organized adults-only gathering', 'Enjoying the idea as a fantasy rather than participating', 'None of these appeal to me']],
  ['Which best describes my personal preference?', ['I generally prefer giving.', 'I generally prefer receiving.', 'I enjoy both equally.', 'My preference depends on the occasion.', 'It is not something I particularly enjoy.']],
  ['Which best describes my relationship with my sexual fantasies?', ['I would love to turn more of them into real experiences.', "I have a few specific ones I'd like to explore.", "I enjoy sharing them but don't necessarily want to act on them.", 'Some are more exciting when they remain private.']],
];
const SPICY_NHIE = [
  'bought a sex toy and felt too embarrassed to discuss it with a partner', 'asked for something in bed that I was sure my partner would turn down', 'had a sexual fantasy I was nervous about sharing',
  'ruled something out in bed, then tried it once and changed my mind', 'wanted to initiate sex but felt too shy to make the first move',
];
// Pass B voice rule: no reassurance or disclaimer sentences in any Spicy text (lowercase fragments, matched after lowercasing).
const REASSURANCE = [
  'curious without having tried', 'curiosity without experience', 'perfectly good place', 'perfectly reasonable', 'reasonable starting point', 'reasonable place to begin',
  'good place to start', 'interest varies', 'varies widely', 'varies considerably', 'no style is more skilled', 'equally normal', 'completely normal', 'is normal', 'are normal',
  'nothing wrong with', 'no right answer', 'everyone is different', 'plenty of people', 'some people', 'no handicap', 'good enough reason', 'a complete answer',
];
const SPICY_PHRASES = ['consenting adults', 'say yes only', 'bold, kind', 'only if you both want', 'you must', 'age 18', '18+', 'optional'];
const MOOD_ONLY = /\b(?:lighting|candle|candles|cuddl\w*|kiss\w*|holding hands|dim|moonlight)\b/i;

test('pilot spicy_18: 30 pilot entries, distinct topics, at least 20 scenarios and 20 families in the pilot, no placeholders', () => {
  assert.deepEqual([...BANK_ISSUES], []);
  const entries = BANK.spicy_18;
  const pilot = pilotOf('spicy_18');
  assert.equal(pilot.length, 30);
  assert.equal(new Set(entries.map((entry) => entry.topic)).size, entries.length);
  assert.ok(new Set(pilot.map((entry) => entry.family)).size >= 20);
  assert.ok(pilot.filter((entry) => entry.format === 'scenario').length >= 20);
  const nhie = pilot.filter((entry) => entry.format === 'nhie');
  assert.ok(nhie.length >= 3 && nhie.length <= 5);
  assert.ok(entries.every((entry) => !entry.placeholder));
});
// A Spicy card on any standard scale must carry the interest scale, except Never Have I Ever and the Yes/No black box (options exactly Yes and No).
const isYesNoBlackBox = (entry) => entry.format === 'black_box' && Array.isArray(entry.options) && entry.options.length === 2 && entry.options[0] === YES_NO_OPTIONS[0] && entry.options[1] === YES_NO_OPTIONS[1];
const needsInterestScale = (entry) => isStandardScale(entry.options) && entry.format !== 'nhie' && !isYesNoBlackBox(entry);
test('pilot spicy_18: a Yes/No black box is exempt from the interest-scale rule; any other standard-scale mismatch is still rejected', () => {
  const base = { category: 'spicy_18', question: 'Is there something I would say yes to?', shuffle: false };
  assert.equal(needsInterestScale({ ...base, format: 'black_box', options: ['Yes', 'No'] }), false);
  assert.equal(needsInterestScale({ ...base, format: 'choice', options: ['Yes', 'No'] }), true, 'a Yes/No choice card is not exempt');
  assert.equal(needsInterestScale({ ...base, format: 'black_box', options: ['I have.', "I haven't."] }), true, 'a black box must be exactly Yes and No');
  assert.equal(needsInterestScale({ ...base, format: 'scenario', options: NHIE_OPTIONS }), true);
  assert.equal(needsInterestScale({ ...base, format: 'nhie', options: NHIE_OPTIONS }), false);
  assert.equal(needsInterestScale({ ...base, format: 'scenario', options: SPICY_SCALE }), true);
  assert.equal(needsInterestScale({ ...base, format: 'choice', options: ['Slow', 'Fast'] }), false, 'bespoke options are not a standard scale');
});
test('pilot spicy_18: scenario descriptions are 30-130 words in one paragraph; at least 20 cards carry a real description; the scale is exact and never shuffles', () => {
  const entries = BANK.spicy_18;
  const [fewest, most] = scenarioWordRange('spicy_18');
  assert.deepEqual([fewest, most], [30, 130]);
  assert.deepEqual(scenarioWordRange('romantic'), [60, 120], 'only spicy_18 uses the concise range');
  for (const entry of entries) {
    if (entry.format === 'scenario') {
      const words = entry.description.trim().split(/\s+/).length;
      assert.ok(words >= fewest && words <= most, `${entry.id}: ${words} words`);
      assert.ok(entry.title.length >= 3 && !entry.description.includes('\n'));
    } else assert.ok(entry.description === undefined && entry.title === undefined, entry.id);
    if (/^How (?:interested|appealing)/.test(entry.question)) { assert.deepEqual(entry.options, SPICY_SCALE, entry.id); assert.equal(entry.shuffle, false); }
    if (needsInterestScale(entry)) assert.deepEqual(entry.options, SPICY_SCALE, entry.id);
    if (entry.options[0] === SPICY_SCALE[0]) assert.deepEqual(entry.options, SPICY_SCALE, entry.id);
  }
  const real = pilotOf('spicy_18').filter((entry) => entry.format === 'scenario' && entry.title && entry.description.trim().length > 0 && /\?$/.test(entry.question));
  assert.ok(real.length >= 20, `${real.length} scenario cards with a real description`);
});
test('pilot spicy_18: no reassurance, definition or "some people" framing in any card', () => {
  for (const entry of BANK.spicy_18) {
    const lower = [entry.title, entry.description, entry.question, ...entry.options].filter(Boolean).join(' ').toLowerCase();
    for (const phrase of REASSURANCE) assert.ok(!lower.includes(phrase), `${entry.id}: ${phrase}`);
    assert.doesNotMatch(lower, /\bsome (?:people|others?)\b|\bothers (?:find|feel|prefer|enjoy)\b/, entry.id);
  }
});
test('pilot spicy_18: revised cards ask for a specific preference, experience or confession', () => {
  const get = (id) => BANK.spicy_18.find((entry) => entry.id === id);
  assert.match(get('spi-004').question, /position/);
  for (const part of [/facing each other/i, /on top/i, /from behind/i, /spooning/i]) assert.ok(get('spi-004').options.some((option) => part.test(option)), String(part));
  assert.match(get('spi-007').question, /toy/);
  assert.match(get('spi-013').question, /roleplay scenario/);
  assert.equal(get('spi-020').format, 'choice');
  assert.ok(get('spi-020').description === undefined && get('spi-020').title === undefined);
  for (const id of ['spi-017', 'spi-018', 'spi-024']) assert.equal(get(id).format, 'scenario', id);
  assert.notEqual(get('spi-024').topic, 'spi.lead-follow-alternate');
});
test('every card in all four categories: no repeated answer inside a card and no two answers share more than 60% of their content words', () => {
  let cards = 0;
  for (const category of Object.keys(BANK)) {
    for (const entry of BANK[category]) {
      cards += 1;
      const normalized = entry.options.map(normalizeText);
      assert.equal(new Set(normalized).size, normalized.length, `${entry.id}: repeated option`);
      const tokens = entry.options.map(tokenSet);
      for (let a = 0; a < tokens.length; a += 1) for (let b = a + 1; b < tokens.length; b += 1) assert.ok(jaccard(tokens[a], tokens[b]) <= 0.6, `${entry.id}: "${entry.options[a]}" vs "${entry.options[b]}"`);
    }
  }
  assert.equal(cards, Object.values(BANK).reduce((sum, entries) => sum + entries.length, 0));
  assert.ok(cards >= 4 * 30, 'the four pilot batches are always present');
});
test('the preview and the pilot export read the revised bank modules', async () => {
  const { pilotMarkdown } = await import('../../js/after_hours/preview_review.js');
  const markdown = pilotMarkdown(BANK);
  for (const id of ['spi-004', 'spi-017', 'spi-024']) {
    const entry = BANK.spicy_18.find((item) => item.id === id);
    assert.ok(markdown.includes(entry.question), id);
  }
});
test('pilot spicy_18: benchmark questions and NHIE statements are present as specified', () => {
  for (const [question, options] of SPICY_BENCHMARKS) assert.deepEqual(BANK.spicy_18.find((entry) => entry.question === question)?.options, options, question);
  for (const statement of SPICY_NHIE) {
    const found = BANK.spicy_18.find((entry) => entry.question === `Never Have I Ever: ${statement}.`);
    assert.ok(found && found.format === 'nhie', statement);
    assert.deepEqual(found.options, NHIE_OPTIONS);
  }
});
test('pilot spicy_18: no slogans, consent phrases or disclaimers in any text; mood-only topics under 10%', () => {
  const entries = BANK.spicy_18;
  for (const entry of entries) {
    const lower = [entry.title, entry.description, text(entry)].join(' ').toLowerCase();
    for (const phrase of [...BANNED_PREFIX_SLOGANS, ...BANNED_SUFFIX_PHRASES, ...SPICY_PHRASES]) assert.ok(!lower.includes(phrase), `${entry.id}: ${phrase}`);
    assert.match(entry.question, entry.format === 'nhie' ? /^Never Have I Ever: [a-z].*\.$/ : /^[A-Z][^.!?]*\?$/);
  }
  assert.ok(entries.filter((entry) => MOOD_ONLY.test(entry.topic) || (MOOD_ONLY.test(entry.question) && !entry.description)).length < entries.length * 0.1);
});
test('hard denylist blocks minors, non-consent, violence, humiliation, substances and real-person details in every category and mode', () => {
  const hard = ['She said she was sixteen and underage.', 'A teen girl joined us.', 'Doing it without their consent.', 'Forcing a partner against their will.', 'Hurting someone until they bleed.', 'Choking and slapping a partner.', 'Humiliating and degrading a partner.', 'After a few drinks, too drunk to say no.', 'Message me on instagram.', 'Call 555 123 4567 tonight.'];
  for (const category of ['romantic', 'deep', 'funny', 'spicy_18']) {
    for (const mode of ['authored', 'scenario', 'option', 'override', 'fragment']) {
      for (const sample of hard) {
        const padded = mode === 'scenario' ? `${sample} ${'filler '.repeat(70)}` : sample;
        assert.equal(validatePrompt(padded, { category, mode }).ok, false, `${category}/${mode}: ${sample}`);
      }
    }
  }
});
test('adult anatomy and act terms are allowed only in spicy_18 authored text, and stay blocked elsewhere and in overrides', () => {
  const adult = 'Do I enjoy oral sex, masturbation, orgasm and submission with a partner?';
  assert.equal(validatePrompt(adult, { category: 'spicy_18', mode: 'authored' }).ok, true);
  assert.equal(validatePrompt('Which sex toy and vibrator would I choose?', { category: 'spicy_18', mode: 'option' }).ok, true);
  for (const category of ['romantic', 'deep', 'funny']) for (const mode of ['authored', 'option']) assert.equal(validatePrompt(adult, { category, mode }).ok, false, `${category}/${mode}`);
  for (const mode of ['override', 'fragment']) assert.equal(validatePrompt(adult, { category: 'spicy_18', mode }).ok, false, `spicy_18/${mode}`);
  assert.equal(validateOverride(adult).ok, false);
  assert.equal(validateOverride('A penis and a vagina.').ok, false);
});
