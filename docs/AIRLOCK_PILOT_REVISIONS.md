# AIRLOCK pilot revisions (editorial passes A and B)

BEFORE = the 120-card snapshot taken before any Pass A edit (`/tmp/airlock_pilot_before.json`, not committed). AFTER = the current bank in `js/after_hours/bank/`. Only cards whose title, description, question, options, topic, family or format changed are listed; unchanged ids are summarised per category. Compared programmatically by id.


## Infrastructure and restorations
- **Dedupe fix (Pass A).** The standard answer scales (interest scale, Never Have I Ever, Yes/No) are exported from `js/after_hours/scales.js`. `js/after_hours/dedupe.js` no longer treats cards that share a standard scale as duplicates or as semantically close; bespoke option sets must still be unique inside a category.
- **Benchmark restorations (Pass A).** Romantic, Deep and Funny benchmark questions and answers from the user's list were restored verbatim, including full stops (rom-001..008, dep-001..010, plus the rom-003 question).
- **Scenario length rule (Pass B).** `validate.js` now accepts 30-130 words for `spicy_18` scenario descriptions (`SCENARIO_WORDS`, `scenarioWordRange`); every other category keeps 60-120.

## Romantic (15 changed, 15 unchanged)

### rom-001

**Change:** Benchmark restoration: answers restored verbatim from the user's list.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | When we are sitting together relaxing, what physical connection style do I prefer? | When we are sitting together relaxing, what physical connection style do I prefer? |
| Options | 1. Arm wrapped around my waist<br>2. Side by side, arms and legs touching<br>3. Holding hands, fingers interlocked<br>4. Resting my head against your shoulder | 1. Your arm wrapped around my waist.<br>2. Sitting side by side with arms and legs touching.<br>3. Holding hands interlocked.<br>4. Resting my head against your shoulder. |

### rom-002

**Change:** Benchmark restoration: answers restored verbatim (full stops).

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | Which practical act of service from you feels most romantic? | Which practical act of service from you feels most romantic? |
| Options | 1. Helping me organize or research something overwhelming<br>2. Fixing or solving a frustrating problem for me<br>3. Preparing things ahead of time so I don't have to rush<br>4. Running an errand for me when my schedule is packed | 1. Helping me organize or research something overwhelming.<br>2. Fixing or solving a frustrating problem for me.<br>3. Preparing things ahead of time so I don't have to rush.<br>4. Running an errand for me when my schedule is packed. |

### rom-003

**Change:** Benchmark restoration: question and answers restored verbatim.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | Lying in bed together but neither ready to sleep, what would I enjoy most? | When we're lying in bed together but neither of us is ready to sleep, what would I enjoy most? |
| Options | 1. Talking about absolutely everything and nothing<br>2. Being held while we quietly scroll through our phones<br>3. Planning our next little adventure together<br>4. Laughing over ridiculous videos until we're exhausted | 1. Talking about absolutely everything and nothing.<br>2. Being held while we quietly scroll through our phones.<br>3. Planning our next little adventure together.<br>4. Laughing over ridiculous videos until we're exhausted. |

### rom-004

**Change:** Benchmark restoration: answers restored verbatim (full stops).

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | Which small gesture would make me feel especially loved when we're out together? | Which small gesture would make me feel especially loved when we're out together? |
| Options | 1. Reaching for my hand without thinking about it<br>2. Ordering something you know I would enjoy<br>3. Taking a candid photo of me when I'm happy<br>4. Checking whether I'm comfortable without making a big deal of it | 1. Reaching for my hand without thinking about it.<br>2. Ordering something you know I would enjoy.<br>3. Taking a candid photo of me when I'm happy.<br>4. Checking whether I'm comfortable without making a big deal of it. |

### rom-005

**Change:** Benchmark restoration: answers restored verbatim (full stops).

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | If I fell asleep on the sofa while we were watching something, what would I secretly find most romantic? | If I fell asleep on the sofa while we were watching something, what would I secretly find most romantic? |
| Options | 1. Covering me with a blanket and letting me sleep<br>2. Gently waking me so we can go to bed together<br>3. Staying beside me even after the show ends<br>4. Taking an adorable photo to tease me with later | 1. Covering me with a blanket and letting me sleep.<br>2. Gently waking me so we can go to bed together.<br>3. Staying beside me even after the show ends.<br>4. Taking an adorable photo to tease me with later. |

### rom-006

**Change:** Benchmark restoration: answers restored verbatim (full stops).

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | What kind of message from you would make me smile the most during a busy day? | What kind of message from you would make me smile the most during a busy day? |
| Options | 1. A photo of something that reminded you of me<br>2. A random declaration that you miss me<br>3. A ridiculous joke only we would understand<br>4. A message telling me you've taken care of something for me | 1. A photo of something that reminded you of me.<br>2. A random declaration that you miss me.<br>3. A ridiculous joke only we would understand.<br>4. A message telling me you've taken care of something for me. |

### rom-007

**Change:** Benchmark restoration: answers restored verbatim (full stops).

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | When we're travelling together, which moment would feel the most romantic to me? | When we're travelling together, which moment would feel the most romantic to me? |
| Options | 1. Waking up somewhere unfamiliar beside you<br>2. Finding a little restaurant by accident<br>3. Watching the sunset somewhere beautiful<br>4. Laughing together when our plans go completely wrong | 1. Waking up somewhere unfamiliar beside you.<br>2. Finding a little restaurant by accident.<br>3. Watching the sunset somewhere beautiful.<br>4. Laughing together when our plans go completely wrong. |

### rom-008

**Change:** Benchmark restoration: answers restored verbatim (full stops).

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | What would make me feel most special on my birthday? | What would make me feel most special on my birthday? |
| Options | 1. A carefully planned surprise based on my interests<br>2. A heartfelt letter I could keep forever<br>3. Spending the entire day together without distractions<br>4. Something thoughtful that proves you remember the little things I tell you | 1. A carefully planned surprise based on my interests.<br>2. A heartfelt letter I could keep forever.<br>3. Spending the entire day together without distractions.<br>4. Something thoughtful that proves you remember the little things I tell you. |

### rom-012

**Change:** Question reworded to a clearer "how would I want it to go" form; answers unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | After a long time apart, what would the first minute of seeing you feel best like to me? | After a long time apart, how would I want our first minute back together to go? |
| Options | 1. A long hug where neither of us lets go first<br>2. Running toward each other, very dramatically<br>3. A calm smile, like no time has passed<br>4. Talking over each other immediately | 1. A long hug where neither of us lets go first<br>2. Running toward each other, very dramatically<br>3. A calm smile, like no time has passed<br>4. Talking over each other immediately |

