// DEEP bank, batch 2 (ids 086-140). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md (counts within +/-2 of the batch row); rules are in docs/AIRLOCK_AUTHORING_GUIDE.md.
// The pilot (dep-001..030) and batch 1 (dep-031..085) are frozen.
// The trailing comment on each card is its mode (T thinks, S story or light, V vulnerable); it is a dev-only tag, not a field.
export const DEEP_B02 = [
  // ---- values (3) ----
  {
    id: 'dep-086', category: 'deep', topic: 'dep.private-rule', family: 'values', format: 'choice', shuffle: true,
    question: 'Which small rule do I keep even when nobody is watching?',
    options: ['Returning the shopping trolley', 'Handing back extra change', 'Picking up litter that is not mine', 'Answering a message I would rather ignore'],
    starter: 'Where did that rule come from?',
  }, // T
  {
    id: 'dep-087', category: 'deep', topic: 'dep.monthly-afternoon', family: 'values', format: 'choice', shuffle: true,
    question: 'If I gave one afternoon a month to a good cause, how would I spend it?',
    options: ['Looking after a local park or garden', 'Helping someone practise their English', 'Cooking for people who need a hot meal', 'Fixing things for people who cannot do it themselves'],
  }, // S
  {
    id: 'dep-088', category: 'deep', topic: 'dep.owe-a-stranger', family: 'values', format: 'choice', shuffle: true,
    question: 'What do I think I owe a stranger?',
    options: ['Directions and a straight answer', 'A hand with something heavy', 'My seat on a crowded bus', 'Nothing beyond a polite smile'],
  }, // T
  // ---- childhood (3) ----
  {
    id: 'dep-089', category: 'deep', topic: 'dep.long-summer-days', family: 'childhood', format: 'choice', shuffle: true,
    question: 'How did I fill the long summer days when I was growing up?',
    options: ['Outside until someone called me in', 'In front of the telly', 'In a corner with a book or a game', "At a friend's house most days", 'Helping out or earning a bit of money'],
    starter: 'Which day do you remember best?',
  }, // S
  {
    id: 'dep-090', category: 'deep', topic: 'dep.home-rule', family: 'childhood', format: 'choice', shuffle: true,
    question: 'Which rule from the home I grew up in do I still keep without thinking?',
    options: ['Taking my shoes off at the door', 'Finishing what is on my plate', 'Switching the telly off at mealtimes', 'Telling someone where I am going', 'Keeping none of them'],
    starter: 'Which one did you hate at the time?',
  }, // S
  {
    id: 'dep-091', category: 'deep', topic: 'dep.school-day', family: 'childhood', format: 'choice', shuffle: true,
    question: 'Which part of a school day do I remember most fondly?',
    options: ['The trip in with friends', 'The chaos of the lunch break', 'The one lesson I actually loved', 'The last bell on a Friday'],
  }, // S
  // ---- memories (3) ----
  {
    id: 'dep-092', category: 'deep', topic: 'dep.feeling-grown-up', family: 'memories', format: 'choice', shuffle: true,
    question: 'When did I first feel properly grown up?',
    options: ['Getting my own set of keys', 'Paying for something big myself', 'Being trusted with a real responsibility', 'Making a decision nobody questioned'],
    starter: 'What was that day like?',
  }, // S
  {
    id: 'dep-093', category: 'deep', topic: 'dep.laughed-till-cried', family: 'memories', format: 'choice', shuffle: true,
    question: 'Where was I the last time I laughed until I cried?',
    options: ['Round a table with friends', 'On a call with someone far away', 'Somewhere I was meant to be quiet', 'On my own, with something I was watching or reading'],
    starter: 'What set you off?',
  }, // S
  {
    id: 'dep-094', category: 'deep', topic: 'dep.stranger-kindness', family: 'memories', format: 'choice', shuffle: true,
    question: 'Which small kindness from a stranger have I never forgotten?',
    options: ['Someone helping when I was lost', 'Someone running after me with what I dropped', 'Someone sharing their umbrella or their seat', 'Someone cheering me up on a bad day, then walking on'],
  }, // S
  // ---- dilemmas (3) ----
  {
    id: 'dep-095', category: 'deep', topic: 'dep.unearned-advantage', family: 'dilemmas', format: 'choice', shuffle: true,
    question: 'Which unearned advantage would I happily accept?',
    options: ['A friend of a friend moving my application to the top of the pile', 'A free upgrade I did nothing to deserve', 'A table at a full restaurant because the owner knows me', 'A tip-off about a sale before anyone else hears'],
  }, // T
  {
    id: 'dep-096', category: 'deep', topic: 'dep.friends-partner', family: 'dilemmas', format: 'choice', shuffle: true,
    question: "If I saw my friend's partner looking very cosy with someone else, what would I do?",
    options: ['Tell my friend that same night', 'Ask the partner what was going on', 'Wait to see whether it happens again', 'Stay out of it'],
  }, // T
  {
    id: 'dep-097', category: 'deep', topic: 'dep.lying-for-a-friend', family: 'dilemmas', format: 'choice', shuffle: true,
    question: 'If a friend asked me to cover for them with someone we both know, what would I do?',
    options: ['Cover for them, because friends come first', 'Cover for them only if it harms nobody', 'Refuse and tell them why', 'Tell them to come clean themselves'],
  }, // T
  // ---- ambition (2) ----
  {
    id: 'dep-098', category: 'deep', topic: 'dep.never-bored', family: 'ambition', format: 'choice', shuffle: true,
    question: 'If I could spend every working day on one kind of thing, what would I never tire of?',
    options: ['Making things with my hands', 'Teaching someone a skill', 'Cracking a problem nobody has solved', 'Looking after people or animals'],
  }, // T
  {
    id: 'dep-099', category: 'deep', topic: 'dep.best-or-happy', family: 'ambition', format: 'choice', shuffle: true,
    question: 'What would I choose at work, if I could only have one?',
    options: ['Being the best, even if it cost me sleep', 'Being happy, even if I stayed average', 'Being needed, whoever is watching', 'Being left alone to get on with it'],
  }, // T
  // ---- career (2) ----
  {
    id: 'dep-100', category: 'deep', topic: 'dep.kind-of-working-life', family: 'career', format: 'choice', shuffle: true,
    question: 'Which kind of working life would I pick?',
    options: ['Working for myself, with all the risk', 'Working for a boss I admire and learning every day', 'Working in a small team where everyone knows each other', 'Working for a famous name that looks good on a CV'],
  }, // T
  {
    id: 'dep-101', category: 'deep', topic: 'dep.pay-or-belief', family: 'career', format: 'choice', shuffle: true,
    question: 'If I were offered better pay to work somewhere I did not believe in, what would I do?',
    options: ['Take the job and leave my views at the door', 'Take it for a year or two, then leave', 'Turn it down and not look back', 'Ask what they would change before deciding'],
  }, // T
  // ---- money (3) ----
  {
    id: 'dep-102', category: 'deep', topic: 'dep.money-at-home', family: 'money', format: 'choice', shuffle: true,
    question: 'How was money talked about in the home I grew up in?',
    options: ['Openly, like any other subject', 'Quietly, and never in front of me', 'Mostly as a worry', 'Hardly at all, so I barely noticed'],
    starter: 'How has that shaped the way you handle it now?',
  }, // S
  {
    id: 'dep-103', category: 'deep', topic: 'dep.save-or-spend', family: 'money', format: 'choice', shuffle: true,
    question: 'Where do I land between saving for later and enjoying money now?',
    options: ['Saving nearly everything for later', 'Enjoying most of it while I can', 'Splitting it evenly between the two', 'Going whichever way the month allows'],
  }, // T
  {
    id: 'dep-104', category: 'deep', topic: 'dep.tipping', family: 'money', format: 'choice', shuffle: true,
    question: 'How do I feel about tipping?',
    options: ['I tip generously, because staff depend on it', 'I tip the usual amount and no more', 'I tip only when the service earned it', 'I wish nobody had to rely on tips'],
    starter: 'Where did you learn what to tip?',
  }, // T
  // ---- friendship (3) ----
  {
    id: 'dep-105', category: 'deep', topic: 'dep.friend-favour', family: 'friendship', format: 'choice', shuffle: true,
    question: 'What favour would I do for a close friend without thinking twice?',
    options: ['Driving across the country at short notice', 'Letting them stay with me for a month', 'Telling them what they do not want to hear', 'Dropping my own plans to help them move house'],
  }, // T
  {
    id: 'dep-106', category: 'deep', topic: 'dep.old-or-new-friends', family: 'friendship', format: 'choice', shuffle: true,
    question: 'Which friends make it easiest for me to be myself?',
    options: ['Old friends who know the whole story', 'New friends with no history to live up to', 'Whoever makes me laugh first', 'Anyone, once I have had time to settle'],
  }, // T
  {
    id: 'dep-107', category: 'deep', topic: 'dep.role-in-the-group', family: 'friendship', format: 'choice', shuffle: true,
    question: 'Which role do I usually play in a group of friends?',
    options: ['The one who books everything', 'The one who makes everyone laugh', 'The one who listens', 'The one who smooths over rows', 'The one who pushes us to try something new'],
    starter: 'Has it always been that way?',
  }, // S
  // ---- traditions (3) ----
  {
    id: 'dep-108', category: 'deep', topic: 'dep.food-ritual', family: 'traditions', format: 'choice', shuffle: true,
    question: 'Which food ritual would I be sad to lose?',
    options: ['A dish made only on special days', 'A weekly meal that hardly ever changed', 'A treat saved for one night of the week', 'A recipe that came from one person', 'None, food was never the ritual for me'],
    starter: 'Who first made it for you?',
  }, // S
  {
    id: 'dep-109', category: 'deep', topic: 'dep.pass-it-on', family: 'traditions', format: 'choice', shuffle: true,
    question: 'If I could pass one tradition on to someone, which would it be?',
    options: ['A saying or a song', 'A story told the same way every time', 'A way of marking a special day', 'A skill passed from hand to hand', 'None, they should make their own'],
    starter: 'Who taught it to you?',
  }, // T
  {
    id: 'dep-110', category: 'deep', topic: 'dep.best-part-of-celebration', family: 'traditions', format: 'choice', shuffle: true,
    question: 'Which part of a celebration do I look forward to most?',
    options: ['The weeks of build-up', 'The food', 'The people turning up', 'The quiet day after'],
  }, // S
  // ---- identity (2) ----
  {
    id: 'dep-111', category: 'deep', topic: 'dep.never-change', family: 'identity', format: 'choice', shuffle: true,
    question: 'Which thing about me would I refuse to change, even if it made life easier?',
    options: ['How loudly I laugh', 'How much I say what I think', 'How slowly I make up my mind', 'How much I care about small details'],
  }, // T
  {
    id: 'dep-112', category: 'deep', topic: 'dep.most-myself', family: 'identity', format: 'choice', shuffle: true,
    question: 'When do I feel most like myself?',
    options: ['When I am making something', 'When I am somewhere new', 'When I am deep in a late-night conversation', 'When I am out in the open air, on the move'],
  }, // S
  // ---- trust (2) ----
  {
    id: 'dep-113', category: 'deep', topic: 'dep.trust-again', family: 'trust', format: 'choice', shuffle: true,
    question: 'What would help me trust someone again after they let me down?',
    options: ['Owning up before I had to ask', 'Doing the small things right for months', 'Explaining plainly what happened', 'Putting it right in a practical way'],
  }, // V
  {
    id: 'dep-114', category: 'deep', topic: 'dep.tell-a-friend', family: 'trust', format: 'choice', shuffle: true,
    question: 'What would I tell a close friend without a second thought?',
    options: ['An embarrassing story', 'What I earn', 'A worry I cannot shake', 'What I really think of someone we both know'],
  }, // T
  // ---- regrets (3) ----
  {
    id: 'dep-115', category: 'deep', topic: 'dep.why-unsaid', family: 'regrets', format: 'choice', shuffle: true,
    question: 'What usually stops me from saying the thing I want to say?',
    options: ['The right moment never seems to arrive', 'I worry it will change how they see me', 'It might matter more to me than to them', 'I am still working out the words'],
  }, // V
  {
    id: 'dep-116', category: 'deep', topic: 'dep.looking-back-at-a-mistake', family: 'regrets', format: 'choice', shuffle: true,
    question: 'When I look back at a mistake, what do I usually do?',
    options: ['Replay it until I understand it', 'Laugh about it, in the end', 'Tell the story to a friend', 'Push it out of my mind'],
  }, // V
  {
    id: 'dep-117', category: 'deep', topic: 'dep.hardest-apology', family: 'regrets', format: 'choice', shuffle: true,
    question: 'Which apology would be the hardest for me to give?',
    options: ['One to a friend I let down', 'One to someone I snapped at', 'One for something I said years ago', 'One for something only I noticed'],
  }, // V
  // ---- priorities (2) ----
  {
    id: 'dep-118', category: 'deep', topic: 'dep.job-or-place', family: 'priorities', format: 'choice', shuffle: true,
    question: 'Which of these lives would I choose, with no way of having both?',
    options: ['A job I love in a city I do not', 'An ordinary job in a place that feels like home', 'A brilliant job and a brilliant city, with no free time', 'A quiet life with plenty of time and little spare money'],
    starter: 'What would you miss first?',
  }, // T
  {
    id: 'dep-119', category: 'deep', topic: 'dep.extra-hour', family: 'priorities', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'If every day had one extra hour, what would I spend it on?',
    options: ['Sleeping', 'Seeing people I love', 'Making something', 'Getting jobs done so my evenings are free'],
  }, // S
  // ---- independence (2) ----
  {
    id: 'dep-120', category: 'deep', topic: 'dep.asking-for-help', family: 'independence', format: 'choice', shuffle: true,
    question: 'When I could manage something alone but someone offers to help, what do I do?',
    options: ['Say no thanks and sort it out myself', 'Say yes straight away to save time', 'Say yes once I have tried everything', 'Say yes and offer a favour back'],
  }, // T
  {
    id: 'dep-121', category: 'deep', topic: 'dep.place-to-myself', family: 'independence', format: 'choice', shuffle: true,
    question: 'What would I do first with a place entirely to myself for a month?',
    options: ['Rearrange every piece of furniture', 'Cook something elaborate every night', 'Stay in my pyjamas and do nothing', 'Invite everyone round'],
  }, // S
  // ---- expectations (3) ----
  {
    id: 'dep-122', category: 'deep', topic: 'dep.time-apart', family: 'expectations', format: 'choice', shuffle: true,
    question: 'How much time to myself do I want when I spend a lot of time with someone?',
    options: ['Hardly any, I like being side by side', 'An evening or two a week on my own', 'A whole day or two of my own', 'Plenty, as long as I know when we will meet again'],
  }, // T
  {
    id: 'dep-123', category: 'deep', topic: 'dep.bad-news', family: 'expectations', format: 'choice', shuffle: true,
    question: 'When something bad has happened to someone I love, how would I want them to tell me?',
    options: ['Straight away, however it lands', 'In person, even if it waits a day', 'Written down, so I can take it in alone', 'On a walk, so nobody has to look at me'],
  }, // V
  {
    id: 'dep-124', category: 'deep', topic: 'dep.making-plans', family: 'expectations', format: 'choice', shuffle: true,
    question: 'How do I like to make plans with people I am close to?',
    options: ['Fixed weeks ahead, in the diary', 'Roughly pencilled in a few days before', 'Decided that same morning', 'Dropped on me as a surprise'],
    starter: 'What is the best plan you ever made at the last minute?',
  }, // T
  // ---- growth (2) ----
  {
    id: 'dep-125', category: 'deep', topic: 'dep.got-easier', family: 'growth', format: 'choice', shuffle: true,
    question: 'What has got easier for me as I have got older?',
    options: ['Saying no', 'Being on my own', 'Speaking up in a room', 'Letting an argument go'],
    starter: 'What helped it change?',
  }, // S
  {
    id: 'dep-126', category: 'deep', topic: 'dep.lesson-learned-late', family: 'growth', format: 'choice', shuffle: true,
    question: 'Which lesson did I learn later than I would have liked?',
    options: ['Rest is not the same as laziness', 'Most people are too busy to judge me', 'A quick question saves a lot of worrying', 'Good friends need regular looking after'],
  }, // T
  // ---- decisions (2) ----
  {
    id: 'dep-127', category: 'deep', topic: 'dep.leave-safe', family: 'decisions', format: 'choice', shuffle: true,
    question: 'Which of these would push me to leave something safe for something uncertain?',
    options: ['Someone who believed in me', 'An idea I could not stop thinking about', 'A feeling that I was shrinking where I was', 'Boredom that would not go away'],
  }, // T
  {
    id: 'dep-128', category: 'deep', topic: 'dep.coin-flip', family: 'decisions', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'If I flip a coin to decide and it lands on the option I did not want, what would I do?',
    options: ['Go with the one I wanted all along', 'Stick with the coin, because that is fair', 'Flip it again', 'Take more time to think it over'],
  }, // T
  // ---- success (1) ----
  {
    id: 'dep-129', category: 'deep', topic: 'dep.enough', family: 'success', format: 'choice', shuffle: true,
    question: 'When I picture having enough, what does it look like?',
    options: ['A roof I like and food I enjoy', 'Time to spend on what I love', 'People I could call at any hour', 'Savings that let me sleep easily'],
    starter: 'Has your idea of enough changed over the years?',
  }, // T
  // ---- keepsakes (1) ----
  {
    id: 'dep-130', category: 'deep', topic: 'dep.thrown-away-by-mistake', family: 'keepsakes', format: 'choice', shuffle: true,
    question: 'Which of my things would I hate to see thrown away by mistake?',
    options: ['A box of old letters and cards', 'A scruffy toy from when I was small', 'A notebook full of ideas', 'A chipped mug I use every day'],
  }, // S
  // ---- future (1) ----
  {
    id: 'dep-131', category: 'deep', topic: 'dep.invention', family: 'future', format: 'choice', shuffle: true,
    question: 'Which invention would I most like to see in my lifetime?',
    options: ['Cheap, clean energy for everyone', 'A way to teleport anywhere in seconds', 'A translator that works in every language', 'A holiday on another planet'],
    starter: 'Which one would you queue up for on the first day?',
  }, // T
  // ---- public-private (3) ----
  {
    id: 'dep-132', category: 'deep', topic: 'dep.online-version', family: 'public-private', format: 'choice', shuffle: true,
    question: 'What does the version of me that people see online leave out?',
    options: ['The ordinary, boring days', 'The things I am finding hard', 'My stronger opinions', 'The mess just outside the picture'],
  }, // V
  {
    id: 'dep-133', category: 'deep', topic: 'dep.when-quiet', family: 'public-private', format: 'choice', shuffle: true,
    question: 'When I go quiet in a group, what is usually going on?',
    options: ['I am enjoying watching everyone', 'I am looking for the right thing to say', 'I am tired, not unhappy', 'I am waiting for a better topic'],
    starter: 'What helps you join in again?',
  }, // V
  {
    id: 'dep-134', category: 'deep', topic: 'dep.hidden-side', family: 'public-private', format: 'choice', shuffle: true,
    question: 'Which side of me would most surprise people who only know me from work?',
    options: ['How silly I get', 'How competitive I am', 'How much I worry', 'How many odd hobbies I have'],
  }, // S
  // ---- opinions (3) ----
  {
    id: 'dep-135', category: 'deep', topic: 'dep.overworried-thing', family: 'opinions', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'Which thing do people worry about far more than it deserves?',
    options: ['What to wear', 'What other people think', 'Getting the perfect photo', 'Being on time to the minute'],
  }, // T
  {
    id: 'dep-136', category: 'deep', topic: 'dep.underrated-thing', family: 'opinions', format: 'choice', shuffle: true,
    question: 'Which ordinary thing deserves far more credit than it gets?',
    options: ['A pair of really comfortable shoes', "A full night's sleep", 'A book made of paper', 'A spare ten minutes before things start'],
  }, // T
  {
    id: 'dep-137', category: 'deep', topic: 'dep.all-night-debate', family: 'opinions', format: 'choice', shuffle: true,
    question: 'Which big question could I argue about until sunrise?',
    options: ['Whether people really change', 'Whether luck matters more than effort', 'Whether it is better to know or not to know', 'Whether anyone is born good or bad'],
    starter: 'Which side would you take?',
  }, // T
  // ---- changed-mind (1) ----
  {
    id: 'dep-138', category: 'deep', topic: 'dep.what-changes-my-mind', family: 'changed-mind', format: 'choice', shuffle: true,
    question: 'What is most likely to change my mind in an argument?',
    options: ["A story from someone's real life", 'A fact I can check', 'A night to sleep on it', 'Hearing it from someone I trust'],
  }, // T
  // ---- meaning (2) ----
  {
    id: 'dep-139', category: 'deep', topic: 'dep.lucky-moment', family: 'meaning', format: 'choice', shuffle: true,
    question: 'Which moment makes me feel most lucky?',
    options: ['A sunrise or sunset somewhere beautiful', 'A room full of people laughing', 'A piece of music that lifts me', 'A quiet moment with someone I love'],
    starter: 'Where were you the last time?',
  }, // S
  {
    id: 'dep-140', category: 'deep', topic: 'dep.leave-behind', family: 'meaning', format: 'choice', shuffle: true,
    question: 'What would I like to leave behind when I move on from somewhere?',
    options: ['Friends who miss me', 'A place tidier than I found it', 'A story people still tell', 'Something I planted or built'],
  }, // T
];
