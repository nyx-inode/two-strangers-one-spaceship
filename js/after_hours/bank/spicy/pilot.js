// SPICY 18+ bank, pilot batch (ids 001-030, frozen text). One authored entry per object; ids are stable and never reused (spi-NNN).
// Direct adult terminology is allowed here (SD-13) and only here; the validator is category-aware.
// Stage 4 pilot, editorial pass B: 30 authored entries (20 scenario cards, 5 short choices, 5 Never Have I Ever). A direct,
// non-graphic discovery category for two adults. Descriptions set up a specific choice in 30-130 words; they never define
// familiar acts, reassure the reader or explain that preferences are valid (the adult-eligibility and mutual-consent screens
// carry that). Interest-style questions use the shared scale; "which version" questions carry bespoke options.
import { SPICY_SCALE } from '../../validate.js';

const SCALE = SPICY_SCALE;
export const SPICY_PILOT = [
  {
    id: 'spi-001', category: 'spicy_18', topic: 'spi.being-watched', family: 'being-watched', format: 'scenario', shuffle: false,
    title: 'Being Watched',
    description: 'Masturbating while your partner watches, in the same room or over a video call. The watcher can stay still and quiet, or join in partway through. Either way, one of you is on display and the other is paying close attention.',
    question: 'How interested would I be in being watched by my partner during masturbation?',
    options: SCALE,
  },
  {
    id: 'spi-002', category: 'spicy_18', topic: 'spi.edging', family: 'edging', format: 'scenario', shuffle: false,
    title: 'Edging',
    description: 'Bring one partner close to orgasm, ease off at the last moment, and repeat. Either of you can control the timing, and the one on the edge has to signal how close it is. The wait is the whole game.',
    question: 'How appealing is edging to me as a partnered sexual experience?',
    options: SCALE,
  },
  {
    id: 'spi-003', category: 'spicy_18', topic: 'spi.strip-poker', family: 'strip-poker', format: 'scenario', shuffle: true,
    title: 'Strip Poker',
    description: 'Lose a hand, lose a piece of clothing. The game can stay between the two of you, run as an evening with another couple, or be part of an adults-only party. The play is in the teasing and the bluffing, and the cards decide how fast it gets revealing.',
    question: 'Which version of strip poker would I find most appealing?',
    options: ['Playing privately with my partner', 'Playing with another couple we know well', 'Playing at an organized adults-only gathering', 'Enjoying the idea as a fantasy rather than participating', 'None of these appeal to me'],
  },
  {
    id: 'spi-004', category: 'spicy_18', topic: 'spi.sexual-positions', family: 'positions', format: 'scenario', shuffle: true,
    title: 'Sexual Positions',
    description: 'Every couple has a default. Facing each other keeps eye contact and kissing within reach. Being on top gives one partner the pace. From behind and spooning change the angle and how much you see of each other. Think about where you end up when neither of you is steering.',
    question: 'Which type of position do I reach for most often?',
    options: ['Facing each other', 'Me on top', 'My partner on top', 'From behind', 'Side by side, spooning'],
  },
  {
    id: 'spi-005', category: 'spicy_18', topic: 'spi.oral-sex', family: 'oral-sex', format: 'scenario', shuffle: true,
    title: 'Oral Sex Preferences',
    description: 'Giving, receiving, or an even trade. Every couple has a pattern for who does what, and it is rarely discussed out loud. Say which way yours leans, and whether that changes with the mood or the night.',
    question: 'Which best describes my personal preference?',
    options: ['I generally prefer giving.', 'I generally prefer receiving.', 'I enjoy both equally.', 'My preference depends on the occasion.', 'It is not something I particularly enjoy.'],
  },
  {
    id: 'spi-006', category: 'spicy_18', topic: 'spi.unspoken-fantasy', family: 'fantasy', format: 'scenario', shuffle: true,
    title: 'The Unspoken Fantasy',
    description: 'Most adults carry a few fantasies they have never said out loud, from detailed scenarios to a single recurring image. The question is what you want done with them: acted out, talked through and left there, or kept entirely private.',
    question: 'Which best describes my relationship with my sexual fantasies?',
    options: ['I would love to turn more of them into real experiences.', 'I have a few specific ones I\'d like to explore.', 'I enjoy sharing them but don\'t necessarily want to act on them.', 'Some are more exciting when they remain private.'],
  },
  {
    id: 'spi-007', category: 'spicy_18', topic: 'spi.sex-toys', family: 'sex-toys', format: 'scenario', shuffle: true,
    title: 'Sex Toys',
    description: 'A vibrator or a couples\' toy changes with the roles around it: who holds it, who it is used on, who is watching. Pick the setup that sounds best, whatever the toy.',
    question: 'Which way of using a toy together appeals to me most?',
    options: ['Leading, with a toy used on my partner', 'Being led, with a toy used on me', 'Using a toy on myself while my partner watches', 'A toy we both use at the same time', 'None of these appeal to me'],
  },
  {
    id: 'spi-008', category: 'spicy_18', topic: 'spi.mutual-masturbation', family: 'mutual-masturbation', format: 'scenario', shuffle: true,
    title: 'Mutual Masturbation',
    description: 'Two people, side by side or facing each other, each touching themselves or each other, with no intercourse required. There is nowhere to hide and every reaction is visible, so it is as much about attention as technique.',
    question: 'What would I enjoy most about mutual masturbation with a partner?',
    options: ['Learning exactly how my partner likes to be touched', 'Showing my partner exactly what I like', 'Having intimacy without the pressure of intercourse', 'The sense of closeness from doing it side by side', 'It would not appeal to me'],
  },
  {
    id: 'spi-009', category: 'spicy_18', topic: 'spi.watching-partner', family: 'watching-partner', format: 'scenario', shuffle: true,
    title: 'Watching a Partner',
    description: 'Your partner touches themselves while you watch. Pace, pressure and rhythm are all on display, and your only job is to pay attention. You can stay still, or decide when to join in.',
    question: 'What would I enjoy most about watching my partner masturbate?',
    options: ['Learning exactly what they like', 'Seeing them absorbed and uninhibited', 'The anticipation before joining in', 'I would rather be the one being watched', 'It would not appeal to me'],
  },
  {
    id: 'spi-010', category: 'spicy_18', topic: 'spi.solo-masturbation', family: 'masturbation', format: 'scenario', shuffle: true,
    title: 'Solo Time',
    description: 'Solo time sits in the gaps of a relationship: acknowledged in passing, joked about, or never mentioned at all. This one is about how much of it you want a partner to know.',
    question: 'How open am I with a partner about masturbating?',
    options: ['Fully open, including when and how often', 'Open that it happens, private about the details', 'Happy to talk about it if my partner asks', 'Private, and I would like it to stay that way'],
  },
  {
    id: 'spi-011', category: 'spicy_18', topic: 'spi.orgasm-approach', family: 'orgasm', format: 'scenario', shuffle: true,
    title: 'Orgasm Order',
    description: 'Arriving together, taking turns and leaving it to chance are three different plans, and each asks something different of both of you. Choose the one you would go for on an ordinary night.',
    question: 'When it comes to orgasm with a partner, what order do I prefer?',
    options: ['We finish together', 'I finish first', 'My partner finishes first', 'No set order, whatever happens'],
  },
  {
    id: 'spi-012', category: 'spicy_18', topic: 'spi.power-exchange', family: 'power-exchange', format: 'scenario', shuffle: true,
    title: 'Power Exchange',
    description: 'Two adults agree in advance that one leads and the other follows. It can be as light as one person deciding what happens next, or as structured as defined roles and rules. Taking control and handing it over both have their pull.',
    question: 'Which side of power exchange appeals to me most?',
    options: ['Taking the lead and setting the direction', 'Handing over control and following', 'Switching between both depending on my mood', 'Enjoying the idea more than the practice', 'Neither appeals to me'],
  },
  {
    id: 'spi-013', category: 'spicy_18', topic: 'spi.roleplay', family: 'roleplay', format: 'scenario', shuffle: true,
    title: 'Playing a Character',
    description: 'A scene needs only a setup: a new name, a change of tone, maybe a costume. Choose the version you would actually want to step into, played by two adults who know exactly who they are underneath.',
    question: 'Which roleplay scenario appeals to me most?',
    options: ['Strangers meeting at a hotel bar', 'Boss and assistant working late', 'Doctor and patient', 'Two old flames meeting again after years', 'None of these appeal to me'],
  },
  {
    id: 'spi-014', category: 'spicy_18', topic: 'spi.adult-games', family: 'erotic-games', format: 'scenario', shuffle: true,
    title: 'Adult Games',
    description: 'Dice that assign actions, card decks, truth-or-dare with a forfeit: the game decides what happens next, so neither of you has to be the one who starts. Pick the format you would actually want to play.',
    question: 'Which kind of adult game would I be most up for?',
    options: ['Dice or cards that assign actions', 'Truth-or-dare with an adult twist', 'Question games about each other\'s turn-ons', 'Competitive games with a playful forfeit', 'None of them appeal to me'],
  },
  {
    id: 'spi-015', category: 'spicy_18', topic: 'spi.sensory-play', family: 'sensory', format: 'scenario', shuffle: true,
    title: 'Sensory Play',
    description: 'A blindfold, a feather, an ice cube, warm oil. One partner sets the pace and the other focuses on nothing but touch. It needs very little equipment and a few unhurried minutes.',
    question: 'Which sensory experience sounds most appealing to me?',
    options: ['Wearing a blindfold and focusing on touch', 'Light touch with a feather or fingertips', 'Temperature play, such as ice or warm oil', 'Slow massage that builds gradually', 'None of these sound appealing'],
  },
  {
    id: 'spi-016', category: 'spicy_18', topic: 'spi.talking-during-sex', family: 'communication', format: 'scenario', shuffle: true,
    title: 'Talking During Sex',
    description: 'Spoken directions, a running commentary, a few well-timed words. Or sounds, movement and a guiding hand with hardly a word said. Or a debrief afterwards instead of a conversation during. Your style may change with the partner or the night.',
    question: 'How do I prefer to communicate during sex?',
    options: ['Telling my partner exactly what feels good', 'Using sounds and guiding hands, with few words', 'Mostly quiet, and talking about it afterwards', 'Talking beforehand so I can relax in the moment', 'It depends entirely on my mood'],
  },
  {
    id: 'spi-017', category: 'spicy_18', topic: 'spi.build-up', family: 'foreplay', format: 'scenario', shuffle: true,
    title: 'The Slow Build',
    description: 'Between the first spark and the main event sits the build-up: a long kiss in the hallway, a massage that stops being innocent, clothes coming off slowly, a promise of what is coming later. Choose the part you would most want more of.',
    question: 'Which part of the build-up would I most want more of?',
    options: ['A long kiss before anything else happens', 'A massage that turns into something more', 'Undressing each other slowly', 'Being told what is planned for later'],
  },
  {
    id: 'spi-018', category: 'spicy_18', topic: 'spi.beyond-the-bed', family: 'location', format: 'scenario', shuffle: true,
    title: 'Beyond the Bed',
    description: 'A bed is the default, so anywhere else is what gets remembered: the shower, the sofa, a hotel room, a borrowed holiday flat. Think of the setting that stuck with you.',
    question: 'Where have I had my most memorable sex outside the bed?',
    options: ['A shower or bath', 'Elsewhere at home, such as the sofa or the floor', 'A hotel room or holiday rental', 'I have mostly stayed in bed'],
  },
  {
    id: 'spi-019', category: 'spicy_18', topic: 'spi.sharing-a-fantasy', family: 'fantasy-sharing', format: 'scenario', shuffle: true,
    title: 'Saying It Out Loud',
    description: 'Saying a fantasy aloud for the first time is harder than having it. The route matters: a note left to read, a quiet moment in bed, an offhand remark in an ordinary conversation, or a game of questions where you only have to answer. A fantasy can sound different out loud than it did in your head.',
    question: 'How would I most want to share a fantasy I have never mentioned before?',
    options: ['Writing it down for my partner to read', 'Telling them during a relaxed moment in bed', 'Raising it in an ordinary conversation outside the bedroom', 'Answering questions rather than bringing it up myself', 'I would keep it to myself'],
  },
  {
    id: 'spi-020', category: 'spicy_18', topic: 'spi.preferences-change', family: 'change-over-time', format: 'choice', shuffle: true,
    question: 'How have my sexual preferences changed over the years?',
    options: ['I am more adventurous than I used to be', 'I am more selective about what I enjoy', 'They shift a lot depending on the partner', 'They have stayed fairly consistent', 'I am still working out what I like'],
  },
  {
    id: 'spi-021', category: 'spicy_18', topic: 'spi.who-initiates', family: 'initiation', format: 'choice', shuffle: true,
    question: 'Do I prefer to initiate sex or to have my partner initiate?',
    options: ['I prefer to initiate', 'I prefer my partner to initiate', 'I like taking turns', 'It depends on the day'],
  },
  {
    id: 'spi-022', category: 'spicy_18', topic: 'spi.familiar-or-different', family: 'novelty', format: 'choice', shuffle: true,
    question: 'In bed, do I prefer something familiar or something different?',
    options: ['Familiar, with reliable favourites', 'Something different each time', 'Mostly familiar with the occasional change', 'It depends on my mood'],
  },
  {
    id: 'spi-023', category: 'spicy_18', topic: 'spi.imagination-or-real', family: 'fantasy-vs-reality', format: 'choice', shuffle: true,
    question: 'Am I more adventurous in my imagination or in real life?',
    options: ['In my imagination', 'In real life', 'About the same in both', 'It depends on the fantasy'],
  },
  {
    id: 'spi-024', category: 'spicy_18', topic: 'spi.late-night-messages', family: 'messages', format: 'scenario', shuffle: true,
    title: 'After-Dark Messages',
    description: 'A message sent late at night can say everything or almost nothing. Choose the format that would do the most for you: a blunt text, a voice note, a phone call after dark, or a flirty exchange that builds through the whole day.',
    question: 'Which kind of late-night message would I most enjoy getting from my partner?',
    options: ['A blunt text saying exactly what they want', 'A teasing voice note', 'A phone call that gets more suggestive as it goes', 'A flirty exchange that builds all day', 'None of these appeal to me'],
  },
  {
    id: 'spi-025', category: 'spicy_18', topic: 'spi.feeling-desired', family: 'desire', format: 'choice', shuffle: true,
    question: 'Which aspect makes me feel most desired?',
    options: ['Being told so in words', 'Being touched with obvious enthusiasm', 'Being pursued with confidence', 'My partner\'s focused attention on what I enjoy'],
  },
  {
    id: 'spi-026', category: 'spicy_18', topic: 'spi.toy-embarrassment', family: 'sex-toys', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: bought a sex toy and felt too embarrassed to discuss it with a partner.',
    options: ['I have.', 'I haven\'t.'],
  },
  {
    id: 'spi-027', category: 'spicy_18', topic: 'spi.asked-expecting-no', family: 'asking', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: asked for something in bed that I was sure my partner would turn down.',
    options: ['I have.', 'I haven\'t.'],
  },
  {
    id: 'spi-028', category: 'spicy_18', topic: 'spi.nervous-fantasy', family: 'fantasy-sharing', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: had a sexual fantasy I was nervous about sharing.',
    options: ['I have.', 'I haven\'t.'],
  },
  {
    id: 'spi-029', category: 'spicy_18', topic: 'spi.changed-my-mind', family: 'curiosity', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: ruled something out in bed, then tried it once and changed my mind.',
    options: ['I have.', 'I haven\'t.'],
  },
  {
    id: 'spi-030', category: 'spicy_18', topic: 'spi.shy-to-initiate', family: 'initiation', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: wanted to initiate sex but felt too shy to make the first move.',
    options: ['I have.', 'I haven\'t.'],
  },
];
