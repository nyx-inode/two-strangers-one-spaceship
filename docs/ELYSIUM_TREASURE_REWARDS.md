# Elysium treasure rewards (SD-14)

Status: Phase 1 (13.1) foundation and Phase 2 (13.2) voucher renderer with the 13.2 corrections (see "SD-14 Phase 2 corrections" near the end, which supersedes anything below that disagrees, notably the five-treasure catalogue, the status labels, the Story composition and the rock/pebble finding). Reward modules are pure and **not wired into the game**. No SQL applied, no UI, no artwork changed. Everything below was read from the repository; nothing was run in a browser (**Not Tested**).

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
