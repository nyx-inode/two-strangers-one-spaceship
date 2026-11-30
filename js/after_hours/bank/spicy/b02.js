// SPICY 18+ bank, batch 2 (ids 086-140). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md (Spicy 18+ section). The pilot (spi-001..030) and batch 1 (spi-031..085) are frozen.
// 23 scenario, 21 choice, 7 Never Have I Ever, 3 hold breath, 1 black box (Yes/No only; mutual reveal). Editorial refinement applied; see docs/AIRLOCK_SPICY_REFINEMENT_REVIEW.md.
// Voice: candid, playful, specific, non-graphic. No definitions, reassurance or erotic narrative; the consent screens carry that.
import { SPICY_SCALE } from '../../validate.js';

const SCALE = SPICY_SCALE;
export const SPICY_B02 = [
  // ---- preferences (3) ----
  {
    id: 'spi-086', category: 'spicy_18', topic: 'spi.eye-contact', family: 'preferences', format: 'choice', shuffle: true,
    question: 'During sex, how much eye contact do I want?',
    options: ['Constant, and I want to hold it', 'In bursts, between everything else', 'Mostly at the start and the finish', 'As little as possible, I prefer my eyes closed'],
    starter: 'Where do you look when you are close?',
  },
  {
    id: 'spi-087', category: 'spicy_18', topic: 'spi.overlooked-places', family: 'preferences', format: 'scenario', shuffle: true,
    title: 'Overlooked Places',
    description: 'Most of the attention goes to the obvious places, while the back of the neck, the inner thighs, the base of the spine and the hollow below the ear wait their turn. Lips and breath there are slower and lighter than hands, and they can take over the whole evening.',
    question: 'Where would I most like to be kissed slowly that I rarely ask for?',
    options: ['The back of my neck', 'My inner thighs', 'The base of my spine', 'Just below my navel', 'Behind my ears'],
    starter: 'Which spot have I been missing, and for how long?',
  },
  {
    id: 'spi-088', category: 'spicy_18', topic: 'spi.sex-tone', family: 'preferences', format: 'choice', shuffle: true,
    question: 'What tone do I want sex to have most often?',
    options: ['Playful, with plenty of laughing', 'Serious and absorbed', 'Competitive, each trying to outdo the other', 'Hungry and a little wild'],
  },
  // ---- attraction (3) ----
  {
    id: 'spi-089', category: 'spicy_18', topic: 'spi.scent', family: 'attraction', format: 'scenario', shuffle: true,
    title: 'Scent',
    description: 'Scent bypasses opinion. A shirt left over a chair, a collar at the end of a long day, a coat that has been out in the cold: the nose registers someone before the eyes have finished the job.',
    question: 'On a partner, which scent does the most for me?',
    options: ['Clean skin straight from the shower', 'Their own warmth, with nothing added', 'A particular perfume or aftershave', 'Clothes they have worn all day', 'Cold air still on their skin'],
  },
  {
    id: 'spi-090', category: 'spicy_18', topic: 'spi.blush-thought', family: 'attraction', format: 'choice', shuffle: true,
    question: 'Which thought about my partner would I blush hardest to say out loud?',
    options: ['What I want their mouth to do', 'Words I would whisper if nobody else could hear', 'Exactly where I want their hands', 'A place I have imagined us together, in detail'],
  },
  {
    id: 'spi-091', category: 'spicy_18', topic: 'spi.wanted-or-wanting', family: 'attraction', format: 'choice', shuffle: true,
    question: 'Is it a bigger turn-on to be wanted, or to want someone badly?',
    options: ['Being wanted, and knowing it', 'Wanting someone and not being sure it is returned', 'Both at once, with nobody holding back', 'Neither, it depends who it is'],
  },
  // ---- initiation (3) ----
  {
    id: 'spi-092', category: 'spicy_18', topic: 'spi.missed-the-signal', family: 'initiation', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: missed an obvious invitation to bed and replayed it in my head for days.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'spi-093', category: 'spicy_18', topic: 'spi.first-move', family: 'initiation', format: 'scenario', shuffle: true,
    title: 'The First Move',
    description: 'The meal is cleared, the lights are low, and someone is about to make the first move. When it comes changes what it means: at the door it is hunger, over dessert it is a promise, and late at night it is a surprise.',
    question: 'When do I most want the first move to come?',
    options: ['The second the door closes, before any greeting', 'Mid-dinner, as a hand and a promise', 'Late, when I had almost given up hoping', 'Out of nowhere, in the middle of something ordinary'],
    starter: 'When was the last time the timing was perfect?',
  },
  {
    id: 'spi-094', category: 'spicy_18', topic: 'spi.asleep-mid-seduction', family: 'initiation', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: fallen asleep in the middle of being seduced.',
    options: ['I have.', "I haven't."],
    starter: 'Who woke up first?',
  },
  // ---- anticipation (2) ----
  {
    id: 'spi-095', category: 'spicy_18', topic: 'spi.hour-before', family: 'anticipation', format: 'scenario', shuffle: true,
    title: 'The Hour Before',
    description: 'One hour until the door opens, and the evening has been settled between you without a word. Enough time for a shower, a message, a change of clothes or a very long look in the mirror.',
    question: 'With one hour before my partner arrives and the night already understood, what do I do?',
    options: ['Shower slowly and choose what they will see first', 'Send a message that says exactly what I plan to do', 'Clear away anything that could interrupt, then wait', 'Wait in almost nothing, as if the door might open early'],
  },
  {
    id: 'spi-096', category: 'spicy_18', topic: 'spi.left-early', family: 'anticipation', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: made my excuses and left a party early because of what I wanted to do at home.',
    options: ['I have.', "I haven't."],
  },
  // ---- fantasy-vs-reality (2) ----
  {
    id: 'spi-097', category: 'spicy_18', topic: 'spi.fantasy-stays-fantasy', family: 'fantasy-vs-reality', format: 'choice', shuffle: true,
    question: 'Why does a fantasy of mine stay a fantasy?',
    options: ['The logistics would ruin it', 'It only works because it cannot happen', 'I would worry the real version would let it down', 'It does not, I would try any of them'],
  },
  {
    id: 'spi-098', category: 'spicy_18', topic: 'spi.fantasy-cast', family: 'fantasy-vs-reality', format: 'scenario', shuffle: true,
    title: 'The Cast',
    description: 'A fantasy needs a cast. Sometimes the other part belongs to your partner, sometimes to a stranger invented for the occasion, and sometimes nobody is cast at all and the scene does all the work.',
    question: 'Who plays the other part in my fantasies?',
    options: ['My partner, almost every time', 'A stranger I have made up', 'Nobody in particular, the scene matters more', 'It changes with my mood'],
    starter: 'Would you want to be cast in mine?',
  },
  // ---- roleplay (3) ----
  {
    id: 'spi-099', category: 'spicy_18', topic: 'spi.committing-to-character', family: 'roleplay', format: 'choice', shuffle: true,
    question: 'In a roleplay, what would I need to feel like someone else?',
    options: ['Just a new name', 'A different voice and way of moving', 'A costume or props', 'An evening spent entirely in character'],
  },
  {
    id: 'spi-100', category: 'spicy_18', topic: 'spi.comms-only', family: 'roleplay', format: 'scenario', shuffle: true,
    title: 'Comms Only',
    description: 'You play two crew on the same long mission who have only ever spoken over comms, each knowing the other\'s voice by heart. Now the shift rota puts you in the same cabin for the first time, the hatch closed and the ship gone quiet.',
    question: 'In the cabin, what would I do first?',
    options: ['Say their call sign the way I say it over comms', 'Stand very close and say nothing', 'Tell them exactly what that voice has been making me think', 'Cross the cabin and close the distance in three steps'],
  },
  {
    id: 'spi-101', category: 'spicy_18', topic: 'spi.the-neighbours', family: 'roleplay', format: 'scenario', shuffle: true,
    title: 'The Neighbours',
    description: 'Two neighbours have nodded in the corridor for a year and never said more than good morning. Then a parcel lands at the wrong door, there is a knock, and the first real conversation happens on the doormat.',
    question: 'On the doormat, what would I do?',
    options: ['Hold the parcel back and make them ask for it twice', 'Open the door in whatever I was wearing and not mention it', 'Say the thing I have been rehearsing for months', 'Invite them in before they finish apologising'],
    starter: "What is my character's name, and what is the pretext?",
  },
  // ---- communication (2) ----
  {
    id: 'spi-102', category: 'spicy_18', topic: 'spi.steering-mid-sex', family: 'communication', format: 'choice', shuffle: true,
    question: 'If something is not working in the middle of sex, what would I do?',
    options: ["Move my partner's hand or body to where I want it", 'Say it in a few quiet words', 'Change position and reset', 'Say nothing and hope it corrects itself'],
  },
  {
    id: 'spi-103', category: 'spicy_18', topic: 'spi.words-for-bodies', family: 'communication', format: 'choice', shuffle: true,
    question: 'When I talk about bodies and acts in bed, which words do I use?',
    options: ['Plain anatomical terms', 'Slang, the cruder the better', 'Pet names and euphemisms', 'Hardly any, I let my hands do the talking'],
  },
  // ---- dirty-talk (1) ----
  {
    id: 'spi-104', category: 'spicy_18', topic: 'spi.regretted-line', family: 'dirty-talk', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: said something in bed that I immediately wished I could take back.',
    options: ['I have.', "I haven't."],
    starter: 'What was the line?',
  },
  // ---- long-distance (3) ----
  {
    id: 'spi-105', category: 'spicy_18', topic: 'spi.call-setup', family: 'long-distance', format: 'scenario', shuffle: true,
    title: 'Apart, Together',
    description: 'Two screens, a time zone between you, and an hour with nothing to do but each other. Whatever happens on the call happens in words, glances and whatever the camera is allowed to see.',
    question: 'On a call across the distance, what would I most want to do?',
    options: ['Undress slowly while they watch', 'Describe exactly what I would do if I were in the room', 'Listen to them describe it, with the lights off', 'Let the camera show only as much as I choose'],
  },
  {
    id: 'spi-106', category: 'spicy_18', topic: 'spi.itinerary', family: 'long-distance', format: 'scenario', shuffle: true,
    title: 'The Itinerary',
    description: 'A weekend visit comes with a schedule: a train in, a dinner booked, a museum nobody really wants to see. Between the fixed points there are gaps, and whether they get filled with sights or with bed is decided before either of you arrives.',
    question: 'What share of a weekend visit would I want to spend in bed?',
    options: ['Most of it, with short breaks for food', 'Every night and a long afternoon', 'A few planned gaps between everything else', 'Not much, the visit is for being in the same place'],
  },
  {
    id: 'spi-107', category: 'spicy_18', topic: 'spi.the-parcel', family: 'long-distance', format: 'scenario', shuffle: true,
    title: 'The Parcel',
    description: 'A package arrives on a weekday with a note on the lid: do not open until the call tonight. What is inside was chosen from a few hundred miles away by someone who knows exactly what you will do when the lid comes off.',
    question: 'Inside the box, what would I most like to find?',
    options: ['Something to wear for the call', 'A toy to use while my partner watches', 'A list of instructions for the evening', "An item of my partner's clothing that smells of them"],
    starter: 'What would you put in mine?',
  },
  // ---- erotic-games (2) ----
  {
    id: 'spi-108', category: 'spicy_18', topic: 'spi.the-forfeit', family: 'erotic-games', format: 'scenario', shuffle: true,
    title: 'The Forfeit',
    description: 'Any game turns into an adult one once the stakes are agreed beforehand: a hand of cards, a board game, a race to finish the washing-up. Each of you writes a forfeit on a slip, the slips go into a bowl, and the loser draws one.',
    question: 'Which forfeit would I most happily lose for?',
    options: ["A long massage of the winner's choosing", 'A confession I would rather not make', 'Wearing whatever the winner picks for the rest of the night', 'A dare chosen by the winner'],
    starter: 'Say the first forfeit you would put in the bowl.',
  },
  {
    id: 'spi-109', category: 'spicy_18', topic: 'spi.clue-trail', family: 'erotic-games', format: 'scenario', shuffle: false,
    title: 'The Trail',
    description: 'Clues are laid around the flat: one under the front-door mat, one in the fridge, one inside a book. Each carries a single instruction, and the last is waiting on the bedroom pillow.',
    question: 'Would a trail of clues that ends in the bedroom appeal to me?',
    options: SCALE,
  },
  // ---- chemistry (3) ----
  {
    id: 'spi-110', category: 'spicy_18', topic: 'spi.chemistry-nothing-else', family: 'chemistry', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: had overwhelming chemistry with someone who shared none of my interests.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'spi-111', category: 'spicy_18', topic: 'spi.tipping-point', family: 'chemistry', format: 'scenario', shuffle: true,
    title: 'The Tipping Point',
    description: 'It starts with jokes and stories, then a stretch where both of you have stopped listening to the words. Somewhere in there friendly becomes something else, and someone has to acknowledge it or let it pass.',
    question: 'When a conversation tips into something else, what do I do?',
    options: ['Say it outright: I want you', 'Close the distance and go quiet', 'Keep talking about nothing and let the tension do the work', 'Take their hand and walk somewhere more private'],
    starter: 'Tell me about the last time one tipped.',
  },
  {
    id: 'spi-112', category: 'spicy_18', topic: 'spi.door-closes', family: 'chemistry', format: 'choice', shuffle: true,
    question: 'After an evening of flirting, what do I do the moment the door closes behind us?',
    options: ['Kiss my partner against the door before either of us speaks', 'Say exactly what I have been thinking all night', 'Start on their buttons, slowly', 'Put the music on and make them wait for it'],
  },
  // ---- experiences (2) ----
  {
    id: 'spi-113', category: 'spicy_18', topic: 'spi.hardest-lesson', family: 'experiences', format: 'choice', shuffle: true,
    question: 'What did I take longest to dare to ask for in bed?',
    options: ['Something done slower and for longer', 'A touch I was too shy to name', 'To take complete charge for a whole night', 'To be told, plainly, what my partner wants to do to me'],
  },
  {
    id: 'spi-114', category: 'spicy_18', topic: 'spi.faked-it', family: 'experiences', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: faked an orgasm to bring a night to a polite end.',
    options: ['I have.', "I haven't."],
  },
  // ---- novelty (2) ----
  {
    id: 'spi-115', category: 'spicy_18', topic: 'spi.new-thing-monthly', family: 'novelty', format: 'scenario', shuffle: false,
    title: 'One New Thing a Month',
    description: 'A standing agreement made over breakfast: once a month, one of you brings one new idea and it gets a proper try. The turns alternate, the ideas range from tiny to ambitious, and by the end of the year there is a list of twelve.',
    question: 'How interested would I be in trying one new thing every month?',
    options: SCALE,
  },
  {
    id: 'spi-116', category: 'spicy_18', topic: 'spi.swap-one-thing', family: 'novelty', format: 'choice', shuffle: true,
    question: 'If we swapped one part of our usual night, which would change it most?',
    options: ['Swapping who leads', 'Swapping rooms', 'Swapping the time of day', 'Swapping the roles we play for a night'],
  },
  // ---- confidence (2) ----
  {
    id: 'spi-117', category: 'spicy_18', topic: 'spi.lights-on', family: 'confidence', format: 'scenario', shuffle: true,
    title: 'Lights On',
    description: 'Light decides what you can see and what you can hide. A bedside lamp shows expressions, a bright room shows everything, and darkness shows nothing and leaves every other sense working harder.',
    question: 'When we are having sex, what do I want the light to be like?',
    options: ['Bright, so I can see everything', 'One lamp, enough to see faces', 'Dark, so I stop thinking about how I look', 'Off for some things and on for others'],
    starter: 'Which of those have we never tried?',
  },
  {
    id: 'spi-118', category: 'spicy_18', topic: 'spi.held-back', family: 'confidence', format: 'choice', shuffle: true,
    question: 'What do I most often keep to myself during sex?',
    options: ['A request for something specific', 'A sound I would normally make', 'A comment on what is not working', 'A laugh'],
  },
  // ---- change-over-time (2) ----
  {
    id: 'spi-119', category: 'spicy_18', topic: 'spi.experience-that-changed-me', family: 'change-over-time', format: 'choice', shuffle: true,
    question: 'Which experience changed what I want from sex the most?',
    options: ['A long relationship', 'A short and intense one', 'A partner who asked me questions', 'A stretch of time on my own'],
  },
  {
    id: 'spi-120', category: 'spicy_18', topic: 'spi.ten-years-ago', family: 'change-over-time', format: 'choice', shuffle: true,
    question: 'What would the version of me from ten years ago make of my sex life now?',
    options: ['Impressed by the range', 'Surprised that it is calmer', 'Scandalised by how much I say out loud', 'Jealous of how much time I make for it'],
    starter: 'What would the me of ten years ago have wanted more of?',
  },
  // ---- turn-ons (3) ----
  {
    id: 'spi-121', category: 'spicy_18', topic: 'spi.mood-ender', family: 'turn-ons', format: 'choice', shuffle: true,
    question: 'Which of these ends the mood fastest for me?',
    options: ['A phone buzzing mid-moment', 'Being rushed', 'A clinical word at the wrong time', 'A long silence that turns awkward'],
  },
  {
    id: 'spi-122', category: 'spicy_18', topic: 'spi.dinner-table', family: 'turn-ons', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'At a dinner table, which move from my partner gets to me first?',
    options: ['A foot against mine under the table', 'A hand resting on my knee', 'A finger tracing the inside of my wrist', 'A message arriving between courses'],
  },
  {
    id: 'spi-123', category: 'spicy_18', topic: 'spi.dressed-and-undressed', family: 'turn-ons', format: 'scenario', shuffle: true,
    title: 'Dressed and Undressed',
    description: 'One of you stays fully dressed in shirt, jacket and shoes while the other has nothing on. The imbalance is the point: one is exposed and the other is covered, and which way round it goes changes what each of you notices.',
    question: 'Which arrangement would do more for me?',
    options: ['Being the one fully dressed', 'Being the one with nothing on', 'Both of us half dressed', 'Both of us completely undressed'],
  },
  // ---- compatibility (3) ----
  {
    id: 'spi-124', category: 'spicy_18', topic: 'spi.unasked-yes', family: 'compatibility', format: 'black_box', shuffle: false,
    question: 'Is there something I would say yes to if my partner asked, but have never brought up myself?',
    options: ['Yes', 'No'],
  },
  {
    id: 'spi-125', category: 'spicy_18', topic: 'spi.chased-or-chasing', family: 'compatibility', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'Tonight, would I rather be chased or be the one chasing?',
    options: ['Chased, all the way down the hall', 'Chasing, and not stopping until I catch them', 'Both, taking turns until one of us gives in', 'Neither, I want a standoff that ends in the same place'],
  },
  {
    id: 'spi-126', category: 'spicy_18', topic: 'spi.even-split', family: 'compatibility', format: 'scenario', shuffle: true,
    title: 'The Even Split',
    description: "An evening divided in two: the first half follows one partner's wishes, the second half the other's. Neither of you compromises mid-scene, and both of you get exactly what you asked for.",
    question: 'What would I put in my half of the evening?',
    options: ['An hour that is entirely about my pleasure', 'A fantasy I have never told anyone', 'My partner doing exactly as I say', 'A role I have wanted to play for years'],
    starter: 'Name the first thing in your half.',
  },
  // ---- masturbation (1) ----
  {
    id: 'spi-127', category: 'spicy_18', topic: 'spi.solo-fuel', family: 'masturbation', format: 'choice', shuffle: true,
    question: 'When I am on my own, what do I rely on most?',
    options: ['My imagination alone', 'Something I read or listen to', 'Something I watch', 'A memory of a particular night'],
  },
  // ---- being-watched (1) ----
  {
    id: 'spi-128', category: 'spicy_18', topic: 'spi.home-movie', family: 'being-watched', format: 'scenario', shuffle: false,
    title: 'Home Movie',
    description: 'A phone propped on a shelf, its red light on, and the two of you in bed in front of it. You both agreed to the recording beforehand, though nobody has said what happens to the file afterwards. The camera changes how you move and what you say, and watching it back is a different experience from being in it.',
    question: 'How appealing is recording ourselves for one night, if we have both agreed to it?',
    options: SCALE,
  },
  // ---- oral-sex (1) ----
  {
    id: 'spi-129', category: 'spicy_18', topic: 'spi.part-that-lingers', family: 'oral-sex', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'Which part of oral sex would I want to last longest?',
    options: ['The tease before anything has happened', 'The very first touch', 'The slow build in the middle', 'The last few moments before the finish'],
  },
  // ---- positions (1) ----
  {
    id: 'spi-130', category: 'spicy_18', topic: 'spi.zero-gravity-position', family: 'positions', format: 'choice', shuffle: true,
    question: 'In zero gravity aboard the ship, which position would I most want to try?',
    options: ['Weightless and face to face, with nothing to hold me up', 'Pressed against the bulkhead, hands braced', 'Spinning slowly, wrapped around each other', 'Anchored by straps so neither of us drifts away'],
  },
  // ---- sex-toys (1) ----
  {
    id: 'spi-131', category: 'spicy_18', topic: 'spi.toy-in-the-drawer', family: 'sex-toys', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: bought a toy that never made it out of the drawer.',
    options: ['I have.', "I haven't."],
  },
  // ---- edging (1) ----
  {
    id: 'spi-132', category: 'spicy_18', topic: 'spi.to-be-continued', family: 'edging', format: 'scenario', shuffle: false,
    title: 'To Be Continued',
    description: 'Things stop at the point where neither of you wants them to: clothes half off, the night barely started, the rest left for tomorrow. The pause lasts a night, and both of you know exactly what is waiting on the other side of it.',
    question: 'How appealing is stopping partway on purpose and carrying on the next day?',
    options: SCALE,
  },
  // ---- orgasm (1) ----
  {
    id: 'spi-133', category: 'spicy_18', topic: 'spi.kind-of-orgasm', family: 'orgasm', format: 'choice', shuffle: true,
    question: 'Which kind of orgasm does the most for me?',
    options: ['Sharp and quick', 'Slow and rolling', 'One that sneaks up on me', 'One that comes after a long wait'],
  },
  // ---- power-exchange (1) ----
  {
    id: 'spi-134', category: 'spicy_18', topic: 'spi.sealed-instructions', family: 'power-exchange', format: 'scenario', shuffle: true,
    title: 'Sealed Instructions',
    description: 'A set of instructions written by your partner, sealed in envelopes and opened one at a time. Each is followed before the next is read, and you learn nothing about the end until you reach it. The writer decides the order; the reader finds out one step at a time.',
    question: 'Which instruction would I most enjoy following?',
    options: ['Where to be and what to wear', 'What to say', 'When to start and when to stop', 'What to do to my partner'],
  },
  // ---- sensory (1) ----
  {
    id: 'spi-135', category: 'spicy_18', topic: 'spi.silent-hour', family: 'sensory', format: 'scenario', shuffle: false,
    title: 'The Silent Hour',
    description: 'Not a word for the whole hour: no instructions, no names, no commentary. Everything has to be said by hands, breath and eye contact, and a mistake cannot be fixed by explaining it.',
    question: 'Would an hour of sex with no talking at all appeal to me?',
    options: SCALE,
  },
  // ---- striptease (1) ----
  {
    id: 'spi-136', category: 'spicy_18', topic: 'spi.the-entrance', family: 'striptease', format: 'scenario', shuffle: true,
    title: 'The Entrance',
    description: 'One of you waits in the living room while the other gets ready elsewhere. The door opens, and the whole evening is decided by the first ten seconds of what walks through it: the outfit, the pace and how much is held back.',
    question: 'How would I want to make my entrance?',
    options: ['Fully dressed up and unhurried', 'Barely dressed and direct', 'In something I would never normally wear', 'Wrapped in a coat, with the reveal saved for later'],
  },
  // ---- location (1) ----
  {
    id: 'spi-137', category: 'spicy_18', topic: 'spi.house-sitting', family: 'location', format: 'scenario', shuffle: true,
    title: 'House-Sitting',
    description: "A friend is away for the weekend and the keys are yours: clean sheets, a bath you do not own, a view of someone else's garden and nobody expecting you anywhere. Everything in the place is borrowed, and so is the licence to treat it differently from home.",
    question: 'Given a whole empty place to ourselves, what would I do first?',
    options: ['Use every room, one at a time', 'Claim the best bed and stay there', 'Cook something and see what follows', 'Take a long bath together before anything else'],
    starter: 'Which room goes first?',
  },
  // ---- timing (1) ----
  {
    id: 'spi-138', category: 'spicy_18', topic: 'spi.quick-or-long', family: 'timing', format: 'choice', shuffle: true,
    question: 'Would I choose ten urgent minutes or three slow hours?',
    options: ['The ten minutes, as often as possible', 'The slow three hours, however rarely', 'Ten minutes on weeknights and a long night at weekends', 'Whichever the day allows'],
  },
  // ---- afterwards (1) ----
  {
    id: 'spi-139', category: 'spicy_18', topic: 'spi.morning-after', family: 'afterwards', format: 'choice', shuffle: true,
    question: 'What would I send my partner the morning after a night that wrecked me?',
    options: ['A detailed recap of my favourite moment', 'A single word only they would understand', 'A plan for how to do it all again tonight', 'Nothing, so that the look I give later says everything'],
    starter: 'What was the last night that got you like that?',
  },
  // ---- clothing (1) ----
  {
    id: 'spi-140', category: 'spicy_18', topic: 'spi.partner-outfit', family: 'clothing', format: 'choice', shuffle: true,
    question: 'When I arrive, what would I most like to find my partner wearing?',
    options: ['A well-cut suit that I am allowed to unbutton', 'A towel and nothing else', 'One of my shirts and very little else', 'Underwear I chose for them'],
  },
];
