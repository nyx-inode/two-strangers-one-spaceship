// FUNNY bank, batch 2 (ids 085-138). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md (Funny section). The pilot (fun-001..030) and batch 1 (fun-031..084) are frozen.
// 20 Never Have I Ever, 32 choice, 1 black box, 1 hold breath.
export const FUNNY_B02 = [
  // ---- disasters (2) ----
  {
    id: 'fun-085', category: 'funny', topic: 'fun.locked-out-bins', family: 'disasters', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: locked myself out of my own home while taking the rubbish out.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-086', category: 'funny', topic: 'fun.coffee-stain-meeting', family: 'disasters', format: 'choice', shuffle: true,
    question: 'What do I do about a coffee stain that appears on my top ten minutes before an important meeting?',
    options: ['Dabbing it with a wet paper towel until it is bigger and shinier', 'Wearing a jacket through a heatwave to cover it', 'Holding a folder at chest height and never turning sideways', 'Standing under the hand dryer until I am warm, dry and late'],
  },
  // ---- tech (2) ----
  {
    id: 'fun-087', category: 'funny', topic: 'fun.print-seven-times', family: 'tech', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: pressed print, seen nothing happen and pressed it six more times, then collected seven copies.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-088', category: 'funny', topic: 'fun.update-at-the-wrong-moment', family: 'tech', format: 'choice', shuffle: true,
    question: 'What do I do when my laptop announces an update just as I am about to start work?',
    options: ["Clicking 'remind me tomorrow' for the ninth day running", 'Watching the progress bar as though my attention speeds it up', 'Closing the lid and hoping it forgets', 'Taking it as a sign and making a sandwich'],
  },
  // ---- internet (2) ----
  {
    id: 'fun-089', category: 'funny', topic: 'fun.furious-reply-deleted', family: 'internet', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: typed a furious reply to a stranger online, deleted it and felt like the bigger person.',
    options: ['I have.', "I haven't."],
    starter: 'What is the best reply you never sent?',
  },
  {
    id: 'fun-090', category: 'funny', topic: 'fun.two-identical-products', family: 'internet', format: 'choice', shuffle: true,
    question: 'How do I choose between two nearly identical products online?',
    options: ['Reading only the one-star reviews until I distrust both', 'Finding a reviewer who sounds like me and following their every word', 'Leaving both in the basket for a week to see which one I miss', 'Buying the cheaper one, then reading reviews that prove I was right'],
  },
  // ---- food (2) ----
  {
    id: 'fun-091', category: 'funny', topic: 'fun.fridge-second-look', family: 'food', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: opened the fridge, forgotten what I wanted, closed it and opened it again hoping the light would remind me.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-092', category: 'funny', topic: 'fun.biscuit-dunking', family: 'food', format: 'choice', shuffle: true,
    question: 'What happens when I dunk a biscuit in my tea?',
    options: ['I lose the bottom half and fish it out with a teaspoon', 'I time it perfectly and feel briefly like a professional', 'I take it out so quickly that the tea barely knows I was there', 'I leave it, forget it and find the sediment later'],
    starter: 'What is the worst thing you have ever done to a biscuit?',
  },
  // ---- shopping (2) ----
  {
    id: 'fun-093', category: 'funny', topic: 'fun.saving-money-by-spending', family: 'shopping', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: bought something I did not need because I was saving money on it.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-094', category: 'funny', topic: 'fun.return-bag-by-the-door', family: 'shopping', format: 'choice', shuffle: true,
    question: 'What happens to something I fully intend to take back to the shop?',
    options: ['It sits in its bag by the front door until the refund period ends', 'I take it back and leave with something else as well', 'The receipt turns up a week after the deadline', 'I decide it was a sensible purchase all along'],
  },
  // ---- travel (2) ----
  {
    id: 'fun-095', category: 'funny', topic: 'fun.hotel-wrong-door', family: 'travel', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: blamed the key card for a full minute before noticing I was at the wrong hotel room.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-096', category: 'funny', topic: 'fun.unpacking-after-weekend', family: 'travel', format: 'choice', shuffle: true,
    question: 'What do I find when I unpack after a weekend away?',
    options: ['Five unworn outfits and one jumper worn four days running', 'Three books I never opened', 'Everything except the thing I actually needed', 'A snack I forgot about, now of historical interest'],
  },
  // ---- pets (2) ----
  {
    id: 'fun-097', category: 'funny', topic: 'fun.pet-asleep-on-me', family: 'pets', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: missed something important because a pet fell asleep on me and I could not bear to move.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-098', category: 'funny', topic: 'fun.seagull-chips', family: 'pets', format: 'choice', shuffle: true,
    question: 'What do I do when a seagull eyes my chips?',
    options: ['Eating faster with one arm around the bag', 'Holding eye contact and waiting for it to blink', 'Offering one chip as a peace treaty and losing the lot', 'Retreating indoors to watch it through the window'],
  },
  // ---- dating (2) ----
  {
    id: 'fun-099', category: 'funny', topic: 'fun.dessert-already-ordered', family: 'dating', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: stayed on a bad date until dessert arrived because I had already ordered it.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-100', category: 'funny', topic: 'fun.first-date-goodbye', family: 'dating', format: 'choice', shuffle: true,
    question: 'How do I say goodbye after a first date?',
    options: ['A hug that lasts a few seconds longer than either of us planned', 'A handshake that I analyse all the way home', 'A wave, followed by a walk in entirely the wrong direction', "A cheerful 'safe journey', like a tour guide"],
    starter: 'What is the most awkward goodbye you have ever managed?',
  },
  // ---- household (3) ----
  {
    id: 'fun-101', category: 'funny', topic: 'fun.thermostat-secret', family: 'household', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: nudged the thermostat up in secret and denied it when someone asked who had touched it.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-102', category: 'funny', topic: 'fun.boiler-nod', family: 'household', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: nodded knowingly while a plumber explained my own boiler to me.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-103', category: 'funny', topic: 'fun.clean-clothes-pile', family: 'household', format: 'choice', shuffle: true,
    question: 'Where do I keep clothes that are clean but not put away?',
    options: ['On a chair that has become a second wardrobe', 'In the basket I dress from every morning', 'On the bed, until bedtime demands a decision', 'On the airer, which has started to count as furniture'],
    starter: 'How tall is the pile right now?',
  },
  // ---- work (2) ----
  {
    id: 'fun-104', category: 'funny', topic: 'fun.email-rewrite', family: 'work', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: rewritten a two-line email five times to make it sound relaxed.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-105', category: 'funny', topic: 'fun.friday-last-hour', family: 'work', format: 'choice', shuffle: true,
    question: 'What does my last hour at work on a Friday look like?',
    options: ['Tidying my desk so it looks like progress', 'Sending one cheerful email to cover the whole afternoon', "Answering every question with 'let's pick this up Monday'", 'Walking to the kitchen with an empty mug, three times'],
  },
  // ---- arguments (2) ----
  {
    id: 'fun-106', category: 'funny', topic: 'fun.bet-then-check', family: 'arguments', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: bet someone I was right and quietly checked my phone before we shook on it.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-107', category: 'funny', topic: 'fun.who-said-what', family: 'arguments', format: 'choice', shuffle: true,
    question: 'How does an argument about who said what usually end?',
    options: ['Someone produces a screenshot and the room goes quiet', 'We both become suddenly certain about the exact tone of voice', 'We realise we are hungry and settle for a draw', "Someone says 'agree to disagree' and leaves with the win"],
  },
  // ---- childhood (2) ----
  {
    id: 'fun-108', category: 'funny', topic: 'fun.forged-signature', family: 'childhood', format: 'nhie', shuffle: false,
    question: "Never Have I Ever: forged a signature on a school form and misspelt my parent's name.",
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-109', category: 'funny', topic: 'fun.homework-excuse', family: 'childhood', format: 'choice', shuffle: true,
    question: 'Which excuse did I use most often for homework I had not done?',
    options: ['I left it on the bus', 'I did it, but it is at home', 'I thought it was due next week, and so did everyone near me', 'I was ill when it was set, so how could I have known?'],
    starter: 'What was the worst excuse you ever tried?',
  },
  // ---- embarrassing (2) ----
  {
    id: 'fun-110', category: 'funny', topic: 'fun.introduction-forgot-name', family: 'embarrassing', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: started introducing two people and realised halfway through that I had forgotten one of their names.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-111', category: 'funny', topic: 'fun.greeted-wrong-stranger', family: 'embarrassing', format: 'choice', shuffle: true,
    question: 'What do I do after greeting a stranger like an old friend by mistake?',
    options: ['Asking them for directions as though that was always the plan', "Saying 'sorry, you look like someone I know' and leaving it there", 'Chatting for so long that we nearly swap numbers', 'Walking on a few steps, then searching my bag for something that does not exist'],
  },
  // ---- overconfidence (2) ----
  {
    id: 'fun-112', category: 'funny', topic: 'fun.flat-pack-spare-screws', family: 'overconfidence', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: skipped the instructions on flat-pack furniture and finished with screws left over.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-113', category: 'funny', topic: 'fun.shouting-advice-at-tv', family: 'overconfidence', format: 'choice', shuffle: true,
    question: 'What would I shout advice about at the television?',
    options: ['Tactics, to a football manager who cannot hear me', 'Seasoning, to a chef who has just won an award', 'Which box to pick, to a contestant who has already picked', 'Footwork, to a dancer who has been doing this for twenty years'],
  },
  // ---- hypotheticals (2) ----
  {
    id: 'fun-114', category: 'funny', topic: 'fun.tiny-village', family: 'hypotheticals', format: 'choice', shuffle: true,
    question: 'If I moved to a very small village, what would I be known for within a week?',
    options: ['Asking where the nearest anything is, every day', 'Holding a strong opinion about the bus timetable', 'Walking past the same house three times while looking for my own', 'Winning something at the village fete by accident'],
    starter: 'What would the village call you?',
  },
  {
    id: 'fun-115', category: 'funny', topic: 'fun.inherited-lighthouse', family: 'hypotheticals', format: 'choice', shuffle: true,
    question: 'If I inherited a lighthouse, what would I do in the first week?',
    options: ['Give every room a dramatic name', 'Greet passing boats until one greets me back', 'Make a long to-do list with the lamp at the bottom', 'Tell everyone I know, then discover how far away it is'],
  },
  // ---- procrastination (2) ----
  {
    id: 'fun-116', category: 'funny', topic: 'fun.unopened-letter', family: 'procrastination', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: left a letter unopened for weeks because I knew roughly what it said.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-117', category: 'funny', topic: 'fun.night-before-deadline', family: 'procrastination', format: 'choice', shuffle: true,
    question: 'What do I do the night before a deadline I have known about for weeks?',
    options: ['Discovering a level of focus I had access to all along', 'Telling myself I work better under pressure, as I do every time', 'Going to bed early and trusting the morning version of me', 'Starting a bigger, better version that I will not finish'],
  },
  // ---- preferences (2) ----
  {
    id: 'fun-118', category: 'funny', topic: 'fun.empty-carriage-seat', family: 'preferences', format: 'choice', shuffle: true,
    question: 'Where do I sit in an almost empty train carriage?',
    options: ['Forward-facing by a window, as nature intended', 'At a table, spreading my bags out like a territory', 'Next to the door, ready for a brisk exit', 'As far from everyone as possible, until someone sits right next to me'],
    starter: 'Do you have a train seat you would defend?',
  },
  {
    id: 'fun-119', category: 'funny', topic: 'fun.three-am-sound', family: 'sleep', format: 'choice', shuffle: true,
    question: 'Which sound would have me searching for its source at three in the morning?',
    options: ['A drip I can count, from a tap that was fine yesterday', 'A rustle I have decided is a mouse and will not investigate', 'A distant thud, which I explain away as the radiators', 'A single beep, once a minute, from somewhere I cannot locate'],
    starter: 'What is the noise that gets you every time?',
  },
  // ---- confessions (2) ----
  {
    id: 'fun-120', category: 'funny', topic: 'fun.book-from-the-film', family: 'confessions', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: claimed to have read a book when I only knew the film.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-121', category: 'funny', topic: 'fun.buying-out-of-politeness', family: 'confessions', format: 'black_box', shuffle: false,
    question: 'Would you buy something you did not want because the shop assistant had been so helpful?',
    options: ['Yes', 'No'],
  },
  // ---- crew-incidents (6) ----
  {
    id: 'fun-122', category: 'funny', topic: 'fun.ai-reply-to-diy-repair', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: "What would the ship's AI say when I announce that I will fix the fault myself?",
    options: ['Noted. I have already started the emergency procedure', 'Please read that sentence back to yourself slowly', 'I will log your confidence and my concern in separate files', 'I have booked a professional and not told you'],
  },
  {
    id: 'fun-123', category: 'funny', topic: 'fun.drill-and-lunch', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'What do I do with my lunch when a safety drill alarm sounds?',
    options: ['Take it with me, as a matter of safety', 'Finish it in four bites, then join the drill', 'Wrap it carefully and ask the AI to guard it', 'Leave it behind and think about it throughout the drill'],
  },
  {
    id: 'fun-124', category: 'funny', topic: 'fun.cabin-wall-decor', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'What would I put on the wall of my tiny crew cabin to make it feel like home?',
    options: ['A calendar with every day crossed off, including the future ones', "A photo of a beach, labelled 'the view'", 'A list of rules the crew do not know they have broken', 'A small flag for a country I have just invented'],
    starter: 'Which of these would you actually put up?',
  },
  {
    id: 'fun-125', category: 'funny', topic: 'fun.noise-in-the-walls', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'What would the crew name the mystery noise in the walls?',
    options: ['Gary, who is now blamed for everything', 'A very formal name, so we can send it formal complaints', 'Something polite, so it does not take offence', 'Nothing, because naming it would mean admitting it lives here'],
    starter: 'What would you have called it?',
  },
  {
    id: 'fun-126', category: 'funny', topic: 'fun.day-ninety-opinion', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'On day ninety of a long trip, what would I hold an irrational opinion about?',
    options: ['The exact noise a crewmate makes when opening a packet', 'Whose turn it is to choose the film, which is now law', 'The correct way to fold a blanket, which only I know', "A shelf that I now own by squatters' rights"],
  },
  {
    id: 'fun-127', category: 'funny', topic: 'fun.intercom-mistake', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'What would go wrong the first time I speak on the intercom?',
    options: ['Announcing a private thought to the entire crew', 'Pressing the button and saying nothing for ten seconds', "Ending every message with 'over' because it feels right", 'Testing it, then testing it again, until someone asks me to stop'],
  },
  // ---- sleep (1) ----
  {
    id: 'fun-128', category: 'funny', topic: 'fun.awake-replaying-old-remark', family: 'sleep', format: 'choice', shuffle: true,
    question: 'What happens when I lie awake replaying something awkward I said years ago?',
    options: ['I relive it in full detail, then improve my answer', 'I wince quietly and tell nobody', 'I plan an apology to someone who forgot it long ago', 'I check the clock and work out how tired tomorrow will be'],
  },
  // ---- driving (2) ----
  {
    id: 'fun-129', category: 'funny', topic: 'fun.scenic-route-cover', family: 'driving', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: missed a turning and told the passenger I was taking the scenic route.',
    options: ['I have.', "I haven't."],
    starter: 'What is the longest you have kept up a cover story for a wrong turn?',
  },
  {
    id: 'fun-130', category: 'funny', topic: 'fun.passenger-route-opinion', family: 'driving', format: 'choice', shuffle: true,
    question: 'What do I do as a passenger when the driver ignores the route I would have taken?',
    options: ['Pressing an imaginary brake pedal', "Saying 'interesting choice' in a tone that carries", 'Checking the map at every junction, to build a case', 'Staring out of the window with great dignity'],
  },
  // ---- cooking (1) ----
  {
    id: 'fun-131', category: 'funny', topic: 'fun.recipe-by-feel', family: 'cooking', format: 'choice', shuffle: true,
    question: 'What happens when I decide to cook a recipe by feel?',
    options: ['It is delicious once and impossible to repeat', 'I add so many extras that it becomes a different recipe', 'I taste it so often that there is less to serve', 'It looks nothing like the photograph and I blame the photograph'],
  },
  // ---- gifts (1) ----
  {
    id: 'fun-132', category: 'funny', topic: 'fun.gift-kept-for-myself', family: 'gifts', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: bought someone a present, liked it too much and kept it for myself.',
    options: ['I have.', "I haven't."],
  },
  // ---- performing (1) ----
  {
    id: 'fun-133', category: 'funny', topic: 'fun.signature-dance-move', family: 'performing', format: 'choice', shuffle: true,
    question: 'What is my signature move on a dance floor?',
    options: ['A confident shuffle that goes nowhere', 'Pointing at friends from across the room', 'Swaying gently while holding a plate of buffet food', 'Clapping on the wrong beat with total commitment'],
    starter: 'Describe your move without actually doing it.',
  },
  // ---- gym (1) ----
  {
    id: 'fun-134', category: 'funny', topic: 'fun.same-machine-ten-minutes', family: 'gym', format: 'choice', shuffle: true,
    question: 'Why am I still on the same gym machine after ten minutes?',
    options: ['It has a screen showing something I want to watch', 'I have forgotten how to adjust the seat and will not ask', 'Someone is waiting for it and I am not going to look', 'I am resting between sets and the rest has become the workout'],
    starter: 'What have you pretended to know how to use at the gym?',
  },
  // ---- weather (1) ----
  {
    id: 'fun-135', category: 'funny', topic: 'fun.first-sunny-day', family: 'weather', format: 'choice', shuffle: true,
    question: 'What do I do on the first properly sunny day of the year?',
    options: ["Wearing shorts immediately and shivering by four o'clock", 'Staying indoors and complaining that it is too bright', 'Spending all day outside and ending up red on one side', 'Photographing the sky and sending it to people who can see it'],
  },
  // ---- queueing (1) ----
  {
    id: 'fun-136', category: 'funny', topic: 'fun.lift-door-sprinter', family: 'queueing', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'What do I do when a lift door is closing and someone is sprinting towards it?',
    options: ['Press the open button with a heroic expression', 'Hunt for the open button and press every other one first', 'Hold the door with my arm and regret it immediately', 'Stare straight ahead and hope somebody else deals with it'],
  },
  // ---- mornings (1) ----
  {
    id: 'fun-137', category: 'funny', topic: 'fun.dressed-for-saturday', family: 'mornings', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: got fully dressed for work before realising it was Saturday.',
    options: ['I have.', "I haven't."],
  },
  // ---- misheard (1) ----
  {
    id: 'fun-138', category: 'funny', topic: 'fun.unintelligible-announcements', family: 'misheard', format: 'choice', shuffle: true,
    question: 'Which kind of announcement do I never hear properly?',
    options: ['The one on the train platform, so I follow whoever looks certain', 'The one from the cockpit, which sounds like a calm cough', 'The one in the supermarket, which I assume concerns a lost trolley', 'The one at the swimming pool, after which I stay put until someone else moves'],
  },
];
