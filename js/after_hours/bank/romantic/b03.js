// ROMANTIC bank, batch 3 (ids 141-195). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md; rules are in docs/AIRLOCK_AUTHORING_GUIDE.md. The pilot, batch 1 and batch 2 are frozen.
// Written for new, established and long-distance couples; no shared home is assumed unless the idea is about one.
export const ROMANTIC_B03 = [
  // ---- chemistry (3) ----
  {
    id: 'rom-141', category: 'romantic', topic: 'rom.how-you-say-my-name', family: 'chemistry', format: 'choice', shuffle: true,
    question: 'How would you say my name to give me a shiver?',
    options: ['Slowly, as if you are enjoying it', 'Half asleep, before your eyes are open', 'Across a loud room, so I hear it anyway', 'In full, the way you do when you are teasing me'],
    starter: 'Has anyone ever said your name in a way you still remember?',
  },
  {
    id: 'rom-142', category: 'romantic', topic: 'rom.walking-into-a-room', family: 'chemistry', format: 'choice', shuffle: true,
    question: 'When you walk into a room, what catches my eye first?',
    options: ['Your unhurried walk, as if the place belongs to you', 'Your eyes sweeping the room until they land on me', 'The pause in the doorway before you step in', 'The way you greet everyone else and save me for last'],
  },
  {
    id: 'rom-143', category: 'romantic', topic: 'rom.charged-silence', family: 'chemistry', format: 'choice', shuffle: true,
    question: 'What kind of silence between us would crackle the most?',
    options: ['Eye contact across a table, neither of us speaking', 'A slow lift ride with nobody else in it', 'Sitting in the car after we have arrived, not getting out', 'Walking home with our hands almost touching'],
  },
  // ---- flirting (3) ----
  {
    id: 'rom-144', category: 'romantic', topic: 'rom.unread-message', family: 'flirting', format: 'choice', shuffle: true,
    question: 'Which move have I made to hide how keen I was on you?',
    options: ['Leaving your message unread for an hour', 'Typing and deleting my reply five times', 'Matching exactly how long you took to answer', 'Claiming I was busy when I was on the sofa'],
  },
  {
    id: 'rom-145', category: 'romantic', topic: 'rom.unlikely-flirt-spot', family: 'flirting', format: 'choice', shuffle: true,
    question: 'Where would I most enjoy flirting with you, against all good sense?',
    options: ['A silent library', 'A supermarket queue that has stopped moving', 'Across the room at a wedding', 'A lift stuck between floors'],
  },
  {
    id: 'rom-146', category: 'romantic', topic: 'rom.terrible-chat-up-line', family: 'flirting', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'If you opened with the worst chat-up line ever, what would I do?',
    options: ['Laugh and use it back on you', 'Pretend not to hear and make you say it again', 'Score it out of ten, out loud', 'Fall for it completely'],
  },
  // ---- first-impressions (2) ----
  {
    id: 'rom-147', category: 'romantic', topic: 'rom.told-my-friends', family: 'first-impressions', format: 'choice', shuffle: true,
    question: 'What did I tell my friends about you after we first met?',
    options: ['That I could not work you out', 'That you made me laugh and I could not say why', 'Nothing, because I wanted to keep you to myself', 'That I needed to see you again as soon as possible'],
    starter: 'What did you tell yours?',
  },
  {
    id: 'rom-148', category: 'romantic', topic: 'rom.day-we-met', family: 'first-impressions', format: 'choice', shuffle: true,
    question: 'What do I remember best about the day we met?',
    options: ['What you were wearing', 'The first words you said to me', 'What was playing in the background', 'How I felt walking away'],
  },
  // ---- dates (3) ----
  {
    id: 'rom-149', category: 'romantic', topic: 'rom.date-rule', family: 'dates', format: 'choice', shuffle: true,
    question: 'Which rule would make a date more fun for me?',
    options: ['No small talk allowed', 'Neither of us can choose what we eat', 'No booking, no map, no plan', 'Each of us plans half the evening in secret'],
  },
  {
    id: 'rom-150', category: 'romantic', topic: 'rom.how-a-date-ends', family: 'dates', format: 'choice', shuffle: true,
    question: 'How would I like a really good date to end?',
    options: ['Walking home the long way', 'Splitting a taxi we both pretend is out of the way', 'Lingering on the doorstep through three goodbyes', 'One last hot chocolate somewhere still open'],
  },
  {
    id: 'rom-151', category: 'romantic', topic: 'rom.date-photo', family: 'dates', format: 'choice', shuffle: true,
    question: 'Which photo from a date would I be happiest to keep?',
    options: ['A blurry one of us mid-laugh', 'A photo-booth strip of four terrible poses', 'The two of us from behind, walking away', 'The food, because it deserved the attention'],
    starter: 'Do we have one like that yet?',
  },
  // ---- surprises (3) ----
  {
    id: 'rom-152', category: 'romantic', topic: 'rom.surprise-hint', family: 'surprises', format: 'choice', shuffle: true,
    question: 'Which hint about a surprise would send my curiosity into overdrive?',
    options: ['Bring your passport', 'Pack a swimming costume', 'Leave your phone behind', 'Dress as if you are meeting someone important'],
    starter: 'Would you look through my bag for clues?',
  },
  {
    id: 'rom-153', category: 'romantic', topic: 'rom.public-surprise', family: 'surprises', format: 'choice', shuffle: true,
    question: 'Which public surprise from you would embarrass me in the best way?',
    options: ['A message chalked outside my favourite café', 'A toast to me in front of strangers', 'A song dedicated to me on the radio', 'A table of friends who knew all along'],
  },
  {
    id: 'rom-154', category: 'romantic', topic: 'rom.secret-i-cannot-keep', family: 'surprises', format: 'choice', shuffle: true,
    question: 'What secret would I be worst at keeping from you?',
    options: ['What I have bought you', 'Where we are going on Saturday', 'That I watched the next episode without you', 'That I am a little bit jealous'],
  },
  // ---- affection (3) ----
  {
    id: 'rom-155', category: 'romantic', topic: 'rom.hands-in-a-hug', family: 'affection', format: 'choice', shuffle: true,
    question: 'When you hug me, what would I most love your hands to do?',
    options: ['Stay firm in the middle of my back', 'Run slowly through my hair', 'Hold on to my jumper as if I might leave', 'Draw small circles on my shoulder'],
  },
  {
    id: 'rom-156', category: 'romantic', topic: 'rom.shy-affection', family: 'affection', format: 'choice', shuffle: true,
    question: 'How would I show affection when I am too shy to say it?',
    options: ['Stealing glances and pretending I was not', 'Putting your favourite song on without comment', 'Hovering nearby until you offer a hug', 'Teasing you far more than usual'],
  },
  {
    id: 'rom-157', category: 'romantic', topic: 'rom.cinema-move', family: 'affection', format: 'choice', shuffle: true,
    question: 'At the cinema, which move from you would I love?',
    options: ['Whispering a running commentary in my ear', 'Holding my hand through the tense bits', 'Reaching for the popcorn at the same moment as me, on purpose', 'Resting your head on my shoulder'],
  },
  // ---- closeness (3) ----
  {
    id: 'rom-158', category: 'romantic', topic: 'rom.tiny-space', family: 'closeness', format: 'choice', shuffle: true,
    question: 'Which tiny space would I most enjoy being squeezed into with you?',
    options: ['A photo booth', 'A two-person tent', 'A hammock built for one', 'The back seat of a late-night taxi'],
    starter: 'What is the smallest space we have shared?',
  },
  {
    id: 'rom-159', category: 'romantic', topic: 'rom.freezing-feet', family: 'closeness', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'If my feet were freezing, where would I put them?',
    options: ['On your legs, without warning', 'Tucked under your thigh', 'Against yours, after asking nicely', 'Under a blanket I refuse to share'],
  },
  {
    id: 'rom-160', category: 'romantic', topic: 'rom.one-armchair', family: 'closeness', format: 'choice', shuffle: true,
    question: 'Which playful bit of closeness would I ask you for?',
    options: ['A piggyback up the last stretch of a hill', 'A twirl in the middle of the street', 'A hug that lifts me off the ground', 'Squashing into one armchair when a whole sofa is free'],
  },
  // ---- distance (3) ----
  {
    id: 'rom-161', category: 'romantic', topic: 'rom.ten-minutes-beside-you', family: 'distance', format: 'choice', shuffle: true,
    question: 'If I could appear beside you for ten minutes of your day, which ten would I pick?',
    options: ['Your morning routine, hair and all', 'Your commute, complaining included', 'Your lunch break, so I can steal a chip', 'The last stretch before you fall asleep'],
    starter: 'What would you want me to see?',
  },
  {
    id: 'rom-162', category: 'romantic', topic: 'rom.hanging-up', family: 'distance', format: 'choice', shuffle: true,
    question: 'How would I end a call when neither of us wants to hang up?',
    options: ['Say goodbye three times and stay on the line', 'Stay silent until you hang up first', 'Make a joke and hang up before you can reply', 'Say "you first" until one of us gives in'],
    starter: 'Who usually hangs up first?',
  },
  {
    id: 'rom-163', category: 'romantic', topic: 'rom.missing-you-most', family: 'distance', format: 'choice', shuffle: true,
    question: 'At what point in the day would I miss you most?',
    options: ['Waking up with nobody to tell my dream to', 'The second something funny happens and you are not there', 'Walking through my door after a long day', 'Lying awake once the building goes quiet'],
    starter: 'What helps you most at that moment?',
  },
  // ---- reunion (2) ----
  {
    id: 'rom-164', category: 'romantic', topic: 'rom.luggage-on-arrival', family: 'reunion', format: 'choice', shuffle: true,
    question: 'When I arrive after a long journey, what happens to my luggage?',
    options: ['It hits the floor the second I see you', 'It stays unpacked for the whole visit', 'It gets unpacked at once, because I cannot relax otherwise', 'It is forgotten in the taxi'],
  },
  {
    id: 'rom-165', category: 'romantic', topic: 'rom.last-evening-of-a-visit', family: 'reunion', format: 'choice', shuffle: true,
    question: 'How would I want us to spend the last evening of a visit?',
    options: ['Doing something ordinary, so it does not feel like an ending', 'Eating our favourite meal very slowly', 'Staying up far later than we should', 'Writing down plans for the next one'],
  },
  // ---- travel (3) ----
  {
    id: 'rom-166', category: 'romantic', topic: 'rom.journey-seat', family: 'travel', format: 'choice', shuffle: true,
    question: 'On a long journey, which seat would I refuse to give up, even for you?',
    options: ['The window seat', 'The seat facing the way we are going', 'The one by the plug socket', 'The one nearest the snack trolley'],
    starter: 'Window or aisle for you?',
  },
  {
    id: 'rom-167', category: 'romantic', topic: 'rom.ordering-in-another-language', family: 'travel', format: 'choice', shuffle: true,
    question: 'How would I order dinner in the local language when we are abroad?',
    options: ['Confidently and entirely wrong', 'By practising on you first, with commentary', 'With one word of it repeated for everything', 'By pointing and smiling a lot'],
  },
  {
    id: 'rom-168', category: 'romantic', topic: 'rom.last-morning-of-a-trip', family: 'travel', format: 'choice', shuffle: true,
    question: 'What would I do on the last morning of a trip with you?',
    options: ['Squeeze in one more coffee at our best find', 'Sit on my suitcase and refuse to leave', 'Buy something I definitely do not need', 'Walk back to the first place we visited'],
  },
  // ---- traditions (3) ----
  {
    id: 'rom-169', category: 'romantic', topic: 'rom.weekend-morning-ritual', family: 'traditions', format: 'choice', shuffle: true,
    question: 'On a weekend morning, which ritual would I want us to stay loyal to?',
    options: ['A walk to the market to buy something we cannot afford', 'Pastries from the same bakery, queue included', 'Reading the headlines aloud in silly voices', 'A lazy brunch that turns into lunch'],
  },
  {
    id: 'rom-170', category: 'romantic', topic: 'rom.festive-tradition', family: 'traditions', format: 'choice', shuffle: true,
    question: 'What festive tradition would I insist on with you?',
    options: ['Matching jumpers, however loud', 'A tree decorated to a playlist we argue over', 'A terrible film we watch every year', 'Opening one present on the night before'],
  },
  {
    id: 'rom-171', category: 'romantic', topic: 'rom.annual-photo', family: 'traditions', format: 'choice', shuffle: true,
    question: 'Once a year, which photo would I love us to take?',
    options: ['The same pose in the same spot', 'Us holding whatever we are eating', 'Us pulling the worst faces we can manage', 'Whatever a passing stranger manages to take'],
    starter: 'Which photo of us would you frame?',
  },
  // ---- milestones (2) ----
  {
    id: 'rom-172', category: 'romantic', topic: 'rom.biggest-first-test', family: 'milestones', format: 'choice', shuffle: true,
    question: 'Which first would put us to the biggest test?',
    options: ['Building flat-pack furniture together', 'A week sharing one bathroom', 'Choosing a paint colour for a room', 'Following a satnav neither of us trusts'],
    starter: 'Which have we already survived?',
  },
  {
    id: 'rom-173', category: 'romantic', topic: 'rom.small-milestone-toast', family: 'milestones', format: 'choice', shuffle: true,
    question: 'What small milestone would I raise a glass to?',
    options: ['The first time we finish each other\'s jokes', 'The first time one of us cooks for the other', 'The first time we do nothing and it feels fine', 'The first time a stranger takes us for a couple'],
  },
  // ---- future (2) ----
  {
    id: 'rom-174', category: 'romantic', topic: 'rom.time-capsule', family: 'future', format: 'choice', shuffle: true,
    question: 'What would I bury in a time capsule for us to open in twenty years?',
    options: ['A letter about everything I hope we have done', 'A playlist of what we are listening to this year', 'A recording of us talking nonsense', 'Something small and odd from this week, like a ticket stub'],
    starter: 'What would you put in yours?',
  },
  {
    id: 'rom-175', category: 'romantic', topic: 'rom.tiny-business', family: 'future', format: 'choice', shuffle: true,
    question: 'If we ran a tiny business together, what would I want it to be?',
    options: ['A bookshop with a sleeping cat', 'A market stall that sells one food very well', 'A café with a closing time we ignore', 'A guesthouse with only a few rooms'],
  },
  // ---- gifts (2) ----
  {
    id: 'rom-176', category: 'romantic', topic: 'rom.gift-i-would-not-buy', family: 'gifts', format: 'choice', shuffle: true,
    question: 'What kind of gift would I never buy myself but love to receive?',
    options: ['A luxury version of something ordinary, like a cashmere scarf', 'A beautiful thing with no use at all', 'Something I keep adding to my basket and deleting', 'An extravagant treat I would feel guilty about'],
  },
  {
    id: 'rom-177', category: 'romantic', topic: 'rom.giving-part', family: 'gifts', format: 'choice', shuffle: true,
    question: 'When I give you a present, which part would I enjoy most?',
    options: ['Watching your face as you open it', 'Hiding it for weeks', 'Spotting it by accident while browsing', 'Writing the card'],
    starter: 'What is the best present you have ever given?',
  },
  // ---- preferences (3) ----
  {
    id: 'rom-178', category: 'romantic', topic: 'rom.romantic-time-of-day', family: 'preferences', format: 'choice', shuffle: true,
    question: 'At what time of day would I feel most romantic with you?',
    options: ['Dawn, before anyone else is awake', 'Golden hour, when everything glows', 'Late at night, when the streets empty', 'A lazy afternoon with nowhere to be'],
  },
  {
    id: 'rom-179', category: 'romantic', topic: 'rom.romantic-film-night', family: 'preferences', format: 'choice', shuffle: true,
    question: 'Which kind of film would I choose for a romantic night in with you?',
    options: ['Something old and black and white', 'A romcom we can heckle', 'A thriller, so I can grab your hand at the tense bits', 'An animation we both know word for word'],
  },
  {
    id: 'rom-180', category: 'romantic', topic: 'rom.scent-memory', family: 'preferences', format: 'choice', shuffle: true,
    question: 'What smell would make me think of you the instant I caught it?',
    options: ['Coffee brewing', 'Rain on warm pavement', 'Washing dried in the sun', 'Something sweet baking'],
  },
  // ---- gestures (2) ----
  {
    id: 'rom-181', category: 'romantic', topic: 'rom.party-stay-longer', family: 'gestures', format: 'choice', shuffle: true,
    question: 'At a party, which small move from you would make me stay another hour?',
    options: ['Saving me a seat without being asked', 'Bringing me a drink exactly how I like it', 'Drawing me into a conversation you were already enjoying', 'Taking my hand and heading for the dance floor'],
  },
  {
    id: 'rom-182', category: 'romantic', topic: 'rom.how-i-walk-beside-you', family: 'gestures', format: 'choice', shuffle: true,
    question: 'How would I walk beside you?',
    options: ['Matching your stride exactly', 'Two steps ahead, turning round to talk', 'Half a step behind, watching you', 'Racing ahead, then doubling back to find you'],
  },
  // ---- moments (3) ----
  {
    id: 'rom-183', category: 'romantic', topic: 'rom.together-for-decades', family: 'moments', format: 'choice', shuffle: true,
    question: 'If a stranger assumed we had been together for decades, what would I say?',
    options: ['Thank them and invent our wedding', 'Agree and let you catch up', 'Correct them, delighted', 'Look at you and let you answer'],
  },
  {
    id: 'rom-184', category: 'romantic', topic: 'rom.next-bus', family: 'moments', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'If we hopped on the next bus without checking where it went, what would I do?',
    options: ['Announce the destination with total confidence', 'Get off at the first stop that looks interesting', 'Ride all the way to the end of the line', 'Check the map, secretly'],
  },
  {
    id: 'rom-185', category: 'romantic', topic: 'rom.giggles-at-a-speech', family: 'moments', format: 'choice', shuffle: true,
    question: 'If we got the giggles in the middle of a serious speech, what would I do?',
    options: ['Bite my cheek and avoid your eyes', 'Squeeze your hand until it passes', 'Whisper something even worse', 'Escape to the corridor and laugh it out'],
  },
  // ---- domestic (2) ----
  {
    id: 'rom-186', category: 'romantic', topic: 'rom.claiming-a-spot', family: 'domestic', format: 'choice', shuffle: true,
    question: 'Within a week at your place, which spot would I claim as mine?',
    options: ['The best corner of your sofa', 'A stool at your kitchen counter', 'The warmest spot by the window', 'Whichever chair you were about to sit in'],
    starter: 'Which spot at mine would you claim?',
  },
  {
    id: 'rom-187', category: 'romantic', topic: 'rom.household-pride', family: 'domestic', format: 'choice', shuffle: true,
    question: 'What household job would I take far too much pride in?',
    options: ['A bathroom mirror with every streak hunted down', 'A flat-pack wardrobe built without a spare screw', 'Recycling sorted with military precision', 'A cupboard where every tin faces forward'],
  },
  // ---- playful (3) ----
  {
    id: 'rom-188', category: 'romantic', topic: 'rom.bet-forfeit', family: 'playful', format: 'choice', shuffle: true,
    question: 'If you lost a bet to me, which forfeit would I choose?',
    options: ['An evening in a ridiculous accent', 'A poem about my finest qualities, read aloud', 'Wearing the outfit I pick for a whole outing', 'Calling me "your majesty" all afternoon'],
    starter: 'What forfeit would you pick for me?',
  },
  {
    id: 'rom-189', category: 'romantic', topic: 'rom.napkin-game', family: 'playful', format: 'choice', shuffle: true,
    question: 'If we were stuck waiting with only a pen and a napkin, what game would I start?',
    options: ['Noughts and crosses with real stakes', 'A drawing duel with a ruthless judge', 'A story told one word at a time', 'An invented job for every stranger in the room'],
  },
  {
    id: 'rom-190', category: 'romantic', topic: 'rom.never-live-down', family: 'playful', format: 'choice', shuffle: true,
    question: 'Which moment you meant to be smooth would I never let you live down?',
    options: ['Going in for a kiss and clashing noses', 'Making a heartfelt speech with spinach in your teeth', 'Whispering something sweet and sneezing mid-sentence', 'Lighting the romantic candles and setting off the smoke alarm'],
    starter: 'What is mine?',
  },
  // ---- compliments (3) ----
  {
    id: 'rom-191', category: 'romantic', topic: 'rom.overheard-compliment', family: 'compliments', format: 'choice', shuffle: true,
    question: 'If I overheard you praising me to someone else, which compliment would I love it to be?',
    options: ['That I make you laugh more than anyone', 'That I am better at something than I admit', 'That I am the best part of your week', 'That I am the kindest person you know'],
    starter: 'What have you said about me that I do not know about?',
  },
  {
    id: 'rom-192', category: 'romantic', topic: 'rom.outfit-for-a-compliment', family: 'compliments', format: 'choice', shuffle: true,
    question: 'What outfit would I choose to earn a compliment from you?',
    options: ['The one I wear when I feel unstoppable', 'My oldest, softest jumper', 'The one you praised once, worn again', 'Something new I have not shown anyone'],
  },
  {
    id: 'rom-193', category: 'romantic', topic: 'rom.one-compliment-only', family: 'compliments', format: 'choice', shuffle: true,
    question: 'If I could compliment you on only one thing, which would it be?',
    options: ['How you handle a bad day', 'How you treat waiters and strangers', 'How you laugh at yourself', 'How curious you stay about everything'],
  },
  // ---- care cluster (2) ----
  {
    id: 'rom-194', category: 'romantic', topic: 'rom.foul-mood', family: 'care', format: 'choice', shuffle: true,
    question: 'If I woke up in a foul mood, what would I want you to do?',
    options: ['Bring me breakfast and let me grumble', 'Tease me until I give in and laugh', 'Drag me outside for fresh air', 'Hum something silly until I join in'],
  },
  {
    id: 'rom-195', category: 'romantic', topic: 'rom.boring-errand', family: 'companionship', format: 'choice', shuffle: true,
    question: 'When it comes to boring errands, which one would I happily do with you for company?',
    options: ['Queuing at the post office', 'Choosing a new sofa', 'Taking something back to a shop', 'Waiting in for a delivery'],
    starter: 'What is the dullest thing we have made fun?',
  },
];