### rom-014

**Change:** Question reworded in plainer language; answers unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | When I'm feeling unwell, what care from you would feel most loving? | When I'm ill, what would make me feel most looked after by you? |
| Options | 1. Soup or snacks appearing without me asking<br>2. You staying on the sofa or on the call with me<br>3. Taking over everything on my to-do list<br>4. Silly distractions to make me laugh | 1. Soup or snacks appearing without me asking<br>2. You staying on the sofa or on the call with me<br>3. Taking over everything on my to-do list<br>4. Silly distractions to make me laugh |

### rom-015

**Change:** Question tightened; answers unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | Which quiet evening together sounds most perfect to me? | Which quiet evening together would I enjoy most? |
| Options | 1. Each reading, feet tangled together<br>2. Doing our own things in the same room, or on the same call<br>3. A puzzle or board game with hardly any talking<br>4. Ordering the same old favourite and not moving all night | 1. Each reading, feet tangled together<br>2. Doing our own things in the same room, or on the same call<br>3. A puzzle or board game with hardly any talking<br>4. Ordering the same old favourite and not moving all night |

### rom-018

**Change:** Answer choices rewritten so they are distinct and none is a generic compliment; question unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | Which kind of thank-you from you would make me feel truly noticed? | Which kind of thank-you from you would make me feel truly noticed? |
| Options | 1. Mentioning something I did that nobody else saw<br>2. Telling me how I made your day easier<br>3. Thanking me for something small and routine<br>4. Telling someone else how great I am while I'm listening | 1. Pointing out something I did that nobody else saw<br>2. Thanking me in front of people we both know<br>3. Quietly doing something for me in return<br>4. A note I could keep and reread |

### rom-019

**Change:** Question reworded and topic renamed because the concept moved from a "wobbly" moment to something weighing on my mind.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | If I'm feeling a bit wobbly about something, what reassurance from you works best? | When something is weighing on my mind, what reassurance from you helps most? |
| Options | 1. A big hug before you say anything<br>2. Reminding me of a time you were proud of me<br>3. A calm "we are okay" and a plan for later<br>4. Making me laugh until the worry shrinks | 1. A big hug before you say anything<br>2. Reminding me of a time you were proud of me<br>3. A calm "we are okay" and a plan for later<br>4. Making me laugh until the worry shrinks |
| Topic / family | rom.wobbly-day / reassurance | rom.worried-moment / reassurance |

### rom-022

**Change:** One answer reworded (the "after a stressful day" qualifier dropped); question unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | Which kind of surprise would delight me most on a completely random day? | Which kind of surprise would delight me most on a completely random day? |
| Options | 1. My favourite food turning up after a stressful day<br>2. A small gift chosen because it felt like me<br>3. A weekend plan with every detail already handled<br>4. A handwritten note tucked somewhere I would find it | 1. My favourite food turning up with no warning<br>2. A small gift chosen because it felt like me<br>3. A weekend plan with every detail already handled<br>4. A handwritten note tucked somewhere I would find it |

### rom-027

**Change:** Concept replaced: from a heavy workday to an unexpected flirtatious move (topic and family changed).

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | On a day when work is swallowing me whole, what would you do that I would remember? | Which unexpected move from you would make me blush the most? |
| Options | 1. Order my favourite dinner so I do not have to think<br>2. Send me a note saying I am doing better than I think<br>3. Leave me alone until I am ready, then check in<br>4. Plan something small for me to look forward to tonight | 1. A slow, deliberate look across a crowded room<br>2. Pulling me in for a kiss out of nowhere<br>3. A flirty text in the middle of my workday<br>4. Whispering something teasing in my ear when we're out |
| Topic / family | rom.heavy-workday / care | rom.unexpected-flirt / flirting |

**Unchanged in Romantic (15):** rom-009, rom-010, rom-011, rom-013, rom-016, rom-017, rom-020, rom-021, rom-023, rom-024, rom-025, rom-026, rom-028, rom-029, rom-030

## Deep (17 changed, 13 unchanged)

### dep-001

**Change:** Benchmark restoration: answers restored verbatim (full stops).

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | Which of these titles would I be most proud to hold? | Which of these titles would I be most proud to hold? |
| Options | 1. The reliable one<br>2. The hardworking one<br>3. The kind one<br>4. The visionary one | 1. The reliable one.<br>2. The hardworking one.<br>3. The kind one.<br>4. The visionary one. |

### dep-002

**Change:** Benchmark restoration: answers restored verbatim (full stops).

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | What type of environment makes me feel the most peaceful? | What type of environment makes me feel the most peaceful? |
| Options | 1. A quiet indoor space<br>2. A vibrant, bustling city<br>3. Surrounded by my favourite people<br>4. Somewhere deep in nature | 1. A quiet indoor space.<br>2. A vibrant, bustling city.<br>3. Surrounded by my favourite people.<br>4. Somewhere deep in nature. |

### dep-003

**Change:** Benchmark restoration: answers restored verbatim (full stops).

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | Which compliment feels the most shallow to me? | Which compliment feels the most shallow to me? |
| Options | 1. Generic praise that doesn't feel specific<br>2. Compliments on my social media posts<br>3. Compliments on my clothes or style<br>4. Compliments on my professional status | 1. Generic praise that doesn't feel specific.<br>2. Compliments on my social media posts.<br>3. Compliments on my clothes or style.<br>4. Compliments on my professional status. |

### dep-004

**Change:** Benchmark restoration: answers restored verbatim (full stops).

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | What makes our deep heart-to-heart conversations feel special? | What makes our deep heart-to-heart conversations feel special? |
| Options | 1. How often we end up laughing or cuddling mid-talk<br>2. The absolute zero-judgment space we've created<br>3. How deeply we listen to each other without phone distractions<br>4. How much lighter and closer I feel after we talk | 1. How often we end up laughing or cuddling mid-talk.<br>2. The absolute zero-judgment space we've created.<br>3. How deeply we listen to each other without phone distractions.<br>4. How much lighter and closer I feel after we talk. |

### dep-005

