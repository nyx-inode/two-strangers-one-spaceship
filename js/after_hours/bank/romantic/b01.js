// ROMANTIC bank, batch 1 (ids 031-085). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md; rules are in docs/AIRLOCK_AUTHORING_GUIDE.md. The pilot (rom-001..030) is frozen.
// Written for new, established and long-distance couples; no shared home is assumed.
export const ROMANTIC_B01 = [
  // ---- chemistry (3) ----
  {
    id: 'rom-031', category: 'romantic', topic: 'rom.spark-moment', family: 'chemistry', format: 'choice', shuffle: true,
    question: 'What would make me feel sure the spark between us is mutual?',
    options: ['Catching you looking at me a second too long', 'Brushing hands and neither of us pulling away', 'Laughing at the same moment at something nobody else found funny', 'Forgetting the rest of the room is even there'],
  },
  {
    id: 'rom-032', category: 'romantic', topic: 'rom.unnoticed-charm', family: 'chemistry', format: 'choice', shuffle: true,
    question: 'Which thing would I find most attractive about you when you are not even trying?',
    options: ['Laughing so hard you forget to look cool', 'Concentrating completely on something you love', 'Being quietly kind to a stranger', 'Taking charge of a plan with total confidence'],
  },
  {
    id: 'rom-033', category: 'romantic', topic: 'rom.hard-to-resist', family: 'chemistry', format: 'choice', shuffle: true,
    question: 'Which small thing about you would I find hardest to resist?',
    options: ["Your voice when you're half asleep", 'The way you laugh at your own joke before you finish it', "Your hands when you're concentrating", "The smell of your jumper after you've worn it all day"],
    starter: 'Which one did you not expect me to notice?',
  },
  // ---- flirting (4) ----
  {
    id: 'rom-034', category: 'romantic', topic: 'rom.flirting-style', family: 'flirting', format: 'choice', shuffle: true,
    question: "When I'm flirting with you, which move am I most likely to make?",
    options: ['Teasing you about something you are secretly proud of', 'Standing a little closer than I need to', 'Holding eye contact until you look away first', 'Finding a reason to touch your arm while we talk'],
  },
  {
    id: 'rom-035', category: 'romantic', topic: 'rom.best-tease', family: 'flirting', format: 'choice', shuffle: true,
    question: 'Which kind of teasing from you would I secretly enjoy the most?',
    options: ['Taking the mickey out of my dance moves', 'Imitating the way I pronounce one particular word', 'Pointing out that I order the same thing every time', "Pretending to be unimpressed when I'm clearly showing off"],
  },
  {
    id: 'rom-036', category: 'romantic', topic: 'rom.caught-staring', family: 'flirting', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'If you caught me staring at you from across the room, what would I do?',
    options: ['Smile and keep staring', 'Look away and turn bright red', 'Wave as if staring is perfectly normal', 'Walk over and ask what you were thinking'],
  },
  {
    id: 'rom-037', category: 'romantic', topic: 'rom.flirty-challenge', family: 'flirting', format: 'choice', shuffle: true,
    question: 'Which flirty challenge from you would I accept without thinking?',
    options: ['A staring contest I would absolutely lose', 'A bet with a prize we both know is a kiss', 'A dare to recreate our first conversation from memory', 'A race to the door with a forfeit'],
  },
  // ---- first-impressions (2) ----
  {
    id: 'rom-038', category: 'romantic', topic: 'rom.first-noticed', family: 'first-impressions', format: 'choice', shuffle: true,
    question: 'What was the first thing I noticed about you?',
    options: ['How comfortable you seemed being yourself', 'The way you listened when someone else was talking', 'A joke you muttered under your breath', 'Something you were wearing that I wanted to ask about'],
  },
  {
    id: 'rom-039', category: 'romantic', topic: 'rom.wrong-first-impression', family: 'first-impressions', format: 'choice', shuffle: true,
    question: 'What did I get most wrong about you at first?',
    options: ['I thought you were quieter than you are', 'I thought you were far more serious than you are', 'I thought you were more organised than you are', 'I thought you were far too cool for me'],
    starter: 'What did you first get wrong about me?',
  },
  // ---- dates (4) ----
  {
    id: 'rom-040', category: 'romantic', topic: 'rom.date-detail', family: 'dates', format: 'choice', shuffle: true,
    question: 'Which small detail would make me remember a date for years?',
    options: ['A place I once mentioned in passing, booked without a word', 'An unplanned detour that turns out to be the best part', 'You dressing up a little more than the occasion needs', 'A small keepsake from the night, like a ticket or a napkin note'],
  },
  {
    id: 'rom-041', category: 'romantic', topic: 'rom.first-date-redo', family: 'dates', format: 'choice', shuffle: true,
    question: 'If we could redo our first date and change one thing, what would I change?',
    options: ['Staying out much later', 'Reaching for your hand sooner', 'Picking somewhere with much better food', 'Telling you straight away how nervous I was'],
    starter: 'What do you remember most about it?',
  },
  {
    id: 'rom-042', category: 'romantic', topic: 'rom.date-no-budget', family: 'dates', format: 'choice', shuffle: true,
    question: 'If a date had no budget at all, what would I pick?',
    options: ['A private chef cooking just for us', 'Front-row seats to something I have always wanted to see', 'Sunrise from a hot-air balloon', 'A table at the most talked-about restaurant in town'],
  },
  {
    id: 'rom-043', category: 'romantic', topic: 'rom.date-mishap', family: 'dates', format: 'choice', shuffle: true,
    question: 'Which date mishap would I still be laughing about years later?',
    options: ['The restaurant losing our booking', 'Getting caught in a downpour with no umbrella', 'Choosing a film that turns out to be terrible', 'Running into someone we know at the worst possible moment'],
    starter: 'Has anything like that happened to us yet?',
  },
  // ---- surprises (3) ----
  {
    id: 'rom-044', category: 'romantic', topic: 'rom.surprise-visit', family: 'surprises', format: 'choice', shuffle: true,
    question: 'Which surprise visit from you would mean the most to me?',
    options: ['Turning up at my door with my favourite takeaway', 'Waiting outside my work to walk with me', "Sitting in the audience at something I'm nervous about", 'Showing up at a family event because you know it matters to me'],
  },
  {
    id: 'rom-045', category: 'romantic', topic: 'rom.leaving-in-ten', family: 'surprises', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'If you told me we were leaving in ten minutes and refused to say where, what would I do?',
    options: ['Ask questions until you give in', 'Pack far more than I need', 'Change into my best outfit just in case', 'Grab my shoes and enjoy not knowing'],
  },
  {
    id: 'rom-046', category: 'romantic', topic: 'rom.recreated-moment', family: 'surprises', format: 'choice', shuffle: true,
    question: 'Which moment from our past would I love you to recreate as a surprise?',
    options: ['The meal from our first proper date', 'The spot where we first kissed', 'Our first long call, topic for topic', 'A silly game from our early days'],
    starter: 'What detail would you be sure to get right?',
  },
  // ---- affection (3) ----
  {
    id: 'rom-047', category: 'romantic', topic: 'rom.everyday-greeting', family: 'affection', format: 'choice', shuffle: true,
    question: 'Which kind of greeting from you would make me smile every time?',
    options: ['A kiss before either of us says a word', "A theatrical \"there you are!\"", 'A squeeze of my shoulder as you walk past', 'A nickname that only you use'],
  },
  {
    id: 'rom-048', category: 'romantic', topic: 'rom.affection-with-friends', family: 'affection', format: 'choice', shuffle: true,
    question: "How would I like you to show affection when we're with friends?",
    options: ['Resting your hand on my back', 'Sitting close enough that our knees touch', 'A private look that only we understand', 'Stealing a quick kiss when you think no one is looking'],
  },
  {
    id: 'rom-049', category: 'romantic', topic: 'rom.never-tired-kiss', family: 'affection', format: 'choice', shuffle: true,
    question: 'Which kind of kiss would I never get tired of?',
    options: ['A quick one on the cheek as you pass', 'A long one that makes us late for everything', 'A surprise one on my shoulder', 'A slow one after we have both stopped laughing'],
  },
  // ---- closeness (3) ----
  {
    id: 'rom-050', category: 'romantic', topic: 'rom.falling-asleep', family: 'closeness', format: 'choice', shuffle: true,
    question: "How would I like us to fall asleep when we're together?",
    options: ['Tangled up with no space between us', 'Back to back with our feet touching', 'With my head on your chest', 'Spooned together, with a strict no-wriggling rule'],
  },
  {
    id: 'rom-051', category: 'romantic', topic: 'rom.dancing-together', family: 'closeness', format: 'choice', shuffle: true,
    question: 'What kind of dancing with you would I enjoy most?',
    options: ['A slow dance in the middle of the room with no music at all', 'Swaying at a gig with your arms around me', 'A very serious attempt at a proper waltz', 'Spinning around to a song we both know every word of'],
    starter: 'What song would we dance to first?',
  },
  {
    id: 'rom-052', category: 'romantic', topic: 'rom.freezing-warm-up', family: 'closeness', format: 'choice', shuffle: true,
    question: "When it's freezing outside, how would I like you to warm me up?",
    options: ['Lending me your coat', 'Putting my hands in your pockets with yours', 'Wrapping your scarf round both of us', 'Pulling me into a hug until I stop shivering'],
    starter: 'Which of us gets cold first?',
  },
  // ---- distance (3) ----
  {
    id: 'rom-053', category: 'romantic', topic: 'rom.countdown', family: 'distance', format: 'choice', shuffle: true,
    question: 'What would make the countdown to seeing you feel better for me?',
    options: ['A shared calendar we cross off together', 'A daily message that is only the number of days left', "A growing list of everything we'll do first", 'A tiny surprise from you waiting each day'],
  },
  {
    id: 'rom-054', category: 'romantic', topic: 'rom.keepsake-from-you', family: 'distance', format: 'choice', shuffle: true,
    question: "While we're apart, which thing from you would I keep closest?",
    options: ['A jumper that smells like you', 'A printed photo with a note on the back', 'A small thing from your desk or pocket', 'A recording of you reading something aloud'],
    starter: 'What would you send first?',
  },
  {
    id: 'rom-055', category: 'romantic', topic: 'rom.news-for-you', family: 'distance', format: 'choice', shuffle: true,
    question: 'Which kind of news would I always save up to tell you first?',
    options: ['Something that made me laugh out loud', 'A small win only you would understand', 'A strange thing I overheard', 'A moment when I wished you were there'],
  },
  // ---- reunion (2) ----
  {
    id: 'rom-056', category: 'romantic', topic: 'rom.first-full-day', family: 'reunion', format: 'choice', shuffle: true,
    question: 'How would I want to spend our first full day after time apart?',
    options: ['Staying in and doing absolutely nothing', 'Going straight to our favourite place', 'Catching up on everything over a very long meal', 'Trying something new together straight away'],
  },
  {
    id: 'rom-057', category: 'romantic', topic: 'rom.left-behind', family: 'reunion', format: 'choice', shuffle: true,
    question: 'Which little thing could you leave with me after a goodbye?',
    options: ['A note slipped into my bag', 'A book with one page folded down for me to find', 'A playlist made for the journey home', 'A small object tucked in my pocket'],
  },
  // ---- travel (3) ----
  {
    id: 'rom-058', category: 'romantic', topic: 'rom.holiday-day', family: 'travel', format: 'choice', shuffle: true,
    question: 'Which kind of day on holiday with you would suit me best?',
    options: ['Wandering with no plan until we find lunch', 'One big sight, then a long lazy afternoon', 'Up early to see everything before the crowds', 'Beach or pool until the sun goes down'],
    starter: 'Where would we have that day?',
  },
  {
    id: 'rom-059', category: 'romantic', topic: 'rom.missed-last-train', family: 'travel', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: "If we missed the last train in a town we didn't know, what would I do?",
    options: ['Order food and call it a night out', 'Start walking and hope for the best', 'Laugh first and plan later', 'Open six booking apps at once'],
  },
  {
    id: 'rom-060', category: 'romantic', topic: 'rom.yes-to-trip', family: 'travel', format: 'choice', shuffle: true,
    question: 'What would make me say yes to a trip you suggested?',
    options: ['Food I have always wanted to try', 'A view I have only seen in photos', 'A festival that only happens once a year', 'The chance to be somewhere neither of us knows anyone'],
    starter: 'Where have you always wanted to go?',
  },
  // ---- traditions (2) ----
  {
    id: 'rom-061', category: 'romantic', topic: 'rom.yearly-tradition', family: 'traditions', format: 'choice', shuffle: true,
    question: 'Which yearly tradition would I love us to start?',
    options: ['Going back to where we met on the same date each year', 'Writing each other a letter to open a year later', 'Cooking the same dinner on the same night every year', 'Trying something new together on every birthday'],
  },
  {
    id: 'rom-062', category: 'romantic', topic: 'rom.seasonal-ritual', family: 'traditions', format: 'choice', shuffle: true,
    question: 'Which seasonal ritual would I look forward to most with you?',
    options: ['The first picnic of spring', 'A day at the sea when summer finally arrives', 'A long walk through fallen leaves in autumn', 'A winter night with hot chocolate and a film we know by heart'],
  },
  // ---- milestones (2) ----
  {
    id: 'rom-063', category: 'romantic', topic: 'rom.first-i-love-you', family: 'milestones', format: 'choice', shuffle: true,
    question: "How would I most like our first \"I love you\" to happen?",
    options: ['Quietly, in the middle of something ordinary', "Somewhere beautiful while we're travelling", "By text, because I couldn't wait", 'By accident, followed by panicked laughter'],
  },
  {
    id: 'rom-064', category: 'romantic', topic: 'rom.meeting-your-people', family: 'milestones', format: 'choice', shuffle: true,
    question: 'What would make me feel most welcome when I meet the people closest to you?',
    options: ['You introducing me with obvious pride', 'Someone sharing an embarrassing story about you', 'Being handed a small job, like pouring drinks', 'Finding out they have already heard a lot about me'],
    starter: 'Who would be the hardest person to impress?',
  },
  // ---- future (2) ----
  {
    id: 'rom-065', category: 'romantic', topic: 'rom.weekend-next-year', family: 'future', format: 'choice', shuffle: true,
    question: 'Which weekend a year from now would I love to be spending with you?',
    options: ['Hosting a long, loud lunch for our friends', 'Exploring somewhere new with no schedule', 'Doing absolutely nothing and being very good at it', 'Making something together, like a garden bed or a bookshelf'],
  },
  {
    id: 'rom-066', category: 'romantic', topic: 'rom.bucket-list-first', family: 'future', format: 'choice', shuffle: true,
    question: 'Which shared bucket-list item would I want to tick off first?',
    options: ['Seeing the northern lights together', 'Learning a dance we could do at weddings', 'Eating our way through a whole country', 'Learning enough of a language to order dinner'],
    starter: 'What would you add to the list?',
  },
  // ---- gifts (2) ----
  {
    id: 'rom-067', category: 'romantic', topic: 'rom.homemade-gift', family: 'gifts', format: 'choice', shuffle: true,
    question: 'Which homemade gift from you would I keep, even if it came out wonky?',
    options: ['A drawing or painting of the two of us', 'A playlist with a note about every song', 'Something knitted or sewn that I would have to wear in public', 'A scrapbook of our small moments'],
  },
  {
    id: 'rom-068', category: 'romantic', topic: 'rom.gift-arrival', family: 'gifts', format: 'choice', shuffle: true,
    question: 'How would I like a gift from you to arrive?',
    options: ['Wrapped so badly I have to tease you about it', 'Hidden somewhere with a trail of clues', 'Handed over with a speech you have clearly rehearsed', 'Casually slid across the table as if it is nothing'],
  },
  // ---- preferences (3) ----
  {
    id: 'rom-069', category: 'romantic', topic: 'rom.romantic-evening', family: 'preferences', format: 'choice', shuffle: true,
    question: 'When it comes to a romantic evening, which detail matters most to me?',
    options: ['Soft lighting and candles', 'A playlist we both love', 'Food worth remembering', 'Phones out of sight'],
  },
  {
    id: 'rom-070', category: 'romantic', topic: 'rom.romantic-style', family: 'preferences', format: 'choice', shuffle: true,
    question: 'What kind of romantic would I love you to be?',
    options: ['A planner who has thought of everything', 'A spontaneous one who has no idea where we are going', 'A sarcastic one who is secretly very sweet', 'A quiet one who shows it in small ways'],
  },
  {
    id: 'rom-071', category: 'romantic', topic: 'rom.romantic-weather', family: 'preferences', format: 'choice', shuffle: true,
    question: 'Which weather makes me feel the most romantic?',
    options: ['A thunderstorm watched from somewhere warm', 'A warm evening with the windows open', 'The first snowfall of the year', 'A bright, cold morning with steaming drinks'],
    starter: 'What is your favourite weather to be out in?',
  },
  // ---- gestures (2) ----
  {
    id: 'rom-072', category: 'romantic', topic: 'rom.into-me-signal', family: 'gestures', format: 'choice', shuffle: true,
    question: 'Which small thing would tell me you were really into me?',
    options: ['Remembering a name I mentioned once', 'Asking a follow-up question days later', 'Reading the book I keep talking about', 'Being on time for me when you are always late'],
  },
  {
    id: 'rom-073', category: 'romantic', topic: 'rom.food-sharing', family: 'gestures', format: 'choice', shuffle: true,
    question: 'Which way of sharing food would make me fall for you a little more?',
    options: ['Giving me the last bite of something you love', 'Cooking me a dish your family makes', 'Ordering extra of what I like, just in case', 'Letting me steal from your plate without a fight'],
  },
  // ---- moments (2) ----
  {
    id: 'rom-074', category: 'romantic', topic: 'rom.unplanned-moment', family: 'moments', format: 'choice', shuffle: true,
    question: 'Which unplanned moment with you would I tell people about for years?',
    options: ['Dancing to a busker we happened to walk past', 'Sheltering from sudden rain in a doorway and laughing', 'Stumbling into a street party and being pulled in', 'Finding the view you swore existed after an hour of being lost'],
  },
  {
    id: 'rom-075', category: 'romantic', topic: 'rom.stranger-notices', family: 'moments', format: 'choice', shuffle: true,
    question: 'What would I most love a stranger to notice about us?',
    options: ['That we are laughing at something nobody else would find funny', 'That we walk in step without realising', 'That neither of us is looking at a phone', 'That you keep glancing over at me'],
    starter: 'What would the stranger think we were talking about?',
  },
  // ---- domestic (2) ----
  {
    id: 'rom-076', category: 'romantic', topic: 'rom.house-habit', family: 'domestic', format: 'choice', shuffle: true,
    question: 'Which of your habits around the house would I find secretly adorable?',
    options: ["Narrating what you're cooking like a TV presenter", 'Singing to yourself while you tidy', 'Arranging your bookshelf by colour with total seriousness', 'Folding towels as if there will be an inspection'],
    starter: 'Which habit of mine have you quietly noticed?',
  },
  {
    id: 'rom-077', category: 'romantic', topic: 'rom.chore-together', family: 'domestic', format: 'choice', shuffle: true,
    question: 'Which chore would I actually enjoy doing with you?',
    options: ['Folding laundry and debating whose socks are whose', 'Washing up with music on and a strict no-splashing rule', 'Changing the bedsheets as a race', 'Clearing out a cupboard and arguing over what to keep'],
  },
  // ---- playful (2) ----
  {
    id: 'rom-078', category: 'romantic', topic: 'rom.competitive-game', family: 'playful', format: 'choice', shuffle: true,
    question: 'Which game against you would bring out my worst competitive side?',
    options: ['A board game with a very long rulebook', 'A pub quiz where you ignore my answers', 'A video game where you play dirty', 'Charades with a strict scoring system'],
  },
  {
    id: 'rom-079', category: 'romantic', topic: 'rom.pretend-strangers', family: 'playful', format: 'choice', shuffle: true,
    question: 'If we pretended to be strangers meeting at a party, how would I play it?',
    options: ['Inventing a ridiculous backstory', 'Acting wildly mysterious', 'Flirting far too hard', 'Asking you for directions to somewhere that does not exist'],
    starter: 'What name would I give myself?',
  },
  // ---- compliments (2) ----
  {
    id: 'rom-080', category: 'romantic', topic: 'rom.compliment-replay', family: 'compliments', format: 'choice', shuffle: true,
    question: 'What kind of compliment from you would I replay in my head all day?',
    options: ['One about something I made or did', "One about how I look when I'm not trying", 'One about how I treat other people', 'One about my taste, like a song or a joke'],
  },
  {
    id: 'rom-081', category: 'romantic', topic: 'rom.compliment-delivery', family: 'compliments', format: 'choice', shuffle: true,
    question: 'How would I most like you to deliver a compliment?',
    options: ["Whispered when we're surrounded by people", 'Written down and left for me to find', 'Dropped casually in the middle of something else', 'Announced loudly, with total conviction'],
  },
  // ---- care cluster (4) ----
  {
    id: 'rom-082', category: 'romantic', topic: 'rom.soaked-in-rain', family: 'care', format: 'choice', shuffle: true,
    question: 'If I turned up soaked from the rain, what would I want you to do first?',
    options: ['Laugh at me, then look after me', 'Hand me a towel without a word', 'Hug me anyway, wet or not', 'Put the kettle on and ask no questions'],
  },
  {
    id: 'rom-083', category: 'romantic', topic: 'rom.comfort-routines', family: 'comfort', format: 'choice', shuffle: true,
    question: 'Which of your comfort routines would I most like to be invited into?',
    options: ['Your go-to film', 'Your favourite snack and drink', 'Your playlist for bad days', 'Your favourite spot to curl up'],
    starter: 'What is your most embarrassing comfort habit?',
  },
  {
    id: 'rom-084', category: 'romantic', topic: 'rom.all-in-sign', family: 'reassurance', format: 'choice', shuffle: true,
    question: 'Which of these would make me feel most sure that you were all in?',
    options: ['Making plans a long way into the future', 'Mentioning me to friends without being asked', 'Introducing me as your partner without a pause', 'Keeping a spare toothbrush or charger for me'],
  },
  {
    id: 'rom-085', category: 'romantic', topic: 'rom.terrible-together', family: 'companionship', format: 'choice', shuffle: true,
    question: 'Which thing would I happily be terrible at with you?',
    options: ['Ice skating while holding on to each other', 'An improv workshop where we have to invent a scene', 'Karaoke duets with no rehearsal', 'A dance class where we keep stepping on each other\'s feet'],
    starter: 'Which of us would be worse?',
  },
];
