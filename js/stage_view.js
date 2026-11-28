// Pure view data for the mission stage. No DOM, no state. Safe for any input: nothing here throws.
export const MISSION_TOTAL = 5;

const validTotal = (n) => (Number.isInteger(n) && n >= 1 && n <= 10 ? n : MISSION_TOTAL);

/**
 * Progress pips for "Mission N of M". `label` is the accessible text equivalent.
 * An out-of-range or non-integer mission gives all-todo pips and a neutral label.
 */
export function progressPips(missionNumber, total = MISSION_TOTAL) {
  const count = validTotal(total);
  const current = Number.isInteger(missionNumber) && missionNumber >= 1 && missionNumber <= count ? missionNumber : null;
  const items = Array.from({ length: count }, (_, i) => {
    const number = i + 1;
    let state = 'todo';
    if (current !== null) state = number < current ? 'done' : number === current ? 'current' : 'todo';
    return { number, state };
  });
  return { current, total: count, items, label: current === null ? 'Mission progress unavailable' : `Mission ${current} of ${count}` };
}
