// DEEP bank, batch 1 (ids 031-085). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md; rules are in docs/AIRLOCK_AUTHORING_GUIDE.md. The pilot (dep-001..030) is frozen.
// The trailing comment on each card is its mode (T thinks, S story or light, V vulnerable); it is a dev-only tag, not a field.
export const DEEP_B01 = [
  // ---- values (3) ----
  {
    id: 'dep-031', category: 'deep', topic: 'dep.hold-on-to', family: 'values', format: 'choice', shuffle: true,
    question: 'Which of these would I hold on to even if it cost me something?',
    options: ['Speaking up when something is unfair', 'Keeping a promise after it stopped being convenient', 'Spending my days the way I choose', 'Putting my own people first'],
    starter: 'When was the last time that one was tested?',
  }, // T
  {
    id: 'dep-032', category: 'deep', topic: 'dep.admired-quality', family: 'values', format: 'choice', shuffle: true,
    question: 'When I admire someone, what is it usually about them?',
    options: ['How they treat people who can do nothing for them', 'How calmly they handle things going wrong', 'How much they have taught themselves', 'How easily they make a room laugh'],
  }, // T
  {
    id: 'dep-033', category: 'deep', topic: 'dep.teach-everyone', family: 'values', format: 'choice', shuffle: true,
    question: 'If I could teach everyone I care about one skill, which would it be?',
    options: ['Cooking a proper meal from scratch', 'Apologising well', 'Handling money sensibly', 'Staying calm when plans fall apart'],
  }, // T
  // ---- childhood (2) ----
  {
    id: 'dep-034', category: 'deep', topic: 'dep.hiding-place', family: 'childhood', format: 'choice', shuffle: true,
    question: 'Where did I go when I wanted to be left alone growing up?',
    options: ['My room with the door shut', 'Outside, as far from the house as I could get', "A friend's place", 'A quiet corner of school or the library'],
    starter: 'Can you still picture exactly what it looked like?',
  }, // S
  {
    id: 'dep-035', category: 'deep', topic: 'dep.proudest-to-own', family: 'childhood', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'Which of these would I have been proudest to own when I was small?',
    options: ['A bike of my own', 'A shelf of favourite books', 'A pet to look after', 'A gadget my friends were jealous of'],
  }, // S
  // ---- memories (2) ----
  {
    id: 'dep-036', category: 'deep', topic: 'dep.smell-memory', family: 'memories', format: 'choice', shuffle: true,
    question: 'Which smell takes me straight back to an earlier time in my life?',
    options: ['Rain on warm pavements', 'Something baking in an oven', 'Woodsmoke from a bonfire', 'Sun cream and salty air'],
    starter: 'Where does it take you?',
  }, // S
  {
    id: 'dep-037', category: 'deep', topic: 'dep.best-meal', family: 'memories', format: 'choice', shuffle: true,
    question: 'What made the best meal I ever ate so good?',
    options: ['The company around the table', 'The place where I ate it', 'An empty stomach', 'The care someone put into cooking it'],
  }, // S
  // ---- dilemmas (4) ----
  {
    id: 'dep-038', category: 'deep', topic: 'dep.sting-truth', family: 'dilemmas', format: 'choice', shuffle: true,
    question: 'If the honest answer would sting and change nothing, what would I do?',
    options: ['Say it kindly anyway', 'Say something true but softer', 'Tell a small white lie', 'Change the subject'],
  }, // T
  {
    id: 'dep-039', category: 'deep', topic: 'dep.job-loss-secret', family: 'dilemmas', format: 'choice', shuffle: true,
    question: 'If I knew in advance that a friend at work was about to lose their job, what would I do?',
    options: ['Tell them straight away', 'Drop a hint so they can prepare', 'Say nothing, because I was told in confidence', 'Ask my manager whether I may tell them'],
  }, // T
  {
    id: 'dep-040', category: 'deep', topic: 'dep.missing-charge', family: 'dilemmas', format: 'choice', shuffle: true,
    question: 'If a restaurant forgot to charge me for something expensive, what would I do?',
    options: ['Point it out the moment I noticed', 'Pay what I owe and add the difference to the tip', 'Say nothing, because the mistake is theirs'],
  }, // T
  {
    id: 'dep-041', category: 'deep', topic: 'dep.stranger-late', family: 'dilemmas', format: 'choice', shuffle: true,
    question: 'If helping a stranger would make me late for something that matters, what would I do?',
    options: ['Help, and deal with the lateness afterwards', 'Help for a few minutes, then go', 'Find someone else to help, then go', 'Carry on, because I am expected elsewhere'],
    starter: 'Have you ever been late because of a stranger?',
  }, // T
  // ---- ambition (2) ----
  {
    id: 'dep-042', category: 'deep', topic: 'dep.known-for', family: 'ambition', format: 'choice', shuffle: true,
    question: 'If I could be known for one thing in whatever I do best, what would it be?',
    options: ['Being brilliant at the craft itself', 'Making everyone around me better', 'Doing it in a way nobody had before', 'Never giving up on it'],
  }, // T
  {
    id: 'dep-043', category: 'deep', topic: 'dep.size-of-audience', family: 'ambition', format: 'choice', shuffle: true,
    question: "How big an audience would I want for my life's work?",
    options: ['Millions of strangers', 'A few hundred people who really care', 'Everyone in my own line of work', 'Nobody in particular, as long as it is useful'],
  }, // T
  // ---- career (3) ----
  {
    id: 'dep-044', category: 'deep', topic: 'dep.same-pay-job', family: 'career', format: 'choice', shuffle: true,
    question: 'What job would I take if the pay were exactly the same?',
    options: ['Something creative with no security', 'A steady role with good hours', 'A demanding job that could take me far', 'Something outdoors or hands-on'],
    starter: 'Which job did you want when you were small?',
  }, // T
  {
    id: 'dep-045', category: 'deep', topic: 'dep.reason-to-stay', family: 'career', format: 'choice', shuffle: true,
    question: 'What would be enough to keep me in a job I did not love?',
    options: ['Colleagues I genuinely like', 'Money I could not earn anywhere else', 'A boss who believes in me', 'Evenings and weekends that are really mine'],
  }, // T
  {
    id: 'dep-046', category: 'deep', topic: 'dep.job-for-a-week', family: 'career', format: 'choice', shuffle: true,
    question: 'If I could try any job for a week, which would I pick?',
    options: ['Running a small café or bookshop', 'Working behind the scenes on a film set', 'Guiding people through the mountains', 'Teaching a subject I love'],
    starter: 'What would you hope to learn in the first hour?',
  }, // S
  // ---- money (3) ----
  {
    id: 'dep-047', category: 'deep', topic: 'dep.surprise-sum', family: 'money', format: 'choice', shuffle: true,
    question: 'If a surprise sum of money landed in my account, what would I do first?',
    options: ['Booking a trip I have been putting off', 'Paying off anything I owe', 'Buying something that will last for years', 'Saving most of it and telling nobody'],
    starter: 'What is the most surprising money you have ever been given?',
  }, // T
  {
    id: 'dep-048', category: 'deep', topic: 'dep.guilt-free-spending', family: 'money', format: 'choice', shuffle: true,
    question: 'Where do I spend money without a flicker of guilt?',
    options: ['Food I really enjoy', 'Tickets to something live', 'Presents for other people', 'Things that make my home comfortable'],
  }, // S
  {
    id: 'dep-049', category: 'deep', topic: 'dep.lending-money', family: 'money', format: 'choice', shuffle: true,
    question: 'What would I do if a close friend asked to borrow a serious amount of money?',
    options: ['Lend it gladly and never mention it again', 'Lend it with a clear plan for paying it back', 'Lend only what I could afford to lose', 'Say no, because money changes friendships'],
  }, // T
  // ---- friendship (2) ----
  {
    id: 'dep-050', category: 'deep', topic: 'dep.friend-circle', family: 'friendship', format: 'choice', shuffle: true,
    question: 'What does my ideal circle of friends look like?',
    options: ['One or two people I would tell anything', 'A small group of four or five', 'A big, loose crowd I see in turns', 'A different friend for every part of my life'],
  }, // T
  {
    id: 'dep-051', category: 'deep', topic: 'dep.quiet-friend', family: 'friendship', format: 'choice', shuffle: true,
    question: 'If a friend went quiet on me, how long would it be before I got in touch?',
    options: ['Straight away, to ask if they are alright', 'A few weeks, with a light message', 'A few months, once it felt like the right time', 'As long as it takes, because the door stays open'],
  }, // T
  // ---- traditions (2) ----
  {
    id: 'dep-052', category: 'deep', topic: 'dep.tradition-far-friends', family: 'traditions', format: 'choice', shuffle: true,
    question: 'Which tradition would I start with friends who live far apart?',
    options: ['A shared reading list', 'A yearly reunion in a new place', 'A video call on the same night each month', 'A parcel swap at midwinter'],
    starter: 'What would the first one look like?',
  }, // S
  {
    id: 'dep-053', category: 'deep', topic: 'dep.inherited-holidays', family: 'traditions', format: 'choice', shuffle: true,
    question: 'What do I do with the holidays and festivals I grew up with?',
    options: ['Keep them going exactly as they were', 'Keep the parts I love and drop the rest', 'Make up my own way of marking them', 'Let most of them pass without a fuss'],
  }, // T
  // ---- identity (2) ----
  {
    id: 'dep-054', category: 'deep', topic: 'dep.told-first', family: 'identity', format: 'choice', shuffle: true,
    question: 'Which story about me would I want told first when someone introduces me?',
    options: ['Something daft I did when I was younger', 'Something brave I did that nobody expected', 'Something I made or built', 'Something kind I did without being asked'],
    starter: 'What would the story be?',
  }, // S
  {
    id: 'dep-055', category: 'deep', topic: 'dep.stays-the-same', family: 'identity', format: 'choice', shuffle: true,
    question: 'Which part of me would stay the same if I woke up in a completely different life?',
    options: ['The way I make jokes', 'What I find beautiful', 'How I treat strangers', 'What I cannot stand to see'],
  }, // T
  // ---- trust (2) ----
  {
    id: 'dep-056', category: 'deep', topic: 'dep.easy-to-forgive', family: 'trust', format: 'choice', shuffle: true,
    question: 'What would I forgive most easily from someone close?',
    options: ['Forgetting something important to me', 'Cancelling plans at the last minute', 'Saying something thoughtless when stressed', 'Keeping a secret from me to protect me'],
  }, // V
  {
    id: 'dep-057', category: 'deep', topic: 'dep.valued-honesty', family: 'trust', format: 'choice', shuffle: true,
    question: 'Which kind of honesty do I value most from a friend?',
    options: ['Being told when I am about to make a mistake', 'Being told when my work is not ready yet', 'Being told when I have genuinely done well', 'Being told what they honestly think of someone I like'],
  }, // T
  // ---- regrets (2) ----
  {
    id: 'dep-058', category: 'deep', topic: 'dep.peace-offer', family: 'regrets', format: 'choice', shuffle: true,
    question: 'If someone who let me down years ago got in touch to make peace, what would I do?',
    options: ['Reply warmly and see what happens', 'Reply politely but keep my distance', 'Hear them out before deciding anything', 'Leave it unanswered'],
  }, // V
  {
    id: 'dep-059', category: 'deep', topic: 'dep.second-chance', family: 'regrets', format: 'choice', shuffle: true,
    question: 'If I were given one second chance at something, what would it be?',
    options: ['To try a different career from the start', 'To say something I held back', 'To be somewhere I was not when it mattered', 'To begin again in a new city'],
  }, // V
  // ---- priorities (2) ----
  {
    id: 'dep-060', category: 'deep', topic: 'dep.time-first', family: 'priorities', format: 'choice', shuffle: true,
    question: 'When my week is packed, what gets my time first?',
    options: ['Sleeping properly', 'Seeing friends', 'Getting ahead at work', 'Working on my own projects'],
  }, // T
  {
    id: 'dep-061', category: 'deep', topic: 'dep.happy-trade', family: 'priorities', format: 'choice', shuffle: true,
    question: 'Which trade would I happily make for a better everyday life?',
    options: ['A smaller home for a shorter commute', 'A lower salary for a four-day week', 'A busier city for friends nearby', 'A slower career for a quieter mind'],
  }, // T
  // ---- independence (2) ----
  {
    id: 'dep-062', category: 'deep', topic: 'dep.doing-it-alone', family: 'independence', format: 'choice', shuffle: true,
    question: 'How do I feel about eating out or going to the cinema alone?',
    options: ['I love it and often choose it', 'I do it happily, but I prefer company', 'I only do it when I have to', 'I would rather stay in than go alone'],
    starter: 'What is the best thing you have done on your own?',
  }, // T
  {
    id: 'dep-063', category: 'deep', topic: 'dep.self-reliance-skill', family: 'independence', format: 'choice', shuffle: true,
    question: 'Which skill would make me feel most independent?',
    options: ['Fixing things when they break', 'Finding my way around any city', 'Earning my own money whatever happens', 'Looking after myself when I am ill'],
  }, // S
  // ---- expectations (2) ----
  {
    id: 'dep-064', category: 'deep', topic: 'dep.staying-in-touch', family: 'expectations', format: 'choice', shuffle: true,
    question: 'How often do I like to hear from someone I am close to?',
    options: ['A little every day', 'A proper catch-up once a week', 'Long gaps, then hours of talking', 'Only when there is something to say'],
  }, // T
  {
    id: 'dep-065', category: 'deep', topic: 'dep.borrowed-things', family: 'expectations', format: 'choice', shuffle: true,
    question: 'When someone borrows something of mine, what do I expect?',
    options: ['It comes back looking as it did', 'A quick thank-you', 'Nothing, because it is theirs now', 'A word if anything gets broken'],
  }, // T
  // ---- growth (2) ----
  {
    id: 'dep-066', category: 'deep', topic: 'dep.new-habit', family: 'growth', format: 'choice', shuffle: true,
    question: 'Which habit have I picked up in recent years that I am glad of?',
    options: ['Going for regular walks', 'Reading before bed', 'Cooking proper meals', 'Checking in with friends'],
    starter: 'What got you started?',
  }, // S
  {
    id: 'dep-067', category: 'deep', topic: 'dep.how-i-learn', family: 'growth', format: 'choice', shuffle: true,
    question: 'How do I like to learn something new?',
    options: ['Reading everything about it first', 'Having a go and fixing mistakes as I go', 'Watching someone good do it', 'Learning alongside a friend'],
  }, // T
  // ---- decisions (2) ----
  {
    id: 'dep-068', category: 'deep', topic: 'dep.hard-decision-help', family: 'decisions', format: 'choice', shuffle: true,
    question: 'When a decision is really hard, what helps me most?',
    options: ['Writing a list of pros and cons', 'Talking it through with someone I trust', 'Sleeping on it for a few days', 'Going with my gut'],
  }, // T
  {
    id: 'dep-069', category: 'deep', topic: 'dep.uncertain-choice', family: 'decisions', format: 'choice', shuffle: true,
    question: 'Would I make a big decision without being able to tell how it would turn out?',
    options: ['Yes, because standing still is a choice too', 'Yes, if I could undo it later', 'No, not until I knew more', 'No, not without asking someone who has been there'],
  }, // T
  // ---- success (2) ----
  {
    id: 'dep-070', category: 'deep', topic: 'dep.life-gone-well', family: 'success', format: 'choice', shuffle: true,
    question: 'What would make me feel my life had gone well?',
    options: ['A home and routine I love', 'A body of work I am proud of', 'A crowd of people who would turn up for me', 'Stories from every corner of the world'],
  }, // T
  {
    id: 'dep-071', category: 'deep', topic: 'dep.impressive-success', family: 'success', format: 'choice', shuffle: true,
    question: 'What kind of success impresses me most in other people?',
    options: ['Building something from nothing', 'Staying kind while gaining power', 'Being brilliant at something quiet', 'Keeping close friends for decades'],
  }, // T
  // ---- keepsakes (2) ----
  {
    id: 'dep-072', category: 'deep', topic: 'dep.grab-one-thing', family: 'keepsakes', format: 'choice', shuffle: true,
    question: 'If I had two minutes to grab one thing and leave, what would I take?',
    options: ['My phone, since it holds so much', 'A box of photos and letters', 'The one thing I made myself', 'A favourite book'],
    starter: 'Where is that thing right now?',
  }, // T
  {
    id: 'dep-073', category: 'deep', topic: 'dep.oldest-thing', family: 'keepsakes', format: 'choice', shuffle: true,
    question: 'What kind of object is the oldest thing I own that I still use?',
    options: ['A piece of clothing', 'Something for cooking or eating', 'A book', 'A tool or piece of furniture'],
  }, // S
  // ---- future (2) ----
  {
    id: 'dep-074', category: 'deep', topic: 'dep.how-close-to-live', family: 'future', format: 'choice', shuffle: true,
    question: 'How close would I want to live to the people I am closest to?',
    options: ['On the same street', 'In the same town', 'Within an hour\'s travel', 'Anywhere, if we stay in touch'],
  }, // T
  {
    id: 'dep-075', category: 'deep', topic: 'dep.have-a-go', family: 'future', format: 'choice', shuffle: true,
    question: 'What would I most like to have a go at before I get much older?',
    options: ['Living abroad for a year', 'Writing a book', 'Running a long race', 'Starting a small business of my own'],
  }, // S
  // ---- public-private (2) ----
  {
    id: 'dep-076', category: 'deep', topic: 'dep.room-of-strangers', family: 'public-private', format: 'choice', shuffle: true,
    question: 'Compared with how I am at home, what am I like around a room full of strangers?',
    options: ['Louder and more outgoing', 'Quieter and more watchful', 'More polished and careful', 'Pretty much the same'],
  }, // T
  {
    id: 'dep-077', category: 'deep', topic: 'dep.closest-people-see', family: 'public-private', format: 'choice', shuffle: true,
    question: 'What habit of mine would only my closest people ever see?',
    options: ['Talking things through out loud when I am alone', 'Humming when I am happy', 'Going completely silent when tired', 'Rehearsing conversations in my head'],
    starter: 'Which one do you recognise in yourself?',
  }, // S
  // ---- opinions (3) ----
  {
    id: 'dep-078', category: 'deep', topic: 'dep.overrated-thing', family: 'opinions', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'Which hugely popular thing do I quietly think is overrated?',
    options: ['A famous tourist spot', 'A TV series everyone raves about', 'A trendy restaurant', 'A classic everyone says I must read'],
    starter: 'Can you say it out loud without anyone gasping?',
  }, // T
  {
    id: 'dep-079', category: 'deep', topic: 'dep.scrap-unwritten-rule', family: 'opinions', format: 'choice', shuffle: true,
    question: 'Which unwritten rule would I happily get rid of?',
    options: ['Replying to every message quickly', 'Dressing a certain way for work', 'Filling every silence with chat', 'Saying yes when I am invited'],
  }, // T
  {
    id: 'dep-080', category: 'deep', topic: 'dep.advice-that-failed', family: 'opinions', format: 'choice', shuffle: true,
    question: 'Which well-meant advice has never worked for me?',
    options: ['Follow your passion', 'Never go to bed angry', 'Just be yourself', 'Treat others as you want to be treated'],
  }, // T
  // ---- changed-mind (2) ----
  {
    id: 'dep-081', category: 'deep', topic: 'dep.changed-on-most', family: 'changed-mind', format: 'choice', shuffle: true,
    question: 'About which topic have I changed my mind the most?',
    options: ['Money and what it is for', 'What a good career looks like', 'A type of person I once judged', 'Where and how I want to live'],
    starter: 'What changed it for you?',
  }, // T
  {
    id: 'dep-082', category: 'deep', topic: 'dep.dismissed-then-loved', family: 'changed-mind', format: 'choice', shuffle: true,
    question: 'What did I once dismiss that turned out to be a favourite?',
    options: ['A food', 'A type of music', 'A hobby or sport', 'A place I thought would be boring'],
    starter: 'What finally made you try it?',
  }, // S
  // ---- meaning (3) ----
  {
    id: 'dep-083', category: 'deep', topic: 'dep.ordinary-day-worth', family: 'meaning', format: 'choice', shuffle: true,
    question: 'What makes an ordinary day feel worth it to me?',
    options: ['One thing done properly', 'A good conversation', 'Time outside, even briefly', 'A small treat to look forward to'],
    starter: 'When did you last have a day like that?',
  }, // S
  {
    id: 'dep-084', category: 'deep', topic: 'dep.year-for-what-matters', family: 'meaning', format: 'choice', shuffle: true,
    question: 'If I had one year to spend entirely on what matters most to me, what would fill it?',
    options: ['Being with the people I love', 'Seeing places I have never been', 'Finishing something I started', 'Carrying on exactly as I am'],
  }, // T
  {
    id: 'dep-085', category: 'deep', topic: 'dep.small-pleasure', family: 'meaning', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'Which small pleasure would I be sad to live without?',
    options: ['The first hot drink of the day', 'A song that comes on at exactly the right time', 'Clean sheets on the bed', 'A long hot shower'],
    starter: 'When did you last enjoy it properly?',
  }, // S
];
