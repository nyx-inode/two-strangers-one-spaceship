// Boot, hash router and remote room lobby. Scene rendering stays independent of input handlers.
import { el, mount, on } from './render.js';
import { buildBanner, buildCaption, buildStage } from './stage_ui.js';
import {
  ERROR_MESSAGES,
  addInsideJoke,
  advanceMission,
  submitDecision,
  createRoom,
  joinRoom,
  regenerateInvite,
  startSession,
  readAfterHours,
  startAfterHours,
  setConsent,
  setLevel,
  openRound,
  sealAnswer,
  skipRound,
  endAfterHours,
  revealBlackBox,
  discoverTreasure,
  readElysium,
  requestRedemption,
  respondToRedemption,
  cancelRedemption,
  fulfilRedemption,
  readPublicSnapshot,
} from './api.js';
import { createAirlockController } from './after_hours/airlock_controller.js';
import { openCurrentAirlock } from './after_hours/airlock_launch.js';
import { buildAirlockScreen, focusStageHeading } from './after_hours/airlock_ui.js';
import {
  bindQuartersPause, buildQuartersEntry, buildQuartersGate, buildQuartersHub,
} from './after_hours/quarters_ui.js';
import { createSceneEnvironment } from './scene/scene.js';
import { createJourney } from './journey.js';
import { isArtEnabled } from './elysium_assets.js';
import { artHasFailed, buildElysiumWorld } from './art/elysium_art.js';
import { requestElysiumPaint } from './elysium_ui.js';
import { deviceTier } from './scene/capability.js';
import { createSceneShell, showMissionEnvironment } from './cinematic/scene_shell.js';
import { createTravelUi } from './cinematic/travel_ui.js';
import { createEndingUi } from './cinematic/ending_ui.js';
import { createAmbientMusic } from './ambient_music.js';
import { ambientToggle, refreshAmbientToggle } from './ambient_toggle.js';
import { endingCinematic } from './cinematic/manifest.js';
import { createAmbient } from './cinematic/ambient.js';
import { createRoomSync } from './sync.js';
import { partnerStatus, playerRole } from './state.js';
import {
  advanceDone,
  advanceFailed,
  beginAdvance,
  beginSubmit,
  buildMissionView,
  initialLocal,
  reconcileLocal,
  revealedHistory,
  selectOption,
  submitFailed,
  submitSucceeded,
  waitingStatusLines,
} from './mission_view.js';
import { getMission } from './content/missions.js';
import { choiceCards, nextCardIndex, revealCards, waitingCards } from './card_view.js';
import { choiceCardButton, faceUpCard, thinkingCard } from './card_ui.js';
import { getCollectible } from './content/collectibles.js';
import { getEnding } from './content/endings.js';
import { generateShipsAI } from './ai/ships_ai.js';
import { buildShipsAiTerminal, installTerminalGlobals, setTerminalNotifier, terminalAudio, terminalIsDone } from './terminal_ui.js';
import { JOKE_MAX, validateJoke } from './validate.js';
import { buildExplore, createExplore } from './explore_ui.js';
import { exploreAvailable, setExploreProto, isExploreProto, missionReached } from './explore.js';
import { createDiscovery } from './elysium/discovery.js';
import { buildPartnerNotice, partnerNoticeText } from './elysium/discovery_ui.js';
import { revisitAvailable, revisitRows, countLabel, TOTAL_TREASURES } from './elysium/revisit_view.js';
import { buildRevisitEntry, buildRevisitScreen } from './elysium/revisit_ui.js';
import { createCollection } from './elysium/collection.js';
import { buildCollection, buildChestEntry, buildIncomingBanner, paintCardArt, paintVouchers } from './elysium/chest_ui.js';
import { buildPublicGallery, paintPublicGallery, SNAPSHOT_TOKEN } from './elysium/public_gallery.js';
import { buildSceneBackdrop } from './art/scene_backdrop.js';
import { fillDemo, markFound, demoFound, enterDemoRoom } from './treasure_demo.js';
import { buildJournal, journalAvailable } from './journal.js';
import { canAddJoke, jokeEntries, logAvailable, missionEntries } from './log_view.js';
import {
  isExploreRoute, isRevisitRoute, isRoomScopedRoute, isTreasureRoute, isChestRoute, parseRoute,
} from './route.js';
import { isPreviewAllowed } from './after_hours/preview_gate.js';
import { isTreasurePreviewAllowed, TREASURE_HASH } from './vouchers/preview_gate.js';
import { ENDING_PREVIEW_HASH, isEndingPreviewAllowed } from './ending_preview_gate.js';

const app = document.getElementById('app');
// Checked once at startup: local development host AND ?preview=airlock. When false the AIRLOCK preview route does not exist and its module is never fetched.
const AIRLOCK_PREVIEW = isPreviewAllowed({ hostname: window.location.hostname, search: window.location.search });
// SD-14 Phase 2: same rule for the treasure voucher preview (local host AND ?preview=treasure).
const TREASURE_PREVIEW = isTreasurePreviewAllowed({ hostname: window.location.hostname, search: window.location.search });
// Ending balance preview: local host AND ?preview=endings. It never creates a session or reads a room.
const ENDING_PREVIEW = isEndingPreviewAllowed({ hostname: window.location.hostname, search: window.location.search });
const sceneRoot = document.getElementById('scene-root');
let sceneEnvironment;
let paletteMission = null;
let activeSync;
let activeAirlock = null; // SD-12 After Hours controller; alive only while its screen is open
let currentSession;
let invite = null;
let routeGeneration = 0;
// Unsent selection and request status. Never treated as proof of submission.
let missionLocal = initialLocal();
let lastState = null;
let lastSync = null;
// Ships_Log view state. The draft survives re-renders and network failures.
let logOpen = false;
let jokeDraft = '';
let jokeStatus = { busy: false, error: null, sent: false };
// Adventure_Journal view state. journalCheckedRoom limits the reopen auto-show to the first load of a room.
let journalOpen = false;
let journalCheckedRoom = null;

function setLocal(next) {
  missionLocal = next;
  if (lastState && lastSync) mountRoom(lastState, lastSync);
}