**Change:** Benchmark restoration: answers restored verbatim (full stops).

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | If you could meet a younger version of me, what would I most want you to understand about them? | If you could meet a younger version of me, what would I most want you to understand about them? |
| Options | 1. How hard they were trying, even when nobody noticed<br>2. How much they wanted to make everyone proud<br>3. How different their dreams were from mine today<br>4. How much they needed someone to believe in them | 1. How hard they were trying, even when nobody noticed.<br>2. How much they wanted to make everyone proud.<br>3. How different their dreams were from mine today.<br>4. How much they needed someone to believe in them. |

### dep-006

**Change:** Benchmark restoration: answers restored verbatim (full stops).

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | What is something I wish people would notice about me without me having to explain it? | What is something I wish people would notice about me without me having to explain it? |
| Options | 1. When I'm struggling even though I seem fine<br>2. How much effort I put into the things I care about<br>3. How deeply I remember the things people say to me<br>4. How much I appreciate being included | 1. When I'm struggling even though I seem fine.<br>2. How much effort I put into the things I care about.<br>3. How deeply I remember the things people say to me.<br>4. How much I appreciate being included. |

### dep-007

**Change:** Benchmark restoration: answers restored verbatim (full stops).

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | If I could relive one kind of moment from my childhood, what would I choose? | If I could relive one kind of moment from my childhood, what would I choose? |
| Options | 1. A family gathering when everyone was still together<br>2. A carefree day with my childhood friends<br>3. A moment when I felt especially proud of myself<br>4. An ordinary day before life became complicated | 1. A family gathering when everyone was still together.<br>2. A carefree day with my childhood friends.<br>3. A moment when I felt especially proud of myself.<br>4. An ordinary day before life became complicated. |

### dep-008

**Change:** Benchmark restoration: answers restored verbatim (full stops).

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | Which would hurt me the most coming from someone I love? | Which would hurt me the most coming from someone I love? |
| Options | 1. Finding out they didn't trust me<br>2. Realizing they had stopped making an effort<br>3. Discovering they had misunderstood me for a long time<br>4. Feeling like I could no longer be myself around them | 1. Finding out they didn't trust me.<br>2. Realizing they had stopped making an effort.<br>3. Discovering they had misunderstood me for a long time.<br>4. Feeling like I could no longer be myself around them. |

### dep-009

**Change:** Benchmark restoration: answers restored verbatim (full stops).

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | When I imagine growing older, what do I hope never changes about me? | When I imagine growing older, what do I hope never changes about me? |
| Options | 1. My curiosity about the world<br>2. My ability to laugh at ridiculous things<br>3. How deeply I care about the people I love<br>4. My willingness to try something new | 1. My curiosity about the world.<br>2. My ability to laugh at ridiculous things.<br>3. How deeply I care about the people I love.<br>4. My willingness to try something new. |

### dep-010

**Change:** Benchmark restoration: answers restored verbatim (full stops).

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | What would make me feel genuinely understood by another person? | What would make me feel genuinely understood by another person? |
| Options | 1. They remember things I've told them about my past<br>2. They notice when something is bothering me<br>3. They understand why certain things matter so much to me<br>4. I don't have to carefully explain every part of myself | 1. They remember things I've told them about my past.<br>2. They notice when something is bothering me.<br>3. They understand why certain things matter so much to me.<br>4. I don't have to carefully explain every part of myself. |

### dep-012

**Change:** Question widened to routines and traditions (family or self-started); answers rewritten; topic renamed.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | Which family habit would I happily keep forever? | Which routine or tradition, from my family or one I started myself, would I happily keep for life? |
| Options | 1. Big loud meals where everyone talks at once<br>2. Phone calls just to check in<br>3. Teasing each other with the same old jokes<br>4. Quiet time spent together in the same room | 1. Big loud meals where everyone talks at once<br>2. A regular call or message just to check in<br>3. A joke that has been running for years<br>4. A quiet ritual, like a walk or a hot drink at the same time each day |
| Topic / family | dep.family-habit / family | dep.keep-tradition / traditions |

### dep-019

**Change:** Question refocused on one specific moment someone made me feel loved; answers rewritten as concrete actions.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | When I picture being truly loved, what does it look like? | Thinking of a time someone made me feel completely loved, what did they do? |
| Options | 1. Being chosen again and again, even on bad days<br>2. Being known completely and still adored<br>3. Being cheered on while I chase my wildest ideas<br>4. Being free to be silly and soft and strong | 1. They showed up when I had not asked them to<br>2. They said something I still remember<br>3. They stayed with me through my worst day<br>4. They gave me their full attention, with no phone and no hurry |

### dep-022

**Change:** Answer set rewritten (two answers replaced, order changed); question unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | What do people often assume about me that isn't true? | What do people often assume about me that isn't true? |
| Options | 1. That I'm calmer than I feel<br>2. That I'm more confident than I am<br>3. That I don't need any help<br>4. That I'm shy | 1. That I'm shy<br>2. That I'm always serious<br>3. That I have everything planned out<br>4. That I'm calmer than I feel |

### dep-023

**Change:** Concept changed from "feeling safe" to a new place becoming home; answers rewritten; topic renamed.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | What makes a place or a person feel safe to me? | What turns a new place into somewhere I feel at home? |
| Options | 1. Nobody rushing me to explain myself<br>2. Familiar smells and sounds<br>3. Being able to laugh at myself<br>4. Knowing they would tell me if something was wrong | 1. My own things dotted around<br>2. A familiar smell or sound<br>3. A favourite spot to sit that is clearly mine<br>4. A neighbour or local who greets me by name |
| Topic / family | dep.feeling-safe / safety | dep.feeling-at-home / home |

### dep-027

**Change:** One answer replaced with a more specific trait; question unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | Which strength do I quietly rely on the most when life gets hard? | Which strength do I quietly rely on the most when life gets hard? |
| Options | 1. My sense of humour<br>2. My stubbornness<br>3. My ability to stay calm<br>4. My people, because I let them in | 1. My sense of humour<br>2. My stubbornness<br>3. My ability to stay calm<br>4. My willingness to ask for help |

### dep-028

**Change:** Concept changed to small, ordinary things that mean more to me than to most people; answers rewritten; topic renamed.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | What small thing reliably makes me feel like life is good? | Which small, ordinary thing means far more to me than it would to most people? |
| Options | 1. Music at exactly the right moment<br>2. The first sip of something warm<br>3. Sunshine on my face<br>4. A message from someone who gets me | 1. An old object that belonged to someone I love<br>2. A message or note I have kept for years<br>3. A little routine I have had since childhood<br>4. A song tied to one particular time in my life |
| Topic / family | dep.small-joy / joy | dep.quietly-precious / keepsakes |

