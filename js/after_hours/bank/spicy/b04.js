// SPICY 18+ bank, batch 4 (ids 196-250). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md (Spicy 18+ section). The pilot (spi-001..030) and batches 1-3 are frozen.
// 20 scenario, 24 choice, 7 Never Have I Ever, 1 hold breath, 3 black box (Yes/No only; mutual reveal). Editorial refinement applied; see docs/AIRLOCK_SPICY_REFINEMENT_REVIEW.md.
// Voice: candid, playful, specific, non-graphic. No definitions, reassurance or erotic narrative; the consent screens carry that.
import { SPICY_SCALE } from '../../validate.js';

const SCALE = SPICY_SCALE;
export const SPICY_B04 = [
  // ---- preferences (3) ----
  {
    id: 'spi-196', category: 'spicy_18', topic: 'spi.chest-attention', family: 'preferences', format: 'scenario', shuffle: true,
    title: 'Chest Attention',
    description: 'A chest is rarely neutral ground. Hands, a mouth or only the brush of a palm all land differently, and attention at the nipples can turn a night around or pass by unnoticed. Timing matters as much as touch: at the start it is a tease, in the middle it is a detour, and near the end it can be the whole point.',
    question: 'How much attention do I want on my chest during sex?',
    options: ['Plenty, from the very start', 'A little, as a tease before moving on', 'Only once I am already worked up', 'Almost none, I would rather skip it'],
  },
  {
    id: 'spi-197', category: 'spicy_18', topic: 'spi.handing-over-the-lead', family: 'preferences', format: 'choice', shuffle: true,
    question: 'Midway through, how do I want the lead to change hands?',
    options: ['A clear swap, announced out loud', 'My partner turning us over', 'Me taking over without asking', 'No handover at all, the leader keeps going'],
  },
  {
    id: 'spi-198', category: 'spicy_18', topic: 'spi.guilty-pleasure', family: 'preferences', format: 'choice', shuffle: true,
    question: 'Which guilty pleasure in bed would I least like to admit?',
    options: ['Being told exactly how much I am wanted', 'Making my partner wait while I take my time', 'Being completely selfish and letting them do the work', 'Hearing myself described in detail'],
  },
  // ---- attraction (2) ----
  {
    id: 'spi-199', category: 'spicy_18', topic: 'spi.unplanned-spark', family: 'attraction', format: 'black_box', shuffle: false,
    question: 'Has something my partner said or done, without meaning to, stuck in my head since we started?',
    options: ['Yes', 'No'],
  },
  {
    id: 'spi-200', category: 'spicy_18', topic: 'spi.strength-or-softness', family: 'attraction', format: 'choice', shuffle: true,
    question: 'On a partner\'s body, do I look for strength or softness?',
    options: ['Strength: shoulders, arms, a solid frame', 'Softness: curves, warmth, give', 'Lean lines and sharp angles', 'Whatever belongs to the person I want'],
  },
  // ---- initiation (3) ----
  {
    id: 'spi-201', category: 'spicy_18', topic: 'spi.before-guests', family: 'experiences', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: had sex in the last ten minutes before guests were due to arrive.',
    options: ['I have.', "I haven't."],
    starter: 'Did anyone notice?',
  },
  {
    id: 'spi-202', category: 'spicy_18', topic: 'spi.exit-line', family: 'initiation', format: 'scenario', shuffle: true,
    title: 'The Exit Line',
    description: 'Dinner with friends is going well, and you would still rather be anywhere else with your partner. You need a signal that means take me home, one that nobody at the table will ever notice except the one person it is meant for.',
    question: 'What signal would I use to get us out of a dinner and into bed?',
    options: ['A code word dropped into conversation', 'A hand on their arm and a look', 'A text under the table', 'An announcement that I am done for the night'],
    starter: 'What would our code word be?',
  },
  {
    id: 'spi-203', category: 'spicy_18', topic: 'spi.turned-down-for-a-film', family: 'initiation', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: said no to sex for the sake of a film, then lain there for two hours thinking about what I had missed.',
    options: ['I have.', "I haven't."],
  },
  // ---- anticipation (2) ----
  {
    id: 'spi-204', category: 'spicy_18', topic: 'spi.day-before-a-first-night', family: 'anticipation', format: 'choice', shuffle: true,
    question: 'The day before a first night with someone I had wanted for weeks, what would I be doing?',
    options: ['Tidying far past the point of need', 'Rehearsing what I will say', 'Choosing and rejecting outfits', 'Planning exactly what I will do, step by step'],
    starter: 'What would you be doing?',
  },
  {
    id: 'spi-205', category: 'spicy_18', topic: 'spi.intermission', family: 'anticipation', format: 'scenario', shuffle: true,
    title: 'Intermission',
    description: 'Deep in a long haul aboard the ship, the first round is over and the second is promised. The next watch is hours away and there is nothing left to do except fill the gap, or let it fill itself.',
    question: 'How do I want to spend the gap before round two?',
    options: ['Eating, and talking about anything else', 'Sleeping until one of us wakes the other', 'Staying within reach and teasing', 'Staying in separate rooms, so the wait builds'],
    starter: 'How long should the gap be?',
  },
  // ---- fantasy-vs-reality (2) ----
  {
    id: 'spi-206', category: 'spicy_18', topic: 'spi.fantasy-drift', family: 'fantasy-vs-reality', format: 'choice', shuffle: true,
    question: 'How has my main fantasy changed since I first had it?',
    options: ['It has grown more detailed', 'It has become tamer', 'It has become stranger', 'It has hardly changed'],
  },
  {
    id: 'spi-207', category: 'spicy_18', topic: 'spi.dress-rehearsal', family: 'fantasy-vs-reality', format: 'scenario', shuffle: false,
    title: 'Dress Rehearsal',
    description: 'Before a fantasy is staged properly there is a dry run: clothes on, script in hand, stopping to laugh at the clumsy lines and to rewrite the ones that do not work. By the time of the real performance, the awkward parts have been found and fixed.',
    question: 'How appealing is running through a fantasy once, fully clothed, before staging it?',
    options: SCALE,
  },
  // ---- roleplay (3) ----
  {
    id: 'spi-208', category: 'spicy_18', topic: 'spi.shore-leave', family: 'roleplay', format: 'scenario', shuffle: true,
    title: 'Shore Leave',
    description: 'The ship has docked and no watch needs standing. You have one night of shore leave, nothing scheduled, a locked door, and a partner beside you. Outside, the port is loud, and nobody expects to see either of you before morning.',
    question: 'Given one night of shore leave with nothing scheduled, what would I do first?',
    options: ['Lock the door and not come out until morning', 'A long shower together, with nobody waiting', 'Undress each other the second we are alone', 'Eat in bed and take our time getting to the rest'],
  },
  {
    id: 'spi-209', category: 'spicy_18', topic: 'spi.wedding-table', family: 'roleplay', format: 'scenario', shuffle: true,
    title: 'The Wedding Table',
    description: 'You play two wedding guests who have never met, put side by side at the same table. The speeches drag, the music starts, and by the time the cake is cut you have each found a good reason to stay late.',
    question: 'As the stranger beside them at a wedding, how would I make my move?',
    options: ['Ask them to dance, and take my time about it', 'Whisper a running commentary on the speeches', 'Walk them out of the party', 'Say it straight, before the main course'],
  },
  {
    id: 'spi-210', category: 'spicy_18', topic: 'spi.stalled-scene', family: 'roleplay', format: 'choice', shuffle: true,
    question: 'When a roleplay stalls, what rescues it?',
    options: ['Dropping the script and kissing them mid-line', 'A new rule from my partner that changes everything', 'A look that says it is my move', 'Skipping straight to the part I came for'],
  },
  // ---- communication (2) ----
  {
    id: 'spi-211', category: 'spicy_18', topic: 'spi.close-signal', family: 'communication', format: 'choice', shuffle: true,
    question: 'How do I want my partner to tell me they are about to finish?',
    options: ['A word in my ear', 'A change in their breathing', 'A squeeze of my hand', 'No warning, I like finding out'],
  },
  {
    id: 'spi-212', category: 'spicy_18', topic: 'spi.one-question', family: 'communication', format: 'scenario', shuffle: true,
    title: 'One Question',
    description: 'For one night you may ask your partner a single question about their sex life, past, present or imagined, and the answer has to be completely truthful. Everything depends on how you spend it: on a detail, a first, a regret or a secret.',
    question: 'Which would I spend my one question on?',
    options: ['What they think about most', 'The best night of their life, in detail', 'Something they have never told anyone', 'What they would change about us'],
    starter: 'Ask me yours, and I will answer straight.',
  },
  // ---- dirty-talk (1) ----
  {
    id: 'spi-213', category: 'spicy_18', topic: 'spi.talker-or-listener', family: 'dirty-talk', format: 'choice', shuffle: true,
    question: 'In dirty talk, am I more likely to talk or to listen?',
    options: ['Talk, with a steady stream of it', 'Listen, I would rather be told', 'Trade lines back and forth', 'Neither, it makes me laugh'],
  },
  // ---- long-distance (3) ----
  {
    id: 'spi-214', category: 'spicy_18', topic: 'spi.read-aloud', family: 'long-distance', format: 'choice', shuffle: true,
    question: 'What would I want read aloud to me over a call?',
    options: ['A steamy page from a book we both know', 'Something my partner wrote for me', 'Messages we sent each other months ago', 'A list of what they plan for the visit'],
  },
  {
    id: 'spi-215', category: 'spicy_18', topic: 'spi.directed-on-camera', family: 'long-distance', format: 'scenario', shuffle: false,
    title: 'The Director',
    description: 'A video call in which one of you directs and the other follows. The director sets the pace from a screen, naming each step and watching it carried out. The one on camera cannot see what is coming and has nothing to do but listen.',
    question: 'How appealing is being directed over a video call?',
    options: SCALE,
  },
  {
    id: 'spi-216', category: 'spicy_18', topic: 'spi.scheduled-message', family: 'long-distance', format: 'scenario', shuffle: true,
    title: 'The Scheduled Message',
    description: 'A message written tonight and set to arrive on your partner\'s phone at a time only you know. It lands in the middle of their day with no warning, so what it says has to be good enough to stop them mid-sentence.',
    question: 'What would my scheduled message to my partner say?',
    options: ['What I plan to do to them when I get home', 'What I was thinking about this morning, in detail', 'One sentence telling them to clear their evening', 'A single word, and they can work out the rest'],
  },
  // ---- erotic-games (2) ----
  {
    id: 'spi-217', category: 'spicy_18', topic: 'spi.lost-on-purpose', family: 'erotic-games', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: lost a game on purpose to get the forfeit.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'spi-218', category: 'spicy_18', topic: 'spi.bingo-card', family: 'erotic-games', format: 'scenario', shuffle: true,
    title: 'Bingo',
    description: 'A bingo card of twenty-five squares, each one something to try, wear or say. Tick a full line and you win a prize chosen in advance. The middle square is the free space, and whatever is written there counts as already done.',
    question: 'What would I want written in the free square?',
    options: ['An outfit for one of us', 'A line to say out loud', 'A toy to use', 'Something I am too shy to name'],
    starter: 'Fill in one square now.',
  },
  // ---- chemistry (3) ----
  {
    id: 'spi-219', category: 'spicy_18', topic: 'spi.voice-note', family: 'messages', format: 'black_box', shuffle: false,
    question: 'Would I leave my partner a voice note describing exactly what I want tonight?',
    options: ['Yes', 'No'],
  },
  {
    id: 'spi-220', category: 'spicy_18', topic: 'spi.the-key-card', family: 'chemistry', format: 'scenario', shuffle: true,
    title: 'The Hatch Panel',
    description: 'The corridor lights are dimmed for the night watch aboard the ship, and the hatch to your cabin refuses to open. The person whose attention you have felt all evening is close behind you while you try the panel for the fourth time.',
    question: 'What do I want them to do while the hatch refuses to open?',
    options: ['Press close enough that I feel every breath', 'Say my name against my ear', 'Reach around me and try the panel, hands over mine', 'Do nothing, and make me ask'],
    starter: 'Whose cabin is it?',
  },
  {
    id: 'spi-221', category: 'spicy_18', topic: 'spi.where-chemistry-lands', family: 'chemistry', format: 'choice', shuffle: true,
    question: 'What does my body do first when I want someone?',
    options: ['Heat spreads low in my stomach', 'I cannot keep my hands to myself', 'My legs weaken and my breath catches', 'I go very still and very focused'],
  },
  // ---- experiences (2) ----
  {
    id: 'spi-222', category: 'spicy_18', topic: 'spi.courier-at-the-door', family: 'experiences', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: answered the door to a courier while still flushed from sex.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'spi-223', category: 'spicy_18', topic: 'spi.surprised-by-myself', family: 'experiences', format: 'choice', shuffle: true,
    question: 'What surprised me most about myself with a new partner?',
    options: ['How loud I was', 'How shy I turned out to be', 'How bossy I became', 'How much I laughed'],
    starter: 'What surprised you about me?',
  },
  // ---- novelty (2) ----
  {
    id: 'spi-224', category: 'spicy_18', topic: 'spi.how-many-new-things', family: 'novelty', format: 'choice', shuffle: true,
    question: 'Which new thing would I most want to add to a night?',
    options: ['Something on bare skin: feathers, ice or oil', 'Something to wear that I have never worn', 'Somewhere in the home we have not tried', 'Something to say that I have never dared say'],
  },
  {
    id: 'spi-225', category: 'spicy_18', topic: 'spi.phones-off-day', family: 'timing', format: 'scenario', shuffle: true,
    title: 'Phones Off',
    description: 'A whole day at home with every phone switched off and shut in a drawer. No messages, no photos, no excuses, and no clock but the daylight. Nothing is planned and nobody is coming, so whatever happens is whatever the two of you start.',
    question: 'On a day with no phones and nobody else around, what would I start with?',
    options: ['A morning in bed that turns into an afternoon in bed', 'A bath for two with no end time', 'A day-long game of who cracks first', 'Whatever the first kiss turns into'],
  },
  // ---- confidence (2) ----
  {
    id: 'spi-226', category: 'spicy_18', topic: 'spi.first-undressing', family: 'confidence', format: 'scenario', shuffle: true,
    title: 'The First Undressing',
    description: 'The first time clothes come off with someone new, the order in which it happens matters more than anyone admits. Together, one at a time, in the light, under the covers: each version changes what you see of them and what they see of you.',
    question: 'How do I want undressing to go the first time with someone new?',
    options: ['Both at once, fast, and no looking away', 'Me first, so I can watch their face', 'Them first, so I can take my time looking', 'Slowly, each of us undressing the other', 'Under the covers, with the lights low'],
    starter: 'Which of those would you pick?',
  },
  {
    id: 'spi-227', category: 'spicy_18', topic: 'spi.first-thing-off', family: 'clothing', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'What is the first thing I would take off my partner?',
    options: ['Their shirt, one button at a time', 'Their jewellery, so I can take my time', 'Their trousers, in a hurry', 'Their underwear, slowly, with my mouth'],
  },
  // ---- change-over-time (2) ----
  {
    id: 'spi-228', category: 'spicy_18', topic: 'spi.wanting-first', family: 'change-over-time', format: 'choice', shuffle: true,
    question: 'Does my desire arrive before we start touching, or once we are already at it?',
    options: ['Before, as an urge I act on', 'Once we are already touching', 'It depends on how the week has gone', 'It used to be the first and is now the second'],
  },
  {
    id: 'spi-229', category: 'spicy_18', topic: 'spi.proudest-reaction', family: 'confidence', format: 'choice', shuffle: true,
    question: 'Which reaction from my partner would I be proudest to cause?',
    options: ['A groan they could not hold back', 'Hands that lose all their patience', 'My name, said like the only word left', 'A long silence, then a laugh of disbelief'],
  },
  // ---- turn-ons (2) ----
  {
    id: 'spi-230', category: 'spicy_18', topic: 'spi.where-the-eye-goes', family: 'turn-ons', format: 'choice', shuffle: true,
    question: 'When my partner is getting dressed, where does my eye go, and what does it make me want?',
    options: ['The back of their neck, so I want to stand behind them', 'Their collarbone, so I want to kiss it', 'Their hips, so I want my hands there', 'The backs of their knees, so I want to get closer'],
  },
  {
    id: 'spi-231', category: 'spicy_18', topic: 'spi.way-of-moving', family: 'turn-ons', format: 'choice', shuffle: true,
    question: 'Which way of moving is hardest for me to ignore in a partner?',
    options: ['The way they walk into a room', 'How they use their hands when they talk', 'The way they dance', 'Stretching after waking up'],
  },
  // ---- compatibility (3) ----
  {
    id: 'spi-232', category: 'spicy_18', topic: 'spi.ideal-week', family: 'compatibility', format: 'choice', shuffle: true,
    question: 'If I had a whole week with nothing else on, how would I spend it with my partner?',
    options: ['Mostly in bed, with breaks for food', 'One big night, and days of building up to it', 'Something new each day, a little bolder every time', 'In slow stretches, with long gaps to keep wanting it'],
    starter: 'Which night of that week would you pick?',
  },
  {
    id: 'spi-233', category: 'spicy_18', topic: 'spi.try-once', family: 'compatibility', format: 'choice', shuffle: true,
    question: 'Which would I be curious enough to try once, just to see my partner\'s reaction?',
    options: ['A toy', 'A costume', 'A role to play', 'A new kind of dirty talk'],
  },
  {
    id: 'spi-234', category: 'spicy_18', topic: 'spi.different-speeds', family: 'compatibility', format: 'scenario', shuffle: true,
    title: 'Different Speeds',
    description: 'One of you is ready within minutes, and the other needs a long, slow build. That gap can be turned to your advantage, and it comes down to who goes first, who waits and who gets to enjoy the wait.',
    question: 'When one of us gets there long before the other, how would I like to play it?',
    options: ['The faster one first, so the slower one can take their time', 'The slower one first, while the faster one waits and watches', 'Together, even if one of us has to hurry', 'Whoever asks most nicely goes first'],
  },
  // ---- masturbation (1) ----
  {
    id: 'spi-235', category: 'spicy_18', topic: 'spi.solo-time-rises', family: 'masturbation', format: 'choice', shuffle: true,
    question: 'When does my solo time go up?',
    options: ['Weeks when we have had little sex', 'Weeks when we have had plenty', 'When we are apart', 'When I am stressed'],
  },
  // ---- being-watched (1) ----
  {
    id: 'spi-236', category: 'spicy_18', topic: 'spi.while-i-dress', family: 'being-watched', format: 'scenario', shuffle: true,
    title: 'While I Dress',
    description: 'Someone sits on the bed with a cup of tea and watches you choose what to wear: the underwear, the shirt, the buttons done up one at a time. Nothing is said and nothing is asked. A routine this ordinary becomes a performance the moment somebody is paying attention.',
    question: 'How would I want to be watched while I get dressed?',
    options: ['In total silence', 'With a running commentary', 'While I pretend not to have noticed', 'I would rather dress in private'],
  },
  // ---- oral-sex (1) ----
  {
    id: 'spi-237', category: 'spicy_18', topic: 'spi.heard-while-giving', family: 'oral-sex', format: 'choice', shuffle: true,
    question: 'While giving oral sex, what do I most want to hear from my partner?',
    options: ['Sounds, not words', 'Directions', 'Praise', 'A description of how it feels'],
  },
  // ---- positions (1) ----
  {
    id: 'spi-238', category: 'spicy_18', topic: 'spi.wondering-about-a-position', family: 'positions', format: 'choice', shuffle: true,
    question: 'Which position have I never tried but keep thinking about?',
    options: ['One that needs furniture', 'One that needs more flexibility than I have', 'One standing up', 'One that is mostly eye contact'],
  },
  // ---- sex-toys (2) ----
  {
    id: 'spi-239', category: 'spicy_18', topic: 'spi.toy-in-the-suitcase', family: 'sex-toys', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: packed a sex toy for a trip and spent the journey worried about the bag.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'spi-240', category: 'spicy_18', topic: 'spi.the-remote', family: 'sex-toys', format: 'scenario', shuffle: false,
    title: 'The Remote',
    description: 'A toy worn or held by one of you, with the remote in the other\'s hand. The one in control sits across the room with a film on and a straight face, and the one using it gets no warning when the setting changes.',
    question: 'How appealing is my partner holding the remote to a toy I am using?',
    options: SCALE,
  },
  // ---- edging (1) ----
  {
    id: 'spi-241', category: 'spicy_18', topic: 'spi.what-breaks-me', family: 'edging', format: 'choice', shuffle: true,
    question: 'What breaks my self-control first when I am being teased?',
    options: ['A whisper', 'A touch that avoids the obvious place', 'A pause with no explanation', 'Being told to wait'],
  },
  // ---- orgasm (2) ----
  {
    id: 'spi-242', category: 'spicy_18', topic: 'spi.how-many', family: 'orgasm', format: 'choice', shuffle: true,
    question: 'How many orgasms do I want in a night?',
    options: ['One, then I am done', 'One each, then we stop', 'Several, with a rest between', 'As many as the night allows'],
  },
  {
    id: 'spi-243', category: 'spicy_18', topic: 'spi.hands-at-the-finish', family: 'orgasm', format: 'choice', shuffle: true,
    question: 'When I finish, what do my hands do?',
    options: ['Grip the sheets', 'Hold on to my partner', 'Cover my face', 'Whatever is nearest'],
  },
  // ---- power-exchange (1) ----
  {
    id: 'spi-244', category: 'spicy_18', topic: 'spi.the-count', family: 'power-exchange', format: 'scenario', shuffle: false,
    title: 'The Count',
    description: 'One of you counts out loud, slowly, and the other matches every beat. The count can speed up, stall or stop altogether. Whoever holds the count holds the pace, and the other has only the numbers to go on.',
    question: 'How appealing is having my partner set the pace by counting aloud?',
    options: SCALE,
  },
  // ---- sensory (1) ----
  {
    id: 'spi-245', category: 'spicy_18', topic: 'spi.the-tasting', family: 'sensory', format: 'scenario', shuffle: true,
    title: 'The Tasting',
    description: 'Blindfolded, with a plate prepared out of sight: something cold, something sweet, something that takes a moment to place. Your partner trails each one across your skin and then follows it with their mouth, and you cannot tell where the next will land.',
    question: 'What would I most want trailed across my skin while I am blindfolded?',
    options: ['Ripe fruit, cold from the fridge', 'Dark chocolate, slowly melting', 'An ice cube, in no hurry', 'Warm honey, and then a mouth'],
  },
  // ---- striptease (1) ----
  {
    id: 'spi-246', category: 'spicy_18', topic: 'spi.hourly-rule', family: 'striptease', format: 'scenario', shuffle: true,
    title: 'The Hourly Rule',
    description: 'An afternoon indoors with one rule: on the hour, whoever lost the last game takes off one item of clothing. The games are small, the stakes are fixed, and the room gets warmer as the layers come off.',
    question: 'How would I play the hourly forfeit?',
    options: ['Taking it off in one go, with no ceremony', 'Turning every item into a show', 'Stalling, with extra layers', 'Plotting to make my partner lose'],
  },
  // ---- location (1) ----
  {
    id: 'spi-247', category: 'spicy_18', topic: 'spi.room-by-room', family: 'location', format: 'scenario', shuffle: true,
    title: 'Room by Room',
    description: 'Walk through your place in your head, room by room, ticking off where sex has happened. The bedroom is the easy one, and the sofa and the shower usually follow. The interesting part is which room is still without a tick.',
    question: 'Which room at my place is still unused for sex?',
    options: ['The hallway', 'The bathroom', 'The spare room', 'The stairs', 'None, every room has been used'],
  },
  // ---- timing (1) ----
  {
    id: 'spi-248', category: 'spicy_18', topic: 'spi.alarm-for-sex', family: 'timing', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: set an early alarm to fit sex in before work.',
    options: ['I have.', "I haven't."],
  },
  // ---- afterwards (1) ----
  {
    id: 'spi-249', category: 'spicy_18', topic: 'spi.reread-messages', family: 'messages', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: reread old messages from a lover to get myself in the mood.',
    options: ['I have.', "I haven't."],
  },
  // ---- clothing (1) ----
  {
    id: 'spi-250', category: 'spicy_18', topic: 'spi.clothes-free-day', family: 'clothing', format: 'black_box', shuffle: false,
    question: 'Would I spend a whole day at home with my partner, neither of us wearing anything?',
    options: ['Yes', 'No'],
  },
];
