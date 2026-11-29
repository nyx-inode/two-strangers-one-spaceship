// ELYSIUM Explore Mode data for all five missions (13.3 step 2). Nothing here is saved or awarded: the server decides discoveries
// (elysium_discover). Coordinates are pixels of THAT mission's destination frame (js/cinematic/manifest.js `environmentFor`):
// Mission 1 keeps the 1881x836 master panorama, missions 2-5 use the real destination frames. Placements were chosen by looking at
// each frame (docs/ELYSIUM_TREASURE_REWARDS.md "Phase 3 step 2"). `kind` is never rendered into the DOM; accessible names describe
// the place only.
import { environmentFor } from '../cinematic/manifest.js';
export const MASTER = Object.freeze({ w: 1881, h: 836 });
/**
 * SD-14 / 13.3 step 1: THE authoritative catalogue of the nine physical treasures, in mission order. Every other export in this file
 * (TREASURES, PHYSICAL_TREASURES, SORTED_TREASURE_IDS) is derived from it, and so are the reward assignment, the SQL CHECK list
 * (tests/unit/elysium_sql.test.js compares them) and the client view-model. Mission numbers are the approved locations: M1 lightbulb and
 * mushroom, M2 Babel Pearl and Pebble, M3 Starlight Compass and Rock, M4 Frozen Memory Shard and Heart of the Cosmos, M5 Whispering Seed.
 * `art` names the existing builder: 'treasure' = buildTreasureArt(code), 'sprite' = buildTreasureSprite(code). The rock and the pebble
 * share one sprite. `description` and `aiLine` are the legacy chest copy and exist only for the five original catalogue treasures.
 * `from` names the herring hotspot a promoted treasure used to be (data only, no behaviour; the old Mission 1 `river` decoy is gone).
 */
const MISSION_TITLES = Object.freeze({ 1: 'First Contact', 2: 'Lost in Translation', 3: 'The Great Space Heist', 4: 'The Memory Nebula', 5: 'Destination Unknown' });
const entry = (id, name, mission, source, art, extra = {}) => Object.freeze({
  id, name, mission, missionTitle: MISSION_TITLES[mission], source, art: Object.freeze(art), ...extra,
});
export const TREASURE_CATALOGUE = Object.freeze([
  entry('dramatic_lightbulb', 'One Very Dramatic Lightbulb', 1, 'promoted_herring', { kind: 'sprite', code: 'vine_bulb' }, { from: 'vine' }),
  entry('magical_mushroom', 'Magical Mushroom', 1, 'promoted_herring', { kind: 'sprite', code: 'cap_mushroom' }, { from: 'mushr' }),
  entry('babel_pearl', 'Babel Pearl', 2, 'catalogue', { kind: 'treasure', code: 'babel_pearl' }, {
    description: 'A pearl that turns every language it hears into the same polite misunderstanding.',
    aiLine: 'Scientifically extraordinary. It has translated my analysis as "hello, probably". I am choosing to be flattered.',
  }),
  entry('autograph_pebble', 'Pebble That Will Not Be Taking Autographs', 2, 'promoted_herring', { kind: 'sprite', code: 'glow_pebble', shared: true }, { from: 'river' }),
  entry('starlight_compass', 'Starlight Compass', 3, 'catalogue', { kind: 'treasure', code: 'starlight_compass' }, {
    description: 'A compass whose needle points at whatever you are about to take. Annoyingly accurate.',
    aiLine: 'A genuine Starlight Compass. Its needle is currently pointing at you. I would not read into it.',
  }),
  entry('confident_rock', 'Rock With Confidence Issues', 3, 'promoted_herring', { kind: 'sprite', code: 'glow_pebble', shared: true }, { from: 'river' }),
  entry('frozen_memory_shard', 'Frozen Memory Shard', 4, 'catalogue', { kind: 'treasure', code: 'frozen_memory_shard' }, {
    description: 'A sliver of ice holding somebody else\'s best afternoon. Warm to the touch, which should not be possible.',
    aiLine: 'Extraordinary. It contains a very good afternoon and no one to blame for it. Handle with sentiment.',
  }),
  entry('heart_of_the_cosmos', 'Heart of the Cosmos', 4, 'catalogue', { kind: 'treasure', code: 'heart_of_the_cosmos' }, {
    description: 'A slow, steady glow, like a lighthouse that has lost its map and kept the lamp lit anyway.',
    aiLine: 'The rarest find on record. I would say it is priceless, but a sensor just offered me a discount.',
  }),
  entry('whispering_seed', 'Whispering Seed', 5, 'catalogue', { kind: 'treasure', code: 'whispering_seed' }, {
    description: 'A seed the size of a thumb that murmurs when nobody is listening. It seems to be rehearsing a greeting.',
    aiLine: 'Remarkable. It is whispering in at least three dialects, and none of them is complimentary about our parking.',
  }),
]);
/** Stable, sorted (default JS string order) list of the nine ids. Used by reward assignment, the SQL CHECK parity test and the client. */
export const SORTED_TREASURE_IDS = Object.freeze(TREASURE_CATALOGUE.map((t) => t.id).sort());
/** Compatibility view for the local chest prototype (`code` is the id). Derived, never edited separately. */
export const TREASURES = Object.freeze(TREASURE_CATALOGUE.map((t) => Object.freeze({ ...t, code: t.id })));
export const treasureByCode = (code) => TREASURES.find((t) => t.code === code) ?? null;
/** Compatibility view of the catalogue for the reward modules and the voucher preview. Derived. */
export const PHYSICAL_TREASURES = TREASURE_CATALOGUE;
export const physicalTreasureById = (id) => TREASURE_CATALOGUE.find((t) => t.id === id) ?? null;
/** Mission (1..5) in which a treasure is found; null for an unknown id. */
export const treasureMission = (id) => physicalTreasureById(id)?.mission ?? null;

