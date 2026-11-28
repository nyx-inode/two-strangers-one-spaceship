// DEEP bank, batch 4 (ids 196-250). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md; counts reach the plan totals (see the batch 4 entry in docs/PROJECT_RECORD.md).
// The pilot (dep-001..030) and batches 1-3 (dep-031..195) are frozen apart from the audit fixes recorded there.
// The trailing comment on each card is its mode (T thinks, S story or light, V vulnerable); it is a dev-only tag, not a field.
export const DEEP_B04 = [
  // ---- values (2) ----
  {
    id: 'dep-196', category: 'deep', topic: 'dep.over-talent', family: 'values', format: 'choice', shuffle: true,
    question: 'What quality do I value above raw talent?',
    options: ['Turning up every day', 'Being easy to be around', 'Wanting to keep learning', 'Owning a mistake quickly'],
  }, // T
  {
    id: 'dep-197', category: 'deep', topic: 'dep.keeping-my-word', family: 'values', format: 'choice', shuffle: true,
    question: 'What does keeping my word look like to me?',
    options: ['Doing it even when it costs me', 'Saying no early so I never break it', 'Telling people the moment I cannot', 'Only promising what I am certain of'],
  }, // T
  // ---- memories (1) ----
  {
    id: 'dep-198', category: 'deep', topic: 'dep.music-stopped-me', family: 'memories', format: 'choice', shuffle: true,
    question: 'Where was I when a piece of music first stopped me in my tracks?',
    options: ['In the back of a car on a long drive', 'At a friend\'s place with the volume up', 'In a shop or café, by surprise', 'In a hall or tent, live', 'Alone, through headphones'],
    starter: 'What was playing?',
  }, // S
  // ---- dilemmas (4) ----
  {
    id: 'dep-199', category: 'deep', topic: 'dep.friend-treated-someone-unfairly', family: 'dilemmas', format: 'choice', shuffle: true,
    question: 'If a close friend treated someone else unfairly, what would I do?',
    options: ['Tell my friend plainly that I think they were wrong', 'Quietly put it right with the other person', 'Stay out of it, because it is not my business', 'Stand by my friend and say nothing'],
    starter: 'Has something like that ever happened to you?',
  }, // T
  {
    id: 'dep-200', category: 'deep', topic: 'dep.secret-wrong-to-keep', family: 'dilemmas', format: 'choice', shuffle: true,
    question: 'If someone trusted me with a secret I thought was wrong to keep, what would I do?',
    options: ['Keep it and tell them what I think', 'Tell them I cannot carry it', 'Tell someone who could put it right', 'Keep it, because I promised'],
  }, // T
  {
    id: 'dep-201', category: 'deep', topic: 'dep.credit-for-my-work', family: 'dilemmas', format: 'choice', shuffle: true,
    question: 'If a teammate got the praise for work I mostly did, what would I do?',
    options: ['Let it go, because the result is what matters', 'Mention my part lightly to whoever was praising', 'Raise it with my teammate in private', 'Make the credit clear next time'],
  }, // T
  {
    id: 'dep-202', category: 'deep', topic: 'dep.unfair-rule', family: 'dilemmas', format: 'choice', shuffle: true,
    question: 'If everyone follows a rule that is clearly unfair, what would I do?',
    options: ['Follow it and push for change', 'Break it quietly where it harms nobody', 'Refuse openly and accept the consequences', 'Follow it, because rules hold things together'],
    starter: 'Which rule came to mind?',
  }, // T
  // ---- ambition (2) ----
  {
    id: 'dep-203', category: 'deep', topic: 'dep.in-charge-of', family: 'ambition', format: 'choice', shuffle: true,
    question: 'What would I most want to be in charge of?',
    options: ['A small, close team', 'A big organisation with a clear mission', 'A project I started from nothing', 'Nothing, I would rather be the expert'],
  }, // T
  {
    id: 'dep-204', category: 'deep', topic: 'dep.bigger-win', family: 'ambition', format: 'choice', shuffle: true,
    question: 'What would feel like the bigger win?',
    options: ['A prize with my name on it', 'A message from a stranger saying my work helped', 'A promotion everyone saw coming', 'A finished project I once thought was beyond me'],
    starter: 'Which one would you tell people about first?',
  }, // T
  // ---- career (3) ----
  {
    id: 'dep-205', category: 'deep', topic: 'dep.keep-part-of-work', family: 'career', format: 'choice', shuffle: true,
    question: 'If everything else about my work changed, which part would I keep?',
    options: ['The people I work with', 'The problems I get to solve', 'The rhythm of the week', 'The feeling of being useful'],
  }, // S
  {
    id: 'dep-206', category: 'deep', topic: 'dep.choose-manager', family: 'career', format: 'choice', shuffle: true,
    question: 'If I could choose my manager, what kind would I pick?',
    options: ['One who gives me a goal and leaves me to it', 'One who checks in often and asks how I am', 'One who teaches me everything they know', 'One who is honest even when it is hard to hear'],
  }, // T
  {
    id: 'dep-207', category: 'deep', topic: 'dep.new-line-at-fifty', family: 'career', format: 'choice', shuffle: true,
    question: 'If I started again in a completely new line of work at fifty, what would pull me towards it?',
    options: ['Something I have always been curious about', 'Something with less pressure', 'Something more useful to other people', 'Something I can do with my hands'],
    starter: 'What would your first week look like?',
  }, // S
  // ---- money (3) ----
  {
    id: 'dep-208', category: 'deep', topic: 'dep.pay-for-time', family: 'money', format: 'choice', shuffle: true,
    question: 'If I could pay someone to take over one chore for good, which would I hand over?',
    options: ['Cleaning the house', 'Cooking every dinner', 'Sorting my paperwork', 'Driving me about', 'Doing the washing and ironing'],
    starter: 'What would you do with the time?',
  }, // S
  {
    id: 'dep-209', category: 'deep', topic: 'dep.pay-openness', family: 'money', format: 'choice', shuffle: true,
    question: 'How would I want pay handled in a workplace?',
    options: ['Everyone\'s salary visible to everyone', 'A published range for every role', 'Private between each person and the company', 'The same pay for everyone'],
  }, // T
  {
    id: 'dep-210', category: 'deep', topic: 'dep.big-purchase-time', family: 'money', format: 'choice', shuffle: true,
    question: 'How long do I take over a big purchase?',
    options: ['Minutes, because I know what I want', 'Days of comparing every option', 'Weeks of letting it sit', 'Months, until I am certain'],
  }, // S
  // ---- friendship (2) ----
  {
    id: 'dep-211', category: 'deep', topic: 'dep.celebration-job', family: 'friendship', format: 'choice', shuffle: true,
    question: 'At a friend\'s big celebration, what job would I take on?',
    options: ['Making the playlist', 'Cooking for everyone', 'Making sure nobody is left on their own', 'Giving the speech', 'Clearing up at the end'],
    starter: 'Which of those would you hand straight to someone else?',
  }, // S
  {
    id: 'dep-212', category: 'deep', topic: 'dep.friendship-test', family: 'friendship', format: 'choice', shuffle: true,
    question: 'What is the toughest test of a friendship?',
    options: ['A long gap with no contact', 'A serious disagreement', 'One of us moving far away', 'One of us having great success'],
  }, // T
  // ---- traditions (1) ----
  {
    id: 'dep-213', category: 'deep', topic: 'dep.annual-gathering', family: 'traditions', format: 'choice', shuffle: true,
    question: 'If I hosted one gathering every year, what would it be?',
    options: ['A big summer garden party', 'A cosy winter supper', 'A film marathon', 'A potluck where everyone brings a dish'],
    starter: 'Who would you invite first?',
  }, // S
  // ---- identity (1) ----
  {
    id: 'dep-214', category: 'deep', topic: 'dep.carried-from-where-i-grew-up', family: 'identity', format: 'choice', shuffle: true,
    question: 'Which thing from where I grew up have I kept wherever I live?',
    options: ['The way I speak', 'A dish I make without a recipe', 'A habit I picked up without noticing', 'A way of looking at things'],
    starter: 'Does anyone else notice it?',
  }, // T
  // ---- trust (2) ----
  {
    id: 'dep-215', category: 'deep', topic: 'dep.benefit-of-doubt', family: 'trust', format: 'choice', shuffle: true,
    question: 'When do I give someone the benefit of the doubt?',
    options: ['When they have never let me down before', 'When the mistake costs me very little', 'When they tell me about it straight away', 'When someone I trust speaks for them'],
  }, // T
  {
    id: 'dep-216', category: 'deep', topic: 'dep.whose-recommendation', family: 'trust', format: 'choice', shuffle: true,
    question: 'Whose recommendation do I trust most?',
    options: ['A friend who knows my taste', 'A stranger with a hundred detailed reviews', 'An expert in the field', 'Someone who has nothing to gain'],
  }, // T
  // ---- regrets (1) ----
  {
    id: 'dep-217', category: 'deep', topic: 'dep.glad-i-didnt', family: 'regrets', format: 'choice', shuffle: true,
    question: 'Which risk am I glad I never took?',
    options: ['Quitting in a temper', 'Moving for the wrong reason', 'Spending money I did not have', 'Saying what I thought in the heat of the moment'],
    starter: 'What stopped you?',
  }, // T
  // ---- priorities (4) ----
  {
    id: 'dep-218', category: 'deep', topic: 'dep.kind-of-tired', family: 'priorities', format: 'choice', shuffle: true,
    question: 'Given the choice, what kind of tired would I pick?',
    options: ['After a day of physical work', 'After a day of talking to people', 'After a day of thinking hard', 'After a long day of travel'],
  }, // S
  {
    id: 'dep-219', category: 'deep', topic: 'dep.set-up-for-the-week', family: 'priorities', format: 'choice', shuffle: true,
    question: 'What kind of weekend sets me up best for the week ahead?',
    options: ['A full one, with plenty of people', 'A slow one at home', 'A weekend away somewhere new', 'One where I finally got things done'],
  }, // S
  {
    id: 'dep-220', category: 'deep', topic: 'dep.keep-one-pastime', family: 'priorities', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'If I could keep only one pastime for a year, which would it be?',
    options: ['Music', 'Books', 'Films and series', 'Games'],
    starter: 'What would you miss least?',
  }, // S
  {
    id: 'dep-221', category: 'deep', topic: 'dep.change-how-i-spend-days', family: 'priorities', format: 'choice', shuffle: true,
    question: 'What is the one thing I would change about how I spend my days?',
    options: ['Less time on my phone', 'More time outdoors', 'More time with people', 'More time making things'],
  }, // T
  // ---- independence (4) ----
  {
    id: 'dep-222', category: 'deep', topic: 'dep.hardest-running-home-alone', family: 'independence', format: 'choice', shuffle: true,
    question: 'If I ran a home entirely on my own for a month, which part would be hardest?',
    options: ['Cooking every meal', 'Keeping on top of the chores', 'Fixing a leak or a dead bulb', 'Being the only one around in the evenings', 'Handling the money and paperwork'],
  }, // T
  {
    id: 'dep-223', category: 'deep', topic: 'dep.travel-style', family: 'independence', format: 'choice', shuffle: true,
    question: 'How do I like to travel?',
    options: ['On my own, at my own pace', 'With one person I know well', 'With a small group who split the jobs', 'On a tour where everything is arranged'],
  }, // T
  {
    id: 'dep-224', category: 'deep', topic: 'dep.work-it-out-myself', family: 'independence', format: 'choice', shuffle: true,
    question: 'What would I rather work out for myself than be shown?',
    options: ['The way around a new city', 'How a gadget works', 'What I want to do next', 'How to cook something new'],
  }, // T
  {
    id: 'dep-225', category: 'deep', topic: 'dep.days-without-people', family: 'independence', format: 'choice', shuffle: true,
    question: 'How long could I happily go without seeing anyone?',
    options: ['A weekend', 'A week', 'A month', 'As long as I had things to do'],
  }, // S
  // ---- expectations (1) ----
  {
    id: 'dep-226', category: 'deep', topic: 'dep.good-house-guest', family: 'expectations', format: 'choice', shuffle: true,
    question: 'What matters most in a good house guest?',
    options: ['Washing up without being asked', 'Bringing something to share', 'Saying clearly when they plan to leave', 'Being good company in the evening'],
  }, // T
  // ---- growth (2) ----
  {
    id: 'dep-227', category: 'deep', topic: 'dep.take-feedback', family: 'growth', format: 'choice', shuffle: true,
    question: 'When someone gives me feedback, how do I take it best?',
    options: ['In writing, so I can think it over', 'Straight away, face to face', 'Alongside something that went well', 'From someone who has done the job themselves'],
  }, // T
  {
    id: 'dep-228', category: 'deep', topic: 'dep.know-i-improved', family: 'growth', format: 'choice', shuffle: true,
    question: 'How do I know I have got better at something?',
    options: ['It feels dull instead of scary', 'Someone asks me for advice', 'I spot mistakes other people miss', 'I finish in half the time'],
  }, // T
  // ---- decisions (3) ----
  {
    id: 'dep-229', category: 'deep', topic: 'dep.tie-breaker', family: 'decisions', format: 'choice', shuffle: true,
    question: 'When two choices look equally good, what breaks the tie?',
    options: ['Whichever scares me a little more', 'Whichever is easier to undo', 'Whichever has the better people in it', 'Whichever I would regret not trying'],
    starter: 'When did you last use that rule?',
  }, // T
  {
    id: 'dep-230', category: 'deep', topic: 'dep.advice-person', family: 'decisions', format: 'choice', shuffle: true,
    question: 'Who would I most want advice from before a big decision?',
    options: ['Someone ten years further down the road', 'Someone who knows me well', 'An expert who has never met me', 'Someone who disagrees with me'],
  }, // T
  {
    id: 'dep-231', category: 'deep', topic: 'dep.hardest-kind-of-decision', family: 'decisions', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'Which kind of decision do I find hardest?',
    options: ['Spending money', 'Choosing between two good things', 'Ending something', 'Starting something'],
  }, // T
  // ---- success (3) ----
  {
    id: 'dep-232', category: 'deep', topic: 'dep.quiet-success', family: 'success', format: 'choice', shuffle: true,
    question: 'What would I count as a quiet success?',
    options: ['A street where everyone looks out for each other', 'A garden that fed the neighbours', 'Someone I taught going further than I did', 'A habit that lasted a whole decade'],
  }, // T
  {
    id: 'dep-233', category: 'deep', topic: 'dep.success-got-wrong', family: 'success', format: 'choice', shuffle: true,
    question: 'What do people get wrong about success?',
    options: ['That it has to be visible', 'That it arrives in one big moment', 'That it looks the same for everyone', 'That it ends with a feeling of having arrived'],
  }, // T
  {
    id: 'dep-234', category: 'deep', topic: 'dep.measure-of-a-year', family: 'success', format: 'choice', shuffle: true,
    question: 'If I had to judge how a year went by one thing, what would I use?',
    options: ['Who I spent time with', 'What I learned', 'What I finished', 'How rested I felt', 'Where I went'],
  }, // T
  // ---- keepsakes (2) ----
  {
    id: 'dep-235', category: 'deep', topic: 'dep.souvenir', family: 'keepsakes', format: 'choice', shuffle: true,
    question: 'What do I bring back from a trip?',
    options: ['A magnet or a postcard', 'Something to eat or drink from there', 'A shell or stone I picked up', 'Photos only', 'Nothing, the memory is enough'],
    starter: 'What is the best thing you ever brought back?',
  }, // S
  {
    id: 'dep-236', category: 'deep', topic: 'dep.best-story-object', family: 'keepsakes', format: 'choice', shuffle: true,
    question: 'Which object in my home has the best story behind it?',
    options: ['Something I was given', 'Something I found', 'Something I made', 'Something I bought on a trip'],
    starter: 'What is the story?',
  }, // S
  // ---- future (4) ----
  {
    id: 'dep-237', category: 'deep', topic: 'dep.future-ordinary', family: 'future', format: 'choice', shuffle: true,
    question: 'What do I hope will feel ordinary in ten years that feels like a luxury now?',
    options: ['A long lunch with no phone in sight', 'An empty diary on a Saturday', 'Friends living close by', 'A home that suits me'],
  }, // T
  {
    id: 'dep-238', category: 'deep', topic: 'dep.stage-looking-forward', family: 'future', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'Which stage of life am I most looking forward to?',
    options: ['Finding my feet in a new line of work', 'Settling somewhere for good', 'Slowing down with time to spare', 'Being the experienced one who passes things on'],
  }, // S
  {
    id: 'dep-239', category: 'deep', topic: 'dep.study-for-a-year', family: 'future', format: 'choice', shuffle: true,
    question: 'If I could study anything for a year with no exams, what would I choose?',
    options: ['History', 'Art or design', 'A science I never got to', 'Philosophy', 'A craft like carpentry or pottery'],
    starter: 'What made you pick that?',
  }, // S
  {
    id: 'dep-240', category: 'deep', topic: 'dep.curious-about-future', family: 'future', format: 'choice', shuffle: true,
    question: 'What part of the future am I most curious about?',
    options: ['How people will live', 'Where I will end up', 'Who I will meet', 'What I will have made'],
  }, // T
  // ---- public-private (1) ----
  {
    id: 'dep-241', category: 'deep', topic: 'dep.most-on-show', family: 'public-private', format: 'choice', shuffle: true,
    question: 'At what kind of event do I feel most on show?',
    options: ['A work meeting', 'A party full of strangers', 'A wedding or other big gathering', 'A video call with cameras on'],
  }, // S
  // ---- opinions (3) ----
  {
    id: 'dep-242', category: 'deep', topic: 'dep.undervalued-job', family: 'opinions', format: 'choice', shuffle: true,
    question: 'What job do I think is most undervalued?',
    options: ['Teaching', 'Caring for people who are ill or old', 'Cleaning and maintenance', 'Farming'],
  }, // T
  {
    id: 'dep-243', category: 'deep', topic: 'dep.strange-in-fifty-years', family: 'opinions', format: 'choice', shuffle: true,
    question: 'In fifty years, which everyday habit will people find strange?',
    options: ['Carrying a phone everywhere', 'Sitting at a desk all day', 'Buying things to throw away within a year', 'Commuting long distances to an office'],
  }, // T
  {
    id: 'dep-244', category: 'deep', topic: 'dep.city-rule', family: 'opinions', format: 'choice', shuffle: true,
    question: 'If I could pass one rule for every city, what would it be?',
    options: ['No cars in the centre', 'A tree on every street', 'A bench every few hundred metres', 'Shops open late every night'],
  }, // T
  // ---- changed-mind (3) ----
  {
    id: 'dep-245', category: 'deep', topic: 'dep.changed-about-people', family: 'changed-mind', format: 'choice', shuffle: true,
    question: 'What did I once believe about people that I no longer do?',
    options: ['That first impressions tell you everything', 'That being liked is what matters most', 'That everyone is watching what I do', 'That strong people never need help'],
  }, // T
  {
    id: 'dep-246', category: 'deep', topic: 'dep.dropped-personal-rule', family: 'changed-mind', format: 'choice', shuffle: true,
    question: 'Which rule I set for myself have I happily dropped?',
    options: ['Finishing every book I start', 'Replying to everything the same day', 'Never lending anything out', 'Always saying yes to invitations'],
    starter: 'What made you drop it?',
  }, // S
  {
    id: 'dep-247', category: 'deep', topic: 'dep.more-patient', family: 'changed-mind', format: 'choice', shuffle: true,
    question: 'What has made me more patient with other people\'s opinions?',
    options: ['Having been wrong about something big', 'Spending time somewhere very different', 'Having a friend who sees things differently', 'Getting older and slower'],
  }, // T
  // ---- meaning (3) ----
  {
    id: 'dep-248', category: 'deep', topic: 'dep.comforting-sound', family: 'meaning', format: 'choice', shuffle: true,
    question: 'Which everyday sound do I find the most comforting?',
    options: ['Rain on the window', 'A kettle coming to the boil', 'Laughter in the next room', 'Pages turning'],
    starter: 'Which one takes you back?',
  }, // S
  {
    id: 'dep-249', category: 'deep', topic: 'dep.hard-to-explain-love', family: 'meaning', format: 'choice', shuffle: true,
    question: 'What do I love that is hard to explain to anyone else?',
    options: ['A certain kind of weather', 'A hobby most people find dull', 'A place others would drive straight past', 'A song or book that means nothing to anyone else'],
    starter: 'Try explaining it to me.',
  }, // S
  {
    id: 'dep-250', category: 'deep', topic: 'dep.peaks-or-plateaus', family: 'meaning', format: 'choice', shuffle: true,
    question: 'If I could choose how my life felt overall, which would I pick?',
    options: ['A few unforgettable peaks', 'A long run of good ordinary days', 'Plenty of variety, with highs and lows', 'A steady build towards one big thing'],
  }, // T
];
