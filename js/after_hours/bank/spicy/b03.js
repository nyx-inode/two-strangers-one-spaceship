// SPICY 18+ bank, batch 3 (ids 141-195). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md (Spicy 18+ section). The pilot (spi-001..030), batch 1 and batch 2 are frozen.
// 23 scenario, 24 choice, 6 Never Have I Ever, 1 hold breath, 1 black box (Yes/No only; mutual reveal).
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
    question: 'Do I have a physical type?',
    options: ['Yes, and I keep choosing it', 'I had one until someone broke the pattern', 'No, it is always one specific person', 'My type is a feeling, not a look'],
  },
  {
    id: 'spi-145', category: 'spicy_18', topic: 'spi.sure-or-flustered', family: 'attraction', format: 'choice', shuffle: true,
    question: 'In someone I want, which is more attractive: total confidence or visible nerves?',
    options: ['Total confidence, they know what they are doing', 'Confidence that slips when I get close', 'Nerves they cannot quite hide', 'Nerves, but they go ahead anyway'],
  },
  {
    id: 'spi-146', category: 'spicy_18', topic: 'spi.before-we-met', family: 'attraction', format: 'scenario', shuffle: true,
    title: 'Before We Met',
    description: 'Before two people meet there is already something to go on: a photograph, a voice, a handful of messages. Attraction can start at any of them, long before anyone is in the same room, and it does not always survive the introduction.',
    question: 'What first made me want someone I had not yet met?',
    options: ['A photograph', 'A voice', 'The way they wrote', 'A friend\'s description of them'],
  },
  // ---- initiation (2) ----
  {
    id: 'spi-147', category: 'spicy_18', topic: 'spi.woken-for-sex', family: 'initiation', format: 'scenario', shuffle: false,
    title: 'Woken Up to It',
    description: 'Half asleep, in the dark, to a hand on your hip, a warm mouth at your shoulder and a slow press against your back. Nothing has been said and there is no hurry. The start of it belongs to someone else, and you are not yet fully awake.',
    question: 'How appealing is being woken up for sex?',
    options: SCALE,
  },
  {
    id: 'spi-148', category: 'spicy_18', topic: 'spi.how-to-be-asked', family: 'initiation', format: 'choice', shuffle: true,
    question: 'Which way of being asked for sex works best on me?',
    options: ['A plain question', 'A hand and a look, no words', 'A hint I could ignore if I wanted to', 'A proposal with a time attached'],
    starter: 'How would you ask me, if you could only pick one way?',
  },
  // ---- anticipation (3) ----
  {
    id: 'spi-149', category: 'spicy_18', topic: 'spi.leaving-the-day-behind', family: 'anticipation', format: 'scenario', shuffle: true,
    title: 'Leaving the Day Behind',
    description: 'It is gone eight, the laptop has only just shut, and the evening was supposed to end in bed. Your head is still in the inbox. Between a long day and wanting anything at all there is a gap, and something has to get you across it.',
    question: 'What gets me from work mode into the mood?',
    options: ['A shower and a change of clothes', 'A walk or a workout', 'My phone out of the room', 'My partner\'s hands before I have finished thinking', 'The last chore taken off my plate'],
  },
  {
    id: 'spi-150', category: 'spicy_18', topic: 'spi.thinking-about-it', family: 'anticipation', format: 'black_box', shuffle: false,
    question: 'Have I been thinking about sex with my partner more than usual this week?',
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
    id: 'spi-156', category: 'spicy_18', topic: 'spi.the-safe-house', family: 'roleplay', format: 'scenario', shuffle: true,
    title: 'The Safe House',
    description: 'Two agents in a borrowed flat, waiting for a message that will not arrive until morning. The curtains stay closed, the phone stays face down, and the long hours of waiting turn the cover story into something neither of them can keep up.',
    question: 'Which agent would I be in the safe house?',
    options: ['The calm one who has done this before', 'The restless one who cannot sit still', 'The one who finally says what the cover story is hiding', 'The one who keeps checking the window'],
    starter: 'What is my cover name?',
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
    id: 'spi-158', category: 'spicy_18', topic: 'spi.the-debrief', family: 'communication', format: 'scenario', shuffle: true,
    title: 'The Debrief',
    description: 'A night that did not go well: the rhythm was off, the mood slipped, something fell flat. Talking about it is awkward at any hour, and the timing decides how much of it can actually be said.',
    question: 'When would I want to talk about a night that went wrong?',
    options: ['Straight away, still in bed', 'The next morning, over coffee', 'By text, once the day is under way', 'Never in words, I would rather fix it next time'],
  },
  {
    id: 'spi-159', category: 'spicy_18', topic: 'spi.friends-and-our-sex-life', family: 'communication', format: 'choice', shuffle: true,
    question: 'How much of my sex life do I share with friends?',
    options: ['None, it stays between us', 'Hints that only my partner would catch', 'Stories with the details left out', 'Nearly all of it'],
  },
  {
    id: 'spi-160', category: 'spicy_18', topic: 'spi.not-that-one', family: 'communication', format: 'scenario', shuffle: true,
    title: 'Not That One',
    description: 'Your partner suggests something you have no interest in. The reply is usually decided in a second, and it shapes whether the next suggestion ever gets made. Tone, timing and what you offer in its place all count.',
    question: 'What do I say when my partner suggests something I have no interest in?',
    options: ['A clear no and a different idea in its place', 'Not yet, and a question about why it appeals', 'A laugh, then a plain no', 'A pause, and a longer conversation later'],
  },
  // ---- long-distance (3) ----
  {
    id: 'spi-161', category: 'spicy_18', topic: 'spi.eight-hours-apart', family: 'long-distance', format: 'scenario', shuffle: true,
    title: 'Eight Hours Apart',
    description: 'Your partner is eight hours ahead, so every call lands at somebody\'s odd hour: the end of their night or the start of your morning. How badly you want the call decides which hour you give up.',
    question: 'Which hour would I give up for a call?',
    options: ['Before dawn, still half asleep', 'A lunch break with ten minutes to spare', 'Midnight, with the house quiet', 'A slow Sunday afternoon with nothing else on'],
    starter: 'Which hour have you already given up for me?',
  },
  {
    id: 'spi-162', category: 'spicy_18', topic: 'spi.the-photo', family: 'long-distance', format: 'scenario', shuffle: true,
    title: 'The Photo',
    description: 'A photo arrives that is meant for you alone. It is suggestive without being explicit, taken for a reason and sent without a caption. What it shows tells you how your partner wants to be seen.',
    question: 'Which kind of photo from my partner would I most like to get?',
    options: ['A mirror shot, half dressed', 'A fully clothed picture with an obvious message', 'A picture of them in something of mine', 'A selfie taken the moment they wake'],
  },
  {
    id: 'spi-163', category: 'spicy_18', topic: 'spi.call-froze', family: 'long-distance', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: had a video call freeze at the worst possible moment.',
    options: ['I have.', "I haven't."],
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
    description: 'You both know. Nobody has said anything, and the weeks go by with looks that last a beat too long, a hand that brushes a sleeve and a lot of careful conversation about nothing. The tension is the evidence, and one of you will have to name it.',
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
    description: 'You planned the evening in detail, down to the running order. Then something went wrong in a small way, and then in a bigger one. The night became a story you tell later, with the worst part told first.',
    question: 'What wrecked my most carefully planned night?',
    options: ['The outfit giving out', 'Someone arriving early or phoning at the wrong moment', 'Something breaking under us', 'One of us falling asleep'],
    starter: 'Which of those has already happened to us?',
  },
  {
    id: 'spi-170', category: 'spicy_18', topic: 'spi.new-bedroom', family: 'experiences', format: 'choice', shuffle: true,
    question: 'In a new partner\'s bedroom, what do I look at first?',
    options: ['The bed and whatever is beside it', 'The bookshelf', 'The state of the sheets', 'The way out'],
    starter: 'What did you look at first in mine?',
  },
  // ---- novelty (2) ----
  {
    id: 'spi-171', category: 'spicy_18', topic: 'spi.where-ideas-come-from', family: 'novelty', format: 'scenario', shuffle: true,
    title: 'Where Ideas Come From',
    description: 'Nobody invents every idea from scratch. Something puts a thought in your head, and a few weeks later it turns up in the bedroom wearing a different name. Sooner or later you can usually trace it back to where it started.',
    question: 'Where do my new ideas about sex usually come from?',
    options: ['Something I read', 'Something I watched', 'A remark from a friend', 'My own head, usually at a bad moment'],
    starter: 'Where did the last one come from?',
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
    id: 'spi-176', category: 'spicy_18', topic: 'spi.reaction-to-new-ideas', family: 'change-over-time', format: 'choice', shuffle: true,
    question: 'How has my first reaction to a new idea in bed changed?',
    options: ['I agree to more than I used to', 'I turn down more than I used to', 'I ask more questions before deciding', 'I bring up more ideas of my own'],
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
    question: 'Which version of my partner is hardest to resist?',
    options: ['Just out of the shower', 'Just out of bed', 'Dressed for work', 'Dressed for a night out'],
  },
  {
    id: 'spi-179', category: 'spicy_18', topic: 'spi.small-habit', family: 'turn-ons', format: 'choice', shuffle: true,
    question: 'Which small habit of my partner\'s does more than it should?',
    options: ['Rolling up their sleeves', 'Humming while they concentrate', 'Pushing their hair back with one hand', 'Taking off their watch at the end of the day'],
  },
  // ---- compatibility (2) ----
  {
    id: 'spi-180', category: 'spicy_18', topic: 'spi.what-i-would-trade', family: 'compatibility', format: 'choice', shuffle: true,
    question: 'Which would I give up first for an extra hour of sex each week?',
    options: ['A morning lie-in', 'An evening of television', 'A night out with friends', 'Time on my phone'],
    starter: 'Which would you give up tonight?',
  },
  {
    id: 'spi-181', category: 'spicy_18', topic: 'spi.a-maybe', family: 'compatibility', format: 'scenario', shuffle: true,
    title: 'A Maybe',
    description: 'You suggest something and the answer is maybe. It is not a yes and it is not a no. What happens to a maybe afterwards depends on whoever asked, and on whether it ever gets mentioned again.',
    question: 'When my partner says maybe to my idea, what do I do?',
    options: ['Ask what would make it a yes', 'Park it and raise it again in a month', 'Treat it as a no and drop it', 'Offer a smaller version'],
    starter: 'Which of my ideas is still a maybe?',
  },
  // ---- masturbation (1) ----
  {
    id: 'spi-182', category: 'spicy_18', topic: 'spi.solo-time-of-day', family: 'masturbation', format: 'choice', shuffle: true,
    question: 'When does solo time usually happen for me?',
    options: ['First thing, before the day starts', 'In the shower', 'Late at night in bed', 'Whenever the place is empty'],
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
    id: 'spi-185', category: 'spicy_18', topic: 'spi.swapping-places', family: 'oral-sex', format: 'choice', shuffle: true,
    question: 'After one of us has received oral sex, when does the other\'s turn come?',
    options: ['Straight away, we swap places', 'After a break the same night', 'On another night, with the debt noted', 'We never keep count'],
  },
  // ---- positions (2) ----
  {
    id: 'spi-186', category: 'spicy_18', topic: 'spi.the-keeper', family: 'positions', format: 'scenario', shuffle: true,
    title: 'The Keeper',
    description: 'Think of the position you would put on a short list of keepers. It earned its place for a reason that has little to do with how it looks, and the reason is usually the first thing you would say if asked to defend it.',
    question: 'What makes a position a keeper for me?',
    options: ['It is easy on my body', 'It keeps us close', 'It gives me control of the pace', 'It gives me a good view of my partner'],
  },
  {
    id: 'spi-187', category: 'spicy_18', topic: 'spi.how-often-to-change', family: 'positions', format: 'choice', shuffle: true,
    question: 'How often do I want to change position in one night?',
    options: ['Not at all, one does the job', 'Once or twice', 'Often, I like the variety', 'Whenever the moment pulls us somewhere new'],
  },
  // ---- sex-toys (1) ----
  {
    id: 'spi-188', category: 'spicy_18', topic: 'spi.where-toys-live', family: 'sex-toys', format: 'choice', shuffle: true,
    question: 'Where do I keep my toys?',
    options: ['In the bedside drawer, within reach', 'In a locked box, out of sight', 'At the back of a wardrobe, in an old bag', 'On display, as nobody else\'s business'],
    starter: 'Where would you keep yours?',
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
    title: 'Where It Goes in an Evening',
    description: 'Most couples have a fixed order for an evening: home, dinner, clearing up, television, bed. Sex slips in somewhere along it, and the slot it takes changes everything around it. The order is rarely discussed, only inherited.',
    question: 'Where does sex go in my ideal evening?',
    options: ['Before dinner, with an appetite', 'After dinner, once everything is cleared away', 'Instead of dinner', 'Wherever it falls'],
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
