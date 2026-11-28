# AIRLOCK authoring guide

Reused by every batch of the full-bank expansion (task 12.2). The approved pilot (`docs/AIRLOCK_PILOT_QUESTIONS.md`) is the editorial benchmark; `docs/AIRLOCK_PILOT_REVISIONS.md` records what was rejected and why. Pilot files (`bank/<category>/pilot.js`) are frozen. The coverage plan is `docs/AIRLOCK_TOPIC_PLAN.md`.

## 1. Files, ids, schema

- A batch is one module per category: `js/after_hours/bank/<category>/b01.js`, `b02.js`, ... exporting an array, for example `export const ROMANTIC_B01 = [...]`. Register it in `bank/<category>.js` (`ROMANTIC_BATCHES`, `DEEP_BATCHES`, ...). `collectBatches()` sorts by id number.
- Ids: `rom-`, `dep-`, `fun-`, `spi-` plus three digits, continuing from the last id and never reused. Batch sizes come from the plan (Romantic: four batches of 55).
- Allowed keys (`ENTRY_KEYS` in `validate.js`): `id, category, topic, family, format, title, description, question, options, shuffle, starter, timerSeconds, allowsFreeText, placeholder`. Anything else fails validation.
- `topic`: `<prefix>.<slug>`, lowercase, hyphenated, unique in the whole category (pilot included). One concept per topic.
- `family`: lowercase hyphenated slug from the topic plan. Reuse the plan's slugs so the checker's 12% limit measures the real spread.
- `format`: `choice` (default), `nhie`, `black_box`, `hold_breath`, `scenario` (spicy_18 only). `shuffle: true` for choice and hold_breath; `false` for nhie, black_box and the interest scale.
- `hold_breath` needs `timerSeconds` (5-60; use 15-20). `black_box` options are exactly `Yes` and `No`.
- `starter` (optional): one conversation starter shown after the reveal. About a third of cards carry one. It is a real question or sentence, not a prediction of the partner.
- Question: ends with `?`, one question mark, at most 280 characters, capitalised, no repeated words in a row, no two-sentence slogan opener. Options: 2-5, at most 140 characters each, no `[ ] < > \ \`` characters, no digits where a word reads better.
- Option style follows the pilot cards after rom-008: sentence case, no trailing full stop. Approved benchmark cards keep their original punctuation.

## 2. Universal writing rules

1. **Natural conversational British English**: favourite, realise, organise, colour, neighbour, centre, holiday, flat, jumper, cosy, pyjamas, rubbish. The checker rejects common US spellings (`US_SPELLINGS` in `bank_check.mjs`). Only the approved benchmark ids are exempt.
2. **First person for the answering player.** Questions use I, my and me for the person answering, and you for the partner. Each player answers for themselves. Never ask a player to predict, guess or judge what the partner would pick ("predict", "guess", "misread" are blocked).
3. **No introductory slogans, no appended filler.** The question starts with the question. No "for the record", no "keep it specific", no trailing "on an ordinary Tuesday", "in the kitchen", "alone at home" (full list under 4).
4. **No time, place or mood modifiers unless they are part of the idea.** "When it's freezing outside" belongs in a warm-up question; "on a Friday night" tacked on to any question does not.
5. **No reassurance or motivational language** ("it's completely normal", "there is no wrong answer", "you've got this"). No therapy tone: boundaries, self-care, healing, trauma, validate, emotional space, authentically.
6. **No corporate or academic words** (leverage, framework, dynamic as a noun, engage, journey, metrics, stakeholder, holistic).
7. **No forced spaceship references.** At most about 10% of a finished category, and only when the idea is genuinely a ship, a star or a planet idea. Zero is fine. Mind the checker: it matches substrings such as `moon` (honeymoon), `alien` (alienate), `warp`, `orbit`, `captain`, `the ship`.
8. **No filler.** Every word earns its place; cut "really", "very", "just" unless they carry the joke.
9. **Do not assume experience or a shared home.** Mix new couples, established couples and long-distance couples. Say "your place" or "my door", not "our flat" or "our bed", unless the idea is explicitly about living together.
10. **Gender-neutral.** No assumptions about who proposes, pays, drives or cooks. Avoid "boyfriend", "girlfriend", "wife", "husband"; use partner or you.
11. **Concept first.** Each card is one distinct idea. A new card must not be a reworded pilot card or an earlier batch card. Check the plan and the pilot list before writing.

## 3. Answer choices

- 3-5 options; four is typical, three or five occasionally.
- **Concrete**: a thing someone could do or say, not a trait or a feeling label.
- **Distinct and non-overlapping**: no option is a subset of another. The checker flags option pairs above 60% content-word overlap.
- **Plausible**: each option is something a real person would pick.
- **Same grammatical form**: all gerunds ("Turning up..."), all noun phrases ("A note..."), all clauses, or all imperatives. No stray fragment among full sentences.
- **No obviously superior option.** If one option sounds like the "correct" or nicest answer, rewrite the others to be as appealing, or rewrite it.
- **Do not mix frequency with preference** (never "Always", "Sometimes", "Never" beside kinds of thing).
- **Neutral options** ("It depends on the situation.", "None of these.", "Something else entirely.") only where they genuinely fit, never as a lazy fourth option.
- Cheeky or funny options are welcome in every category if they are still a real choice.

