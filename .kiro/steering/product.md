---
inclusion: always
---
# Product

**TWO STRANGERS, ONE SPACESHIP.** Tagline: "Two people. One questionable spaceship. An alarming number of bad decisions."
Authoritative requirements: `.kiro/specs/two-strangers-one-spaceship/requirements.md` (Req 1 covers identity and tone). Do not copy requirement text here.

## What it is
- Two-player, asynchronous, remote co-op browser game. Captain and Co-Pilot join one room by invite URL and need not be online together.
- Each mission both players pick one of 4 options in secret. The reveal happens only when both have chosen. The server stores the result in a shared Ship's Log.
- The Ship's AI is a deterministic, client-side commentator (no external LLM, no accounts).

## Tone
Playful, witty, mildly sarcastic. It is a comedy adventure that happens to reveal how two people think. It is not a personality quiz, a test or a scoring tool. Nobody "wins"; bad decisions are the fun. Keep copy short and kind to both players.

## Content shape
- 5 fixed missions: First Contact, Lost in Translation, The Great Space Heist, The Memory Nebula, Destination Unknown.
- Outcomes come from the pair of choices, 4 x 4 per mission. Details are in `storytelling.md`.

## Priorities
- **P0** must-have for the initial build (rooms, private simultaneous decisions with RLS, reveal, persistence, 5 missions, Ship's AI, basic log, security).
- **P1** only after every P0 item is verified (alien creator, inside jokes, secret messages, easter eggs, journal export, per-mission palettes).
- **P2** excluded (see Out of Scope in requirements.md): more than 5 missions, chat, external AI APIs, accounts, payments, lobbies, native apps, analytics.
- Priority work never jumps ahead of unverified P0 or security work.

## Long-term direction (roadmap only, NOT implemented)
A larger expandable universe: more missions, recurring characters, richer relationship arcs across sessions. Any of it needs an explicit Scope_Decision in `docs/PROJECT_RECORD.md` first, because the spec fixes five missions.
