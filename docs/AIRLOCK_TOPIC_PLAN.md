# AIRLOCK topic plan

Coverage plan for the full-bank expansion (task 12.2). Rules are in `docs/AIRLOCK_AUTHORING_GUIDE.md`. Family slugs below are the `family` values used in the bank, so `scripts/bank_check.mjs` measures the real spread. No slug may exceed about 12% of its category.

## Romantic (250 = 30 pilot + 220 new, four batches of 55)

### Pilot families (read from `bank/romantic/pilot.js`, 30 cards, 21 slugs)

affection 2 (rom-001, 026), service 1 (002), sleep 2 (003, 025), outings 1 (004), comfort 1 (005), messages 1 (006), travel 3 (007, 011, 028), celebration 2 (008, 017), routines 2 (009, 020), home 1 (010), reunion 2 (012, 030), distance 2 (013, 024), care 1 (014), companionship 1 (015), humour 1 (016), appreciation 1 (018), reassurance 1 (019), thoughtfulness 2 (021, 022), dates 1 (023), flirting 1 (027), words 1 (029).

### Plan by topic family

"Slug" is the `family` value written on new cards. "Pilot slugs" are existing pilot families that sit inside the same plan family (they keep their own slug because pilot cards are frozen). Total = pilot + new.

| # | Plan family | New-card slug | Pilot slugs (count) | New | Total | Share | Example angles |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Attraction and chemistry | `chemistry` | none | 12 | 12 | 4.8% | the moment a spark feels mutual, what is hard to resist, attraction you do not notice in yourself |
| 2 | Flirting and playful teasing | `flirting` | flirting (1) | 13 | 14 | 5.6% | my flirting style, teasing I secretly enjoy, flirty challenges, caught staring |
| 3 | First impressions | `first-impressions` | none | 9 | 9 | 3.6% | first thing noticed, what I got wrong at first, first message, first-meeting nerves |
| 4 | Memorable dates | `dates` | dates (1) | 14 | 15 | 6.0% | small details that make a date memorable, redo the first date, no-budget date, date mishaps |
| 5 | Romantic surprises | `surprises` | none | 12 | 12 | 4.8% | surprise visits, a mystery plan, recreating a moment, hidden clues |
| 6 | Everyday affection | `affection` | affection (2), messages (1) | 10 | 13 | 5.2% | greetings, kisses, affection in front of friends, passing touches, voice notes |
| 7 | Physical closeness | `closeness` | sleep (2) | 10 | 12 | 4.8% | falling asleep together, dancing, keeping warm, cuddle logistics |
| 8 | Long-distance relationships | `distance` | distance (2) | 12 | 14 | 5.6% | countdowns, keepsakes, news saved up for you, time zones, shared rituals across a screen |
| 9 | Reunions and goodbyes | `reunion` | reunion (2) | 8 | 10 | 4.0% | the first full day back, something left behind, station and arrivals moments |
| 10 | Shared adventures | `travel` | travel (3) | 12 | 15 | 6.0% | ideal holiday day, a missed train, what makes me say yes to a trip, getting lost |
| 11 | Romantic traditions | `traditions` | routines (1: rom-020) | 9 | 10 | 4.0% | yearly rituals, seasonal rituals, anniversaries, a recurring order or place |
| 12 | Relationship milestones | `milestones` | celebration (2) | 9 | 11 | 4.4% | first "I love you", meeting the people closest to you, anniversaries, moving in |
| 13 | Future experiences together | `future` | none | 10 | 10 | 4.0% | a weekend a year from now, bucket-list items, a place to grow old in |
| 14 | Thoughtful gifts | `gifts` | thoughtfulness (2) | 8 | 10 | 4.0% | homemade gifts, how a gift arrives, a gift that is an experience, regifting jokes |
| 15 | Personal romantic preferences | `preferences` | none | 12 | 12 | 4.8% | what makes an evening romantic, romantic weather, what kind of romantic I want, music, light |
| 16 | Small gestures that reveal attraction | `gestures` | outings (1) | 8 | 9 | 3.6% | signals I am into you, sharing food, what I notice you do for me, what I do when I like someone |
| 17 | Unexpected romantic moments | `moments` | none | 9 | 9 | 3.6% | unplanned moments, what a stranger would notice about us, a spontaneous detour |
| 18 | Shared domestic habits | `domestic` | home (1), routines (1: rom-009) | 9 | 11 | 4.4% | habits around the house, chores as a team, who has which side or shelf, shared playlists |
| 19 | Playful couple dynamics | `playful` | humour (1) | 10 | 11 | 4.4% | competitive streaks, pretending to be strangers, in-jokes, who gives in first |
| 20 | Meaningful compliments | `compliments` | words (1), appreciation (1) | 9 | 11 | 4.4% | compliments I replay, how a compliment is delivered, what I wish you noticed |
| 21 | Care, comfort and company (capped) | `care`, `comfort`, `reassurance`, `companionship`, `service` | care (1), comfort (1), reassurance (1), companionship (1), service (1) | 15 | 20 | 8.0% | rain rescue, comfort routines, feeling sure someone is all in, doing something badly together, practical help |

Totals: new 220, pilot 30, bank 250.

**Concentration check.** Care, comfort, reassurance, quiet company and acts of service together are 20 of 250 cards (8.0%), against a ceiling of about 20%. The biggest single plan family is Memorable dates (6.0%, 15 cards) and the biggest single slug is `dates` (15). No slug is above the 12% limit (30 cards).

**Care-cluster split (new cards, 15).** `care` 4, `comfort` 3, `reassurance` 3, `companionship` 3, `service` 2. Keep these concrete and playful (a rain rescue, a comfort routine, a thing to be terrible at together), never a quiet-evening or reassurance pattern.

