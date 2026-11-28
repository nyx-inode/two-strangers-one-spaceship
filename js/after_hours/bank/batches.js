// AIRLOCK bank batches. A category is the concatenation of its batch modules (pilot.js, b01.js, b02.js, ...), sorted by id.
// Ids are zero-padded (rom-031, rom-100, rom-250), so the numeric suffix decides the order. The function is pure and does
// not validate; validation and duplicate checks stay in ./index.js.
export const idNumber = (id) => {
  const match = /-(\d+)$/.exec(String(id));
  return match ? Number(match[1]) : Number.POSITIVE_INFINITY;
};
export const compareIds = (left, right) => idNumber(left.id) - idNumber(right.id) || String(left.id).localeCompare(String(right.id));
export function collectBatches(batches) {
  return Object.freeze(batches.flat().slice().sort(compareIds));
}