### dep-030

**Change:** Question widened from "who" to "who or what"; answers unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | Who shaped the way I see the world the most? | Who or what shaped the way I see the world the most? |
| Options | 1. A parent or relative<br>2. A teacher or mentor<br>3. A friend I met by chance<br>4. A book, film or song that changed me | 1. A parent or relative<br>2. A teacher or mentor<br>3. A friend I met by chance<br>4. A book, film or song that changed me |

**Unchanged in Deep (13):** dep-011, dep-013, dep-014, dep-015, dep-016, dep-017, dep-018, dep-020, dep-021, dep-024, dep-025, dep-026, dep-029

## Funny (2 changed, 28 unchanged)

### fun-025

**Change:** Question tightened; answers rewritten as sharper, more specific jokes.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | What am I most likely to do on a day I only went to the gym out of guilt? | What would I most likely do on a day I only went to the gym out of guilt? |
| Options | 1. Spend ten minutes choosing the right playlist<br>2. Walk slowly on a treadmill while judging everyone else's form<br>3. Do one impressive set and then leave<br>4. Stretch beside the equipment someone actually needs | 1. Spend ten minutes choosing a playlist and call it the warm-up<br>2. Hold on to the treadmill rails like it might throw me off<br>3. Do one set, take a mirror selfie and leave<br>4. Stretch in the corner until I can leave with dignity |

### fun-028

**Change:** Question kept verbatim; answers rewritten as entries from the ship AI's report.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | choice |
| Question | If our spaceship's AI published a report about my daily habits, what would be its biggest complaint? | If our spaceship's AI published a report about my daily habits, what would be its biggest complaint? |
| Options | 1. Excessive snack consumption<br>2. Ignoring instructions<br>3. Unnecessary naps<br>4. Starting tasks and getting distracted | 1. Snack inventory depleted again, with no remorse recorded<br>2. Instructions were read, understood and ignored with total confidence<br>3. Eleven unscheduled naps logged, three of them mid-sentence<br>4. Started seven tasks, finished none and described this as multitasking |

**Unchanged in Funny (28):** fun-001, fun-002, fun-003, fun-004, fun-005, fun-006, fun-007, fun-008, fun-009, fun-010, fun-011, fun-012, fun-013, fun-014, fun-015, fun-016, fun-017, fun-018, fun-019, fun-020, fun-021, fun-022, fun-023, fun-024, fun-026, fun-027, fun-029, fun-030

## Spicy 18+ (23 changed, 7 unchanged)

### spi-001 - Being Watched

**Change:** Reassurance and "interest varies" framing removed; description cut to the setup. Question and scale unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | scenario |
| Title | Being Watched | Being Watched |
| Description | Some people find that masturbating while a partner watches adds something solo sessions lack. It can be a way of showing a partner exactly what feels good, and being the focus of their attention can be exciting in itself. For others it feels too exposed or self-conscious, and the appeal never arrives. It can happen in the same room or over a video call, and the watcher may stay still or join in later. Interest varies widely, and being curious about it without ever having tried is completely normal. *(89 words)* | Masturbating while your partner watches, in the same room or over a video call. The watcher can stay still and quiet, or join in partway through. Either way, one of you is on display and the other is paying close attention. *(41 words)* |
| Question | How interested would I be in being watched by my partner during masturbation? | How interested would I be in being watched by my partner during masturbation? |
| Options | 1. Love this!<br>2. Interested, but I'm a little shy about it.<br>3. Curious — I would consider trying it.<br>4. Maybe, under the right circumstances.<br>5. Definitely not my thing. | 1. Love this!<br>2. Interested, but I'm a little shy about it.<br>3. Curious — I would consider trying it.<br>4. Maybe, under the right circumstances.<br>5. Definitely not my thing. |

### spi-002 - Edging

**Change:** Outcome claims about orgasms removed; description tightened to the mechanic and the shared signalling. Question and scale unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | scenario |
| Title | Edging | Edging |
| Description | Edging means bringing yourself or a partner close to orgasm, easing off just before it happens, and repeating that cycle before finally allowing release. People who enjoy it often describe stronger, longer orgasms and a sharper awareness of their own arousal. Some like to do it alone, some like a partner to control the timing, and some find the waiting more frustrating than fun. It takes patience and clear signals about where the edge is. Plenty of people are curious without having tried it, and others know right away it is not for them. *(94 words)* | Bring one partner close to orgasm, ease off at the last moment, and repeat. Either of you can control the timing, and the one on the edge has to signal how close it is. The wait is the whole game. *(40 words)* |
| Question | How appealing is edging to me as a partnered sexual experience? | How appealing is edging to me as a partnered sexual experience? |
| Options | 1. Love this!<br>2. Interested, but I'm a little shy about it.<br>3. Curious — I would consider trying it.<br>4. Maybe, under the right circumstances.<br>5. Definitely not my thing. | 1. Love this!<br>2. Interested, but I'm a little shy about it.<br>3. Curious — I would consider trying it.<br>4. Maybe, under the right circumstances.<br>5. Definitely not my thing. |

### spi-003 - Strip Poker

**Change:** Description tightened and the "curiosity is a good place to start" reassurance removed. Question and answers unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | scenario |
| Title | Strip Poker | Strip Poker |
| Description | Strip poker is an old adult game in which losing a hand means removing an item of clothing, so the game gradually becomes more revealing. It can be a flirty prelude between two people, a lively evening with another couple, or part of an organized adults-only gathering. Much of the appeal is the playful tension and the mix of competition and teasing. For some people the idea is more fun than the reality, and for others the reality is the whole point. Curiosity without any experience is a perfectly good place to start. *(93 words)* | Lose a hand, lose a piece of clothing. The game can stay between the two of you, run as an evening with another couple, or be part of an adults-only party. The play is in the teasing and the bluffing, and the cards decide how fast it gets revealing. *(49 words)* |
| Question | Which version of strip poker would I find most appealing? | Which version of strip poker would I find most appealing? |
| Options | 1. Playing privately with my partner<br>2. Playing with another couple we know well<br>3. Playing at an organized adults-only gathering<br>4. Enjoying the idea as a fantasy rather than participating<br>5. None of these appeal to me | 1. Playing privately with my partner<br>2. Playing with another couple we know well<br>3. Playing at an organized adults-only gathering<br>4. Enjoying the idea as a fantasy rather than participating<br>5. None of these appeal to me |

