// SD-14 Phase 2: local-only treasure voucher preview. Mounted by main.js only on a local host with ?preview=treasure and the hash
// #/preview/treasure (see preview_gate.js). No server, no room, no session, no storage: every choice lives in this module's memory.
// Plain text only (textContent), handlers through on(), canvases keep their identity across mount() because they have stable ids.
import { el, mount, on } from '../render.js';
import { safeAssetUrl } from '../cinematic/manifest.js';
import { GOLDEN_TICKET_ART, REWARDS } from '../content/rewards.js';
import { FORMATS, STATUSES, STATUS_TEXT, sanitizeText } from './voucher_layout.js';
import { NINE_IDS, PREVIEW_ARTIFACTS, REWARD_OPTIONS, artifactById, buildVoucherData, displayNamesFor } from './preview_data.js';
import { renderVoucher } from './voucher_render.js';

const DAY = 86400000;
const state = {
  artifactId: 'whispering_seed', rewardId: '31', status: 'available', format: 'original', discoveredAt: '2026-03-01', fixture: 'actual',
  names: false, ownerRole: 'captain', captain: 'Alex', copilot: 'Sam', stress: 'off', message: '',
};
/** Simulated discovery times, always labelled as test fixtures in the UI. */
export const FIXTURES = Object.freeze({
  actual: { label: 'Actual date (date picker below)', days: null },
  ago29: { label: 'Test fixture: discovered 29 days ago', days: 29 },
  ago31: { label: 'Test fixture: discovered 31 days ago (expired if timed)', days: 31 },
});
const STRESS_NAME = 'Extraordinarily Long Winded Artefact Of Questionable Taste';
// 58 characters: wraps to two lines at the default 26 px headline in the original format.
export const HEADLINE_TEST = 'Pebble That Will Not Be Taking Autographs Anywhere Near Me';
const longest = REWARDS.reduce((a, b) => (b.description.length > a.description.length ? b : a));
let token = 0;
let lastResult = null;