// PROP-02 journey: purely presentational. observe() is fed the committed mission number on each room render; nothing here
// calls the API or changes state, and a failed or skipped journey never blocks the next question.
const journey = createJourney({
  reducedMotion: () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches),
  hidden: () => document.hidden,
  onChange: () => rerenderRoom(),
});
// PROP-03 Mission 1 Explore Mode prototype: local to this browser, default off, enabled for review with ?explore=1. No API calls.
if (new URLSearchParams(window.location.search).get('explore') === '0') setExploreProto(false);
// 13.3 step 2: Explore Mode covers all five missions. A genuine hotspot asks the discovery session (one elysium_discover request per
// treasure); the server decides rewards, ownership and timestamps. The in-page demo store only feeds the not-yet-redesigned chest.
let discovery = null;
let discoveryRoomId = null;
let latestRoom = null; // newest room row seen by the room or revisit route (mission gate for the client)
// 13.3 step 3: the collection controller (filters, detail, redemption, sharing) for the current room; its role is set on every render.
let collection = null;
let collectionRole = null;
const activeRoomHash = (roomId, screen = 'cockpit', value = null) => {
  const id = encodeURIComponent(roomId);
  if (screen === 'elysium') return `#/room/${id}/elysium`;
  if (screen === 'explore') return `#/room/${id}/explore/${encodeURIComponent(value)}`;
  if (screen === 'treasure') return `#/room/${id}/treasure/${encodeURIComponent(value)}`;
  if (screen === 'treasure-list') return `#/room/${id}/treasure`;
  if (screen === 'journal') return `#/room/${id}/journal`;
  if (screen === 'after-hours') return `#/room/${id}/after-hours`;
  return `#/room/${id}`;
};
const rerenderActive = () => {
  if (isRevisitRoute(window.location.hash) || isExploreRoute(window.location.hash)) rerenderRevisit();
  else if (isTreasureRoute(window.location.hash)) rerenderTreasure();
  else if (isRoomScopedRoute(window.location.hash)) rerenderRoom();
};
async function discoverGenuine(treasureId) {
  if (!discovery) return { status: 'error', error: { message: 'The ship is not ready for that yet. Try again in a moment.' } };
  const result = await discovery.discover(treasureId);
  if (result.status === 'new' || result.status === 'local') markFound(treasureId);
  return result;
}
const exploreHooks = { onDiscover: discoverGenuine, knownTreasures: () => discovery?.foundIds() ?? [] };
const explore = createExplore({ onChange: () => rerenderRoom(), ...exploreHooks });
// Revisit Explored Worlds has its own controller so its view state never touches the cockpit's Explore pane.
const revisitExplore = createExplore({ onChange: () => rerenderRevisit(), closeFocusId: (mission) => `revisit-open-${mission}`, ...exploreHooks });
function ensureDiscovery(roomId, userId) {
  if (discovery && discoveryRoomId === roomId) return discovery;
  if (enterDemoRoom(roomId)) { explore.resetSession(); revisitExplore.resetSession(); } // local finds never follow a player into a different room
  discovery?.dispose();
  discoveryRoomId = roomId;
  discovery = createDiscovery({
    api: { read: readElysium, discover: discoverTreasure }, roomId, userId, getRoom: () => latestRoom,
    onChange: () => rerenderActive(), legacyIds: () => demoFound(),
  });
  collection = createCollection({
    source: discovery, roomId, getRole: () => collectionRole,
    api: { request: requestRedemption, respond: respondToRedemption, cancel: cancelRedemption, fulfil: fulfilRedemption },
    onChange: () => rerenderActive(),
  });
  return discovery;
}
// Context handed to the Explore pane: found treasures, the notification, the partner's find, handlers.
function discoveryContext(partnerRole) {
  const d = discovery;
  const partnerId = d?.partnerNoticeId() ?? null;
  return {
    foundTreasures: d?.foundIds() ?? [], notice: d?.noticeView() ?? null,
    partnerNoticeText: partnerId ? partnerNoticeText(partnerId, partnerRole) : null,
    onNoticeContinue: () => d?.dismissNotice(), onNoticeReveal: () => d?.revealTicket(), onNoticeView: (id) => openTreasureChest(id),
    favorNotice: incomingBanner(),
  };
}
const partnerRoleOf = (state) => (playerRole(state) === 'captain' ? 'copilot' : 'captain');
// Discovery and favour links use explicit room-scoped routes. The route, not a detached
// callback or an in-memory selection, owns the screen after refresh and Back/Forward.
function openTreasureChest(treasureId) {
  discovery?.dismissNotice();
  explore.closeQuiet();
  revisitExplore.closeQuiet();
  const roomId = discoveryRoomId || latestRoom?.id;
  if (!roomId) return;
  window.location.hash = treasureId
    ? activeRoomHash(roomId, 'treasure', treasureId)
    : activeRoomHash(roomId, 'treasure-list');
}
function moveFocusToNotice() {
  if (!discovery?.consumeFocus()) return;
  const target = document.getElementById('elysium-reveal') || document.getElementById('elysium-continue');
  target?.focus?.();
}
// PROP-03 local treasure chest (Ship's Log). Demonstration data only; ?demo=all fills every compartment for visual review.
if (new URLSearchParams(window.location.search).get('demo') === 'all') fillDemo();
// PROP-02 exterior scenes: each mission looks out on its own ELYSIUM plate (missions 2-5; mission 1 keeps the original panorama).
// On by default; ?scenes=0 returns to the single panorama.
const scenesOn = new URLSearchParams(window.location.search).get('scenes') !== '0';
// SD-11 11.2 persistent scene shell: created once here and inserted between #scene-root and #app, so it is outside every mount()
// tree. Renders only change which mission frame it shows. The season is fixed to ELYSIUM until later seasons exist.
const SEASON = 'elysium';
const sceneShell = createSceneShell({
  fallbacks: {
    elysium: () => {
      const view = el('div', undefined, { class: 'bridge-viewport', 'data-view': 'elysium' });
      view.append(buildElysiumWorld(document, deviceTier(), { art: isArtEnabled() }));
      return view;
    },
  },
  onFallbackShown: () => requestElysiumPaint(),
});
app.parentNode.insertBefore(sceneShell.root, app);
// SD-11 11.4: scene ambient animation and cockpit light pulses (one rAF loop, two small canvases inside the shell).
const sceneAmbient = createAmbient({ canvas: sceneShell.ambientCanvas, fxCanvas: sceneShell.fxCanvas, host: sceneShell.root });
sceneShell.setAmbient(sceneAmbient);
// SD-11 11.3: mission transition videos play in the shell's video slot. The controller starts one only when this page OBSERVES the
// committed mission number rise (never on load, refresh, reconnect or repeated renders) and never blocks the next question.
// This replaces the zoom-and-dissolve journey for the mission flow; ?scenes=0 (legacy single panorama) keeps the old journey.
// One background-music controller per browser session. It is separate from the cinematic audio (terminalAudio) and is
// never synchronised through Supabase. Captain and Copilot each have their own, in their own browser.
const ambientMusic = createAmbientMusic({
  createAudio: (src) => new Audio(src),
  storage: (() => { try { return globalThis.localStorage ?? null; } catch { return null; } })(),
  setTimer: (fn, ms) => setTimeout(fn, ms),
  clearTimer: (id) => clearTimeout(id),
  onChange: refreshAmbientToggle,
});
const travelUi = scenesOn ? createTravelUi({ shell: sceneShell, audio: terminalAudio(), season: SEASON, ambient: sceneAmbient }) : null;
const travel = travelUi?.controller ?? null;
// SD-11 11.5: ending cinematic. The ending comes ONLY from the server's rooms.ending_code (via the manifest); it starts after the
// Mission 5 reveal and the Ships AI transmission are done, plays once per room per client (localStorage) and never changes room state.
const endingUi = scenesOn ? createEndingUi({
  beforeSound: () => ambientMusic.silenced(), // ending footage sound waits until the ambient track is silent
  shell: sceneShell, audio: terminalAudio(), ambient: sceneAmbient, anchor: app,
  onJournal: () => { journalOpen = true; rerenderRoom(); },
  onRevisit: () => { if (lastState?.room) goRevisit(lastState.room.id); },
  onChange: () => { setTimeout(rerenderRoom, 0); }, // never re-mount from inside a mount
}) : null;
const ending = endingUi?.controller ?? null;
// Set by missionPanel/renderReveal during a render and consumed by mountRoom (the controller is fed after the DOM is mounted).
let endingInput = null;
// The shell is shown only while a mission stage is on screen (and ?scenes=0 keeps the old single panorama).
function syncScene(state) {
  const staged = scenesOn && Boolean(app.querySelector('.mission-stage'));
  sceneShell.setActive(staged);
  const current = state?.room?.current_mission;
  // While a transition is running the shell keeps the departure frame under the video; the controller swaps the destination in.
  if (staged && Number.isInteger(current) && !travel?.isBusy() && !ending?.active()) showMissionEnvironment(sceneShell, SEASON, current);
  if (staged && Number.isInteger(current)) {
    const row = (state.missions ?? []).find((m) => m.mission_number === current);
    travel?.prepareNext(state.room.id, current, Boolean(row?.revealed));
  }
  // The shell (or the legacy opaque window) hides the WebGL canvas, so its render loop is paused while a stage is shown.
  coverScene(Boolean(app.querySelector('.mission-stage')) && (staged || (isArtEnabled() && !artHasFailed())));
}
function mountRoom(state, sync) {
  const route = parseRoute(window.location.hash);
  // Room callbacks may finish after a route change. The explicit screen route wins over
  // any stale cockpit, journal or chest render.
  if (!['room', 'journal', 'chest'].includes(route.name) || route.roomId !== state.roomId) return;
  endingInput = null;
  if (route.name === 'room') {
    // Lobby and mission screens play the track. A completed adventure fades it out once (no restart for this room).
    if (state.room?.status === 'completed') ambientMusic.finish();
    else if (state.room?.status === 'waiting' || state.room?.status === 'active') ambientMusic.setEligible(true);
    else ambientMusic.setEligible(false);
  } else {
    ambientMusic.setEligible(false); // Journal and Ship's Log open: stop playback
  }
  mount(app, roomScreen(state, sync));
  syncScene(state);
  paintCollection();
  if (endingUi) {
    const input = endingInput;
    endingInput = null;
    endingUi.setJournalEnabled(journalAvailable(state));
    endingUi.setStaged(Boolean(app.querySelector('.mission-stage')));
    if (input) ending.observe(input);
  }
  explore.afterRender();
  moveFocusToNotice();
}
let sceneCovered = false;
// The opaque panorama hides the WebGL canvas, so its render loop is paused while the mission stage shows the artwork.
function coverScene(covered) {
  if (covered === sceneCovered) return;
  sceneCovered = covered;
  try { sceneEnvironment?.setActive?.(!covered); } catch (error) { /* never affects controls */ }
}
async function confirmChoice(state, sync) {
  const choice = missionLocal.selected;
  const number = state.room.current_mission;
  if (!Number.isInteger(choice)) return;
  setLocal(beginSubmit(missionLocal));
  try {
    const result = await submitDecision(state.room.id, number, choice);
    if (missionLocal.missionNumber === number) setLocal(submitSucceeded(missionLocal, result));
  } catch (error) {
    if (missionLocal.missionNumber === number) setLocal(submitFailed(missionLocal, error));
  }
  sync.refresh();
}