### spi-004 - Sexual Positions

**Change:** Now asks which specific type of position I reach for (facing each other, on top, from behind, spooning) instead of a broad priority; description rewritten as the trade-offs between them.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | scenario |
| Title | Sexual Positions | Sexual Positions |
| Description | Sexual positions are less a menu than a set of trade-offs. Face-to-face positions allow eye contact and kissing, while rear-facing ones can make deeper stimulation and hand access easier. Positions with one partner on top change who sets the pace, and side-lying ones tend to be slower and easier on the body. Many people have a few reliable favourites and a longer list they have only wondered about. Preferences depend on comfort, flexibility, mood and the person involved, so there is no ideal answer, and being curious with little experience is normal. *(92 words)* | Every couple has a default. Facing each other keeps eye contact and kissing within reach. Being on top gives one partner the pace. From behind and spooning change the angle and how much you see of each other. Think about where you end up when neither of you is steering. *(50 words)* |
| Question | What matters most to me when choosing a sexual position? | Which type of position do I reach for most often? |
| Options | 1. Physical closeness and eye contact<br>2. Comfort and familiarity<br>3. Variety and experimentation<br>4. Having more control over the experience<br>5. Letting my partner take the lead | 1. Facing each other<br>2. Me on top<br>3. My partner on top<br>4. From behind<br>5. Side by side, spooning |

### spi-005 - Oral Sex Preferences

**Change:** Textbook definition and reassurance removed; description now states the giving/receiving pattern. Question and answers unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | scenario |
| Title | Oral Sex Preferences | Oral Sex Preferences |
| Description | Oral sex means stimulating a partner's genitals with the mouth, tongue and lips, and people feel very differently about it. Some love giving it and enjoy a partner's responses, some prefer receiving because it lets them focus entirely on sensation, and some enjoy both about equally. Others find it depends on mood, time of day or the person, and some do not enjoy it either way. Enthusiasm in one direction does not require it in the other, and people with little experience can be curious without having a settled view. *(90 words)* | Giving, receiving, or an even trade. Every couple has a pattern for who does what, and it is rarely discussed out loud. Say which way yours leans, and whether that changes with the mood or the night. *(37 words)* |
| Question | Which best describes my personal preference? | Which best describes my personal preference? |
| Options | 1. I generally prefer giving.<br>2. I generally prefer receiving.<br>3. I enjoy both equally.<br>4. My preference depends on the occasion.<br>5. It is not something I particularly enjoy. | 1. I generally prefer giving.<br>2. I generally prefer receiving.<br>3. I enjoy both equally.<br>4. My preference depends on the occasion.<br>5. It is not something I particularly enjoy. |

### spi-006 - The Unspoken Fantasy

**Change:** Small hygiene edit: "both are ordinary" reassurance removed. Question and answers unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | scenario |
| Title | The Unspoken Fantasy | The Unspoken Fantasy |
| Description | Most adults have sexual fantasies they have never said aloud. Some are specific scenarios, some are recurring themes, and some are one-off thoughts that arrive unexpectedly. Fantasies serve different purposes for different people: a few are rehearsals for something they would like to try, a few are enjoyable precisely because they stay imaginary, and a few are simply personal. Wanting to act on a fantasy and wanting to keep it a fantasy are both ordinary, and many people find the two do not line up as neatly as they expected. *(90 words)* | Most adults carry a few fantasies they have never said out loud, from detailed scenarios to a single recurring image. The question is what you want done with them: acted out, talked through and left there, or kept entirely private. *(40 words)* |
| Question | Which best describes my relationship with my sexual fantasies? | Which best describes my relationship with my sexual fantasies? |
| Options | 1. I would love to turn more of them into real experiences.<br>2. I have a few specific ones I'd like to explore.<br>3. I enjoy sharing them but don't necessarily want to act on them.<br>4. Some are more exciting when they remain private. | 1. I would love to turn more of them into real experiences.<br>2. I have a few specific ones I'd like to explore.<br>3. I enjoy sharing them but don't necessarily want to act on them.<br>4. Some are more exciting when they remain private. |

### spi-007 - Sex Toys

**Change:** Now asks which way of using a toy together appeals (leading, being led, solo while watched, shared, none) instead of comfort talking about toys.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | scenario |
| Title | Sex Toys | Sex Toys |
| Description | Sex toys range from simple vibrators and massagers to wearable devices and toys designed for couples. People use them alone, together, or both, and the reasons vary: some want a different kind of sensation, some find them helpful for reaching orgasm, and some simply enjoy the variety. Others feel awkward walking into a shop, browsing online or raising the subject at all. Interest differs a great deal, and wondering about toys without having bought or tried any is a normal place to start. *(83 words)* | A vibrator or a couples' toy changes with the roles around it: who holds it, who it is used on, who is watching. Pick the setup that sounds best, whatever the toy. *(32 words)* |
| Question | How comfortable would I be discussing and exploring sex toys with a partner? | Which way of using a toy together appeals to me most? |
| Options | 1. Very comfortable, and I would enjoy choosing one together.<br>2. Comfortable talking about them, a little shy about using one.<br>3. I would want to start with a conversation first.<br>4. Only if my partner brought the idea up first.<br>5. It is not something I am interested in. | 1. Leading, with a toy used on my partner<br>2. Being led, with a toy used on me<br>3. Using a toy on myself while my partner watches<br>4. A toy we both use at the same time<br>5. None of these appeal to me |

### spi-008 - Mutual Masturbation

**Change:** Educational framing and reassurance removed; description now sets up the situation. Question and answers unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | scenario |
| Title | Mutual Masturbation | Mutual Masturbation |
| Description | Mutual masturbation means two people touching themselves or each other at the same time, usually without intercourse. It can be a way of learning how a partner likes to be touched, a lower-intensity alternative to intercourse, or simply a different kind of closeness. Some people find it more intimate than other forms of sex because there is nowhere to hide and plenty of immediate feedback. Others find it awkward at first. Interest varies, and curiosity without experience is a perfectly reasonable starting point. *(83 words)* | Two people, side by side or facing each other, each touching themselves or each other, with no intercourse required. There is nowhere to hide and every reaction is visible, so it is as much about attention as technique. *(38 words)* |
| Question | What would I enjoy most about mutual masturbation with a partner? | What would I enjoy most about mutual masturbation with a partner? |
| Options | 1. Learning exactly how my partner likes to be touched<br>2. Showing my partner exactly what I like<br>3. Having intimacy without the pressure of intercourse<br>4. The sense of closeness from doing it side by side<br>5. It would not appeal to me | 1. Learning exactly how my partner likes to be touched<br>2. Showing my partner exactly what I like<br>3. Having intimacy without the pressure of intercourse<br>4. The sense of closeness from doing it side by side<br>5. It would not appeal to me |