**Formats across the 220 new cards.** Mostly `choice` (four options typical, a few with three or five). About 3 `hold_breath` per batch (quick-instinct "what would I do" cards). `black_box`: at most 1-2 in the whole Romantic bank, authored only when a Yes/No confession is genuinely good; none are planned before batch 3.

**Relationship mix.** Every batch mixes new couples (first impressions, first dates, nerves), established couples (traditions, milestones, domestic habits) and long-distance couples (distance, reunion, countdowns). No card assumes a shared home.

**Spaceship references.** Organic only, about 10% of the finished category at most (25 of 250). Batch 1 uses none.

### Batch allocation (new cards per slug)

| Slug | Batch 1 (rom-031..085) | Batch 2 (rom-086..140) | Batch 3 (rom-141..195) | Batch 4 (rom-196..250) | New |
| --- | --- | --- | --- | --- | --- |
| chemistry | 3 | 3 | 3 | 3 | 12 |
| flirting | 4 | 3 | 3 | 3 | 13 |
| first-impressions | 2 | 2 | 2 | 3 | 9 |
| dates | 4 | 3 | 3 | 4 | 14 |
| surprises | 3 | 3 | 3 | 3 | 12 |
| affection | 3 | 2 | 3 | 2 | 10 |
| closeness | 3 | 2 | 3 | 2 | 10 |
| distance | 3 | 3 | 3 | 3 | 12 |
| reunion | 2 | 2 | 2 | 2 | 8 |
| travel | 3 | 3 | 3 | 3 | 12 |
| traditions | 2 | 2 | 3 | 2 | 9 |
| milestones | 2 | 3 | 2 | 2 | 9 |
| future | 2 | 3 | 2 | 3 | 10 |
| gifts | 2 | 2 | 2 | 2 | 8 |
| preferences | 3 | 3 | 3 | 3 | 12 |
| gestures | 2 | 2 | 2 | 2 | 8 |
| moments | 2 | 2 | 3 | 2 | 9 |
| domestic | 2 | 3 | 2 | 2 | 9 |
| playful | 2 | 3 | 3 | 2 | 10 |
| compliments | 2 | 2 | 3 | 2 | 9 |
| care | 1 | 1 | 1 | 1 | 4 |
| comfort | 1 | 1 | 0 | 1 | 3 |
| reassurance | 1 | 1 | 0 | 1 | 3 |
| companionship | 1 | 0 | 1 | 1 | 3 |
| service | 0 | 1 | 0 | 1 | 2 |
| **Batch total** | **55** | **55** | **55** | **55** | **220** |

Each later batch should land within +/-2 of its row for every slug and should replace a plan example angle only with a genuinely distinct concept. Record deviations in `docs/PROJECT_RECORD.md`.

## Deep (250 = 30 pilot + 220 new, four batches of 55)

Deep starts a 2 AM conversation with someone you trust. It shows how a person THINKS (values, opinions, hypotheticals, choices, definitions) as much as how they feel, and it has light, joyful cards beside the serious ones. It is not an assessment: no "which flaw/fear/trait" scoring, no diagnosing tone.

### Pilot families (read from `bank/deep/pilot.js`, 30 cards, 24 slugs)

identity 2 (dep-001, 024), places 1 (002), self 1 (003), connection 1 (004), childhood 3 (005, 007, 029), being-seen 1 (006), trust 2 (008, 018), future 2 (009, 025), being-understood 1 (010), memories 2 (011, 026), traditions 1 (012), dreams 1 (013), regrets 1 (014), unsaid 1 (015), achievements 1 (016), friendship 1 (017), love 1 (019), choices 1 (020), growth 1 (021), misunderstood 1 (022), home 1 (023), strengths 1 (027), keepsakes 1 (028), influences 1 (030).

### Plan by topic family

"Slug" is the `family` value written on new cards. "Pilot slugs" are existing pilot families folded into the same plan family (pilot cards are frozen and keep their own slug). Total = pilot + new.

