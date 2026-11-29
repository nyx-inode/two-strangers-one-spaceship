# Elysium treasure rewards (SD-14)

Current status (task 13.4): SD-14 Phases 1–4 are complete and closed. SQL/07 is applied and verified on the approved throwaway target `dqzzmdwimuwdtpfpwhcp.supabase.co`; production application remains pending. Automated and accepted live evidence is recorded below. The user-performed final Treasure Chest and collection-sharing browser verification and the previously recorded real Chrome two-profile run are separate evidence classes and are accepted. Ending gameplay balance verification is deferred. Historical phase notes below are retained as an audit trail and are superseded by the later closure section.

## Phase 1 audit

### Physical treasures: the real count
- **Catalogue (`js/content/treasures.js` `TREASURES`): 5 genuine treasures**, one per mission: `whispering_seed` Whispering Seed (M1), `babel_pearl` Babel Pearl (M2), `starlight_compass` Starlight Compass (M3), `frozen_memory_shard` Frozen Memory Shard (M4), `heart_of_the_cosmos` Heart of the Cosmos (M5). Only these can be "discovered and kept": the chest compartments, `markFound` and `summary` all key on these five codes.
- **Reachable today: 1 of 5.** `SPOTS` has an entry for Mission 1 only: five hotspots, one genuine (`roots` at 693,425, treasure `whispering_seed`) and four red herrings (`mushl`, `vine`, `river`, `mushr`). Missions 2 to 5 have **no spots and no viewpoints**, so Babel Pearl, Starlight Compass, Frozen Memory Shard and Heart of the Cosmos exist only as data and as SVG art. They cannot currently be obtained (task 13.3 must create their discovery paths; candidate coordinates in `docs/TREASURE_SPRITE_MANIFEST.md` are marked "to be verified").
- **Herrings are not keepable.** Herring spots only show a line (cycled) and award nothing; they are not in `TREASURES`, have no chest compartment, and `kind` is never rendered. There are 4 herring hotspots using 3 sprites (`cap_mushroom` twice, `vine_bulb`, `glow_pebble`).

### The user's five names against the catalogue
| User's preferred name | Reward | Catalogue match | Discrepancy |
|---|---|---|---|
| Whispering Seed | 31 The Golden Ticket | `whispering_seed` (exact) | none; the only mappable one |
| One Very Dramatic Lightbulb | 01 The Confession Pass | none. Text comes from the `vine` herring ("Estimated value: one very dramatic lightbulb", sprite `vine_bulb`) | herring, not a treasure; no id |
| Magical Mushroom | 11 Netflix Royalty Pass | none. Nearest: `mushl`/`mushr` herrings (`cap_mushroom`). The name "Magical Mushroom" appears nowhere in code | ambiguous (two spots) and a herring |
| Rock With Confidence Issues | 21 The Wardrobe Director | none. Text is a line of the `river` herring (`glow_pebble`) | herring |
| Pebble That Will Not Be Taking Autographs | 02 Love Letter Delivery | none. Another line of the **same** `river` herring | the "rock" and the "pebble" are one object, so two preferred names have one physical object |

Nothing was renamed. Four of the five fixed mappings have no catalogue treasure. Per the instruction they are not assigned elsewhere: rewards 01, 02, 11 and 21 stay reserved (out of the random pool) and are reported in `UNRESOLVED_FIXED`. **Decision needed from the user** before 13.3: either promote those herring objects to genuine treasures (new ids, e.g. `vine`, `mushl`, `river` rock and pebble as separate objects, which also needs art and chest slots), or drop those four fixed mappings. With the current catalogue, 4 non-fixed treasures draw from the remaining 45 rewards.

### Artwork sources and rendering
- The five genuine treasures and the chest emblem: inline SVG built through `js/svg.js` in `js/art/treasure_art.js` (`ART` map; `buildTreasureArt` for chest and inspection, `buildTreasureSprite` for Explore Mode). Herrings: `SPRITE_ART` (`cap_mushroom`, `vine_bulb`, `glow_pebble`), also SVG.
- No raster treasure sprites exist. `docs/TREASURE_SPRITE_MANIFEST.md` specifies optional painted WebP sprites at `assets/elysium/treasures/<id>.webp` (13 objects, 5 genuine and 8 herrings); none supplied.
- The only reward-related raster is `assets/Artwork relics/ElysiumTicket.png` (846x900, tracked, sha256 `2a73acb2...c5fc`). It is not used by any code yet.
- Baseline: `docs/ELYSIUM_ARTWORK_BASELINE.json` (44 asset files plus sha256 of the serialised markup of 17 SVG builder outputs). `node scripts/artwork_baseline.mjs --verify` checks it and compares tracked files to commit `7521efd`.

### Discovery, availability and ownership
- Explore Mode (`js/explore.js` `exploreAvailable`): only Mission 1, only while the journey phase is idle, only when the real panorama is showing, default on (`?explore=0` disables). Hotspots are stationary master-pixel coordinates; a camera pans between four Mission 1 viewpoints.
- Missions 2 to 5 never offer Explore Mode. Because it is tied to the current mission number, once the room moves past Mission 1 the Mission 1 spots are **inaccessible** and, after completion, there is no Elysium revisit route. A missed Whispering Seed cannot be recovered.
- Discovery state is in memory only: `explore_ui.js` keeps `seen`/`found` spot ids and calls `markFound(code)` in `js/treasure_demo.js` (a module-level Set). Per player, per page, lost on reload, never sent to the server, no timestamps. The chest UI itself says "Demonstration data ... not saved, not shared".
- `?demo=all` (`fillDemo`) fills all five compartments for review.

### Treasure Chest persistence
Local-only prototype. `treasure_chest_ui.js`/`treasure_chest_view.js` read `demoFound()`. No API call, no Realtime, no localStorage.

### Collectibles versus treasures
Two separate systems that do not overlap in code or data.
- **Collectibles** (`js/content/collectibles.js`): six outcome-earned items (`emergency_chocolate`, `useless_compass`, `broken_navigation`, `last_brain_cell`, `alien_souvenir`, `golden_ticket`). Server-assigned on reveal in `submit_decision`/`advance_mission` from `mission_outcomes`, stored in `public.collectibles`, read via `api.js` into `state.collectibles`. Used by ending computation (`compute_ending` in `sql/04_compute_ending.sql` and its mirror `computeEnding` in `js/content/endings.js` read `emergency_chocolate` and `golden_ticket`), by the journal (`js/journal.js`, rendered under "Collectibles" in `main.js`), the Ship's AI (`ai/ships_ai.js`) and the Mission Log lines ("found: ...").
- **Treasures** (`js/content/treasures.js`): five hunt items, local only.
- **Name overlap to note:** the collectible `golden_ticket` ("Golden Ticket to Somewhere", an outcome item that feeds the ending) is not the reward 31 "The Golden Ticket" (a redeemable favour attached to the Whispering Seed). Keep them distinct.
- The unapplied PROP-03 SQL proposed adding the five treasure codes to `collectibles.code`; that would have mixed the systems.

### The cockpit Collectible section
- Location: `renderReveal` in `js/main.js` (about lines 460-470): after a reveal, if `view.collectibleCode` resolves via `getCollectible`, a `div.collectible-chip` with a "Collectible" label (`.chip-label`), name (`.chip-name`) and description (`.chip-desc`) is added to the `.result-badges` row. Styles: `css/stage.css` lines ~88-100 and the forced-colours rule at ~123. No test references it.
- Task 13.3 may remove this chip block, its CSS, and nothing else. It must **not** remove: `collectibleCode` in `mission_view.js`/`log_view.js`/`journal.js`, the `collectibles` table or RPC inserts, `computeEnding` inputs, the Mission Log "found:" text, the journal Collectibles list, the Ship's AI souvenir line, or the Keepsakes block in the chest. (The Keepsakes block is a separate display of the same data; whether it stays is a 13.3 decision.)

### Routes, navigation, export, preview
- Routes (`js/route.js`): hash routes; the room is one route. The Ship's Log (Mission Log and Treasure Chest tabs) is reachable while the room is active or completed. A completed room opens on the saved journal. There is no route to Elysium after the adventure and no way to replay Explore Mode.
- Image export: none in the game. The only download code is the AIRLOCK preview (`js/after_hours/preview_ui.js`, a blob link). Nothing exports PNG from a canvas; the voucher exports are new work for 13.2.
- Preview architecture: `js/after_hours/preview_gate.js` allows a preview only on a local host (`localhost`, `127.0.0.1`, `::1`) with `?preview=airlock`. It is AIRLOCK-specific, so 13.2 needs its own gate (same rules, different parameter) rather than editing the AIRLOCK file. Read only here.

### SQL and persistence needed for Phase 3 (not applied)
- **PROP-03 is not deployed.** `docs/proposals/PROP-03_claim_treasure.sql` its own header says "PROPOSAL ONLY. NOT APPLIED. NOT TESTED"; it lives outside `sql/` (which holds 01 to 05 only), and `grep -i treasure sql/` finds nothing. The live database was not queried; this is a repository inference.
- Needed in Phase 3: (1) per-room persisted reward assignment (`assignmentVersion`, `bankVersion`, map treasure to reward), written once; (2) per-player discovery records (room, player, treasure, discovered_at) with an idempotent server-side claim RPC (SECURITY DEFINER, membership check, fixed search_path); (3) entitlements per player with expiry derived from discovery time (reward 11); (4) redemption requests and states (Available, Requested, Accepted/Awaiting fulfilment, Redeemed, Expired) with requested_at, accepted_at, fulfilled_at and deadlines (redeem and fulfil are separate clocks); (5) RLS: a player reads their own entitlements and the partner's, writes only through RPCs; (6) Realtime stays off the new tables or is limited per the security rule (nudge only); (7) a separate table or code set so `collectibles` and `compute_ending` are untouched. All of it needs the user's approval and a Layer A/B test plan.

## All 50 favours

