// FUNNY bank, batch 1 (ids 031-084). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md (Funny section). The pilot (fun-001..030) is frozen.
// 19 Never Have I Ever, 32 choice, 1 black box, 2 hold breath.
export const FUNNY_B01 = [
  // ---- disasters (3) ----
  {
    id: 'fun-031', category: 'funny', topic: 'fun.glasses-on-head', family: 'disasters', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: searched the whole flat for my glasses while they were on my head.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-032', category: 'funny', topic: 'fun.top-inside-out', family: 'disasters', format: 'choice', shuffle: true,
    question: 'Once I realise my top has been inside out all day, what do I do?',
    options: ['Fix it in a toilet cubicle and emerge as a new person', 'Count back through everyone I spoke to and rate their honesty', 'Leave it and let anyone who noticed live with the guilt', "Tell the first person who mentions it that it's deliberate"],
  },
  {
    id: 'fun-033', category: 'funny', topic: 'fun.missed-bus', family: 'disasters', format: 'choice', shuffle: true,
    question: 'How do I react when the bus pulls away just as I reach the stop?',
    options: ['Keep jogging for a few steps so it looks like exercise', 'Check the timetable as if it might apologise', 'Wave at the bus like we parted on good terms', 'Sit down and take it personally'],
  },
  // ---- tech (2) ----
  {
    id: 'fun-034', category: 'funny', topic: 'fun.muted-contribution', family: 'tech', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: delivered a heartfelt contribution to a video call while still on mute.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-035', category: 'funny', topic: 'fun.frozen-video-call', family: 'tech', format: 'choice', shuffle: true,
    question: 'If my video call freezes on a terrible angle of my face, what do I do?',
    options: ['Hold perfectly still and hope it looks intentional', 'Leave and rejoin as someone who has never frozen', "Type 'it's my wifi' to people who can plainly see that", 'Take a bite of something while nobody can tell'],
  },
  // ---- internet (2) ----
  {
    id: 'fun-036', category: 'funny', topic: 'fun.one-thing-research-hole', family: 'internet', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: opened a browser to look up one thing and closed it an hour later having read about something else entirely.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-037', category: 'funny', topic: 'fun.mild-ache-search', family: 'internet', format: 'choice', shuffle: true,
    question: 'What happens when I search online for a mild ache?',
    options: ['I end up with a diagnosis that has a Latin name', 'I read one forum, ignore everything sensible and decide I am fine', 'I close the page, then reopen it forty seconds later', "I start telling people I have not been feeling myself all week"],
    starter: 'What is the most dramatic thing you have ever been sure you had?',
  },
  // ---- food (3) ----
  {
    id: 'fun-038', category: 'funny', topic: 'fun.trimming-the-cake', family: 'food', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: tried to even up a cake by trimming it and ended up eating most of it.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-039', category: 'funny', topic: 'fun.last-chip', family: 'food', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'What do I say when someone offers me the last chip?',
    options: ["'No, go on,' and then watch it like a hawk", "'Honestly, I'm full,' while already reaching", "'Are you sure?' and take it before they answer", "'Let's split it,' with a plan to take the bigger half"],
  },
  {
    id: 'fun-040', category: 'funny', topic: 'fun.shared-crisps', family: 'food', format: 'choice', shuffle: true,
    question: 'What happens to a shared bag of crisps in my hands?',
    options: ['I take the biggest ones and call it quality control', 'I pass it round, then hover asking if anyone has finished', 'I keep the crumbs at the bottom as an unofficial fee', 'I eat steadily and act surprised when it is empty'],
    starter: 'Who in your life is the crisp thief?',
  },
  // ---- shopping (2) ----
  {
    id: 'fun-041', category: 'funny', topic: 'fun.unexpected-item-bagging', family: 'shopping', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: been told there is an unexpected item in the bagging area and felt personally accused.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-042', category: 'funny', topic: 'fun.just-milk', family: 'shopping', format: 'choice', shuffle: true,
    question: 'What do I leave the supermarket with when I only went in for milk?',
    options: ['A meal deal I never planned on, plus the milk', 'Everything except the milk', 'Enough snacks to feel judged at the till', 'Only the milk, and a smugness that lasts until the next shop'],
  },
  // ---- travel (2) ----
  {
    id: 'fun-043', category: 'funny', topic: 'fun.wrong-train-extra-stop', family: 'travel', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: realised I was on the wrong train and stayed on for another stop in case I was mistaken.',
    options: ['I have.', "I haven't."],
    starter: 'What is the longest you have stayed on a wrong train?',
  },
  {
    id: 'fun-044', category: 'funny', topic: 'fun.security-queue-manner', family: 'travel', format: 'choice', shuffle: true,
    question: 'How do I behave in an airport security queue?',
    options: ['Take off everything possible in advance, like a keen volunteer', 'Feel quietly guilty of something I have not done', 'Copy the person in front of me, step by step', 'Check the same empty pocket four times'],
  },
  // ---- pets (2) ----
  {
    id: 'fun-045', category: 'funny', topic: 'fun.pet-voice', family: 'pets', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: given a pet a voice and kept the voice going for years.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-046', category: 'funny', topic: 'fun.pet-stares-at-dinner', family: 'pets', format: 'choice', shuffle: true,
    question: 'How do I handle a pet that stares at me while I eat?',
    options: ['Hold out for almost a full minute, then give in', 'Explain in a reasonable voice that it has already had dinner', 'Turn my chair away, then feel its stare on my back', 'Give it a tiny piece and call that the end of the matter'],
  },
  // ---- dating (3) ----
  {
    id: 'fun-047', category: 'funny', topic: 'fun.looked-them-up', family: 'dating', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: looked someone up before a first date and then had to act surprised by their job.',
    options: ['I have.', "I haven't."],
    starter: 'What would you find if you looked me up?',
  },
  {
    id: 'fun-048', category: 'funny', topic: 'fun.date-replay', family: 'dating', format: 'choice', shuffle: true,
    question: 'What would I replay in my head after a first date?',
    options: ['Laughing far louder than I had planned', 'Ordering food that needed a plan of attack', 'Asking a question they had answered ten minutes earlier', 'Starting a story I had no ending for'],
    starter: 'Tell me the one you still remember.',
  },
  {
    id: 'fun-049', category: 'funny', topic: 'fun.date-before-food', family: 'dating', format: 'choice', shuffle: true,
    question: 'What do I do on a date that is going badly when the food has not even arrived?',
    options: ['Take a sudden, deep interest in the bread', 'Ask huge questions to fill time, like where they see themselves in ten years', 'Watch the kitchen door for any sign of food', 'Go to the toilet and weigh up my options'],
  },
  // ---- household (2) ----
  {
    id: 'fun-050', category: 'funny', topic: 'fun.houseplant-confidence', family: 'household', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: bought a houseplant with total confidence and watched it give up within the month.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-051', category: 'funny', topic: 'fun.job-put-off', family: 'household', format: 'choice', shuffle: true,
    question: 'Which household job do I put off the longest?',
    options: ['Changing a bulb I have been living around for months', 'Sorting the drawer where everything unlabelled goes', 'Taking out recycling that has started to lean', "Untangling the box of cables that might be useful one day"],
  },
  // ---- work (2) ----
  {
    id: 'fun-052', category: 'funny', topic: 'fun.acronym-nodding', family: 'work', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: nodded through an entire meeting without understanding the acronym everyone kept using.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-053', category: 'funny', topic: 'fun.looking-engaged', family: 'work', format: 'choice', shuffle: true,
    question: 'How do I look engaged in a meeting I did not need to be in?',
    options: ['Nodding at regular intervals, like a dashboard toy', 'Writing something that looks like notes but is a shopping list', "Saying 'good point' every few minutes to nobody in particular", 'Taking sips of water at serious moments'],
  },
  // ---- arguments (2) ----
  {
    id: 'fun-054', category: 'funny', topic: 'fun.defending-wrong-answer', family: 'arguments', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: kept defending a wrong answer long after I knew it was wrong.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-055', category: 'funny', topic: 'fun.pointless-debate', family: 'arguments', format: 'choice', shuffle: true,
    question: 'Which pointless debate would keep me arguing for an hour?',
    options: ['Whether sandwiches taste better cut into triangles', 'Whether the milk goes in before or after the water', 'How to pronounce scone', 'What actually counts as a proper breakfast'],
  },
  // ---- childhood (2) ----
  {
    id: 'fun-056', category: 'funny', topic: 'fun.vegetable-smuggling', family: 'childhood', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: smuggled a vegetable off my plate to a dog, a pocket or a plant pot when I was little.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-057', category: 'funny', topic: 'fun.called-teacher-mum', family: 'childhood', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: called a teacher Mum in front of the whole class.',
    options: ['I have.', "I haven't."],
  },
  // ---- embarrassing (2) ----
  {
    id: 'fun-058', category: 'funny', topic: 'fun.enjoy-your-meal', family: 'embarrassing', format: 'nhie', shuffle: false,
    question: "Never Have I Ever: said 'you too' to a waiter who told me to enjoy my meal.",
    options: ['I have.', "I haven't."],
    starter: 'What is the worst thing you have said back to someone by reflex?',
  },
  {
    id: 'fun-059', category: 'funny', topic: 'fun.story-told-twice', family: 'embarrassing', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: told someone a long story and realised, halfway through, that I had already told them.',
    options: ['I have.', "I haven't."],
  },
  // ---- overconfidence (2) ----
  {
    id: 'fun-060', category: 'funny', topic: 'fun.how-hard-can-it-be', family: 'overconfidence', format: 'nhie', shuffle: false,
    question: "Never Have I Ever: said 'how hard can it be' and then spent a whole weekend finding out.",
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-061', category: 'funny', topic: 'fun.could-if-i-tried', family: 'overconfidence', format: 'choice', shuffle: true,
    question: 'Which of these do I quietly believe I could do if I put my mind to it?',
    options: ['Win a baking competition with no practice', 'Beat every contestant on a quiz show, from my sofa', 'Run a marathon next month, with no training and a good attitude', 'Land a plane after watching a short video'],
  },
  // ---- hypotheticals (2) ----
  {
    id: 'fun-062', category: 'funny', topic: 'fun.woke-up-pigeon', family: 'hypotheticals', format: 'choice', shuffle: true,
    question: 'If I woke up as a pigeon, what would I do first?',
    options: ['Follow a dropped sandwich with total devotion', 'Walk everywhere, even when I could fly, to make a point', 'Stand in the middle of the pavement and refuse to move for anyone', 'Sit on a statue and judge everyone who walks past'],
    starter: 'Which animal would you pick instead?',
  },
  {
    id: 'fun-063', category: 'funny', topic: 'fun.middle-ages', family: 'hypotheticals', format: 'choice', shuffle: true,
    question: 'If I time-travelled to the Middle Ages, what would be my first embarrassing failure?',
    options: ['Explaining how a toilet works, then being asked to build one', 'Announcing I am from the future and being asked to fix the roof', 'Failing to light a fire while a crowd of experts watches', 'Being given a nickname by lunchtime that never goes away'],
  },
  // ---- procrastination (2) ----
  {
    id: 'fun-064', category: 'funny', topic: 'fun.cleaning-instead-of-email', family: 'procrastination', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: cleaned the whole flat to avoid writing one email.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-065', category: 'funny', topic: 'fun.instead-of-starting', family: 'procrastination', format: 'choice', shuffle: true,
    question: 'What do I do instead of starting something I have been putting off?',
    options: ['Draw up a plan so detailed that it feels like the work', 'Research the best equipment for the job and buy it', 'Make a hot drink, then make a better one', 'Answer every message I have ever ignored'],
  },
  // ---- preferences (2) ----
  {
    id: 'fun-066', category: 'funny', topic: 'fun.pointless-rule', family: 'preferences', format: 'choice', shuffle: true,
    question: 'Which pointless rule would I follow without being able to explain it?',
    options: ['Pressing the lift button again after someone else already has', 'Setting the volume only to an even number', "Taking the same seat everywhere, including other people's homes", 'Putting my left shoe on first so the day goes well'],
    starter: 'Which one is the most you?',
  },
  {
    id: 'fun-067', category: 'funny', topic: 'fun.crooked-things', family: 'preferences', format: 'choice', shuffle: true,
    question: 'Which tiny irregularity would bother me all day?',
    options: ['A picture frame a few millimetres off, which I would straighten mid-conversation', 'A toothpaste tube squeezed from the middle, which I would quietly repair', 'A tea towel hung unevenly on the oven door, which I would fix on my way past', 'A row of books with one spine pushed in, like a small act of defiance'],
  },
  // ---- confessions (2) ----
  {
    id: 'fun-068', category: 'funny', topic: 'fun.five-minutes-away', family: 'confessions', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: told someone I was five minutes away while still looking for my shoes.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-069', category: 'funny', topic: 'fun.silent-behind-door', family: 'confessions', format: 'black_box', shuffle: false,
    question: 'Would you stay completely silent behind your own front door when an unexpected visitor knocks?',
    options: ['Yes', 'No'],
  },
  // ---- crew-incidents (5) ----
  {
    id: 'fun-070', category: 'funny', topic: 'fun.galley-complaint', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: "What would the ship's AI put first in a formal complaint about the galley?",
    options: ['A mug has drifted near the ceiling for nine days and is now considered a resident', 'Someone labelled their yoghurt with a warning I find legally concerning', 'The cleaning rota was last signed by a crew member who left in spring', 'Noodles were logged as communal and consumed as personal'],
    starter: 'Who in the crew would you put on the bad end of the rota?',
  },
  {
    id: 'fun-071', category: 'funny', topic: 'fun.night-watch-excuse', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'Which excuse would I use to get out of the night watch on the ship?',
    options: ['A claim that I am technically on duty already, in spirit', 'A swap that sounds generous and costs me nothing', 'An exhausted look so convincing that the rota gets rewritten', 'The suggestion that the AI would be better at it, then waiting for someone to object'],
  },
  {
    id: 'fun-072', category: 'funny', topic: 'fun.zero-gravity-log', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: "What would the ship's log say about my first day in zero gravity?",
    options: ['Tea attempted. Tea now on the ceiling', 'Sneezed. Relocated to the far side of the cabin', 'Attempted to look relaxed. Drifted slowly into a wall', 'Reached for a chair out of habit. Sat on nothing for several minutes'],
  },
  {
    id: 'fun-073', category: 'funny', topic: 'fun.cabin-mate-complaint', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'What would a crewmate formally complain about when sharing a cabin with me?',
    options: ['Giving detailed answers in my sleep to questions nobody asked', 'Conducting a conversation with the plant, in two voices', 'Eating crisps in the dark, audibly and with great commitment', 'Labelling every shelf, then ignoring my own labels'],
  },
  {
    id: 'fun-074', category: 'funny', topic: 'fun.control-panel-ban', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'Why would the crew eventually ban me from the control panel?',
    options: ['Pressing a button purely because it was shiny', 'Covering a warning light with a sticker so it would stop distracting me', "Pressing the one labelled 'do not press' for research", "Asking the AI to just see what happens to a main system"],
    starter: 'Which button would you press first?',
  },
  // ---- sleep (1) ----
  {
    id: 'fun-075', category: 'funny', topic: 'fun.four-am-idea', family: 'sleep', format: 'choice', shuffle: true,
    question: 'When I wake at four in the morning with a brilliant idea, what do I do?',
    options: ['Write it down in handwriting I will never be able to read', 'Trust that I will remember it, then do not', 'Message a friend who is asleep so someone else shares the burden', 'Say it out loud to the dark to see how it sounds'],
    starter: 'What was the last idea you wrote down and could not read?',
  },
  // ---- driving (1) ----
  {
    id: 'fun-076', category: 'funny', topic: 'fun.reverse-parking-audience', family: 'driving', format: 'choice', shuffle: true,
    question: 'Which move do I make when I have to reverse park with someone watching?',
    options: ['Drive past and find a spot further away with no audience', 'Pretend to take a phone call while I work out the angle', "Do a ten-point turn and mouth 'sorry' at the queue", 'Nail it, get out and act as though it was nothing'],
  },
  // ---- cooking (1) ----
  {
    id: 'fun-077', category: 'funny', topic: 'fun.rustic-burnt', family: 'cooking', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: served something burnt and described it as rustic.',
    options: ['I have.', "I haven't."],
  },
  // ---- gifts (1) ----
  {
    id: 'fun-078', category: 'funny', topic: 'fun.birthday-same-day', family: 'gifts', format: 'choice', shuffle: true,
    question: 'When I remember a birthday on the day itself, what do I do?',
    options: ['Write a message so long it counts as a gift', 'Grab the nearest thing at the till and call it a joke present', 'Say I am saving something much bigger for later', 'Order something online and describe it as already in the post'],
  },
  // ---- performing (1) ----
  {
    id: 'fun-079', category: 'funny', topic: 'fun.karaoke-list', family: 'performing', format: 'choice', shuffle: true,
    question: 'What happens to me at karaoke?',
    options: ['I choose a song I love and discover I only know the chorus', 'I refuse all night, then take the microphone off someone else', 'I volunteer for a duet so the blame is shared', 'I pick something with a high note I have never met'],
    starter: 'What is your go-to karaoke song, and how much of it do you actually know?',
  },
  // ---- gym (1) ----
  {
    id: 'fun-080', category: 'funny', topic: 'fun.gym-membership', family: 'gym', format: 'choice', shuffle: true,
    question: 'What is my relationship with my gym membership?',
    options: ['I pay it monthly like a donation to a good cause', 'I go enough in January to feel entitled to a rest until December', 'I know the way to the changing room and the café, nothing else', 'I know exactly how to cancel it and have never done it'],
    starter: 'When did you last go?',
  },
  // ---- weather (1) ----
  {
    id: 'fun-081', category: 'funny', topic: 'fun.pouring-no-umbrella', family: 'weather', format: 'choice', shuffle: true,
    question: 'Caught in a downpour without an umbrella, what do I do?',
    options: ['Run between shop doorways like I am being chased', 'Walk at a normal speed to show the rain it has not won', 'Stand under a tree as if the tree has a roof', 'Go into a shop and buy something to justify staying'],
    starter: 'What is the worst weather you have been caught in with the wrong shoes?',
  },
  // ---- queueing (1) ----
  {
    id: 'fun-082', category: 'funny', topic: 'fun.queue-jumper', family: 'queueing', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'What do I do when someone strolls to the front of a queue as though they work there?',
    options: ['Stare at the back of their head with great intensity', "Say 'excuse me' so quietly that only I can hear it", 'Describe what is happening, loudly, to the person beside me', 'Tut once, with feeling'],
  },
  // ---- mornings (1) ----
  {
    id: 'fun-083', category: 'funny', topic: 'fun.before-first-tea', family: 'mornings', format: 'choice', shuffle: true,
    question: 'Which mistake do I make before my first cup of tea?',
    options: ['Pouring in the water and forgetting the teabag', 'Walking into a door that has not moved in years', 'Putting the cereal back in the fridge', 'Leaving the house and returning twice for different things'],
  },
  // ---- misheard (1) ----
  {
    id: 'fun-084', category: 'funny', topic: 'fun.misheard-for-years', family: 'misheard', format: 'choice', shuffle: true,
    question: 'Which mishearing would I most likely have carried for years?',
    options: ['A song lyric I have sung with total confidence in front of people', 'A phrase I used wrongly in meetings until someone kindly mentioned it', 'Someone\'s name, because I was too embarrassed to ask twice', 'A place name I gave taxi drivers until a local corrected me'],
    starter: 'What did you get wrong for the longest?',
  },
];
