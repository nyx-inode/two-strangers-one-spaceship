// ROMANTIC bank, batch 4 (ids 196-250). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md; rules are in docs/AIRLOCK_AUTHORING_GUIDE.md. The pilot and batches 1-3 are frozen.
// Written for new, established and long-distance couples; no shared home is assumed unless the idea is about one.
export const ROMANTIC_B04 = [
  // ---- chemistry (3) ----
  {
    id: 'rom-196', category: 'romantic', topic: 'rom.lose-my-thread', family: 'chemistry', format: 'choice', shuffle: true,
    question: 'What would make me forget what I was saying mid-sentence?',
    options: ['You leaning in to hear me better', 'You glancing at my mouth for a second', 'You smiling slowly, as if you know something', 'You resting your hand on my knee for a moment'],
    starter: 'When did you last lose your words around someone?',
  },
  {
    id: 'rom-197', category: 'romantic', topic: 'rom.sound-i-turn-for', family: 'chemistry', format: 'choice', shuffle: true,
    question: 'Which sound from you would make me turn my head, wherever I was?',
    options: ['Your laugh from the other side of a party', 'Your key turning in my door', 'Your footsteps on the stairs', 'Your humming when you think no one can hear'],
  },
  {
    id: 'rom-198', category: 'romantic', topic: 'rom.spark-banter', family: 'chemistry', format: 'choice', shuffle: true,
    question: 'What kind of banter would tell me there is a spark between us?',
    options: ['Finishing each other\'s sarcastic comebacks', 'Arguing about something pointless and smiling the whole time', 'Trading terrible puns without breaking eye contact', 'Disagreeing on purpose just to watch your reaction'],
  },
  // ---- flirting (3) ----
  {
    id: 'rom-199', category: 'romantic', topic: 'rom.flirty-text', family: 'flirting', format: 'choice', shuffle: true,
    question: 'How would I flirt with you over text?',
    options: ['A deliberately dull message with one cheeky word in it', 'A song lyric sent with no explanation', 'A fake complaint about how distracting you are', 'A photo with a caption that says nothing and means everything'],
    starter: 'What is the cheekiest message you have ever sent?',
  },
  {
    id: 'rom-200', category: 'romantic', topic: 'rom.truth-or-dare', family: 'flirting', format: 'choice', shuffle: true,
    question: 'If we were playing truth or dare, which dare would I save for you?',
    options: ['Send me your most flirtatious message right now', 'Describe me in one word, no taking it back', 'Say the first thing you noticed about me, in a silly voice', 'Give me your best slow-motion walk across the room'],
  },
  {
    id: 'rom-201', category: 'romantic', topic: 'rom.old-fashioned-flirting', family: 'flirting', format: 'choice', shuffle: true,
    question: 'Which old-fashioned way of flirting would I bring back?',
    options: ['Passing you a folded note across a room', 'Asking you to dance without any warning', 'Lending you my jacket when I am not cold', 'Posting you a letter with a single line in it'],
  },
  // ---- first-impressions (3) ----
  {
    id: 'rom-202', category: 'romantic', topic: 'rom.first-conversation-silence', family: 'first-impressions', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'If our first conversation went completely quiet, what would I do?',
    options: ['Laugh and point out the silence', 'Ask the first random question that came to mind', 'Compliment something about you at once', 'Take a long sip of my drink and wait'],
  },
  {
    id: 'rom-203', category: 'romantic', topic: 'rom.when-i-knew', family: 'first-impressions', format: 'choice', shuffle: true,
    question: 'When did I first know I wanted to see you again?',
    options: ['When you stayed longer than you had to', 'When you made me laugh mid-sentence', 'When you asked the question nobody else would', 'When you looked back as you left'],
    starter: 'What did you do on the way home after we first met?',
  },
  {
    id: 'rom-204', category: 'romantic', topic: 'rom.introduce-myself-again', family: 'first-impressions', format: 'choice', shuffle: true,
    question: 'How would I introduce myself if we could meet for the first time again?',
    options: ['By telling a better joke', 'By giving my full name with total confidence', 'By skipping the handshake and going straight for a hug', 'By saying something true instead of something polite'],
  },
  // ---- dates (4) ----
  {
    id: 'rom-205', category: 'romantic', topic: 'rom.almost-no-money', family: 'dates', format: 'choice', shuffle: true,
    question: 'If we had almost no money, which date would I plan?',
    options: ['A picnic built from the cheapest shelf', 'A free museum and a long argument about the exhibits', 'The best bench in town at sunset', 'A walk that ends with one shared portion of chips', 'A charity-shop challenge with a spending limit for each gift'],
    starter: 'What is the best date you have had that cost almost nothing?',
  },
  {
    id: 'rom-206', category: 'romantic', topic: 'rom.first-ten-minutes', family: 'dates', format: 'choice', shuffle: true,
    question: 'What would I want the first ten minutes of a date to look like?',
    options: ['A hug that lasts longer than it should', 'Ordering something to share straight away', 'Each of us confessing the worst bit of our week', 'A wander with no plan while we warm up'],
  },
  {
    id: 'rom-207', category: 'romantic', topic: 'rom.easing-first-date', family: 'dates', format: 'choice', shuffle: true,
    question: 'Which kind of first date would put me most at ease?',
    options: ['A market where we pick one thing each for the other', 'Bowling with a ridiculous team name', 'A long walk with a coffee stop', 'A cooking class where we both get things wrong'],
  },
  {
    id: 'rom-208', category: 'romantic', topic: 'rom.second-date', family: 'dates', format: 'choice', shuffle: true,
    question: 'Where would I want our second date to be?',
    options: ['Somewhere that echoes the first', 'Somewhere completely different, to prove I am not boring', 'Somewhere I choose and keep secret until we arrive', 'Somewhere you pick, so I can learn your taste'],
    starter: 'What would you want to know about me by a second date?',
  },
  // ---- surprises (3) ----
  {
    id: 'rom-209', category: 'romantic', topic: 'rom.surprise-weekend-announce', family: 'surprises', format: 'choice', shuffle: true,
    question: 'How would I want you to announce a surprise weekend?',
    options: ['A hand-drawn map with one X on it', 'A packed suitcase waiting by the door', 'Two tickets slipped into a card'],
  },
  {
    id: 'rom-210', category: 'romantic', topic: 'rom.clue-trail', family: 'surprises', format: 'choice', shuffle: true,
    question: 'If I followed a trail of clues around my place, what would I hope to find at the end?',
    options: ['You, pretending to be casual', 'A picnic laid out on the floor', 'A gift wrapped in far too many layers', 'A tiny treasure chest of my favourite sweets'],
  },
  {
    id: 'rom-211', category: 'romantic', topic: 'rom.cancel-then-appear', family: 'surprises', format: 'choice', shuffle: true,
    question: 'What would I do if you cancelled our plans and then turned up anyway?',
    options: ['Pretend I had known all along', 'Hug you before you could speak', 'Insist on a lap of honour', 'Demand to know how long you had been planning it'],
  },
  // ---- affection (2) ----
  {
    id: 'rom-212', category: 'romantic', topic: 'rom.walking-past', family: 'affection', format: 'choice', shuffle: true,
    question: 'When you walk past me while I am busy, what would I love you to do?',
    options: ['Kiss the top of my head', 'Steal a sip of my drink', 'Tap my shoulder and keep walking', 'Say my name just to see me look up'],
    starter: 'What is the smallest thing I do that you notice every time?',
  },
  {
    id: 'rom-213', category: 'romantic', topic: 'rom.caught-doing', family: 'affection', format: 'choice', shuffle: true,
    question: 'Which habit of mine around you would I be a little embarrassed to be caught at?',
    options: ['Leaning on you every time we stand still', 'Finishing your sentences in a silly voice', 'Fiddling with your sleeve while we talk', 'Holding your hand with both of mine'],
  },
  // ---- closeness (2) ----
  {
    id: 'rom-214', category: 'romantic', topic: 'rom.arm-in-bed', family: 'closeness', format: 'choice', shuffle: true,
    question: 'When we cuddle in bed, where would my arm end up?',
    options: ['Trapped under you, with me pretending not to notice', 'Wrapped round your waist', 'Resting on your chest like an anchor', 'Stretched out to hold your hand until I fall asleep'],
  },
  {
    id: 'rom-215', category: 'romantic', topic: 'rom.staying-close-in-a-crowd', family: 'closeness', format: 'choice', shuffle: true,
    question: 'In a crowd, how would I keep close to you?',
    options: ['Hooking a finger through your belt loop', 'Holding the hem of your jacket', 'Walking just ahead so you can steer me', 'Linking arms and refusing to let go'],
  },
  // ---- distance (3) ----
  {
    id: 'rom-216', category: 'romantic', topic: 'rom.surprise-video-call', family: 'distance', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'If you video-called me out of the blue, what would I do first?',
    options: ['Hide the mess behind me', 'Pick up before the second ring', 'Fix my hair, then answer', 'Answer in a silly voice'],
  },
  {
    id: 'rom-217', category: 'romantic', topic: 'rom.ritual-apart', family: 'distance', format: 'choice', shuffle: true,
    question: 'What small ritual would I want us to keep going while we are apart?',
    options: ['A voice note before work every Monday', 'A photo of the sky from each of our windows', 'A letter on paper, however slow the post', 'A song sent each night with one line about why'],
    starter: 'Which ritual would you want us to start first?',
  },
  {
    id: 'rom-218', category: 'romantic', topic: 'rom.booking-the-trip', family: 'distance', format: 'choice', shuffle: true,
    question: 'When I book a trip to see you, what is the first thing I do?',
    options: ['Tell everyone I know, loudly', 'Start a packing list that never stops growing', 'Plan the first meal before I plan the journey'],
  },
  // ---- reunion (2) ----
  {
    id: 'rom-219', category: 'romantic', topic: 'rom.waiting-at-your-door', family: 'reunion', format: 'choice', shuffle: true,
    question: 'What would I want to be waiting for me when I arrive at your door?',
    options: ['A hot meal and no questions', 'A banner you obviously made in a hurry', 'A cleared drawer with my name on it', 'A cold drink and a cheeky smile'],
  },
  {
    id: 'rom-220', category: 'romantic', topic: 'rom.way-home-from-the-station', family: 'reunion', format: 'choice', shuffle: true,
    question: 'On the way home from the station, what could I not stop doing?',
    options: ['Talking over you', 'Staring at you sideways', 'Poking your arm to check you are real', 'Laughing at nothing'],
  },
  // ---- travel (3) ----
  {
    id: 'rom-221', category: 'romantic', topic: 'rom.top-of-the-hike', family: 'travel', format: 'choice', shuffle: true,
    question: 'When we reach the view at the end of a long walk, what would I do first?',
    options: ['Photograph the same view from every angle', 'Sit down and refuse to speak', 'Unpack the snacks I hid in my bag', 'Make you pose with the view behind you'],
  },
  {
    id: 'rom-222', category: 'romantic', topic: 'rom.way-of-travelling', family: 'travel', format: 'choice', shuffle: true,
    question: 'Which way of travelling would I pick for our big trip?',
    options: ['A night train with tiny bunks', 'A battered hire car and an open road', 'Bicycles and a vague sense of direction', 'A ferry with chips on deck'],
    starter: 'Which journey have you always wanted to take?',
  },
  {
    id: 'rom-223', category: 'romantic', topic: 'rom.rainy-day-abroad', family: 'travel', format: 'choice', shuffle: true,
    question: 'If it rained all day on holiday, where would I drag you?',
    options: ['A cinema showing something in a language we do not speak', 'A covered market full of food I cannot name', 'A museum I would pretend to love', 'A café window seat to watch the downpour', 'A long lunch that quietly turns into dinner'],
  },
  // ---- traditions (2) ----
  {
    id: 'rom-224', category: 'romantic', topic: 'rom.restaurant-habit', family: 'traditions', format: 'choice', shuffle: true,
    question: 'Which restaurant habit would I want to become ours?',
    options: ['Sharing one dessert with two spoons', 'Ordering whatever the other person chose last time', 'Taking the window table, whatever the wait', 'Starting every meal with a toast to nothing in particular'],
    starter: 'Where would you want our regular table to be?',
  },
  {
    id: 'rom-225', category: 'romantic', topic: 'rom.yearly-award', family: 'traditions', format: 'choice', shuffle: true,
    question: 'If we handed each other an award every year, which would I give you?',
    options: ['Best excuse for being late', 'Most dramatic reaction to a tiny problem', 'Best impression of me, performed without warning', 'Bravest outfit choice'],
  },
  // ---- milestones (2) ----
  {
    id: 'rom-226', category: 'romantic', topic: 'rom.first-anniversary', family: 'milestones', format: 'choice', shuffle: true,
    question: 'How would I want us to spend our first anniversary?',
    options: ['Staying in and cooking something slowly', 'Trying something neither of us has done before', 'Reading our earliest messages aloud', 'Taking a trip with no itinerary'],
  },
  {
    id: 'rom-227', category: 'romantic', topic: 'rom.moving-in-things', family: 'milestones', format: 'choice', shuffle: true,
    question: 'If we moved in together, which of my things would you have to learn to love?',
    options: ['A hideous armchair I refuse to part with', 'A mug collection that needs its own shelf', 'A plant with a name and a personality', 'Posters from my student days'],
    starter: 'Which of your things would you refuse to give up for me?',
  },
  // ---- future (3) ----
  {
    id: 'rom-228', category: 'romantic', topic: 'rom.skill-together', family: 'future', format: 'choice', shuffle: true,
    question: 'What would I love us to get good at together by next summer?',
    options: ['Dancing without watching our feet', 'Cooking a dinner-party menu without panic', 'Playing one song as a duet', 'Fixing something broken without a video tutorial'],
  },
  {
    id: 'rom-229', category: 'romantic', topic: 'rom.fiftieth-anniversary', family: 'future', format: 'choice', shuffle: true,
    question: 'How would I want us to celebrate our fiftieth anniversary?',
    options: ['Dancing badly at a party where we know everyone', 'Eating a very long lunch where it all started', 'Taking a trip far too ambitious for our knees', 'Arguing happily about the details of how we met'],
  },
  {
    id: 'rom-230', category: 'romantic', topic: 'rom.serious-hobby', family: 'future', format: 'choice', shuffle: true,
    question: 'What odd hobby would I want us to take far too seriously someday?',
    options: ['Birdwatching with a scoring system', 'Staging amateur dramatics for the neighbours', 'Rating every café cake in the county', 'Building enormous jigsaws on a dedicated table'],
  },
  // ---- gifts (2) ----
  {
    id: 'rom-231', category: 'romantic', topic: 'rom.anything-gift', family: 'gifts', format: 'choice', shuffle: true,
    question: 'If I could give you anything at all, what would it be?',
    options: ['A day with nothing to do and no phone', 'A trip to the one place you have always wanted to see', 'An evening where every song is a favourite', 'A year\'s supply of your favourite snack'],
    starter: 'What is the best gift you have ever received?',
  },
  {
    id: 'rom-232', category: 'romantic', topic: 'rom.enormous-box', family: 'gifts', format: 'choice', shuffle: true,
    question: 'What would I put in an enormous box just to make you laugh?',
    options: ['One tiny sweet', 'A smaller box, then another smaller one', 'A note that says "look behind you"', 'A tiny plant wearing a bow', 'A complete set of instructions for something that needs none'],
  },
  // ---- preferences (3) ----
  {
    id: 'rom-233', category: 'romantic', topic: 'rom.romantic-drink', family: 'preferences', format: 'choice', shuffle: true,
    question: 'Which drink would make a moment feel romantic to me?',
    options: ['Hot chocolate on a cold night', 'Something fizzy in mismatched glasses', 'Tea in my best mug', 'Something fancy with an umbrella in it'],
  },
  {
    id: 'rom-234', category: 'romantic', topic: 'rom.film-scene', family: 'preferences', format: 'choice', shuffle: true,
    question: 'Which film scene would I love us to act out for real?',
    options: ['A midnight walk through an empty city', 'A race to the station to say one last thing', 'A rooftop confession at sunset', 'A slow dance in an empty car park with the radio on'],
    starter: 'Which film do you cry at every time?',
  },
  {
    id: 'rom-235', category: 'romantic', topic: 'rom.step-too-far', family: 'preferences', format: 'choice', shuffle: true,
    question: 'What would be a step too far on a romantic night?',
    options: ['Rose petals on every surface', 'A violinist hovering at the table', 'A heart-shaped everything', 'A toast with the whole restaurant watching'],
  },
  // ---- gestures (2) ----
  {
    id: 'rom-236', category: 'romantic', topic: 'rom.only-for-you', family: 'gestures', format: 'choice', shuffle: true,
    question: 'Which thing would I do for you that I would never do for anyone else?',
    options: ['Wake up at dawn for a long journey', 'Sing in public, badly', 'Eat a food I hate without complaining', 'Watch an entire series I have mocked for years'],
    starter: 'What is the most out-of-character thing you have done for someone you liked?',
  },
  {
    id: 'rom-237', category: 'romantic', topic: 'rom.phone-when-i-like-someone', family: 'gestures', format: 'choice', shuffle: true,
    question: 'When I really like someone, what happens to my phone while we talk?',
    options: ['It goes face down and stays there', 'It goes in my bag, out of reach', 'It stays in my hand, but I never check it', 'It buzzes and I ignore it with great effort'],
  },
  // ---- moments (2) ----
  {
    id: 'rom-238', category: 'romantic', topic: 'rom.station-piano', family: 'moments', format: 'choice', shuffle: true,
    question: 'If we came across a piano in a station, what would I do?',
    options: ['Play the only tune I know, badly', 'Dare you to play something', 'Make up a song about us on the spot', 'Take a deep bow before I play a note'],
  },
  {
    id: 'rom-239', category: 'romantic', topic: 'rom.how-we-met-story', family: 'moments', format: 'choice', shuffle: true,
    question: 'If a stranger asked how we met, which version would I tell?',
    options: ['The true one, awkward bits included', 'A dramatic one with a plot twist', 'The shortest one possible', 'Whichever one makes you blush'],
  },
  // ---- domestic (2) ----
  {
    id: 'rom-240', category: 'romantic', topic: 'rom.shared-playlist', family: 'domestic', format: 'choice', shuffle: true,
    question: 'What would I sneak onto our shared playlist?',
    options: ['A song from the night we met', 'A guilty pleasure I would normally hide', 'A track I know you will complain about', 'A tune that is clearly about you'],
    starter: 'Which song should never appear on a playlist of ours?',
  },
  {
    id: 'rom-241', category: 'romantic', topic: 'rom.borrowed-jumper', family: 'domestic', format: 'choice', shuffle: true,
    question: 'What would I do if you kept borrowing my best jumper?',
    options: ['Pretend not to notice until it was mine again', 'Call it a permanent loan', 'Take one of yours in revenge', 'Tell you it suits you better'],
  },
  // ---- playful (2) ----
  {
    id: 'rom-242', category: 'romantic', topic: 'rom.impression-of-you', family: 'playful', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'If you asked for an impression of you, what would I start with?',
    options: ['The way you say hello', 'Your very specific laugh', 'How you walk when you are late', 'What your face does when you pretend to listen'],
  },
  {
    id: 'rom-243', category: 'romantic', topic: 'rom.story-heard-before', family: 'playful', format: 'choice', shuffle: true,
    question: 'If you started a story I had heard a hundred times, what would I do?',
    options: ['Mouth the words along with you', 'Interrupt with the ending', 'Act amazed, as if it were new', 'Add a made-up detail to wind you up'],
    starter: 'Which story of yours do you tell most often?',
  },
  // ---- compliments (2) ----
  {
    id: 'rom-244', category: 'romantic', topic: 'rom.exaggeration', family: 'compliments', format: 'choice', shuffle: true,
    question: 'Which exaggeration would I love to hear from you?',
    options: ['You are the funniest person I have ever met', 'Nobody hugs like you do', 'I would queue for hours just to sit beside you'],
  },
  {
    id: 'rom-245', category: 'romantic', topic: 'rom.charming-quirk', family: 'compliments', format: 'choice', shuffle: true,
    question: 'Which quirk of mine would I love to hear you call charming?',
    options: ['My terrible dancing', 'The way I get lost in my own stories', 'My strong opinions about snacks', 'How seriously I take every game'],
    starter: 'Which quirk of yours have you grown to love?',
  },
  // ---- care cluster (5): care, comfort, reassurance, companionship, service ----
  {
    id: 'rom-246', category: 'romantic', topic: 'rom.nerve-racking-morning', family: 'care', format: 'choice', shuffle: true,
    question: 'If I had a nerve-racking morning ahead, what would I want you to do the night before?',
    options: ['Quiz me with silly questions', 'Make me eat something proper', 'Put on a terrible film to distract me', 'Lay out my clothes and say nothing'],
  },
  {
    id: 'rom-247', category: 'romantic', topic: 'rom.comfort-from-home', family: 'comfort', format: 'choice', shuffle: true,
    question: 'Which comfort from home would I smuggle into your place?',
    options: ['My own pillow', 'A hot water bottle with a name', 'My heaviest blanket', 'A soft toy I would deny owning'],
  },
  {
    id: 'rom-248', category: 'romantic', topic: 'rom.too-busy-to-talk', family: 'reassurance', format: 'choice', shuffle: true,
    question: 'If you were too busy to talk all day, which message would put me at ease?',
    options: ['A photo of your desk with a tiny heart drawn on it', 'A voice note saying you are swamped but thinking of me', 'A one-line plan to call after dinner', 'A song title and nothing else'],
  },
  {
    id: 'rom-249', category: 'romantic', topic: 'rom.sit-through-a-hobby', family: 'companionship', format: 'choice', shuffle: true,
    question: 'Which of your hobbies would I happily sit through just to be near you?',
    options: ['A long game with rules I do not understand', 'A match on TV that I pretend to follow', 'A craft project with a mountain of tiny parts', 'A race where I hold your coat at the finish'],
    starter: 'What hobby would you most like me to try with you?',
  },
  {
    id: 'rom-250', category: 'romantic', topic: 'rom.moving-house', family: 'service', format: 'choice', shuffle: true,
    question: 'If you were moving house, what would I volunteer to do?',
    options: ['Carry the heaviest box and complain about it', 'Label every box with a joke', 'Make endless cups of tea', 'Direct traffic with unnecessary confidence'],
    starter: 'What is the worst job you have ever helped someone with?',
  },
];
