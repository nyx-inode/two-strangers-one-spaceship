// AIRLOCK UI (SD-12, tasks 12.3 and 12.4). Plain text only (textContent via el()), handlers via on(), stable ids.
// 12.4 is presentation only: the markup carries classes for css/after_hours.css, svg() motifs from airlock_art.js and one polite
// live region. Game logic, view-model contracts and the controller are untouched. Controls are native buttons (44 px minimum).
import { el, on } from '../render.js';
import { CATEGORY_NAMES, CATEGORY_IDS, categorySubtitle } from './airlock_view.js';
import {
  blackBoxCase, breathRing, hatchSigil, pressureRing,
} from './airlock_art.js';
import { quartersAmbience } from './quarters_ui.js';
import {
  motionState, phaseAnnouncement, phaseClass, phaseHeading,
} from './quarters_view.js';

function button(text, id, handler, { disabled = false, label = null, pressed = null, cls = null } = {}) {
  const attrs = { type: 'button', id, class: `q-button${cls ? ` ${cls}` : ''}` };
  if (label) attrs['aria-label'] = label;
  if (pressed !== null) attrs['aria-pressed'] = pressed ? 'true' : 'false';
  const node = el('button', text, attrs);
  node.disabled = Boolean(disabled);
  on(node, 'click', handler);
  return node;
}

function checkbox(id, text, checked, handler) {
  const wrap = el('p', undefined, { class: 'airlock-check q-check' });
  const input = el('input', undefined, { type: 'checkbox', id });
  input.checked = Boolean(checked);
  if (checked) input.setAttribute('checked', 'checked');
  on(input, 'change', (event) => handler(event.currentTarget.checked));
  wrap.append(input, el('label', text, { for: id }));
  return wrap;
}

