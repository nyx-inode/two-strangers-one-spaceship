---
inclusion: fileMatch
fileMatchPattern:
  - "js/content/**"
  - "js/ai/**"
---
# Storytelling and content

Source of truth: `js/content/*.js` and requirements.md (Req 6, 7). Tone rules: `product.md`.

## Missions (fixed at five)
1. First Contact. 2. Lost in Translation. 3. The Great Space Heist. 4. The Memory Nebula. 5. Destination Unknown.
Each has 4 options, shown on cards with short labels (`cards.js`) while the full option text in `missions.js` stays the accessible name and journal text.

## Outcomes
- `outcomes.js` holds 16 captain x copilot pairs per mission. Each pair has an `outcomeCategory` and a `collectibleCode`.
- Categories: harmony, chaos, standoff, mischief, blunder. Keep `OUTCOME_CATEGORIES` in `ai_templates.js` in sync.
- `sql/seed_outcomes.sql` must match `outcomes.js`; change both together.

## Collectibles (6)
`emergency_chocolate` (Emergency Chocolate Supply), `useless_compass` (World's Most Useless Compass), `broken_navigation` (Broken Navigation System), `last_brain_cell` (The Last Remaining Brain Cell), `alien_souvenir` (Suspicious Alien Souvenir), `golden_ticket` (Golden Ticket to Somewhere).

## Endings (4) and precedence
Evaluated in order, first match wins. `js/content/endings.js` and `sql/04_compute_ending.sql` implement the same rule. The live JS/SQL parity test is `tests/sql/ending_parity.test.js` (not run in the treasure-regression reconciliation checkpoint).
1. Starlight Synchrony: 3 or more harmony missions.
2. Glorious Detour: at least 2 special collectible moments, meaning revealed mission rows whose outcome grants `emergency_chocolate` or `golden_ticket`. Repeat outcomes count separately; the collectibles inventory stores each code once.
3. Beautifully Unqualified: 3 or more chaos missions.
4. Questionable Success: fallback.
Only revealed missions count.

## Ship's AI
- Deterministic and seeded; no network, no LLM. Same room and history give the same lines.
- Uses only revealed history, never an unrevealed decision.
- Do not reuse a template within a playthrough. Voice: dry, fond, slightly alarmed.
- Inside_Jokes (1 to 140 chars, `validate.js`) can be referenced back, as plain text.

## Character and relationship guidance
Show the pair's dynamic through consequences and callbacks (an earlier choice returns later), not through labels or scores. Never judge a player's personality.

## Future universe (roadmap, NOT implemented)
New missions, recurring aliens and cross-session arcs are ideas only. Adding any mission needs a Scope_Decision because the spec fixes five, plus matching outcomes, SQL seed, cards, themes and tests.
