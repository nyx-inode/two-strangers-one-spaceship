// Pure client-side convenience validation. The server (add_inside_joke) stays authoritative.

export const JOKE_MIN = 1;
export const JOKE_MAX = 140;

/** Length in characters (code points) after trimming, matching Postgres char_length. */
export function trimmedLength(text) {
  if (typeof text !== 'string') return 0;
  return [...text.trim()].length;
}

/** Returns { ok, text, length, reason }. text is the trimmed value to send. */
export function validateJoke(input) {
  if (typeof input !== 'string') return { ok: false, text: '', length: 0, reason: 'bad_length' };
  const text = input.trim();
  const length = [...text].length;
  const ok = length >= JOKE_MIN && length <= JOKE_MAX;
  return { ok, text, length, reason: ok ? null : 'bad_length' };
}
