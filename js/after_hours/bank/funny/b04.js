// FUNNY bank, batch 4 (ids 193-246). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md (Funny section). The pilot (fun-001..030), batch 1 (fun-031..084), batch 2 (fun-085..138) and batch 3 (fun-139..192) are frozen.
// 20 Never Have I Ever, 32 choice, 1 black box, 1 hold breath.
export const FUNNY_B04 = [
  // ---- disasters (2) ----
  {
    id: 'fun-193', category: 'funny', topic: 'fun.wet-bench', family: 'disasters', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: sat on a wet bench and spent the afternoon making sure nobody walked behind me.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-194', category: 'funny', topic: 'fun.water-glass-laptop', family: 'disasters', format: 'choice', shuffle: true,
    question: 'My glass of water tips towards my laptop. Which reflex takes over?',
    options: ['Saving the laptop and watching the sandwich go under', 'Catching the glass a full second after it has landed', "Shouting 'no' at the water, which has never listened", 'Grabbing every napkin within ten metres'],
  },
  // ---- tech (2) ----
  {
    id: 'fun-195', category: 'funny', topic: 'fun.off-and-on-credit', family: 'tech', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: turned something off and on again, watched it work and taken the credit as though I had a qualification.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-196', category: 'funny', topic: 'fun.wifi-password-request', family: 'tech', format: 'choice', shuffle: true,
    question: 'A guest asks for my Wi-Fi password. Which scene follows?',
    options: ['Crawling behind the telly to read a sticker that has faded into a rumour', 'Reciting a password from memory, wrongly, three times, with growing authority', "Saying 'it's on the fridge' when it is not", 'Inventing a new password on the spot because the old one is a mystery'],
  },
  // ---- internet (2) ----
  {
    id: 'fun-197', category: 'funny', topic: 'fun.accidental-old-like', family: 'internet', format: 'nhie', shuffle: false,
    question: "Never Have I Ever: accidentally liked a photo from years ago while looking through someone's profile and seriously considered a new name and address.",
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-198', category: 'funny', topic: 'fun.oldest-open-tab', family: 'internet', format: 'choice', shuffle: true,
    question: 'Which of my open browser tabs has been there the longest?',
    options: ['The recipe I will cook once I become a different person', 'The map of a place I visited once, in case it comes up', 'An article saved for later and now carried like a stone', 'Whatever I am afraid to close in case it matters'],
    starter: 'How many tabs are open on your device right now?',
  },
  // ---- food (3) ----
  {
    id: 'fun-199', category: 'funny', topic: 'fun.toast-after-dinner-party', family: 'food', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: told a host I could not manage another bite and then made toast the moment I got home.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-200', category: 'funny', topic: 'fun.milk-date-check', family: 'food', format: 'choice', shuffle: true,
    question: 'The milk is a day past its date. How do I decide its fate?',
    options: ['Sniffing, wincing and sniffing again for a second opinion', 'Treating the date as a suggestion and pouring boldly', 'Putting it in tea first and judging the tea', 'Taking the word of whoever I can persuade to smell it'],
  },
  {
    id: 'fun-201', category: 'funny', topic: 'fun.last-of-the-ketchup', family: 'food', format: 'choice', shuffle: true,
    question: 'Down to the last of the ketchup, which method do I trust?',
    options: ['Tapping the bottom with rising desperation, as though starting an old car', 'Adding a splash of water, shaking and calling it sauce', 'Standing the bottle upside down for a week and checking daily', 'Opening a new bottle and keeping the old one as a monument'],
  },
  // ---- shopping (2) ----
  {
    id: 'fun-202', category: 'funny', topic: 'fun.just-looking-holding-it', family: 'shopping', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: told a shop assistant I was just looking while already holding the thing I had come to buy.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-203', category: 'funny', topic: 'fun.free-sample-stand', family: 'shopping', format: 'choice', shuffle: true,
    question: 'A stranger holds out a free sample on a cocktail stick. How do I play it?',
    options: ['Taking it, chewing politely and leaving without eye contact', 'Taking one, then looping round the aisle for another', 'Declaring it delicious before I have swallowed', 'Walking a wide arc round the stand and coming back later'],
  },
  // ---- travel (2) ----
  {
    id: 'fun-204', category: 'funny', topic: 'fun.one-phrase-paragraph', family: 'travel', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: learnt one phrase in a foreign language and been answered with a whole paragraph.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-205', category: 'funny', topic: 'fun.hotel-breakfast-buffet', family: 'travel', format: 'choice', shuffle: true,
    question: 'Hotel breakfast, buffet, included in the price: which plan is mine?',
    options: ['Wrapping a roll in a napkin for later, with the face of a saint', 'Starting with fruit as a statement and ignoring it afterwards', 'Making six trips, each with a more ambitious plate', "Having tea and toast and quietly marvelling at everyone else's plates"],
  },
  // ---- pets (2) ----
  {
    id: 'fun-206', category: 'funny', topic: 'fun.pet-prefers-the-box', family: 'pets', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: bought an expensive toy for a pet and watched it fall in love with the box.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-207', category: 'funny', topic: 'fun.friends-cat-picks-me', family: 'pets', format: 'choice', shuffle: true,
    question: "A friend's cat picks my lap over everyone else's. Which thought takes over?",
    options: ["'I am clearly a good person'", "'I need the loo, but I will hold on for science'", "'Nobody speak, nobody breathe'", "'This is the best thing that has happened all year'"],
    starter: 'Which animal has ever singled you out?',
  },
  // ---- dating (2) ----
  {
    id: 'fun-208', category: 'funny', topic: 'fun.claimed-hobby', family: 'dating', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: claimed to love an activity on a first date and then been invited to prove it.',
    options: ['I have.', "I haven't."],
    starter: 'What did you pretend to love?',
  },
  {
    id: 'fun-209', category: 'funny', topic: 'fun.date-mini-golf', family: 'dating', format: 'choice', shuffle: true,
    question: 'Mini golf on a first date: how competitive do I turn out to be?',
    options: ['Letting them win until I notice I am actually losing', 'Pretending not to care while keeping score in my head', 'Commentating on every shot like a broadcaster', 'Fully committed, with a practice swing and a slightly too happy celebration'],
  },
  // ---- household (2) ----
  {
    id: 'fun-210', category: 'funny', topic: 'fun.cupboard-guard', family: 'household', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: shoved the mess into one cupboard before guests arrived and then stood guard in front of it all evening.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-211', category: 'funny', topic: 'fun.mystery-light-switch', family: 'household', format: 'choice', shuffle: true,
    question: 'Which switch in my home does something nobody can explain?',
    options: ['The one by the front door, which has never visibly done anything', 'The one in the hall that controls a room on another floor', 'The one with tape over it, which I dare not peel', 'The one I have avoided for years in case it turns off something important'],
  },
  // ---- work (3) ----
  {
    id: 'fun-212', category: 'funny', topic: 'fun.as-discussed', family: 'work', format: 'nhie', shuffle: false,
    question: "Never Have I Ever: written 'as discussed' in an email about something that had never been discussed.",
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-213', category: 'funny', topic: 'fun.desk-drawer-contents', family: 'work', format: 'choice', shuffle: true,
    question: 'What would a stranger find in my desk drawer and have questions about?',
    options: ['A key to a lock I can no longer identify', 'A single battery of unknown status', 'A leaving card for a colleague who left two years ago', 'Sachets of sauce, kept for an emergency lunch'],
  },
  {
    id: 'fun-214', category: 'funny', topic: 'fun.leaving-card', family: 'work', format: 'choice', shuffle: true,
    question: 'A card for a colleague I barely know lands on my desk. Which message do I write?',
    options: ["'Good luck!' with a smiley that looks as though it is apologising", 'One joke that was better in my head and cannot now be taken back', 'The sentence above mine, reworded slightly', 'Several lines about one meeting I barely remember, which read like a speech'],
  },
  // ---- arguments (2) ----
  {
    id: 'fun-215', category: 'funny', topic: 'fun.calm-down', family: 'arguments', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: told someone to calm down and watched things get a great deal worse.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-216', category: 'funny', topic: 'fun.which-film-actor', family: 'arguments', format: 'choice', shuffle: true,
    question: 'Two of us cannot agree which film an actor was in. How does it end?',
    options: ['Phones out in eleven seconds and an answer neither of us wanted', 'Ringing the friend who will definitely know, at a rude hour', 'A bet on the washing-up that nobody remembers to collect', 'Silence, until the answer arrives at three in the morning'],
    starter: 'Which actor have you been wrongly certain about?',
  },
  // ---- childhood (2) ----
  {
    id: 'fun-217', category: 'funny', topic: 'fun.faked-stomach-ache', family: 'childhood', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: faked a stomach ache so convincingly that I had to stay ill until bedtime.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-218', category: 'funny', topic: 'fun.playground-rule', family: 'childhood', format: 'choice', shuffle: true,
    question: 'Which playground rule did I enforce with total authority?',
    options: ["Who was 'it' in tag, decided by me alone", 'The exact rules of conkers, as handed down by a legend', 'Offside, in a game with one tree and no goals', 'A secret club handshake that took longer than the club lasted'],
    starter: 'What rule did you make up and enforce?',
  },
  // ---- embarrassing (2) ----
  {
    id: 'fun-219', category: 'funny', topic: 'fun.love-you-work-call', family: 'embarrassing', format: 'nhie', shuffle: false,
    question: "Never Have I Ever: ended a work call with 'love you' and hung up before anyone could mention it.",
    options: ['I have.', "I haven't."],
    starter: 'Who did you say it to?',
  },
  {
    id: 'fun-220', category: 'funny', topic: 'fun.hug-meets-handshake', family: 'embarrassing', format: 'choice', shuffle: true,
    question: 'I lean in for a hug as the other person offers a handshake. How does it resolve?',
    options: ['Some hybrid involving elbows that neither of us will ever mention', 'Holding the handshake far too long while I work out an exit', 'A fist bump that arrives late and feels like a mistake', 'Committing to the hug anyway and finishing with a pat like a referee'],
  },
  // ---- overconfidence (2) ----
  {
    id: 'fun-221', category: 'funny', topic: 'fun.confident-directions', family: 'overconfidence', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: given a stranger directions with total confidence and then taken another route to avoid passing them again.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-222', category: 'funny', topic: 'fun.ten-minute-job', family: 'overconfidence', format: 'choice', shuffle: true,
    question: 'I say a job will take ten minutes. Which version of the afternoon do I get?',
    options: ['Four hours, two shops and a long chat with a stranger about screws', 'Ten minutes of work, after an hour spent looking for the right tool', 'A finished job and a room that looks as though a small storm has visited', "One job left half done and referred to from then on as 'the project'"],
  },
  // ---- hypotheticals (2) ----
  {
    id: 'fun-223', category: 'funny', topic: 'fun.literal-genie', family: 'hypotheticals', format: 'choice', shuffle: true,
    question: 'A genie grants any wish, as literally as it can. Which careless wish catches me out?',
    options: ["'No more washing up,' and every plate I own disappears", "'Never let me be late again,' and I now arrive everywhere three hours early", "'I wish I could fly,' and an economy ticket arrives for a seven-hour journey", "'I wish to be taller,' and I gain exactly one centimetre"],
  },
  {
    id: 'fun-224', category: 'funny', topic: 'fun.island-kitchen-grab', family: 'hypotheticals', format: 'choice', shuffle: true,
    question: 'I am sent to a desert island with one item from my kitchen, grabbed in a panic. Which item is it?',
    options: ['The kettle, because I assumed there would be a socket', 'The bread bin, because it seemed a sensible container', 'The fruit bowl, which is empty', 'The oven glove, for reasons that felt strong at the time'],
    starter: 'What would you really have grabbed?',
  },
  // ---- procrastination (2) ----
  {
    id: 'fun-225', category: 'funny', topic: 'fun.item-room-to-room', family: 'procrastination', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: carried the same item from room to room for a week because putting it away felt like a commitment.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-226', category: 'funny', topic: 'fun.fresh-start-date', family: 'procrastination', format: 'choice', shuffle: true,
    question: 'Which fresh-start date am I waiting for before I begin something properly?',
    options: ['Next Monday, which has been next Monday for months', 'The first of the month, because it feels clean', 'After my birthday, which is conveniently far away', 'Whenever I have bought the right equipment'],
  },
  // ---- preferences (2) ----
  {
    id: 'fun-227', category: 'funny', topic: 'fun.refuse-to-replace', family: 'preferences', format: 'choice', shuffle: true,
    question: 'Which worn-out object would I refuse to replace, whatever anyone says?',
    options: ['A mug with a chip that has become structural', 'A jumper with a hole I describe as ventilation', 'Slippers that now look like a pet', 'A spatula with a melted corner and a long history'],
    starter: 'What is yours, and how old is it?',
  },
  {
    id: 'fun-228', category: 'funny', topic: 'fun.washing-up-order', family: 'preferences', format: 'choice', shuffle: true,
    question: 'Which rule governs how I do the washing-up?',
    options: ['Glasses first, pans last, no discussion', 'Whatever is on top, then everything again after I find a missed fork', 'Only what I need for the next meal, the rest left to think about what it has done', 'Everything soaked overnight, as a courtesy to tomorrow-me'],
  },
  // ---- confessions (2) ----
  {
    id: 'fun-229', category: 'funny', topic: 'fun.series-without-them', family: 'confessions', format: 'nhie', shuffle: false,
    question: "Never Have I Ever: promised to wait for someone before starting a series and watched three episodes 'just to check it was any good'.",
    options: ['I have.', "I haven't."],
    starter: 'Which series did you start early?',
  },
  {
    id: 'fun-230', category: 'funny', topic: 'fun.avoid-second-greeting', family: 'confessions', format: 'black_box', shuffle: false,
    question: 'Would you take a longer route to avoid greeting the same acquaintance twice in one day?',
    options: ['Yes', 'No'],
  },
  // ---- crew-incidents (6) ----
  {
    id: 'fun-231', category: 'funny', topic: 'fun.smallest-cabin', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'Why do I always end up with the smallest cabin on the ship?',
    options: ['Because I said I did not mind, and meant it for about six seconds', 'Because the coin toss went the wrong way after I called it with total confidence', 'Because everyone else mentioned a bad back first', 'Because I turned up last, carrying a snack and no plan'],
  },
  {
    id: 'fun-232', category: 'funny', topic: 'fun.emergency-chocolate', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'The emergency chocolate is missing and the crew hold an inquiry. Which defence is mine?',
    options: ["'I was told it was for emergencies, and the day had been one'", "'It was already open when I found it'", "'The AI was in the room and said nothing'", "'I am shocked, appalled and, admittedly, a bit sticky'"],
    starter: 'Where would you hide your own emergency supply?',
  },
  {
    id: 'fun-233', category: 'funny', topic: 'fun.ai-please', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'I ask the AI to open a door and forget to say please. How does it reply?',
    options: ["'Certainly. After a short course in manners'", "'Opening. Logging. Remembering'", "'The door will consider it'", "'I opened the last six without complaint. I merely note it'"],
  },
  {
    id: 'fun-234', category: 'funny', topic: 'fun.missing-sock-aboard', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'A sock goes missing on the ship. Where does it finally turn up?',
    options: ['Behind a panel, drifting with three other socks and a pen', 'In the air filter, where it has become the subject of rumour', 'On a crewmate who has worn it for days, believing it theirs', "In the AI's records, filed under incidents"],
  },
  {
    id: 'fun-235', category: 'funny', topic: 'fun.birthday-in-transit', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'My birthday falls halfway to a distant planet. How does the crew mark it?',
    options: ['A cake made of ration bars, with a candle declared a fire hazard', 'A card signed by everyone, the AI adding a single word: noted', 'Singing over the intercom, in four keys at once', 'Breakfast as normal, then a surprise in a dark corridor'],
    starter: 'What is the strangest place you have spent a birthday?',
  },
  {
    id: 'fun-236', category: 'funny', topic: 'fun.ai-meeting-minutes', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: "The ship's AI takes the minutes of a crew meeting. Which line about me ends up in them?",
    options: ["'Left to refill a glass of water and returned forty minutes later'", "'Opened with the words quick question and stayed for twenty minutes'", "'Suggested a solution to a problem that had already been solved'", "'Coughed once, which was recorded as a vote in favour'"],
  },
  // ---- sleep (1) ----
  {
    id: 'fun-237', category: 'funny', topic: 'fun.dream-grudge', family: 'sleep', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: woken up annoyed with someone for something they did in my dream.',
    options: ['I have.', "I haven't."],
    starter: 'Who annoyed you most in a dream?',
  },
  // ---- driving (2) ----
  {
    id: 'fun-238', category: 'funny', topic: 'fun.music-down-to-park', family: 'driving', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: turned the music down so that I could see better while parking.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-239', category: 'funny', topic: 'fun.finding-the-car', family: 'driving', format: 'choice', shuffle: true,
    question: 'In a car park the size of a small town, how do I find my car?',
    options: ['Pressing the key fob in the air like a wand and walking towards any answer', 'Walking every row slowly, as though conducting an inspection', 'Studying a photo of a pillar that I took and cannot interpret', 'Standing still and trusting the lights to take pity on me'],
    starter: 'What is the longest you have spent looking for a car?',
  },
  // ---- cooking (1) ----
  {
    id: 'fun-240', category: 'funny', topic: 'fun.recipe-step-one', family: 'cooking', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: reached step six of a recipe and discovered that step one said to start the night before.',
    options: ['I have.', "I haven't."],
  },
  // ---- performing (1) ----
  {
    id: 'fun-241', category: 'funny', topic: 'fun.charades-film-title', family: 'performing', format: 'choice', shuffle: true,
    question: 'Charades, and a film title is on my card. Which mistake do I make first?',
    options: ['Pointing at the nearest object, as though that counts', "Miming the word 'the' with a confidence nobody asked for", 'Acting out the entire plot and forgetting the title', "Saying 'it's a film' for the fifth time, as if that helps"],
  },
  // ---- gym (1) ----
  {
    id: 'fun-242', category: 'funny', topic: 'fun.fitness-kit-new-job', family: 'gym', format: 'choice', shuffle: true,
    question: 'Which piece of fitness kit at home has found a different job?',
    options: ['Exercise bike, now a very expensive coat stand', 'Dumbbells that hold a door open', 'Yoga mat, still wearing its shop label', 'Skipping rope, living in a drawer with other ambitions'],
    starter: 'What is gathering dust in your home?',
  },
  // ---- weather (1) ----
  {
    id: 'fun-243', category: 'funny', topic: 'fun.dusting-of-snow', family: 'weather', format: 'choice', shuffle: true,
    question: 'A forecast promises a light dusting of snow. How do I prepare?',
    options: ['Buying enough bread and milk to see out a long winter', 'Checking whether work has closed, with real hope', 'Telling everyone in the building it is snowing, like a town crier', 'Laying out my boots by the door, an optimist to the last'],
  },
  // ---- queueing (1) ----
  {
    id: 'fun-244', category: 'funny', topic: 'fun.checkout-queue-pick', family: 'queueing', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'When four checkouts all have queues, which do I join in the first two seconds?',
    options: ['The shortest, despite the trolley piled up at the front', 'The one where the shopper ahead looks calm and unhurried', 'Whichever the person ahead of me joined, so the blame is shared', 'The one with the cashier who looks quickest, a judgement I have never once got right'],
  },
  // ---- mornings (1) ----
  {
    id: 'fun-245', category: 'funny', topic: 'fun.good-morning-before-tea', family: 'mornings', format: 'choice', shuffle: true,
    question: 'When someone says good morning before my first tea, which reply do they get?',
    options: ['Making a noise that contains the first half of the word morning', 'Waving a hand vaguely, which I count as a full reply', 'Smiling, mostly with the eyebrows', 'Saying nothing, which I regard as a decision'],
  },
  // ---- misheard (1) ----
  {
    id: 'fun-246', category: 'funny', topic: 'fun.yes-please-misheard', family: 'misheard', format: 'nhie', shuffle: false,
    question: "Never Have I Ever: said 'yes, please' to a question that turned out not to be an offer.",
    options: ['I have.', "I haven't."],
  },
];
