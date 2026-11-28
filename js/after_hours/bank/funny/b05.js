// FUNNY bank, batch 5 (ids 247-300). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md (Funny section). The pilot (fun-001..030) and batches 1-4 (fun-031..246) are frozen.
// 24 Never Have I Ever, 29 choice, 0 black box, 1 hold breath.
export const FUNNY_B05 = [
  // ---- disasters (3) ----
  {
    id: 'fun-247', category: 'funny', topic: 'fun.broken-escalator-lurch', family: 'disasters', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: stepped onto a broken escalator and lurched as though the floor had betrayed me.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-248', category: 'funny', topic: 'fun.stuck-in-jumper', family: 'disasters', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: got stuck halfway out of a jumper and stayed there, arms in the air, weighing up my options.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-249', category: 'funny', topic: 'fun.stubbed-toe-reaction', family: 'disasters', format: 'choice', shuffle: true,
    question: 'When I stub my toe on the bed frame, what comes out of me?',
    options: ['A word I would not say in front of my grandmother', 'A silent scream using my whole face', "A dignified 'ow', followed by hopping into another room", 'A short speech to the furniture about where it has chosen to stand'],
    starter: 'Which piece of furniture has caught you out the most?',
  },
  // ---- social-awkwardness (1) ----
  {
    id: 'fun-250', category: 'funny', topic: 'fun.push-pull-door', family: 'social-awkwardness', format: 'choice', shuffle: true,
    question: 'When a door says pull and I push, what happens next?',
    options: ['Pushing harder, in case the sign is the one that is mistaken', 'Pulling with the air of someone who meant to start there', 'Checking who saw, then pushing again to be sure', 'Standing there as though I am waiting for somebody'],
  },
  // ---- tech (1) ----
  {
    id: 'fun-251', category: 'funny', topic: 'fun.switched-off-socket', family: 'tech', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: left something charging overnight and woken up to find the socket was switched off at the wall.',
    options: ['I have.', "I haven't."],
  },
  // ---- internet (2) ----
  {
    id: 'fun-252', category: 'funny', topic: 'fun.comments-first', family: 'internet', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: read the comments before the article and formed a whole opinion from them alone.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-253', category: 'funny', topic: 'fun.recipe-life-story', family: 'internet', format: 'choice', shuffle: true,
    question: 'When a recipe page opens with a long story about somebody\'s summer, what do I do?',
    options: ["Hunting for the 'jump to recipe' button as though it were a lifeboat", 'Reading every word and ending up fond of their grandmother', 'Scrolling too far, then scrolling back for the one ingredient hidden in the story', 'Giving up and cooking it from memory, wrongly'],
    starter: 'What have you cooked from memory and got wrong?',
  },
  // ---- food (3) ----
  {
    id: 'fun-254', category: 'funny', topic: 'fun.hidden-good-biscuits', family: 'food', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: hidden the good biscuits behind the plain ones so nobody else would find them.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-255', category: 'funny', topic: 'fun.wrong-dish-arrives', family: 'food', format: 'choice', shuffle: true,
    question: 'How do I handle it when the waiter puts the wrong dish in front of me?',
    options: ['Eating it with a brave face and deciding I wanted it all along', "Whispering 'I think this might be someone else's' to my own lap", 'Waiting to see if the waiter notices, which has never once happened', 'Watching my real dish go to another table and saying nothing'],
  },
  {
    id: 'fun-256', category: 'funny', topic: 'fun.tea-round-reply', family: 'food', format: 'choice', shuffle: true,
    question: 'When someone asks if anybody wants a tea, what do I say?',
    options: ['Saying no, then asking for a sip of everyone else\'s', "Saying 'only if you're making one' with my mug already in hand", 'Offering to help, then staying exactly where I am', 'Placing an order so precise that it needs a diagram'],
  },
  // ---- shopping (2) ----
  {
    id: 'fun-257', category: 'funny', topic: 'fun.free-delivery-threshold', family: 'shopping', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: added one more item to reach the free delivery limit and spent more than the delivery would have cost.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-258', category: 'funny', topic: 'fun.changing-room-exit', family: 'shopping', format: 'choice', shuffle: true,
    question: 'I try on four things and buy none of them. How do I leave the changing room?',
    options: ['Hanging every item back neatly to prove I am a good person', "Telling the assistant 'it's not quite me', as though we have history", 'Buying a scented candle so that the visit feels like a result', 'Walking out with a hanger still in my hand'],
    starter: 'What did you last try on and abandon?',
  },
  // ---- travel (2) ----
  {
    id: 'fun-259', category: 'funny', topic: 'fun.souvenir-at-home', family: 'travel', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: bought a holiday souvenir and later found the same one on sale in a shop near my house.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-260', category: 'funny', topic: 'fun.flight-delay-hours', family: 'travel', format: 'choice', shuffle: true,
    question: 'My flight is delayed by five hours. How do I spend them?',
    options: ['Reading the ingredients on every snack in the shop and buying none', 'Eating with ambition at every outlet in the terminal', 'Claiming a patch of floor by a socket and defending it', 'Watching the departures board as though it might change out of pity'],
    starter: 'What is the longest you have waited at an airport?',
  },
  // ---- pets (1) ----
  {
    id: 'fun-261', category: 'funny', topic: 'fun.blamed-the-pet', family: 'pets', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: blamed a pet for a mess I made and been believed.',
    options: ['I have.', "I haven't."],
  },
  // ---- dating (3) ----
  {
    id: 'fun-262', category: 'funny', topic: 'fun.date-outfit-changes', family: 'dating', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: changed outfit four times before a date and then gone out in the first one.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-263', category: 'funny', topic: 'fun.date-teeth-since-starter', family: 'dating', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: noticed something in my teeth on a date and realised it had been there since the starter.',
    options: ['I have.', "I haven't."],
    starter: 'What have you walked around with in your teeth for far too long?',
  },
  {
    id: 'fun-264', category: 'funny', topic: 'fun.date-hobbies-claim', family: 'dating', format: 'choice', shuffle: true,
    question: 'When a date asks what I do for fun, what do I say?',
    options: ["'Reading', meaning the first chapter of several books", "'Cooking', meaning I assemble things", "'Walking', meaning I go to the shop the long way", "'Travel', meaning one holiday that I mention in every conversation"],
  },
  // ---- household (3) ----
  {
    id: 'fun-265', category: 'funny', topic: 'fun.keeping-the-box', family: 'household', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: kept the box something came in for the whole warranty and several years after.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-266', category: 'funny', topic: 'fun.bin-lorry-chase', family: 'household', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: chased the bin lorry down the street in my pyjamas, holding a single bag.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-267', category: 'funny', topic: 'fun.cupboard-avalanche', family: 'household', format: 'choice', shuffle: true,
    question: 'Which cupboard in my home should be opened with one hand ready to catch things?',
    options: ['The one full of plastic tubs and not one matching lid', 'The one above the oven, where things go to be forgotten', 'The one under the stairs, which may have developed an ecosystem', 'The one with the wrapping paper, which unrolls on contact'],
    starter: 'What is the most unlikely thing that has fallen out of one of your cupboards?',
  },
  // ---- work (3) ----
  {
    id: 'fun-268', category: 'funny', topic: 'fun.any-questions-email', family: 'work', format: 'nhie', shuffle: false,
    question: "Never Have I Ever: ended an email with 'let me know if you have any questions' and hoped very much that nobody would.",
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-269', category: 'funny', topic: 'fun.passive-aggressive-note', family: 'work', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: written a passive-aggressive note and then spent an hour worrying about its tone.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-270', category: 'funny', topic: 'fun.honest-job-title', family: 'work', format: 'choice', shuffle: true,
    question: 'If my job title were completely honest, what would it say?',
    options: ['Senior person who knows where the good pens are', 'Head of being copied in on things', "Chief officer of saying 'let's take this offline'", 'Director of looking at spreadsheets until they give in'],
  },
  // ---- arguments (1) ----
  {
    id: 'fun-271', category: 'funny', topic: 'fun.how-long-ago', family: 'arguments', format: 'choice', shuffle: true,
    question: 'We disagree about how long ago something happened. What is my evidence?',
    options: ["'It was before I changed jobs, because I remember the commute'", "'It was that summer, because of what you were wearing'", "'It must have been then, because I still had that jumper'", "'I know exactly, because it was the week of the thing with the car'"],
    starter: 'Which event do you still date by a haircut?',
  },
  // ---- childhood (2) ----
  {
    id: 'fun-272', category: 'funny', topic: 'fun.show-and-tell-invention', family: 'childhood', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: invented something impressive about myself for show and tell.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-273', category: 'funny', topic: 'fun.early-present-surprise', family: 'childhood', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: found my own birthday present early and then practised my surprised face.',
    options: ['I have.', "I haven't."],
    starter: 'Where did you search for hidden presents?',
  },
  // ---- embarrassing (2) ----
  {
    id: 'fun-274', category: 'funny', topic: 'fun.new-haircut-verdict', family: 'embarrassing', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'When a friend shows me their new haircut and waits for a verdict, what comes out in the first two seconds?',
    options: ["'It really suits you', in a voice slightly too high", "'Wow!', followed by a long silence", "'It's so different!', delivered as a plain fact", "'Have you had it long?', about a haircut that is clearly new"],
    starter: 'What did you say about a haircut that you regretted?',
  },
  {
    id: 'fun-275', category: 'funny', topic: 'fun.caught-talking-to-self', family: 'embarrassing', format: 'choice', shuffle: true,
    question: 'When a stranger catches me talking to myself in the street, what is my cover story?',
    options: ['Pretending I was on a call, with no phone in sight', 'Turning it into a hum, as though it had been a song', 'Asking them a question so that it looks like a conversation', 'Carrying on, to establish myself as a local character'],
  },
  // ---- overconfidence (1) ----
  {
    id: 'fun-276', category: 'funny', topic: 'fun.authority-no-sources', family: 'overconfidence', format: 'choice', shuffle: true,
    question: 'Which subject do I explain to visitors with complete authority and no sources?',
    options: ['The history of a building I walk past every day', 'Where a common phrase comes from, which sounds right', 'Which animal would beat which in a fight', 'How a machine works, though I have never opened one'],
    starter: 'What did you once state as fact that turned out to be invented?',
  },
  // ---- hypotheticals (3) ----
  {
    id: 'fun-277', category: 'funny', topic: 'fun.new-room-in-home', family: 'hypotheticals', format: 'choice', shuffle: true,
    question: 'If I found a room in my home that had never been there, what would I do?',
    options: ['Going in at once and regretting it quickly', "Putting a chair across the entrance and calling it next week's problem", 'Knocking first, in case someone is in', 'Telling everyone it was always there and I simply never mentioned it'],
  },
  {
    id: 'fun-278', category: 'funny', topic: 'fun.mayor-for-a-day', family: 'hypotheticals', format: 'choice', shuffle: true,
    question: 'If I became mayor of a small town for a day, what would my first announcement be?',
    options: ['A bell to start a town-wide break at four', 'A statue of me, caught mid-search for my keys', 'A fast lane on every pavement', 'A fine for anyone who does not indicate'],
    starter: 'What would your statue be doing?',
  },
  {
    id: 'fun-279', category: 'funny', topic: 'fun.museum-room-of-me', family: 'hypotheticals', format: 'choice', shuffle: true,
    question: 'If a museum gave a whole room to me, what would the main exhibit be?',
    options: ['A carrier bag containing only other carrier bags', 'A shelf of books bought with great confidence and never opened', "A glass case of notes saying 'must remember', from various years", 'A recreation of my usual spot, still warm'],
    starter: 'What would be in your glass case?',
  },
  // ---- procrastination (1) ----
  {
    id: 'fun-280', category: 'funny', topic: 'fun.snoozed-reminder', family: 'procrastination', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: snoozed the same reminder so many times that it became part of my routine.',
    options: ['I have.', "I haven't."],
  },
  // ---- preferences (1) ----
  {
    id: 'fun-281', category: 'funny', topic: 'fun.save-for-last', family: 'preferences', format: 'choice', shuffle: true,
    question: 'Which bite of a meal do I save for the end?',
    options: ['A perfect roast potato, guarded since the first forkful', 'The one forkful that contains everything on the plate', 'The sauce, for a ceremonial mop with bread', 'Whatever has gone cold, because I secretly prefer it'],
  },
  // ---- confessions (2) ----
  {
    id: 'fun-282', category: 'funny', topic: 'fun.bag-on-empty-seat', family: 'confessions', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: kept the seat beside me free by putting my bag on it and studying the window.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-283', category: 'funny', topic: 'fun.sincere-no-evidence', family: 'confessions', format: 'choice', shuffle: true,
    question: 'Which sentence do I say with complete sincerity and no evidence?',
    options: ["'I'm sure I turned the iron off'", "'It's definitely in the bag'", "'I did read the instructions'", "'I know exactly where I put it'"],
  },
  // ---- crew-incidents (5) ----
  {
    id: 'fun-284', category: 'funny', topic: 'fun.crew-hobby-regret', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: "Which hobby would I take up on a six-month trip, to the crew's lasting regret?",
    options: ['A harmonica, with exactly one tune', 'Whittling, with no wood on board', 'Learning a language by shouting it down corridors', 'A diary, read aloud at dinner'],
  },
  {
    id: 'fun-285', category: 'funny', topic: 'fun.crew-first-words-planet', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'What would my first words be on stepping onto an unexplored planet?',
    options: ["'One small step...', and then I forget the rest", "'Is it safe to take my helmet off?', with my helmet already off", "'I would like to speak to whoever is in charge'", "'Nobody mention that I tripped on the ladder'"],
    starter: 'What would you really say first?',
  },
  {
    id: 'fun-286', category: 'funny', topic: 'fun.crew-small-talent', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'Which small talent would make me the most popular on a long voyage?',
    options: ['Cutting hair in a line that is mostly straight', 'Knowing the words to every song, if not the tune', 'Making a bowl of noodles feel like an occasion', 'Folding towels into animals'],
  },
  {
    id: 'fun-287', category: 'funny', topic: 'fun.crew-borrowed-fifty-days', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: "Which thing of mine did a crewmate borrow 'for a minute' fifty days ago?",
    options: ['The good torch, which now lives in their pocket', 'A pen with my initials on it, which they have been chewing', 'My one decent towel, now serving as a flag', 'The last of the hot sauce, with a promise attached'],
    starter: 'What have you lent out and never seen again?',
  },
  {
    id: 'fun-288', category: 'funny', topic: 'fun.crew-weekly-shower', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'How do I treat the four-minute weekly shower allowance on board?',
    options: ['Standing under the water in total silence, like a ceremony', 'Finishing in two minutes and keeping the rest as savings', 'Singing, which the whole corridor can hear through the wall', 'Planning every second in advance, like a heist'],
  },
  // ---- sleep (1) ----
  {
    id: 'fun-289', category: 'funny', topic: 'fun.woken-by-own-snore', family: 'sleep', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: woken myself up with my own snore and then lain very still in case anyone had heard.',
    options: ['I have.', "I haven't."],
  },
  // ---- driving (1) ----
  {
    id: 'fun-290', category: 'funny', topic: 'fun.wipers-for-indicator', family: 'driving', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: switched on the windscreen wipers instead of the indicator and carried on as though that was the plan.',
    options: ['I have.', "I haven't."],
  },
  // ---- cooking (1) ----
  {
    id: 'fun-291', category: 'funny', topic: 'fun.tea-towel-smoke-alarm', family: 'cooking', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: fanned the smoke alarm with a tea towel while telling everyone it was fine.',
    options: ['I have.', "I haven't."],
  },
  // ---- gifts (1) ----
  {
    id: 'fun-292', category: 'funny', topic: 'fun.expiring-voucher', family: 'gifts', format: 'choice', shuffle: true,
    question: 'Which gift voucher is quietly expiring in my wallet?',
    options: ['A restaurant voucher that runs out the week I am away', 'A voucher for a shop in a town I do not live in', 'A spa voucher that I am too busy to book and too proud to waste', 'A voucher for a shop that has since closed, kept for sentimental reasons'],
    starter: 'What is the oldest voucher you have ever lost track of?',
  },
  // ---- performing (2) ----
  {
    id: 'fun-293', category: 'funny', topic: 'fun.early-applause', family: 'performing', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: started applauding before a performance had ended and kept going so that it looked deliberate.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-294', category: 'funny', topic: 'fun.few-words-party', family: 'performing', format: 'choice', shuffle: true,
    question: 'When I am asked to say a few words at a party, what do I do?',
    options: ["Beginning with 'I'm not good at this' and then proving it for four minutes", 'Telling a joke that I can feel failing in real time', 'Thanking everyone present and, by mistake, someone who is not', "Raising a glass and saying 'well, cheers' as the entire speech"],
  },
  // ---- gym (1) ----
  {
    id: 'fun-295', category: 'funny', topic: 'fun.class-hardest-part', family: 'gym', format: 'choice', shuffle: true,
    question: 'Which part of an exercise class do I commit to hardest?',
    options: ['The mat setup, adjusted until it is geometrically perfect', 'The final stretch, performed as though it were the main event', 'The water break, which I treat as a sport', 'The exit, which I do with surprising speed'],
  },
  // ---- weather (1) ----
  {
    id: 'fun-296', category: 'funny', topic: 'fun.umbrella-inside-out', family: 'weather', format: 'choice', shuffle: true,
    question: 'My umbrella flips inside out in the wind. What do I do?',
    options: ['Carrying on, holding it up as though it were meant to look like that', 'Wrestling it back into shape like someone arm-wrestling the weather', 'Binning it with a short, formal farewell', 'Joining a stranger under theirs and chatting as though we had planned it'],
  },
  // ---- queueing (1) ----
  {
    id: 'fun-297', category: 'funny', topic: 'fun.are-you-in-the-queue', family: 'queueing', format: 'choice', shuffle: true,
    question: 'When a stranger asks whether I am in the queue and I am merely standing nearby, what do I say?',
    options: ["Saying 'I think so', which settles nothing", "Saying 'go ahead' and then wondering what I have given away", 'Giving a shrug that costs me my place', "Saying 'yes', though I am only reading the sign"],
  },
  // ---- mornings (1) ----
  {
    id: 'fun-298', category: 'funny', topic: 'fun.forgotten-hot-drink', family: 'mornings', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: made a hot drink at breakfast and found it, still full and cold, at lunchtime.',
    options: ['I have.', "I haven't."],
  },
  // ---- misheard (2) ----
  {
    id: 'fun-299', category: 'funny', topic: 'fun.mispronounced-from-reading', family: 'misheard', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: said a word wrongly for years because I had only ever read it.',
    options: ['I have.', "I haven't."],
    starter: 'Which word did you say wrongly for the longest?',
  },
  {
    id: 'fun-300', category: 'funny', topic: 'fun.name-wrong-third-time', family: 'misheard', format: 'choice', shuffle: true,
    question: 'When someone gets my name wrong for the third time, what do I do?',
    options: ['Answering to it, since I now seem to be someone else', 'Correcting them gently, then giving up at the fourth', 'Introducing myself again as though we had never met', 'Starting to use the wrong name myself, to be polite'],
  },
];
