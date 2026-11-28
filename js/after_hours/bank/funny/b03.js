// FUNNY bank, batch 3 (ids 139-192). One authored entry per object; ids are stable and never reused.
// Families follow docs/AIRLOCK_TOPIC_PLAN.md (Funny section). The pilot (fun-001..030), batch 1 (fun-031..084) and batch 2 (fun-085..138) are frozen.
// 20 Never Have I Ever, 32 choice, 1 black box, 1 hold breath.
export const FUNNY_B03 = [
  // ---- disasters (2) ----
  {
    id: 'fun-139', category: 'funny', topic: 'fun.one-trip-shopping', family: 'disasters', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: refused to make a second trip with the shopping and dropped everything at the front door.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-140', category: 'funny', topic: 'fun.essential-left-at-home', family: 'disasters', format: 'choice', shuffle: true,
    question: 'Where am I when I realise I have left something essential at home?',
    options: ['Halfway down the road, too far to go back and too near to forgive myself', 'On the train, patting every pocket in slow motion', 'At the front desk, being asked for the exact thing', 'Nowhere, because I carry spares of everything in a bag the size of a small sofa'],
    starter: 'What is the most important thing you have ever left behind?',
  },
  // ---- social-awkwardness (1) ----
  {
    id: 'fun-141', category: 'funny', topic: 'fun.door-held-from-afar', family: 'social-awkwardness', format: 'hold_breath', shuffle: true, timerSeconds: 15,
    question: 'When a stranger holds a door open from a long way off, what do I do?',
    options: ['Break into an awkward jog that nobody asked for', 'Speed up slightly while staying strictly dignified', 'Wave a thank-you from afar and keep strolling', 'Study my phone so intently that nobody can expect me to hurry'],
  },
  // ---- tech (1) ----
  {
    id: 'fun-142', category: 'funny', topic: 'fun.smart-device-rebellion', family: 'tech', format: 'choice', shuffle: true,
    question: 'Which smart device would be the first in my home to turn against me?',
    options: ['The speaker that answers a question nobody asked', 'The doorbell that sends an alert about a passing leaf', 'The light that comes on at three in the morning to check on me', 'The thermostat that has developed views about my schedule'],
    starter: 'Which of yours has already started?',
  },
  // ---- internet (2) ----
  {
    id: 'fun-143', category: 'funny', topic: 'fun.funnier-reviews', family: 'internet', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: bought something because the reviews were funnier than the product.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-144', category: 'funny', topic: 'fun.cookie-banner', family: 'internet', format: 'choice', shuffle: true,
    question: 'How do I treat a website that asks me to accept cookies?',
    options: ['Clicking whatever makes it disappear fastest', 'Reading every option as though there is an exam afterwards', 'Closing the page and calling it a boycott', "Pressing 'accept all' and hoping I have not agreed to anything important"],
  },
  // ---- food (3) ----
  {
    id: 'fun-145', category: 'funny', topic: 'fun.eating-from-the-pan', family: 'food', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: eaten dinner straight from the pan and called it tasting.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-146', category: 'funny', topic: 'fun.leftover-takeaway', family: 'food', format: 'choice', shuffle: true,
    question: 'How long does leftover takeaway last in my fridge?',
    options: ['Until midnight, when I eat it cold and standing up', 'Four days, during which I keep promising it a reunion', 'Until I open the lid, close it again and order something fresh', 'Long enough for the container to become part of the furniture'],
  },
  {
    id: 'fun-147', category: 'funny', topic: 'fun.takeaway-who-orders', family: 'food', format: 'choice', shuffle: true,
    question: "When everyone says 'I don't mind', who ends up ordering for the table?",
    options: ['Me, followed by a review of my choices', "Whoever said 'I don't mind' and then has opinions about every dish", "Whoever's phone has the app open, without discussion", 'Nobody, until everyone is hungry enough to vote'],
    starter: 'Who always ends up in charge of the food?',
  },
  // ---- shopping (2) ----
  {
    id: 'fun-148', category: 'funny', topic: 'fun.squeaky-trolley', family: 'shopping', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: kept a trolley with a squeaky wheel all the way round rather than admit I had chosen badly.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-149', category: 'funny', topic: 'fun.up-to-seventy-off', family: 'shopping', format: 'choice', shuffle: true,
    question: "A sign promises 'up to seventy per cent off'. Which item do I actually find?",
    options: ['A single sock, reduced by exactly seventy per cent', 'A coat in a colour nobody asked for', 'Everything I wanted, still at full price, tucked at the back', 'A queue, which I join before finding out what it is for'],
  },
  // ---- travel (2) ----
  {
    id: 'fun-150', category: 'funny', topic: 'fun.wrong-suitcase', family: 'travel', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: lifted a suitcase off the carousel with total conviction and then found it was not mine.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-151', category: 'funny', topic: 'fun.airport-arrival', family: 'travel', format: 'choice', shuffle: true,
    question: 'Which version of me arrives at the airport?',
    options: ['The one who is three hours early and has read every sign twice', 'The one jogging towards the gate with a passport held aloft', 'The one who is on time and now worries it is the wrong day', 'The one with a neck pillow, nine snacks and no charger'],
  },
  // ---- pets (2) ----
  {
    id: 'fun-152', category: 'funny', topic: 'fun.naming-a-garden-bird', family: 'pets', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: named a bird in the garden and felt hurt when it stopped visiting.',
    options: ['I have.', "I haven't."],
    starter: 'What did you call it?',
  },
  {
    id: 'fun-153', category: 'funny', topic: 'fun.borrowed-dog-walk', family: 'pets', format: 'choice', shuffle: true,
    question: "If I borrowed a friend's dog for a walk, what would it do to me within five minutes?",
    options: ['Drag me towards something it has found in a hedge', 'Stop dead at a lamp-post and refuse to discuss it', 'Greet every passer-by while I apologise to each one', 'Lead me home by the shortest route, having decided the walk is over'],
  },
  // ---- dating (2) ----
  {
    id: 'fun-154', category: 'funny', topic: 'fun.joke-met-silence', family: 'dating', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: prepared a joke for a date and delivered it to a very polite silence.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-155', category: 'funny', topic: 'fun.arriving-far-too-early', family: 'dating', format: 'choice', shuffle: true,
    question: 'Where do I wait when I arrive far too early for a date?',
    options: ['Walking round the block until the exact minute', 'Outside, reading the menu in the window as if it might change', 'Inside, at the table, absorbed in my phone like a very busy person', 'Behind a pillar, watching the door like a retired spy'],
    starter: 'What is the earliest you have ever arrived for anything?',
  },
  // ---- household (2) ----
  {
    id: 'fun-156', category: 'funny', topic: 'fun.chirping-smoke-alarm', family: 'household', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: ignored a chirping smoke alarm for days in the hope that it would sort itself out.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-157', category: 'funny', topic: 'fun.odd-sock-fate', family: 'household', format: 'choice', shuffle: true,
    question: 'Which fate awaits the odd sock when its partner disappears?',
    options: ['A drawer, kept in case the partner returns', 'My foot, beside a different odd sock, as a deliberate style', 'The radiator, where it waits for a miracle', 'The bin, with a brief apology'],
  },
  // ---- work (2) ----
  {
    id: 'fun-158', category: 'funny', topic: 'fun.reply-all', family: 'work', format: 'nhie', shuffle: false,
    question: "Never Have I Ever: pressed 'reply all' and spent the next minute watching the room for a reaction.",
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-159', category: 'funny', topic: 'fun.manager-message', family: 'work', format: 'choice', shuffle: true,
    question: 'Which message from my manager makes my stomach drop?',
    options: ["'Do you have five minutes?' with no further information", 'A meeting invitation with no title and no agenda', "'Can we have a quick word?' sent at ten to five", "A single 'Noted' in reply to my long, careful email"],
  },
  // ---- arguments (2) ----
  {
    id: 'fun-160', category: 'funny', topic: 'fun.argument-next-room', family: 'arguments', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: carried on an argument by message with someone sitting in the next room.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-161', category: 'funny', topic: 'fun.argument-ending-phrase', family: 'arguments', format: 'choice', shuffle: true,
    question: 'Which phrase has ended more of my arguments than any evidence ever has?',
    options: ["'Fine', said in a very particular tone", "'If you say so'", "'Can we not do this now?'", "'I'm not arguing, I'm explaining'"],
  },
  // ---- childhood (2) ----
  {
    id: 'fun-162', category: 'funny', topic: 'fun.hide-and-seek-forgotten', family: 'childhood', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: hidden so well during hide and seek that everyone forgot about me and went in for tea.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-163', category: 'funny', topic: 'fun.school-full-name', family: 'childhood', format: 'choice', shuffle: true,
    question: 'Who could stop me in my tracks at school just by saying my full name?',
    options: ['The head teacher, from the far end of a corridor', 'A dinner lady with a ladle and a long memory', 'The caretaker, standing beside the one door I needed', 'A form tutor who paused for effect before the surname'],
    starter: 'Which teacher still gives you a flicker of guilt?',
  },
  // ---- embarrassing (2) ----
  {
    id: 'fun-164', category: 'funny', topic: 'fun.laughed-at-sad-news', family: 'embarrassing', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: laughed along with a story I had not properly heard and then found out it was not a funny one.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-165', category: 'funny', topic: 'fun.dropped-tray', family: 'embarrassing', format: 'choice', shuffle: true,
    question: 'After I drop a full tray in a silent café, how do I react?',
    options: ['Looking behind me for whoever is responsible', 'Collecting everything at speed while avoiding all eye contact', "Saying 'I'm fine' to a room that did not ask", 'Leaving the café and the area without the tea'],
  },
  // ---- overconfidence (2) ----
  {
    id: 'fun-166', category: 'funny', topic: 'fun.own-fringe-trim', family: 'overconfidence', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: trimmed my own fringe and regretted it within seconds.',
    options: ['I have.', "I haven't."],
    starter: 'What is the worst haircut you have given yourself?',
  },
  {
    id: 'fun-167', category: 'funny', topic: 'fun.overrated-skill', family: 'overconfidence', format: 'choice', shuffle: true,
    question: 'Which skill do I rate far higher than the evidence supports?',
    options: ['Choosing a ripe melon by tapping it and looking wise', 'Reading a map the wrong way up with total authority', 'Estimating how many people a lasagne will feed', 'Judging how long a journey will take, then adding no time at all'],
  },
  // ---- hypotheticals (2) ----
  {
    id: 'fun-168', category: 'funny', topic: 'fun.documentary-trailer', family: 'hypotheticals', format: 'choice', shuffle: true,
    question: 'If a documentary crew followed me for a week, which scene would make the trailer?',
    options: ['A short, one-sided argument with an automatic door', 'A long explanation delivered to a pet, with hand gestures', 'A whispered pep talk for a jar that will not open', 'Some very long laughter at my own phone, in public'],
    starter: 'Which scene from your week would they use?',
  },
  {
    id: 'fun-169', category: 'funny', topic: 'fun.lifetime-medal', family: 'hypotheticals', format: 'choice', shuffle: true,
    question: 'For which tiny lifetime achievement would I be given a medal?',
    options: ['Most creative use of the snooze button', "Most convincing 'ah, right' in a conversation I was not following", 'Longest friendship kept alive entirely by promises to meet up', 'Bravest attempt at pronouncing a menu item I had only ever read'],
    starter: 'What would yours say on it?',
  },
  // ---- procrastination (1) ----
  {
    id: 'fun-170', category: 'funny', topic: 'fun.choosing-a-font', family: 'procrastination', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: spent an hour choosing a font for a document I had not started writing.',
    options: ['I have.', "I haven't."],
  },
  // ---- preferences (2) ----
  {
    id: 'fun-171', category: 'funny', topic: 'fun.plate-rules', family: 'preferences', format: 'choice', shuffle: true,
    question: 'On my plate, which food must be kept well away from the rest?',
    options: ['Peas, which are not to meet anything', 'Gravy, which is allowed one designated area', 'Beans, which are a danger to chips', 'Anything wet, near anything crunchy'],
    starter: 'What is your plate rule?',
  },
  {
    id: 'fun-172', category: 'funny', topic: 'fun.folding-method', family: 'preferences', format: 'choice', shuffle: true,
    question: 'Which thing do I fold using a method I cannot justify?',
    options: ['Towels, in thirds, with the label tucked in', 'A fitted sheet, which I roll up and call folded', 'Carrier bags, into a tiny triangle, for a purpose I have forgotten', 'T-shirts, into a rectangle I once saw demonstrated'],
  },
  // ---- confessions (2) ----
  {
    id: 'fun-173', category: 'funny', topic: 'fun.relief-plan-cancelled', family: 'confessions', format: 'nhie', shuffle: false,
    question: "Never Have I Ever: typed 'oh no, what a shame!' to a cancelled plan while already getting into my pyjamas.",
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-174', category: 'funny', topic: 'fun.rehearse-booking-call', family: 'confessions', format: 'black_box', shuffle: false,
    question: 'Would you rehearse your lines out loud before ringing someone to book an appointment?',
    options: ['Yes', 'No'],
  },
  // ---- crew-incidents (6) ----
  {
    id: 'fun-175', category: 'funny', topic: 'fun.ai-privacy-request', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: "If I asked the ship's AI for some privacy, how would it respond?",
    options: ['Of course. I will only monitor the corridor outside your door', 'Privacy granted for four minutes. Please make them count', 'Certainly. I will stop announcing your heart rate to the room', 'Understood. May I ask why? It is for the log'],
  },
  {
    id: 'fun-176', category: 'funny', topic: 'fun.unknown-warning-light', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'A warning light nobody has seen before flashes on. What is my first move?',
    options: ["Saying 'that has always done that' in a very steady voice", 'Asking which colour is the bad one', 'Photographing it for the log, mainly to feel useful', 'Standing next to it with a competent expression'],
  },
  {
    id: 'fun-177', category: 'funny', topic: 'fun.ration-pack-longing', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'After three months of ration packs, which food would bring me close to tears?',
    options: ['A real tomato, shared five ways with great ceremony', 'Anything that crunches loudly in a quiet room', 'Toast, which I would describe as a miracle', 'A sandwich with two different fillings'],
    starter: 'What would be your first proper meal?',
  },
  {
    id: 'fun-178', category: 'funny', topic: 'fun.ai-introduces-me', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: "How would the ship's AI introduce me to a visiting crew?",
    options: ["'This is our most cheerful member, who has been asked not to touch anything'", "'This is the reason we have a visitors' procedure'", "'This one named the engine and will not discuss it'", "'Please do not bring up the incident with the hatch'"],
  },
  {
    id: 'fun-179', category: 'funny', topic: 'fun.broke-something-small', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'When I break something small, how does the rest of the crew find out?',
    options: ['A confession buried in the middle of a very long update', 'The AI reading it out at breakfast, with timestamps', "A strip of tape marked 'fine' stuck over the damage", "A long silence at dinner, ended by someone saying 'right'"],
  },
  {
    id: 'fun-180', category: 'funny', topic: 'fun.crew-house-rule', family: 'crew-incidents', format: 'choice', shuffle: true,
    question: 'Which house rule would I propose at the first crew meeting?',
    options: ['A no-talking rule until everyone has had a hot drink', 'A daily quiet hour, with the definition decided by me', 'A personal shelf for everyone, with penalties for trespassing', "A ban on the phrase 'just so we're clear'"],
    starter: 'Which rule would you break first?',
  },
  // ---- sleep (2) ----
  {
    id: 'fun-181', category: 'funny', topic: 'fun.cool-side-of-pillow', family: 'sleep', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: turned my pillow over to find the cool side and felt briefly like a genius.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-182', category: 'funny', topic: 'fun.just-one-more-episode', family: 'sleep', format: 'choice', shuffle: true,
    question: "How many episodes does 'just one more' actually mean?",
    options: ['Three, and a fourth to find out whether the third was a cliffhanger', 'One, followed by another because the last one ended on a look', 'Until the television asks if I am still watching and I say nothing', 'Precisely one, followed by an hour of lying awake wanting another'],
  },
  // ---- driving (1) ----
  {
    id: 'fun-183', category: 'funny', topic: 'fun.finishing-the-song-in-the-car', family: 'driving', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: stayed in a parked car to finish a song after I had already arrived.',
    options: ['I have.', "I haven't."],
    starter: 'Which song has kept you in the car the longest?',
  },
  // ---- cooking (2) ----
  {
    id: 'fun-184', category: 'funny', topic: 'fun.shop-bought-as-homemade', family: 'cooking', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: moved shop-bought food into my own dish and let people assume I had made it.',
    options: ['I have.', "I haven't."],
  },
  {
    id: 'fun-185', category: 'funny', topic: 'fun.ambitious-gadget', family: 'cooking', format: 'choice', shuffle: true,
    question: 'The most ambitious gadget in my kitchen was used exactly once. What is it?',
    options: ['A bread maker, whose one loaf is still mentioned at parties', 'A juicer that took longer to clean than the juice took to drink', 'A pasta machine, now holding up a shelf', 'A fondue set, which exists mainly as a threat'],
    starter: 'What is in your cupboard that you swore you would use?',
  },
  // ---- gifts (1) ----
  {
    id: 'fun-186', category: 'funny', topic: 'fun.gift-wrapping', family: 'gifts', format: 'choice', shuffle: true,
    question: 'How would the recipient describe my gift wrapping?',
    options: ['Structurally sound and impossible to open', 'Two sheets of paper held together by confidence', 'Beautiful on three sides', 'The shop bag, with a bow on it'],
  },
  // ---- performing (1) ----
  {
    id: 'fun-187', category: 'funny', topic: 'fun.singing-in-a-shop', family: 'performing', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: sung along to a song in a shop and realised the staff could hear every word.',
    options: ['I have.', "I haven't."],
  },
  // ---- gym (1) ----
  {
    id: 'fun-188', category: 'funny', topic: 'fun.anyone-new-today', family: 'gym', format: 'choice', shuffle: true,
    question: 'When the instructor asks whether anyone is new today, what do I do?',
    options: ['Standing behind the tallest person in the room', 'Raising a hand and regretting it at once', 'Adjusting my mat until the moment passes', 'Leaving to fill my water bottle and not coming back'],
  },
  // ---- weather (1) ----
  {
    id: 'fun-189', category: 'funny', topic: 'fun.heatwave-clothing', family: 'weather', format: 'choice', shuffle: true,
    question: 'In a heatwave, which item of clothing would I refuse to give up?',
    options: ['Jeans, in case something happens', 'A jumper tied round my waist for emergencies', 'Black clothing, because it is what I own', 'A coat that I carry all day and never wear'],
  },
  // ---- queueing (1) ----
  {
    id: 'fun-190', category: 'funny', topic: 'fun.hold-music', family: 'queueing', format: 'choice', shuffle: true,
    question: 'How do I handle forty minutes on hold with the same tune?',
    options: ['Developing a personal relationship with the opening bars', 'Switching to speaker, doing the washing-up and missing the human when it arrives', "Saying 'hello?' every time the tune changes key", 'Revising my opinion of the company every four minutes'],
    starter: 'What is the longest you have waited on hold?',
  },
  // ---- mornings (1) ----
  {
    id: 'fun-191', category: 'funny', topic: 'fun.wrong-tube-toothbrush', family: 'mornings', format: 'nhie', shuffle: false,
    question: 'Never Have I Ever: squeezed the wrong tube onto my toothbrush before I was properly awake.',
    options: ['I have.', "I haven't."],
  },
  // ---- misheard (1) ----
  {
    id: 'fun-192', category: 'funny', topic: 'fun.third-time-repeat', family: 'misheard', format: 'choice', shuffle: true,
    question: 'After asking someone to repeat themselves twice, what do I do the third time?',
    options: ['Agreeing with great conviction', "Saying 'yes' to whatever the question was", 'Leaning closer in case the problem is distance', 'Laughing, in case it was a joke'],
  },
];
