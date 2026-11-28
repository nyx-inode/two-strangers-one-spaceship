// FUNNY bank, pilot batch (ids 001-030, frozen text). One authored entry per object; ids are stable and never reused (fun-NNN).
// Stage 3 pilot: 30 authored entries (14 Never Have I Ever, 13 multiple choice, 1 black box, 1 hold breath, 1 AI report),
// observational and adult. Questions start directly; no prefixes, suffixes or slogans.
export const FUNNY_PILOT = [
  {
    id: 'fun-001', category: 'funny', topic: 'fun.password-reset', family: 'tech', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: forgotten a password immediately after resetting it.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-002', category: 'funny', topic: 'fun.glass-door', family: 'social-awkwardness', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: bumped into a glass door and pretended to admire the architecture.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-003', category: 'funny', topic: 'fun.price-check', family: 'shopping', format: 'nhie', shuffle: false,
    question: "Never Have I Ever: checked the price of something, quietly put it back and pretended I didn't like it anyway.",
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-004', category: 'funny', topic: 'fun.advice-ignored', family: 'friendships', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: confidently given advice I immediately failed to follow.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-005', category: 'funny', topic: 'fun.wrong-recipient', family: 'phones', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: sent a message to the wrong person and immediately considered moving countries.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-006', category: 'funny', topic: 'fun.shower-argument', family: 'daily-life', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: practised an argument in the shower and won spectacularly.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-007', category: 'funny', topic: 'fun.front-camera', family: 'phones', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: accidentally opened the front camera and been personally offended.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-008', category: 'funny', topic: 'fun.choosing-what-to-watch', family: 'screens', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: spent longer choosing something to watch than actually watching it.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-009', category: 'funny', topic: 'fun.fake-asleep', family: 'sleep', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: pretended to be asleep to avoid having to do something.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-010', category: 'funny', topic: 'fun.embarrassing-snack', family: 'food', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: waited for someone to leave a room before continuing to eat something embarrassing.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-011', category: 'funny', topic: 'fun.menu-panic', family: 'food', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: looked up the menu before going to a restaurant and still panicked when ordering.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-012', category: 'funny', topic: 'fun.unsent-reply', family: 'phones', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: opened a message, mentally replied and forgotten to actually send anything.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-013', category: 'funny', topic: 'fun.elaborate-excuse', family: 'social-awkwardness', format: 'nhie', shuffle: false,
    question: "Never Have I Ever: made an unnecessarily complicated excuse instead of simply saying I didn't want to go.",
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-014', category: 'funny', topic: 'fun.arguing-with-satnav', family: 'driving', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: argued with a navigation app as though it could hear me.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-015', category: 'funny', topic: 'fun.wave-mistake', family: 'social-awkwardness', format: 'choice', shuffle: true,
    question: "What am I most likely to do after waving at someone who wasn't waving at me?",
    options: ['Pretend I was stretching', 'Commit to the wave', 'Immediately look at my phone', 'Think about it for the next seven years'],
  },
  {
    id: 'fun-016', category: 'funny', topic: 'fun.birthday-song', family: 'social-awkwardness', format: 'choice', shuffle: true,
    question: 'What is my reaction when someone sings Happy Birthday to me in public?',
    options: ['Smile awkwardly until it ends', 'Pretend to enjoy every second', 'Look desperately for an escape route', 'Start conducting the singers'],
  },
  {
    id: 'fun-017', category: 'funny', topic: 'fun.unreasonable-hill', family: 'opinions', format: 'choice', shuffle: true,
    question: 'Which completely unnecessary thing would I defend with unreasonable passion?',
    options: ['My preferred side of the bed', 'The correct way to load a dishwasher', 'My favourite snack', 'The ideal room temperature'],
  },
  {
    id: 'fun-018', category: 'funny', topic: 'fun.famous-for', family: 'fame', format: 'choice', shuffle: true,
    question: 'If I became famous for something completely ridiculous, what would it most likely be?',
    options: ['Falling over during a live broadcast', 'Starting an argument about food', 'Accidentally becoming a meme', 'Giving an unnecessarily dramatic interview'],
  },
  {
    id: 'fun-019', category: 'funny', topic: 'fun.minor-villain', family: 'moods', format: 'choice', shuffle: true,
    question: 'Which tiny inconvenience is most likely to turn me into a dramatic villain?',
    options: ['Someone eating the food I was saving', 'My internet disconnecting at the worst possible moment', 'Someone walking painfully slowly in front of me', 'My alarm going off during a particularly good dream'],
  },
  {
    id: 'fun-020', category: 'funny', topic: 'fun.arrested-for', family: 'fame', format: 'choice', shuffle: true,
    question: 'If I were arrested for something completely ridiculous, what would it most likely be?',
    options: ['Arguing with a parking machine', 'Accidentally trespassing while looking for food', "Trying to rescue an animal that didn't need rescuing", 'Taking a harmless competition far too seriously'],
  },
  {
    id: 'fun-021', category: 'funny', topic: 'fun.useless-superpower', family: 'powers', format: 'choice', shuffle: true,
    question: 'What would be my most useless superpower?',
    options: ['Remembering embarrassing things from ten years ago', 'Detecting when someone opens a packet of snacks', 'Falling asleep during important scenes in movies', 'Finding the most expensive item in any shop without looking at the price'],
  },
  {
    id: 'fun-022', category: 'funny', topic: 'fun.warning-label', family: 'friendships', format: 'choice', shuffle: true,
    question: 'What would my friends most likely put on a warning label about me?',
    options: ['Do not approach before coffee', 'Will stop to greet every animal', 'May turn a five-minute story into a forty-minute presentation', 'Cannot be trusted around an all-you-can-eat buffet'],
  },
  {
    id: 'fun-023', category: 'funny', topic: 'fun.low-battery', family: 'phones', format: 'choice', shuffle: true,
    question: 'What do I do when my phone drops to 2% and there is no charger in sight?',
    options: ['Switch on power saving and trust that it fixes everything', 'Stop using it, then check it every forty seconds', 'Plan my entire evening around finding a socket', 'Announce the percentage to everyone nearby as if they can help'],
  },
  {
    id: 'fun-024', category: 'funny', topic: 'fun.cooking-last-words', family: 'cooking', format: 'choice', shuffle: true,
    question: 'Which sentence usually comes right before one of my cooking disasters?',
    options: ["I don't need to measure this", 'It says twenty minutes, but ten will be fine', "I'll just check my phone while this is on", 'That ingredient is basically the same thing'],
  },
  {
    id: 'fun-025', category: 'funny', topic: 'fun.gym-guilt', family: 'gym', format: 'choice', shuffle: true,
    question: 'What would I most likely do on a day I only went to the gym out of guilt?',
    options: ['Spend ten minutes choosing a playlist and call it the warm-up', 'Hold on to the treadmill rails like it might throw me off', 'Do one set, take a mirror selfie and leave', 'Stretch in the corner until I can leave with dignity'],
  },
  {
    id: 'fun-026', category: 'funny', topic: 'fun.alarm-morning', family: 'mornings', format: 'choice', shuffle: true,
    question: 'What do the first ten minutes after my alarm usually look like?',
    options: ['Bargaining with myself for five more minutes', 'Scrolling to see what I missed overnight', 'Calculating how little sleep I can get away with', 'Jumping up instantly, regretting it, and sitting straight back down'],
  },
  {
    id: 'fun-027', category: 'funny', topic: 'fun.bad-gift', family: 'gifts', format: 'choice', shuffle: true,
    question: 'What do I do when someone gives me a gift I secretly dislike?',
    options: ['Use it in front of them once and never again', "Praise it so hard that I'm now stuck with it forever", 'Hide it where only a determined search party would find it', 'Pass it on to someone else and hope the two never meet'],
  },
  {
    id: 'fun-028', category: 'funny', topic: 'fun.ai-habit-report', family: 'habits', format: 'choice', shuffle: true,
    question: "If our spaceship's AI published a report about my daily habits, what would be its biggest complaint?",
    options: ['Snack inventory depleted again, with no remorse recorded', 'Instructions were read, understood and ignored with total confidence', 'Eleven unscheduled naps logged, three of them mid-sentence', 'Started seven tasks, finished none and described this as multitasking'],
  },
  {
    id: 'fun-029', category: 'funny', topic: 'fun.fake-phone-call', family: 'work', format: 'black_box', shuffle: false,
    question: 'Would you pretend to take a phone call just to avoid a chat with someone you know in the corridor?',
    options: ['Yes', 'No'],
  },
  {
    id: 'fun-030', category: 'funny', topic: 'fun.dog-greeting', family: 'pets', format: 'hold_breath', shuffle: true, timerSeconds: 20,
    question: 'A friend opens the door and their dog gets there first. Who do you greet first?',
    options: ['The dog, and I\'m not sorry', 'The friend, while looking at the dog', 'Both at once in one confusing sentence', 'Whoever is closest to the snacks'],
  },
];