/** Voucher data for the current preview choices. Exposed for tests. */
export function currentData(s = state, nowMs = Date.now()) {
  const fx = FIXTURES[s.fixture] ?? FIXTURES.actual;
  const discoveredAt = fx.days === null ? (s.discoveredAt || null) : new Date(nowMs - fx.days * DAY).toISOString();
  const full = s.stress === 'full';
  const rewardId = full ? longest.id : s.rewardId; // the stress case swaps the whole reward, so validity follows it
  const data = buildVoucherData({
    artifactId: s.artifactId, rewardId, status: s.status, discoveredAt, now: new Date(nowMs).toISOString(),
    displayNames: s.names || full ? displayNamesFor({
      ownerRole: s.ownerRole, captainName: full ? 'A'.repeat(24) : s.captain, copilotName: full ? 'B'.repeat(24) : s.copilot,
    }) : null,
  });
  if (full || s.stress === 'headline') {
    data.artifactName = full ? STRESS_NAME : HEADLINE_TEST;
    if (full) data.note = 'A deliberately long note, to confirm that wrapping never clips or truncates anything at all.';
    if (data.rewardArt) { data.description = REWARDS.find((r) => r.id === data.rewardId).description; }
    data.rewardArt = null;
    data.artwork = artifactById(s.artifactId).art;
    delete data.originArtwork;
  }
  return data;
}
const option = (value, text, selected) => el('option', text, { value, ...(selected ? { selected: 'selected' } : {}) });
function field(labelText, control) {
  const wrap = el('label', undefined, { class: 'vp-field' });
  wrap.append(el('span', labelText, { class: 'vp-label' }), control);
  return wrap;
}
function select(id, items, current) {
  const node = el('select', undefined, { id, class: 'vp-input' });
  for (const [value, text] of items) node.append(option(value, text, value === current));
  return node;
}
function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function mountVoucherPreview(root) {
  if (!document.getElementById('vp-style')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet'; link.href = 'css/voucher_preview.css'; link.id = 'vp-style';
    document.head.append(link);
  }
  const refUrl = safeAssetUrl(GOLDEN_TICKET_ART);

  async function paintMain() {
    const mine = ++token;
    const canvas = document.getElementById('vp-main');
    if (!canvas) return;
    canvas.setAttribute('data-state', 'rendering');
    let result;
    try {
      result = await renderVoucher(canvas, currentData(), { format: state.format, scale: 2 });
    } catch (error) {
      result = { ok: false, errors: [String(error.message ?? error)] };
    }
    if (mine !== token) return;
    lastResult = result;
    canvas.setAttribute('data-state', result.ok ? 'ready' : 'error');
    canvas.setAttribute('data-size', result.width ? `${result.width}x${result.height}` : '');
    const fx = FIXTURES[state.fixture];
    const note = result.plan ? ` · Validity: ${result.plan.d.validity} · Shown status: ${STATUS_TEXT[result.plan.d.status]}${fx.days === null ? '' : ` · ${fx.label}`}` : '';
    state.message = result.ok ? `${result.width} x ${result.height} px${note}` : `Render problem: ${result.errors.join('; ')}. Save is disabled.`;
    const msg = document.getElementById('vp-message');
    if (msg) msg.textContent = state.message;
    const save = document.getElementById('vp-save');
    if (save) save.disabled = !result.ok;
  }
  async function paintThumbs() {
    for (const id of NINE_IDS) {
      const canvas = document.getElementById(`vp-thumb-${id}`);
      if (!canvas) continue;
      const a = artifactById(id);
      try {
        await renderVoucher(canvas, buildVoucherData({ artifactId: id, rewardId: a.rewardId }), { format: 'original', scale: 0.5 });
        canvas.setAttribute('data-state', 'ready');
      } catch (error) { canvas.setAttribute('data-state', 'error'); }
    }
  }
  function save() {
    const canvas = document.getElementById('vp-main');
    if (!canvas || !lastResult?.ok) return;
    canvas.toBlob((blob) => {
      if (!blob) { document.getElementById('vp-message').textContent = 'Could not create the PNG.'; return; }
      download(blob, `voucher-${state.artifactId}-${state.rewardId}-${state.format}.png`);
    }, 'image/png');
  }
  const change = (patch) => { Object.assign(state, patch); render(); };

  function build() {
    const panel = el('main', undefined, { id: 'vp-root', class: 'vp', 'aria-labelledby': 'vp-title' });
    panel.append(
      el('h1', 'Treasure voucher preview', { id: 'vp-title' }),
      el('p', 'Local development preview only. Nothing here is saved, sent or wired to the game. Nine physical treasures: five catalogue treasures and four promoted Mission 1 herrings (the rock and the pebble share one existing sprite). Dates labelled test fixture are simulated.', { class: 'vp-note' }),
    );
    const ref = el('section', undefined, { id: 'vp-ref', class: 'vp-section', 'aria-labelledby': 'vp-ref-h' });
    ref.append(el('h2', 'Reference (ElysiumTicket.png)', { id: 'vp-ref-h' }));
    if (refUrl) ref.append(el('img', undefined, { id: 'vp-ref-img', class: 'vp-ref-img', src: refUrl, alt: 'The original Golden Ticket certificate, for comparison', width: 846, height: 900 }));
    const coll = el('section', undefined, { id: 'vp-collection', class: 'vp-section', 'aria-labelledby': 'vp-coll-h' });
    coll.append(el('h2', 'The nine vouchers', { id: 'vp-coll-h' }));
    const grid = el('div', undefined, { id: 'vp-grid', class: 'vp-grid' });
    for (const id of NINE_IDS) {
      const a = artifactById(id);
      const btn = el('button', undefined, { id: `vp-open-${id}`, type: 'button', class: 'vp-thumb', 'aria-label': `Open the ${a.name} voucher full size` });
      btn.append(el('canvas', undefined, { id: `vp-thumb-${id}`, class: 'vp-canvas', role: 'img', 'aria-label': `${a.name} voucher thumbnail` }));
      btn.append(el('span', a.name, { class: 'vp-thumb-name' }));
      on(btn, 'click', () => {
        change({ artifactId: id, rewardId: a.rewardId, stress: 'off' });
        document.getElementById('vp-detail')?.scrollIntoView?.({ block: 'start' });
      });
      grid.append(btn);
    }
    coll.append(grid);
    const detail = el('section', undefined, { id: 'vp-detail', class: 'vp-section', 'aria-labelledby': 'vp-detail-h' });
    detail.append(el('h2', 'Full-size voucher and controls', { id: 'vp-detail-h' }));
    const controls = el('div', undefined, { id: 'vp-controls', class: 'vp-controls' });
    const artifactSel = select('vp-artifact', PREVIEW_ARTIFACTS.map((a) => [a.id, `${a.name}${a.catalogue ? '' : ' (promoted herring)'}`]), state.artifactId);
    on(artifactSel, 'change', (e) => change({ artifactId: e.currentTarget.value, stress: 'off' }));
    const rewardSel = select('vp-reward', REWARD_OPTIONS.map((r) => [r.id, `${r.id} ${r.title}`]), state.rewardId);
    on(rewardSel, 'change', (e) => change({ rewardId: e.currentTarget.value }));
    const statusSel = select('vp-status', STATUSES.map((s) => [s, `${s} (${STATUS_TEXT[s]})`]), state.status);
    on(statusSel, 'change', (e) => change({ status: e.currentTarget.value }));
    const formatSel = select('vp-format', Object.values(FORMATS).map((f) => [f.id, f.label]), state.format);
    on(formatSel, 'change', (e) => change({ format: e.currentTarget.value }));
    const date = el('input', undefined, { id: 'vp-date', type: 'date', class: 'vp-input', value: state.discoveredAt });
    on(date, 'change', (e) => change({ discoveredAt: e.currentTarget.value }));
    const names = el('input', undefined, { id: 'vp-names', type: 'checkbox', ...(state.names ? { checked: 'checked' } : {}) });
    on(names, 'change', (e) => change({ names: e.currentTarget.checked }));
    const stressFull = el('button', 'Stress: longest name, reward, note, names', { id: 'vp-stress', type: 'button', class: 'vp-button', 'aria-pressed': state.stress === 'full' ? 'true' : 'false' });
    on(stressFull, 'click', () => change({ stress: state.stress === 'full' ? 'off' : 'full' }));
    const stressHead = el('button', 'Stress: two-line headline', { id: 'vp-stress-head', type: 'button', class: 'vp-button', 'aria-pressed': state.stress === 'headline' ? 'true' : 'false' });
    on(stressHead, 'click', () => change({ stress: state.stress === 'headline' ? 'off' : 'headline' }));
    const fixtureSel = select('vp-fixture', Object.entries(FIXTURES).map(([k, v]) => [k, v.label]), state.fixture);
    on(fixtureSel, 'change', (e) => change({ fixture: e.currentTarget.value }));
    const ownerSel = select('vp-owner', [['captain', 'Captain owns the favour (from Co-Pilot)'], ['copilot', 'Co-Pilot owns the favour (from Captain)']], state.ownerRole);
    on(ownerSel, 'change', (e) => change({ ownerRole: e.currentTarget.value }));
    const cap = el('input', undefined, { id: 'vp-captain', type: 'text', maxlength: 24, class: 'vp-input', value: state.captain });
    on(cap, 'change', (e) => change({ captain: sanitizeText(e.currentTarget.value, 24) }));
    const cop = el('input', undefined, { id: 'vp-copilot', type: 'text', maxlength: 24, class: 'vp-input', value: state.copilot });
    on(cop, 'change', (e) => change({ copilot: sanitizeText(e.currentTarget.value, 24) }));
    const saveBtn = el('button', 'Save PNG', { id: 'vp-save', type: 'button', class: 'vp-button vp-primary' });
    on(saveBtn, 'click', save);
    controls.append(
      field('Treasure', artifactSel), field('Reward', rewardSel), field('Status', statusSel), field('Format', formatSel),
      field('Discovery time (timed rewards)', fixtureSel), field('Discovery date (when actual)', date),
      field('Show display names (off by default)', names), field('Owner role', ownerSel), field('Captain name', cap), field('Co-Pilot name', cop), stressFull, stressHead, saveBtn,
    );
    const stage = el('div', undefined, { class: 'vp-stage' });
    stage.append(el('canvas', undefined, { id: 'vp-main', class: 'vp-canvas vp-main', role: 'img', 'aria-label': 'Full-size voucher preview' }));
    detail.append(controls, el('p', state.message, { id: 'vp-message', class: 'vp-note', role: 'status' }), stage);
    panel.append(ref, coll, detail);
    return panel;
  }
  function render() {
    mount(root, build());
    for (const [id, value] of [['vp-artifact', state.artifactId], ['vp-reward', state.rewardId], ['vp-status', state.status], ['vp-format', state.format], ['vp-fixture', state.fixture], ['vp-owner', state.ownerRole]]) {
      const node = document.getElementById(id);
      if (node && node.value !== value) node.value = value;
    }
    const names = document.getElementById('vp-names');
    if (names) names.checked = state.names;
    paintMain();
  }
  render();
  paintThumbs();
}
