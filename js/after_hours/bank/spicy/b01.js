// SPICY 18+ bank, batch 1 (ids 031-085). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md (Spicy 18+ section). The pilot (spi-001..030) is frozen.
// 23 scenario, 25 choice, 6 Never Have I Ever, 1 hold breath, 0 black box (see the plan: a Yes/No card needs a test change).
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
    id: 'spi-034', category: 'spicy_18', topic: 'spi.first-noticed', family: 'attraction', format: 'choice', shuffle: true,
    question: 'What do I notice first about someone I am attracted to?',
    options: ['Their smile', 'Their hands and forearms', 'The way they look at me', 'The way they carry themselves', 'Their sense of humour'],
    starter: 'What did you notice first about me?',
  },
  {
    id: 'spi-035', category: 'spicy_18', topic: 'spi.wanting-more', family: 'attraction', format: 'choice', shuffle: true,
    question: 'What makes me want someone more once I already know them well?',
    options: ['Watching them be excellent at something', 'Seeing them off guard and unselfconscious', 'Seeing them be generous with a stranger', 'Hearing them talk about something they love'],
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
    question: 'When my partner says not tonight, what do I want to happen next?',
    options: ['Agreeing a time for another night', 'A joke, then we move on', 'Nothing said, and I try again in my own time', 'A short talk about what is going on'],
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
    id: 'spi-039', category: 'spicy_18', topic: 'spi.planned-or-spontaneous', family: 'anticipation', format: 'choice', shuffle: true,
    question: 'How far ahead do I like sex to be planned?',
    options: ['A day or more, so I can look forward to it', 'A few hours, enough to build anticipation', 'Barely at all, I prefer it spontaneous', 'One planned night a week and spontaneous otherwise'],
  },
  {
    id: 'spi-040', category: 'spicy_18', topic: 'spi.after-interruption', family: 'anticipation', format: 'choice', shuffle: true,
    question: 'After an interruption, how quickly can I get back into the mood?',
    options: ['Straight away, picking up where we stopped', 'After a few minutes and a reset', 'Only by starting again from the beginning', 'Not tonight, the moment is gone'],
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
    id: 'spi-044', category: 'spicy_18', topic: 'spi.stranded-strangers', family: 'roleplay', format: 'scenario', shuffle: true,
    title: 'Stranded Strangers',
    description: 'You play two strangers stranded by a cancelled flight in a city neither of you knows. New names, new jobs, a long wait in the terminal, and a shared taxi that ends up outside one hotel.',
    question: 'Who would I want to be in the terminal?',
    options: ['The confident traveller who makes the first move', 'The reserved one who takes a while to warm up', 'The local who knows the city and takes charge', 'The one who is off the clock and a little reckless'],
    starter: 'Give me your character\'s name and job.',
  },
  {
    id: 'spi-045', category: 'spicy_18', topic: 'spi.first-night-replay', family: 'roleplay', format: 'scenario', shuffle: true,
    title: 'First Night, Replayed',
    description: 'Re-enact the night you first slept together, or invent one that never happened: the same nervous start, the lines you rehearsed, and the moment someone finally says yes. You already know how it ends, which changes what you do with the beginning.',
    question: 'Which version of a first night would I want to replay?',
    options: ['The way it really happened, mistakes included', 'The way I wish it had gone', 'A completely invented one, with new names', 'I would rather not replay one'],
  },
  // ---- communication (3) ----
  {
    id: 'spi-046', category: 'spicy_18', topic: 'spi.where-we-talk', family: 'communication', format: 'choice', shuffle: true,
    question: 'Where do I find it easiest to talk honestly about sex?',
    options: ['Lying in bed in the dark', 'Side by side, in a car or on a walk', 'Over text, where I can choose my words', 'Across a table, over a meal'],
  },
  {
    id: 'spi-047', category: 'spicy_18', topic: 'spi.feedback-style', family: 'communication', format: 'choice', shuffle: true,
    question: 'What kind of feedback about sex do I like best from a partner?',
    options: ['A specific thing they loved', 'A specific thing they would like more of', 'A question about what I want next time', 'Nothing in words, just their reaction'],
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
    question: 'Which sign tells me someone wants to sleep with me?',
    options: ['Eye contact that drops to my mouth', 'A touch that lingers', 'Questions that turn personal', 'An excuse to stay when the evening should be ending'],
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
    question: 'What set my most memorable night apart?',
    options: ['A setting I never expected', 'The amount of time we took', 'Someone I had wanted for a long time', 'Something I had never tried before'],
  },
  // ---- novelty (2) ----
  {
    id: 'spi-060', category: 'spicy_18', topic: 'spi.breaking-a-routine', family: 'novelty', format: 'choice', shuffle: true,
    question: 'When a routine in bed needs breaking, how do I want it done?',
    options: ['A direct suggestion from my partner', 'A change my partner makes without announcing it', 'A new place or setting', 'A planned experiment with an idea we agree on'],
  },
  {
    id: 'spi-061', category: 'spicy_18', topic: 'spi.only-fine-second-go', family: 'novelty', format: 'choice', shuffle: true,
    question: 'If something new turns out to be only fine, what do I do next?',
    options: ['Try it again before deciding', 'Drop it and move on', 'Change one detail and give it another go', 'Talk through what was missing'],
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
    description: 'A long gap since the last time, after a break-up, a demanding year or a relationship that went quiet. The first night back brings its own nerves about what has changed, what to say and who goes first.',
    question: 'After a long gap, how would I handle the first time?',
    options: ['Saying I am out of practice and laughing about it', 'Taking the lead to settle my own nerves', 'Asking my partner to lead', 'Keeping it simple and unambitious'],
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
    description: 'Nothing sexual is happening: a partner in the middle of a job, a drive or a chore, hands busy and attention somewhere else. And yet the thought arrives, unasked and entirely inconvenient.',
    question: 'Which ordinary sight is most likely to turn me on?',
    options: ['Someone completely absorbed in their work', 'A partner getting dressed or undressed', 'Someone driving with total confidence', 'A partner lifting or fixing something'],
  },
  {
    id: 'spi-067', category: 'spicy_18', topic: 'spi.sound-that-works', family: 'turn-ons', format: 'choice', shuffle: true,
    question: 'Which sound does the most for me?',
    options: ['A low voice close to my ear', 'A sharp intake of breath', 'My name said a particular way', 'A laugh in the middle of everything'],
  },
  // ---- compatibility (2) ----
  {
    id: 'spi-068', category: 'spicy_18', topic: 'spi.appetite-gap', family: 'compatibility', format: 'choice', shuffle: true,
    question: 'When one of us wants sex more often, how do I want it handled?',
    options: ['A rhythm we agree and plan around', 'A rule that whoever wants more starts things, and the other can say not tonight', 'Solo time for the one who wants more, on the nights we do not match', "A trade, my preference one night and my partner's the next"],
  },
  {
    id: 'spi-069', category: 'spicy_18', topic: 'spi.comparing-lists', family: 'compatibility', format: 'choice', shuffle: true,
    question: 'How would I want to compare sexual interests with a partner?',
    options: ['A shared list we each tick in private', 'A game where we only learn the matches', 'A conversation, one topic at a time', 'Letting it come up on its own'],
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
    starter: 'Which one have we already tried?',
  },
  // ---- sex-toys (1) ----
  {
    id: 'spi-075', category: 'spicy_18', topic: 'spi.choosing-a-toy', family: 'sex-toys', format: 'scenario', shuffle: true,
    title: 'Choosing a Toy',
    description: 'Browsing together, online or in a shop, with a basket that fills up as you each point at something. The choosing can be as much of the evening as the using, and it shows what each of you has been quietly curious about.',
    question: 'How would I want to choose a toy with my partner?',
    options: ['Browsing together and choosing jointly', 'Each picking one in secret, then revealing both', 'My partner choosing one as a surprise', 'Me choosing, with a veto for my partner'],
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
    question: 'When in the day do I most want sex?',
    options: ['First thing in the morning', 'Around midday', 'Early evening', 'Late at night'],
    starter: 'Is that the time you actually get, or just the time you want?',
  },
  // ---- afterwards (1) ----
  {
    id: 'spi-084', category: 'spicy_18', topic: 'spi.after-sex', family: 'afterwards', format: 'choice', shuffle: true,
    question: 'What do I want in the ten minutes after sex?',
    options: ['A shower', 'Something to eat', 'A frank debrief of what worked', 'Sleep, immediately'],
  },
  // ---- clothing (1) ----
  {
    id: 'spi-085', category: 'spicy_18', topic: 'spi.worn-all-day', family: 'clothing', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: worn something under my clothes all day because of what was planned for the evening.',
    options: ['I have.', "I haven't."],
  },
];