| # | Plan family | New-card slug | Pilot slugs (count) | New | Total | Share | Example angles |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Personal values | `values` | self (1) | 11 | 12 | 4.8% | what I would not give up, what I admire in others, one skill I would teach everyone, what feels shallow or genuine |
| 2 | Childhood experiences | `childhood` | childhood (3) | 7 | 10 | 4.0% | where I hid, what I wanted to own, school days, rules at home, what I did on long summer days (do not assume a happy or present family) |
| 3 | Formative memories | `memories` | memories (2) | 8 | 10 | 4.0% | smells and songs that take me back, best meal, first time I felt grown up, a day I would replay |
| 4 | Moral dilemmas | `dilemmas` | none | 14 | 14 | 5.6% | a kind lie, a secret I was told in confidence, an undercharged bill, helping a stranger and being late, loyalty versus fairness |
| 5 | Personal ambition | `ambition` | dreams (1) | 8 | 9 | 3.6% | what I want to be known for, how big an audience, what I would work on for free, being the best versus being happy |
| 6 | Career and life choices | `career` | none | 10 | 10 | 4.0% | same pay, different jobs; what would keep me in a job I did not love; try a job for a week |
| 7 | Money attitudes | `money` | none | 11 | 11 | 4.4% | a surprise windfall, guilt-free spending, lending to a friend, saving versus living now, splitting costs |
| 8 | Friendship and loyalty | `friendship` | friendship (1) | 9 | 10 | 4.0% | my ideal circle, a friend who goes quiet, what loyalty costs, old friends versus new |
| 9 | Family traditions | `traditions` | traditions (1) | 8 | 9 | 3.6% | traditions I would start from scratch, what I do with holidays I grew up with, rituals of my own (never assume a positive or present family) |
| 10 | Personal identity | `identity` | identity (2), influences (1) | 7 | 10 | 4.0% | the story told first about me, what stays the same in any life, what I would never change |
| 11 | Trust and honesty | `trust` | trust (2) | 8 | 10 | 4.0% | what I forgive easily, the honesty I value, keeping a secret, being believed |
| 12 | Regrets and second chances | `regrets` | regrets (1), unsaid (1) | 8 | 10 | 4.0% | a peace offer from someone who let me down, one second chance, a door I would reopen |
| 13 | Life priorities | `priorities` | none | 10 | 10 | 4.0% | what gets my time first, trades I would happily make, what I would give up for a year |
| 14 | Independence | `independence` | none | 10 | 10 | 4.0% | doing things alone, skills that make me self-reliant, asking for help, my own place |
| 15 | Relationship expectations | `expectations` | connection (1), being-understood (1), love (1) | 9 | 12 | 4.8% | how often I like to hear from someone, what I want after a disagreement, closeness and space (concrete, never generic relationship advice) |
| 16 | Personal growth | `growth` | growth (1), strengths (1) | 8 | 10 | 4.0% | habits I am glad of, how I learn, a strength I rely on, what has got easier |
| 17 | Difficult decisions | `decisions` | choices (1) | 10 | 11 | 4.4% | what helps me decide, deciding without enough information, leaving something safe |
| 18 | Beliefs about success | `success` | achievements (1) | 9 | 10 | 4.0% | what a life that went well looks like, success I admire in others, enough versus more |
| 19 | Meaningful possessions | `keepsakes` | keepsakes (1), home (1) | 7 | 9 | 3.6% | one thing I would grab, the oldest thing I still use, what makes somewhere mine |
| 20 | Future aspirations | `future` | future (2) | 9 | 11 | 4.4% | where I would live, a skill I would love next year, the life I would build with no limits |
| 21 | Public and private personality | `public-private` | being-seen (1), misunderstood (1) | 8 | 10 | 4.0% | me with strangers versus at home, habits only my closest people see, the version I put on |
| 22 | Unpopular opinions | `opinions` | none | 12 | 12 | 4.8% | something popular I find overrated, a rule I would scrap, advice that never worked for me |
| 23 | Things I changed my mind about | `changed-mind` | none | 9 | 9 | 3.6% | a topic I have changed on most, something I dismissed and then loved |
| 24 | What makes life meaningful | `meaning` | places (1) | 10 | 11 | 4.4% | what makes an ordinary day worth it, small pleasures, a year spent on what matters most |

Totals: new 220, pilot 30, bank 250.

**Concentration check.** The largest plan family is Moral dilemmas (14 cards, 5.6%); no slug is near the 12% ceiling (30 cards). `family` has no catch-all slug.

### Mode mix (thinking, light, vulnerable)

Each card is tagged by the judgement of the author, in a `// T`, `// S` or `// V` comment after the card in the batch file (comments are ignored by the code; the tags are a dev-only count, not a field).

- **T (thinks):** values, opinions, hypotheticals, choices, definitions, trade-offs, dilemmas. Floor: at least 35% of 250 (88 cards).
- **S (story and light):** memories, small pleasures, favourite things, strengths, dreams, habits. Joyful and light, not only serious.
- **V (vulnerable):** insecurity, vulnerability, emotional wound, reassurance, feeling unseen. Ceiling: under 20% of 250 (49 cards).

| | Pilot (Estimate) | Batch 1 | Batch 2 | Batch 3 | Batch 4 | Whole bank |
| --- | --- | --- | --- | --- | --- | --- |
| T | 6 | 36 | 28 | 26 | 26 | 122 (49%) |
| S | 16 | 16 | 18 | 20 | 20 | 90 (36%) |
| V | 8 | 3 | 9 | 9 | 9 | 38 (15%) |

The pilot split is an editorial estimate read from the 30 cards (V: dep-005, 006, 008, 010, 014, 015, 022, 029; T: dep-001, 003, 013, 017, 018, 020). Batch 1 leans thoughtful on purpose because the pilot is feelings-heavy; batches 2-4 take most of the vulnerable cards.

### Authoring rules specific to Deep

- Meaningful hypotheticals where every option is defensible (a moral or lifestyle trade-off; no "correct" answer): for example telling a friend about a job loss versus keeping a confidence, a smaller home for a shorter commute versus the reverse.
- Concrete scenes and objects, not abstractions. One kind of subject per option set: no mixing a person with a place, and "Who" questions only when every option is a person.
- Options in one card share one grammatical form (all gerunds, all noun phrases, all clauses).
- Family and childhood cards never assume a happy, present or traditional family. Keep a neutral option such as "I mostly let them pass".
- Relationship cards stay concrete and first-person; no assumed shared home or long history.
- No therapy-speak, no assessment tone, no corporate or academic wording.

**Formats across the 220 new cards.** Mostly `choice` (four options typical, three or five when the idea needs it). About three `hold_breath` (15 s, quick-instinct cards) per batch. `black_box`: none. `tests/unit/after_hours_pilot_bank.test.js` requires 3-5 options on every Deep card, so a two-option Yes/No card cannot be added without a user-approved test change. About a third of cards carry a `starter` that invites a story.

**Spaceship references.** Organic only, a handful at most across the 250 (a star or travel idea that is genuinely a ship idea). Batch 1 uses none.

### Batch allocation (new cards per slug)

