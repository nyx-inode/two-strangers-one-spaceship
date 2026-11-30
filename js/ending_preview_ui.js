// Local-only ending balance preview. It uses the production ending copy, verified
// examples, and cinematic manifest, but never reads a room or calls the API.
import { el, mount, on } from './render.js';
import { ENDINGS, getEnding } from './content/endings.js';
import { ENDING_EXAMPLES, endingExampleHistory } from './content/ending_examples.js';
import { getMission } from './content/missions.js';
import { getOutcome } from './content/outcomes.js';
import { endingCinematic, safeAssetUrl } from './cinematic/manifest.js';

let selectedCode = ENDINGS[0]?.code ?? null;

const outcomeSummary = (example) => {
  const history = endingExampleHistory(example);
  return history.missions.map((mission) => mission.outcomeCategory).join(' · ');
};

function playVideo(code) {
  selectedCode = code;
  const video = document.getElementById('ending-preview-video');
  if (!video) return;
  const cinematic = endingCinematic(code);
  const source = safeAssetUrl(cinematic?.src);
  if (!source) return;
  video.setAttribute('src', source);
  video.setAttribute('poster', safeAssetUrl(cinematic.restingImage));
  try { video.currentTime = 0; } catch { /* fake or restricted media element */ }
  try { video.load?.(); } catch { /* media loading is browser-owned */ }
  const result = video.play?.();
  result?.catch?.(() => {});
}

function answerRows(example) {
  const list = el('ol', undefined, { class: 'ending-preview-answers', 'aria-label': 'Verified five-mission answer combination' });
  example.choices.forEach(([captainChoice, copilotChoice], index) => {
    const mission = getMission(index + 1);
    const outcome = getOutcome(index + 1, captainChoice, copilotChoice);
    const row = el('li', undefined, { id: `ending-example-mission-${index + 1}` });
    row.append(
      el('strong', `Mission ${index + 1}: `),
      el('span', `Captain — ${mission.options[captainChoice]} Co-Pilot — ${mission.options[copilotChoice]} `),
      el('span', `[${outcome.outcomeCategory}; ${outcome.collectibleCode}]`, { class: 'ending-preview-outcome' }),
    );
    list.append(row);
  });
  return list;
}

function card(example) {
  const ending = getEnding(example.code);
  const cinematic = endingCinematic(example.code);
  const box = el('article', undefined, { class: 'ending-preview-card', id: `ending-preview-card-${example.code}` });
  const button = el('button', `Play ${ending.title}`, {
    type: 'button', id: `ending-preview-play-${example.code}`, class: 'ending-preview-play',
    'aria-label': `Play or replay the ${ending.title} ending animation`,
  });
  on(button, 'click', (event) => { playVideo(event.currentTarget.id.replace('ending-preview-play-', '')); });
  box.append(
    el('h2', ending.title),
    el('p', `Destination: ${ending.destination}`, { class: 'ending-preview-destination' }),
    el('p', ending.text),
    el('p', `Pattern: ${example.pattern}`, { class: 'ending-preview-pattern' }),
    el('p', `Outcome categories: ${outcomeSummary(example)}`, { class: 'ending-preview-categories' }),
    el('p', `Animation: ${cinematic.src}`, { class: 'ending-preview-asset' }),
    button,
    el('h3', 'Verified five-mission combination'),
    answerRows(example),
  );
  return box;
}

export function mountEndingPreview(root) {
  const wrap = el('section', undefined, { id: 'ending-preview', class: 'ending-preview', 'aria-labelledby': 'ending-preview-heading' });
  const video = el('video', undefined, {
    id: 'ending-preview-video', class: 'ending-preview-video', controls: 'controls', preload: 'metadata',
    playsinline: 'playsinline', 'aria-label': 'Selected ending animation',
  });
  const selected = ENDINGS.find((ending) => ending.code === selectedCode) || ENDINGS[0];
  const cinematic = endingCinematic(selected.code);
  video.setAttribute('src', safeAssetUrl(cinematic.src));
  video.setAttribute('poster', safeAssetUrl(cinematic.restingImage));
  const cards = el('div', undefined, { id: 'ending-preview-cards', class: 'ending-preview-cards' });
  ENDING_EXAMPLES.forEach((example) => cards.append(card(example)));
  wrap.append(
    el('p', 'Local ending balance preview — no room, session or database is used.', { class: 'ending-preview-notice', role: 'status' }),
    el('h1', 'Ending balance lab', { id: 'ending-preview-heading' }),
    el('p', 'The server chooses the ending. This preview shows the exact client copy, the four production video mappings, and deterministic histories that exercise the precedence.', { class: 'ending-preview-intro' }),
    video,
    el('p', 'Choose any ending to play or replay its existing animation. The answer pairs below are verified against the current five-mission outcome table.', { class: 'ending-preview-help' }),
    cards,
  );
  mount(root, wrap);
  // Reapply the selected clip after reconciliation without autoplaying it.
  const current = document.getElementById('ending-preview-video');
  if (current && selectedCode) {
    const selectedCinematic = endingCinematic(selectedCode);
    current.setAttribute('src', safeAssetUrl(selectedCinematic.src));
    current.setAttribute('poster', safeAssetUrl(selectedCinematic.restingImage));
  }
  return () => {};
}

export const resetEndingPreview = () => { selectedCode = ENDINGS[0]?.code ?? null; };
