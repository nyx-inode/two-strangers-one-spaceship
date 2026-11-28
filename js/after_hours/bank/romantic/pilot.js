// ROMANTIC bank, pilot batch (ids 001-030, frozen text). One authored entry per object; ids are stable and never reused (rom-NNN).
// Entry schema: see docs/PROJECT_RECORD.md "AIRLOCK content architecture" and validateEntry() in ../validate.js.
// Stage 2 pilot: 30 authored questions (8 benchmark questions kept verbatim, 22 new). Written for newly dating,
// established and long-distance pairs; no shared home is assumed.
export const ROMANTIC_PILOT = [
  {
    id: 'rom-001', category: 'romantic', topic: 'rom.sitting-together', family: 'affection', format: 'choice', shuffle: true,
    question: 'When we are sitting together relaxing, what physical connection style do I prefer?',
    options: ['Your arm wrapped around my waist.', 'Sitting side by side with arms and legs touching.', 'Holding hands interlocked.', 'Resting my head against your shoulder.'],
    starter: 'Has that always been your style, or did it change with someone?',
  },
  {
    id: 'rom-002', category: 'romantic', topic: 'rom.practical-help', family: 'service', format: 'choice', shuffle: true,
    question: 'Which practical act of service from you feels most romantic?',
    options: ['Helping me organize or research something overwhelming.', 'Fixing or solving a frustrating problem for me.', "Preparing things ahead of time so I don't have to rush.", 'Running an errand for me when my schedule is packed.'],
  },
  {
    id: 'rom-003', category: 'romantic', topic: 'rom.awake-in-bed', family: 'sleep', format: 'choice', shuffle: true,
    question: "When we're lying in bed together but neither of us is ready to sleep, what would I enjoy most?",
    options: ['Talking about absolutely everything and nothing.', 'Being held while we quietly scroll through our phones.', 'Planning our next little adventure together.', "Laughing over ridiculous videos until we're exhausted."],
  },
  {
    id: 'rom-004', category: 'romantic', topic: 'rom.out-together-gesture', family: 'outings', format: 'choice', shuffle: true,
    question: "Which small gesture would make me feel especially loved when we're out together?",
    options: ['Reaching for my hand without thinking about it.', 'Ordering something you know I would enjoy.', "Taking a candid photo of me when I'm happy.", "Checking whether I'm comfortable without making a big deal of it."],
  },
  {
    id: 'rom-005', category: 'romantic', topic: 'rom.asleep-on-sofa', family: 'comfort', format: 'choice', shuffle: true,
    question: 'If I fell asleep on the sofa while we were watching something, what would I secretly find most romantic?',
    options: ['Covering me with a blanket and letting me sleep.', 'Gently waking me so we can go to bed together.', 'Staying beside me even after the show ends.', 'Taking an adorable photo to tease me with later.'],
  },
  {
    id: 'rom-006', category: 'romantic', topic: 'rom.busy-day-message', family: 'messages', format: 'choice', shuffle: true,
    question: 'What kind of message from you would make me smile the most during a busy day?',
    options: ['A photo of something that reminded you of me.', 'A random declaration that you miss me.', 'A ridiculous joke only we would understand.', "A message telling me you've taken care of something for me."],
  },
  {
    id: 'rom-007', category: 'romantic', topic: 'rom.travel-moment', family: 'travel', format: 'choice', shuffle: true,
    question: "When we're travelling together, which moment would feel the most romantic to me?",
    options: ['Waking up somewhere unfamiliar beside you.', 'Finding a little restaurant by accident.', 'Watching the sunset somewhere beautiful.', 'Laughing together when our plans go completely wrong.'],
  },
  {
    id: 'rom-008', category: 'romantic', topic: 'rom.birthday-special', family: 'celebration', format: 'choice', shuffle: true,
    question: 'What would make me feel most special on my birthday?',
    options: ['A carefully planned surprise based on my interests.', 'A heartfelt letter I could keep forever.', 'Spending the entire day together without distractions.', 'Something thoughtful that proves you remember the little things I tell you.'],
  },
  {
    id: 'rom-009', category: 'romantic', topic: 'rom.grocery-run', family: 'routines', format: 'choice', shuffle: true,
    question: 'What would make a grocery run together feel like a tiny date to me?',
    options: ['Each of us picking one ridiculous thing for the basket', 'Racing to find the best snack for the trip home', 'Planning an imaginary feast as we walk the aisles', 'Splitting up the list and meeting in the middle'],
    starter: "What's the one thing you always sneak into the basket?",
  },
  {
    id: 'rom-010', category: 'romantic', topic: 'rom.cooking-roles', family: 'home', format: 'choice', shuffle: true,
    question: 'When we cook together, which role would I secretly love you to take?',
    options: ['Chopping while I stir and we chat', 'Playing DJ and tasting everything', 'Reading the recipe out loud in a silly voice', 'Doing the dishes so I can sit and watch'],
  },
  {
    id: 'rom-011', category: 'romantic', topic: 'rom.road-trip', family: 'travel', format: 'choice', shuffle: true,
    question: 'On a long road trip together, what would make me happiest?',
    options: ['A shared playlist where we both sing badly', 'Stopping at every strange roadside attraction', 'Quiet miles with your hand resting on mine', 'Making up stories about the people in other cars'],
    starter: 'What song would absolutely have to be on that playlist?',
  },
  {
    id: 'rom-012', category: 'romantic', topic: 'rom.first-minute', family: 'reunion', format: 'choice', shuffle: true,
    question: 'After a long time apart, how would I want our first minute back together to go?',
    options: ['A long hug where neither of us lets go first', 'Running toward each other, very dramatically', 'A calm smile, like no time has passed', 'Talking over each other immediately'],
  },
  {
    id: 'rom-013', category: 'romantic', topic: 'rom.missing-you', family: 'distance', format: 'choice', shuffle: true,
    question: "When we're far apart and I miss you, what helps most?",
    options: ['A late-night call with no agenda', 'A voice note I can replay', 'Something arriving in the mail from you', 'Watching the same show at the same time'],
    starter: 'What is the first thing you would do the moment we are in the same place?',
  },
  {
    id: 'rom-014', category: 'romantic', topic: 'rom.sick-day', family: 'care', format: 'choice', shuffle: true,
    question: "When I'm ill, what would make me feel most looked after by you?",
    options: ['Soup or snacks appearing without me asking', 'You staying on the sofa or on the call with me', 'Taking over everything on my to-do list', 'Silly distractions to make me laugh'],
  },
  {
    id: 'rom-015', category: 'romantic', topic: 'rom.quiet-evening', family: 'companionship', format: 'choice', shuffle: true,
    question: 'Which quiet evening together would I enjoy most?',
    options: ['Each reading, feet tangled together', 'Doing our own things in the same room, or on the same call', 'A puzzle or board game with hardly any talking', 'Ordering the same old favourite and not moving all night'],
  },
  {
    id: 'rom-016', category: 'romantic', topic: 'rom.private-jokes', family: 'humour', format: 'choice', shuffle: true,
    question: 'Which kind of private joke would I love us to build?',
    options: ["A nickname that makes no sense to anyone else", 'A running gag from one awkward moment', 'A secret signal across a crowded room', 'A shared catchphrase we use for everything'],
    starter: 'Do we already have one?',
  },
  {
    id: 'rom-017', category: 'romantic', topic: 'rom.my-wins', family: 'celebration', format: 'choice', shuffle: true,
    question: 'When I finish something I worked hard for, how would I love you to celebrate it?',
    options: ['Making a big deal of it in front of everyone', 'A quiet toast, just the two of us', 'Asking me to tell the whole story from the start', 'A small gift that nods to what I achieved'],
  },
  {
    id: 'rom-018', category: 'romantic', topic: 'rom.thank-you', family: 'appreciation', format: 'choice', shuffle: true,
    question: 'Which kind of thank-you from you would make me feel truly noticed?',
    options: ['Pointing out something I did that nobody else saw', 'Thanking me in front of people we both know', 'Quietly doing something for me in return', 'A note I could keep and reread'],
  },
  {
    id: 'rom-019', category: 'romantic', topic: 'rom.worried-moment', family: 'reassurance', format: 'choice', shuffle: true,
    question: 'When something is weighing on my mind, what reassurance from you helps most?',
    options: ['A big hug before you say anything', 'Reminding me of a time you were proud of me', 'A calm "we are okay" and a plan for later', 'Making me laugh until the worry shrinks'],
  },
  {
    id: 'rom-020', category: 'romantic', topic: 'rom.tiny-ritual', family: 'routines', format: 'choice', shuffle: true,
    question: 'Which tiny ritual would I most like us to have?',
    options: ['A goodnight message every night, no matter what', 'A weekly dinner that stays sacred', 'Sharing our favourite moment of the day', 'A silly phrase or handshake every time we part'],
    starter: 'Which one could we start this week?',
  },
  {
    id: 'rom-021', category: 'romantic', topic: 'rom.remembered-detail', family: 'thoughtfulness', format: 'choice', shuffle: true,
    question: 'Which remembered detail would make me melt the most?',
    options: ['Ordering my coffee exactly how I like it before I can say a word', 'Bringing up something I mentioned weeks ago', 'Knowing which song would cheer me up', 'Remembering the name of my favourite childhood snack'],
  },
  {
    id: 'rom-022', category: 'romantic', topic: 'rom.random-surprise', family: 'thoughtfulness', format: 'choice', shuffle: true,
    question: 'Which kind of surprise would delight me most on a completely random day?',
    options: ['My favourite food turning up with no warning', 'A small gift chosen because it felt like me', 'A weekend plan with every detail already handled', 'A handwritten note tucked somewhere I would find it'],
  },
  {
    id: 'rom-023', category: 'romantic', topic: 'rom.favourite-date', family: 'dates', format: 'choice', shuffle: true,
    question: 'What kind of date would I love to be asked on again and again?',
    options: ['A walk with no destination and good snacks', 'A cosy night in with a themed menu', 'A new place neither of us has been', 'Something playful like mini golf or a pottery class'],
    starter: 'Where should the next one be?',
  },
  {
    id: 'rom-024', category: 'romantic', topic: 'rom.virtual-date', family: 'distance', format: 'choice', shuffle: true,
    question: "If we can't be in the same place, which virtual date would I enjoy most?",
    options: ['Cooking the same recipe on a video call', 'Watching a film in sync with running commentary', 'Playing an online game against each other', 'Taking a walk together, each on our own street, phones in hand'],
  },
  {
    id: 'rom-025', category: 'romantic', topic: 'rom.morning-together', family: 'sleep', format: 'choice', shuffle: true,
    question: 'What would make waking up next to you feel perfect?',
    options: ['Slow cuddles with no alarm', 'You bringing me a hot drink before I am properly awake', 'A sleepy chat about whatever we dreamed', 'Pretending it is still night and drifting back to sleep'],
  },
  {
    id: 'rom-026', category: 'romantic', topic: 'rom.calming-touch', family: 'affection', format: 'choice', shuffle: true,
    question: 'Which kind of touch would make me feel instantly calm after a long day?',
    options: ['A long hug where I can hear your heartbeat', 'A shoulder rub from you', 'Fingers running through my hair', 'Your leg resting against mine while we sit'],
  },
  {
    id: 'rom-027', category: 'romantic', topic: 'rom.unexpected-flirt', family: 'flirting', format: 'choice', shuffle: true,
    question: 'Which unexpected move from you would make me blush the most?',
    options: ['A slow, deliberate look across a crowded room', 'Pulling me in for a kiss out of nowhere', 'A flirty text in the middle of my workday', "Whispering something teasing in my ear when we're out"],
  },
  {
    id: 'rom-028', category: 'romantic', topic: 'rom.travel-tradition', family: 'travel', format: 'choice', shuffle: true,
    question: 'Which little tradition would I want us to start whenever we visit somewhere new?',
    options: ['Buying a postcard we never send', 'Collecting one small souvenir from each place', 'Trying a local food neither of us can pronounce', 'Taking the same silly photo pose everywhere'],
  },
  {
    id: 'rom-029', category: 'romantic', topic: 'rom.favourite-sentence', family: 'words', format: 'choice', shuffle: true,
    question: 'Which sentence from you would I never get tired of hearing?',
    options: ["I'm so proud of you", 'I was just thinking about you', 'I would choose this with you again', 'You always know how to make me laugh'],
  },
  {
    id: 'rom-030', category: 'romantic', topic: 'rom.goodbye-ritual', family: 'reunion', format: 'choice', shuffle: true,
    question: 'Which goodbye would feel the most romantic to me?',
    options: ['A kiss on the forehead as you leave', "Watching you wave until I'm out of sight", 'A quick text the moment I step out of the door', 'A tight hug and "text me when you get there"'],
  },
];
