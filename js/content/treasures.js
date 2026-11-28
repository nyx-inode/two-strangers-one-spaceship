// PROP-03 Mission 1 Explore Mode data (inline vector artefacts; nothing here is saved or awarded). Coordinates are master pixels (1881x836, the elysium_desktop.webp master) and were checked against the real art on a contact
// sheet (see docs/PROJECT_RECORD.md). `kind` is never rendered into the DOM; accessible names describe the place only.
export const MASTER = Object.freeze({ w: 1881, h: 836 });
/** Layout limits the tests enforce: hotspots stay clear of the seats (top) and the Return bar (bottom), and apart from each other. */
export const SPOT_RULES = Object.freeze({ minGap: 60, yMin: 130, yMax: 725, xMin: 40, xMax: 1841 });
const spot = (id, x, y, label, kind, extra) => Object.freeze({ id, x, y, label, kind, ...extra });
export const SPOTS = Object.freeze({
  1: Object.freeze([
    spot('roots', 693, 425, 'Curious object among the glowing roots of the great tree', 'genuine', {
      treasure: 'whispering_seed', sprite: 'whispering_seed',
      name: 'Whispering Seed',
      foundLine: 'Extraordinary. A genuine Whispering Seed, and it appears to be humming. (Prototype: nothing is saved.)',
      againLine: 'You have already found this one. It is very pleased with itself. (Prototype.)',
    }),
    spot('mushl', 165, 722, 'Curious object beside the glowing mushrooms on the far left', 'herring', { sprite: 'cap_mushroom',
      lines: [
        "Congratulations. You've discovered a fungus with excellent marketing.",
        'Scans show it is 90% mushroom and 10% attitude.',
        'It glows because someone told it that it was special. We have not corrected it.',
      ],
    }),
    spot('vine', 522, 298, 'Curious object on the hanging golden vines', 'herring', { sprite: 'vine_bulb',
      lines: [
        'Estimated value: one very dramatic lightbulb.',
        "A glowing bulb on a vine. Nature's cheapest chandelier.",
        'Not treasure, but the lighting is excellent.',
      ],
    }),
    spot('river', 1150, 640, 'Curious object in the river shallows', 'herring', { sprite: 'glow_pebble',
      lines: [
        "A remarkable discovery. It's a rock with confidence issues.",
        'The pebble thanks you for the attention. It will not be signing autographs.',
        'Shiny, wet and entirely ordinary, much like the rest of this expedition.',
      ],
    }),
    spot('mushr', 1790, 697, 'Curious object by the huge mushroom on the far right', 'herring', { sprite: 'cap_mushroom',
      lines: [
        'Another mushroom. ELYSIUM appears to be running a franchise.',
        'Ancient relic? No. A very large umbrella for very small problems.',
        'I checked. It is, regrettably, still a mushroom.',
      ],
    }),
  ]),
});
export const spotsFor = (mission) => SPOTS[mission] ?? [];
export const spotById = (mission, id) => spotsFor(mission).find((s) => s.id === id) ?? null;
const pct = (n, total) => Math.round((n / total) * 10000) / 100;
/** Centre of a hotspot as percentages of the master frame (matches the generated rules in css/explore.css). */
export const spotPosition = (s) => ({ left: pct(s.x, MASTER.w), top: pct(s.y, MASTER.h) });

/**
 * Predefined Explore Mode viewpoints (PROP-03 Stage 1). `x` is the master pixel that is centred when the pane is wide enough to pan;
 * `z` is a gentle zoom (never above 1.15). Mission 1 only for now. Each viewpoint frames at least one hotspot even on a phone.
 */
export const VIEWPOINTS_BY_MISSION = Object.freeze({
  1: Object.freeze([
    Object.freeze({ id: 'grove', label: 'Mushroom grove', x: 250, z: 1.1 }),
    Object.freeze({ id: 'tree', label: 'Great tree', x: 610, z: 1.06 }),
    Object.freeze({ id: 'river', label: 'River shallows', x: 1150, z: 1 }),
    Object.freeze({ id: 'far', label: 'Far grove', x: 1730, z: 1.1 }),
  ]),
});
export const viewpointsFor = (mission) => VIEWPOINTS_BY_MISSION[mission] ?? [];
/** Index of the viewpoint Explore Mode opens on: a gentle push-in on the great tree, which frames the genuine spot and a herring. */
export const START_VIEWPOINT = Object.freeze({ 1: 1 });
export const startViewpoint = (mission) => START_VIEWPOINT[mission] ?? 0;