| id | category | title | validity | fulfilment |
|---|---|---|---|---|
| 01 | romantic | The Confession Pass | anytime | none |
| 02 | romantic | Love Letter Delivery | anytime | prompt |
| 03 | romantic | The Five Reasons | anytime | none |
| 04 | romantic | Pocket-Sized Poetry | anytime | none |
| 05 | romantic | Good Morning VIP | anytime | morning_after |
| 06 | romantic | The Bedtime Broadcast | anytime | none |
| 07 | romantic | Digital Flower Delivery | anytime | none |
| 08 | romantic | The Memory Keeper | anytime | none |
| 09 | romantic | The Nickname Licence | anytime | active_for_days 7 |
| 10 | romantic | Future Us | anytime | none |
| 11 | virtual | Netflix Royalty Pass | within 30 days of discovery | none |
| 12 | virtual | Date Night Dictator | anytime | none |
| 13 | virtual | The DJ Takeover | anytime | none |
| 14 | virtual | Gaming Partner Summons | anytime | none |
| 15 | virtual | Dinner Across the Universe | anytime | none |
| 16 | virtual | The Movie Marathon | anytime | none |
| 17 | virtual | Surprise Date Ticket | anytime | within_days 30 |
| 18 | virtual | The YouTube Rabbit Hole | anytime | none |
| 19 | virtual | Karaoke Immunity | anytime | none |
| 20 | virtual | Breakfast Together | anytime | none |
| 21 | playful | The Wardrobe Director | anytime | none |
| 22 | playful | Selfie Summoning Spell | anytime | none |
| 23 | playful | The Flirt-Off | anytime | none |
| 24 | playful | Face of the Day | anytime | none |
| 25 | playful | The Voice Actor | anytime | none |
| 26 | playful | Compliment Ambush | anytime | within_hours 24 |
| 27 | playful | The Dramatic Declaration | anytime | none |
| 28 | playful | Profile Picture Privilege | anytime | active_for_hours 24 |
| 29 | playful | The Photo Recreation | anytime | none |
| 30 | playful | Certified Heartbreaker | anytime | none |
| 31 | thoughtful | The Golden Ticket | never_expires | none |
| 32 | thoughtful | Personal Research Assistant | anytime | none |
| 33 | thoughtful | The Decision Escape Card | anytime | none |
| 34 | thoughtful | Emergency Cheer-Up Kit | anytime | none |
| 35 | thoughtful | The Snack Ambassador | anytime | none |
| 36 | thoughtful | Tiny Problem Department | anytime | none |
| 37 | thoughtful | The Motivation Hotline | anytime | none |
| 38 | thoughtful | Personal Playlist Curator | anytime | none |
| 39 | thoughtful | The Internet Treasure Scout | anytime | none |
| 40 | thoughtful | One Hour of Undivided Attention | anytime | none |
| 41 | silly | The Terrible Portrait | anytime | none |
| 42 | silly | Meme Procurement Officer | anytime | none |
| 43 | silly | The Ridiculous Presentation | anytime | none |
| 44 | silly | Personal Weather Report | anytime | none |
| 45 | silly | The Childhood Archive | anytime | none |
| 46 | silly | The Embarrassing Lore Token | anytime | none |
| 47 | silly | The Official Award Ceremony | anytime | none |
| 48 | silly | The Snack Review Commission | anytime | none |
| 49 | silly | The Mystery Message | anytime | within_hours 48 |
| 50 | silly | The Time Capsule | anytime | open_after_days 30 |

Full text lives in `js/content/rewards.js` (`BANK_VERSION = 1`). Reward 31 carries `rewardArt` = `assets/Artwork relics/ElysiumTicket.png` and a `note`. Variants the user wrote in the fixed-mapping section (not used; the bank wording is canonical): 21 "or ask for a spontaneous selfie"; 02 "Entitles you to one handwritten note..."; 31 "One reasonable wish or favor from your copilot, redeemable anytime."

## Artifact mappings

Superseded by the user's catalogue decision (13.2 corrections): nine physical treasures, fixed mappings lightbulb 01, mushroom 11, rock 21, whispering seed 31, pebble 02. See below.

## Validity and fulfilment rules

Validity is when the holder may request redemption; fulfilment is what the partner owes after acceptance. Two clocks.
- 11: redeem within 30 days of discovery. 31: never expires. All others: redeem anytime.
- 17: arrange within 30 days of accepted redemption. 05: the morning after acceptance. 02: promptly after acceptance. 26: within 24 hours. 49: within 48 hours. 09: active for 7 days. 28: active for 24 hours. 50: open 30 days after acceptance. All others: no fulfilment timing.

## Assignment behaviour and versioning

`js/content/reward_assignment.js`: `assignRewards({ adventureSeed, treasureIds, bankVersion })` returns `{ assignmentVersion, bankVersion, assignments, unresolvedFixed }`.
- Treasure ids are de-duplicated and sorted, so input order and discovery order do not matter. Fixed mappings apply to present treasures. The other treasures take the first N of a seeded shuffle (local mulberry32, no AIRLOCK import) of the 45 non-fixed rewards, so there are no duplicates while the pool allows. Rewards 01, 02, 11, 21 and 31 are never in the pool.
- The result depends on the set of treasure ids. Adding a treasure later could change others' rewards, so **Phase 3 must persist the full result per room** on first computation. `assignmentFor(room, treasureIds)` returns `room.rewardAssignment` untouched when valid, otherwise computes from `room.id`. An unknown `bankVersion` throws. Any bank text edit that keeps ids is safe; changing ids, order or the algorithm requires bumping `BANK_VERSION` or `ASSIGNMENT_VERSION`.
- Golden Ticket guarantee: reward 31 is always given to `whispering_seed` when it exists, which it does. If that treasure were removed, 31 would be unassigned; the proposal would be Heart of the Cosmos (final mission), pending the user's decision.

## Status
- Done: audit, artwork baseline script and JSON, rewards bank, assignment, tests (`tests/unit/rewards.test.js`).
- Done in 13.2: voucher renderer and local preview (see "Voucher renderer (SD-14 Phase 2)" below).
- Not done (by design): wiring, SQL, UI, treasure paths for missions 2 to 5.
- Browser checks: Not Tested.