// ---- Frames and layout rules ---------------------------------------------------------------------------------------------------
export const SEASON_ID = 'elysium';
export const MISSION_NUMBERS = Object.freeze([1, 2, 3, 4, 5]);
/** Pixel size and image of a mission's explorable frame (from the manifest, so the two cannot drift). */
export function frameFor(mission) {
  const env = environmentFor(SEASON_ID, mission);
  return env ? Object.freeze({ w: env.size.width, h: env.size.height, image: env.image }) : null;
}
/** Aspect ratio the Explore world uses. Mission 1 is the 2.25:1 master exactly (the CSS and the cockpit art assume it). */
export const aspectFor = (mission) => (mission === 1 ? 2.25 : (frameFor(mission) ? frameFor(mission).w / frameFor(mission).h : 2.25));
/**
 * Layout limits, as fractions of the frame, derived from the Mission 1 numbers (seats on top, Return bar at the bottom, 60 px of 836).
 * `spotRulesFor(mission)` converts them to pixels of that frame. The tests enforce them for every hotspot.
 */
export const SPOT_FRACTIONS = Object.freeze({ yMin: 130 / 836, yMax: 725 / 836, xMin: 40 / 1881, xMax: 1841 / 1881, gap: 60 / 836 });
export function spotRulesFor(mission) {
  const f = frameFor(mission) ?? MASTER;
  return Object.freeze({
    minGap: Math.round(SPOT_FRACTIONS.gap * f.h), yMin: Math.round(SPOT_FRACTIONS.yMin * f.h), yMax: Math.round(SPOT_FRACTIONS.yMax * f.h),
    xMin: Math.round(SPOT_FRACTIONS.xMin * f.w), xMax: Math.round(SPOT_FRACTIONS.xMax * f.w),
  });
}
/** Mission 1 limits in master pixels (kept for existing callers). */
export const SPOT_RULES = Object.freeze({ minGap: 60, yMin: 130, yMax: 725, xMin: 40, xMax: 1841 });