/**
 * The five genuine treasures of the finished hunt (names reconciled with the mission narrative, PROP-03). Used by the local-only
 * chest prototype. Nothing here is persisted; `mission` ties each one to a story mission.
 */
export const TREASURES = Object.freeze([
  Object.freeze({
    code: 'whispering_seed', mission: 1, name: 'Whispering Seed', missionTitle: 'First Contact',
    description: 'A seed the size of a thumb that murmurs when nobody is listening. It seems to be rehearsing a greeting.',
    aiLine: 'Remarkable. It is whispering in at least three dialects, and none of them is complimentary about our parking.',
  }),
  Object.freeze({
    code: 'babel_pearl', mission: 2, name: 'Babel Pearl', missionTitle: 'Lost in Translation',
    description: 'A pearl that turns every language it hears into the same polite misunderstanding.',
    aiLine: 'Scientifically extraordinary. It has translated my analysis as "hello, probably". I am choosing to be flattered.',
  }),
  Object.freeze({
    code: 'starlight_compass', mission: 3, name: 'Starlight Compass', missionTitle: 'The Great Space Heist',
    description: 'A compass whose needle points at whatever you are about to take. Annoyingly accurate.',
    aiLine: 'A genuine Starlight Compass. Its needle is currently pointing at you. I would not read into it.',
  }),
  Object.freeze({
    code: 'frozen_memory_shard', mission: 4, name: 'Frozen Memory Shard', missionTitle: 'The Memory Nebula',
    description: 'A sliver of ice holding somebody else\'s best afternoon. Warm to the touch, which should not be possible.',
    aiLine: 'Extraordinary. It contains a very good afternoon and no one to blame for it. Handle with sentiment.',
  }),
  Object.freeze({
    code: 'heart_of_the_cosmos', mission: 5, name: 'Heart of the Cosmos', missionTitle: 'Destination Unknown',
    description: 'A slow, steady glow, like a lighthouse that has lost its map and kept the lamp lit anyway.',
    aiLine: 'The rarest find on record. I would say it is priceless, but a sensor just offered me a discount.',
  }),
]);
export const treasureByCode = (code) => TREASURES.find((t) => t.code === code) ?? null;
/**
 * SD-14 Phase 2 (13.2): the nine PHYSICAL treasures that carry a redeemable favour: the five catalogue treasures above plus four
 * promoted Mission 1 herrings (user decision). Data only. `TREASURES` stays the five that the local chest prototype and Explore Mode
 * use; the chest, hotspots and discovery paths for the promoted four are task 13.3. `art` names the existing builder:
 * 'treasure' = buildTreasureArt(code), 'sprite' = buildTreasureSprite(code). The rock and the pebble share one sprite (no distinct
 * existing art fits; see docs/ELYSIUM_TREASURE_REWARDS.md).
 */
const physical = (id, name, source, art, extra = {}) => Object.freeze({ id, name, source, art: Object.freeze(art), ...extra });
export const PHYSICAL_TREASURES = Object.freeze([
  physical('dramatic_lightbulb', 'One Very Dramatic Lightbulb', 'promoted_herring', { kind: 'sprite', code: 'vine_bulb' }, { from: 'vine' }),
  physical('magical_mushroom', 'Magical Mushroom', 'promoted_herring', { kind: 'sprite', code: 'cap_mushroom' }, { from: 'mushl' }),
  physical('confident_rock', 'Rock With Confidence Issues', 'promoted_herring', { kind: 'sprite', code: 'glow_pebble', shared: true }, { from: 'river' }),
  physical('whispering_seed', 'Whispering Seed', 'catalogue', { kind: 'treasure', code: 'whispering_seed' }),
  physical('autograph_pebble', 'Pebble That Will Not Be Taking Autographs', 'promoted_herring', { kind: 'sprite', code: 'glow_pebble', shared: true }, { from: 'river' }),
  physical('babel_pearl', 'Babel Pearl', 'catalogue', { kind: 'treasure', code: 'babel_pearl' }),
  physical('starlight_compass', 'Starlight Compass', 'catalogue', { kind: 'treasure', code: 'starlight_compass' }),
  physical('frozen_memory_shard', 'Frozen Memory Shard', 'catalogue', { kind: 'treasure', code: 'frozen_memory_shard' }),
  physical('heart_of_the_cosmos', 'Heart of the Cosmos', 'catalogue', { kind: 'treasure', code: 'heart_of_the_cosmos' }),
]);
export const physicalTreasureById = (id) => PHYSICAL_TREASURES.find((t) => t.id === id) ?? null;