| Slug | Batch 1 (dep-031..085) | Batch 2 (dep-086..140) | Batch 3 (dep-141..195) | Batch 4 (dep-196..250) | New |
| --- | --- | --- | --- | --- | --- |
| values | 3 | 3 | 3 | 2 | 11 |
| childhood | 2 | 2 | 2 | 1 | 7 |
| memories | 2 | 2 | 2 | 2 | 8 |
| dilemmas | 4 | 3 | 3 | 4 | 14 |
| ambition | 2 | 2 | 2 | 2 | 8 |
| career | 3 | 2 | 2 | 3 | 10 |
| money | 3 | 3 | 2 | 3 | 11 |
| friendship | 2 | 2 | 2 | 3 | 9 |
| traditions | 2 | 2 | 2 | 2 | 8 |
| identity | 2 | 2 | 2 | 1 | 7 |
| trust | 2 | 2 | 2 | 2 | 8 |
| regrets | 2 | 2 | 2 | 2 | 8 |
| priorities | 2 | 3 | 2 | 3 | 10 |
| independence | 2 | 3 | 2 | 3 | 10 |
| expectations | 2 | 2 | 3 | 2 | 9 |
| growth | 2 | 2 | 2 | 2 | 8 |
| decisions | 2 | 3 | 3 | 2 | 10 |
| success | 2 | 2 | 3 | 2 | 9 |
| keepsakes | 2 | 2 | 2 | 1 | 7 |
| future | 2 | 2 | 2 | 3 | 9 |
| public-private | 2 | 2 | 2 | 2 | 8 |
| opinions | 3 | 3 | 3 | 3 | 12 |
| changed-mind | 2 | 2 | 3 | 2 | 9 |
| meaning | 3 | 2 | 2 | 3 | 10 |
| **Batch total** | **55** | **55** | **55** | **55** | **220** |

Each later batch should land within +/-2 of its row for every slug and should replace a plan example angle only with a genuinely distinct concept. Record deviations in `docs/PROJECT_RECORD.md`.

## Funny (300 = 30 pilot + 270 new, five batches of 54)

Funny is observational, adult and specific. The aim is a player saying "wait, you have actually done that?". Style references: fun-025 (gym guilt), fun-028 (AI habit report) and fun-030 (dog greeting): a concrete scene, escalating absurdity, humour in the question and in every option. Revisions to remember (`docs/AIRLOCK_PILOT_REVISIONS.md`): gym humour is self-deprecating, AI-report options must be genuinely funny rather than a list of nouns, and black box is used only where Yes/No lands.

### Pilot families (read from `bank/funny/pilot.js`, 30 cards, 21 slugs)

phones 4 (fun-005, 007, 012, 023), social-awkwardness 4 (002, 013, 015, 016), food 2 (010, 011), friendships 2 (004, 022), fame 2 (018, 020), tech 1 (001), shopping 1 (003), daily-life 1 (006), screens 1 (008), sleep 1 (009), driving 1 (014), opinions 1 (017), moods 1 (019), powers 1 (021), cooking 1 (024), gym 1 (025), mornings 1 (026), gifts 1 (027), habits 1 (028), work 1 (029), pets 1 (030).