// When the on-screen keyboard opens, bring the focused field into the middle of the visible area.
function keepInView(node) {
  on(node, 'focus', (event) => {
    const target = event.currentTarget;
    const win = globalThis.window;
    const reduce = Boolean(win?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
    globalThis.setTimeout?.(() => target.scrollIntoView?.({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }), 300);
  });
  return node;
}

function categoryPicker(view, actions) {
  const group = el('div', undefined, { role: 'group', 'aria-label': 'Category', id: 'airlock-level-group', class: 'airlock-options q-levels' });
  CATEGORY_NAMES.forEach((name, index) => {
    const level = index + 1;
    const id = CATEGORY_IDS[index];
    const subtitle = categorySubtitle(level);
    const node = el('button', undefined, {
      type: 'button', id: `airlock-level-${level}`, class: 'q-button q-level', 'aria-pressed': view.consent.level === level ? 'true' : 'false',
      'aria-label': `Category ${level}: ${name}. ${subtitle}`,
    });
    node.append(el('span', name, { class: 'q-level-name' }), el('span', subtitle, { class: 'q-level-blurb' }));
    on(node, 'click', () => actions.setPickLevel(level));
    group.append(node);
  });
  // Spicy 18+ inline adult confirmation gate
  if (view.consent.spicySelected && !view.consent.spicyAdultConfirmed) {
    const gate = el('div', undefined, { id: 'airlock-spicy-gate', class: 'q-spicy-gate', role: 'alert' });
    gate.append(
      el('p', 'Spicy 18+ contains adult content. Confirm you are 18 or older to continue with this category.', { id: 'airlock-spicy-note', class: 'q-note' }),
      button('I am 18 or older', 'airlock-spicy-confirm', () => actions.confirmSpicyAdult(), { cls: 'q-button-quiet' }),
    );
    group.append(gate);
  }
  return group;
}

function optionGroup(prefix, label, options, selected, handler) {
  const group = el('div', undefined, { role: 'group', 'aria-label': label, id: `airlock-${prefix}-group`, class: 'airlock-options q-options' });
  options.forEach((text, index) => {
    const node = el('button', undefined, {
      type: 'button', id: `airlock-${prefix}-${index}`, class: 'q-button q-option', 'aria-pressed': selected === index ? 'true' : 'false',
      'aria-label': `${label}: ${text}`,
    });
    node.append(el('span', undefined, { class: 'q-option-mark' }), el('span', text, { class: 'q-option-text' }));
    on(node, 'click', () => handler(index));
    group.append(node);
  });
  return group;
}

function field(id, label, rows, max, value, handler) {
  const box = el('div', undefined, { class: 'q-panel q-field-panel' });
  const input = el('textarea', undefined, { id, rows: String(rows), maxlength: String(max), class: 'q-field', autocomplete: 'off' });
  input.value = value;
  on(input, 'input', (event) => handler(event.currentTarget.value));
  keepInView(input);
  box.append(el('label', label, { for: id, class: 'q-field-label' }), input);
  return box;
}

function overrideComposer(view, actions) {
  const box = el('section', undefined, { id: 'airlock-override', class: 'airlock-override q-panel', 'aria-label': 'Write your own question' });
  const { mode } = view.override;
  if (mode === 'idle') return box;
  if (mode === 'compose') {
    const input = el('textarea', undefined, { id: 'airlock-override-text', rows: '3', maxlength: '280', class: 'q-field', autocomplete: 'off' });
    input.value = view.override.text;
    on(input, 'input', (event) => actions.setOverrideText(event.currentTarget.value));
    keepInView(input);
    box.append(
      el('label', 'Your question for your partner (you review it before it is sent)', { for: 'airlock-override-text', class: 'q-field-label' }),
      input,
      el('p', `${view.override.length} / 280`, { id: 'airlock-override-count', class: 'q-count' }),
    );
    view.override.messages.forEach((message, index) => box.append(el('p', message, { id: `airlock-override-note-${index}`, role: 'alert', class: 'q-note' })));
    const row = el('div', undefined, { class: 'q-actions' });
    row.append(
      button('Review', 'airlock-override-review', () => actions.reviewOverride(), { disabled: view.override.text.trim().length === 0, cls: 'q-button-primary' }),
      button('Cancel', 'airlock-override-cancel', () => actions.cancelOverride(), { cls: 'q-button-quiet' }),
    );
    box.append(row);
    return box;
  }
  const row = el('div', undefined, { class: 'q-actions' });
  row.append(
    button(view.busy === 'override' ? 'Sending…' : 'Send it', 'airlock-override-send', () => actions.sendOverride(), { disabled: Boolean(view.busy), cls: 'q-button-primary' }),
    button('Edit', 'airlock-override-edit', () => actions.editOverride(), { disabled: Boolean(view.busy), cls: 'q-button-quiet' }),
  );
  box.append(
    el('p', 'Your partner sees this only after you send it:', { class: 'q-note' }),
    el('p', view.override.text, { id: 'airlock-override-preview', class: 'airlock-prompt q-prompt q-prompt-static' }),
    row,
  );
  return box;
}

function nextControls(view, actions, firstLabel) {
  const box = el('div', undefined, { id: 'airlock-next', class: 'airlock-actions q-actions' });
  if (view.exhausted) box.append(el('p', view.exhausted, { id: 'airlock-exhausted', role: 'status', class: 'q-note' }));
  if (view.override.mode === 'idle') {
    box.append(
      button(view.busy === 'open' ? 'Opening…' : firstLabel, 'airlock-open-next', () => actions.openNext(), { disabled: !view.canOpenNext, cls: 'q-button-primary' }),
      button('Write your own question', 'airlock-write-own', () => actions.startOverride(), { disabled: !view.canOverride, cls: 'q-button-quiet' }),
    );
  }
  box.append(overrideComposer(view, actions));
  return box;
}

// The prompt sits in a fog wrapper keyed by round. While a transmission is arriving (`arriving`) the CSS fades condensation off
// the text over about 900 ms. The words are in the DOM at full strength the whole time, so assistive tech reads them at once.
function promptBlock(view, { arriving = false, actions = null } = {}) {
  const parts = [];
  if (view.round?.author) {
    parts.push(el('p', view.round.author.mine ? 'You wrote this question.' : `${view.round.author.name} wrote this question.`, { id: 'airlock-author', class: 'q-note' }));
  }
  if (view.promptBlocked) {
    parts.push(el('p', 'This question is past what the ship will transmit. Seal the hatch to move on.', { id: 'airlock-prompt', role: 'alert', class: 'q-note' }));
  } else if (view.prompt) {
    const prompt = view.prompt;
    const fog = el('div', undefined, { id: `airlock-fog-${view.round?.id ?? 'x'}`, class: `q-fog${arriving ? ' is-arriving' : ''}` });
    // Scenario card format: title + description + read-more toggle + question
    if (prompt.format === 'scenario' && prompt.scenarioTitle && prompt.description && prompt.question) {
      fog.append(el('p', prompt.scenarioTitle, { id: 'airlock-scenario-title', class: 'airlock-scenario-title q-scenario-title' }));
      // Read-more toggle: local-only, does not affect answer or sync
      const expanded = Boolean(view.descriptionExpanded);
      const descId = `airlock-scenario-desc-${view.round?.id ?? 'x'}`;
      if (expanded) {
        fog.append(el('p', prompt.description, { id: descId, class: 'airlock-scenario-desc q-scenario-desc' }));
        fog.append(button('Read less', 'airlock-read-less', () => actions?.toggleDescription?.(), { cls: 'q-button-quiet', pressed: true, label: 'Read less of the scenario' }));
      } else {
        fog.append(button('Read more', 'airlock-read-more', () => actions?.toggleDescription?.(), { cls: 'q-button-quiet', pressed: false, label: 'Read more of the scenario' }));
      }
      fog.append(el('p', prompt.question, { id: 'airlock-prompt', class: 'airlock-prompt q-prompt' }));
    } else {
      fog.append(el('p', prompt.text || prompt.description || '', { id: 'airlock-prompt', class: 'airlock-prompt q-prompt' }));
    }
    parts.push(fog);
  } else {
    parts.push(el('p', 'The transmission is garbled. Seal the hatch to move on.', { id: 'airlock-prompt', role: 'alert', class: 'q-note' }));
  }
  return parts;
}

function sealingBlock(view, actions) {
  const out = [...promptBlock(view, { arriving: true, actions })];
  const prompt = view.prompt;
  if (view.spicyWaiting) {
    out.push(el('p', 'Spicy 18+ waits until you both have confirmed it. This round cannot be sealed yet.', { id: 'airlock-spicy-waiting', role: 'status', class: 'q-note' }));
  }
  if (view.holdBreath) {
    const wrap = el('div', undefined, { id: 'airlock-breath', class: 'q-breath-wrap' });
    wrap.append(
      breathRing(view.holdBreath),
      el('p', `Hold your breath: ${view.holdBreath.remaining} s left. Whatever you have chosen is sealed when it runs out.`, { id: 'airlock-timer', role: 'timer', class: 'q-note' }),
    );
    out.push(wrap);
  }
  if (!prompt) return out;
  const draft = view.draft;
  if (prompt.kind === 'black_box') {
    const wrap = el('div', undefined, { id: 'airlock-case', class: 'q-case-wrap' });
    wrap.append(
      blackBoxCase('sealed'),
      el('p', 'Only whether you both said yes is shown. Nobody sees who said what.', { id: 'airlock-blackbox-note', class: 'q-note' }),
    );
    out.push(wrap, optionGroup('answer', 'Your answer', prompt.options, draft.choice, (i) => actions.selectAnswer(i)));
  } else if (prompt.options) {
    // AIRLOCK 2.0: show only 'Your answer', no prediction panel
    const mine = el('div', undefined, { class: 'q-panel' });
    mine.append(
      el('h3', 'Your answer', { id: 'airlock-answer-title', class: 'q-panel-title' }),
      optionGroup('answer', 'Your answer', prompt.options, draft.choice, (i) => actions.selectAnswer(i)),
    );
    out.push(mine);
  } else {
    out.push(
      field('airlock-answer-text', 'Your answer (plain text, kept only until the session ends)', 4, view.answerMax, draft.text, (value) => actions.setAnswerText(value)),
    );
  }
  const row = el('div', undefined, { class: 'q-actions' });
  row.append(
    button(view.busy === 'seal' ? 'Sealing…' : 'Seal your answer', 'airlock-seal', () => actions.seal(), { disabled: !view.canSeal, cls: 'q-button-primary' }),
    button(view.busy === 'swap' ? 'Swapping…' : 'Swap question', 'airlock-swap', () => actions.swapQuestion(), { disabled: !view.canSwap, cls: 'q-button-quiet' }),
    button('Seal the hatch (skip, no penalty)', 'airlock-skip', () => actions.skip(), { disabled: Boolean(view.busy), cls: 'q-button-quiet' }),
  );
  out.push(row);
  return out;
}

function revealBlock(view, actions) {
  const reveal = view.reveal;
  const out = [];
  if (reveal.skipped) {
    // Closed, never revealable. This covers a skipped round and a Spicy round voided when Spicy 18+ was switched off.
    out.push(el('p', 'This round is closed. Nothing was kept and nobody loses anything.', { id: 'airlock-reveal-result', class: 'q-result' }));
    return out;
  }
  out.push(...promptBlock(view, { actions }));
  if (reveal.kind === 'black_box') {
    const text = reveal.outcome === 'open' ? 'The black box opens. You both said yes.'
      : reveal.outcome === 'sealed' ? 'The black box stays sealed.' : 'Opening the black box…';
    const wrap = el('div', undefined, { id: 'airlock-case', class: 'q-case-wrap' });
    wrap.append(
      blackBoxCase(reveal.outcome === 'open' ? 'open' : reveal.outcome === 'sealed' ? 'sealed' : 'pending'),
      el('p', text, { id: 'airlock-reveal-result', class: 'q-result' }),
    );
    out.push(wrap);
    return out;
  }
  // AIRLOCK 2.0: show both answers neutrally, no prediction labels, no match/miss
  const lines = [];
  if (reveal.mine?.answer) lines.push(['mine-answer', `You answered: ${reveal.mine.answer}`, 'is-mine']);
  if (reveal.partner?.answer) lines.push(['partner-answer', `${reveal.partnerName} answered: ${reveal.partner.answer}`, 'is-partner']);
  if (!reveal.partner) lines.push(['partner-loading', `Loading ${reveal.partnerName}'s answer…`, 'is-partner']);
  const grid = el('div', undefined, { class: 'q-reveal-grid' });
  lines.forEach(([key, text, cls]) => grid.append(el('p', text, { id: `airlock-reveal-${key}`, class: `q-reveal-line ${cls}` })));
  out.push(grid);
  // Optional conversation starter from the prompt
  if (reveal.conversationStarter) {
    out.push(el('p', reveal.conversationStarter, { id: 'airlock-conversation-starter', class: 'q-conversation-starter' }));
  }
  return out;
}

// Calm, always-visible controls: shared category, lower/raise and follow-up consent. AIRLOCK 2.0 has no pressure gauge.
// The shared category is shown only when both picks are equal. A difference is shown as a disagreement, with both picks.
function pausedText(reason) {
  const tail = 'A round that is already open can still be answered, revealed or skipped.';
  return reason === 'spicy'
    ? `New Spicy 18+ rounds wait until you both confirm Spicy 18+. ${tail}`
    : `New rounds are paused until you both pick the same category. ${tail}`;
}

// The explicit Spicy 18+ step for a level change. Nothing is sent until the confirm control is pressed.
function spicyStep(view, actions) {
  const box = el('div', undefined, { id: 'airlock-spicy-step', class: 'q-spicy-gate', role: 'alert' });
  box.append(
    el('p', 'Spicy 18+ contains adult content. Confirm you are 18 or older to switch to it.', { id: 'airlock-spicy-level-note', class: 'q-note' }),
    button('I am 18 or older, switch to Spicy 18+', 'airlock-spicy-level-confirm', () => actions.confirmSpicy(), { disabled: Boolean(view.busy), cls: 'q-button-primary' }),
    button('Cancel', 'airlock-spicy-level-cancel', () => actions.cancelSpicy(), { disabled: Boolean(view.busy), cls: 'q-button-quiet' }),
  );
  return box;
}

function levelsBlock(view, actions) {
  const box = el('section', undefined, { id: 'airlock-controls', class: 'airlock-controls q-controls', 'aria-label': 'Category and pressure' });
  const { levels } = view;
  const heat = el('div', undefined, { class: 'q-heat' });
  if (levels?.shared) heat.append(el('p', `Shared category: ${CATEGORY_NAMES[levels.shared - 1]}.`, { id: 'airlock-effective', class: 'q-heat-name' }));
  if (levels?.mismatch) {
    heat.append(el('p', `You picked ${CATEGORY_NAMES[levels.my - 1]}; your partner picked ${CATEGORY_NAMES[levels.partner - 1]}. Choose the same category to continue.`, { id: 'airlock-mismatch', role: 'alert', class: 'q-note' }));
  } else if (levels?.my) {
    heat.append(el('p', levels.shared ? `Your category: ${CATEGORY_NAMES[levels.my - 1]}. You both agree.` : `Your category: ${CATEGORY_NAMES[levels.my - 1]}.`, { id: 'airlock-mine', class: 'q-note' }));
  }
  if (view.pausedReason) heat.append(el('p', pausedText(view.pausedReason), { id: 'airlock-paused', role: 'status', class: 'q-note' }));
  box.append(heat);
  if (levels?.my) {
    // Each player changes only their own pick. Raising to 4 opens the Spicy step; nothing is sent before it is confirmed.
    const stepOpen = levels.spicy.pending;
    const row = el('div', undefined, { class: 'q-actions' });
    row.append(
      button('Lower the category', 'airlock-lower', () => actions.changeLevel(-1), { disabled: !levels.canLower || Boolean(view.busy) || stepOpen, cls: 'q-button-quiet' }),
      button('Raise the category', 'airlock-raise', () => actions.changeLevel(1), { disabled: !levels.canRaise || Boolean(view.busy) || stepOpen, cls: 'q-button-quiet' }),
    );
    box.append(row);
    if (stepOpen) {
      box.append(spicyStep(view, actions));
    } else if (levels.my === 4 && !levels.spicy.confirmed) {
      // Only for a session that reached level 4 before the Spicy confirmation existed.
      box.append(
        el('p', levels.spicy.partnerConfirmed
          ? 'Your partner has confirmed Spicy 18+. Confirm yours to continue.'
          : 'Spicy 18+ needs both of you to confirm it. Confirm yours to continue.',
        { id: 'airlock-spicy-reconfirm-note', class: 'q-note' }),
        button('Confirm Spicy 18+ again', 'airlock-spicy-reconfirm', () => actions.requestSpicy(), { disabled: Boolean(view.busy), cls: 'q-button-quiet' }),
      );
    }
  }
  box.append(checkbox('airlock-followups', 'Allow conversation starters after a round', view.followUps, (value) => actions.setFollowUps(value)));
  return box;
}

function endBlock(view, actions) {
  const box = el('section', undefined, { id: 'airlock-end', class: 'airlock-end q-end', 'aria-label': 'End the session' });
  if (view.confirmEnd) {
    const row = el('div', undefined, { class: 'q-actions' });
    row.append(
      button(view.busy === 'end' ? 'Ending…' : 'Yes, end it', 'airlock-end-yes', () => actions.confirmEnd(), { disabled: Boolean(view.busy), cls: 'q-button-danger' }),
      button('Keep playing', 'airlock-end-no', () => actions.cancelEnd(), { cls: 'q-button-quiet' }),
    );
    box.append(el('p', 'End the session? Every answer is deleted from the ship for both of you.', { id: 'airlock-end-ask', role: 'alert', class: 'q-note' }), row);
  } else {
    box.append(button('End the session', 'airlock-end-start', () => actions.askEnd(), { cls: 'q-button-quiet' }));
  }
  return box;
}

function stageBody(view, actions) {
  const phase = view.phase;
  const out = [];
  if (phase === 'loading') {
    out.push(el('p', 'Contacting the Quarters…', { id: 'airlock-status', class: 'q-lede' }));
    if (view.error) out.push(button('Retry', 'airlock-retry', () => actions.refresh(), { cls: 'q-button-primary' }));
  } else if (phase === 'denied') {
    out.push(el('p', 'This room is not available to you.', { id: 'airlock-status', class: 'q-lede' }));
  } else if (phase === 'locked') {
    out.push(el('p', 'The Quarters unlock once the voyage is finished. Complete all five missions first.', { id: 'airlock-status', class: 'q-lede' }));
  } else if (phase === 'start') {
    out.push(
      el('p', 'Two adults, one airlock, and a ship that promises not to listen. Both of you have to opt in.', { id: 'airlock-intro', class: 'q-lede' }),
      button(view.busy === 'start' ? 'Opening…' : 'Open the airlock', 'airlock-open', () => actions.openAirlock(), { disabled: Boolean(view.busy), cls: 'q-button-primary' }),
    );
  } else if (phase === 'consent') {
    out.push(
      el('p', 'Both of you must confirm you are 18 or older and want to play. Either of you can lower the category or end it at any time.', { id: 'airlock-consent-text', class: 'q-lede' }),
      checkbox('airlock-adult', 'I am 18 or older and I want to play', view.consent.adult, (value) => actions.setAdult(value)),
      el('h3', 'Which category?', { class: 'q-panel-title' }),
      categoryPicker(view, actions),
      checkbox('airlock-followups', 'Allow conversation starters after a round', view.followUps, (value) => actions.setFollowUps(value)),
      button(view.busy === 'consent' ? 'Confirming…' : 'Confirm and wait', 'airlock-consent', () => actions.submitConsent(), { disabled: !view.consent.canSubmit || Boolean(view.busy), cls: 'q-button-primary' }),
    );
  } else if (phase === 'consent_waiting') {
    const text = view.consent?.partnerConfirmed
      ? 'You are both in. Choose the same category to start.'
      : `You are in. Waiting for your ${view.partnerName} to opt in.`;
    out.push(el('p', text, { id: 'airlock-status', class: 'q-lede' }), levelsBlock(view, actions));
  } else if (phase === 'transmission') {
    out.push(el('p', 'The airlock is ready. Open a transmission, or write a question of your own.', { id: 'airlock-status', class: 'q-lede' }), nextControls(view, actions, 'Open the first transmission'));
  } else if (phase === 'sealing') {
    out.push(...sealingBlock(view, actions));
  } else if (phase === 'waiting') {
    const row = el('div', undefined, { class: 'q-actions' });
    row.append(button('Seal the hatch (skip, no penalty)', 'airlock-skip', () => actions.skip(), { disabled: Boolean(view.busy), cls: 'q-button-quiet' }));
    out.push(
      ...promptBlock(view, { actions }),
      el('p', `Your answer is sealed. Waiting for your ${view.waitingFor}.`, { id: 'airlock-status', class: 'q-lede' }),
      row,
    );
  } else if (phase === 'depressurise') {
    const beat = el('div', undefined, { class: 'q-beat' });
    beat.append(pressureRing(), el('p', 'Depressurising…', { id: 'airlock-status', class: 'airlock-beat q-lede' }), el('p', 'The ship goes quiet.', { class: 'q-hush' }));
    out.push(beat);
  } else if (phase === 'reveal') {
    out.push(...revealBlock(view, actions), nextControls(view, actions, 'Next transmission'));
  } else if (phase === 'closing') {
    out.push(el('p', 'The hatch is sealed and every answer is gone. What happened in the Quarters stays in the Quarters.', { id: 'airlock-closing', class: 'q-lede' }));
  }
  return out;
}

/** Builds the whole screen for a view model. `onBack` returns to the room. */
export function buildAirlockScreen(view, actions, { onBack } = {}) {
  const screen = el('section', undefined, {
    class: `quarters airlock-screen ${phaseClass(view.phase)}`, 'aria-labelledby': 'airlock-title', id: 'airlock-screen', 'data-motion': motionState(view),
  });
  const head = el('header', undefined, { class: 'q-head' });
  const titles = el('div', undefined, { class: 'q-head-titles' });
  titles.append(
    el('p', "The Captain's Quarters \u00b7 After Hours 18+", { class: 'q-label' }),
    el('h1', 'AIRLOCK', { id: 'airlock-title', class: 'q-title q-title-small' }),
  );
  head.append(hatchSigil(), titles);
  // One polite live region for the whole screen. Its text depends on the phase only, so it is read once per phase.
  const announcer = el('p', phaseAnnouncement(view), { id: 'airlock-announcer', class: 'q-sr', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' });
  const page = el('div', undefined, { class: 'q-page' });
  page.append(head);
  if (view.error) {
    const row = el('div', undefined, { class: 'q-actions' });
    row.append(button('Dismiss', 'airlock-error-dismiss', () => actions.dismissError(), { cls: 'q-button-quiet' }));
    page.append(el('p', view.error.message, { id: 'airlock-error', role: 'alert', class: 'q-error' }), row);
  }
  const body = el('div', undefined, { id: 'airlock-body', class: 'q-body' });
  const heading = phaseHeading(view);
  // A new stage node per phase and round: CSS fades it in (about 500 ms) and focus has one calm place to land.
  const stage = el('div', undefined, { id: `airlock-stage-${view.phase}-${view.round?.number ?? 0}`, class: 'q-stage' });
  if (heading) stage.append(el('h2', heading, { id: 'airlock-round', class: 'q-phase', tabindex: '-1', 'data-q-focus': 'true' }));
  stage.append(...stageBody(view, actions));
  body.append(stage);
  page.append(body);

  const inSession = ['consent_waiting', 'transmission', 'sealing', 'waiting', 'depressurise', 'reveal'].includes(view.phase);
  if (inSession) {
    if (view.phase !== 'consent_waiting') page.append(levelsBlock(view, actions));
    page.append(endBlock(view, actions));
  }
  const back = button('Back to the ship', 'airlock-back', () => onBack?.(), { cls: 'q-button-quiet' });
  const foot = el('div', undefined, { class: 'q-actions q-foot' });
  foot.append(back);
  page.append(foot);
  screen.append(quartersAmbience(), announcer, page);
  return screen;
}

/** After a phase change the stage heading takes focus, but only when focus was lost (never while the player is on a control). */
export function focusStageHeading(doc = globalThis.document, root = doc?.getElementById?.('app')) {
  const active = doc?.activeElement;
  if (active && active !== doc.body && active !== root && root?.contains?.(active)) return false;
  const target = doc?.querySelector?.('#airlock-screen [data-q-focus]');
  if (!target?.focus) return false;
  target.focus({ preventScroll: false });
  return true;
}