async function continueMission(state, sync) {
  const number = state.room.current_mission;
  setLocal(beginAdvance(missionLocal));
  try {
    // The cinematic gets its departure hint only after the SECURITY DEFINER RPC resolves the new mission number.
    // The actual video still starts only when the next authoritative room snapshot is observed below.
    const resolvedMission = await advanceMission(state.room.id, number);
    if (Number(resolvedMission) === number + 1) {
      if (travel) travel.depart(state.room.id);
      else journey.depart(state.room.id);
    }
    setLocal(advanceDone(missionLocal));
  } catch (error) {
    if (travel) travel.cancelDepart();
    else journey.cancelDepart();
    setLocal(advanceFailed(missionLocal, error));
  }
  sync.refresh();
}

async function sendJoke(state, sync) {
  const checked = validateJoke(jokeDraft);
  if (!checked.ok) {
    jokeStatus = { busy: false, error: { code: 'bad_length', message: `Jokes must be 1 to ${JOKE_MAX} characters.` }, sent: false };
    rerenderRoom();
    return;
  }
  jokeStatus = { busy: true, error: null, sent: false };
  rerenderRoom();
  try {
    // Server is authoritative; this RPC re-validates length, membership and the cap.
    await addInsideJoke(state.room.id, checked.text);
    jokeDraft = '';
    jokeStatus = { busy: false, error: null, sent: true };
  } catch (error) {
    // Keep the typed text so the player can retry.
    jokeStatus = { busy: false, error: error?.code ? error : { code: 'unknown' }, sent: false };
  }
  rerenderRoom();
  sync.refresh();
}

function rerenderRoom() {
  if (lastState && lastSync) mountRoom(lastState, lastSync);
}

setTerminalNotifier(rerenderRoom);
installTerminalGlobals();

// PROP-03: the Ship's Log has two tabs. Mission Log keeps the original entries and inside jokes; Treasure Chest holds the
// graphical treasure hunt. The chest tab is held while the chest is mid-animation so its focus and keyboard handling are not interrupted.
let logTab = 'missions';
function missionLogSection(state, sync) {
  const frag = el('div', undefined, { class: 'log-tabpanel', id: 'log-panel-missions', role: 'tabpanel', 'aria-label': 'Mission Log' });
  const missions = missionEntries(state);
  const missionList = el('ul', undefined, { class: 'log-missions' });
  missions.forEach((entry) => {
    const bits = [`Mission ${entry.missionNumber}`];
    if (entry.outcomeCategory) bits.push(`outcome: ${entry.outcomeCategory}`);
    const collectible = entry.collectibleCode ? getCollectible(entry.collectibleCode) : null;
    if (collectible) bits.push(`found: ${collectible.name}`);
    missionList.append(el('li', bits.join(' | ')));
  });
  frag.append(el('h3', 'Missions'), missions.length ? missionList : el('p', 'No missions logged yet.'));
  const jokes = jokeEntries(state);
  frag.append(el('h3', 'Inside jokes'));
  if (jokes.length === 0) frag.append(el('p', 'No inside jokes yet. Be the first.'));
  const jokeList = el('ul', undefined, { class: 'log-jokes' });
  jokes.forEach((joke) => jokeList.append(el('li', `${joke.mine ? 'You' : 'Your partner'}: ${joke.text}`)));
  frag.append(jokeList);
  if (canAddJoke(state)) {
    const label = el('label', 'Add an inside joke', { for: 'joke-input' });
    const input = el('textarea', undefined, { id: 'joke-input', rows: '2' });
    input.value = jokeDraft;
    input.disabled = jokeStatus.busy;
    on(input, 'input', (event) => { jokeDraft = event.currentTarget.value; });
    const send = el('button', jokeStatus.busy ? 'Adding…' : 'Add joke', { type: 'button', id: 'add-joke' });
    send.disabled = jokeStatus.busy;
    on(send, 'click', () => sendJoke(state, sync));
    frag.append(label, input, send);
    if (jokeStatus.error) {
      const code = jokeStatus.error.code;
      frag.append(el('p', jokeStatus.error.message || ERROR_MESSAGES[code] || ERROR_MESSAGES.unknown, { role: 'alert' }));
    } else if (jokeStatus.sent) {
      frag.append(el('p', 'Joke added to the log.', { role: 'status' }));
    }
  }
  return frag;
}
// 13.3 step 3: the Treasure Chest tab. Server discoveries and entitlements (never the in-page demo store).
function treasureCollectionPanel(state) {
  collectionRole = playerRole(state);
  const holder = el('div', undefined, { class: 'log-tabpanel', id: 'log-panel-chest', role: 'tabpanel', 'aria-label': 'Treasure Chest' });
  if (!collection) { holder.append(el('p', 'The treasure chest is warming up…', { role: 'status' })); return holder; }
  holder.append(buildCollection(document, collection.view(), collectionHandlers(), { unavailable: discovery?.available() === false }));
  return holder;
}
function collectionHandlers() {
  const c = collection;
  return {
    onFilter: (id) => c.setFilter(id),
    onSelect: (id) => {
      if (isChestRoute(window.location.hash)) window.location.hash = activeRoomHash(discoveryRoomId, 'treasure', id);
      else { c.select(id); focusSoon('treasure-detail-name'); }
    },
    onBack: () => {
      const was = c.snapshot().selectedId;
      if (isTreasureRoute(window.location.hash)) window.location.hash = activeRoomHash(discoveryRoomId, 'treasure-list');
      else { c.back(); if (was) focusSoon(`treasure-card-${was}`); }
    },
    onAskRedeem: () => { c.askRedeem(); focusSoon('redeem-confirm-title'); },
    onCancelConfirm: () => { c.cancelConfirm(); focusSoon('redeem-favour'); },
    onConfirmRedeem: () => c.confirmRedeem(),
    onCancelRequest: () => c.cancelRequest(),
    onFulfil: () => c.fulfil(),
    onRespond: (treasureId, action) => c.respond(action, treasureId),
    onOpenShare: () => { c.openShare(); focusSoon('share-title'); },
    onCloseShare: () => { c.closeShare(); focusSoon('share-open'); },
    onFormat: (f) => c.setShareFormat(f),
    onShare: () => c.shareCard(),
    onSave: (fromShare) => c.savePng(fromShare ? { format: c.snapshot().sharing.format } : {}),
    onCopy: () => c.copyMessage(),
    onOpenBulk: (mode) => { c.openBulk(mode); focusSoon('bulk-export-title'); },
    onCloseBulk: () => { c.closeBulk(); focusSoon('download-all-treasures'); },
    onBulkFormat: (format) => c.setBulkFormat(format),
    onBulkExport: () => c.exportBulk(),
  };
}
const focusSoon = (id) => window.requestAnimationFrame?.(() => document.getElementById(id)?.focus?.());
// After a mount: thumbnails and the voucher canvases. Skipped unless the collection is on screen.
function paintCollection() {
  if (!collection || !document.getElementById('elysium-treasures')) return;
  paintCardArt(document, collection.view());
  paintVouchers(document, collection);
}
// Gentle notice on the cockpit and revisit screens when the partner has summoned a favour (appears on the next poll).
function incomingBanner() {
  const items = collection?.view().incoming ?? [];
  return items.length ? buildIncomingBanner(items, (id) => openTreasureChest(id)) : null;
}
function shipsLogPanel(state, sync) {
  const tab = logTab;
  const box = el('section', undefined, { class: 'ships-log', 'aria-label': 'Ships Log' });
  box.append(el('h2', 'Ships Log'));
  const tabs = el('div', undefined, { class: 'log-tabs', role: 'tablist', 'aria-label': 'Ships Log sections' });
  const tabDefs = [['missions', 'Mission Log'], ['chest', 'Treasure Chest']];
  for (const [id, label] of tabDefs) {
    const button = el('button', label, { type: 'button', id: `log-tab-${id}`, class: `log-tab${tab === id ? ' is-active' : ''}`, role: 'tab', 'aria-selected': tab === id ? 'true' : 'false', 'aria-controls': `log-panel-${id}` });
    on(button, 'click', () => { logTab = id; rerenderRoom(); });
    tabs.append(button);
  }
  box.append(tabs);
  if (tab === 'missions') box.append(missionLogSection(state, sync));
  else box.append(treasureCollectionPanel(state));
  const back = el('button', 'Back to the mission', { type: 'button', id: 'close-log' });
  on(back, 'click', () => { logOpen = false; logTab = 'missions'; collection?.reset(); window.location.hash = activeRoomHash(state.room.id); });
  box.append(back);
  return box;
}