### spi-009 - Watching a Partner

**Change:** Educational framing and reassurance removed; description now sets up the situation. Question and answers unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | scenario |
| Title | Watching a Partner | Watching a Partner |
| Description | Watching a partner pleasure themselves is a different experience from being watched. The observer sees directly what pace, pressure and rhythm their partner prefers, which is useful information and compelling to some people in its own right. Others enjoy simply seeing a partner absorbed and unselfconscious. Some prefer to take part rather than observe, and some feel awkward as a spectator. It can happen in person or over video. Interest varies, and plenty of people are curious about it without having tried. *(82 words)* | Your partner touches themselves while you watch. Pace, pressure and rhythm are all on display, and your only job is to pay attention. You can stay still, or decide when to join in. *(33 words)* |
| Question | What would I enjoy most about watching my partner masturbate? | What would I enjoy most about watching my partner masturbate? |
| Options | 1. Learning exactly what they like<br>2. Seeing them absorbed and uninhibited<br>3. The anticipation before joining in<br>4. I would rather be the one being watched<br>5. It would not appeal to me | 1. Learning exactly what they like<br>2. Seeing them absorbed and uninhibited<br>3. The anticipation before joining in<br>4. I would rather be the one being watched<br>5. It would not appeal to me |

### spi-010 - Solo Time

**Change:** Frequency, openness and privacy were mixed in one answer list; the card now asks only how open I am about it (frequency dropped). Retitled "Solo Time".

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | scenario |
| Title | Masturbation in a Relationship | Solo Time |
| Description | Masturbation is common at every stage of life, including inside relationships. Surveys regularly find that many partnered adults masturbate, for reasons that range from stress relief and sleep to having a different appetite or schedule from their partner. Some couples talk about it openly and some treat it as entirely personal. Some people masturbate more when single, some less, and some rarely feel the need. None of these patterns says anything in particular about a relationship. *(76 words)* | Solo time sits in the gaps of a relationship: acknowledged in passing, joked about, or never mentioned at all. This one is about how much of it you want a partner to know. *(33 words)* |
| Question | How do I feel about masturbation while I am in a relationship? | How open am I with a partner about masturbating? |
| Options | 1. It is a normal part of my sex life and I am open about it.<br>2. I enjoy it but prefer to keep it to myself.<br>3. I do it about as often as I did when single.<br>4. I do it much less now that I have a regular partner.<br>5. It is not a part of my life. | 1. Fully open, including when and how often<br>2. Open that it happens, private about the details<br>3. Happy to talk about it if my partner asks<br>4. Private, and I would like it to stay that way |

### spi-011 - Orgasm Order

**Change:** Overlapping answers (taking turns / partner first) replaced by four non-overlapping orderings. Retitled "Orgasm Order"; outcome claims removed.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | scenario |
| Title | Orgasm Preferences | Orgasm Order |
| Description | Orgasm is not one uniform experience. Some people reach it quickly and some need time, some need direct stimulation while others respond more to context and mood, and some have several in a session while others find one plenty. Timing between partners rarely lines up perfectly. Couples handle that differently: sometimes aiming to finish together, sometimes taking turns, sometimes treating orgasm as one part of the experience rather than its purpose. Preferences shift with energy and circumstances, and being curious about your own pattern is a good start. *(88 words)* | Arriving together, taking turns and leaving it to chance are three different plans, and each asks something different of both of you. Choose the one you would go for on an ordinary night. *(33 words)* |
| Question | Which approach to orgasm with a partner appeals to me most? | When it comes to orgasm with a partner, what order do I prefer? |
| Options | 1. Finishing at the same time<br>2. Taking turns, one partner and then the other<br>3. Letting it happen whenever it happens<br>4. Focusing on my partner first<br>5. Treating it as a bonus rather than the goal | 1. We finish together<br>2. I finish first<br>3. My partner finishes first<br>4. No set order, whatever happens |

### spi-012 - Power Exchange

**Change:** Description tightened and the "plenty find it unappealing" caveat removed. Question and answers unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | scenario |
| Title | Power Exchange | Power Exchange |
| Description | Consensual dominance and submission, often called power exchange, involves two adults agreeing in advance that one will lead and the other will follow. It ranges from light, such as one person deciding what happens next, to elaborate arrangements with defined roles and rules. For some the appeal is the relief of handing over control, for others the satisfaction of taking charge, and for many it is the contrast with ordinary life. Plenty of people find the whole idea unappealing. Interest here is simply a preference, and curiosity alone is common. *(90 words)* | Two adults agree in advance that one leads and the other follows. It can be as light as one person deciding what happens next, or as structured as defined roles and rules. Taking control and handing it over both have their pull. *(42 words)* |
| Question | Which side of power exchange appeals to me most? | Which side of power exchange appeals to me most? |
| Options | 1. Taking the lead and setting the direction<br>2. Handing over control and following<br>3. Switching between both depending on my mood<br>4. Enjoying the idea more than the practice<br>5. Neither appeals to me | 1. Taking the lead and setting the direction<br>2. Handing over control and following<br>3. Switching between both depending on my mood<br>4. Enjoying the idea more than the practice<br>5. Neither appeals to me |

### spi-013 - Playing a Character

