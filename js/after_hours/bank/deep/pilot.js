// DEEP bank, pilot batch (ids 001-030, frozen text). One authored entry per object; ids are stable and never reused (dep-NNN).
// Stage 2 pilot: 30 authored questions (10 benchmark questions kept verbatim, 20 new), written like a 2 AM talk
// with someone you trust.
export const DEEP_PILOT = [
  {
    id: 'dep-001', category: 'deep', topic: 'dep.proud-title', family: 'identity', format: 'choice', shuffle: true,
    question: 'Which of these titles would I be most proud to hold?',
    options: ['The reliable one.', 'The hardworking one.', 'The kind one.', 'The visionary one.'],
  },
  {
    id: 'dep-002', category: 'deep', topic: 'dep.peaceful-place', family: 'places', format: 'choice', shuffle: true,
    question: 'What type of environment makes me feel the most peaceful?',
    options: ['A quiet indoor space.', 'A vibrant, bustling city.', 'Surrounded by my favourite people.', 'Somewhere deep in nature.'],
  },
  {
    id: 'dep-003', category: 'deep', topic: 'dep.shallow-compliment', family: 'self', format: 'choice', shuffle: true,
    question: 'Which compliment feels the most shallow to me?',
    options: ["Generic praise that doesn't feel specific.", 'Compliments on my social media posts.', 'Compliments on my clothes or style.', 'Compliments on my professional status.'],
  },
  {
    id: 'dep-004', category: 'deep', topic: 'dep.heart-to-heart', family: 'connection', format: 'choice', shuffle: true,
    question: 'What makes our deep heart-to-heart conversations feel special?',
    options: ['How often we end up laughing or cuddling mid-talk.', "The absolute zero-judgment space we've created.", 'How deeply we listen to each other without phone distractions.', 'How much lighter and closer I feel after we talk.'],
  },
  {
    id: 'dep-005', category: 'deep', topic: 'dep.younger-me', family: 'childhood', format: 'choice', shuffle: true,
    question: 'If you could meet a younger version of me, what would I most want you to understand about them?',
    options: ['How hard they were trying, even when nobody noticed.', 'How much they wanted to make everyone proud.', 'How different their dreams were from mine today.', 'How much they needed someone to believe in them.'],
  },
  {
    id: 'dep-006', category: 'deep', topic: 'dep.unnoticed', family: 'being-seen', format: 'choice', shuffle: true,
    question: 'What is something I wish people would notice about me without me having to explain it?',
    options: ["When I'm struggling even though I seem fine.", 'How much effort I put into the things I care about.', 'How deeply I remember the things people say to me.', 'How much I appreciate being included.'],
  },
  {
    id: 'dep-007', category: 'deep', topic: 'dep.relive-childhood', family: 'childhood', format: 'choice', shuffle: true,
    question: 'If I could relive one kind of moment from my childhood, what would I choose?',
    options: ['A family gathering when everyone was still together.', 'A carefree day with my childhood friends.', 'A moment when I felt especially proud of myself.', 'An ordinary day before life became complicated.'],
  },
  {
    id: 'dep-008', category: 'deep', topic: 'dep.hurts-most', family: 'trust', format: 'choice', shuffle: true,
    question: 'Which would hurt me the most coming from someone I love?',
    options: ["Finding out they didn't trust me.", 'Realizing they had stopped making an effort.', 'Discovering they had misunderstood me for a long time.', 'Feeling like I could no longer be myself around them.'],
  },
  {
    id: 'dep-009', category: 'deep', topic: 'dep.growing-older', family: 'future', format: 'choice', shuffle: true,
    question: 'When I imagine growing older, what do I hope never changes about me?',
    options: ['My curiosity about the world.', 'My ability to laugh at ridiculous things.', 'How deeply I care about the people I love.', 'My willingness to try something new.'],
  },
  {
    id: 'dep-010', category: 'deep', topic: 'dep.feeling-understood', family: 'being-understood', format: 'choice', shuffle: true,
    question: 'What would make me feel genuinely understood by another person?',
    options: ["They remember things I've told them about my past.", 'They notice when something is bothering me.', 'They understand why certain things matter so much to me.', "I don't have to carefully explain every part of myself."],
  },
  {
    id: 'dep-011', category: 'deep', topic: 'dep.old-favourite', family: 'memories', format: 'choice', shuffle: true,
    question: 'What did I love doing most while growing up that still sounds fun today?',
    options: ['Building whole worlds out of nothing', 'Disappearing into a book or a game', 'Being outside until it got dark', 'Making people laugh'],
    starter: 'Do you still do it, even a little?',
  },
  {
    id: 'dep-012', category: 'deep', topic: 'dep.keep-tradition', family: 'traditions', format: 'choice', shuffle: true,
    question: 'Which routine or tradition, from my family or one I started myself, would I happily keep for life?',
    options: ['Big loud meals where everyone talks at once', 'A regular call or message just to check in', 'A joke that has been running for years', 'A quiet ritual, like a walk or a hot drink at the same time each day'],
  },
  {
    id: 'dep-013', category: 'deep', topic: 'dep.five-year-dream', family: 'dreams', format: 'choice', shuffle: true,
    question: 'If money and fear were no issue, what would I be building five years from now?',
    options: ['A home somewhere I love waking up', 'A business or project with my name on it', 'A life of travel with no fixed address', 'Something that helps people who need it'],
    starter: 'What is the very first step you could take this month?',
  },
  {
    id: 'dep-014', category: 'deep', topic: 'dep.regret-type', family: 'regrets', format: 'choice', shuffle: true,
    question: 'Which kind of regret do I think about most?',
    options: ['A chance I was too nervous to take', 'A friendship I let fade', 'Not saying thank you to someone', "Time I spent on things that didn't matter"],
  },
  {
    id: 'dep-015', category: 'deep', topic: 'dep.message-to-past', family: 'unsaid', format: 'choice', shuffle: true,
    question: 'If I could send one message to someone from my past, what would it be?',
    options: ["Thank you, I never said it properly", "I'm sorry for how things ended", 'I miss what we used to be', 'Look how it all turned out'],
  },
  {
    id: 'dep-016', category: 'deep', topic: 'dep.quiet-pride', family: 'achievements', format: 'choice', shuffle: true,
    question: "Which achievement am I proudest of, even if nobody else would call it a big deal?",
    options: ['Getting through a really hard stretch', "Learning something I was sure I'd be bad at", 'Becoming someone others can lean on', 'Moving somewhere or starting something on my own'],
  },
  {
    id: 'dep-017', category: 'deep', topic: 'dep.lifelong-friend', family: 'friendship', format: 'choice', shuffle: true,
    question: "What makes someone a friend I'd keep for life?",
    options: ['They know my worst stories and still laugh', "They turn up when it's inconvenient", 'We can go months and pick up mid-sentence', 'They tell me the truth, kindly'],
  },
  {
    id: 'dep-018', category: 'deep', topic: 'dep.small-trust', family: 'trust', format: 'choice', shuffle: true,
    question: 'What is the smallest thing someone can do that makes me trust them?',
    options: ['Do exactly what they said they would', "Admit when they're wrong", 'Keep something I told them to themselves', 'Be the same person in front of everyone'],
  },
  {
    id: 'dep-019', category: 'deep', topic: 'dep.being-loved', family: 'love', format: 'choice', shuffle: true,
    question: 'Thinking of a time someone made me feel completely loved, what did they do?',
    options: ['They showed up when I had not asked them to', 'They said something I still remember', 'They stayed with me through my worst day', 'They gave me their full attention, with no phone and no hurry'],
  },
  {
    id: 'dep-020', category: 'deep', topic: 'dep.big-decision', family: 'choices', format: 'choice', shuffle: true,
    question: 'Which decision shaped who I am today the most?',
    options: ['Where I chose to live or study', 'Who I chose to let into my life', 'A job or path I chose to leave', 'A risk I took when I could have played it safe'],
  },
  {
    id: 'dep-021', category: 'deep', topic: 'dep.what-changed', family: 'growth', format: 'choice', shuffle: true,
    question: 'What is something about me that has changed a lot in the last few years?',
    options: ['How I handle disagreements', "How much I care about other people's opinions", 'How I spend my free time', 'What I want from life'],
  },
  {
    id: 'dep-022', category: 'deep', topic: 'dep.wrong-assumption', family: 'misunderstood', format: 'choice', shuffle: true,
    question: "What do people often assume about me that isn't true?",
    options: ["That I'm shy", "That I'm always serious", 'That I have everything planned out', "That I'm calmer than I feel"],
  },
  {
    id: 'dep-023', category: 'deep', topic: 'dep.feeling-at-home', family: 'home', format: 'choice', shuffle: true,
    question: 'What turns a new place into somewhere I feel at home?',
    options: ['My own things dotted around', 'A familiar smell or sound', 'A favourite spot to sit that is clearly mine', 'A neighbour or local who greets me by name'],
  },
  {
    id: 'dep-024', category: 'deep', topic: 'dep.one-sentence', family: 'identity', format: 'choice', shuffle: true,
    question: 'If I could tell everyone one thing about me in a single sentence, what would it be?',
    options: ['I care more than I show', "I'm still figuring it out", "I'm much more fun once I trust you", 'I notice more than I say'],
  },
  {
    id: 'dep-025', category: 'deep', topic: 'dep.sunday-future', family: 'future', format: 'choice', shuffle: true,
    question: 'When I imagine a Sunday morning ten years from now, what is the best part?',
    options: ['Waking up without an alarm in a place I love', 'A house full of friends or family', 'Doing work I am excited about', 'A quiet walk with someone beside me'],
  },
  {
    id: 'dep-026', category: 'deep', topic: 'dep.smile-memory', family: 'memories', format: 'choice', shuffle: true,
    question: 'Which kind of memory makes me smile the second I think about it?',
    options: ['A trip where everything went wrong and somehow it was perfect', "A celebration I'll never forget", 'A random afternoon that felt exactly right', 'A moment when someone surprised me'],
  },
  {
    id: 'dep-027', category: 'deep', topic: 'dep.leaning-on', family: 'strengths', format: 'choice', shuffle: true,
    question: 'Which strength do I quietly rely on the most when life gets hard?',
    options: ['My sense of humour', 'My stubbornness', 'My ability to stay calm', 'My willingness to ask for help'],
  },
  {
    id: 'dep-028', category: 'deep', topic: 'dep.quietly-precious', family: 'keepsakes', format: 'choice', shuffle: true,
    question: 'Which small, ordinary thing means far more to me than it would to most people?',
    options: ['An old object that belonged to someone I love', 'A message or note I have kept for years', 'A little routine I have had since childhood', 'A song tied to one particular time in my life'],
  },
  {
    id: 'dep-029', category: 'deep', topic: 'dep.school-me', family: 'childhood', format: 'choice', shuffle: true,
    question: 'What did I most want to hear when I was in school?',
    options: ['You belong here', "You're doing better than you think", "It won't always feel like this", 'Your weirdness is your strength'],
  },
  {
    id: 'dep-030', category: 'deep', topic: 'dep.shaped-by', family: 'influences', format: 'choice', shuffle: true,
    question: 'Who or what shaped the way I see the world the most?',
    options: ['A parent or relative', 'A teacher or mentor', 'A friend I met by chance', 'A book, film or song that changed me'],
  },
];