function goRevisit(roomId) { window.location.hash = activeRoomHash(roomId, 'elysium'); }
function revisitEntry(state) {
  if (!revisitAvailable(state)) return null;
  return buildRevisitEntry(() => goRevisit(state.room.id));
}
function quartersEntry(state) {
  return buildQuartersEntry(state, { onEnter: () => { window.location.hash = activeRoomHash(state.room.id, 'after-hours'); } });
}

function journalPanel(state) {
  const journal = buildJournal(state);
  const box = el('section', undefined, { class: 'adventure-journal', 'aria-label': 'Adventure Journal' });
  box.append(el('h2', journal.title));

  box.append(el('h3', 'Mission history'));
  journal.missions.forEach((row) => {
    const item = el('article', undefined, { class: 'journal-mission' });
    item.append(el('h4', `Mission ${row.number}: ${row.title}`));
    if (row.captainText !== null) item.append(el('p', `Captain chose: ${row.captainText}`));
    if (row.copilotText !== null) item.append(el('p', `Co-Pilot chose: ${row.copilotText}`));
    if (row.summary) item.append(el('p', row.summary, { class: 'consequence' }));
    if (row.outcomeCategory) item.append(el('p', `Outcome: ${row.outcomeCategory}`));
    const collectible = row.collectibleCode ? getCollectible(row.collectibleCode) : null;
    if (collectible) item.append(el('p', `Found: ${collectible.name}`));
    box.append(item);
  });

  box.append(el('h3', 'Collectibles'));
  if (journal.collectibles.length === 0) box.append(el('p', 'No collectibles were found.'));
  const items = el('ul', undefined, { class: 'journal-collectibles' });
  journal.collectibles.forEach((item) => items.append(el('li', `${item.name}: ${item.description}`)));
  box.append(items);

  box.append(el('h3', 'Final destination'));
  if (journal.outcome) {
    box.append(
      el('p', journal.destination),
      el('h3', 'Overall outcome'),
      el('p', journal.outcome.title),
      el('p', journal.outcome.text),
    );
  } else {
    box.append(el('p', 'The ship is still working out where you ended up…', { role: 'status' }));
  }

  box.append(el('h3', 'Inside jokes'));
  if (journal.jokes.length === 0) box.append(el('p', 'No inside jokes were recorded.'));
  const jokes = el('ul', undefined, { class: 'journal-jokes' });
  journal.jokes.forEach((joke) => jokes.append(el('li', `${joke.mine ? 'You' : 'Your partner'}: ${joke.text}`)));
  box.append(jokes);

  box.append(buildChestEntry(() => openTreasureChest()));
  const back = el('button', 'Back to the mission', { type: 'button', id: 'close-journal' });
  on(back, 'click', () => { journalOpen = false; window.location.hash = activeRoomHash(state.room.id); });
  box.append(back);
  const quarters = quartersEntry(state);
  if (quarters) box.append(quarters);
  const revisit = revisitEntry(state);
  if (revisit) box.append(revisit);
  return box;
}


// The stage (js/stage_ui.js) has fixed regions: scene, seats, banner, caption, cards, result, action, status. They are
// rebuilt as a plain tree on every render; mount() reconciles it against the live DOM, so the wrapper, scene, seats and
// unchanged controls keep their identity across phases.
function missionPanel(state, sync) {
  const view = buildMissionView(state, missionLocal);
  if (state.room?.id) endingInput = { roomId: state.room.id, final: false, code: null, terminalDone: false };
  const regions = missionRegions(state, sync, view);
  const box = el('section', undefined, { class: 'mission-play', 'aria-label': 'Mission console' });
  const flying = journey.phase();
  const artOk = isArtEnabled() && !artHasFailed();
  // 13.3 step 2: the room must have reached this mission, and no travel or ending cinematic may be settling.
  const settling = Boolean(travel?.isBusy()) || Boolean(ending?.active());
  const canExplore = view.phase !== 'loading' && view.phase !== 'preparing'
    && exploreAvailable({ missionNumber: view.missionNumber, journeyPhase: flying, artOk, reached: missionReached(state.room, view.missionNumber), busy: settling });
  if (explore.isOpen() && (!canExplore || explore.mission() !== view.missionNumber)) explore.closeQuiet(); // a journey or another mission always wins over exploring
  box.append(buildStage(state, view, regions, {
    journey: { phase: flying, from: journey.from(), onSkip: () => journey.skip() },
    explore: canExplore ? explore.context(view.missionNumber, view.phase, discoveryContext(partnerRoleOf(state))) : null,
    sceneBackdrop: scenesOn ? buildSceneBackdrop : null,
    persistentScene: scenesOn,
  }));
  return box;
}