**Change:** Now asks which roleplay scenario appeals (adult pairings and set-ups) instead of why roleplay might appeal.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | scenario |
| Title | Playing a Character | Playing a Character |
| Description | Sexual roleplay means taking on characters or scenarios together: strangers meeting at a hotel bar, a costume, an invented persona, or just an accent and a new name. People enjoy it for different reasons. It can let someone feel bolder than usual, add novelty to a familiar relationship, or turn a fantasy into something playful. Some find it silly and enjoy that, while others cannot keep a straight face and prefer to skip it. Many people are curious about roleplay without ever having tried it. *(85 words)* | A scene needs only a setup: a new name, a change of tone, maybe a costume. Choose the version you would actually want to step into, played by two adults who know exactly who they are underneath. *(37 words)* |
| Question | What would draw me most to roleplay with a partner? | Which roleplay scenario appeals to me most? |
| Options | 1. Feeling bolder than usual as someone else<br>2. Adding novelty to a familiar routine<br>3. Turning a fantasy into something we can play with<br>4. The humour and silliness of it<br>5. Nothing about it appeals to me | 1. Strangers meeting at a hotel bar<br>2. Boss and assistant working late<br>3. Doctor and patient<br>4. Two old flames meeting again after years<br>5. None of these appeal to me |

### spi-014 - Adult Games

**Change:** Not on the revision list; hygiene edit: the "no handicap / good enough reason" reassurance and "some... others" structure removed. Question and answers unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | scenario |
| Title | Adult Games | Adult Games |
| Description | Adult games range from dice that assign actions to card decks, truth-or-dare variations and games with playful forfeits. Their appeal is structure: instead of deciding what to do next, the game decides, which can remove the awkwardness of starting. Some people enjoy the competition, some the surprise, and some the permission to say things they would not otherwise say. Others find a game gimmicky and would rather skip straight to the point. Never having played one is no handicap, and curiosity is a good enough reason to try. *(88 words)* | Dice that assign actions, card decks, truth-or-dare with a forfeit: the game decides what happens next, so neither of you has to be the one who starts. Pick the format you would actually want to play. *(36 words)* |
| Question | Which kind of adult game would I be most up for? | Which kind of adult game would I be most up for? |
| Options | 1. Dice or cards that assign actions<br>2. Truth-or-dare with an adult twist<br>3. Question games about each other's turn-ons<br>4. Competitive games with a playful forfeit<br>5. None of them appeal to me | 1. Dice or cards that assign actions<br>2. Truth-or-dare with an adult twist<br>3. Question games about each other's turn-ons<br>4. Competitive games with a playful forfeit<br>5. None of them appeal to me |

### spi-015 - Sensory Play

**Change:** Reassurance removed and the physical-outcome claim dropped; description now sets up the scene. Question and answers unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | scenario |
| Title | Sensory Play | Sensory Play |
| Description | Sensory play uses touch, temperature, sound or sight to heighten sensation: a blindfold, a feather, an ice cube, warm oil. Taking away sight can make the other senses sharper, and slow, light touch can build anticipation in a way direct stimulation does not. Some people find it deeply relaxing, and others find it ticklish or distracting. It needs almost no equipment and can be as simple as a few minutes of unhurried touch. Interest varies, and wondering about it before trying it is a reasonable place to begin. *(88 words)* | A blindfold, a feather, an ice cube, warm oil. One partner sets the pace and the other focuses on nothing but touch. It needs very little equipment and a few unhurried minutes. *(32 words)* |
| Question | Which sensory experience sounds most appealing to me? | Which sensory experience sounds most appealing to me? |
| Options | 1. Wearing a blindfold and focusing on touch<br>2. Light touch with a feather or fingertips<br>3. Temperature play, such as ice or warm oil<br>4. Slow massage that builds gradually<br>5. None of these sound appealing | 1. Wearing a blindfold and focusing on touch<br>2. Light touch with a feather or fingertips<br>3. Temperature play, such as ice or warm oil<br>4. Slow massage that builds gradually<br>5. None of these sound appealing |

### spi-016 - Talking During Sex

**Change:** Not on the revision list; hygiene edit: "no style is more skilled" reassurance removed. Question and answers unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | scenario |
| Title | Talking During Sex | Talking During Sex |
| Description | Some people like to narrate: telling a partner what feels good, asking for more, or describing what they want next. Others communicate through sounds, movement and guiding a partner's hand, and some prefer near silence. Spoken feedback in the moment can sharpen a partner's technique quickly, though it can feel awkward at first and some people find it breaks their focus. Conversations beforehand or afterwards suit others better. No style is more skilled than another, and many people use different ones with different partners. *(84 words)* | Spoken directions, a running commentary, a few well-timed words. Or sounds, movement and a guiding hand with hardly a word said. Or a debrief afterwards instead of a conversation during. Your style may change with the partner or the night. *(40 words)* |
| Question | How do I prefer to communicate during sex? | How do I prefer to communicate during sex? |
| Options | 1. Telling my partner exactly what feels good<br>2. Using sounds and guiding hands, with few words<br>3. Mostly quiet, and talking about it afterwards<br>4. Talking beforehand so I can relax in the moment<br>5. It depends entirely on my mood | 1. Telling my partner exactly what feels good<br>2. Using sounds and guiding hands, with few words<br>3. Mostly quiet, and talking about it afterwards<br>4. Talking beforehand so I can relax in the moment<br>5. It depends entirely on my mood |

### spi-017 - The Slow Build

**Change:** Replaced: from a generic "what do I do with curiosity" to which part of the build-up I would most want more of (foreplay). Topic and family changed.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | scenario |
| Title | Still on the List | The Slow Build |
| Description | Almost everyone has a list of things they are curious about but have never tried, whether that is a position, a toy, a type of play or just a different pace. People handle that list differently. Some raise items quickly, some want to read about them first, some keep them as pure curiosity, and some wait until a partner shows interest in something similar. Curiosity does not have to turn into a plan, and a short list is no less interesting than a long one. Having nothing on it at the moment is also a complete answer. *(97 words)* | Between the first spark and the main event sits the build-up: a long kiss in the hallway, a massage that stops being innocent, clothes coming off slowly, a promise of what is coming later. Choose the part you would most want more of. *(43 words)* |
| Question | What do I usually do with something I am curious about but have not tried? | Which part of the build-up would I most want more of? |
| Options | 1. Bring it up fairly soon<br>2. Read or research it before saying anything<br>3. Wait until my partner shows interest in something similar<br>4. Keep it as curiosity without acting on it<br>5. Nothing comes to mind right now | 1. A long kiss before anything else happens<br>2. A massage that turns into something more<br>3. Undressing each other slowly<br>4. Being told what is planned for later |
| Topic / family | spi.curious-not-tried / curiosity | spi.build-up / foreplay |

### spi-018 - Beyond the Bed

