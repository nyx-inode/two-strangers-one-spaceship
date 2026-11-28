// DEEP bank, batch 3 (ids 141-195). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md (counts within +/-2 of the batch row); rules are in docs/AIRLOCK_AUTHORING_GUIDE.md.
// The pilot (dep-001..030), batch 1 (dep-031..085) and batch 2 (dep-086..140) are frozen.
// The trailing comment on each card is its mode (T thinks, S story or light, V vulnerable); it is a dev-only tag, not a field.
export const DEEP_B03 = [
  // ---- values (3) ----
  {
    id: 'dep-141', category: 'deep', topic: 'dep.good-neighbour', family: 'values', format: 'choice', shuffle: true,
    question: 'Which habit makes someone a good neighbour?',
    options: ['Noticing when the post starts piling up', 'Keeping the noise down late at night', 'Lending a ladder without being asked', 'Saying hello every single time'],
  }, // T
  {
    id: 'dep-142', category: 'deep', topic: 'dep.real-generosity', family: 'values', format: 'choice', shuffle: true,
    question: 'When I picture real generosity, what is happening?',
    options: ['Paying for a stranger\'s coffee and leaving before they notice', 'Giving up a whole evening to help someone move', 'Sharing the last of something I was looking forward to', 'Passing on credit I could have kept'],
    starter: 'Who has done something like that for you?',
  }, // T
  {
    id: 'dep-143', category: 'deep', topic: 'dep.refuse-to-fit-in', family: 'values', format: 'choice', shuffle: true,
    question: 'What would I refuse to do just to fit in?',
    options: ['Laughing along with an unkind joke', 'Pretending to love something I find dull', 'Nodding along to an opinion I do not hold', 'Staying late just to be seen'],
  }, // T
  // ---- childhood (2) ----
  {
    id: 'dep-144', category: 'deep', topic: 'dep.daydream-spot', family: 'childhood', format: 'choice', shuffle: true,
    question: 'Where did I daydream best when I was small?',
    options: ['In the back seat of a car', 'In the bath', 'At the window of a bus or train', 'Flat on the floor of my room', 'At the back of a classroom'],
    starter: 'What were you daydreaming about?',
  }, // S
  {
    id: 'dep-145', category: 'deep', topic: 'dep.surprisingly-good-at', family: 'childhood', format: 'choice', shuffle: true,
    question: 'What was I surprisingly good at when I was small?',
    options: ['Climbing anything', 'Remembering every detail', 'Making friends with anyone', 'Talking my way out of trouble'],
  }, // S
  // ---- memories (2) ----
  {
    id: 'dep-146', category: 'deep', topic: 'dep.first-felt-free', family: 'memories', format: 'choice', shuffle: true,
    question: 'When did I first feel completely free?',
    options: ['Freewheeling downhill on a bike', 'Waking up on the first morning of a long holiday', 'Walking out of somewhere I was ready to leave', 'Arriving alone in a city where nobody knew me'],
    starter: 'Where did you go next?',
  }, // S
  {
    id: 'dep-147', category: 'deep', topic: 'dep.day-to-replay', family: 'memories', format: 'choice', shuffle: true,
    question: 'If I could live one day all over again, which would I choose?',
    options: ['A birthday that went perfectly', 'A holiday day that started with no plans', 'A day I finished something I had worked hard on', 'An evening with friends that ran on till morning'],
    starter: 'Who else was there?',
  }, // S
  // ---- dilemmas (3) ----
  {
    id: 'dep-148', category: 'deep', topic: 'dep.friends-shaky-plan', family: 'dilemmas', format: 'choice', shuffle: true,
    question: 'If a friend asked what I thought of a business idea I believed would fail, what would I do?',
    options: ['Tell them plainly what I think', 'Ask questions until they spot the gaps themselves', 'Cheer them on and be there if it falls apart', 'Offer to help make it work'],
  }, // T
  {
    id: 'dep-149', category: 'deep', topic: 'dep.wedding-or-chance', family: 'dilemmas', format: 'choice', shuffle: true,
    question: 'If a friend\'s wedding clashed with a once-in-a-lifetime chance, which would I choose?',
    options: ['Go to the wedding, no question', 'Take the chance and make it up to my friend', 'Try to do a bit of both', 'Explain, and let my friend decide'],
  }, // T
  {
    id: 'dep-150', category: 'deep', topic: 'dep.message-on-their-phone', family: 'dilemmas', format: 'choice', shuffle: true,
    question: 'If I accidentally saw a message about me on someone else\'s phone, what would I do?',
    options: ['Look away at once and say nothing', 'Look away, then mention it later', 'Keep reading, because it is about me', 'Ask them about it there and then'],
  }, // T
  // ---- ambition (2) ----
  {
    id: 'dep-151', category: 'deep', topic: 'dep.ten-minutes-on-stage', family: 'ambition', format: 'choice', shuffle: true,
    question: 'Given ten minutes on a stage in front of a full audience, what would I do with the time?',
    options: ['Teach them something I know really well', 'Make the whole room laugh', 'Tell them something I think they need to hear', 'Perform something I have practised in private'],
    starter: 'How would you open?',
  }, // T
  {
    id: 'dep-152', category: 'deep', topic: 'dep.chase-forever', family: 'ambition', format: 'choice', shuffle: true,
    question: 'Of these goals, which would I happily chase for life without ever quite reaching it?',
    options: ['Playing an instrument beautifully', 'Speaking another language like a local', 'Perfecting one favourite dish', 'Writing something I am truly proud of'],
  }, // T
  // ---- career (2) ----
  {
    id: 'dep-153', category: 'deep', topic: 'dep.give-up-for-dream-job', family: 'career', format: 'choice', shuffle: true,
    question: 'To get a job I truly loved, what would I give up first?',
    options: ['A bit of my pay', 'Some of my weekends', 'The place I live now', 'A job title people are impressed by'],
  }, // T
  {
    id: 'dep-154', category: 'deep', topic: 'dep.same-work-for-decades', family: 'career', format: 'choice', shuffle: true,
    question: 'How would I feel about doing the same work for the next twenty years?',
    options: ['Happy, as long as I kept getting better at it', 'Fine, if the work itself kept changing', 'Content, because a steady routine suits me', 'Restless, and I would need to move on'],
  }, // T
  // ---- money (2) ----
  {
    id: 'dep-155', category: 'deep', topic: 'dep.pay-extra-for', family: 'money', format: 'choice', shuffle: true,
    question: 'What would I always pay a bit extra for, knowing it was made to last?',
    options: ['Shoes or a coat I will wear for years', 'A good mattress and bedding', 'A tool or gadget I use every day', 'A sturdy table or chair I will keep for decades'],
  }, // T
  {
    id: 'dep-156', category: 'deep', topic: 'dep.being-paid-for', family: 'money', format: 'choice', shuffle: true,
    question: 'When someone insists on paying for me, how do I feel?',
    options: ['Glad, and I simply enjoy it', 'Uneasy until I have repaid them somehow', 'Awkward, but I let them do it', 'Happy, because I will pass it on later'],
  }, // V
  // ---- friendship (2) ----
  {
    id: 'dep-157', category: 'deep', topic: 'dep.friends-fall-out', family: 'friendship', format: 'choice', shuffle: true,
    question: 'If two of my friends fell out with each other, what would I do?',
    options: ['Stay friends with both and keep out of it', 'Hear each side and try to bring them together', 'Back whichever of them needed me more', 'See them separately and never mention the row'],
  }, // T
  {
    id: 'dep-158', category: 'deep', topic: 'dep.old-friend-reunion', family: 'friendship', format: 'choice', shuffle: true,
    question: 'After years apart, what would I most want to do with an old friend?',
    options: ['Walk and talk for hours', 'Go back to somewhere we used to go', 'Cook a big meal and lose track of time', 'Do something neither of us has ever tried'],
    starter: 'Who would you call first?',
  }, // S
  // ---- traditions (2) ----
  {
    id: 'dep-159', category: 'deep', topic: 'dep.invent-a-holiday', family: 'traditions', format: 'choice', shuffle: true,
    question: 'If I could invent a holiday, what would it celebrate?',
    options: ['The first properly warm day of the year', 'Everyone who has ever helped me move house', 'Something I finished against the odds', 'A whole day of doing nothing'],
    starter: 'What would it be called?',
  }, // S
  {
    id: 'dep-160', category: 'deep', topic: 'dep.travel-for-occasion', family: 'traditions', format: 'choice', shuffle: true,
    question: 'Which yearly occasion would I travel a long way to be at?',
    options: ['A holiday or festival meal', 'A close friend\'s birthday', 'A reunion with people I once lived or worked alongside', 'A favourite place at one special time of year'],
  }, // S
  // ---- identity (2) ----
  {
    id: 'dep-161', category: 'deep', topic: 'dep.part-of-my-name', family: 'identity', format: 'choice', shuffle: true,
    question: 'Which part of my name feels most like me?',
    options: ['The first name I was given', 'A nickname someone gave me', 'My surname', 'The way people say it when they are fond of me'],
    starter: 'Is there a story behind it?',
  }, // S
  {
    id: 'dep-162', category: 'deep', topic: 'dep.me-five-years-ago', family: 'identity', format: 'choice', shuffle: true,
    question: 'How would the me of five years ago feel about my life now?',
    options: ['Amazed at how much has changed', 'Surprised by where I ended up', 'Relieved I got through it all', 'Curious about a few of my choices'],
  }, // S
  // ---- trust (2) ----
  {
    id: 'dep-163', category: 'deep', topic: 'dep.not-believed', family: 'trust', format: 'choice', shuffle: true,
    question: 'When I tell the truth and someone doubts me, what do I do?',
    options: ['Offer proof straight away', 'Repeat it calmly, as often as it takes', 'Let it go and let time show them', 'Ask what made them doubt it'],
  }, // V
  {
    id: 'dep-164', category: 'deep', topic: 'dep.hardest-secret-to-keep', family: 'trust', format: 'choice', shuffle: true,
    question: 'What would be hardest for me to keep quiet about for a friend?',
    options: ['A surprise party', 'Good news they have told only me', 'A piece of gossip about someone we both know', 'Something that is clearly weighing on them'],
  }, // T
  // ---- regrets (2) ----
  {
    id: 'dep-165', category: 'deep', topic: 'dep.closed-door', family: 'regrets', format: 'choice', shuffle: true,
    question: 'Which closed door would I most like to reopen?',
    options: ['A hobby I gave up', 'A place I used to live', 'A plan I dropped', 'A conversation I left unfinished'],
  }, // V
  {
    id: 'dep-166', category: 'deep', topic: 'dep.unasked-second-chance', family: 'regrets', format: 'choice', shuffle: true,
    question: 'Who would I give a second chance to, without being asked?',
    options: ['A friend who drifted away', 'Someone who misjudged me', 'Someone who hurt me and has since changed', 'Myself, for something I did years ago'],
  }, // V
  // ---- priorities (2) ----
  {
    id: 'dep-167', category: 'deep', topic: 'dep.give-up-for-a-year', family: 'priorities', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'Which would I give up for a whole year without too much trouble?',
    options: ['Social media', 'Eating out', 'Holidays', 'Buying new clothes'],
  }, // T
  {
    id: 'dep-168', category: 'deep', topic: 'dep.walking-distance', family: 'priorities', format: 'choice', shuffle: true,
    question: 'If I could live within walking distance of only one thing, what would it be?',
    options: ['The sea or a river', 'A big, beautiful park', 'My closest friends', 'A busy high street full of food and shops', 'My work'],
  }, // T
  // ---- independence (2) ----
  {
    id: 'dep-169', category: 'deep', topic: 'dep.my-own-call', family: 'independence', format: 'choice', shuffle: true,
    question: 'Which decision do I always want to make myself, however good the advice?',
    options: ['How I spend my money', 'Where I live', 'Who I spend my time with', 'What work I do'],
  }, // T
  {
    id: 'dep-170', category: 'deep', topic: 'dep.day-alone-in-a-city', family: 'independence', format: 'choice', shuffle: true,
    question: 'On a day alone in a city I have never visited, what would I do first?',
    options: ['Find the best breakfast I can', 'Walk until I am happily lost', 'Head for a market or a museum', 'Look for the highest view'],
    starter: 'Where would you go first?',
  }, // S
  // ---- expectations (3) ----
  {
    id: 'dep-171', category: 'deep', topic: 'dep.out-of-touch', family: 'expectations', format: 'choice', shuffle: true,
    question: 'If I have been out of touch for a few days, what do I hope someone close will do?',
    options: ['Leave me be until I come back', 'Send a short message that needs no answer', 'Turn up with something to eat', 'Ask me outright if I am alright'],
  }, // V
  {
    id: 'dep-172', category: 'deep', topic: 'dep.how-late-is-late', family: 'expectations', format: 'choice', shuffle: true,
    question: 'How late does a friend have to be before I call it late?',
    options: ['Anything after the agreed time', 'More than ten minutes', 'More than half an hour', 'Only if they did not let me know'],
  }, // T
  {
    id: 'dep-173', category: 'deep', topic: 'dep.friend-who-disagrees', family: 'expectations', format: 'choice', shuffle: true,
    question: 'What would I want from a friend who disagrees with me about something I care about?',
    options: ['To say so openly and kindly', 'To ask me why I think it', 'To let it pass and talk about something else', 'To tell me once, then drop it'],
  }, // T
  // ---- growth (2) ----
  {
    id: 'dep-174', category: 'deep', topic: 'dep.feeling-slow', family: 'growth', format: 'choice', shuffle: true,
    question: 'When I am learning something and feel hopelessly slow, what do I do?',
    options: ['Keep going until the speed comes', 'Take a break and come back fresh', 'Ask someone to show me', 'Switch to something I am already good at for a while'],
  }, // S
  {
    id: 'dep-175', category: 'deep', topic: 'dep.stopped-apologising', family: 'growth', format: 'choice', shuffle: true,
    question: 'Which habit of mine have I stopped apologising for?',
    options: ['Staying up late for the quiet', 'Needing long stretches on my own', 'Replying to messages days later', 'Rereading the same favourite book'],
    starter: 'Who noticed first?',
  }, // S
  // ---- decisions (3) ----
  {
    id: 'dep-176', category: 'deep', topic: 'dep.hand-over-a-decision', family: 'decisions', format: 'choice', shuffle: true,
    question: 'If I could hand one kind of decision to someone I trust, which would it be?',
    options: ['What to have for dinner', 'What present to buy', 'Where to go next', 'Whether to say yes to an invitation'],
  }, // T
  {
    id: 'dep-177', category: 'deep', topic: 'dep.knowing-it-was-right', family: 'decisions', format: 'choice', shuffle: true,
    question: 'How soon do I usually know I have made the right call?',
    options: ['Straight away, with a rush of relief', 'After a few months of living with it', 'Only years later, looking back', 'Never for certain, and I am fine with that'],
  }, // T
  {
    id: 'dep-178', category: 'deep', topic: 'dep.turn-down-dream-chance', family: 'decisions', format: 'choice', shuffle: true,
    question: 'Which of these would make me turn down a dream opportunity?',
    options: ['Moving away from everyone I know', 'Working with someone I did not trust', 'Losing nearly all my spare time', 'Starting again at the bottom'],
  }, // T
  // ---- success (3) ----
  {
    id: 'dep-179', category: 'deep', topic: 'dep.making-it', family: 'success', format: 'choice', shuffle: true,
    question: 'What would "making it" look like for me?',
    options: ['Never worrying about everyday costs', 'Having my work seen by strangers', 'Being able to help the people around me', 'Being free to say no'],
  }, // T
  {
    id: 'dep-180', category: 'deep', topic: 'dep.admired-older-lives', family: 'success', format: 'choice', shuffle: true,
    question: 'When I look at older people whose lives I admire, what stands out?',
    options: ['How unhurried their days are', 'How many people drop in', 'How much they still learn', 'How easily they laugh at themselves'],
  }, // T
  {
    id: 'dep-181', category: 'deep', topic: 'dep.after-a-big-goal', family: 'success', format: 'choice', shuffle: true,
    question: 'After I reach a big goal, how soon do I want the next one?',
    options: ['Straight away, I am already planning it', 'After a proper rest first', 'Only when something truly calls to me', 'Not for ages, I would sit on the hilltop a while'],
  }, // T
  // ---- keepsakes (2) ----
  {
    id: 'dep-182', category: 'deep', topic: 'dep.getting-rid-of-things', family: 'keepsakes', format: 'choice', shuffle: true,
    question: 'How do I feel about getting rid of things?',
    options: ['Relieved, I love a clear space', 'Reluctant, in case I need it one day', 'Sentimental, because everything has a story', 'Ruthless, then I miss one thing for years'],
  }, // T
  {
    id: 'dep-183', category: 'deep', topic: 'dep.flea-market-find', family: 'keepsakes', format: 'choice', shuffle: true,
    question: 'At a flea market, which find would I buy just for its story?',
    options: ['A stack of old postcards', 'A battered suitcase', 'A camera that might still work', 'A music box with a tune I do not know'],
    starter: 'What story would you invent for it?',
  }, // S
  // ---- future (2) ----
  {
    id: 'dep-184', category: 'deep', topic: 'dep.hobby-at-eighty', family: 'future', format: 'choice', shuffle: true,
    question: 'At eighty, which hobby would I love to still be doing?',
    options: ['Tending a garden', 'Playing an instrument', 'Walking in the hills', 'Winning at cards against my friends'],
    starter: 'Do you already do any of it?',
  }, // S
  {
    id: 'dep-185', category: 'deep', topic: 'dep.design-a-town', family: 'future', format: 'choice', shuffle: true,
    question: 'If I could design a town just for me, what would sit in the middle?',
    options: ['A market square that is busy every morning', 'A library with deep armchairs', 'A river path that goes on for miles', 'A cinema that only shows old films'],
    starter: 'What would the town be called?',
  }, // S
  // ---- public-private (2) ----
  {
    id: 'dep-186', category: 'deep', topic: 'dep.first-day-version', family: 'public-private', format: 'choice', shuffle: true,
    question: 'On the first day somewhere new, which version of me turns up?',
    options: ['The polite, careful one', 'The funny one', 'The quiet watcher', 'The overprepared one'],
  }, // S
  {
    id: 'dep-187', category: 'deep', topic: 'dep.how-are-you', family: 'public-private', format: 'choice', shuffle: true,
    question: 'When a colleague asks how I am, what do I actually say?',
    options: ['"Fine, thanks"', '"Busy, as ever"', '"Not bad, getting there"', '"Honestly, a bit tired"'],
  }, // V
  // ---- opinions (3) ----
  {
    id: 'dep-188', category: 'deep', topic: 'dep.popular-myth', family: 'opinions', format: 'choice', shuffle: true,
    question: 'Which popular belief do I think is mostly a myth?',
    options: ['That busy people are the successful ones', 'That you are meant to love your job', 'That the customer is always right', 'That everyone needs a five-year plan'],
  }, // T
  {
    id: 'dep-189', category: 'deep', topic: 'dep.should-be-free', family: 'opinions', format: 'choice', shuffle: true,
    question: 'In my ideal world, which everyday thing would be free for everybody?',
    options: ['A glass of tap water in any café', 'Public toilets', 'Local bus travel', 'Entry to museums and galleries'],
  }, // T
  {
    id: 'dep-190', category: 'deep', topic: 'dep.unpopular-view-on-living', family: 'opinions', format: 'choice', shuffle: true,
    question: 'Which unpopular view about how to live would I defend to the end?',
    options: ['Boredom is good for people', 'Being early is a form of respect', 'Small talk is a real skill', 'Staying in one place is underrated'],
    starter: 'What made you hold that view?',
  }, // T
  // ---- changed-mind (3) ----
  {
    id: 'dep-191', category: 'deep', topic: 'dep.ignored-then-took-advice', family: 'changed-mind', format: 'choice', shuffle: true,
    question: 'What advice did I once ignore and later follow?',
    options: ['Go to bed earlier', 'Ring people before it gets awkward', 'Write things down', 'Ask for help sooner'],
    starter: 'Who gave it to you?',
  }, // T
  {
    id: 'dep-192', category: 'deep', topic: 'dep.once-certain-never', family: 'changed-mind', format: 'choice', shuffle: true,
    question: 'What was I once completely certain I would never do?',
    options: ['Live in a big city', 'Get up early on purpose', 'Sing in front of other people', 'Wear something bold'],
    starter: 'What made you do it anyway?',
  }, // S
  {
    id: 'dep-193', category: 'deep', topic: 'dep.opinion-held-lightly', family: 'changed-mind', format: 'choice', shuffle: true,
    question: 'Which opinion did I once defend hard and now hold lightly?',
    options: ['What counts as a proper meal', 'Whether it is rude to leave a party early', 'What a good holiday involves', 'How tidy a home should be'],
    starter: 'What loosened your grip?',
  }, // T
  // ---- meaning (2) ----
  {
    id: 'dep-194', category: 'deep', topic: 'dep.part-of-something-bigger', family: 'meaning', format: 'choice', shuffle: true,
    question: 'What makes me feel part of something bigger than myself?',
    options: ['Singing along in a crowd', 'Looking up at a clear night sky', 'Standing somewhere very old', 'Watching strangers pull together'],
    starter: 'When did you last feel it?',
  }, // S
  {
    id: 'dep-195', category: 'deep', topic: 'dep.question-people-should-ask', family: 'meaning', format: 'choice', shuffle: true,
    question: 'Which question do I wish people asked each other more often?',
    options: ['What are you looking forward to?', 'What is the best thing that happened this week?', 'What do you wish you had more time for?', 'What are you proud of that nobody knows about?'],
  }, // T
];
