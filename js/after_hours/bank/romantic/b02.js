// ROMANTIC bank, batch 2 (ids 086-140). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md; rules are in docs/AIRLOCK_AUTHORING_GUIDE.md. The pilot and batch 1 are frozen.
// Written for new, established and long-distance couples; no shared home is assumed unless the idea is about one.
export const ROMANTIC_B02 = [
  // ---- chemistry (3) ----
  {
    id: 'rom-086', category: 'romantic', topic: 'rom.butterflies', family: 'chemistry', format: 'choice', shuffle: true,
    question: 'What would give me butterflies when I am near you?',
    options: ['Your sleeve brushing mine on a crowded train', 'Hearing you say my name in a low voice', 'Seeing your name light up my phone', 'Your hand landing on my back to steer me through a door'],
  },
  {
    id: 'rom-087', category: 'romantic', topic: 'rom.giving-myself-away', family: 'chemistry', format: 'choice', shuffle: true,
    question: 'When you are around, what do I do that gives me away?',
    options: ['Laugh louder than the joke deserves', 'Fix my hair every time you look away', 'Go oddly quiet whenever you stand close', 'Invent reasons to ask your opinion'],
    starter: 'Which of those would you have spotted first?',
  },
  {
    id: 'rom-088', category: 'romantic', topic: 'rom.most-attractive-hour', family: 'chemistry', format: 'choice', shuffle: true,
    question: 'At what moment of the day would I find you most attractive?',
    options: ['Just out of bed with your hair everywhere', 'Dressed up and ready to go out', 'Late at night, when you turn soft and chatty', 'Mid-morning with a coffee, not yet speaking'],
  },
  // ---- flirting (3) ----
  {
    id: 'rom-089', category: 'romantic', topic: 'rom.are-you-flirting', family: 'flirting', format: 'choice', shuffle: true,
    question: 'If you asked whether I was flirting with you, what would I say?',
    options: ['Obviously, try to keep up', 'Only if it is working', 'Maybe, depending on your answer', 'Never, I am just naturally charming'],
  },
  {
    id: 'rom-090', category: 'romantic', topic: 'rom.flirted-with-in-public', family: 'flirting', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'What would I do if you flirted with me in front of my friends?',
    options: ['Flirt straight back', 'Blush and change the subject', 'Squeeze your hand and say nothing', 'Tell everyone you started it'],
  },
  {
    id: 'rom-091', category: 'romantic', topic: 'rom.nervous-crush', family: 'flirting', format: 'choice', shuffle: true,
    question: 'If I fancied you and was too nervous to say so, how would it show?',
    options: ['Turning up wherever you were going to be', 'Sending you memes with no context', 'Asking for advice I do not need', 'Teasing you relentlessly'],
  },
  // ---- first-impressions (2) ----
  {
    id: 'rom-092', category: 'romantic', topic: 'rom.first-message', family: 'first-impressions', format: 'choice', shuffle: true,
    question: 'How would I have worded my first message to you?',
    options: ['A joke about something we had both seen', 'A compliment that took ten drafts', 'A casual question that was really an excuse', 'A single emoji and a lot of hope'],
    starter: 'What would your first message to me have said?',
  },
  {
    id: 'rom-093', category: 'romantic', topic: 'rom.first-meeting-nerves', family: 'first-impressions', format: 'choice', shuffle: true,
    question: 'What did I do to hide how nervous I was when we first met?',
    options: ['Talked far too fast', 'Made jokes at my own expense', 'Asked you question after question', 'Held a drink I never touched'],
  },
  // ---- dates (3) ----
  {
    id: 'rom-094', category: 'romantic', topic: 'rom.getting-ready', family: 'dates', format: 'choice', shuffle: true,
    question: 'How would I get ready for a date with you?',
    options: ['Try on four outfits and go back to the first', 'Put on a playlist and dance around the room', 'Ring a friend for a pep talk', 'Leave far too early so I am never late'],
  },
  {
    id: 'rom-095', category: 'romantic', topic: 'rom.dinner-talk', family: 'dates', format: 'choice', shuffle: true,
    question: 'Over a long dinner, what would I most want us to end up talking about?',
    options: ['Where we would go if we could leave tomorrow', 'The worst jobs we have ever had', 'Our most embarrassing school stories', 'The strangest things we used to believe'],
    starter: 'Which story would you tell first?',
  },
  {
    id: 'rom-096', category: 'romantic', topic: 'rom.the-bill', family: 'dates', format: 'choice', shuffle: true,
    question: 'How would I like us to handle the bill on a date?',
    options: ['Take turns, with a very loose tally', 'Split it evenly and move on', 'Whoever invited pays and the other gets next time', 'Argue about it with a smile until someone wins'],
  },
  // ---- surprises (3) ----
  {
    id: 'rom-097', category: 'romantic', topic: 'rom.sealed-envelope', family: 'surprises', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'If you handed me a sealed envelope with a time and a place inside, what would I do?',
    options: ['Rip it open at once', 'Hold it up to the light first', 'Save it for the last possible moment', 'Demand a hint, then open it'],
  },
  {
    id: 'rom-098', category: 'romantic', topic: 'rom.secret-skill', family: 'surprises', format: 'choice', shuffle: true,
    question: 'Which skill would I love you to learn in secret?',
    options: ['A song on an instrument, played badly', "A dish from my family's cooking", 'A few phrases in a language I adore', 'A dance routine for no reason'],
    starter: 'What would you choose to learn for me?',
  },
  {
    id: 'rom-099', category: 'romantic', topic: 'rom.surprise-accomplice', family: 'surprises', format: 'choice', shuffle: true,
    question: 'Who would I most want you to recruit as your partner in crime for a surprise?',
    options: ['My best friend, despite being terrible at secrets', 'A sibling of mine who loves a scheme', 'A colleague who knows my diary', 'A neighbour with a spare key'],
  },
  // ---- affection (2) ----
  {
    id: 'rom-100', category: 'romantic', topic: 'rom.walking-hand-hold', family: 'affection', format: 'choice', shuffle: true,
    question: 'When we walk together, how would I like us to hold hands?',
    options: ['With our fingers laced tightly', 'Loosely, with our arms swinging', 'With both our hands in your coat pocket', 'With just our little fingers hooked together'],
    starter: 'Which side do you usually walk on?',
  },
  {
    id: 'rom-101', category: 'romantic', topic: 'rom.voice-note-content', family: 'affection', format: 'choice', shuffle: true,
    question: 'What would I want to hear in a voice note from you?',
    options: ['A rambling update on your day', 'A sleepy goodnight, mumbled', 'You singing badly on purpose', 'A running commentary on a film you are watching without me'],
  },
  // ---- closeness (2) ----
  {
    id: 'rom-102', category: 'romantic', topic: 'rom.sofa-arrangement', family: 'closeness', format: 'choice', shuffle: true,
    question: 'How would I like us to arrange ourselves on a sofa?',
    options: ['With me sprawled across your lap', 'With your head on my knees', 'With both of us stretched out, feet in a pile', 'With one blanket, one cushion and no gaps'],
  },
  {
    id: 'rom-103', category: 'romantic', topic: 'rom.stargazing', family: 'closeness', format: 'choice', shuffle: true,
    question: 'If we lay on a blanket watching the stars come out, what would I be doing?',
    options: ['Naming constellations I have just made up', 'Using your arm as a pillow and saying nothing', 'Asking what you would wish for', 'Pointing at every blinking light and calling it a satellite'],
  },
  // ---- distance (3) ----
  {
    id: 'rom-104', category: 'romantic', topic: 'rom.time-zones', family: 'distance', format: 'choice', shuffle: true,
    question: 'If we lived in different time zones, what would I do to make the gap feel smaller?',
    options: ['Keep a second clock on my phone set to your time', 'Leave a message for you to wake up to every day', 'Protect one shared hour a week, however tired we are', 'Have my breakfast while you have your dinner'],
  },
  {
    id: 'rom-105', category: 'romantic', topic: 'rom.long-video-call', family: 'distance', format: 'choice', shuffle: true,
    question: 'On a long video call when we have run out of things to say, what would I do?',
    options: ['Carry you round my place for a full tour', 'Show you every odd object on my desk', 'Invent a quiz about our own lives that gets sillier each round', 'Fall asleep mid-sentence and leave you talking to a blank screen'],
  },
  {
    id: 'rom-106', category: 'romantic', topic: 'rom.visiting-your-city', family: 'distance', format: 'choice', shuffle: true,
    question: 'When I finally visit where you live, what would I most want you to show me?',
    options: ['Your everyday route, corner shop included', 'The quiet place you go to think', 'The spot you show every visitor', 'The shop or stall you are slightly embarrassed to love'],
    starter: 'What would you be most nervous to show me?',
  },
  // ---- reunion (2) ----
  {
    id: 'rom-107', category: 'romantic', topic: 'rom.arrivals-hall', family: 'reunion', format: 'choice', shuffle: true,
    question: 'How would I like you to meet me when I arrive at a station or airport?',
    options: ['Holding a ridiculous handmade sign', 'Waiting at the barrier, pretending not to be nervous', 'Standing there with a hot coffee for me', 'Hiding until you can tap my shoulder'],
  },
  {
    id: 'rom-108', category: 'romantic', topic: 'rom.reunion-nerves', family: 'reunion', format: 'choice', shuffle: true,
    question: 'What would I be a little nervous about when we meet again after a long gap?',
    options: ['Whether we will fall straight back into our old rhythm', 'Whether you will look different from how you do on screen', 'Whether I will forget everything I planned to say', 'Whether the first hug will feel awkward'],
  },
  // ---- travel (3) ----
  {
    id: 'rom-109', category: 'romantic', topic: 'rom.properly-lost', family: 'travel', format: 'choice', shuffle: true,
    question: 'If we got properly lost in a city with no phone signal, what would I enjoy most?',
    options: ['Choosing every turning by coin toss', 'Asking a local and getting three different answers', 'Following the best smell until we find food', 'Climbing to the highest point to work out where we are'],
    starter: 'Where is the worst place you have ever been lost?',
  },
  {
    id: 'rom-110', category: 'romantic', topic: 'rom.packing-style', family: 'travel', format: 'choice', shuffle: true,
    question: 'How would I pack for a weekend away with you?',
    options: ['Neatly, from a list I wrote days ago', 'In a panic, ten minutes before we leave', 'Lightly, planning to buy whatever I forget', 'Heavily, with a spare outfit for every mood'],
  },
  {
    id: 'rom-111', category: 'romantic', topic: 'rom.hotel-arrival', family: 'travel', format: 'choice', shuffle: true,
    question: 'On our first night away, what would I do first in the hotel room?',
    options: ['Test both sides of the bed', 'Open the curtains and check the view', 'Raid the tiny toiletries and the biscuits', 'Flop down and review the day'],
    starter: 'Which side of the bed do you always claim?',
  },
  // ---- traditions (2) ----
  {
    id: 'rom-112', category: 'romantic', topic: 'rom.regular-spot', family: 'traditions', format: 'choice', shuffle: true,
    question: 'Which regular spot would I love us to become known at?',
    options: ['A corner café where they know our order', 'A neighbourhood pub with a corner table that is ours', 'A tiny restaurant we never tell anyone about', 'A bench with a view that we have claimed'],
  },
  {
    id: 'rom-113', category: 'romantic', topic: 'rom.new-year', family: 'traditions', format: 'choice', shuffle: true,
    question: 'How would I want us to see in the new year?',
    options: ['Kissing at midnight in the middle of a crowd', 'Being asleep by ten and proud of it', 'Writing one hope each and sealing them in a jar', 'Watching fireworks from somewhere high'],
    starter: 'Where were you last New Year?',
  },
  // ---- milestones (3) ----
  {
    id: 'rom-114', category: 'romantic', topic: 'rom.what-are-we', family: 'milestones', format: 'choice', shuffle: true,
    question: 'How would I want us to have the "so, what are we" conversation?',
    options: ['On a long walk, so nobody has to make eye contact', 'Over a slow breakfast', 'Sideways, while we are doing something else', 'With you bringing it up first, please'],
    starter: 'When did you first start wondering about it?',
  },
  {
    id: 'rom-115', category: 'romantic', topic: 'rom.making-up', family: 'milestones', format: 'choice', shuffle: true,
    question: 'After our first proper disagreement, how would I want us to make up?',
    options: ['A long hug before anyone explains anything', 'A ridiculous peace offering, like a bag of sweets', 'A walk until we have both cooled off', 'You saying sorry first and me following a minute later'],
  },
  {
    id: 'rom-116', category: 'romantic', topic: 'rom.first-home-must-have', family: 'milestones', format: 'choice', shuffle: true,
    question: 'If we were choosing a first place to live together, what would I insist on?',
    options: ['A proper kitchen with room for two', 'Plenty of natural light', 'A spare room for hobbies and guests', 'A garden or balcony, however small'],
    starter: 'What is the one thing you would never compromise on?',
  },
  // ---- future (3) ----
  {
    id: 'rom-117', category: 'romantic', topic: 'rom.place-to-grow-old', family: 'future', format: 'choice', shuffle: true,
    question: 'Where would I most like us to grow old?',
    options: ['A seaside town with a very good bakery', 'A flat above a loud, lovely street', 'A cottage miles from anyone', 'A different country every few years'],
  },
  {
    id: 'rom-118', category: 'romantic', topic: 'rom.known-for', family: 'future', format: 'choice', shuffle: true,
    question: 'When we are old, what would I like us to be known for?',
    options: ['Hosting the loudest, warmest dinners', 'Having the strangest holiday stories', 'Still holding hands in the supermarket', 'Winning every raffle in town'],
  },
  {
    id: 'rom-119', category: 'romantic', topic: 'rom.future-pet', family: 'future', format: 'choice', shuffle: true,
    question: 'What pet would I choose if we ever got one together?',
    options: ['A dog with an enormous personality', 'A cat who ignores us both', 'A parrot that repeats our worst arguments', 'A tank of fish named after films'],
    starter: 'What would we call it?',
  },
  // ---- gifts (2) ----
  {
    id: 'rom-120', category: 'romantic', topic: 'rom.experience-gift', family: 'gifts', format: 'choice', shuffle: true,
    question: 'Which experience would I most like to unwrap from you?',
    options: ['A night away somewhere unnamed', 'Tickets to see someone I love perform', 'A one-off class we take together, like climbing or glassblowing', 'A tasting evening for something I adore'],
  },
  {
    id: 'rom-121', category: 'romantic', topic: 'rom.gift-tag', family: 'gifts', format: 'choice', shuffle: true,
    question: 'What would I write on the gift tag for you?',
    options: ['A terrible pun that I am very proud of', 'A one-line joke only we would understand', 'A quote that took me an hour to choose', 'Just your name, in my best handwriting'],
  },
  // ---- preferences (3) ----
  {
    id: 'rom-122', category: 'romantic', topic: 'rom.musical-moment', family: 'preferences', format: 'choice', shuffle: true,
    question: 'Which musical moment with you would I treasure most?',
    options: ['Hearing you sing along when you think I cannot hear', 'You playing me your favourite album from start to finish', 'Falling for a song at a gig and making it ours', 'Dancing badly to something from my school days'],
    starter: 'What is the first song you would play me?',
  },
  {
    id: 'rom-123', category: 'romantic', topic: 'rom.romantic-place', family: 'preferences', format: 'choice', shuffle: true,
    question: 'Where would I find it most romantic to sit quietly with you?',
    options: ['On a rooftop after dark', 'On a bench by the water', 'In the back corner of a bookshop', 'In a warm car with rain on the windows'],
  },
  {
    id: 'rom-124', category: 'romantic', topic: 'rom.romantic-cliche', family: 'preferences', format: 'choice', shuffle: true,
    question: 'Which romantic cliché would I secretly love you to commit to?',
    options: ['Flowers delivered for no reason', 'A serenade, however out of tune', 'A love letter in your own handwriting', 'A kiss in the pouring rain'],
    starter: 'Which cliché would you actually pull off?',
  },
  // ---- gestures (2) ----
  {
    id: 'rom-125', category: 'romantic', topic: 'rom.trying-to-impress', family: 'gestures', format: 'choice', shuffle: true,
    question: 'How would I try to impress you while pretending not to?',
    options: ['Cook something far more ambitious than I need to', 'Mention a recent win as casually as possible', 'Develop a sudden interest in your hobby', 'Dress up and pretend it was an accident'],
  },
  {
    id: 'rom-126', category: 'romantic', topic: 'rom.lending-something', family: 'gestures', format: 'choice', shuffle: true,
    question: 'Which of my things would I lend you as a sign that I trust you?',
    options: ['My most-read paperback, notes in the margins and all', 'My good headphones with a playlist already queued', 'My phone, unlocked, to pick the music', 'The window seat on our next journey'],
  },
  // ---- moments (2) ----
  {
    id: 'rom-127', category: 'romantic', topic: 'rom.power-cut', family: 'moments', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'If the lights went out while we were together, what would I do?',
    options: ['Light every candle I can find', 'Tell terrible ghost stories', 'Use the dark as an excuse to get closer', 'Find a torch and start a shadow puppet show'],
  },
  {
    id: 'rom-128', category: 'romantic', topic: 'rom.sunrise-after-night', family: 'moments', format: 'choice', shuffle: true,
    question: 'If we stayed out all night and the sun came up, what would I want to be doing?',
    options: ['Eating chips on a wall', 'Watching it in comfortable silence', 'Dancing to a song playing from my phone', 'Falling asleep on your shoulder'],
    starter: 'Where would we go for breakfast?',
  },
  // ---- domestic (3) ----
  {
    id: 'rom-129', category: 'romantic', topic: 'rom.tidying-before-a-visit', family: 'domestic', format: 'choice', shuffle: true,
    question: 'How would I get my place ready before you came over?',
    options: ['Shove everything into one cupboard', 'Scrub the whole place from top to bottom', 'Light a candle and hope it distracts you', 'Leave it as it is and call it lived-in'],
  },
  {
    id: 'rom-130', category: 'romantic', topic: 'rom.dinner-deadlock', family: 'domestic', format: 'choice', shuffle: true,
    question: 'When we both say "I don\'t mind" about where to eat, how would I break the deadlock?',
    options: ['Name three places and veto two myself', 'Toss a coin and play best of three', 'Walk into the nearest place with a free table', 'Hand you the menu and judge you silently'],
  },
  {
    id: 'rom-131', category: 'romantic', topic: 'rom.thermostat', family: 'domestic', format: 'choice', shuffle: true,
    question: 'If you said you were cold, what would I do about the heating?',
    options: ['Turn it up and pretend I am fine', 'Hand you a blanket and leave it alone', 'Suggest more layers and a hot drink', 'Negotiate a strict maximum temperature'],
    starter: 'Are you a layers person or a heating person?',
  },
  // ---- playful (3) ----
  {
    id: 'rom-132', category: 'romantic', topic: 'rom.silly-argument', family: 'playful', format: 'choice', shuffle: true,
    question: 'When we disagree about something silly, how would I try to win?',
    options: ['Produce evidence from my phone', 'Make the argument funnier until you give in', 'Go quiet and let you panic', 'Offer a bet with a prize I have not thought of yet'],
  },
  {
    id: 'rom-133', category: 'romantic', topic: 'rom.harmless-prank', family: 'playful', format: 'choice', shuffle: true,
    question: 'Which harmless prank would I pull on you?',
    options: ['Swapping your ringtone for something absurd', 'Hiding notes with strange instructions in your bag', 'Telling a confident lie and keeping a straight face', 'Moving one object in your place an inch each day'],
  },
  {
    id: 'rom-134', category: 'romantic', topic: 'rom.evening-in-character', family: 'playful', format: 'choice', shuffle: true,
    question: 'If we had to stay in character all evening, which pair would I pick for us?',
    options: ['Two retired spies', 'Two overly polite butlers', 'Rival chefs on a cooking show', 'Narrators of a film trailer'],
    starter: 'What names would we give our characters?',
  },
  // ---- compliments (2) ----
  {
    id: 'rom-135', category: 'romantic', topic: 'rom.wish-you-noticed', family: 'compliments', format: 'choice', shuffle: true,
    question: 'What small thing about me do I secretly hope you will notice?',
    options: ['A new haircut or outfit I was unsure about', 'Progress in something I am learning', 'The effort behind a meal or plan for you', 'A joke I have been saving up for hours'],
  },
  {
    id: 'rom-136', category: 'romantic', topic: 'rom.taking-a-compliment', family: 'compliments', format: 'choice', shuffle: true,
    question: 'How would I react if you paid me a compliment out of nowhere?',
    options: ['Deflect with a joke', 'Accept it with a grin and ask for more', 'Return one straight away', 'Go pink and change the subject'],
  },
  // ---- care cluster (4) ----
  {
    id: 'rom-137', category: 'romantic', topic: 'rom.silly-injury', family: 'care', format: 'choice', shuffle: true,
    question: 'If I stubbed my toe or got a paper cut, how would I want you to react?',
    options: ['With dramatic sympathy and a mock ambulance', 'With a plaster covered in cartoons', 'With a kiss on it and a deadpan "all better"', 'With a full medical examination and a very serious face'],
  },
  {
    id: 'rom-138', category: 'romantic', topic: 'rom.cheer-up-treat', family: 'comfort', format: 'choice', shuffle: true,
    question: 'Which sweet treat from you would instantly cheer me up?',
    options: ['Warm cookies straight from the oven', 'Ice cream from the tub with two spoons', 'Hot chocolate under a mountain of cream', 'Whatever sweets I grew up with, bought in bulk'],
  },
  {
    id: 'rom-139', category: 'romantic', topic: 'rom.cringe-moment', family: 'reassurance', format: 'choice', shuffle: true,
    question: 'If I said something clumsy and wished the floor would swallow me, what would I want you to do?',
    options: ['Pretend you did not hear it', 'Do an impression of me saying it, for years', 'Match it with something worse you once said', 'Squeeze my hand and carry on talking'],
  },
  {
    id: 'rom-140', category: 'romantic', topic: 'rom.meal-made-for-me', family: 'service', format: 'choice', shuffle: true,
    question: 'When I am swamped with work, what could you bring me to make my day?',
    options: ['A packed lunch with a note tucked inside', 'Breakfast waiting before I am even up', 'A flask of my favourite hot drink delivered to my desk', 'Dinner kept warm for when I get in'],
  },
];