function missionRegions(state, sync, view) {
  const mission = getMission(view.missionNumber);
  const regions = { banner: [], caption: [], cards: [], result: [], action: [], status: [] };
  if (view.phase === 'loading' || view.phase === 'preparing' || !mission) {
    regions.status.push(el('p', 'The next mission is being prepared…', { role: 'status' }));
    return regions;
  }
  regions.banner.push(...buildBanner(mission.title, view.missionNumber, view.missionCount));
  regions.caption.push(...buildCaption(mission.introduction));

  if (view.phase === 'choosing' || view.phase === 'submitting') {
    const group = el('div', undefined, { role: 'radiogroup', 'aria-label': 'Decision options', class: 'mission-options card-grid' });
    choiceCards(mission, view).forEach((card) => {
      group.append(choiceCardButton(card, {
        onSelect: () => setLocal(selectOption(missionLocal, card.index)),
        onKey: (event) => {
          const next = nextCardIndex(card.index, event.key);
          if (next === null) return;
          event.preventDefault();
          const live = event.currentTarget.parentNode?.children?.[next];
          if (live && !live.disabled) live.focus();
          setLocal(selectOption(missionLocal, next));
        },
      }));
    });
    const confirm = el('button', view.phase === 'submitting' ? 'Locking in…' : view.retryable ? 'Retry submit' : 'Confirm decision', { type: 'button', id: 'confirm-decision' });
    confirm.disabled = !view.canConfirm;
    on(confirm, 'click', () => confirmChoice(state, sync));
    regions.cards.push(group);
    regions.action.push(confirm);
    if (view.error) {
      regions.status.push(el('p', view.error.message || ERROR_MESSAGES[view.error.code] || ERROR_MESSAGES.unknown, { role: 'alert' }));
    } else if (view.selected === null) {
      regions.status.push(el('p', 'Pick one, then confirm. Choices stay private until both lock in.', { class: 'stage-hint' }));
    }
  } else if (view.phase === 'waiting') {
    const shown = waitingCards(mission, view);
    const table = el('div', undefined, { class: 'card-table' });
    if (shown.mine) table.append(faceUpCard(shown.mine, { kind: 'locked', caption: 'You', slot: 'mine' }));
    table.append(thinkingCard(shown.partner.roleName));
    regions.cards.push(table);
    const [headline, saved, explain] = waitingStatusLines(view);
    regions.status.push(
      el('p', headline, { role: 'status', class: 'submitted-status' }),
      el('p', saved, { role: 'status' }),
      el('p', explain, { role: 'status' }),
    );
  } else if (view.phase === 'revealed') {
    renderReveal(regions, view, state, sync, mission);
  }
  return regions;
}

function renderReveal(regions, view, state, sync, mission) {
  const { captainChoice, copilotChoice } = view;
  if (captainChoice !== null && copilotChoice !== null) {
    const shown = revealCards(mission, view);
    const table = el('div', undefined, { class: 'card-table' });
    table.append(
      el('h3', 'Reveal', { class: 'card-table-title' }),
      faceUpCard(shown.captain, { kind: 'revealed', caption: 'Captain', slot: 'captain' }),
      faceUpCard(shown.copilot, { kind: 'revealed', caption: 'Co-Pilot', slot: 'copilot' }),
    );
    regions.cards.push(table);
    const consequence = mission.consequences[captainChoice * 4 + copilotChoice];
    if (consequence) regions.result.push(el('p', consequence, { class: 'consequence' }));
  } else {
    regions.result.push(el('h3', 'Reveal'), el('p', 'Loading both decisions…', { role: 'status' }));
  }
  const badges = [];
  if (view.outcomeCategory) badges.push(el('p', `Outcome: ${view.outcomeCategory}`, { class: 'outcome-badge' }));
  if (badges.length) {
    const row = el('div', undefined, { class: 'result-badges' });
    row.append(...badges);
    regions.result.push(row);
  }
  const comments = generateShipsAI(state.room.id, revealedHistory(state, view.missionNumber));
  if (comments.length) {
    regions.result.push(el('h3', 'Ships AI'), buildShipsAiTerminal(state.room.id, view.missionNumber, comments));
  }
  if (view.isFinal) {
    const code = view.endingCode;
    const cinematic = endingUi ? endingCinematic(code) : null;
    // The ending cinematic is fed the server's ending_code only; it takes over once it starts (its overlay has the title, destination,
    // text and #journal-offer). Until then a known code is held back so the reveal is read first.
    endingInput = { roomId: state.room.id, final: true, code, terminalDone: comments.length === 0 || terminalIsDone() };
    const owned = Boolean(endingUi?.controller.active());
    if (!owned) {
      if (!cinematic) {
        const copy = getEnding(code);
        regions.result.push(el('h3', 'Ending'));
        if (copy) {
          regions.result.push(el('p', copy.title), el('p', copy.text), el('p', `Destination: ${copy.destination}`));
        } else {
          regions.result.push(el('p', 'The ship is still working out where you ended up…', { role: 'status' }));
        }
      }
      const journal = el('button', 'Open the Adventure Journal', { type: 'button', id: 'journal-offer' });
      journal.disabled = !journalAvailable(state);
      on(journal, 'click', () => { window.location.hash = activeRoomHash(state.room.id, 'journal'); });
      regions.action.push(journal);
    }
  } else {
    const next = el('button', view.advancing ? 'Plotting course…' : 'Continue Journey', { type: 'button', id: 'advance-mission' });
    next.disabled = !view.canAdvance;
    on(next, 'click', () => continueMission(state, sync));
    regions.action.push(next);
    if (view.advanceError) {
      regions.status.push(el('p', view.advanceError.message || ERROR_MESSAGES.unknown, { role: 'alert' }));
    }
  }
}

function rememberInvite(roomId, token) {
  invite = roomId && token ? { roomId, token } : null;
}

function forgetInvite() {
  invite = null;
}

function inviteUrl(token) {
  return `${window.location.href.split('#')[0]}#/join/${encodeURIComponent(token)}`;
}

function panel(title, titleId, children) {
  const screen = el('section', undefined, { class: 'screen glass-panel opening-screen', 'aria-labelledby': titleId });
  screen.append(el('p', 'DEEP SPACE // QUESTIONABLE DECISIONS', { class: 'eyebrow' }), el('h1', title, { id: titleId }), ...children);
  return screen;
}

function errorScreen(title, message, actionText = 'Create a new room', action = () => { window.location.hash = '#/'; }) {
  const button = el('button', actionText, { type: 'button' });
  on(button, 'click', action);
  return panel(title, 'error-title', [el('p', message), button]);
}

function loadingScreen(message = 'Contacting the ship…') {
  return panel('Stand by', 'loading-title', [el('p', message, { role: 'status' })]);
}

function homeScreen() {
  const screen = el('section', undefined, { class: 'screen glass-panel opening-screen', 'aria-labelledby': 'opening-title' });
  screen.append(
    el('p', 'DEEP SPACE // QUESTIONABLE DECISIONS', { class: 'eyebrow' }),
    el('h1', 'TWO STRANGERS, ONE SPACESHIP', { id: 'opening-title' }),
    el('p', 'Two people. One questionable spaceship. An alarming number of bad decisions.', { class: 'tagline' }),
    el('p', 'Ambient soundtrack: Luminous Grove — Made with ElevenMusic.', { class: 'credit', id: 'ambient-credit' }),
  );
  const start = el('button', 'Create a room', { id: 'start-adventure', type: 'button' });
  const note = el('p', 'No registration. Just a ship, a friend and several avoidable consequences.', { class: 'start-note', id: 'start-note' });
  on(start, 'click', async (event) => {
    // currentTarget is the live node; the closure's start/note may be the discarded twin after a re-render.
    const live = event.currentTarget;
    const liveNote = document.getElementById('start-note') || note;
    live.disabled = true;
    liveNote.textContent = 'Calling the anonymous launch crew…';
    try {
      currentSession = await startSession();
      const result = await createRoom();
      const token = result?.invite_token;
      if (!result?.room_id || !token) throw new Error('The room launch response was incomplete.');
      // The plaintext token stays in this JavaScript object only. Supabase owns
      // the persisted hash; no browser storage is used for the invite.
      rememberInvite(result.room_id, token);
      window.location.hash = `#/room/${encodeURIComponent(result.room_id)}`;
    } catch (error) {
      const mapped = error.code ? error : { code: 'unknown', message: error.message };
      liveNote.textContent = mapped.message || ERROR_MESSAGES.unknown;
      live.disabled = false;
    }
  });
  screen.append(start, note);
  return screen;
}