// ---- Hotspots ------------------------------------------------------------------------------------------------------------------
const AGAIN = 'You have already found this one. It is very pleased with itself.';
const make = (mission, id, x, y, label, kind, extra) => Object.freeze({ id, mission, x, y, label, kind, ...extra });
const herring = (mission, id, x, y, label, sprite, lines) => make(mission, id, x, y, label, 'herring', { sprite, lines: Object.freeze(lines) });
/** A genuine hotspot: name and sprite come from the catalogue, `line` is the Ship's AI comment on a first find. */
function genuine(mission, id, x, y, label, treasure, line) {
  const t = TREASURE_CATALOGUE.find((c) => c.id === treasure);
  return make(mission, id, x, y, label, 'genuine', { treasure, sprite: t.art.code, name: t.name, foundLine: line ?? t.aiLine, againLine: AGAIN });
}
export const SPOTS = Object.freeze({
  1: Object.freeze([
    genuine(1, 'vine', 522, 298, 'Curious object on the hanging golden vines', 'dramatic_lightbulb',
      'Estimated value: one very dramatic lightbulb. It has been waiting for its moment, and it would like you to notice.'),
    genuine(1, 'mushr', 1790, 697, 'Curious object by the huge mushroom on the far right', 'magical_mushroom',
      'A Magical Mushroom. I ran the scan twice. It is still extremely pleased with itself.'),
    herring(1, 'roots', 693, 425, 'Curious object among the glowing roots of the great tree', 'vine_bulb', [
      'It looks important. It is a root with an excellent publicist.',
      'These roots glow because somebody turned the lights on. I will not say who.',
      'Scans suggest a very old tree with a very new opinion of itself.',
    ]),
    herring(1, 'mushl', 165, 722, 'Curious object beside the glowing mushrooms on the far left', 'cap_mushroom', [
      "Congratulations. You've discovered a fungus with excellent marketing.",
      'Scans show it is 90% mushroom and 10% attitude.',
      'It glows because someone told it that it was special. We have not corrected it.',
    ]),
  ]),
  2: Object.freeze([
    genuine(2, 'sparks', 660, 385, 'Curious object among the blue sparks between the waterfalls', 'babel_pearl'),
    genuine(2, 'shore', 700, 565, 'Curious object among the wet rocks on the shoreline', 'autograph_pebble',
      'A remarkable discovery. It is a pebble that will not be signing autographs, but it has agreed to be stored.'),
    herring(2, 'teal', 190, 370, 'Curious object among the teal leaves on the mossy bank', 'vine_bulb', [
      'A glowing leaf. Decorative. Extremely decorative.',
      'The plant is teal because it can be. Nobody has challenged it.',
      'I checked. It is foliage. Very proud foliage.',
    ]),
  ]),
  // The destination frames are not the ones the approved wording assumed: the real Mission 3 frame is the river forest, Mission 4 the
  // great tree with floating islands and falls, Mission 5 the root tunnel. Each treasure stays in its approved mission and sits on the
  // closest matching feature of the frame the player really sees (see docs/ELYSIUM_TREASURE_REWARDS.md, "Phase 3 step 2").
  3: Object.freeze([
    genuine(3, 'sky', 990, 260, 'Curious object in the gap of sky between the great trees', 'starlight_compass'),
    genuine(3, 'rocks', 1262, 785, 'Curious object on the mossy rocks in the river', 'confident_rock',
      'A rock with confidence issues, located. The rock looks very sure of itself. It has no evidence for this.'),
    herring(3, 'blooms', 1520, 840, 'Curious object among the purple flowers on the right bank', 'vine_bulb', [
      'A flower. A very good flower. It would like a medal.',
      'Beautiful, glowing and entirely free of consequences.',
      'Nothing here but petals and the faint smell of narrative closure.',
    ]),
  ]),
  4: Object.freeze([
    genuine(4, 'veins', 1000, 590, 'Curious object among the glowing veins in the roots of the great tree', 'frozen_memory_shard'),
    genuine(4, 'horizon', 667, 515, 'Curious object in the bright glow on the far horizon', 'heart_of_the_cosmos'),
    herring(4, 'islands', 215, 330, 'Curious object among the floating islands on the left', 'glow_pebble', [
      'Floating rocks. They have chosen not to explain themselves.',
      'Impressive, bright and sadly not portable.',
      'I scanned the islands. The islands scanned me back. We agreed to move on.',
    ]),
  ]),
  5: Object.freeze([
    genuine(5, 'sunroots', 420, 700, 'Curious object among the roots at the mouth of the tunnel', 'whispering_seed'),
    herring(5, 'caps', 1290, 700, 'Curious object by the purple mushrooms on the right', 'cap_mushroom', [
      'Purple mushrooms, arranged like a committee. No decisions were reached.',
      'Mushrooms again. ELYSIUM has a theme and is committed to it.',
      'It is a mushroom. Please lower your expectations by roughly one treasure.',
    ]),
  ]),
});
export const spotsFor = (mission) => SPOTS[mission] ?? [];
export const spotById = (mission, id) => spotsFor(mission).find((s) => s.id === id) ?? null;
/** The genuine hotspots of a mission (the treasures hidden there). */
export const genuineSpots = (mission) => spotsFor(mission).filter((s) => s.kind === 'genuine');
const pct = (n, total) => Math.round((n / total) * 10000) / 100;
/** Centre of a hotspot as percentages of its mission's frame (matches the generated rules in css/explore.css). */
export const spotPosition = (s) => {
  const f = frameFor(s.mission ?? 1) ?? MASTER;
  return { left: pct(s.x, f.w), top: pct(s.y, f.h) };
};

/**
 * Predefined Explore Mode viewpoints. `x` is the frame pixel that is centred when the pane is wide enough to pan; `z` is a gentle
 * zoom (never above 1.15). Zoom values differ inside a mission so every viewpoint is distinct even where the pane cannot pan.
 * Every hotspot is framed by at least one viewpoint on a phone (tested).
 */
const view = (id, label, x, z) => Object.freeze({ id, label, x, z });
export const VIEWPOINTS_BY_MISSION = Object.freeze({
  1: Object.freeze([view('grove', 'Mushroom grove', 250, 1.1), view('tree', 'Great tree', 610, 1.06), view('river', 'River shallows', 1150, 1), view('far', 'Far grove', 1730, 1.1)]),
  2: Object.freeze([view('bank', 'Mossy bank', 200, 1.1), view('falls', 'The twin falls', 670, 1), view('shore', 'Shoreline', 720, 1.07)]),
  3: Object.freeze([view('clearing', 'Sunlit clearing', 990, 1), view('river', 'River rocks', 1262, 1.07), view('bank', 'Right bank', 1520, 1.1)]),
  4: Object.freeze([view('islands', 'Floating islands', 230, 1.1), view('horizon', 'Horizon glow', 680, 1), view('tree', 'The great tree', 1000, 1.07)]),
  5: Object.freeze([view('roots', 'Root arch', 420, 1.1), view('tunnel', 'Tunnel and steps', 960, 1), view('bank', 'Right bank', 1290, 1.07)]),
});
export const viewpointsFor = (mission) => VIEWPOINTS_BY_MISSION[mission] ?? [];
/** Index of the viewpoint Explore Mode opens on. */
export const START_VIEWPOINT = Object.freeze({ 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 });
export const startViewpoint = (mission) => START_VIEWPOINT[mission] ?? 0;
