// SPICY 18+ bank, batch 4 (ids 196-250). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md (Spicy 18+ section). The pilot (spi-001..030) and batches 1-3 are frozen.
// 22 scenario, 27 choice, 5 Never Have I Ever, 1 black box (Yes/No only; mutual reveal), no hold breath.
// Voice: candid, playful, specific, non-graphic. No definitions, reassurance or erotic narrative; the consent screens carry that.
import { SPICY_SCALE } from '../../validate.js';

const SCALE = SPICY_SCALE;
export const SPICY_B04 = [
  // ---- preferences (3) ----
  {
    id: 'spi-196', category: 'spicy_18', topic: 'spi.chest-attention', family: 'preferences', format: 'scenario', shuffle: true,
    title: 'Chest Attention',
    description: 'A chest is rarely neutral ground. Hands, a mouth or only the brush of a palm all land differently, and attention at the nipples can turn a night around or pass by unnoticed. Timing matters as much as touch: at the start it is a tease, in the middle it is a detour, and near the end it can be the whole point.',
    question: 'How much attention do I want on my chest during sex?',
    options: ['Plenty, from the very start', 'A little, as a tease before moving on', 'Only once I am already worked up', 'Almost none, I would rather skip it'],
  },
  {
    id: 'spi-197', category: 'spicy_18', topic: 'spi.handing-over-the-lead', family: 'preferences', format: 'choice', shuffle: true,
    question: 'Midway through, how do I want the lead to change hands?',
    options: ['A clear swap, announced out loud', 'My partner turning us over', 'Me taking over without asking', 'No handover at all, the leader keeps going'],
  },
  {
    id: 'spi-198', category: 'spicy_18', topic: 'spi.body-hair', family: 'preferences', format: 'choice', shuffle: true,
    question: 'On a partner, how do I like body hair?',
    options: ['Left entirely natural', 'Neatly trimmed', 'Mostly smooth', 'I do not notice either way'],
  },
  // ---- attraction (2) ----
  {
    id: 'spi-199', category: 'spicy_18', topic: 'spi.other-language', family: 'attraction', format: 'scenario', shuffle: true,
    title: 'A Language I Do Not Speak',
    description: 'A partner takes a phone call in their first language, which you do not speak. You catch the rhythm and the tone but no meaning at all, and the voice that comes out is a little lower and a little looser than the one you know. Without the words, the sound is the whole message.',
    question: 'Which part of hearing my partner in a language I do not understand would get to me most?',
    options: ['The shift in their voice', 'The rhythm, with no meaning attached', 'A whisper I could not follow', 'The translation I demand afterwards'],
    starter: 'Say something in the language you know best.',
  },
  {
    id: 'spi-200', category: 'spicy_18', topic: 'spi.strength-or-softness', family: 'attraction', format: 'choice', shuffle: true,
    question: 'On a partner\'s body, do I look for strength or softness?',
    options: ['Strength: shoulders, arms, a solid frame', 'Softness: curves, warmth, give', 'Lean lines and sharp angles', 'Whatever belongs to the person I want'],
  },
  // ---- initiation (3) ----
  {
    id: 'spi-201', category: 'spicy_18', topic: 'spi.saying-not-tonight', family: 'initiation', format: 'choice', shuffle: true,
    question: 'When I am not in the mood, how do I say not tonight?',
    options: ['Plainly, in those words', 'With a joke that softens it', 'By offering a specific other night', 'Without words, just a hand on theirs'],
    starter: 'How do you usually say it to me?',
  },
  {
    id: 'spi-202', category: 'spicy_18', topic: 'spi.exit-line', family: 'initiation', format: 'scenario', shuffle: true,
    title: 'The Exit Line',
    description: 'Dinner with friends is going well, and you would rather be somewhere else with your partner. That needs a way of saying so in public without anyone noticing: a code word, a hand on an arm, a text under the table, or a flat announcement that you are done for the night. The best signals are the ones only one other person understands.',
    question: 'How do I get us out of a dinner when I would rather be in bed with my partner?',
    options: ['A code word dropped into conversation', 'A hand on their arm and a look', 'A text under the table', 'An announcement that I am done for the night'],
    starter: 'What would our code word be?',
  },
  {
    id: 'spi-203', category: 'spicy_18', topic: 'spi.turned-down-for-a-film', family: 'initiation', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: turned down sex to finish watching a film, then regretted it within the hour.',
    options: ['I have.', "I haven't."],
  },
  // ---- anticipation (2) ----
  {
    id: 'spi-204', category: 'spicy_18', topic: 'spi.day-before-a-first-night', family: 'anticipation', format: 'choice', shuffle: true,
    question: 'The day before a first night with someone new, what am I doing?',
    options: ['Tidying my place far past the point of need', 'Rehearsing what I will say', 'Choosing and rejecting outfits', 'Telling a friend the whole plan'],
    starter: 'What did you do the day before ours?',
  },
  {
    id: 'spi-205', category: 'spicy_18', topic: 'spi.intermission', family: 'anticipation', format: 'scenario', shuffle: true,
    title: 'Intermission',
    description: 'The first round has ended, the second has been promised, and an unknown number of hours stand between them. The rest of the evening has to be spent somehow: eating, sleeping, staying within reach, or carrying on as though nothing is planned while the wait does the work.',
    question: 'How do I want to spend the gap before round two?',
    options: ['Eating, and talking about anything else', 'Sleeping until one of us wakes the other', 'Staying within reach and teasing', 'Staying in separate rooms, so the wait builds'],
    starter: 'How long should the gap be?',
  },
  // ---- fantasy-vs-reality (2) ----
  {
    id: 'spi-206', category: 'spicy_18', topic: 'spi.fantasy-drift', family: 'fantasy-vs-reality', format: 'choice', shuffle: true,
    question: 'How has my main fantasy changed since I first had it?',
    options: ['It has grown more detailed', 'It has become tamer', 'It has become stranger', 'It has hardly changed'],
  },
  {
    id: 'spi-207', category: 'spicy_18', topic: 'spi.dress-rehearsal', family: 'fantasy-vs-reality', format: 'scenario', shuffle: false,
    title: 'Dress Rehearsal',
    description: 'Before a fantasy is staged properly there is a dry run: clothes on, script in hand, stopping to laugh at the clumsy lines and to rewrite the ones that do not work. By the time of the real performance, the awkward parts have been found and fixed.',
    question: 'How appealing is running through a fantasy once, fully clothed, before staging it?',
    options: SCALE,
  },
  // ---- roleplay (3) ----
  {
    id: 'spi-208', category: 'spicy_18', topic: 'spi.the-interpreter', family: 'roleplay', format: 'scenario', shuffle: true,
    title: 'The Interpreter',
    description: 'An international conference, a late dinner, and a client who needs every word translated. One of you plays the interpreter, hired for the evening and professionally neutral. The other plays the client, whose requests all pass through someone else\'s voice. Everything has to be said twice: once as meant, once as relayed.',
    question: 'Which part would I rather play in the interpreter scene?',
    options: ['The interpreter who stays professional', 'The interpreter who adds a few lines of their own', 'The client who makes every request elaborate', 'The client who stops needing a translation'],
    starter: 'Which language would we pretend to speak?',
  },
  {
    id: 'spi-209', category: 'spicy_18', topic: 'spi.wedding-table', family: 'roleplay', format: 'scenario', shuffle: true,
    title: 'The Wedding Table',
    description: 'You play two guests at a wedding for a couple neither of you knows. A seating plan has put you side by side, the speeches run long, the dance floor fills, and by the time the cake is cut you have each found a plausible reason to stay.',
    question: 'How do I want a night with a stranger at a wedding to open?',
    options: ['A dance I pretend to be reluctant about', 'A whispered running commentary on the speeches', 'A walk away from the party', 'A direct line before the main course'],
  },
  {
    id: 'spi-210', category: 'spicy_18', topic: 'spi.stalled-scene', family: 'roleplay', format: 'choice', shuffle: true,
    question: 'When a roleplay stalls, what rescues it?',
    options: ['A break in character and a laugh', 'A twist from my partner', 'A silence that does the work', 'A skip to the part I wanted'],
  },
  // ---- communication (2) ----
  {
    id: 'spi-211', category: 'spicy_18', topic: 'spi.close-signal', family: 'communication', format: 'choice', shuffle: true,
    question: 'How do I want my partner to tell me they are about to finish?',
    options: ['A word in my ear', 'A change in their breathing', 'A squeeze of my hand', 'No warning, I like finding out'],
  },
  {
    id: 'spi-212', category: 'spicy_18', topic: 'spi.one-question', family: 'communication', format: 'scenario', shuffle: true,
    title: 'One Question',
    description: 'For one night you may ask your partner a single question about their sex life, past, present or imagined, and the answer has to be completely truthful. Everything depends on how you spend it: on a detail, a first, a regret or a secret.',
    question: 'Which would I spend my one question on?',
    options: ['What they think about most', 'The best night of their life, in detail', 'Something they have never told anyone', 'What they would change about us'],
    starter: 'Ask me yours, and I will answer straight.',
  },
  // ---- dirty-talk (1) ----
  {
    id: 'spi-213', category: 'spicy_18', topic: 'spi.talker-or-listener', family: 'dirty-talk', format: 'choice', shuffle: true,
    question: 'In dirty talk, am I more likely to talk or to listen?',
    options: ['Talk, with a steady stream of it', 'Listen, I would rather be told', 'Trade lines back and forth', 'Neither, it makes me laugh'],
  },
  // ---- long-distance (3) ----
  {
    id: 'spi-214', category: 'spicy_18', topic: 'spi.read-aloud', family: 'long-distance', format: 'choice', shuffle: true,
    question: 'What would I want read aloud to me over a call?',
    options: ['A steamy page from a book we both know', 'Something my partner wrote for me', 'Messages we sent each other months ago', 'A list of what they plan for the visit'],
  },
  {
    id: 'spi-215', category: 'spicy_18', topic: 'spi.directed-on-camera', family: 'long-distance', format: 'scenario', shuffle: false,
    title: 'The Director',
    description: 'A video call in which one of you directs and the other follows. The director sets the pace from a screen, naming each step and watching it carried out. The one on camera cannot see what is coming and has nothing to do but listen.',
    question: 'How appealing is being directed over a video call?',
    options: SCALE,
  },
  {
    id: 'spi-216', category: 'spicy_18', topic: 'spi.scheduled-message', family: 'long-distance', format: 'scenario', shuffle: true,
    title: 'The Scheduled Message',
    description: 'A message written a week ago and set to arrive at a time only the sender knows. It lands in the middle of a meeting, on a train, at a till or in the dark before sleep, and nothing warns you it is coming.',
    question: 'When would I schedule a suggestive message to land on my partner?',
    options: ['In the middle of a meeting', 'On the way home', 'As I walk through my door', 'Just before sleep'],
    starter: 'When would you schedule yours for me?',
  },
  // ---- erotic-games (2) ----
  {
    id: 'spi-217', category: 'spicy_18', topic: 'spi.lost-on-purpose', family: 'erotic-games', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: lost a game on purpose to get the forfeit.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'spi-218', category: 'spicy_18', topic: 'spi.bingo-card', family: 'erotic-games', format: 'scenario', shuffle: true,
    title: 'Bingo',
    description: 'A bingo card of twenty-five squares, each marked with something to try, wear or say. Numbers are called, squares are ticked, and a full line wins a prize chosen in advance. The middle square is the free space, and whatever is written in it counts as already done.',
    question: 'What would I want written in the free square?',
    options: ['An outfit for one of us', 'A line to say out loud', 'A toy to use', 'Something I am too shy to name'],
    starter: 'Fill in one square now.',
  },
  // ---- chemistry (3) ----
  {
    id: 'spi-219', category: 'spicy_18', topic: 'spi.testing-the-signal', family: 'chemistry', format: 'choice', shuffle: true,
    question: 'When I want to know whether the attraction is mutual, what do I try first?',
    options: ['Eye contact held a beat longer', 'A touch on the arm mid-sentence', 'A remark with a double meaning', 'A wait to see who moves first'],
  },
  {
    id: 'spi-220', category: 'spicy_18', topic: 'spi.the-key-card', family: 'chemistry', format: 'scenario', shuffle: true,
    title: 'The Key Card',
    description: 'A hotel corridor at midnight, a door at the far end and a key card that refuses to work. The person who walked you here, and whose attention you have felt all evening, is standing close behind you while you try it for the fourth time.',
    question: 'What do I want them to do while the key card fails?',
    options: ['Stand close enough for me to feel them', 'Say my name, quietly', 'Take over and try the card themselves', 'Do nothing and let the wait work'],
    starter: 'Whose door is it?',
  },
  {
    id: 'spi-221', category: 'spicy_18', topic: 'spi.where-chemistry-lands', family: 'chemistry', format: 'choice', shuffle: true,
    question: 'Where do I feel chemistry first in my body?',
    options: ['A drop in my stomach', 'Heat in my face', 'A hum in my hands', 'A strange calm'],
  },
  // ---- experiences (2) ----
  {
    id: 'spi-222', category: 'spicy_18', topic: 'spi.courier-at-the-door', family: 'experiences', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: answered the door to a courier while still flushed from sex.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'spi-223', category: 'spicy_18', topic: 'spi.surprised-by-myself', family: 'experiences', format: 'choice', shuffle: true,
    question: 'What surprised me most about myself with a new partner?',
    options: ['How loud I was', 'How shy I turned out to be', 'How bossy I became', 'How much I laughed'],
    starter: 'What surprised you about me?',
  },
  // ---- novelty (2) ----
  {
    id: 'spi-224', category: 'spicy_18', topic: 'spi.how-many-new-things', family: 'novelty', format: 'choice', shuffle: true,
    question: 'How much of a night do I want to be new?',
    options: ['One thing, given proper time', 'Two or three small things', 'Something new every few minutes', 'An entire night of firsts'],
  },
  {
    id: 'spi-225', category: 'spicy_18', topic: 'spi.the-scorecard', family: 'novelty', format: 'scenario', shuffle: true,
    title: 'The Scorecard',
    description: 'A new idea gets one trial. Afterwards each of you writes a score from one to ten on a slip of paper, folds it and hands it over, and the two slips are opened together. Nothing is discussed until both have been read.',
    question: 'What would I mark down most on a first attempt at something new?',
    options: ['The idea, which sounded better than it felt', 'The timing', 'The setup and props', 'My own nerves'],
    starter: 'What score would you give the last new thing?',
  },
  // ---- confidence (2) ----
  {
    id: 'spi-226', category: 'spicy_18', topic: 'spi.first-undressing', family: 'confidence', format: 'scenario', shuffle: true,
    title: 'The First Undressing',
    description: 'The first time clothes come off with someone new, the order in which it happens matters more than anyone admits. Together, one at a time, in the light, under the covers: each arrangement changes what you see of the other and what they see of you.',
    question: 'How do I want undressing to go the first time with someone new?',
    options: ['Both at once and fast', 'Me first, to get it over with', 'My partner first, so I can watch', 'Slowly, each undressing the other', 'Under the covers, out of sight'],
    starter: 'Which of those did we have?',
  },
  {
    id: 'spi-227', category: 'spicy_18', topic: 'spi.self-conscious-fix', family: 'confidence', format: 'choice', shuffle: true,
    question: 'When I feel self-conscious in the middle of sex, what do I do about it?',
    options: ['Make a joke', 'Pull the sheet over myself', 'Change position', 'Say so out loud'],
  },
  // ---- change-over-time (2) ----
  {
    id: 'spi-228', category: 'spicy_18', topic: 'spi.wanting-first', family: 'change-over-time', format: 'choice', shuffle: true,
    question: 'Does my desire arrive before we start touching, or once we are already at it?',
    options: ['Before, as an urge I act on', 'Once we are already touching', 'It depends on how the week has gone', 'It used to be the first and is now the second'],
  },
  {
    id: 'spi-229', category: 'spicy_18', topic: 'spi.what-improved', family: 'change-over-time', format: 'choice', shuffle: true,
    question: 'What has improved most in my sex life over the years?',
    options: ['Knowing my own body', 'Letting myself be looked at', 'Making time for it', 'Choosing who I do it with'],
  },
  // ---- turn-ons (2) ----
  {
    id: 'spi-230', category: 'spicy_18', topic: 'spi.where-the-eye-goes', family: 'turn-ons', format: 'choice', shuffle: true,
    question: 'When my partner is getting dressed, where does my eye go?',
    options: ['The back of their neck', 'Their collarbone', 'Their hips', 'The backs of their knees'],
  },
  {
    id: 'spi-231', category: 'spicy_18', topic: 'spi.way-of-moving', family: 'turn-ons', format: 'choice', shuffle: true,
    question: 'Which way of moving is hardest for me to ignore in a partner?',
    options: ['The way they walk into a room', 'How they use their hands when they talk', 'The way they dance', 'Stretching after waking up'],
  },
  // ---- compatibility (3) ----
  {
    id: 'spi-232', category: 'spicy_18', topic: 'spi.ideal-week', family: 'compatibility', format: 'choice', shuffle: true,
    question: 'In an ideal week, how often would I have sex?',
    options: ['Every day', 'Three or four times', 'Once or twice', 'Whenever the mood arrives'],
    starter: 'Which night of that week would you pick?',
  },
  {
    id: 'spi-233', category: 'spicy_18', topic: 'spi.try-once', family: 'compatibility', format: 'choice', shuffle: true,
    question: 'Which would I be curious enough to try once, just to see my partner\'s reaction?',
    options: ['A toy', 'A costume', 'A role to play', 'A new kind of dirty talk'],
  },
  {
    id: 'spi-234', category: 'spicy_18', topic: 'spi.different-speeds', family: 'compatibility', format: 'scenario', shuffle: true,
    title: 'Different Speeds',
    description: 'One of you is ready within minutes, and the other needs a long, slow build. Together they leave one person waiting while the other has long since arrived. The fix is some arrangement of order, pace and patience, and it has to be worked out by the two people who are actually in the bed.',
    question: 'When one of us gets there much faster, how do I want it handled?',
    options: ['The faster one takes the first turn, then waits', 'The slower one leads from the start', 'We start apart and meet in the middle', 'We stop worrying about order and let it fall where it does'],
  },
  // ---- masturbation (1) ----
  {
    id: 'spi-235', category: 'spicy_18', topic: 'spi.solo-time-rises', family: 'masturbation', format: 'choice', shuffle: true,
    question: 'When does my solo time go up?',
    options: ['Weeks when we have had little sex', 'Weeks when we have had plenty', 'When we are apart', 'When I am stressed'],
  },
  // ---- being-watched (1) ----
  {
    id: 'spi-236', category: 'spicy_18', topic: 'spi.while-i-dress', family: 'being-watched', format: 'scenario', shuffle: true,
    title: 'While I Dress',
    description: 'Someone sits on the bed with a cup of tea and watches you choose what to wear: the underwear, the shirt, the buttons done up one at a time. Nothing is said and nothing is asked. A routine this ordinary becomes a performance the moment somebody is paying attention.',
    question: 'How would I want to be watched while I get dressed?',
    options: ['In total silence', 'With a running commentary', 'While I pretend not to have noticed', 'I would rather dress in private'],
  },
  // ---- oral-sex (1) ----
  {
    id: 'spi-237', category: 'spicy_18', topic: 'spi.heard-while-giving', family: 'oral-sex', format: 'choice', shuffle: true,
    question: 'While giving oral sex, what do I most want to hear from my partner?',
    options: ['Sounds, not words', 'Directions', 'Praise', 'A description of how it feels'],
  },
  // ---- positions (1) ----
  {
    id: 'spi-238', category: 'spicy_18', topic: 'spi.wondering-about-a-position', family: 'positions', format: 'choice', shuffle: true,
    question: 'Which position have I never tried but keep thinking about?',
    options: ['One that needs furniture', 'One that needs more flexibility than I have', 'One standing up', 'One that is mostly eye contact'],
  },
  // ---- sex-toys (2) ----
  {
    id: 'spi-239', category: 'spicy_18', topic: 'spi.toy-in-the-suitcase', family: 'sex-toys', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: packed a sex toy for a trip and spent the journey worried about the bag.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'spi-240', category: 'spicy_18', topic: 'spi.the-remote', family: 'sex-toys', format: 'scenario', shuffle: false,
    title: 'The Remote',
    description: 'A toy worn or held by one of you, with the remote in the other\'s hand. The one in control sits across the room with a film on and a straight face, and the one using it gets no warning when the setting changes.',
    question: 'How appealing is my partner holding the remote to a toy I am using?',
    options: SCALE,
  },
  // ---- edging (1) ----
  {
    id: 'spi-241', category: 'spicy_18', topic: 'spi.what-breaks-me', family: 'edging', format: 'choice', shuffle: true,
    question: 'What breaks my self-control first when I am being teased?',
    options: ['A whisper', 'A touch that avoids the obvious place', 'A pause with no explanation', 'Being told to wait'],
  },
  // ---- orgasm (2) ----
  {
    id: 'spi-242', category: 'spicy_18', topic: 'spi.how-many', family: 'orgasm', format: 'choice', shuffle: true,
    question: 'How many orgasms do I want in a night?',
    options: ['One, then I am done', 'One each, then we stop', 'Several, with a rest between', 'As many as the night allows'],
  },
  {
    id: 'spi-243', category: 'spicy_18', topic: 'spi.hands-at-the-finish', family: 'orgasm', format: 'choice', shuffle: true,
    question: 'When I finish, what do my hands do?',
    options: ['Grip the sheets', 'Hold on to my partner', 'Cover my face', 'Whatever is nearest'],
  },
  // ---- power-exchange (1) ----
  {
    id: 'spi-244', category: 'spicy_18', topic: 'spi.the-count', family: 'power-exchange', format: 'scenario', shuffle: false,
    title: 'The Count',
    description: 'One of you counts out loud, slowly, and the other matches every beat. The count can speed up, stall or stop altogether. Whoever holds the count holds the pace, and the other has only the numbers to go on.',
    question: 'How appealing is having my partner set the pace by counting aloud?',
    options: SCALE,
  },
  // ---- sensory (1) ----
  {
    id: 'spi-245', category: 'spicy_18', topic: 'spi.the-tasting', family: 'sensory', format: 'scenario', shuffle: true,
    title: 'The Tasting',
    description: 'Blindfolded, with a plate prepared out of sight: something cold, something sweet, something that takes a moment to place. A partner puts each piece to your lips, and every other sense gets louder once sight is gone.',
    question: 'What would I most want to taste blindfolded?',
    options: ['Ripe fruit', 'Dark chocolate', 'Something straight from the freezer', 'Warm honey'],
  },
  // ---- striptease (1) ----
  {
    id: 'spi-246', category: 'spicy_18', topic: 'spi.hourly-rule', family: 'striptease', format: 'scenario', shuffle: true,
    title: 'The Hourly Rule',
    description: 'An afternoon indoors with one rule: on the hour, whoever lost the last game takes off one item of clothing. The games are small, the stakes are fixed, and the room gets warmer as the layers come off.',
    question: 'How would I play the hourly forfeit?',
    options: ['Taking it off in one go, with no ceremony', 'Turning every item into a show', 'Stalling, with extra layers', 'Plotting to make my partner lose'],
  },
  // ---- location (1) ----
  {
    id: 'spi-247', category: 'spicy_18', topic: 'spi.room-by-room', family: 'location', format: 'scenario', shuffle: true,
    title: 'Room by Room',
    description: 'Walk through your place in your head, room by room, ticking off where sex has happened. The bedroom is the easy one, and the sofa and the shower usually follow. The interesting part is which room is still without a tick.',
    question: 'Which room at my place is still unused for sex?',
    options: ['The hallway', 'The bathroom', 'The spare room', 'The stairs', 'None, every room has been used'],
  },
  // ---- timing (1) ----
  {
    id: 'spi-248', category: 'spicy_18', topic: 'spi.alarm-for-sex', family: 'timing', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: set an early alarm to fit sex in before work.',
    options: ['I have.', "I haven't."],
  },
  // ---- afterwards (1) ----
  {
    id: 'spi-249', category: 'spicy_18', topic: 'spi.the-clean-up', family: 'afterwards', format: 'scenario', shuffle: true,
    title: 'The Clean-Up',
    description: 'The practical part that never makes it into the story: towels, wipes, a damp patch on the sheet and the question of who deals with it. It can be planned for in advance, handled by whoever is nearest, or left until morning.',
    question: 'How do I deal with the mess afterwards?',
    options: ['A towel put down beforehand', 'Whoever is nearest sorts it out', 'We take turns being the one who does it', 'A shower first, and the sheets can wait'],
  },
  // ---- clothing (1) ----
  {
    id: 'spi-250', category: 'spicy_18', topic: 'spi.clothes-free-day', family: 'clothing', format: 'black_box', shuffle: false,
    question: 'Would I spend a whole day at home with my partner, neither of us wearing anything?',
    options: ['Yes', 'No'],
  },
];