function connectionLine(state) {
  const partner = partnerStatus(state);
  const text = partner.role === 'partner'
    ? 'Waiting for the other player'
    : `${partner.role === 'copilot' ? 'Co-Pilot' : 'Captain'}: ${partner.status}`;
  return el('p', `Connection: ${state.connection}. ${text}.`, { class: 'connection-status', role: 'status' });
}

function inviteControls(roomId, role) {
  const children = [];
  const token = invite?.roomId === roomId ? invite.token : null;
  if (token && role === 'captain') {
    const url = inviteUrl(token);
    const link = el('a', url, { href: url, class: 'invite-link' });
    const copy = el('button', 'Copy invitation', { type: 'button' });
    on(copy, 'click', async (event) => {
      const live = event.currentTarget;
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(url);
        live.textContent = 'Invitation copied';
      } catch {
        live.textContent = 'Copy unavailable; select the link';
      }
    });
    children.push(
      el('p', 'Send this link to your Co-Pilot. It is shown once and kept only in this page view.'),
      link,
      copy,
    );
  } else if (role === 'captain') {
    const regenerate = el('button', 'Regenerate invitation', { type: 'button' });
    on(regenerate, 'click', async (event) => {
      const live = event.currentTarget;
      live.disabled = true;
      try {
        const nextToken = await regenerateInvite(roomId);
        if (!nextToken) throw new Error(ERROR_MESSAGES.unknown);
        rememberInvite(roomId, nextToken);
        activeSync?.refresh();
      } catch (error) {
        live.textContent = error.message || ERROR_MESSAGES.unknown;
        live.disabled = false;
      }
    });
    children.push(
      el('p', 'The invitation is no longer in this page view. Generate a new one; the previous link will stop working.'),
      regenerate,
    );
  }
  return children;
}

function roomRecoveryAction(roomId) {
  const token = invite?.roomId === roomId ? invite.token : null;
  if (token) {
    return {
      text: 'Rejoin with invitation',
      action: () => { window.location.hash = `#/join/${encodeURIComponent(token)}`; },
    };
  }
  return { text: 'Create a new room', action: () => { window.location.hash = '#/'; } };
}

function roomScreen(state, sync) {
  const route = parseRoute(window.location.hash);
  const role = playerRole(state);
  if (state.room && Number.isInteger(state.room.current_mission)) {
    if (travel) travel.observe(state.room.id, state.room.current_mission);
    else journey.observe(state.room.id, state.room.current_mission);
  }
  if (state.error?.code === 'session_expired') {
    const recovery = roomRecoveryAction(state.roomId);
    return errorScreen('Session expired', state.error.message || ERROR_MESSAGES.session_expired, recovery.text, recovery.action);
  }
  if (!state.room && state.error) {
    const accessError = state.error.code === 'not_member';
    if (accessError) {
      return errorScreen('Access denied', state.error.message || ERROR_MESSAGES.not_member);
    }
    const retry = () => sync.refresh();
    return errorScreen('Connection problem', state.error.message || ERROR_MESSAGES.network, 'Retry connection', retry);
  }
  if (!state.room || !role) {
    return errorScreen('Access denied', 'This room is unavailable to the current anonymous session. No room data was loaded.');
  }
  if (route.name === 'journal') {
    if (!journalAvailable(state)) return errorScreen('Journal unavailable', 'The Adventure Journal unlocks after Mission 5 is complete.', 'Back to the ship', () => { window.location.hash = activeRoomHash(state.room.id); });
    journalOpen = true;
    logOpen = false;
  }
  if (route.name === 'chest') { journalOpen = false; logOpen = true; logTab = 'chest'; }
  const children = [el('p', `You are the ${role === 'captain' ? 'Captain' : 'Co-Pilot'}.`), connectionLine(state)];
  collectionRole = role;
  const banner = !(logOpen && logTab === 'chest') && !explore.isOpen() ? incomingBanner() : null;
  if (banner) children.push(banner);
  const partnerFind = discovery?.partnerNoticeId();
  if (partnerFind && !explore.isOpen()) {
    const note = buildPartnerNotice(partnerFind, partnerRoleOf(state));
    if (note) children.push(note);
  }
  if (state.error) {
    const retry = el('button', 'Retry connection', { type: 'button' });
    on(retry, 'click', () => sync.refresh());
    children.push(el('p', state.error.message || ERROR_MESSAGES.network), retry);
  }
  if (state.room.status === 'waiting') {
    children.push(el('h2', 'Waiting for your Co-Pilot'), el('p', 'The engines are warm. The second seat is still suspiciously empty.'), ...inviteControls(state.room.id, role));
  } else {
    lastState = state;
    lastSync = sync;
    missionLocal = reconcileLocal(missionLocal, state);
    syncScenePalette(state.room.current_mission);
    // Reopening an already completed room shows the saved journal first; a live completion does not.
    if (route.name === 'room' && journalCheckedRoom !== state.room.id) {
      journalCheckedRoom = state.room.id;
      journalOpen = false;
      if (state.room.status === 'completed' && journalAvailable(state)) journalOpen = true;
    }
    // The Ship's Log (with the Treasure Chest) is reachable while the room is active or completed, not only after the first
    // reveal, so the chest is discoverable from the start.
    const logReachable = state.room.status === 'active' || state.room.status === 'completed';
    if (journalOpen && journalAvailable(state)) {
      children.push(journalPanel(state));
    } else if (logOpen && logReachable) {
      children.push(shipsLogPanel(state, sync));
    } else {
      children.push(missionPanel(state, sync));
      if (logReachable) {
        const open = el('button', 'Open the Ships Log', { type: 'button', id: 'open-log' });
        on(open, 'click', () => { window.location.hash = activeRoomHash(state.room.id, 'treasure-list'); });
        children.push(open);
      }
      const quarters = quartersEntry(state);
      if (quarters) children.push(quarters);
      const revisit = revisitEntry(state);
      if (revisit) children.push(revisit);
    }
  }
  return panel(`Room ${state.room.id.slice(0, 8)}`, 'room-title', [ambientToggle(ambientMusic), ...children]);
}

