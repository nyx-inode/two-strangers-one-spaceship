// Short visible card labels, icon ids and accent tokens for the 5 missions x 4 options. Pure data, no DOM.
// Full option wording stays in missions.js and remains the accessible name and the reveal/journal text.
const card = (label, icon, accent) => Object.freeze({ label, icon, accent });

export const CARDS = Object.freeze([
  Object.freeze([ // 01 First Contact
    card('Press the big button', 'button', 'coral'),
    card('Let the ship decide', 'ship-eye', 'violet'),
    card('Split controls, blame navigation', 'joysticks', 'blue'),
    card('Search for snacks and clues', 'biscuit', 'amber'),
  ]),
  Object.freeze([ // 02 Lost in Translation
    card('Send a very formal greeting', 'tophat', 'violet'),
    card('Offer a snack photo', 'polaroid', 'pink'),
    card('Ask by careful pointing', 'hand', 'amber'),
    card('Reverse away slowly', 'reverse', 'teal'),
  ]),
  Object.freeze([ // 03 The Great Space Heist
    card('Crawl through vents in disguise', 'vent', 'blue'),
    card('Strut in, claim the key', 'key', 'amber'),
    card('Launch a disco smoke show', 'disco', 'pink'),
    card('Trade the key for wheels', 'car', 'coral'),
  ]),
  Object.freeze([ // 04 The Memory Nebula
    card('Chase the golden meal memory', 'bowl', 'amber'),
    card('Ride the blue comet', 'comet', 'blue'),
    card('Anchor and compare routines', 'anchor', 'teal'),
    card('Nebula picks, window seat please', 'window', 'violet'),
  ]),
  Object.freeze([ // 05 Destination Unknown
    card('Follow the brightest signal', 'beacon', 'amber'),
    card('Let the souvenirs vote', 'gavel', 'coral'),
    card('Careful route, one detour', 'detour', 'teal'),
    card('Pick the funniest destination', 'grin-planet', 'pink'),
  ]),
]);

export const ACCENTS = Object.freeze(['amber', 'blue', 'coral', 'pink', 'teal', 'violet']);
export const NEUTRAL_ACCENT = 'neutral';
export const FALLBACK_CARD = Object.freeze({ label: 'Mystery choice', icon: null, accent: NEUTRAL_ACCENT });

/** Card for a mission number (1..5) and option index (0..3), or null when either is invalid. */
export function cardFor(missionNumber, choice) {
  if (!Number.isInteger(missionNumber) || !Number.isInteger(choice)) return null;
  return CARDS[missionNumber - 1]?.[choice] ?? null;
}

/** Total lookup: never null, never throws. Invalid input gives the icon-less fallback card. */
export function cardOrFallback(missionNumber, choice) {
  return cardFor(missionNumber, choice) ?? FALLBACK_CARD;
}