**Change:** Replaced: from how new experiences turn out to where I have had my most memorable sex outside the bed (a specific experience). Topic and family changed.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | scenario |
| Title | After Trying It | Beyond the Bed |
| Description | Sooner or later most people try something new and find it was nothing like they expected. Some experiences become favourites, some become occasional treats, some are enjoyed once and filed away, and some are quietly retired. What people remember afterwards is often not the act itself but how it felt to try it: laughter, awkwardness, surprise, or relief at finally knowing. Having plenty of experience or very little is equally normal, and neither says much about what a person will enjoy next. *(82 words)* | A bed is the default, so anywhere else is what gets remembered: the shower, the sofa, a hotel room, a borrowed holiday flat. Think of the setting that stuck with you. *(31 words)* |
| Question | How do new experiences usually turn out for me? | Where have I had my most memorable sex outside the bed? |
| Options | 1. They become a regular favourite<br>2. They become an occasional treat<br>3. I am glad I tried them but rarely repeat them<br>4. They usually turn out differently than I expected<br>5. I have not tried much that is new | 1. A shower or bath<br>2. Elsewhere at home, such as the sofa or the floor<br>3. A hotel room or holiday rental<br>4. I have mostly stayed in bed |
| Topic / family | spi.after-trying / already-tried | spi.beyond-the-bed / location |

### spi-019 - Saying It Out Loud

**Change:** Not on the revision list; hygiene edit: closing "personal call, many never do" reassurance removed. Question and answers unchanged.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | scenario |
| Title | Saying It Out Loud | Saying It Out Loud |
| Description | Sharing a fantasy for the first time is often harder than the fantasy itself. People choose very different routes: some write it down, some wait for a relaxed moment in bed, some mention it during an ordinary conversation, and some would rather answer questions than volunteer anything. A fantasy described aloud can sound different from how it felt in the imagination, and the reaction it gets can be a relief or a surprise. Whether to share at all is a personal call, and many people never do. *(87 words)* | Saying a fantasy aloud for the first time is harder than having it. The route matters: a note left to read, a quiet moment in bed, an offhand remark in an ordinary conversation, or a game of questions where you only have to answer. A fantasy can sound different out loud than it did in your head. *(57 words)* |
| Question | How would I most want to share a fantasy I have never mentioned before? | How would I most want to share a fantasy I have never mentioned before? |
| Options | 1. Writing it down for my partner to read<br>2. Telling them during a relaxed moment in bed<br>3. Raising it in an ordinary conversation outside the bedroom<br>4. Answering questions rather than bringing it up myself<br>5. I would keep it to myself | 1. Writing it down for my partner to read<br>2. Telling them during a relaxed moment in bed<br>3. Raising it in an ordinary conversation outside the bedroom<br>4. Answering questions rather than bringing it up myself<br>5. I would keep it to myself |

### spi-020

**Change:** Converted from a scenario to a concise short question (same question and answers); description and title removed.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | scenario | choice |
| Title | How Preferences Change | (none) |
| Description | Sexual preferences are not fixed. Many people find that what they enjoyed in their twenties differs from what they enjoy later, shaped by experience, health, stress, hormones, a new partner or simply knowing themselves better. Some become more adventurous, some more selective, some more interested in slowness, and some find a few old favourites hold up. Revisiting preferences from time to time is common, and people are often surprised by what has changed and what has stayed the same. *(79 words)* | (none) |
| Question | How have my sexual preferences changed over the years? | How have my sexual preferences changed over the years? |
| Options | 1. I am more adventurous than I used to be<br>2. I am more selective about what I enjoy<br>3. They shift a lot depending on the partner<br>4. They have stayed fairly consistent<br>5. I am still working out what I like | 1. I am more adventurous than I used to be<br>2. I am more selective about what I enjoy<br>3. They shift a lot depending on the partner<br>4. They have stayed fairly consistent<br>5. I am still working out what I like |

### spi-024 - After-Dark Messages

**Change:** Replaced "lead, follow or alternate" (overlapped power exchange, spi-012) with a different topic: late-night messages. Short choice became a scenario.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | choice | scenario |
| Title | (none) | After-Dark Messages |
| Description | (none) | A message sent late at night can say everything or almost nothing. Choose the format that would do the most for you: a blunt text, a voice note, a phone call after dark, or a flirty exchange that builds through the whole day. *(43 words)* |
| Question | In bed, do I prefer to take the lead, follow, or alternate? | Which kind of late-night message would I most enjoy getting from my partner? |
| Options | 1. Take the lead<br>2. Follow my partner's lead<br>3. Alternate between the two<br>4. It depends on how we both feel | 1. A blunt text saying exactly what they want<br>2. A teasing voice note<br>3. A phone call that gets more suggestive as it goes<br>4. A flirty exchange that builds all day<br>5. None of these appeal to me |
| Topic / family | spi.lead-follow-alternate / leading | spi.late-night-messages / messages |

### spi-027

**Change:** Confession made specific: asking for something I was sure my partner would turn down. Topic and family changed.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | nhie | nhie |
| Question | Never Have I Ever: discovered a sexual preference that surprised me. | Never Have I Ever: asked for something in bed that I was sure my partner would turn down. |
| Options | 1. I have.<br>2. I haven't. | 1. I have.<br>2. I haven't. |
| Topic / family | spi.surprising-preference / self-discovery | spi.asked-expecting-no / asking |

### spi-029

**Change:** Confession made specific: ruled something out, then tried it once and changed my mind. Topic and family kept.

| Field | BEFORE | AFTER |
| --- | --- | --- |
| Format | nhie | nhie |
| Question | Never Have I Ever: changed my mind about an intimate experience after learning more about it. | Never Have I Ever: ruled something out in bed, then tried it once and changed my mind. |
| Options | 1. I have.<br>2. I haven't. | 1. I have.<br>2. I haven't. |

**Unchanged in Spicy 18+ (7):** spi-021, spi-022, spi-023, spi-025, spi-026, spi-028, spi-030

## Revision-list check (Spicy)

Every id on the user's revision list changed (spi-001, spi-002, spi-003, spi-004, spi-005, spi-007, spi-008, spi-009, spi-010, spi-011, spi-012, spi-013, spi-015, spi-017, spi-018, spi-020, spi-024, spi-027, spi-029). None was left unchanged.

Edited although not on the list (reassurance or "some people... others" structure found): spi-006, spi-014, spi-016, spi-019. Unchanged and not on the list: spi-021, spi-022, spi-023, spi-025, spi-026, spi-028, spi-030.
