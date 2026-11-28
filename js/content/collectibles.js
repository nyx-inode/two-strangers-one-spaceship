// The shared inventory. Codes match sql/seed_outcomes.sql exactly.

export const COLLECTIBLES = [
  {
    code: 'emergency_chocolate',
    name: 'Emergency Chocolate Supply',
    description: 'A carefully rationed reserve for crises, negotiations and Tuesdays that become unexpectedly Tuesday-ish.',
  },
  {
    code: 'useless_compass',
    name: "World's Most Useless Compass",
    description: 'It points somewhere with confidence. It has never once clarified where.',
  },
  {
    code: 'broken_navigation',
    name: 'Broken Navigation System',
    description: 'It knows exactly where you are and has strong opinions about where you should have been.',
  },
  {
    code: 'last_brain_cell',
    name: 'The Last Remaining Brain Cell',
    description: 'Handle with care. It has been doing all the strategic thinking and would like a chair.',
  },
  {
    code: 'alien_souvenir',
    name: 'Suspicious Alien Souvenir',
    description: 'The label says “probably harmless.” The label is written in a language with no word for probably.',
  },
  {
    code: 'golden_ticket',
    name: 'Golden Ticket to Somewhere',
    description: 'A shiny invitation to an undisclosed destination. Terms, conditions and gravity may apply.',
  },
];

export const collectibles = COLLECTIBLES;

const COLLECTIBLE_INDEX = new Map(COLLECTIBLES.map((collectible) => [collectible.code, collectible]));

export function getCollectible(code) {
  return COLLECTIBLE_INDEX.get(code) || null;
}

export default COLLECTIBLES;
