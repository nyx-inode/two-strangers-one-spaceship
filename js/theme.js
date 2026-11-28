// Pure mapping from mission number to visual theme. No DOM. Names match the planet palettes in js/scene/scene.js.
export const MISSION_THEMES = Object.freeze([
  Object.freeze({ number: 1, name: 'contact', className: 'theme-mission-1' }),
  Object.freeze({ number: 2, name: 'translation', className: 'theme-mission-2' }),
  Object.freeze({ number: 3, name: 'heist', className: 'theme-mission-3' }),
  Object.freeze({ number: 4, name: 'memory', className: 'theme-mission-4' }),
  Object.freeze({ number: 5, name: 'destination', className: 'theme-mission-5' }),
]);

export const NEUTRAL_THEME_CLASS = 'theme-neutral';

/** Theme entry for missions 1 to 5, or null for anything else (including non-integers). */
export function themeForMission(number) {
  if (!Number.isInteger(number)) return null;
  return MISSION_THEMES[number - 1] ?? null;
}

/** CSS class for the mission stage. Invalid input falls back to the neutral theme. */
export function themeClass(number) {
  return themeForMission(number)?.className ?? NEUTRAL_THEME_CLASS;
}

export function themeName(number) {
  return themeForMission(number)?.name ?? 'neutral';
}