## Voucher renderer (SD-14 Phase 2, task 13.2)
**Files.** `js/vouchers/voucher_layout.js` (pure layout, wrapping, sanitising, formats, colours; tested with a fake measurer), `voucher_render.js` (canvas drawing, injectable canvas/document/image loader, no DOM insertion), `preview_data.js` (preview artifacts and `buildVoucherData`), `preview_gate.js`, `preview_ui.js` (panel), `css/voucher_preview.css` (loaded by the preview only), tests in `tests/unit/vouchers.test.js`. `js/main.js` has one gated import, one gate constant and one route branch, mirroring AIRLOCK.
**Preview URL.** `http://localhost:<port>/?preview=treasure#/preview/treasure`. Requires a local host AND the parameter. No Supabase, room, session or storage; choices live in memory. The four herring items (lightbulb, mushroom, rock, pebble) are Mission 1 red herrings, not catalogue treasures, and the preview says so in its own UI. Nothing is wired to gameplay.
**Reference characteristics reproduced** (sampled with canvas `getImageData` from `ElysiumTicket.png`, 846x900): background `#111023`; halo `#18152e` outer and `#251e3d` inner ellipses; gold title `#f3dba6`, ELYSIUM `#e8cf94`, sparkles `#e7c989`; ticket `#d5b77a` with `#76572e` detail; star dots `#8f88a1`; divider `#564868`; header lavender `#cfc3e8`, other grey text `#dedfdd`, description `#fcf2ff`, note `#ccb9e4`. Layout: three-line header (13 px, ELYSIUM 20 px bold, 15 px), diagonal star trail, concentric halo, two four-point sparkles, small uppercase line, 26 px bold title, 19 px description, 16 px italic note, divider x 7-842 at y 704, VALIDITY and REDEMPTIONS columns centred at x 212 and 637, outlined pill (7.5, 794.5, 831x49, radius 10), footer. Measured text widths in the render match the reference within about 1-2 percent (header 242 vs 240, certificate 260 vs 260, description 398 vs 404, footer 317 vs 320 px). Fonts are the system stack only.
**Headline override (user).** Every voucher except the Golden Ticket uses the ARTIFACT name as the gold headline. The reward title goes in the small uppercase line above it as `UNLOCKED · THE CONFESSION PASS` (the reference's `DISCOVERED ARTIFACT · NAME` position, chosen because it keeps the reference hierarchy). The Golden Ticket voucher follows the reference exactly: `DISCOVERED ARTIFACT · WHISPERING SEED`, headline `The Golden Ticket`, and the description line `One reasonable wish or favor from your copilot.` (a presentation override in `preview_data.js`; the bank text in `rewards.js` is longer and unchanged). Its VALIDITY reads `Anytime` as in the reference, although the rule is `never_expires`; other never-expiring rewards would read `Never expires`.
**Golden Ticket handling.** The renderer draws the source rectangle x 6, y 118, 834x430 of `assets/Artwork relics/ElysiumTicket.png` (ticket, halo, sparkles and star trail; the file is never modified), loaded through `safeAssetUrl` (the space becomes `%20`). The Whispering Seed art appears as a small medallion left of the artifact line.
**Other art.** Existing builders in `js/art/treasure_art.js`, unchanged: lightbulb `vine_bulb`, mushroom `cap_mushroom`, rock and pebble both `glow_pebble`, seed `whispering_seed`, catalogue treasures via `buildTreasureArt`. The SVG node is serialised with `XMLSerializer` into a `data:` URL image. **Finding: there is no distinct art for the rock and the pebble; both vouchers show the same sprite** (they are two lines of the same river hotspot). A distinct pebble sprite needs new artwork, which is out of scope.
**Layout rules.** Headline wraps to 3 lines and steps 26 to 20 px; description and note wrap fully (floors 15 and 13 px); the illustration area shrinks first (down to 240 px high), then text steps down tier by tier, and as a last resort the certificate grows taller. Nothing is truncated or clipped. Text is drawn with `fillText`; dynamic strings are stripped of control and bidi characters and capped (name 60, title 60, description 400, note 160, person 24). Display names are off by default and add a `For X · from Y` line under the header.
**Statuses.** UNREDEEMED, REQUESTED, ACCEPTED · AWAITING, REDEEMED (tinted pill plus a ringed seal drawn by the renderer), EXPIRED (dimmed art, grey pill).
**Formats and export sizes.** Original 846x900 logical, exported at 2x = 1692x1800 (aspect 0.94). Story 1080x1920 and feed 1080x1350: the original composition at the largest uniform scale that fits (1.277, so 1080x1149), centred, with extra star dots and two sparkles around it; never stretched or cropped. Save PNG uses `canvas.toBlob`, an object URL and a download link; no network. Save is disabled when a render reports an error (an artwork load failure draws a fallback panel and returns `ok:false`).
**Screenshots** (`docs/screenshots/vouchers/`, about 4 MB): `orig-1..5-*.png` (five vouchers), `story-golden-ticket.png`, `story-mushroom.png`, `feed-lightbulb.png`, `redeemed-rock.png`, `longest-test.png` (longest name, description, note, names), `accepted-names-pebble.png`, `preview-1440x900-top.jpg`, `preview-1440-full.jpg`, `preview-390x844-top.jpg`, `preview-390-full.jpg`.
**Fidelity versus the reference.** Close: colours, geometry, hierarchy and the Golden Ticket illustration (it is the original pixels). Differences: the reference font is not identifiable, so system-font glyphs differ slightly; ELYSIUM sparkle glyphs (`✧`) come from a fallback font; the drawn sparkles are quadratic-curve approximations of the originals; the star trail is a deterministic imitation, not the exact dot positions (except for the Golden Ticket, which uses the original pixels); the pill border colour is an estimate.
**Not Tested.** Safari, Firefox, real phones, native share sheets, high-DPI hardware, an actual file download to disk (the blob, type and filename were checked in headless Chrome), and any production host. The preview and exports were checked in headless Chrome only (1440x900, 390x844).

## SD-14 Phase 2 corrections (13.2 follow-up)

### Catalogue of nine physical treasures (user decision)
`js/content/treasures.js` exports `PHYSICAL_TREASURES` (data only). `TREASURES` stays the five catalogue treasures, because the local chest prototype, Explore Mode and their tests key on exactly five (chest UI, hotspots and discovery paths are 13.3).

| id | name | source | artwork (existing builder) | fixed reward |
|---|---|---|---|---|
| `dramatic_lightbulb` | One Very Dramatic Lightbulb | promoted herring (`vine`) | sprite `vine_bulb` | 01 |
| `magical_mushroom` | Magical Mushroom | promoted herring (`mushl`) | sprite `cap_mushroom` | 11 |
| `confident_rock` | Rock With Confidence Issues | promoted herring (`river`) | sprite `glow_pebble` (shared) | 21 |
| `whispering_seed` | Whispering Seed | catalogue | `buildTreasureArt` | 31 (Golden Ticket, real PNG crop) |
| `autograph_pebble` | Pebble That Will Not Be Taking Autographs | promoted herring (`river`) | sprite `glow_pebble` (shared) | 02 |
| `babel_pearl`, `starlight_compass`, `frozen_memory_shard`, `heart_of_the_cosmos` | catalogue names | catalogue | `buildTreasureArt` | interchangeable, from the other 45 |

Assignment (`ASSIGNMENT_VERSION` 2): fixed mappings above; the four catalogue treasures draw from the 45 non-fixed rewards by a seeded shuffle, indexed by the treasure's rank among all non-fixed catalogue ids. A treasure's favour therefore depends only on the room seed and its own id, never on discovery order, input order or which other treasures are passed (property test). No duplicates. Version bumped from 1 because outputs changed. **No migration needed now:** nothing is persisted (no SQL applied, module not wired), so no stored version-1 assignment exists anywhere. Phase 3 must store `assignmentVersion` and `bankVersion` with each room's result.

### Rock and Pebble artwork
Inspected: `js/art/*` (treasure sprites, avatars, card icons, elysium painters), explore builders, `assets/elysium/*` layers (planet_sphere, water motion, mist, foreground edges, bioluminescent points) and the three relic JPEGs. **No suitable distinct existing sprite exists, so Rock and Pebble still share `glow_pebble`.** Rejected: relic 1 (carved alien stone slab on a hangar floor: ornate and artefact-like, not a plain rock, with an unremovable scene background); relic 2 (glowing seed pods on a dark plain: fits seeds, not stones; the Whispering Seed already has art); relic 3 (violet crystal on dark rocks: a crystal, and its rocks are out-of-focus background bokeh with no cut-out); `planet_sphere`/`planet_rings` (a planet); `water_motion_*` (water); the floating `rocks` layer of `elysium_art.js` (distant islands, not a hand-sized object); all JPEGs lack alpha, so any use would need a hard crop of a scene. Nothing was redrawn, recoloured or generated. A distinct pebble or rock needs new artwork (user decision).

### Root cause of the wrong validity ("Anytime" for Netflix Royalty Pass)
The long-text stress fixture in the preview replaced the reward title and description with the longest bank entry (Netflix Royalty Pass) but kept `rewardId` 31 (Golden Ticket). Validity was stored on the voucher data as a pre-computed string (`validityText`, forced to "Anytime" for reward 31), so the layout showed a value that belonged to a different reward. Fix: `normaliseVoucher` no longer reads any validity or status text from the data; it resolves both from `rewardId`, `discoveredAt` and `now` through the shared module, and the stress fixture now swaps the whole reward. Test: a stale `validityText: 'Anytime'` on Netflix data is ignored.

### Timing module `js/content/reward_timing.js`
`resolveTiming(rewardOrId, { discoveredAt, acceptedAt, redeemedAt })` returns:
- `redemptionDeadline` `{ kind: anytime | window | never, at, label }`: Netflix = discoveredAt + 30 days (`Until 30 Dec 2025`), or `Within 30 days of discovery` when discovery is unknown; Golden Ticket kind `never` (label `Anytime`, as in the reference image); others `anytime`.
- `fulfilmentDeadline` relative to `acceptedAt`: 17 within 30 days; 26 within 24 hours; 49 within 48 hours; 05 noon UTC the morning after acceptance (time zones are not in the data model, documented approximation); 02 `Promptly` (no clock); 50 opens 30 days after acceptance.
- `activeDuration`: 09 Nickname Licence 7 days; 28 Profile Picture Privilege 24 hours (`until` when `redeemedAt` is known).
- `isExpired(now)`: only the redemption deadline can expire a reward; exactly at the deadline is valid, one millisecond later expired. `effectiveStatus(state, timing, now)`: only an `available` entitlement lapses to `expired`; `requested`, `accepted` and `redeemed` keep their state after the deadline, and fulfilment schedules never expire anything.
Audit: all ten rewards with timing text have the matching rule and no other reward has one (test). The renderer, preview and (13.3) chest must use this module; the server must mirror it (see Phase 3).

### Status labels
Presentation only; internal ids unchanged. `available` READY TO REDEEM, `requested` REDEMPTION REQUESTED, `accepted` ACCEPTED · AWAITING FULFILMENT, `redeemed` REDEEMED (stamp kept), `expired` EXPIRED. An `available` entitlement past its deadline renders EXPIRED, never READY TO REDEEM. `voucher_export.js` takes voucher data and returns a PNG Blob only; saving or sharing cannot change state (tests: no state/server imports, input not mutated).

### Layout and formats
- Divider and status bar inset 40 logical px (was 7), aligned with each other. Ordinary illustrations drawn 15% larger in their halos (box 345, was 300). Headlines use a balanced wrap, so a two-line headline no longer leaves one word alone. No new decorative elements; Golden Ticket composition unchanged apart from the shared spacing.
- Story 1080x1920 is recomposed, not scaled: a fixed 1.2 scale over an 846x1600 logical canvas. Header near the top (first text 284 px from the top, safe zone 250), halo and art centred in the upper-middle area at up to 1.3x (1.0 for the Golden Ticket crop, which is already 834 of 846 wide), reward line, headline and description below, validity columns and status bar lower, footer ending about 1620 px (safe zone 300 from the bottom), text at least 64 px from the sides. Star trail is remapped over the taller zone. Tests assert the safe zones for the longest text.
- Original and Feed: spacing fixes only. Feed is still the uniform fit.
- Wrapping: the real-length stress headline `Pebble That Will Not Be Taking Autographs Anywhere Near Me` (58 characters; the actual name is 41 and does not wrap at 26 px) wraps to two lines at the default 26 px in all three formats; blocks never overlap; no ellipsis; font floors respected. Long text shrinks the art first (down to 240 high), then the text tiers, and only then grows the certificate (original/feed); the full description is always drawn.

### Personalisation and privacy
`displayNamesFor({ ownerRole, captainName, copilotName })` (in `preview_data.js`): owner = the role holding the favour is "For", the other role is "from". Off by default. Names are sanitised (control and bidi characters stripped, 24 characters). The layout reads only whitelisted fields, so room ids, invite codes, tokens, emails, answers and internal ids on the input object can never be drawn (test over every format).

### Preview
`http://localhost:<port>/?preview=treasure#/preview/treasure` (gate unchanged: local host AND parameter). Nine treasure thumbnails, all 50 rewards, every status, three formats, owner-role selection with names, discovery fixtures labelled "Test fixture: discovered 29 / 31 days ago" next to the real date picker, two stress buttons (full, two-line headline), a caption with the resolved validity and shown status. No Supabase writes, no room data.

### Exports (`docs/screenshots/vouchers/`, 6.2 MB, headless Chrome 2x, system fonts)
`orig-1..9-*.png` (nine originals, 1692x1800), `story-golden-ticket.png`, `story-mushroom.png` (1080x1920), `feed-lightbulb.png` (1080x1350), `personalised-compass.png` (For Sam · from Alex, owner = Co-Pilot), `redeemed-rock.png`, `expired-netflix-31-days.png`, `headline-stress-original.png`, `headline-stress-story.png`, `preview-1440.jpg`. Inspected visually, see the PROJECT_RECORD entry for the honest description. Real GPU, Safari/Firefox, phones, share sheets: Not Tested.

## Phase 3 implementation plan (13.3; NOT implemented, needs the user's approval)

### (a) Discovery placements
Looked at the five `assets/elysium/destinations/*.webp` frames (01 and 02 are 1280x720, 03 to 05 are 1920x1080; the Mission 1 Explore master is a different 1881x836 image). Coordinates below are **fractions of each frame** (x%, y%), so a future presentation layer can place hotspots on any size. File names and content do not match everywhere (e.g. `04_planet_vista.webp` is a root tunnel, `03_ancient_treeline.webp` is the great tree with moons): placements follow the pictures. Explore Mode exists only for Mission 1 today and must be generalised to the five frames (presentation layer only: per-mission frame size instead of the single `MASTER`, per-mission spots and viewpoints in data).

| Mission / frame | Treasure | Hides in (visible feature) | Position | Viewpoint |
|---|---|---|---|---|
| M1 `01` arrival valley | Dramatic Lightbulb | the string of glowing yellow lights in the left foliage; keeps the existing `vine` hotspot (master 522,298 = 27.7%, 35.6%) | about 20%, 31% on this frame | left bank |
| M1 | Magical Mushroom | the big purple-capped mushroom on the right bank; keeps `mushl` (master 8.8%, 86.3%) or, better, `mushr` (95.2%, 83.4%) which matches a giant mushroom | about 67%, 40% | right bank |
| M2 `02` waterfall approach | Babel Pearl | the cluster of blue sparks on the cliff between the two falls ("hearing" every language in the spray) | about 52%, 53% | the falls, slight zoom |
| M2 | Pebble | wet rocks on the right shoreline under the purple glow | about 55%, 78% | shoreline |
| M3 `03` great tree vista | Starlight Compass | the left cluster of floating islands (navigation by sky) | about 16%, 19% | sky, left |
| M3 | Rock With Confidence Issues | the rocky cliff face beside the right-hand waterfalls | about 83%, 59% | right falls |
| M4 `04` root tunnel | Frozen Memory Shard | the cyan-glowing veins on the arching root, upper left | about 30%, 29% | left arch |
| M4 | Heart of the Cosmos | the bright light at the tunnel's far end, over the stone steps | about 52%, 52% | tunnel centre |
| M5 `05` river forest | Whispering Seed (and its Golden Ticket, the ultimate discovery) | the roots of the sunlit central tree where the light shafts land | about 62%, 56% | central tree |

Decisions for the user: (1) the catalogue currently puts Whispering Seed in M1 and Heart of the Cosmos in M5 (`TREASURES[].mission`, chest labels, the existing `roots` hotspot); the suggested distribution moves the seed to M5 and the Heart to M4, so those fields and labels change in 13.3. (2) Once the rock and the pebble leave M1 the `river` herring loses its meaning: remove it, or keep it as a decoy (needs a different sprite). (3) `mushl` and `mushr` both use `cap_mushroom`; one becomes the treasure, the other stays a herring. Hotspot positions need a visual check on a contact sheet before approval.

### (b) Post-adventure revisit from Elysium
A "Revisit Explored Worlds" entry on the completed-room screen opens a read-only Explore Mode per mission frame. It never replays missions or cinematics, never touches the canonical cockpit environment (`scene_shell` stays on the final destination), and does not advance or write mission state. Each player hunts independently (discovery is per player). The same path serves players who finished early.

### (c) Migration of existing progress
The current Whispering Seed discovery is in-memory only (`treasure_demo.js` Set, per page, lost on reload, no timestamp, never sent anywhere; confirmed in 13.1). **Recoverable: nothing.** Not recoverable: who found what, and when. A player simply rediscovers it in the revisit flow; the server records the first discovery time then. If persisted data is found later (the repository shows none: no table, no localStorage key, PROP-03 SQL never applied), it must be copied, not moved, with its original timestamp kept and the old source left untouched.

### (d) Cockpit Collectible section removal
Remove only the `collectible-chip` block in `renderReveal` (`js/main.js` about lines 460-470) and its rules in `css/stage.css` (about lines 88-100 and the forced-colours rule). Untouched: the six mission collectibles' server data, `collectibles` table and RPC inserts, `mission_outcomes` associations, `collectibleCode` in view models, `computeEnding` / `compute_ending` inputs, the journal list, Mission Log "found:" text and Ship's AI lines. Test plan for ending independence: (1) `computeEnding` on identical histories with and without any combination of the nine treasures and 50 favours returns the same ending (property test); (2) the inputs of `computeEnding` and of `sql/04_compute_ending.sql` reference only `mission_outcomes` and `collectibles` (grep test that neither file mentions `treasure`, `reward`, `entitlement`); (3) a Layer A test that claiming treasures and requesting redemption does not change `rooms.ending`; (4) the new tables have no foreign key into `collectibles` or `mission_outcomes`.

### (e) Persistence and SQL (`sql/06_elysium_treasures.sql`, new file, additive, no ALTER of existing tables)
Tables (all RLS on, SELECT-only for members, writes only via SECURITY DEFINER RPCs with fixed `search_path` and explicit `grant execute ... to authenticated`):
- `room_reward_assignments(room_id pk, assignment_version, bank_version, assignments jsonb, created_at)`: written once, first call wins (`insert ... on conflict do nothing`).
- `treasure_discoveries(room_id, player_id, treasure_id, discovered_at default now(), primary key (room_id, player_id, treasure_id))`: server timestamp, idempotent claim RPC `claim_treasure`.
- `reward_entitlements(id, room_id, owner_player_id, treasure_id, reward_id, state, discovered_at, requested_at, accepted_at, redeemed_at, expired...)` with states available / requested / accepted / redeemed / expired.
- `redemption_requests` (or columns above) with state transitions. RPCs: `request_redemption` (owner only; server checks the redemption deadline with the same rules as `reward_timing.js`, row lock with `for update`, idempotent), `respond_redemption` (copilot only: accept / decline / defer), `mark_fulfilled` (owner only). Expired is derived server-side at read/transition time, never by the client.
RLS: members read their own room's rows; only the owner can request; only the partner can accept/decline/defer; only the owner can mark fulfilled. Realtime: keep polling (the existing 5 s poll refetches the new views); the publication stays at 5 tables. `compute_ending` is untouched.
Ownership decision (user must choose): **A. Independent entitlements per player for a shared discovery** (both players get their own copy of each favour when either finds the treasure; simple, fair, doubles the favours, each partner owes the other). **B. Per-discoverer ownership** (only the finder owns it; adds a competitive edge and a risk that one player collects everything, which clashes with the cozy tone). Recommendation: A for a cooperative game; the trade-off is more entitlements to track and a favour owed in both directions.
Tests on the approved throwaway project only (`tests/sql/basic.test.js` target guard, never production): Layer A: RLS reads, a non-owner cannot request, an owner cannot accept, a third user is rejected, deadline enforcement before / at / after, idempotent double calls, no change to `rooms.ending`; Layer B privileged assertions for grants and `compute_ending` isolation.

### (f) Sharing
Web Share Level 2: build the PNG with `exportVoucherBlob`, `new File([blob], name, { type: 'image/png' })`, then `navigator.canShare({ files })` before `navigator.share({ files, title })`. Fallbacks in order: download link (blob URL), then copy image via `ClipboardItem` where allowed, then show the PNG for long-press saving. `AbortError` (user cancelled) is silent. No state change on any path; the entitlement and the export are separate, and the share button is disabled when a render fails.

## Phase 2 final approval and Phase 3 decisions
The user gave FINAL visual approval of Phase 2. Validity labels: `Expired on D` (expired), `Until D` (active timed), `Within 30 days of discovery` (deadline unknown), `Anytime` (no expiry, including the Golden Ticket). Dates are en-GB in UTC. Expired vouchers keep full-colour art; the EXPIRED pill alone marks them.

Approved for Phase 3 (not implemented): ownership Option A (one shared room discovery, independent per-player entitlements referencing the same assigned reward); nine treasures and five fixed mappings; assignment version 2 persisted with the reward-definition version. Locations: M1 lightbulb in the yellow vine lights, mushroom is the large purple mushroom; M2 Babel Pearl in blue sparks between the falls, Pebble on wet shoreline rocks (replaces the old river decoy); M3 Starlight Compass on floating islands, Rock on the cliff beside the falls; M4 Frozen Memory Shard in cyan root veins, Heart of the Cosmos at the light at the tunnel's end; M5 Whispering Seed and Golden Ticket in the roots of the sunlit tree. The mission fields of Whispering Seed and Heart of the Cosmos change accordingly. The shared `glow_pebble` sprite is accepted for Rock and Pebble. Minor illustration overlap is approved.

## Phase 3 step 1 (13.3): catalogue consolidation and persistence layer (no player-facing UI)
Status: written and statically tested; **`sql/06_elysium_treasures.sql` is NOT applied to any database** (Not Tested live). Explore Mode, the chest flow and the cockpit are unchanged apart from the catalogue effects listed below.

### Catalogue
`js/content/treasures.js` `TREASURE_CATALOGUE` is the one nine-treasure list, in mission order: M1 `dramatic_lightbulb`, `magical_mushroom`; M2 `babel_pearl`, `autograph_pebble`; M3 `starlight_compass`, `confident_rock`; M4 `frozen_memory_shard`, `heart_of_the_cosmos`; M5 `whispering_seed`. Each entry has id, name (verbatim), mission, missionTitle, source, art key, and the legacy `description`/`aiLine` only for the five original treasures. `TREASURES` (adds `code`), `PHYSICAL_TREASURES` and `SORTED_TREASURE_IDS` (stable sorted ids, used by `reward_assignment.js`, the SQL parity test and the client) are derived. Whispering Seed is now Mission 5 and Heart of the Cosmos Mission 4. Until step 2 the Explore hotspot still awards `whispering_seed` in Mission 1, so the local chest shows "Mission 5" for it. Known temporary mismatch.
Chest side effects (no artwork change, baseline verified): the local chest now has nine compartments ("n/9"); promoted treasures reuse their existing sprite; inspection hides empty description and Ship's AI lines.

### Schema (all new, `if not exists`, RLS on, clients SELECT only via `is_room_member`)
- `elysium_reward_assignments(room_id, treasure_id, reward_id, assignment_version, bank_version, created_at)`, primary key (room, treasure), unique (room, reward).
- `elysium_discoveries(room_id, treasure_id, discovered_by, discovered_at)`, primary key (room, treasure), FK to the assignment row.
- `elysium_entitlements(id, room_id, treasure_id, owner_user_id, reward_id, status, redemption_deadline, requested_at, deferred_at, accepted_at, fulfilment_deadline, active_until, redeemed_at, created_at, updated_at)`, unique (room, treasure, owner), status in available / requested / accepted / redeemed, CHECKs tie each timestamp to its status. One row per owner and treasure plus a row lock means at most one active request per entitlement. "Expired" is derived, never stored.
- Treasure ids are constrained by a CHECK list (and by FKs on the other two tables); reward ids by `^(0[1-9]|[1-4][0-9]|50)$`.

### RPCs (SECURITY DEFINER, `search_path = public, pg_temp`, owner postgres, revoked from public/anon, granted to authenticated, explicit `p_room_id`, membership check)
`elysium_discover(room, treasure)`, `elysium_request(room, entitlement)`, `elysium_respond(room, entitlement, accept|decline|defer)`, `elysium_cancel`, `elysium_fulfil`. Errors: `not_member`, `not_owner`, `not_copilot`, `bad_treasure`, `not_yet_reachable`, `expired`, `invalid_transition`. Repeats of request, accept, decline-when-available, cancel-when-available and defer are no-ops returning the current row; a second `elysium_fulfil` raises `invalid_transition` (a favour is consumed once). Decline and defer never consume; decline returns the favour to available (a Netflix pass declined after its deadline reads expired). Server time only. Internal helpers (assignment, rules, deadlines) have no client grant. Realtime publication untouched; clients poll with `readElysium`.

### Mission gating
Discovery is allowed when the treasure's mission <= `rooms.current_mission`, or once `rooms.status = 'completed'`; a `waiting` room (one player) is refused. Players cannot take future-mission treasures early, and every missed treasure stays obtainable after the ending.

### Server-side assignment and parity
`elysium_assign_rewards(room)` reimplements `assignRewards` (fixed mappings, FNV-1a on `<room id>|rewards|a2|b1`, mulberry32, Fisher-Yates over the 45 other rewards, 32-bit maths in bigint). The client never sends reward ids, deadlines or owners. Equality is guarded three ways: (1) `tests/unit/elysium_parity.test.js` parses every constant out of the SQL and runs a line-by-line BigInt port against `assignRewards` for 300 uuids plus a property; (2) the same file checks the SQL reward-rule rows against `REWARDS` and a server timing model against `resolveTiming` (property test); (3) the live test compares the stored assignment of a real room with `assignRewards`. The port proves the algorithm, not that Postgres executes it identically, so step (3) is the real proof and is pending.
Timing (mirrors `reward_timing.js`): redemption deadline = discovery + 30 days for reward 11 only; fulfilment deadlines from `accepted_at` (17 +30 d, 05 next day 12:00 UTC, 26 +24 h, 49 +48 h, 50 opens +30 d, 02 prompt); `active_until` for 09 (7 days) and 28 (24 h) is set at fulfil from `redeemed_at`, as the JS module does (the brief said at accept; the JS module is the approved single source). Only `elysium_request` checks the deadline, and only for an `available` entitlement, so a request or acceptance never expires.

### Client
`js/api.js`: `discoverTreasure`, `requestRedemption`, `respondToRedemption`, `cancelRedemption`, `fulfilRedemption`, `readElysium`, plus in-tone messages for the new codes. `js/elysium/treasure_state.js` `buildTreasureStates({ rows, userId, now })` merges rows into nine records (discovered, reward only if discovered, `mine`, `partner`, display status via `reward_timing` including EXPIRED). It uses no client-only state.

### Test assertions changed (intentional)
`treasure-chest.test.js`: five -> nine treasures, mission order [1,1,2,2,3,3,4,4,5], counts "n/9", nine compartments (2 found, 7 empty), demo store fills 9, Whispering Seed inspection says Mission 5, legacy copy required only for catalogue-source treasures. `rewards.test.js`: catalogue order and names now mission order, `TREASURES` is nine and derived, sorted-id export checked. `vouchers.test.js`: name order updated, fixed rewards asserted by id instead of position. `explore.test.js` unchanged and passing.

### Manual application
Run `sql/06_elysium_treasures.sql` in the approved throwaway project's SQL Editor after 01-05 (it is idempotent), then `node --test tests/sql/elysium_treasures.test.js`. Until then the live test skips with "pending user SQL application".

## Phase 3 step 2 (13.3): Explore Mode on all five missions, discovery and notification, revisit
Status: client code written and statically tested; `sql/06_elysium_treasures.sql` is **still not applied to any database**, so this step is Not Tested against a live database. Browser behaviour was checked only in an offline, temporary CDP harness against a fake backend that mirrors the step 1 RPC/table contract (built and deleted in this session, not part of the repo).

### Hotspots per mission
Geometry is now frame-aware: `frameFor`/`aspectFor`/`geometryFor` in `js/content/treasures.js` read each mission's real destination frame from `js/cinematic/manifest.js`, so pan/zoom math always matches the actual art. Mission 1 keeps its own hardcoded panorama geometry (2.25:1, 1881x836); it is not a manifest frame.

The approved wording for M3 and M4 ("floating islands… cliff beside the falls", "cyan root veins… tunnel's end") assumed frame content that the real `assets/elysium/destinations/03_ancient_treeline.webp` and `04_planet_vista.webp` do not show (03 is a river-forest scene with a sky gap and mossy rocks; 04 is a great tree with a horizon glow and floating islands, i.e. the two files' content is swapped relative to the plan in (a) above). Each treasure was kept in its approved mission and placed on the closest matching real feature instead, checked against screenshots and adjusted twice for legibility:
- M1: vine lights and the purple mushroom unchanged; the `river` herring is removed (its mission now holds M2's shoreline pebble).
- M2: Babel Pearl on the blue sparks between the falls; Autograph Pebble on the wet shoreline rocks.
- M3 (river-forest frame): Starlight Compass hovering centre-forest; Rock With Confidence Issues among the river rocks. Herrings: a floating mango-like pod and a drifting teal bubble.
- M4 (great-tree frame): Frozen Memory Shard as a floating shard left of the tree; Heart of the Cosmos glowing at the tree's roots. Herring: a drifting orb.
- M5 (root-tunnel frame): Whispering Seed glowing among the tunnel roots, leading to the Golden Ticket. Herring: a mushroom cluster.

All hotspots are small (subtle, not call-out sized), named for the place they sit in rather than the treasure ("the light among the roots", not "Whispering Seed"), and reachable by keyboard/tab and by touch (44 px touch targets in `css/discovery.css`/`css/explore.css`).

### Gating
`missionReached(room, mission)`: a completed room always allows every mission; a `waiting` room allows none; an active room allows `mission <= current_mission`. Explore never calls any mutating RPC except `elysium_discover`, and the cockpit's Explore and the standalone Revisit Explore use two separate controller instances so neither leaks state into the other or into mission play. Explore is disabled during unsettled travel/ending cinematics (same guard as the existing launch button).

### Discovery, notification, Golden Ticket
`js/elysium/discovery.js` is a small session controller (`refresh`, `discover`, dedup of in-flight/duplicate clicks, a `pending` queue for finds the server can't yet save). A find calls `elysium_discover` and shows a notice with the reward art, name, "Unlocked · <reward title>", the reward description, "Safely stored in your Elysium Treasure Chest", and "Continue Exploring"/"View Treasure" (the latter opens the existing, not-yet-redesigned chest tab — the chest UI itself is unchanged in this step). Herrings are inert. Re-clicking an already-found spot shows the existing "already found" line and raises no new notice or request. The Whispering Seed uses a two-stage reveal ("Open the Seed" first) ending in the Golden Ticket, rendered with the real `assets/Artwork relics/ElysiumTicket.png` asset (846x900, cropped the same way the existing voucher renderer crops it). If the SQL objects are missing, the notice reads "Found (not yet saved)" with no reward and no "View Treasure" button; the find is retried in the background (throttled 30 s while unavailable vs 3 s normally) and is saved, without being refabricated client-side, once the server responds. A partner sees a brief, non-disruptive banner ("Your `<role>` found `<name>`.") on the next poll, never by polling decisions, and it clears itself.

### Revisit Explored Worlds
A new route `#/room/<id>/explore` (added to `js/route.js` as `isRevisitRoute`) lists the five missions with "`n` of `n` treasures found" per mission and a total, and opens read-only Explore for any of them without replaying a mission or touching `rooms` state. Entry points are on the journal/completed-room screen and on the ending screen (`js/cinematic/ending_ui.js`, new optional `onRevisit` button), and were checked against all four ending codes. Each player's progress is independent, matching the per-player discovery model.

### Known limitation (unchanged from step 1 plan, part (c))
The old in-memory Whispering Seed prototype (`treasure_demo.js`) is still not recoverable: no timestamp, no table, nothing to copy. A player simply rediscovers it through Explore/Revisit once the SQL is applied; the server records that as the first, real discovery.

### Tests
New: `tests/unit/explore_missions.test.js` (frame/hotspot data, generated CSS rules, viewpoints, property-based pan/zoom bounds, gating, the discovery session's idempotency/offline-degradation/legacy-queue/partner-notice/throttling behaviour, notice DOM, Golden Ticket asset path and crop math, revisit rows/screen/routes, and greps that the cockpit's Explore and the standalone Revisit Explore never share state). Updated: `tests/unit/explore.test.js` for Mission 1's reduced spot count after removing the `river` herring. Fixed a pre-existing collision in `js/api.js`'s error mapping where the `'expired'` substring matched inside "JWT expired"; added an explicit `session_expired` check ahead of it (needed to keep `tests/unit/remote-sync.test.js` and `tests/unit/treasure_state.test.js` green with the new `not_deployed` error code). Full regression sweep (cockpit, treasure-chest, treasure_state, elysium*, after_hours_route, stage, ending-controller, cinematic-manifest, rewards, vouchers, elysium_parity, remote-sync, after_hours_airlock) passes. `node --check` on every touched file, `git diff --check`, and the security grep for `innerHTML`/`insertAdjacentHTML`/`service_role`/inline `.style.` are all clean. `node scripts/artwork_baseline.mjs --verify` confirms no artwork or generated-SVG output changed.

### Browser verification (offline harness, headless Chrome, fake backend; harness deleted after use)
39 scripted checks, all passing: per-mission Explore at 1440x900 and 390x844; gating (active mission 2 exposes only mission 2; revisit route refuses pre-completion); double-click dedup (one discover call); notice content and viewport fit at both sizes; focus moves into the notice and back to "Explore" on return; re-clicking a found spot shows "already found" with no new notice; a herring causes no request; the call surface during exploring is limited to `elysium_discover`/`touch_presence`; the partner sees the find banner without clicking and it clears itself; the completed-room revisit list and per-mission counts; the Golden Ticket two-stage reveal including the exact asset path and 846x900 dimensions; revisit renders for all four ending codes; and the missing-SQL "found (not yet saved)" notice followed by a successful background save once the vault becomes available. Real GPU, Safari/Firefox, phones and a live two-browser run against a real database remain Not Tested.

## Phase 3 step 3 (13.3): Treasure Chest, redemption workflow, sharing, cockpit collectible removal
Status: client code written, statically tested and checked in an offline headless Chrome harness. `sql/06_elysium_treasures.sql` is **still not applied to any database**, so persistence, RLS and the real RPCs are Not Tested live. **13.3 is not complete.**

### Treasure Chest ("Your Elysium Treasures")
Files: `js/elysium/chest_view.js` (pure: progress `n / 9`, cards, filters, detail model, incoming requests), `collection.js` (controller: filter, detail, redemption, sharing), `chest_ui.js` (DOM builders, voucher painting), `share.js`, `css/treasure_collection.css`. The Ship's Log "Treasure Chest" tab now shows server data (`createDiscovery` rows through `buildTreasureStates`), not the in-page demo store. The old lid-animation chest module stays in the repo (still tested) but is no longer mounted. The six Keepsakes block stays below the collection.
Cards: original treasure artwork, name, favour title, status label. Undiscovered slots show only a number (the key is `slot-n`, so ids do not leak). Filters: All discovered (discovered cards, then concealed slots), Ready to redeem, Pending (requested or accepted), Redeemed, Expired. Detail: the approved voucher canvas (renderer unchanged), full description, validity (`Until D` / `Expired on D` / `Anytime`), my status and my copilot's status, and the actions Redeem Favour, Share Reward Card, Save PNG, Return to Treasure Chest (outside the exported image). Entry points: Ship's Log tab, "View Treasure" in the discovery notice, "Open your Elysium Treasures" on the journal (the page after the ending) and on Revisit Explored Worlds, and a gentle banner on the cockpit and revisit screens when the partner has summoned a favour.

### Redemption states and transitions (server rules from step 1; the UI only offers what the state allows)
available -> requested (owner, after a confirm step showing the full reward and the one-line "playful invitations" note) -> accepted (partner: Challenge Accepted, Consider It Done, Let's Arrange It) -> redeemed (owner: Mark as fulfilled).
requested -> available: owner Cancel request, or partner Decline. Partner "Not right now" keeps it requested and marks it deferred. Nothing but fulfil consumes a favour. An available entitlement past its deadline shows EXPIRED, Redeem is disabled with a reason, and the server refuses it too. One action runs at a time (busy state); after every RPC, success or failure, the vault is re-read (`discovery.reload()`) and the screen shows what the rows say. Server errors appear in the api.js tone. No proof uploads. Each player's entitlement is separate and both statuses are always shown.
Polling: the discovery signature now includes entitlement status, so a partner's request re-renders on the next existing poll (no new Realtime).

### Sharing
Share Reward Card opens a preview of the real voucher (Original 1692x1800, Story 1080x1920, Feed 1080x1350). Personalisation is off by default; when on it uses the two role labels in the right owner order (the game stores no names). Share: `navigator.canShare({ files })` first, then `navigator.share({ files, title, text })`; `AbortError` shows nothing and changes nothing; no support points to Save PNG. Save PNG downloads a blob; Copy Message uses `clipboard.writeText` with the user's two message texts (Golden Ticket variant included). `share.js` imports no API module; tests prove no RPC (not even a read) runs on share, save or copy. A failed render shows an error and saves nothing. No automatic posting and no Instagram integration is claimed.

### Cockpit collectible removal
Removed the `collectible-chip` block in `renderReveal` and its rules in `css/stage.css` (including the forced-colours selector). The `.result-badges` row is created only when a badge exists, so no empty placeholder is left. Untouched: collectible data, `submit_decision`/`advance_mission` acquisition, outcome associations, `computeEnding`, the journal "Collectibles" list, the Mission Log "found:" text, the Ship's AI.

### Ending preservation evidence
`tests/unit/treasure_collection.test.js`: a fixture table of seven histories gives the same `computeEnding` codes with or without treasure, entitlement or reward data around, plus a property test; SHA-256 of `js/content/endings.js` (`a9b511af...`) and `sql/04_compute_ending.sql` (`b0beba1b...`) are pinned (and `git status` shows both unmodified); a static scan shows `js/elysium/**` imports neither endings nor collectibles and names no mission RPC; an API spy shows redemption flows call only request, respond, cancel, fulfil and read.

### Browser (offline harness, headless Chrome, fake backend with step 1 semantics, deleted afterwards)
The harness mounts the real `chest_ui`, `collection` and `discovery` modules with two fake clients; it does **not** run `main.js`. 60 scripted checks passed: chest with six discovered treasures in all five statuses and three concealed slots at 1440x900, 768x1024, 390x844, 320x568 (no horizontal overflow); filters; detail with both statuses; request, cancel, copilot defer and decline, accept, owner fulfil with the REDEEMED stamp; expired Redeem disabled; share previews at the three sizes (canvas dimensions checked); Share through a simulated `navigator.share` (PNG file, title, text); canShare false path; Save PNG (real PNG decoded, 1080x1350 and 1692x1800); Copy Message exact; no redemption call during sharing; all controls at least 44 px. Screenshots were viewed. **Not Tested:** the cockpit reveal screen in a browser (covered by static tests only), `main.js` wiring in a browser, native share sheets, real clipboard permission, real devices, Safari/Firefox, a live database.

### Remaining blockers for 13.3
1. The user applies `sql/06_elysium_treasures.sql` to the throwaway project.
2. `node --test tests/sql/elysium_treasures.test.js` then runs live (it skips with "pending user SQL application" today).
3. A live two-browser run of discover, request, accept, fulfil.
Suggested commit message for steps 1-3: `Add ELYSIUM treasure rewards: nine-treasure catalogue and SQL (unapplied), all-mission discovery and revisit, Treasure Chest with redemption workflow and sharing, remove cockpit collectible chip`.

## Phase 3 live verification: database

Step 1 of 2 for task 13.3 (database layer only; the two-browser run is step 2). **Task 13.3 stays open.**

- **Target.** Hostname confirmed from `.env.test` and `config.js` (hostname only): `dqzzmdwimuwdtpfpwhcp.supabase.co`, the single approved throwaway project. The test target guard allows nothing else. Production was not touched.
- **Method.** `node --test tests/sql/elysium_treasures.test.js`, run twice (30 s apart). Three anonymous users (captain, copilot, outsider) are created once per run and reused by every test; each test makes its own disposable room. No destructive operations. No rate limit was hit.
- **Historical counts for the earlier pre-fixture runs.** 4 tests: **3 passed, 0 failed, 1 skipped** (the expiry fixture was then pending user action). The final 900-second fixture run is recorded below and passed all 4 tests.

| Check | Result | Evidence |
|---|---|---|
| Migration applied (3 tables, 5 RPCs exist) | Passed | Tests call all five RPCs; none returns "function not found". No defects found, no corrective SQL needed (`sql/07_*` not created). |
| Members read via RLS; outsider filtered and unfiltered reads empty | Passed | Test 2, all three tables |
| Client INSERT/UPDATE/DELETE refused on all three tables (member and outsider), data unchanged | Passed | Test 2 |
| Outsider cannot use any RPC on another room | Passed | `not_member` for all five RPCs |
| Internal helpers not client-callable | Passed | `elysium_assign_rewards`, `elysium_reward_rule`: permission denied |
| Server assignment equals `assignRewards` (nine, five fixed mappings 01/11/21/31/02, four others unique, reread identical) | Passed | Tests 1 and 3 (two different rooms) |
| Netflix (11): deadline = discovered_at + 30 days exactly, equal to `resolveTiming`; Golden Ticket (31) and all others: no deadline | Passed | Test 3 |
| Full collection through real `submit_decision`/`advance_mission`: 9 discoveries, 18 entitlements (9 + 9), 9 unique rewards | Passed | Test 3 |
| Gating: future-mission treasure rejected (`not_yet_reachable`), accepted once reached | Passed | Test 3, every mission step |
| Concurrent discovery from both clients: one discovery, two entitlements; repeats and retries are no-ops | Passed | Tests 1 and 3 |
| Redemption: request, accept, fulfil -> redeemed; decline -> available; defer keeps requested; cancel -> available; double fulfil rejected | Passed | Test 1 |
| Wrong-role transitions rejected; partner's entitlement unchanged by redemption | Passed | Test 1 |
| Request refused when past the redemption deadline | **Passed** | Fresh 900-second fixture run; available entitlement remained available after `expired` refusal |
| Accepted request past its deadline stays fulfillable | **Passed** | Fresh 900-second fixture run; accepted entitlement was fulfilled and became redeemed |

### Expiry fixture (completed)
The user applied the two-row backdate fixture in the approved throwaway project's SQL Editor. It returned exactly two rows. The fresh `ELYSIUM_EXPIRY_WAIT_SECONDS=900` run completed with 4 passed, 0 failed and 0 skipped.

## Phase 3 live verification: application (task 13.3, step 2 of 2)
Run against the throwaway project (host checked: `dqzzmdwimuwdtpfpwhcp.supabase.co`, hostname only), real `index.html` + `main.js` served from `python3 -m http.server`, Google Chrome headless driven over CDP, two isolated profiles (Captain, Co-Pilot). Disposable rooms only (1 UI-played room, 4 ending rooms, 4 small fixtures for the defect checks). Ending rooms were built by each browser's OWN session calling the public RPCs (`submit_decision`, `advance_mission`) from the page, with pairs derived from `OUTCOMES`; the server's `compute_ending` produced all four codes. Only 2 anonymous sign-ins were used (profiles reused); no rate limit was hit. Screenshots: `docs/screenshots/elysium_live/`.

| | Result | Evidence |
|---|---|---|
| A Explore, discovery, partner | **Passed** | Explore on M1-M5 for both players; hotspots clicked by DOM coordinates; notice has art, name, `Unlocked · <title>`, favour text, "Safely stored...", Continue Exploring / View Treasure; the partner sees "Your captain found ..." after polling; `decisions` stayed 0 after discoveries; both players' entitlements share one `reward_id`. |
| B Nine treasures, one room | **Passed** | Chest 9 / 9; rows: 9 discoveries, 18 entitlements, 9 unique rewards; fixed 01, 11, 21, 31, 02 present, others unique. |
| C Simultaneous / duplicates | **Passed** | Same-moment clicks (mushroom, compass): 1 discovery, 2 entitlements; the loser gets the partner note. Repeated clicks, reload, offline then retry (also a fast retry 0.3 s after reconnecting) create no duplicates. One early retry 1.5 s after reconnecting showed no notice and did not reproduce in two later tries (Not reproduced). |
| D Golden Ticket | **Passed** | Seed stage, then the real `ElysiumTicket.png` crop (natural width 846); reward 31; validity "Anytime"; partner gets the same; voucher canvas 1692x1800; reload creates nothing. |
| E Redemption | **Passed** | Request -> copilot banner after polling -> accept -> owner fulfils -> REDEEMED stamp (copilot's own entitlement stayed available). Decline, defer ("not right now"), cancel, offline request then retry, triple click on request and on fulfil = one transition. API wrapper rejects: not owner, not copilot, invalid transition, bad treasure; unaccepted fulfil, repeated fulfil, request on redeemed and the two live expiry cases all rejected or resolved as specified. |
| F Refresh / reconnect | **Passed for the current route implementation** | Explicit `/elysium`, `/treasure`, `/treasure/<id>` and `/journal` routes are restored from the hash after the authoritative room snapshot. The earlier run's cockpit fallback was pre-correction and is superseded. |
| G Post-adventure | **Passed** | 4 ending rooms: Revisit Explored Worlds, 5 environments open, missed treasures found (9 / 9), chest + redeem + save PNG in revisit; room signature (`ending_code`, status, missions, sorted choices, collectibles) identical before/after; ending video not replayed on revisit. Live ending video (Questionable Success) plays and shows the card. Travel videos M1-M5 play in both browsers. |
| H Cockpit | **Passed** | Reveal screen has no collectible chip/section/gap (DOM + screenshot); collectibles still persisted (3 distinct for the played path); the legacy Keepsakes block is no longer mounted; endings unchanged. |
| I Sharing | **Passed** | Lightbulb, Mushroom, Golden Ticket, Heart of the Cosmos (random reward): PNGs 1692x1800, 1080x1920, 1080x1350, valid PNG signature, 100+ sampled colours; personalisation off by default; Copy Message text matches the specified template; `canShare` true in this Chrome but the native sheet never answers in headless, so `canShare` false (fallback message), AbortError (silent) and other error (message) were simulated; entitlements identical before/after; drawn text had no room id, link, token or answers. Expired card: live expiry state machine passed; rendering remains covered by unit fixtures. |
| J Viewports / browsers | **Passed** (Chrome); Firefox Treasure Chest **User-performed**; other Firefox routes **Not Tested** | 1440x900, 390x844, 320x568: notice and chest fit, no horizontal scroll, buttons >= 44 px. The user manually accepted the Treasure Chest flow in Firefox; this is not automated evidence. Safari, other Firefox routes, real devices and native share sheets remain Not Tested. |

### Defects found and fixed (each with a regression test)
1. Incoming-favour banner stretched `.connection-status` over the "Look around" pill and blocked the click (`css/panorama.css`, `css/explore.css`; `tests/unit/explore.test.js`).
2. Moving to a second room without reloading carried local finds into it: the legacy store queued them as silent discoveries, and Explore reported "already found" (`js/treasure_demo.js` `enterDemoRoom`, `js/explore_ui.js` `resetSession`, `js/main.js`; tests in `treasure-chest.test.js` and `explore.test.js`).

### Observations (not fixed)
- A partner's request is not shown while the copilot is inside Explore; it appears on returning to the cockpit.
- "Request sent..." text stays on the owner's detail after the copilot accepts.
- The notice card hides part of the Ship's AI line at 1440x900.


## SD-14 Task 13.3 corrective pass (route, multiplayer UI, and narrow layout)

**Status: corrective code checks passed; Task 13.3 remains open.** This pass does not alter the favour bank, nine-treasure catalogue, fixed mappings, artwork, voucher renderer, missions, outcomes, endings, cinematics, AIRLOCK, SQL, or persistence/RLS/RPC behavior.

### Root causes found
- `js/route.js` treated the room as one route. Explore selection, chest selection, journal state and treasure detail lived in transient variables, so refresh and Back/Forward could return to the cockpit or lose the selected item.
- `main.js` had only cockpit/revisit route guards. A late poll could be routed through the generic room renderer instead of the active room-scoped screen.
- Favour notices were omitted from the standalone Explore pane and were not represented by a stable request id. The temporary request acknowledgement survived the authoritative reload.
- Discovery and favour cards did not constrain long text tightly enough at 320/390 px.

### Corrective changes
- Added explicit `/elysium`, `/explore/<mission>`, `/treasure`, `/treasure/<treasureId>`, `/journal`, `/cockpit`-compatible and existing `/after-hours` room routes. Route handlers validate membership from the room snapshot, mission reachability and server-discovered treasure rows. Unknown, future and undiscovered detail routes use the same safe Elysium fallback.
- Reused the existing single room sync and polling path. Room changes reset transient discovery and collection state when the room id changes. Explore, revisit, treasure and chest roots have stable ids and controls.
- Added room-scoped incoming-favour notices to cockpit/reveal, Explore, revisit, chest and detail views. Notices carry a request id, update from the existing entitlement read, and open the detail route.
- Cleared the temporary `Request sent` notice after the authoritative reload; detail labels remain derived from `treasure_state.js` and `reward_timing.js`.
- Added narrow wrapping, max-width, header-clearance and 320/390 px layout assertions without changing the approved visual direction.

### Verification
- Focused route, Explore, discovery, chest, treasure-state, rewards, vouchers, SQL-parity and SQL-catalogue checks: **127 passed, 0 failed**.
- `node --check` changed JavaScript: **passed**.
- `git diff --check`: **passed**.
- `node scripts/artwork_baseline.mjs --verify`: **passed**; 44 files and 17 SVG builders unchanged.
- Required security grep: no new privileged key or unsafe HTML. Existing CSSOM camera writes remain in `js/explore_ui.js` (`--p`/`--z`) as the approved non-inline camera mechanism.

### Historical expiry fixture attempt (superseded)
Command run against the approved disposable target:

```sh
ELYSIUM_EXPIRY_FIXTURE=1 ELYSIUM_EXPIRY_WAIT_SECONDS=300 node --test tests/sql/elysium_treasures.test.js
```

The first three live tests passed. The test then printed:

```text
ELYSIUM_EXPIRY_FIXTURE expiring_available_id=66a26661-ebf2-4ac5-8dc3-494eb4cfc538 accepted_id=befe63a9-fc2d-4dbb-9ea6-7de12b612dbf
```

The process was stopped at the fixture wait. Run this populated disposable-project SQL while the test is waiting:

```sql
update public.elysium_entitlements
   set redemption_deadline = now() - interval '1 day'
 where id in (
   '66a26661-ebf2-4ac5-8dc3-494eb4cfc538'::uuid,
   'befe63a9-fc2d-4dbb-9ea6-7de12b612dbf'::uuid
 )
 and reward_id = '11'
 and status in ('available', 'accepted')
returning id, status, redemption_deadline;
```

The two expiry cases are **Not Tested** because the fixture was not applied during this pass. Do not run this snippet against production.

### Browser status
No Firefox, Firefox ESR, Chromium or Chrome binary is installed in this environment, so a real-app Firefox smoke could not run. Console/import/mount/network evidence is **Not Tested**. Manual checklist: serve the repository over HTTP, open cockpit, reveal, Explore, `/elysium`, `/explore/1`, chest, `/treasure/<discovered-id>` and `/journal` in Firefox; refresh each route; use Back/Forward; inspect console and network for module/CSP errors; verify no stale cockpit mount, no horizontal overflow at 320/390 px, and that `elementFromPoint` reaches Look around, banner, hotspot, chest and redemption controls.

## SD-14 final cleanup (13.3 remains open)

- The visible legacy Keepsakes section has been removed from the live Treasure Chest. The old mission `collectibles` rows, `collectibleCode` view-model fields, Mission Log `found:` lines, journal Collectibles list, Ship's AI references and ending inputs remain unchanged. No mission, reward, artwork, ending or AIRLOCK code was changed.
- Route restoration is implemented, not merely planned: a fresh load of `/elysium`, `/treasure`, `/treasure/<discovered-id>` and `/journal` enters the corresponding room loader; the room snapshot then mounts the matching screen, and an undiscovered treasure route falls back to Elysium without exposing reward data. The earlier record that refresh returned to the cockpit is superseded and must not be used as the current result.
- The route-restoration assertions and legacy-Keepsakes absence assertion are automated unit checks. No live browser result is inferred from them.
- **Firefox Treasure Chest acceptance: User-performed, not automated.** The user manually accepted the Treasure Chest flow in Firefox. This is recorded as user evidence only; it is not reported as a browser automation result or as evidence for the other Firefox routes.
- The fresh expiry fixture was the release blocker for the preceding pass. It is now complete: the user applied the two-id SQL fixture in the approved throwaway project's SQL Editor, and both expiry cases passed. Production was not used.

### Final cleanup verification update

The fresh run used `ELYSIUM_EXPIRY_WAIT_SECONDS=900` and new fixture ids. The user applied the two-row SQL fixture in the approved throwaway project; it returned exactly two rows. The live test completed with **4 passed, 0 failed, 0 skipped**, including both expiry cases:

- an available Netflix Royalty Pass past its redemption deadline was refused with `expired` and remained available;
- an already accepted pass past its redemption deadline remained fulfillable and became redeemed.

The focused SD-14 cleanup suite passed **74/74**. Syntax, `git diff --check`, required security grep and artwork baseline verification passed. The full `node --test` attempt did not complete within 30 minutes and reported one unrelated pre-existing AIRLOCK route assertion failure in `tests/unit/after_hours_route.test.js:23`: the test still expects the removed `if (!isRoomRoute(window.location.hash)) return;` source pattern. AIRLOCK was outside this cleanup scope and was not changed. SD-14 final verification remains open for that blocker; no commit was made.


## SD-14 final regression/checkpoint (13.3 complete; 13.4 not started)

The final checkpoint stayed within SD-14. The stale implementation-specific assertion in `tests/unit/after_hours_route.test.js` was replaced with behavioral route protection: the explicit `/after-hours` route remains distinct from the cockpit route, late room callbacks select no cockpit render, and both completed-room entry paths target the encoded AIRLOCK route. The AIRLOCK controller, SQL, question bank and gameplay were not changed.

### Regression isolation

- `node --test tests/unit/*.test.js` was first run with the session's 120-second command bound. It did not finish within that bound and showed no assertion failure in the observed output.
- Every `tests/unit/*.test.js` file was then run independently with a 20-second process bound. All files passed.
- A bounded primary run of `node --test tests/unit/*.test.js` completed with **533 passed, 0 failed, 0 skipped**.
- The focused `tests/unit/after_hours_route.test.js` run completed with **5 passed, 0 failed**.

### Final checks

- Changed JavaScript `node --check`: **passed**.
- `git diff --check`: **passed**.
- Required security grep: **passed** with only the existing approved CSSOM camera writes in `js/explore_ui.js`; no new `innerHTML`, `insertAdjacentHTML`, `service_role` or unsafe inline-style usage.
- `node scripts/artwork_baseline.mjs --verify`: **passed**; 44 asset files and 17 SVG builder hashes match the protected baseline, including `ElysiumTicket.png`.
- Prior live expiry evidence is preserved: the fresh 900-second fixture run completed with **4 passed, 0 failed, 0 skipped**, covering both expired-request cases. It was not rerun because no relevant SQL or live expiry code changed.
- The user-performed Firefox Treasure Chest acceptance remains user evidence, not automation. Other browser, device, Safari, real-GPU and production checks remain **Not Tested**.

Task 13.3 is complete. Task 13.4 is complete under the closure section below; the accepted manual evidence and deferred gameplay-balance verification are recorded there.

## SD-14 task 13.4: final verification and feature freeze (closed; production pending)

This is the current verification classification. Earlier phase sections retain their historical wording for auditability and are superseded by this section.

### Accepted evidence

- **Automated baseline:** the accepted `d014fb8` regression evidence is reused: `node --test tests/unit/*.test.js` recorded **533 passed, 0 failed, 0 skipped**. The full suite was not rerun because no relevant production change followed that accepted baseline.
- **Current focused run:** the SD-14 boundary suites completed **194 passed, 0 failed, 0 skipped**. They cover the nine-treasure catalogue and assignments, reward timing and expiry labels, voucher layout/export privacy, chest state, Explore routes, route guards, ending independence, journal/collectible preservation, and AIRLOCK route protection.
- **Static checks:** changed relevant JavaScript passed `node --check`; `git diff --check` passed; the protected mission, collectible, ending, ending-SQL, seed-outcome and AIRLOCK bank files are unchanged from the pre-SD-14 checkpoint. Treasure modules do not import endings or collectibles and do not call mission RPCs. The live server-backed chest no longer mounts the legacy Keepsakes block; the old demo-only builder remains isolated in its legacy module and is not the live mount.
- **Security grep:** the required grep completed with only pre-existing plain-text comments and the approved CSSOM camera writes in `js/explore_ui.js`; no new `innerHTML`, `insertAdjacentHTML`, `service_role` or unsafe inline-style usage was introduced.
- **Artwork:** `node scripts/artwork_baseline.mjs --verify` passed: 44 files and 17 SVG builders match the baseline. `ElysiumTicket.png` remains byte-for-byte at SHA-256 `2a73acb26e3d3cc775750b8b707784e4edf7d384db32fe4bc666ae69bb3fc5fc`.
- **Live SQL:** the accepted fresh expiry fixture remains **4 passed, 0 failed, 0 skipped**. It covered an available timed reward refused after expiry and an already accepted reward still fulfilable after expiry. It was not rerun.

### Browser evidence classification

- **User-performed Firefox:** Treasure Chest acceptance is accepted user evidence, not automation. No broader Firefox result is inferred.
- **Recorded real Chrome:** the existing two-profile run remains accepted evidence for the recorded A–J checks: five environments and 9/9 chest, redemption transitions, route restoration, Golden Ticket, sharing formats/fallbacks, four ending rooms, and preservation of mission collectibles/endings. It is not a new browser run for this task.
- **Not Tested:** no browser binary is available in this environment, so no new smoke was performed. Safari, real devices, native share sheets, and production remain Not Tested.

### Remaining concise Firefox/two-player checklist

Reuse an existing completed room. Mark each item below **Not Tested** unless a user performs it in Firefox or another real two-player run; the recorded Chrome result is shown separately and is not silently transferred to Firefox.

| Manual check | Current classification |
|---|---|
| Cockpit → Explore; visit all five environments; confirm a 9/9 chest | Chrome recorded pass; Firefox Not Tested |
| Open a discovered detail, then Back to the chest | Not Tested as a manual Back check |
| One request → accept → fulfil; separately decline and defer | Chrome recorded pass; Firefox Not Tested |
| Refresh cockpit, Explore, Elysium, chest, detail and journal routes | Chrome route restoration recorded; Firefox Not Tested |
| Browser Back/Forward across those routes | Not Tested |
| Switch rooms without a reload and confirm finds do not leak | Not Tested as a current manual check |
| No visible Keepsakes; Golden Ticket appears once and retains its identity | Chrome recorded pass; Firefox Not Tested |
| Original, Story and feed Save PNG plus Copy Message | Chrome recorded pass; Firefox Not Tested |
| Revisit all four ending rooms; confirm no mission or ending changes | Chrome recorded pass; Firefox Not Tested |

### Freeze note

SD-14 is closed on `d014fb8` with the user's approval. Production application remains pending, and ending gameplay balance verification is deferred. The closure does not claim unrecorded browser/device, production or gameplay-balance checks.

## User-directed bulk Treasure Chest export follow-up

This follow-up adds bulk export only. At the time of that follow-up, task 13.4 was not yet closed; the later SD-14 closure records the final verification and user approval.

### Implementation

- `js/vouchers/bulk_export.js` is a pure bulk-data and dependency-free store-ZIP helper. It maps discovered states to the existing voucher data contract, excludes undiscovered slots and the partner entitlement, sanitises filenames, and writes deterministic UTF-8 ZIP entries without a runtime dependency.
- `js/elysium/collection.js` renders each discovered voucher through the existing PNG hook, then either saves individual PNGs or packages the PNG bytes into one ZIP. It does not call discovery, redemption, room, or SQL APIs.
- `js/elysium/chest_ui.js`, `js/main.js` and `css/treasure_collection.css` add `Save all PNGs` and `Download ZIP` Chest actions with an accessible dialog for format and optional role-label personalisation. The existing single-voucher Share, Save PNG, Copy Message and redemption controls are unchanged.
- `tests/unit/bulk_export.test.js` covers discovered-only data, privacy boundary, ZIP structure and path validation, Chest buttons/dialog, PNG/ZIP output, and the no-redemption-call boundary.

### Focused verification for this follow-up

- `node --test tests/unit/bulk_export.test.js tests/unit/treasure_collection.test.js tests/unit/vouchers.test.js tests/unit/treasure-chest.test.js`: **64 passed, 0 failed, 0 skipped**.
- `node --check` on `js/vouchers/bulk_export.js`, `js/elysium/collection.js`, `js/elysium/chest_ui.js`, `js/main.js` and `tests/unit/bulk_export.test.js`: **passed**.
- `git diff --check`: **passed**.
- Required security grep (`innerHTML`, `insertAdjacentHTML`, `service_role`, `.style.`): **no new matches**. The output contains only the existing plain-text comments and the approved CSSOM camera writes in `js/explore_ui.js`.
- `node scripts/artwork_baseline.mjs --verify`: **passed**, 44 files and 17 SVG builders; `ElysiumTicket.png` remains unchanged.
- Full `node --test` and live SQL were **not run**, as requested.
- Browser verification is **Not Tested** for this follow-up. No new browser or download-to-disk result is claimed.

No catalogue, rewards, redemption API, AIRLOCK, SQL, or artwork files were changed in that follow-up. The pre-existing SD-14 documentation/task-record changes remain separate; task 13.4 was subsequently closed in the SD-14 closure section.

## Collection-sharing correction and public snapshots (follow-up; closed in SD-14 closure)

The combined poster/collection image surface is removed. The Treasure Chest keeps only the download of individual voucher files as a ZIP, and each individual voucher keeps its Share, Save PNG and Copy Message actions. Collection image, collection caption and role-label controls are not mounted.

`sql/07_elysium_public_snapshots.sql` is applied and verified on the approved throwaway target `https://dqzzmdwimuwdtpfpwhcp.supabase.co`; production application remains pending. The source remains a repeatable migration record. An authenticated owner can create or revoke a snapshot. The database stores only a SHA-256 token hash and a frozen list of that owner's discovered voucher ids, reward ids, discovery timestamps and presentation statuses. The public read RPC returns only that payload. It does not grant table access and does not expose a room id, player id or redemption RPC.

The public route is `#/gallery/<32-hex-token>`. It calls only the read-only snapshot RPC, renders individual vouchers, starts no anonymous room session and has no room or redeem controls. Creation and revocation RPC wrappers exist for the owner-side integration; no collection-image UI was retained.

Focused verification for this follow-up:

- `node --test tests/unit/bulk_export.test.js tests/unit/treasure_collection.test.js tests/unit/public_snapshot.test.js tests/unit/vouchers.test.js`: **60 passed, 0 failed, 0 skipped**.
- Changed JavaScript passed `node --check`; `git diff --check` passed.
- The required security grep found only existing text-only comments and the approved CSSOM camera writes in `js/explore_ui.js`.
- `node scripts/artwork_baseline.mjs --verify` passed: 44 files and 17 SVG builders match the protected baseline.
- Full suite, live database application, real-browser route checks and deployment checks are **Not Tested** for this pass.

## Public snapshot verification (SQL/07 follow-up)

This is a focused live verification of the newly applied `sql/07_elysium_public_snapshots.sql` functionality against the approved throwaway target `https://dqzzmdwimuwdtpfpwhcp.supabase.co`. It used fresh disposable anonymous sessions and a new room. It did not run a reset, production mutation, full suite or browser check.

### Live command and result

```text
node --test tests/sql/public_snapshots.test.js
```

**1 passed, 0 failed, 0 skipped** in 7.526 seconds.

The test covered owner creation, 32-character opaque token shape, denial of direct snapshot-table reads, owner-only individual voucher payloads, exclusion of undiscovered and partner-owned entitlements, public reading by an unauthenticated client and by a non-member, absence of room/owner/token-hash/entitlement fields, denial of entitlement reads and redemption RPC access, non-owner revoke rejection, owner revoke, invalid/unknown/revoked token handling, and unchanged `available` redemption status.

### Individual-only ZIP and static evidence

```text
node --test tests/sql/public_snapshots.test.js tests/unit/public_snapshot.test.js tests/unit/bulk_export.test.js
```

**11 passed, 0 failed, 0 skipped.** The focused unit coverage confirms individual discovered vouchers only, no collection/role-label/caption surface, safe deterministic ZIP entries, no duplicate or unsafe paths, and no redemption API call during export.

Changed-JavaScript `node --check`, `git diff --check`, the required security grep and `node scripts/artwork_baseline.mjs --verify` all passed. The artwork verification matched 44 files and 17 SVG builders against the JSON baseline and `7521efd`. The security grep reported only pre-existing text comments and approved CSSOM camera custom-property writes.

No genuine SQL/07 defect was found. Browser route/canvas/responsive/focus/native-share/actual-download checks are **Not Tested** because no browser binary was available for an automated smoke; the user's final Treasure Chest and collection-sharing browser verification is accepted as manual evidence in the closure section below. Full regression, privileged catalog assertions, deployment and production checks are also **Not Tested**. Task 13.4 is complete.

## SD-14 closure (task 13.4 complete)

SD-14 is closed with the user's approval. Section 13 and task 13.4 are complete.

- `sql/07_elysium_public_snapshots.sql` is applied and verified on the approved throwaway target `https://dqzzmdwimuwdtpfpwhcp.supabase.co`; production application remains pending.
- The user-performed final Treasure Chest and collection-sharing browser verification is accepted as manual user evidence, not automation. The previously recorded real Chrome two-profile application run and its A–J checks are accepted prior evidence.
- The accepted `d014fb8` baseline, focused SD-14 boundary run, four live Elysium SQL expiry tests and focused SQL/07/unit results are retained without rerunning expensive tests for closure.
- Ending gameplay balance verification is deferred. Production, other browser/device, native-share, download-to-disk and any other unrecorded checks remain pending or **Not Tested**.
- The combined collection image, collection caption and role-label controls remain removed. Individual voucher sharing, Save PNG, Copy Message and ZIP export remain the approved collection-sharing surface.