`phones` and `social-awkwardness` are already 13% each of the 30 pilot cards, so they get **no new cards** (`phones`) and **two** (`social-awkwardness`, batches 3 and 5). Phone and awkwardness humour is spread into other families instead (a muted video call is `tech`, a stranger in a queue is `queueing`, a waiter's "enjoy your meal" is `embarrassing`).

### Plan by topic family

"Slug" is the `family` value written on new cards. "Pilot slugs" are existing pilot families folded into the same plan family (pilot cards are frozen and keep their own slug, so the checker counts them under the old slug). Total = pilot + new. No family exceeds about 10% of 300.

| # | Plan family | New-card slug | Pilot slugs (count) | New | Total | Share | Example angles |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Everyday disasters | `disasters` | moods (1) | 12 | 13 | 4.3% | glasses on my head, a bus pulling away, spills, locked out, wrong turnings in my own flat |
| 2 | Social awkwardness | `social-awkwardness` | social-awkwardness (4) | 2 | 6 | 2.0% | introductions, goodbyes that will not end (kept low on purpose) |
| 3 | Phones | `phones` | phones (4) | 0 | 4 | 1.3% | none (the pilot already covers wrong recipient, front camera, unsent reply, 2% battery) |
| 4 | Technology failures | `tech` | tech (1) | 8 | 9 | 3.0% | video calls, mute, printers, updates at the wrong moment, smart devices |
| 5 | Internet behaviour | `internet` | screens (1) | 10 | 11 | 3.7% | research holes, symptom searches, reviews, online arguments I walked away from |
| 6 | Food habits | `food` | food (2) | 14 | 16 | 5.3% | snack rules, sharing, leftovers, takeaway, tea and biscuits, the last chip |
| 7 | Shopping | `shopping` | shopping (1) | 10 | 11 | 3.7% | self-checkout, the shop for "just milk", sales, returns, trolley politics |
| 8 | Travel mishaps | `travel` | none | 10 | 10 | 3.3% | wrong trains, airports, luggage, hotel doors, holiday packing |
| 9 | Pets and animals | `pets` | pets (1) | 9 | 10 | 3.3% | voices for pets, begging, a dog on a walk, birds, a cat on a keyboard |
| 10 | Dating disasters | `dating` | none | 12 | 12 | 4.0% | first-date replays, a bad order, looking someone up, goodbyes. Clean, no sexual content |
| 11 | Household habits | `household` | none | 12 | 12 | 4.0% | houseplants, jobs put off, drawers of cables, thermostat politics |
| 12 | Work situations | `work` | work (1) | 12 | 13 | 4.3% | meetings, acronyms, email tone, the office kitchen, the Friday afternoon |
| 13 | Ridiculous arguments | `arguments` | daily-life (1) | 9 | 10 | 3.3% | pointless debates, being wrong at volume, who said what, tea rules |
| 14 | Childhood mischief | `childhood` | none | 10 | 10 | 3.3% | school, hiding vegetables, being little and in trouble. Never the word "kid" or "child" (hard denylist) |
| 15 | Embarrassing memories | `embarrassing` | none | 10 | 10 | 3.3% | things said by reflex, stories told twice, a name forgotten |
| 16 | Overconfidence | `overconfidence` | friendships (1: fun-004) | 9 | 10 | 3.3% | "how hard can it be", sofa expertise, cheerful predictions |
| 17 | Absurd hypotheticals | `hypotheticals` | fame (2), powers (1), friendships (1: fun-022) | 11 | 15 | 5.0% | waking up as a pigeon, the Middle Ages, a very small village |
| 18 | Procrastination | `procrastination` | none | 8 | 8 | 2.7% | tidying to avoid an email, a plan that replaces the work |
| 19 | Irrational preferences | `preferences` | opinions (1) | 9 | 10 | 3.3% | pointless rules, tiny irregularities, seats, numbers |
| 20 | Harmless guilty confessions | `confessions` | none | 10 | 10 | 3.3% | "five minutes away", staying silent behind the door, white lies about books |
| 21 | Ship AI reports and crew incidents (capped) | `crew-incidents` | habits (1: fun-028) | 28 | 29 | 9.7% | complaints filed by the AI, incident log entries, crew rota arguments, cabin-mate complaints, a ban from the control panel |
| 22 | Sleep | `sleep` | sleep (1) | 6 | 7 | 2.3% | a brilliant idea at four in the morning, the other side of the pillow |
| 23 | Driving and navigation | `driving` | driving (1) | 7 | 8 | 2.7% | reverse parking with an audience, a missed turning, passengers |
| 24 | Cooking disasters | `cooking` | cooking (1) | 6 | 7 | 2.3% | burnt and called rustic, a recipe followed by feel |
| 25 | Gifts | `gifts` | gifts (1) | 4 | 5 | 1.7% | a birthday remembered on the day, the gift I want to keep |
| 26 | Karaoke and dancing | `performing` | none | 6 | 6 | 2.0% | the karaoke list, the wedding dance floor, one move only |
| 27 | Gym and fitness | `gym` | gym (1) | 5 | 6 | 2.0% | self-deprecating only: membership, classes, "I am just stretching" |
| 28 | Weather | `weather` | none | 5 | 5 | 1.7% | rain with no umbrella, the first sunny day, a heatwave outfit |
| 29 | Queueing | `queueing` | none | 5 | 5 | 1.7% | queue jumpers, "are you in the queue", lifts, the hold music |
| 30 | Mornings | `mornings` | mornings (1) | 5 | 6 | 2.0% | mistakes before the first cup of tea (not the alarm: fun-026 covers that) |
| 31 | Misheard words | `misheard` | none | 6 | 6 | 2.0% | song lyrics, names, place names, phrases got wrong for years |

Totals: new 270, pilot 30, bank 300. Largest family: `crew-incidents` at 29 (9.7%), then `food` 16 (5.3%) and `hypotheticals` 15 (5.0%). No slug is near the 12% checker limit (36 cards).

**Spaceship family.** `crew-incidents` is capped at about 10% of Funny. It is organic: an incident log, an AI's formal complaint, who swaps the night watch, a crewmate's cabin complaint. Each card must be funny without the setting (a specific habit, a realistic excuse) and must not repeat fun-028's "AI report about my daily habits" frame. Not every crew card names the ship, so the checker's spaceship share (substring match on "the ship", "captain", "planet" and so on) stays under 10%.

### Formats across the 300 (112 Never Have I Ever, 176 choice, 5 black_box, 7 hold_breath)

| Format | Pilot | New | Bank | Share | Rules |
| --- | --- | --- | --- | --- | --- |
| nhie | 14 | 98 | 112 | 37% | `Never Have I Ever: <complete natural clause>.` Options `I have.` and `I haven't.`, `shuffle: false`. One distinct confession each, no appended settings. |
| choice | 14 | 162 | 176 | 59% | Four options typical, three or five when the joke needs it. Humour in the question and in the options, options plausible and distinct, varied comic structure. |
| black_box | 1 | 4 | 5 | 1.7% | Exactly `Yes` and `No`. Only a "would you" confession where the yes or no genuinely lands (social cowardice, small lies). |
| hold_breath | 1 | 6 | 7 | 2.3% | 15 s quick-fire instinct picks (the last chip, a queue jumper, a stranger's door held open). |

Per batch (54 cards): batch 1 nhie 19, choice 32, black_box 1, hold_breath 2; batch 2 nhie 20, choice 32, black_box 1, hold_breath 1; batch 3 nhie 20, choice 32, black_box 1, hold_breath 1; batch 4 nhie 20, choice 32, black_box 1, hold_breath 1; batch 5 nhie 19, choice 34, black_box 0, hold_breath 1. About a quarter of cards carry a `starter`.

### Batch allocation (new cards per slug)

| Slug | Batch 1 (fun-031..084) | Batch 2 (fun-085..138) | Batch 3 (fun-139..192) | Batch 4 (fun-193..246) | Batch 5 (fun-247..300) | New |
| --- | --- | --- | --- | --- | --- | --- |
| disasters | 3 | 2 | 2 | 2 | 3 | 12 |
| social-awkwardness | 0 | 0 | 1 | 0 | 1 | 2 |
| phones | 0 | 0 | 0 | 0 | 0 | 0 |
| tech | 2 | 2 | 1 | 2 | 1 | 8 |
| internet | 2 | 2 | 2 | 2 | 2 | 10 |
| food | 3 | 2 | 3 | 3 | 3 | 14 |
| shopping | 2 | 2 | 2 | 2 | 2 | 10 |
| travel | 2 | 2 | 2 | 2 | 2 | 10 |
| pets | 2 | 2 | 2 | 2 | 1 | 9 |
| dating | 3 | 2 | 2 | 2 | 3 | 12 |
| household | 2 | 3 | 2 | 2 | 3 | 12 |
| work | 2 | 2 | 2 | 3 | 3 | 12 |
| arguments | 2 | 2 | 2 | 2 | 1 | 9 |
| childhood | 2 | 2 | 2 | 2 | 2 | 10 |
| embarrassing | 2 | 2 | 2 | 2 | 2 | 10 |
| overconfidence | 2 | 2 | 2 | 2 | 1 | 9 |
| hypotheticals | 2 | 2 | 2 | 2 | 3 | 11 |
| procrastination | 2 | 2 | 1 | 2 | 1 | 8 |
| preferences | 2 | 2 | 2 | 2 | 1 | 9 |
| confessions | 2 | 2 | 2 | 2 | 2 | 10 |
| crew-incidents | 5 | 6 | 6 | 6 | 5 | 28 |
| sleep | 1 | 1 | 2 | 1 | 1 | 6 |
| driving | 1 | 2 | 1 | 2 | 1 | 7 |
| cooking | 1 | 1 | 2 | 1 | 1 | 6 |
| gifts | 1 | 1 | 1 | 0 | 1 | 4 |
| performing | 1 | 1 | 1 | 1 | 2 | 6 |
| gym | 1 | 1 | 1 | 1 | 1 | 5 |
| weather | 1 | 1 | 1 | 1 | 1 | 5 |
| queueing | 1 | 1 | 1 | 1 | 1 | 5 |
| mornings | 1 | 1 | 1 | 1 | 1 | 5 |
| misheard | 1 | 1 | 1 | 1 | 2 | 6 |
| **Batch total** | **54** | **54** | **54** | **54** | **54** | **270** |

Each later batch should land within +/-2 of its row for every slug and replace a plan example angle only with a genuinely distinct concept. Earlier Funny batches and the pilot list every used idea; check them before writing. Record deviations in `docs/PROJECT_RECORD.md`.

## Spicy 18+ (250 = 30 pilot + 220 new, four batches of 55)

Spicy 18+ is the consenting-adult sexual-preference, fantasy and intimacy discovery category. Players reach it only after the adult eligibility and mutual consent screens (SD-12, SD-13), so card text carries no age warning, consent slogan, reassurance or disclaimer. Voice (approved in the revised pilot, `docs/AIRLOCK_PILOT_REVISIONS.md`): mature, candid, playful, confident, specific, non-graphic. Direct adult terms where the topic needs them, informative rather than pornographic, never written for arousal, no erotic narrative. A scenario description sets up a situation and stops. An answer states a personal interest and is never consent to an act.

**Hard limits for every card.** Adults only and consensual; no coercion, violence or injury, minors or age-ambiguous framing (no teacher and student), bestiality, incest, illegal content, degradation or humiliation of a person, real-person details, required substances. Public or outdoor sex is not authored (it is illegal in most places). Romantic atmosphere, candles, cuddling, kissing and reassurance belong to Romantic and must not carry a Spicy card.

### Pilot families (read from `bank/spicy/pilot.js`, 30 cards, 27 slugs)

sex-toys 2 (spi-007, 026), fantasy-sharing 2 (019, 028), initiation 2 (021, 030), being-watched 1 (001), edging 1 (002), strip-poker 1 (003), positions 1 (004), oral-sex 1 (005), fantasy 1 (006), mutual-masturbation 1 (008), watching-partner 1 (009), masturbation 1 (010), orgasm 1 (011), power-exchange 1 (012), roleplay 1 (013), erotic-games 1 (014), sensory 1 (015), communication 1 (016), foreplay 1 (017), location 1 (018), change-over-time 1 (020), novelty 1 (022), fantasy-vs-reality 1 (023), messages 1 (024), desire 1 (025), asking 1 (027), curiosity 1 (029).

Pilot formats: 20 scenario, 5 choice, 5 Never Have I Ever. Pilot concepts that must not be asked again from another angle: being watched during masturbation, edging, strip poker, the position type I reach for, giving versus receiving oral sex, my relationship with my fantasies, which way to use a toy, mutual masturbation benefits, watching a partner, how open I am about solo time, orgasm order, which side of power exchange, a roleplay scenario pick (hotel-bar strangers, boss and assistant, doctor and patient, old flames), kind of adult game, sensory experience pick, how I communicate during sex, which part of the build-up I want more of, the setting of my best sex outside the bed, how I would share a fantasy, how my preferences changed, who initiates, familiar versus different, imagination versus real life, late-night message format, what makes me feel desired, and the five pilot confessions.

### Plan by topic family

"Slug" is the `family` value written on new cards. "Pilot slugs" are existing pilot families folded into the same plan family (pilot cards are frozen and keep their own slug). Total = pilot + new. No family is above 6% (the 10% ceiling is 25 cards).

| # | Plan family | New-card slug | Pilot slugs (count) | New | Total | Share | Example angles (all different from the pilot cards) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Sexual preferences | `preferences` | none | 12 | 12 | 4.8% | pace, touch pressure, how vocal I am, how long, intensity, lead and follow within a session |
| 2 | Attraction and desire | `attraction` | desire (1) | 10 | 11 | 4.4% | what I notice first, the quality that pulls me in, what makes me want someone, being wanted versus wanting |
| 3 | Initiation | `initiation` | initiation (2) | 10 | 12 | 4.8% | my usual signal, reading signals, saying no to the moment and yes to later, the timing of a first move |
| 4 | Intimacy and anticipation (adult) | `anticipation` | foreplay (1) | 10 | 11 | 4.4% | sex planned for later, interruptions, teasing across a day, waiting on purpose |
| 5 | Fantasy versus reality | `fantasy-vs-reality` | fantasy (1), fantasy-sharing (2), fantasy-vs-reality (1) | 9 | 13 | 5.2% | what happens when a fantasy is staged, which detail matters, fantasies I would never act on, a fantasy that changed |
| 6 | Adult roleplay | `roleplay` | roleplay (1) | 12 | 13 | 5.2% | rivals, a stranger in another city, replaying a first night, adult-age work and travel pairings, who leads the scene |
| 7 | Sexual communication | `communication` | communication (1), asking (1) | 10 | 12 | 4.8% | redirecting mid-sex, where I can talk about it, feedback, a debrief, asking for something new |
| 8 | Dirty talk | `dirty-talk` | none | 3 | 3 | 1.2% | the style of words, what is never said, a phrase that works |
| 9 | Long-distance intimacy | `long-distance` | messages (1) | 12 | 13 | 5.2% | video calls, the first hour of a reunion, suggestive messages, a visit planned around sex, intimate photos (non-graphic) |
| 10 | Adult games | `erotic-games` | erotic-games (1) | 8 | 9 | 3.6% | a jar of ideas, two truths and a fantasy, card and dice variants, forfeits, a hold-out contest |
| 11 | Romantic and sexual chemistry | `chemistry` | none | 10 | 10 | 4.0% | how I know it is mutual, instinct picks, what happens when we are alone, charge that builds |
| 12 | Personal experiences | `experiences` | none | 10 | 10 | 4.0% | funny moments, the best occasion, what I learned, travel and sex, confessions |
| 13 | Novelty versus familiarity | `novelty` | novelty (1) | 8 | 9 | 3.6% | how a new idea should arrive, surprises, a rut I fixed, trying something twice |
| 14 | Confidence and shyness | `confidence` | none | 8 | 8 | 3.2% | being seen in full light, the most self-conscious moment, what I say and what I hold back |
| 15 | Changes in preference over time | `change-over-time` | change-over-time (1) | 8 | 9 | 3.6% | what I enjoy now, what taught me, a taste that has gone, a taste that arrived late |
| 16 | Turn-ons and turn-offs | `turn-ons` | none | 10 | 10 | 4.0% | an everyday sight, what cools me off, a sound, a habit, what works at a dinner table |
| 17 | Curiosity and compatibility | `compatibility` | curiosity (1) | 10 | 11 | 4.4% | mismatched appetite, a yes, no, maybe list, a dealbreaker versus a negotiable, what I would trade |
| 18 | Solo play | `masturbation` | masturbation (1) | 4 | 5 | 2.0% | when and how often, what I use, together versus alone |
| 19 | Mutual masturbation | `mutual-masturbation` | mutual-masturbation (1) | 2 | 3 | 1.2% | a hold-out contest, taking turns |
| 20 | Being watched and watching | `being-watched` | being-watched (1), watching-partner (1) | 3 | 5 | 2.0% | a mirror, a performance, being observed while dressing |
| 21 | Oral sex | `oral-sex` | oral-sex (1) | 5 | 6 | 2.4% | the setup, taking my time, what I want to be told |
| 22 | Positions | `positions` | positions (1) | 5 | 6 | 2.4% | a position that did not last, stamina, furniture, what I would repeat |
| 23 | Sex toys | `sex-toys` | sex-toys (2) | 5 | 7 | 2.8% | choosing one, who controls it, a first purchase, a toy that stayed in the drawer |
| 24 | Edging and teasing | `edging` | edging (1) | 3 | 4 | 1.6% | teasing with no contact, a long build, stopping on purpose |
| 25 | Orgasm | `orgasm` | orgasm (1) | 5 | 6 | 2.4% | whose finish comes first when time is short, one finish or several, noise, afterglow |
| 26 | Power exchange | `power-exchange` | power-exchange (1) | 6 | 7 | 2.8% | a private rule for an evening, soft restraint, taking instructions, who decides the pace |
| 27 | Sensory play | `sensory` | sensory (1) | 4 | 5 | 2.0% | a no-talking rule, temperature, sound, scent |
| 28 | Striptease and strip games | `striptease` | strip-poker (1) | 3 | 4 | 1.6% | a private show, dressing for an audience of one, a dare that starts with clothes |
| 29 | Location | `location` | location (1) | 3 | 4 | 1.6% | being away from home, a borrowed place, which room I haven't used |
| 30 | Timing | `timing` | none | 4 | 4 | 1.6% | how long I want it to last, mornings versus nights, a quickie versus a long night |
| 31 | Afterwards | `afterwards` | none | 3 | 3 | 1.2% | what I want in the ten minutes after (practical, never cuddling or reassurance) |
| 32 | Clothing and presentation | `clothing` | none | 5 | 5 | 2.0% | what I want my partner to wear, what I wear to feel confident, a costume |

Totals: new 220, pilot 30, bank 250. Largest families are `fantasy-vs-reality`, `roleplay` and `long-distance` (13 each, 5.2%). The checker's 12% flag applies to slugs in the live bank, so while the bank is small it measures the batch-by-batch spread.

### Formats across the 250 (110 scenario, 28 Never Have I Ever, 3 black_box, 3 hold_breath, 106 choice)

| Format | Pilot | New | Bank | Share | Rules |
| --- | --- | --- | --- | --- | --- |
| scenario | 20 | 90 | 110 | 44% | Title plus a 30-130 word description that sets up a specific situation, preference or choice and stops. No definitions, no reassurance, no narrative. Question is a specific personal-preference question. Standard interest scale only for "how interested or how appealing" questions (about 25 of the 90); bespoke options for "which version" questions. |
| nhie | 5 | 23 | 28 | 11% | `Never Have I Ever: <specific confession>.` Mature, specific, non-judgemental. Options `I have.` and `I haven't.`, `shuffle: false`. Prefer-not-to-answer stays a separate control. |
| black_box | 0 | 3 | 3 | 1% | Exactly `Yes` and `No`. Only where a mutual yes genuinely lands (a shared "I would, if you asked"). **Dependency:** the existing test at `tests/unit/after_hours_pilot_bank.test.js` line 149 requires every non-NHIE Spicy card on a standard scale to equal the interest scale, so a Yes/No card fails it. Black box cards are scheduled for batches 2-4 and need a user-approved one-line test change (exempt `black_box`). None in batch 1. |
| hold_breath | 0 | 3 | 3 | 1% | 15 s quick-fire instinct picks. Every option is a real answer; the card never forces one. |
| choice | 5 | 101 | 106 | 42% | Four options typical, three or five when the idea needs it. Short, specific, no scale unless the question is "how interested". |

Per batch (55 cards): batch 1 scenario 23, nhie 6, black_box 0, hold_breath 1, choice 25; batch 2 scenario 22, nhie 6, black_box 1, hold_breath 1, choice 25; batch 3 scenario 23, nhie 6, black_box 1, hold_breath 1, choice 24; batch 4 scenario 22, nhie 5, black_box 1, hold_breath 0, choice 27. Scenario total 20 + 90 = 110 (at least 100 required). About a quarter of cards carry a `starter` (a conversation prompt, never a disclaimer).

Running scenario count: after batch 3 the live bank holds 90 scenario cards (pilot 20, batch 1: 23, batch 2: 24, batch 3: 23); batch 2 ran two over its row. Batch 4 therefore needs about 20 scenarios to reach the 110 target (the row says 22, which would give 112) and at least 10 to stay at 100 or more. Black box: 2 exist (spi-124, spi-150), batch 4 carries the third. Never Have I Ever: 23 exist, batch 4 carries 5 for 28. Hold breath: 3 exist (spi-055, 122, 192), none in batch 4.

### Authoring rules specific to Spicy

- No age warnings, consent slogans, reassurance, motivational language or instructional disclaimers. No "completely normal", "perfectly reasonable", "nothing wrong with", "no right answer", "everyone is different", "varies widely". No repeated "some people enjoy it, others do not" structure.
- No dictionary definitions of familiar acts. The description names a situation; it does not explain what an act is.
- No unsupported claims about sexual performance or physical outcomes.
- No generic "are you adventurous" questions, and no "is discussing or researching fantasies" question in place of the preferences themselves.
- Roleplay pairings are adult-age and adult-role only (strangers in another city, rivals, a work pairing, an adult "first night" replay). No teacher and student, no age cues.
- Long-distance cards (calls, messages, reunions) stay non-graphic.
- Options are meaningful, distinct and non-overlapping, with no obviously superior answer. Neutral options ("It depends", "None of these", "Something else") only where they fit.
- Spaceship content is rare and organic; zero is fine.

### Batch allocation (new cards per slug)

| Slug | Batch 1 (spi-031..085) | Batch 2 (spi-086..140) | Batch 3 (spi-141..195) | Batch 4 (spi-196..250) | New |
| --- | --- | --- | --- | --- | --- |
| preferences | 3 | 3 | 3 | 3 | 12 |
| attraction | 2 | 3 | 3 | 2 | 10 |
| initiation | 2 | 3 | 2 | 3 | 10 |
| anticipation | 3 | 2 | 3 | 2 | 10 |
| fantasy-vs-reality | 2 | 2 | 3 | 2 | 9 |
| roleplay | 3 | 3 | 3 | 3 | 12 |
| communication | 3 | 2 | 3 | 2 | 10 |
| dirty-talk | 1 | 1 | 0 | 1 | 3 |
| long-distance | 3 | 3 | 3 | 3 | 12 |
| erotic-games | 2 | 2 | 2 | 2 | 8 |
| chemistry | 2 | 3 | 2 | 3 | 10 |
| experiences | 3 | 2 | 3 | 2 | 10 |
| novelty | 2 | 2 | 2 | 2 | 8 |
| confidence | 2 | 2 | 2 | 2 | 8 |
| change-over-time | 2 | 2 | 2 | 2 | 8 |
| turn-ons | 2 | 3 | 3 | 2 | 10 |
| compatibility | 2 | 3 | 2 | 3 | 10 |
| masturbation | 1 | 1 | 1 | 1 | 4 |
| mutual-masturbation | 1 | 0 | 1 | 0 | 2 |
| being-watched | 1 | 1 | 0 | 1 | 3 |
| oral-sex | 1 | 1 | 2 | 1 | 5 |
| positions | 1 | 1 | 2 | 1 | 5 |
| sex-toys | 1 | 1 | 1 | 2 | 5 |
| edging | 1 | 1 | 0 | 1 | 3 |
| orgasm | 1 | 1 | 1 | 2 | 5 |
| power-exchange | 2 | 1 | 2 | 1 | 6 |
| sensory | 1 | 1 | 1 | 1 | 4 |
| striptease | 1 | 1 | 0 | 1 | 3 |
| location | 1 | 1 | 0 | 1 | 3 |
| timing | 1 | 1 | 1 | 1 | 4 |
| afterwards | 1 | 1 | 0 | 1 | 3 |
| clothing | 1 | 1 | 2 | 1 | 5 |
| **Batch total** | **55** | **55** | **55** | **55** | **220** |

Each later batch should land within +/-2 of its row for every slug and replace a plan example angle only with a genuinely distinct concept. Check the pilot list above and every earlier Spicy batch before writing. Record deviations in `docs/PROJECT_RECORD.md`.