## 4. Banned phrases

Blocked by `validate.js` (`bannedFragments`) and `bank_check.mjs`:

- Prefix slogans: "for the record, this is about care", "keep it specific", "no performance required", "take the honest route", "the committee has requested honesty", "confidential, allegedly", "no dignity points are awarded", "bold, kind, and optional", "for consenting adults only", "say yes only when you mean yes", "a small thing, with big consequences", "this one can be gentle and true".
- Suffix phrases: "on an ordinary Tuesday", "during a quiet evening", "alone at home", "during a very serious workday", "in the kitchen", "at home with the door closed", "while imagining the next few years", "in a private cabin with an easy way to pause".
- Therapy-speak (Romantic and Deep): emotional steadiness, inner identity, moving through the world, emotional space, authentically, boundaries, self-care, healing, trauma, validate.
- Reassurance (Spicy): "completely normal", "plenty of people", "some people", "no right answer", "everyone is different", "interest varies" and the others in `REASSURANCE`.
- Hard denylist (every category, `validate.js`): minors and age words (kid, child, baby, girls, boys, young, virgin...), non-consent and coercion (force, no choice, or else, unconscious...), violence, humiliation, illegal substances and alcohol-state words (drunk, tipsy, wasted...), real-person and platform names, URLs and phone-like numbers. Explicit anatomy, act and power-play words are blocked everywhere except authored `spicy_18` text.

## 5. Duplicates

- Topic ids are unique within a category. Question text must not be identical or share 60% or more of its content words (4+ letters) with another question. Question + options sets are compared the same way.
- Bespoke option sets must not repeat. Only the standard scales in `scales.js` (interest scale, Never Have I Ever, Yes/No) may be reused.
- Beyond the checker: read the pilot list and earlier batches. Two cards that ask the same thing with different nouns are one card.

## 6. Voice by category

- **Romantic**: warm, specific, cheeky now and then, emotionally rewarding. Small true details beat grand gestures. The reader should smile at an option and want to tell their partner.
- **Deep**: starts a conversation, not an assessment. No "which flaw/fear/trait" scoring, no diagnosing tone. Options are stories or choices a person could talk about for ten minutes.
- **Funny**: observational, absurd, relatable. The humour is in the question and in the options, not in the label. Never Have I Ever lines are concrete and slightly embarrassing; choices end on a punchline option that is still plausible.
- **Spicy 18+**: mature, candid, playful, non-graphic. Scenario descriptions are 30-130 words, set the scene and stop; no padding, no reassurance, no definitions of the act. Direct adult words are allowed in authored text only. Consent screens already exist, so card copy never says "only if you both want to".

## 7. Formats

| Format | Use | Notes |
| --- | --- | --- |
| `choice` | Default, 3-5 options | Most cards. |
| `nhie` | Funny and Spicy only | Question `Never Have I Ever: ...`, fixed options `I have.` / `I haven't.`, `shuffle: false`. |
| `hold_breath` | A quick-instinct card | `timerSeconds` 15-20; the answer must be instinctive, not reasoned. A few per batch. |
| `black_box` | A Yes/No confession | Exactly `Yes` and `No`, `shuffle: false`. Reveals only a mutual result. At most 1-2 in the whole Romantic bank, only when the confession is genuinely good. |
| `scenario` | `spicy_18` only | `title` (3-60 chars) and `description` (30-130 words, one paragraph), then a question. |

## 8. Batch workflow

1. Read the plan row for the batch (`docs/AIRLOCK_TOPIC_PLAN.md`), the pilot cards and every earlier batch of the category.
2. Write the batch in `bank/<category>/bNN.js`, then register it in `bank/<category>.js`.
3. Run the checks below. Fix hard errors first, then reread every new card (not only the flagged ones) for filler, overlapping options, an answer to a different question, an obvious best answer, US spellings, awkward sentences and near-duplicate concepts.
4. Compare family counts with the plan (within +/-2).
5. Add a batch entry to `docs/PROJECT_RECORD.md`: ids, family counts, deviations, Not Tested items. Do not mark task 12.2 complete until all four categories are at target and the user approves.

## 9. Check commands

```
node scripts/bank_check.mjs                 # hard errors, family and spaceship flags
node scripts/bank_check.mjs --strict        # flags become errors
node scripts/bank_batch_report.mjs --since rom-030     # reads only the new cards (use the last id of the previous batch)
node --test tests/unit/after_hours_pilot_bank.test.js tests/unit/after_hours_bank_targets.test.js tests/unit/after_hours_dedupe.test.js tests/unit/after_hours_preview.test.js tests/unit/after_hours_generator.test.js
node --check js/after_hours/bank/<category>/bNN.js
git diff --check
```

Do not run the full suite for a content batch. No live Supabase tests. Anything not played in a browser is **Not Tested**.
