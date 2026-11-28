// Pure view-model for the Ship's AI terminal reveal (SD-10, task 10.2). No DOM, no audio, no clock.
// Given the comment strings and elapsed milliseconds it says how much text is visible. It reveals line by line and,
// inside a line, in word-sized chunks. Chunks keep their trailing whitespace, so joining every chunk gives the exact
// original line (punctuation and line breaks included).

export const CHUNK_MS = 45;
export const LINE_PAUSE_MS = 320;

export function normalizeComments(comments) {
  return Array.isArray(comments) ? comments.filter((text) => typeof text === 'string' && text.length > 0) : [];
}

export function chunkLine(text) {
  return typeof text === 'string' ? text.match(/\s*\S+\s*|\s+/g) || [] : [];
}

export function fullText(comments) {
  return normalizeComments(comments).join('\n');
}

function timeline(lines) {
  let t = 0;
  const rows = lines.map((text) => {
    const chunks = chunkLine(text);
    const row = { text, chunks, start: t };
    t += chunks.length * CHUNK_MS + LINE_PAUSE_MS;
    return row;
  });
  const last = rows[rows.length - 1];
  return { rows, total: last ? last.start + last.chunks.length * CHUNK_MS : 0 };
}

export function totalDuration(comments) {
  return timeline(normalizeComments(comments)).total;
}

// Returns { lines, started, chunks, activeIndex, done }.
// lines[i] is the visible prefix of comment i ('' until it starts). Once done, lines equals the normalized input.
export function revealAt(comments, elapsedMs, { reducedMotion = false } = {}) {
  const originals = normalizeComments(comments);
  const complete = {
    lines: originals.slice(),
    started: originals.length,
    chunks: originals.reduce((n, text) => n + chunkLine(text).length, 0),
    activeIndex: -1,
    done: true,
  };
  if (reducedMotion || originals.length === 0) return complete;
  const elapsed = Number.isFinite(elapsedMs) && elapsedMs > 0 ? elapsedMs : 0;
  const { rows, total } = timeline(originals);
  if (elapsed >= total) return complete;
  let started = 0;
  let chunks = 0;
  const lines = rows.map((row) => {
    if (elapsed < row.start) return '';
    started += 1;
    const shown = Math.min(row.chunks.length, Math.floor((elapsed - row.start) / CHUNK_MS) + 1);
    chunks += shown;
    return row.chunks.slice(0, shown).join('');
  });
  return { lines, started, chunks, activeIndex: started - 1, done: false };
}

function hash(text) { // FNV-1a, 32 bit
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

// Same room, mission and text gives the same key, so a re-render, a poll or the same text never animates twice.
export function animationKey(roomId, missionNumber, comments) {
  const mission = Number.isFinite(Number(missionNumber)) ? Number(missionNumber) : 0;
  return `${String(roomId ?? '')}:${mission}:${hash(normalizeComments(comments).join('\u0001'))}`;
}
