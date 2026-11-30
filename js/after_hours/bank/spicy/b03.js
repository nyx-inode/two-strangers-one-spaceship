// SPICY 18+ bank, batch 3 (ids 141-195). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md (Spicy 18+ section). The pilot (spi-001..030), batch 1 and batch 2 are frozen.
// 17 scenario, 22 choice, 10 Never Have I Ever, 2 hold breath, 4 black box (Yes/No only; mutual reveal). Editorial refinement applied; see docs/AIRLOCK_SPICY_REFINEMENT_REVIEW.md.
// Voice: candid, playful, specific, non-graphic. No definitions, reassurance or erotic narrative; the consent screens carry that.
import { SPICY_SCALE } from '../../validate.js';

const SCALE = SPICY_SCALE;
export const SPICY_B03 = [
  // ---- preferences (3) ----
  {
    id: 'spi-141', category: 'spicy_18', topic: 'spi.after-the-row', family: 'preferences', format: 'scenario', shuffle: true,
    title: 'After the Row',
    description: 'A row ends without a winner. The voices are low, the door is shut, and the charge in the room has stopped being about the argument. What happens next is either a conversation or something else, and the order decides how it feels.',
    question: 'After a row, where does sex fit for me?',
    options: ['Straight away, while I am still wound up', 'After we have talked it through', 'Not until the following day', 'Never, the two do not mix for me'],
  },
  {
    id: 'spi-142', category: 'spicy_18', topic: 'spi.over-or-under-clothes', family: 'preferences', format: 'choice', shuffle: true,
    question: 'In the early minutes, do I want hands over my clothes or under them?',
    options: ['Over them, for as long as possible', 'Under them, almost at once', 'Neither, I want them off first', 'Over one layer and under another'],
  },
  {
    id: 'spi-143', category: 'spicy_18', topic: 'spi.what-i-lead-with', family: 'preferences', format: 'choice', shuffle: true,
    question: 'When I take the lead, what do I use first?',
    options: ['My mouth', 'My hands', 'My weight', 'My voice'],
  },
  // ---- attraction (3) ----
  {
    id: 'spi-144', category: 'spicy_18', topic: 'spi.my-type', family: 'attraction', format: 'choice', shuffle: true,
    question: 'What kind of lover is my type in bed?',
    options: ['The confident one who knows exactly what they want', 'The playful one who turns everything into a game', 'The slow one who makes me wait for it', 'The intense one who never looks away'],
  },
  {
    id: 'spi-145', category: 'spicy_18', topic: 'spi.sure-or-flustered', family: 'attraction', format: 'choice', shuffle: true,
    question: 'When my partner finally gets close, how do I want them to act?',
    options: ['Dead calm, completely in control', 'A little nervous, hands not quite steady', 'Hungry, with no pretence of patience', 'Teasing, with a smile that gives nothing away'],
  },
  {
    id: 'spi-146', category: 'spicy_18', topic: 'spi.whispered-in-a-crowd', family: 'dirty-talk', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: whispered something filthy to someone in a crowded room that I would never say at normal volume.',
    options: ['I have.', "I haven't."],
    starter: 'What did you whisper?',
  },
  // ---- initiation (2) ----
  {
    id: 'spi-147', category: 'spicy_18', topic: 'spi.woken-for-sex', family: 'initiation', format: 'scenario', shuffle: false,
    title: 'Woken Up to It',
    description: 'You asked to be woken this way the night before, and you both agreed on the limits, which you each understood the same way. Half asleep in the dark, you feel a hand on your hip, a warm mouth at your shoulder and a slow press against your back. There is no hurry, and you are not yet fully awake.',
    question: 'How appealing is being woken up for sex?',
    options: SCALE,
  },
  {
    id: 'spi-148', category: 'spicy_18', topic: 'spi.how-to-be-asked', family: 'initiation', format: 'choice', shuffle: true,
    question: 'What is the boldest way I would ask my partner for sex?',
    options: ['Out loud, in plain words, with no dressing it up', 'A text spelling out exactly what I have planned for them', 'Wordlessly, leading them to the bedroom by the hand', 'A whisper in their ear in a room full of people'],
    starter: 'Show me how you would ask.',
  },
  // ---- anticipation (3) ----
  {
    id: 'spi-149', category: 'spicy_18', topic: 'spi.control-of-the-night', family: 'power-exchange', format: 'black_box', shuffle: false,
    question: 'Would I give my partner control of a whole night, within limits we have both agreed and with the right to stop at any moment?',
    options: ['Yes', 'No'],
  },
  {
    id: 'spi-150', category: 'spicy_18', topic: 'spi.thinking-about-it', family: 'anticipation', format: 'black_box', shuffle: false,
    question: 'Is there something specific I have been planning to do to my partner the next time we are alone?',
    options: ['Yes', 'No'],
  },
  {
    id: 'spi-151', category: 'spicy_18', topic: 'spi.long-meeting', family: 'anticipation', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: sat through a long meeting with nothing on my mind except getting home to have sex.',
    options: ['I have.', "I haven't."],
  },
  // ---- fantasy-vs-reality (3) ----
  {
    id: 'spi-152', category: 'spicy_18', topic: 'spi.recurring-fantasy', family: 'fantasy-vs-reality', format: 'choice', shuffle: true,
    question: 'What does my most recurring fantasy rest on?',
    options: ['A particular place', 'A role I get to play', 'A single sensation', 'A sequence of events, in order'],
    starter: 'What comes first in yours?',
  },
  {
    id: 'spi-153', category: 'spicy_18', topic: 'spi.never-in-real-life', family: 'fantasy-vs-reality', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: been turned on by something I would never want to happen in real life.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'spi-154', category: 'spicy_18', topic: 'spi.production-budget', family: 'fantasy-vs-reality', format: 'scenario', shuffle: true,
    title: 'A Production Budget',
    description: 'One night, a production budget and a crew that vanishes at the door. Everything can be built, lit and staged exactly as the fantasy runs in your head. The only constraint is what you decide to pay for first.',
    question: 'Where would I spend the budget first?',
    options: ['The set, built to the last detail', 'Costumes and props for both of us', 'A soundtrack timed to the minute', 'A script written for each of us'],
  },
  // ---- roleplay (3) ----
  {
    id: 'spi-155', category: 'spicy_18', topic: 'spi.who-runs-the-scene', family: 'roleplay', format: 'choice', shuffle: true,
    question: 'In a roleplay, who should decide where the scene goes next?',
    options: ['Me, writing it as it unfolds', 'My partner, with me following', 'Both of us, trading ideas as we go', 'Nobody, we agree the whole story first'],
  },
  {
    id: 'spi-156', category: 'spicy_18', topic: 'spi.accepted-before-asked', family: 'initiation', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'Which invitation from my partner would I accept before they finished asking?',
    options: ['Take the whole afternoon off with me', 'Come and join me in the shower', 'Come upstairs, I have an idea', 'Stay in tonight and wear nothing'],
  },
  {
    id: 'spi-157', category: 'spicy_18', topic: 'spi.wrong-number', family: 'roleplay', format: 'scenario', shuffle: false,
    title: 'Wrong Number',
    description: 'A message meant for someone else arrives on your phone. It is flirtatious, specific and clearly written for another person. Instead of correcting it, you answer in character, and for the next hour two people who know each other inside out text as strangers.',
    question: 'How appealing is it to spend an hour texting as strangers who got the wrong number?',
    options: SCALE,
  },
  // ---- communication (3) ----
  {
    id: 'spi-158', category: 'spicy_18', topic: 'spi.pause-and-try', family: 'communication', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: paused a film in the middle of a sex scene to say we should try exactly that.',
    options: ['I have.', "I haven't."],
    starter: 'Which scene was it?',
  },
  {
    id: 'spi-159', category: 'spicy_18', topic: 'spi.friends-and-our-sex-life', family: 'communication', format: 'choice', shuffle: true,
    question: 'How much of my sex life do I share with friends?',
    options: ['None, it stays between us', 'Hints that only my partner would catch', 'Stories with the details left out', 'Nearly all of it'],
  },
  {
    id: 'spi-160', category: 'spicy_18', topic: 'spi.not-that-one', family: 'communication', format: 'scenario', shuffle: true,
    title: 'Not That One',
    description: 'Your partner leans in and whispers an idea you want no part of. There is no scene and no sulking, only a quick, honest answer that keeps the mood alive, and maybe a counter-offer that lands better than the first try.',
    question: 'What do I do when my partner whispers an idea I want no part of?',
    options: ['A grin and a flat no, then a better idea of my own', 'Not that one, but tell me what made you think of it', 'A raised eyebrow, then I steer us somewhere else', 'A kiss, and a counter-offer in their ear'],
  },
  // ---- long-distance (3) ----
  {
    id: 'spi-161', category: 'spicy_18', topic: 'spi.late-arriving-message', family: 'long-distance', format: 'scenario', shuffle: true,
    title: 'Twenty Minutes Late',
    description: 'On a long haul aboard the ship, every message crosses the dark and arrives twenty minutes after it was sent. Your partner\'s latest is suggestive, and by the time it reaches you they have already moved on to something else. You can answer straight away, or let them wait.',
    question: 'What would I send back to a suggestive message that took twenty minutes to arrive?',
    options: ['A description of exactly what I would do if they were here', 'A whispered voice note', 'One word that leaves them guessing', 'Nothing yet, so they wait the same twenty minutes'],
  },
  {
    id: 'spi-162', category: 'spicy_18', topic: 'spi.the-photo', family: 'long-distance', format: 'scenario', shuffle: true,
    title: 'The Photo',
    description: 'A photo arrives that is meant for you alone. It is suggestive without being explicit, taken for a reason and sent without a caption. What it shows tells you how your partner wants to be seen.',
    question: 'Which kind of photo from my partner would I most like to get?',
    options: ['A mirror shot, half dressed', 'A fully clothed picture with an obvious message', 'A picture of them in something of mine', 'A selfie taken the moment they wake'],
  },
  {
    id: 'spi-163', category: 'spicy_18', topic: 'spi.unsaid-favourite-place', family: 'attraction', format: 'black_box', shuffle: false,
    question: 'Is there a place on my partner\'s body that I love and have never told them so?',
    options: ['Yes', 'No'],
  },
  // ---- erotic-games (2) ----
  {
    id: 'spi-164', category: 'spicy_18', topic: 'spi.the-menu', family: 'erotic-games', format: 'scenario', shuffle: false,
    title: 'The Menu',
    description: 'Each of you writes a menu for the evening: three starters, three mains and three desserts, every item something you would like done. The other orders one course at a time, and neither of you sees the whole menu until it is handed over.',
    question: 'How appealing is ordering from a menu my partner wrote?',
    options: SCALE,
  },
  {
    id: 'spi-165', category: 'spicy_18', topic: 'spi.best-of-three', family: 'erotic-games', format: 'choice', shuffle: true,
    question: 'If a best-of-three game decided who leads, how would I play it?',
    options: ['Fiercely, I want to win', 'Half-heartedly, I want to be led', 'Honestly, and I accept the result', 'I would argue for another round'],
  },
  // ---- chemistry (2) ----
  {
    id: 'spi-166', category: 'spicy_18', topic: 'spi.weeks-of-looking', family: 'chemistry', format: 'scenario', shuffle: true,
    title: 'Weeks of Looking',
    description: 'Months into a long voyage aboard the ship, two crew members have run out of ways to pretend. Every shift change brings a look that lasts a beat too long and a conversation that stops a second too soon. Everyone can feel it, and one of you will have to say it.',
    question: 'How long would I let the tension run before saying something?',
    options: ['Until the next time we are alone', 'A week or two', 'Months, because I enjoy the strain', 'Until the next day at the latest'],
    starter: 'Which one of us would crack first?',
  },
  {
    id: 'spi-167', category: 'spicy_18', topic: 'spi.friend-seen-differently', family: 'chemistry', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: looked at a friend one evening and suddenly seen them in a completely different way.',
    options: ['I have.', "I haven't."],
  },
  // ---- experiences (3) ----
  {
    id: 'spi-168', category: 'spicy_18', topic: 'spi.holiday-fling', family: 'experiences', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: had a holiday fling that ended at the airport.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'spi-169', category: 'spicy_18', topic: 'spi.plan-fell-apart', family: 'experiences', format: 'scenario', shuffle: true,
    title: 'The Plan That Fell Apart',
    description: 'You planned the evening down to the running order. Then the outfit gave out, the phone rang, and the whole night became a story you only tell with the worst part first.',
    question: 'What wrecked my most carefully planned night?',
    options: ['The outfit giving out', 'Someone arriving early or phoning at the wrong moment', 'Something breaking under us', 'One of us falling asleep'],
    starter: 'Which of those has happened to you?',
  },
  {
    id: 'spi-170', category: 'spicy_18', topic: 'spi.nameless-night', family: 'experiences', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: spent the night with someone and never learned their surname.',
    options: ['I have.', "I haven't."],
    starter: 'How did that night start?',
  },
  // ---- novelty (2) ----
  {
    id: 'spi-171', category: 'spicy_18', topic: 'spi.nothing-but-time', family: 'novelty', format: 'choice', shuffle: true,
    question: 'Given one night with nothing to stop us but the clock, what would I ask my partner for first?',
    options: ['Their undivided attention, hands first', 'To be undressed one piece at a time', 'To watch them lose control', 'The thing I have never dared ask for'],
  },
  {
    id: 'spi-172', category: 'spicy_18', topic: 'spi.exact-replay', family: 'novelty', format: 'choice', shuffle: true,
    question: 'After a great night, do I want an exact replay?',
    options: ['Exactly the same, down to the order', 'The same idea, moved somewhere else', 'The same room, with something added', 'No repeat, once was the point'],
  },
  // ---- confidence (2) ----
  {
    id: 'spi-173', category: 'spicy_18', topic: 'spi.most-self-conscious', family: 'confidence', format: 'scenario', shuffle: true,
    title: 'The Self-Conscious Moment',
    description: 'At some point in most nights, attention turns inwards, usually at a moment your partner never notices. It can arrive at the start, in the middle or at the very end, and it is hard to switch off once it has begun.',
    question: 'Which moment makes me most self-conscious?',
    options: ['Undressing in view', 'A sound I did not plan to make', 'Being on top with nowhere to hide', 'The silence right afterwards'],
  },
  {
    id: 'spi-174', category: 'spicy_18', topic: 'spi.part-i-like-looked-at', family: 'confidence', format: 'choice', shuffle: true,
    question: 'Which part of me do I most like my partner to look at?',
    options: ['My face as I react', 'My shoulders and back', 'My legs', 'All of me, taking their time'],
    starter: 'Where does your eye go first?',
  },
  // ---- change-over-time (2) ----
  {
    id: 'spi-175', category: 'spicy_18', topic: 'spi.gone-off-a-favourite', family: 'change-over-time', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: lost interest in something that used to be a favourite of mine.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'spi-176', category: 'spicy_18', topic: 'spi.left-to-fetch-it', family: 'experiences', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: left the bed in the middle of the moment to fetch something and come back to a cold room.',
    options: ['I have.', "I haven't."],
  },
  // ---- turn-ons (3) ----
  {
    id: 'spi-177', category: 'spicy_18', topic: 'spi.marks-on-a-body', family: 'turn-ons', format: 'scenario', shuffle: true,
    title: 'Marks',
    description: 'Every body carries a few marks that tell a story or none at all: chosen ones, acquired by accident, or there from birth. Over time they become the places your hands go back to.',
    question: 'Which kind of mark on a partner do I find hardest to leave alone?',
    options: ['A tattoo', 'A scar with a story attached', 'Freckles', 'A birthmark'],
  },
  {
    id: 'spi-178', category: 'spicy_18', topic: 'spi.hardest-to-resist', family: 'turn-ons', format: 'choice', shuffle: true,
    question: 'Which version of my partner would make me cancel everything to get them alone?',
    options: ['Just out of the shower, still damp', 'Just out of bed, warm and rumpled', 'Dressed for work, and all I can think about is undressing them', 'Dressed for a night out, looking like trouble'],
  },
  {
    id: 'spi-179', category: 'spicy_18', topic: 'spi.walked-in-on', family: 'turn-ons', format: 'choice', shuffle: true,
    question: 'What would I most like to walk in on my partner doing?',
    options: ['Starting without me', 'Waiting on the bed, ready for me', 'Reading something filthy and trying not to blush', 'Rehearsing a line meant for me in the mirror'],
  },
  // ---- compatibility (2) ----
  {
    id: 'spi-180', category: 'spicy_18', topic: 'spi.what-i-would-trade', family: 'compatibility', format: 'choice', shuffle: true,
    question: 'Which would I give up first for an extra hour of sex each week?',
    options: ['A morning lie-in', 'An evening of television', 'A night out with friends', 'Time on my phone'],
    starter: 'Which would you give up tonight?',
  },
  {
    id: 'spi-181', category: 'spicy_18', topic: 'spi.birthday-promise', family: 'compatibility', format: 'choice', shuffle: true,
    question: 'For my birthday, which promise would I want from my partner in bed?',
    options: ['A whole night of being worshipped, in no hurry', 'A day in bed with the phones off and nowhere to be', 'A surprise they have planned, with no hints', 'Total control, mine to direct'],
  },
  // ---- masturbation (1) ----
  {
    id: 'spi-182', category: 'spicy_18', topic: 'spi.asked-mid-way', family: 'communication', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: asked for something halfway through sex and been given exactly what I wanted.',
    options: ['I have.', "I haven't."],
  },
  // ---- mutual-masturbation (1) ----
  {
    id: 'spi-183', category: 'spicy_18', topic: 'spi.five-minute-turns', family: 'mutual-masturbation', format: 'scenario', shuffle: false,
    title: 'Five-Minute Turns',
    description: 'Five minutes by the clock, hands only. One of you receives and has to stay still and quiet while the other does everything. Then the timer resets and the roles swap. The giver has the freedom, and the receiver has only the waiting.',
    question: 'How interested would I be in taking turns, five minutes each, hands only?',
    options: SCALE,
  },
  // ---- oral-sex (2) ----
  {
    id: 'spi-184', category: 'spicy_18', topic: 'spi.how-it-begins', family: 'oral-sex', format: 'scenario', shuffle: true,
    title: 'How It Begins',
    description: 'Between the undressing and the first contact there is a route, and the route sets the tone for everything after it. The same act can feel like a slow arrival or an abrupt one, depending only on how it starts.',
    question: 'How do I want oral sex to begin?',
    options: ['A slow trail down my body', 'A long tease through my underwear', 'Hands first, then the mouth', 'Straight to it, with no preamble'],
    starter: 'Which opening do we skip too often?',
  },
  {
    id: 'spi-185', category: 'spicy_18', topic: 'spi.signature-move', family: 'confidence', format: 'choice', shuffle: true,
    question: 'What is my signature move in bed?',
    options: ['A kiss that starts at the neck and takes its time', 'A look that holds until they give in', 'A whispered line I only use when I mean it', 'Hands that never seem to hurry'],
  },
  // ---- positions (2) ----
  {
    id: 'spi-186', category: 'spicy_18', topic: 'spi.the-keeper', family: 'positions', format: 'scenario', shuffle: true,
    title: 'The Keeper',
    description: 'Think of the position that would make your short list of keepers. It earned its place for a reason that has little to do with how it looks, and you can feel exactly why every time you land in it.',
    question: 'What makes a position a keeper for me?',
    options: ['Skin against skin from head to toe', 'How deeply it lets me feel them', 'The control it gives me over the pace', 'The view of my partner losing themselves'],
  },
  {
    id: 'spi-187', category: 'spicy_18', topic: 'spi.how-often-to-change', family: 'positions', format: 'choice', shuffle: true,
    question: 'Which change of position do I always want and never ask for?',
    options: ['Rolling over so I end up on top', 'Rolling over so my partner takes over', 'Slowing everything down halfway through', 'Moving to where we can see each other\'s faces'],
  },
  // ---- sex-toys (1) ----
  {
    id: 'spi-188', category: 'spicy_18', topic: 'spi.unseen-toy', family: 'sex-toys', format: 'black_box', shuffle: false,
    question: 'Would I use a toy my partner chose for me without my seeing it first?',
    options: ['Yes', 'No'],
  },
  // ---- orgasm (1) ----
  {
    id: 'spi-189', category: 'spicy_18', topic: 'spi.what-gets-me-there', family: 'orgasm', format: 'choice', shuffle: true,
    question: 'What does the most work on the way to an orgasm?',
    options: ['A long, slow build', 'One rhythm held steady', 'Words in my ear', 'Watching my partner enjoy it'],
  },
  // ---- power-exchange (2) ----
  {
    id: 'spi-190', category: 'spicy_18', topic: 'spi.lead-in-life-and-bed', family: 'power-exchange', format: 'choice', shuffle: true,
    question: 'Do I lead in bed the way I lead everywhere else?',
    options: ['Yes, I take charge everywhere', 'No, I lead outside and hand over in bed', 'No, I hold back outside and take charge in bed', 'Yes, I go along with things everywhere'],
  },
  {
    id: 'spi-191', category: 'spicy_18', topic: 'spi.role-swap', family: 'power-exchange', format: 'scenario', shuffle: false,
    title: 'Role Swap',
    description: 'The partner who normally plans everything takes instructions for one evening, and the one who normally follows is in charge. The swap is hardest on habits: which questions you stop asking, which decisions you stop making, and how quickly the old roles come back.',
    question: 'How appealing is swapping my usual role for an evening?',
    options: SCALE,
  },
  // ---- sensory (1) ----
  {
    id: 'spi-192', category: 'spicy_18', topic: 'spi.fabric-on-skin', family: 'sensory', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'Which fabric would I most want against bare skin?',
    options: ['Silk', 'Velvet', 'Crisp cool cotton', 'Warm wool'],
  },
  // ---- timing (1) ----
  {
    id: 'spi-193', category: 'spicy_18', topic: 'spi.where-it-goes-in-an-evening', family: 'timing', format: 'scenario', shuffle: true,
    title: 'Dropping Everything',
    description: 'An ordinary evening: a film half watched, dinner dishes still in the sink, an alarm already set for tomorrow. Then your partner does one small thing, and everything else stops mattering. Some things are worth abandoning a whole evening for.',
    question: 'What would it take to make me drop an ordinary evening and head straight to bed?',
    options: ['One sentence, said low in my ear', 'A hand on the back of my neck', 'Being told exactly what is planned', 'A look across the room'],
  },
  // ---- clothing (2) ----
  {
    id: 'spi-194', category: 'spicy_18', topic: 'spi.what-i-wear-to-feel-confident', family: 'clothing', format: 'choice', shuffle: true,
    question: 'What do I wear when I want to feel confident in bed?',
    options: ['Something new', 'Something old and familiar', 'Something that fits exactly', 'Nothing, I am best undressed'],
  },
  {
    id: 'spi-195', category: 'spicy_18', topic: 'spi.keeping-one-thing-on', family: 'clothing', format: 'choice', shuffle: true,
    question: 'Which item do I most often keep on when everything else comes off?',
    options: ['My socks, with no regrets', 'A necklace or a watch', 'Heels or boots', 'A shirt, unbuttoned', 'Nothing, everything goes'],
  },
];
