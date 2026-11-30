// SPICY 18+ bank, batch 1 (ids 031-085). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md (Spicy 18+ section). The pilot (spi-001..030) is frozen.
// 22 scenario, 23 choice, 8 Never Have I Ever, 2 hold breath, 0 black box (editorial refinement applied; see docs/AIRLOCK_SPICY_REFINEMENT_REVIEW.md).
// Voice: candid, playful, specific, non-graphic. No definitions, reassurance or erotic narrative; the consent screens carry that.
import { SPICY_SCALE } from '../../validate.js';

const SCALE = SPICY_SCALE;
export const SPICY_B01 = [
  // ---- preferences (3) ----
  {
    id: 'spi-031', category: 'spicy_18', topic: 'spi.pace-of-sex', family: 'preferences', format: 'choice', shuffle: true,
    question: 'Which pace would I choose if it were entirely up to me?',
    options: ['Slow and attentive from start to finish', 'Urgent from the first touch', 'Starting slowly and building to something urgent', 'Starting urgently and slowing right down'],
    starter: 'Which pace do we actually default to?',
  },
  {
    id: 'spi-032', category: 'spicy_18', topic: 'spi.touch-pressure', family: 'preferences', format: 'choice', shuffle: true,
    question: 'Once things are underway, how firmly do I like to be touched?',
    options: ['Light and teasing, barely there', 'Steady, medium pressure', 'Firm, with a real grip', 'Light at first, firmer as it builds'],
  },
  {
    id: 'spi-033', category: 'spicy_18', topic: 'spi.how-vocal', family: 'preferences', format: 'choice', shuffle: true,
    question: 'During sex, how vocal am I?',
    options: ['Quiet, mostly breath', 'A few sounds that I do not plan', 'Openly vocal, and I want to be heard', 'Louder or quieter depending on where we are'],
  },
  // ---- attraction (2) ----
  {
    id: 'spi-034', category: 'spicy_18', topic: 'spi.unplanned-first-night', family: 'attraction', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: ended a first date in bed after fully intending to go home alone.',
    options: ['I have.', "I haven't."],
    starter: 'What changed your mind?',
  },
  {
    id: 'spi-035', category: 'spicy_18', topic: 'spi.wanting-more', family: 'attraction', format: 'choice', shuffle: true,
    question: 'What makes me want someone the instant I see it?',
    options: ['Catching them watching me when they thought I had not noticed', 'Skin where it is usually covered: a collarbone, a wrist, the back of a knee', 'Seeing them flushed, warm and slightly undone', 'A low laugh and a look that lasts too long'],
  },
  // ---- initiation (2) ----
  {
    id: 'spi-036', category: 'spicy_18', topic: 'spi.private-signal', family: 'initiation', format: 'scenario', shuffle: true,
    title: 'The Signal',
    description: 'A private signal that means tonight: a lingering look, a hand placed low on the back, a particular text, or simply starting to undress. Nobody agrees on a signal in advance. It becomes the way you ask without asking.',
    question: 'What is my usual way of letting a partner know I want sex?',
    options: ['A look that lasts a beat too long', 'A hand on their back, hip or thigh', 'A message earlier in the day', 'Saying it plainly', 'Starting something physical and letting it build'],
    starter: 'What is the signal I send without realising?',
  },
  {
    id: 'spi-037', category: 'spicy_18', topic: 'spi.not-tonight', family: 'initiation', format: 'choice', shuffle: true,
    question: 'When my partner says not tonight, which reply would feel most respectful to me?',
    options: ['A warm thanks for being honest with me', 'A playful joke that lets us both laugh it off', 'A cuddle with no plans attached', 'A kiss that says it is completely fine'],
  },
  // ---- anticipation (3) ----
  {
    id: 'spi-038', category: 'spicy_18', topic: 'spi.day-of-waiting', family: 'anticipation', format: 'scenario', shuffle: true,
    title: 'A Day of Waiting',
    description: 'You agree over breakfast that nothing happens until the evening. All day the plan sits unspoken between you, kept alive by looks, hints and the occasional message sent from the other side of town.',
    question: 'How would I handle a day of agreed waiting before sex?',
    options: ['Teasing with looks and hints all day', 'Staying quiet and letting the tension build', 'Counting the hours, out loud', 'Giving in before the afternoon'],
    starter: 'What time would you crack?',
  },
  {
    id: 'spi-039', category: 'spicy_18', topic: 'spi.kiss-that-leads', family: 'anticipation', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'Which kiss would get me undressed fastest?',
    options: ['Slow, in a doorway, with a hand in my hair', 'Urgent, against a wall', 'Long and unhurried, in the dark', 'Stolen mid-sentence, without warning'],
  },
  {
    id: 'spi-040', category: 'spicy_18', topic: 'spi.after-interruption', family: 'anticipation', format: 'choice', shuffle: true,
    question: 'After an interruption, what gets me straight back in the mood?',
    options: ['A hand returning exactly where it stopped', 'A whispered promise of what happens next', 'Starting again from the first touch, slower than before', 'A dare to be back where we were within a minute'],
  },
  // ---- fantasy-vs-reality (2) ----
  {
    id: 'spi-041', category: 'spicy_18', topic: 'spi.fantasy-staged', family: 'fantasy-vs-reality', format: 'scenario', shuffle: true,
    title: 'Fantasy, Staged',
    description: 'A fantasy has a script in your head, with every line and angle in place. Acted out, it needs a real room, a real partner and real timing, and some parts of the script hold up better than others.',
    question: 'Which part of an acted-out fantasy has held up best for me?',
    options: ['The setting and props', 'The words we said', 'The roles we took', "My partner's reactions", 'I have never acted one out'],
    starter: 'Which fantasy would you stage first?',
  },
  {
    id: 'spi-042', category: 'spicy_18', topic: 'spi.staged-or-surprised', family: 'fantasy-vs-reality', format: 'choice', shuffle: true,
    question: 'Which would I rather have: my own fantasy staged exactly, or a surprise from my partner?',
    options: ['My exact fantasy, staged precisely', 'A surprise my partner invented', 'My fantasy with one detail changed by my partner', 'A bit of both in one night'],
  },
  // ---- roleplay (3) ----
  {
    id: 'spi-043', category: 'spicy_18', topic: 'spi.rivals', family: 'roleplay', format: 'scenario', shuffle: false,
    title: 'Rivals',
    description: 'Two adults in the same line of work, up for the same contract, neither willing to admit they like the other. The scene opens with a handshake that lasts a second too long, and the sparring only stops when someone stops pretending.',
    question: 'How appealing is playing out a rivalry that turns into something else?',
    options: SCALE,
  },
  {
    id: 'spi-044', category: 'spicy_18', topic: 'spi.warm-bunk', family: 'roleplay', format: 'choice', shuffle: true,
    question: 'Aboard the ship, with one bunk shared across opposite shifts, what would I do on climbing into sheets still warm from my partner?',
    options: ['Breathe it in and take my time settling', 'Leave a note on the pillow for the end of their shift', 'Set an alarm to wake at the exact moment they climb in', 'Stay awake so I am there when they come off shift'],
  },
  {
    id: 'spi-045', category: 'spicy_18', topic: 'spi.first-night-replay', family: 'roleplay', format: 'scenario', shuffle: true,
    title: 'First Night, Replayed',
    description: 'Play out a first night with someone, either one that really happened or one you have only imagined: the nerves, the lines you rehearsed, the moment someone finally says yes. Everyone knows how it ends, which changes what you do with the beginning.',
    question: 'Which first night would I most want to play out?',
    options: ['One I really had, mistakes included', 'The way I wish one of mine had gone', 'An invented one, with new names', 'I would rather not replay one'],
  },
  // ---- communication (3) ----
  {
    id: 'spi-046', category: 'spicy_18', topic: 'spi.where-we-talk', family: 'communication', format: 'choice', shuffle: true,
    question: 'Where would I finally say what I really want in bed?',
    options: ['Whispered into the dark, in the middle of being touched', 'In a message sent while we are apart', 'On a note left where only they would find it', 'Out loud over dinner, holding eye contact'],
  },
  {
    id: 'spi-047', category: 'spicy_18', topic: 'spi.feedback-style', family: 'communication', format: 'choice', shuffle: true,
    question: 'Which kind of feedback in bed would turn me on most?',
    options: ['A detailed account of what they loved, right afterwards', 'A low request for more of one particular thing', 'Being told, in the moment, exactly what to do next', 'No words at all, only how their body answers'],
  },
  {
    id: 'spi-048', category: 'spicy_18', topic: 'spi.said-it-by-text', family: 'communication', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: brought up a sexual topic over text because I could not say it out loud.',
    options: ['I have.', "I haven't."],
  },
  // ---- dirty-talk (1) ----
  {
    id: 'spi-049', category: 'spicy_18', topic: 'spi.dirty-talk', family: 'dirty-talk', format: 'scenario', shuffle: true,
    title: 'Dirty Talk',
    description: 'Praise for what you are doing, instructions for what comes next, a description of what is about to happen, or a low, explicit commentary. Words need no hands, and the same sentence lands completely differently in a different voice.',
    question: 'Which kind of talk do I most like to hear in bed?',
    options: ['Praise for what I am doing', 'Instructions on what to do next', 'A description of what is about to happen', 'A low, explicit commentary', 'None of these, I prefer quiet'],
    starter: 'What is one phrase you would like to hear more than once?',
  },
  // ---- long-distance (3) ----
  {
    id: 'spi-050', category: 'spicy_18', topic: 'spi.week-before-a-visit', family: 'long-distance', format: 'scenario', shuffle: true,
    title: 'The Week Before a Visit',
    description: 'Your partner is a flight away, and the last few days before a visit put an extra charge on every call and message. You can build it on purpose, say everything out loud, or leave it all unsaid until the door opens.',
    question: 'In the days before a visit, what do I do with the tension?',
    options: ['Turning every call into a countdown with a flirtatious edge', 'Saying exactly what I plan to do on arrival', 'Keeping quiet so the first night is a surprise', 'Arranging one long call the night before'],
  },
  {
    id: 'spi-051', category: 'spicy_18', topic: 'spi.first-hour-back', family: 'long-distance', format: 'scenario', shuffle: true,
    title: 'The First Hour Back',
    description: 'The door closes behind you after weeks apart. You are tired, hungry and a little shy, and everything you described over messages is suddenly standing in the room. The first hour sets the pace for the rest of the visit.',
    question: 'What do I want from the first hour of a reunion after weeks apart?',
    options: ['Straight to bed, and talk later', 'A meal and a catch-up, then bed', 'A shower and a little time to myself first', 'A playful dare to break the ice'],
  },
  {
    id: 'spi-052', category: 'spicy_18', topic: 'spi.photo-regret', family: 'long-distance', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: sent an intimate photo and spent the next minute wishing I could take it back.',
    options: ['I have.', "I haven't."],
  },
  // ---- erotic-games (2) ----
  {
    id: 'spi-053', category: 'spicy_18', topic: 'spi.the-jar', family: 'erotic-games', format: 'scenario', shuffle: true,
    title: 'The Jar',
    description: 'A jar of folded slips, each holding one idea written by one of you. Draw one at the start of the night and the whole evening bends around it. Both of you write slips, fold them and shuffle them together, so nobody knows whose idea is coming.',
    question: 'Which kind of idea would I most want to draw from the jar?',
    options: ['A position or place to try', 'Something to give or receive', 'A role to play for the night', 'A challenge with a time limit'],
    starter: 'Write the first slip, out loud.',
  },
  {
    id: 'spi-054', category: 'spicy_18', topic: 'spi.two-truths-and-a-fantasy', family: 'erotic-games', format: 'scenario', shuffle: false,
    title: 'Two Truths and a Fantasy',
    description: 'Each of you states three things: two that have happened and one that never has, though you have thought about it. The other has to work out which is the fantasy, and every answer opens a follow-up question.',
    question: 'How appealing is it to play two truths and a fantasy with my partner?',
    options: SCALE,
  },
  // ---- chemistry (2) ----
  {
    id: 'spi-055', category: 'spicy_18', topic: 'spi.sign-they-want-me', family: 'chemistry', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'Which move from someone would get a yes out of me tonight?',
    options: ['A fingertip along my jaw before a word is said', 'Their mouth at my ear, low, saying what they have in mind', 'A hand at the small of my back, steering me out of the room', 'The words come with me, and nothing else'],
  },
  {
    id: 'spi-056', category: 'spicy_18', topic: 'spi.where-the-charge-peaks', family: 'chemistry', format: 'choice', shuffle: true,
    question: 'Which setting makes sexual chemistry hit me hardest?',
    options: ['A crowded room where we cannot touch', 'A quiet room where we can', 'Side by side in a car', 'An argument that turns into something else'],
    starter: 'Name the last time that setting got you.',
  },
  // ---- experiences (3) ----
  {
    id: 'spi-057', category: 'spicy_18', topic: 'spi.laughing-fit', family: 'experiences', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: laughed so hard during sex that we had to stop.',
    options: ['I have.', "I haven't."],
    starter: 'Tell me the story.',
  },
  {
    id: 'spi-058', category: 'spicy_18', topic: 'spi.overstated-experience', family: 'experiences', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: let a partner believe I had more sexual experience than I did.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'spi-059', category: 'spicy_18', topic: 'spi.most-memorable-night', family: 'experiences', format: 'choice', shuffle: true,
    question: 'What made my most memorable night impossible to forget?',
    options: ['Being wanted so badly that nothing else existed', 'Saying yes to something I had never said yes to', 'Someone I had wanted for years finally happening', 'Hours that vanished until the sun came up'],
  },
  // ---- novelty (2) ----
  {
    id: 'spi-060', category: 'spicy_18', topic: 'spi.breaking-a-routine', family: 'novelty', format: 'choice', shuffle: true,
    question: 'Which routine in bed would I secretly love to see broken?',
    options: ['Who always makes the first move', 'The same few positions in the same order', 'Always the same room', 'Stopping the moment one of us finishes'],
  },
  {
    id: 'spi-061', category: 'spicy_18', topic: 'spi.dream-recreated', family: 'novelty', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: woken from a sex dream so vivid that I tried to recreate it.',
    options: ['I have.', "I haven't."],
  },
  // ---- confidence (2) ----
  {
    id: 'spi-062', category: 'spicy_18', topic: 'spi.avoided-position', family: 'confidence', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: steered away from a position because I felt self-conscious in it.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'spi-063', category: 'spicy_18', topic: 'spi.after-a-long-gap', family: 'confidence', format: 'scenario', shuffle: true,
    title: 'After a Long Gap',
    description: 'Imagine a long gap since the last time: months, maybe years, with the wanting building the whole way. Now the door is closed, the nerves and the hunger arrive together, and someone has to be first to touch.',
    question: 'After a long gap, what would I do first?',
    options: ['Say out loud how long I have been wanting this', 'Take the lead and stop thinking', 'Hand over control and let myself be taken', 'Start slowly, then lose all patience'],
  },
  // ---- change-over-time (2) ----
  {
    id: 'spi-064', category: 'spicy_18', topic: 'spi.matters-less-now', family: 'change-over-time', format: 'choice', shuffle: true,
    question: 'What matters less to me in sex than it used to?',
    options: ['How long it lasts', 'Looking a certain way', 'Having an orgasm every time', 'Getting everything right'],
  },
  {
    id: 'spi-065', category: 'spicy_18', topic: 'spi.late-arrival', family: 'change-over-time', format: 'choice', shuffle: true,
    question: 'What did I only start wanting in the last few years?',
    options: ['A particular kind of touch', 'A role or scene to play', 'A toy or other object', 'A change of setting', 'Nothing new has arrived'],
  },
  // ---- turn-ons (2) ----
  {
    id: 'spi-066', category: 'spicy_18', topic: 'spi.ordinary-sight', family: 'turn-ons', format: 'scenario', shuffle: true,
    title: 'An Ordinary Sight',
    description: 'Nothing sexual is happening. Someone is driving, cooking or lifting something heavy, hands busy, attention elsewhere and entirely unaware of the effect they are having. And yet the thought arrives, unasked and entirely inconvenient.',
    question: 'Which ordinary sight makes me want to drag someone to bed?',
    options: ['Sleeves pushed up and forearms working', 'Wet hair, bare shoulders and a towel', 'Hands steady on a steering wheel, in no hurry', 'Someone bending down to pick something up'],
  },
  {
    id: 'spi-067', category: 'spicy_18', topic: 'spi.sound-that-works', family: 'turn-ons', format: 'choice', shuffle: true,
    question: 'Which sound does the most for me?',
    options: ['A low voice close to my ear', 'A sharp intake of breath', 'My name said a particular way', 'A laugh in the middle of everything'],
  },
  // ---- compatibility (2) ----
  {
    id: 'spi-068', category: 'spicy_18', topic: 'spi.admission-that-lands', family: 'compatibility', format: 'choice', shuffle: true,
    question: 'Which admission from my partner would turn me on most?',
    options: ['That there is a fantasy they have never told anyone', 'That they think about me when they are alone', 'That they have been planning something for weeks', 'That there is one thing they are desperate for me to try'],
  },
  {
    id: 'spi-069', category: 'spicy_18', topic: 'spi.comparing-lists', family: 'compatibility', format: 'choice', shuffle: true,
    question: 'If my partner and I each filled in a yes, no, maybe list, which section would I fill in first?',
    options: ['The yes column, starting with the boldest thing', 'The maybe column, where the interesting ones hide', 'The no column, to get the limits out of the way', 'A fourth column for things I have never dared to say'],
  },
  // ---- masturbation (1) ----
  {
    id: 'spi-070', category: 'spicy_18', topic: 'spi.solo-versus-partnered', family: 'masturbation', format: 'choice', shuffle: true,
    question: 'How does what I want alone compare with what I want with a partner?',
    options: ['They are almost the same', 'Alone is faster and more direct', 'Alone is where I try ideas I have shared with nobody', 'They hardly overlap'],
  },
  // ---- mutual-masturbation (1) ----
  {
    id: 'spi-071', category: 'spicy_18', topic: 'spi.hold-out-contest', family: 'mutual-masturbation', format: 'scenario', shuffle: true,
    title: 'The Hold-Out Contest',
    description: "Side by side, hands only, and the first to finish loses. Talking, teasing and breaking the other's concentration are all allowed. It is a contest of control rather than speed, with a forfeit for whoever gives way.",
    question: 'How would I fare in a hold-out contest with my partner?',
    options: ['I would win on discipline alone', 'I would lose within a minute and enjoy it', 'I would spend more effort distracting my partner than holding on', 'I would not want to turn it into a competition'],
    starter: 'Set the rules for our first round.',
  },
  // ---- being-watched (1) ----
  {
    id: 'spi-072', category: 'spicy_18', topic: 'spi.the-mirror', family: 'being-watched', format: 'scenario', shuffle: false,
    title: 'The Mirror',
    description: 'A full-length mirror placed where both of you can see yourselves and each other. It shows what you almost never see: how the two of you look from the outside, with nowhere to look away to.',
    question: 'How appealing is having a mirror in the room for sex?',
    options: SCALE,
  },
  // ---- oral-sex (1) ----
  {
    id: 'spi-073', category: 'spicy_18', topic: 'spi.the-long-version', family: 'oral-sex', format: 'scenario', shuffle: true,
    title: 'The Long Version',
    description: 'An unhurried session in which one partner only gives and the other only receives. What changes is the clock: a few minutes folded into a bigger evening, or a stretch with nothing else on the schedule.',
    question: 'When oral sex is the whole point, how long do I want it to last?',
    options: ['A few minutes, as one part of a longer evening', 'Ten or fifteen minutes', 'As long as the receiver wants', 'Close to an hour, with nothing else planned'],
  },
  // ---- positions (1) ----
  {
    id: 'spi-074', category: 'spicy_18', topic: 'spi.furniture', family: 'positions', format: 'scenario', shuffle: true,
    title: 'Furniture',
    description: 'A bed offers one height and one surface. A chair, a desk or the edge of a sofa brings height and leverage that make a different set of positions possible, and a few new ways for things to go wrong.',
    question: 'Which piece of furniture would I most want to use?',
    options: ['A sturdy desk or table', 'An armchair', 'The edge of the sofa', 'The floor, with cushions'],
    starter: 'Which one would you pick for us first?',
  },
  // ---- sex-toys (1) ----
  {
    id: 'spi-075', category: 'spicy_18', topic: 'spi.choosing-a-toy', family: 'sex-toys', format: 'scenario', shuffle: true,
    title: 'The Toy Pick',
    description: 'Forget who holds it and think only about the object. One kind teases quietly for an hour. Another takes over the whole evening within minutes. A third is built for two. The one you reach for first says plenty.',
    question: 'Which kind of toy would I most want brought into the room?',
    options: ['A small, quiet vibrator for slow teasing', 'A powerful wand that takes over everything', 'A blindfold and soft cuffs', 'Something designed for two to use at once'],
  },
  // ---- edging (1) ----
  {
    id: 'spi-076', category: 'spicy_18', topic: 'spi.no-touch-rule', family: 'edging', format: 'scenario', shuffle: false,
    title: 'The No-Touch Rule',
    description: 'An evening with one rule: look, talk and describe, but no touching until someone breaks it. The pressure builds from words and distance alone, and the interesting part is who gives in first.',
    question: 'How appealing is a no-touching rule for an evening?',
    options: SCALE,
  },
  // ---- orgasm (1) ----
  {
    id: 'spi-077', category: 'spicy_18', topic: 'spi.after-orgasm', family: 'orgasm', format: 'choice', shuffle: true,
    question: 'What do I want to happen after I have had an orgasm?',
    options: ['To keep going with my partner', 'A pause, then another round', 'To turn my attention to my partner', 'A minute alone to recover'],
  },
  // ---- power-exchange (2) ----
  {
    id: 'spi-078', category: 'spicy_18', topic: 'spi.rule-for-the-evening', family: 'power-exchange', format: 'scenario', shuffle: true,
    title: 'A Rule for the Evening',
    description: 'A rule agreed in advance and lasting only one evening: hands off until told, no speaking unless asked a question, or one person decides every move. It ends when the evening does, and the rule is the whole game.',
    question: 'Which temporary rule would I most like to try?',
    options: ['No touching until I am told I can', 'No talking unless I am asked a question', 'My partner deciding every move', 'Setting every move myself', 'None of these appeal to me'],
    starter: 'Choose the rule and the night.',
  },
  {
    id: 'spi-079', category: 'spicy_18', topic: 'spi.soft-restraint', family: 'power-exchange', format: 'scenario', shuffle: false,
    title: 'Soft Restraint',
    description: 'Wrists loosely tied with a scarf or held in soft cuffs, while the other partner decides what happens next. Being tied and doing the tying are very different pleasures, and each asks for a different kind of attention.',
    question: 'How appealing is being tied up lightly by my partner?',
    options: SCALE,
  },
  // ---- sensory (1) ----
  {
    id: 'spi-080', category: 'spicy_18', topic: 'spi.sound-play', family: 'sensory', format: 'scenario', shuffle: true,
    title: 'Sound Play',
    description: 'Headphones with one playlist, a whispered voice in your ear, or a silence so complete you can hear every breath. Sound is one of the few senses that can be turned all the way up or removed entirely.',
    question: 'In a sensory evening, how would I want sound handled?',
    options: ['Music loud enough to cover everything else', "My partner's voice in my ear and nothing else", 'Complete silence', 'A playlist I chose beforehand'],
  },
  // ---- striptease (1) ----
  {
    id: 'spi-081', category: 'spicy_18', topic: 'spi.private-show', family: 'striptease', format: 'scenario', shuffle: true,
    title: 'A Private Show',
    description: 'One of you sits and the other stands. There is music, a slow performance, and a rule that the audience may look but not touch until it ends. The performer sets the pace, and the audience sets nothing.',
    question: 'Which role in a private striptease would I rather play?',
    options: ['The performer', 'The audience', 'Both, taking turns', 'Neither'],
  },
  // ---- location (1) ----
  {
    id: 'spi-082', category: 'spicy_18', topic: 'spi.thin-walls', family: 'location', format: 'choice', shuffle: true,
    question: 'When the walls are thin, how do I handle staying quiet?',
    options: ['It adds to the thrill', 'It makes me tense, so I would rather wait', 'I plan around it with music and a pillow', 'I do not bother and hope for the best'],
  },
  // ---- timing (1) ----
  {
    id: 'spi-083', category: 'spicy_18', topic: 'spi.time-of-day', family: 'timing', format: 'choice', shuffle: true,
    question: 'If I could claim one hour of the day for sex, every day, which would it be?',
    options: ['Dawn, before the world is up', 'Lunchtime, while everyone else is working', 'The hour after work, before anything else gets a look in', 'After midnight, when nothing else matters'],
    starter: 'Is that the hour you actually get, or just the one you want?',
  },
  // ---- afterwards (1) ----
  {
    id: 'spi-084', category: 'spicy_18', topic: 'spi.after-sex', family: 'afterwards', format: 'choice', shuffle: true,
    question: 'What do I most want in the ten minutes after sex?',
    options: ['To hear which part was their favourite', 'To replay the best moments out loud, one by one', 'To hear what they want to do next time', 'Nothing said until my pulse settles'],
  },
  // ---- clothing (1) ----
  {
    id: 'spi-085', category: 'spicy_18', topic: 'spi.worn-all-day', family: 'clothing', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: worn something under my clothes all day because of what was planned for the evening.',
    options: ['I have.', "I haven't."],
  },
];