function mountTreasure(state, sync, route) {
  if (!isTreasureRoute(window.location.hash) || route.roomId !== state.roomId) return;
  if (!state.room || !playerRole(state)) {
    mount(app, errorScreen('Access denied', 'This room is unavailable to the current anonymous session. No room data was loaded.'));
    return;
  }
  if (discovery?.available() === null) {
    mount(app, panel('Treasure details', 'treasure-route-title', [el('p', 'Checking the treasure vault…', { id: 'treasure-route-loading', role: 'status' })]));
    return;
  }
  if (discovery?.available() === false) {
    mount(app, errorScreen('Treasure vault unavailable', 'The treasure vault is not connected to this ship yet.', 'Back to Elysium', () => { window.location.hash = activeRoomHash(state.room.id, 'elysium'); }));
    return;
  }
  const treasure = discovery.states().find((item) => item.id === route.treasureId && item.discovered);
  // Unknown, future and undiscovered ids all take the same safe path. The route
  // never renders a reward or name before the RLS-filtered discovery row exists.
  if (!treasure) {
    window.location.hash = activeRoomHash(state.room.id, 'elysium');
    return;
  }
  collectionRole = playerRole(state);
  collection?.ensureSelected(route.treasureId);
  const screen = el('section', undefined, { id: 'treasure-route-screen', class: 'screen glass-panel', 'aria-labelledby': 'treasure-route-title' });
  screen.append(el('p', 'ELYSIUM // TREASURE CHEST', { class: 'eyebrow' }), el('h1', 'Treasure details', { id: 'treasure-route-title' }));
  screen.append(buildCollection(document, collection.view(), collectionHandlers(), { unavailable: false }));
  mount(app, screen);
  paintCollection();
}

function rerenderTreasure() {
  const route = parseRoute(window.location.hash);
  if (lastState && lastSync) mountTreasure(lastState, lastSync, route);
}

async function loadRoom(route, generation) {
  mount(app, loadingScreen());
  try {
    currentSession = currentSession || await startSession();
    const sync = createRoomSync({
      roomId: route.param,
      userId: currentSession.user.id,
      onState: (state) => {
        if (generation !== routeGeneration) return;
        latestRoom = state.room ?? null;
        lastState = state;
        lastSync = sync;
        ensureDiscovery(route.param, currentSession.user.id);
        if (route.name === 'treasure') mountTreasure(state, sync, route);
        else mountRoom(state, sync);
        if (state.room && state.room.status !== 'waiting') discovery.refresh(); // the partner's finds arrive with the normal poll
      },
    });
    activeSync = sync;
    await sync.start();
  } catch (error) {
    if (generation === routeGeneration) {
      if (error.code === 'session_expired') {
        const recovery = roomRecoveryAction(route.param);
        mount(app, errorScreen('Session expired', error.message || ERROR_MESSAGES.session_expired, recovery.text, recovery.action));
        return;
      }
      const isConnectionError = error.code === 'network' || error.code === 'unknown';
      mount(app, errorScreen(
        isConnectionError ? 'Connection problem' : 'Access denied',
        error.message || (isConnectionError ? ERROR_MESSAGES.network : ERROR_MESSAGES.not_member),
        isConnectionError ? 'Retry connection' : 'Create a new room',
        isConnectionError ? () => loadRoom(route, generation) : () => { window.location.hash = '#/'; },
      ));
    }
  }
}

// ---- Revisit Explored Worlds (13.3 step 2) ----------------------------------------------------------------------------------
// Own route (#/room/<id>/explore), own sync, own Explore controller. It reads the room and the vault and renders a list; opening a
// world is local view state. No mission, answer, ending or cinematic code runs here and the cockpit environment is not touched.
let revisitState = null;
function mountRevisit(state, route = parseRoute(window.location.hash)) {
  if ((!isRevisitRoute(window.location.hash) && !isExploreRoute(window.location.hash)) || route.roomId !== state.roomId) return;
  revisitState = state;
  const roomHash = activeRoomHash(state.room?.id ?? route.roomId);
  const elysiumHash = activeRoomHash(state.room?.id ?? route.roomId, 'elysium');
  if (!state.room || !playerRole(state)) {
    mount(app, errorScreen('Access denied', 'This room is unavailable to the current anonymous session. No room data was loaded.'));
    return;
  }
  if (isExploreRoute(window.location.hash)) {
    if (!missionReached(state.room, route.mission)) {
      mount(app, errorScreen('World not reached', 'That Elysium environment is not available from this room yet.', 'Back to Elysium', () => { window.location.hash = elysiumHash; }));
      return;
    }
    if (!revisitExplore.isOpen() || revisitExplore.mission() !== route.mission) revisitExplore.openQuiet('route', route.mission);
    // The explore pane fills the viewport (css/discovery.css .revisit-explore), the same full-stage layout as the mission Look Around.
    // Its own return control ("Back to the worlds") leaves; no duplicate heading or back button sits beneath the pane.
    const screen = el('section', undefined, { id: 'elysium-explore-screen', class: 'revisit-explore', 'aria-label': 'Explore Elysium, optional', 'data-mission': String(route.mission) });
    coverScene(true);
    screen.append(...buildExplore(document, revisitExplore.context(route.mission, 'revisit', {
      ...discoveryContext(partnerRoleOf(state)),
      returnLabel: 'Back to the worlds',
      onClose: () => { window.location.hash = elysiumHash; },
    })));
    mount(app, screen);
    revisitExplore.afterRender();
    moveFocusToNotice();
    return;
  }
  revisitExplore.closeQuiet();
  coverScene(false); // the list is not a staged screen, so the live backdrop shows as it does everywhere outside a mission
  if (!revisitAvailable(state)) {
    mount(app, errorScreen('Not quite yet', 'The explored worlds open once the voyage is finished.', 'Back to the ship', () => { window.location.hash = roomHash; }));
    return;
  }
  const rows = revisitRows(state.room, (mission) => discovery.missionCount(mission));
  const found = rows.reduce((n, r) => n + r.found, 0);
  const partnerId = discovery.partnerNoticeId();
  const note = partnerId ? buildPartnerNotice(partnerId, partnerRoleOf(state)) : null;
  const screen = buildRevisitScreen(rows, {
    onOpen: (mission) => { window.location.hash = activeRoomHash(state.room.id, 'explore', mission); },
    onBack: () => { window.location.hash = roomHash; },
  }, { partnerNotice: note, summary: `${countLabel(found, TOTAL_TREASURES)} across all five worlds.` });
  collectionRole = playerRole(state);
  const incoming = incomingBanner();
  if (incoming) screen.append(incoming);
  screen.append(buildChestEntry(() => openTreasureChest()));
  mount(app, screen);
  moveFocusToNotice();
}
function rerenderRevisit() {
  if (revisitState) mountRevisit(revisitState, parseRoute(window.location.hash));
}
async function loadRevisit(route, generation) {
  revisitState = null;
  mount(app, loadingScreen());
  try {
    currentSession = currentSession || await startSession();
    ensureDiscovery(route.param, currentSession.user.id);
    const sync = createRoomSync({
      roomId: route.param,
      userId: currentSession.user.id,
      onState: (state) => {
        if (generation !== routeGeneration) return;
        latestRoom = state.room ?? null;
        lastState = state;
        lastSync = sync;
        mountRevisit(state, route);
        if (state.room && state.room.status !== 'waiting') discovery.refresh();
      },
    });
    activeSync = sync;
    await sync.start();
  } catch (error) {
    if (generation !== routeGeneration) return;
    const connection = error.code === 'network' || error.code === 'unknown';
    mount(app, errorScreen(
      connection ? 'Connection problem' : 'Access denied',
      error.message || (connection ? ERROR_MESSAGES.network : ERROR_MESSAGES.not_member),
      connection ? 'Retry connection' : 'Create a new room',
      connection ? () => loadRevisit(route, generation) : () => { window.location.hash = '#/'; },
    ));
  }
}

// SD-12 After Hours: polls only its own tables while this screen is open; nothing is kept once it is left (see render()).
const airlockApi = {
  read: readAfterHours, startAfterHours, setConsent, setLevel, openRound, sealAnswer, skipRound, endAfterHours, revealBlackBox,
};

// The Quarters open on the 18+ notice, then the After Hours hub (AIRLOCK is the only game), then the game itself.
// The gate and hub are in-memory steps of this route, so a reload shows the notice again.
function loadAfterHours(route, generation) {
  const roomHash = `#/room/${encodeURIComponent(route.param)}`;
  const back = () => { window.location.hash = roomHash; };
  const settle = () => { document.getElementById('quarters-title')?.focus(); };
  const hub = () => {
    if (generation !== routeGeneration) return;
    mount(app, buildQuartersHub({ onPlay: () => playAirlock(route, generation), onBack: back }));
    settle();
  };
  mount(app, buildQuartersGate({ onConfirm: hub, onBack: back }));
  settle();
}

async function playAirlock(route, generation) {
  if (generation !== routeGeneration) return;
  mount(app, loadingScreen());
  try {
    const roomHash = `#/room/${encodeURIComponent(route.param)}`;
    let lastStage = null;
    // A route change while the session is created leaves no controller behind (see airlock_launch.js).
    const controller = await openCurrentAirlock({
      isCurrent: () => generation === routeGeneration,
      ensureSession: async () => {
        currentSession = currentSession || await startSession();
        return currentSession;
      },
      createController: (session) => createAirlockController({
        roomId: route.param,
        userId: session.user.id,
        api: airlockApi,
        reducedMotion: () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches),
        onChange: (view) => {
          if (generation !== routeGeneration) return;
          mount(app, buildAirlockScreen(view, controller, { onBack: () => { window.location.hash = roomHash; } }));
          const stage = `${view.phase}:${view.round?.number ?? 0}`;
          if (stage !== lastStage) { lastStage = stage; focusStageHeading(document, app); }
        },
      }),
    });
    if (!controller) return;
    activeAirlock = controller;
    await controller.start();
  } catch (error) {
    if (generation !== routeGeneration) return;
    mount(app, errorScreen(
      'Connection problem',
      error.message || ERROR_MESSAGES.network,
      'Retry connection',
      () => playAirlock(route, generation),
    ));
  }
}

async function loadPublicGallery(route, generation) {
  mount(app, loadingScreen('Opening the read-only treasure gallery…'));
  if (!SNAPSHOT_TOKEN.test(route.param)) {
    mount(app, errorScreen('Gallery unavailable', ERROR_MESSAGES.invalid_snapshot));
    return;
  }
  try {
    const snapshot = await readPublicSnapshot(route.param);
    if (generation !== routeGeneration) return;
    mount(app, buildPublicGallery(snapshot));
    await paintPublicGallery(document, snapshot);
  } catch (error) {
    if (generation !== routeGeneration) return;
    mount(app, errorScreen('Gallery unavailable', error.message || ERROR_MESSAGES.invalid_snapshot));
  }
}

async function loadJoin(token, generation) {
  mount(app, loadingScreen('Checking the invitation without peeking at the room…'));
  try {
    currentSession = await startSession();
    const result = await joinRoom(token);
    if (!result?.room_id) throw new Error(ERROR_MESSAGES.invalid_invite);
    // The join URL has done its job. Do not retain the plaintext token in memory.
    forgetInvite();
    window.location.hash = `#/room/${encodeURIComponent(result.room_id)}`;
  } catch (error) {
    if (generation !== routeGeneration) return;
    const code = error.code || 'invalid_invite';
    const screenCode = code === 'room_not_waiting' ? 'room_full' : code;
    const title = screenCode === 'room_full'
      ? 'Room is full'
      : screenCode === 'session_expired'
        ? 'Session expired'
        : screenCode === 'not_member'
          ? 'Access denied'
          : 'Invalid invitation';
    const isSessionExpired = screenCode === 'session_expired';
    const action = isSessionExpired
      ? () => { window.location.reload(); }
      : undefined;
    const message = screenCode !== code
      ? ERROR_MESSAGES[screenCode]
      : error.message || ERROR_MESSAGES[screenCode] || ERROR_MESSAGES.invalid_invite;
    mount(app, errorScreen(
      title,
      message,
      isSessionExpired ? 'Rejoin invitation' : 'Create a new room',
      action || (() => { window.location.hash = '#/'; }),
    ));
  }
}

function render() {
  routeGeneration += 1;
  journey.reset();
  travel?.reset();
  ending?.reset();
  explore.closeQuiet();
  revisitExplore.closeQuiet();
  collection?.reset();
  logTab = 'missions';
  sceneShell.setActive(false);
  coverScene(false);
  activeSync?.stop();
  activeSync = null;
  activeAirlock?.dispose(); // stops polling and drops every in-memory answer and prompt
  activeAirlock = null;
  const route = parseRoute(window.location.hash);
  if (discoveryRoomId && route.roomId && discoveryRoomId !== route.roomId) {
    discovery?.dispose();
    discovery = null;
    collection = null;
    collectionRole = null;
    discoveryRoomId = null;
    latestRoom = null;
    lastState = null;
    lastSync = null;
    explore.resetSession();
    revisitExplore.resetSession();
  }
  if (route.name !== 'room') ambientMusic.setEligible(false); // home, journal, Ship's Log, treasure, revisit and the rest stop the track
  if (!['room', 'journal', 'chest', 'treasure'].includes(route.name)) {
    logOpen = false;
    journalOpen = false;
    journalCheckedRoom = null;
    jokeDraft = '';
    jokeStatus = { busy: false, error: null, sent: false };
  }
  if (route.name === 'home') {
    forgetInvite();
    mount(app, homeScreen());
  } else if (route.name === 'gallery') {
    loadPublicGallery(route, routeGeneration);
  } else if (route.name === 'join') {
    // The invite token remains only in the current URL while the join RPC runs.
    loadJoin(route.param, routeGeneration);
  } else if (['room', 'journal', 'chest', 'treasure'].includes(route.name)) {
    if (invite && invite.roomId !== route.param) forgetInvite();
    loadRoom(route, routeGeneration);
  } else if (route.name === 'revisit' || route.name === 'explore') {
    loadRevisit(route, routeGeneration);
  } else if (route.name === 'after_hours') {
    loadAfterHours(route, routeGeneration);
  } else if (AIRLOCK_PREVIEW && window.location.hash === '#/preview/airlock') {
    // Development only: reachable solely when the page was loaded with ?preview=airlock. No room, no server.
    import('./after_hours/preview_ui.js').then((module) => {
      if (window.location.hash === '#/preview/airlock') module.mountPreview(app);
    });
  } else if (TREASURE_PREVIEW && window.location.hash === TREASURE_HASH) {
    // Development only: voucher renderer preview, no room, no server.
    import('./vouchers/preview_ui.js').then((module) => {
      if (window.location.hash === TREASURE_HASH) module.mountVoucherPreview(app);
    });
  } else if (ENDING_PREVIEW && window.location.hash === ENDING_PREVIEW_HASH) {
    // Development only: ending balance preview, no room, no server.
    import('./ending_preview_ui.js').then((module) => {
      if (window.location.hash === ENDING_PREVIEW_HASH) module.mountEndingPreview(app);
    });
  } else {
    forgetInvite();
    mount(app, errorScreen('Lost in space', 'There is nothing at this address.', 'Back to the start'));
  }
  app.focus();
}

// Scene palette follows the room's current mission. Failures here must never affect controls.
function syncScenePalette(missionNumber) {
  if (!Number.isInteger(missionNumber)) return;
  paletteMission = missionNumber;
  try {
    sceneEnvironment?.setMissionPalette?.(missionNumber);
  } catch (error) { /* ignore */ }
}

function startScene() {
  sceneEnvironment = createSceneEnvironment({
    container: sceneRoot,
    onFallback: () => sceneRoot.classList.add('fallback-active'),
  });
  if (paletteMission !== null) syncScenePalette(paletteMission);
}

bindQuartersPause(document);
window.addEventListener('hashchange', render);
render();
window.requestAnimationFrame(startScene);

export { startScene, parseRoute };
