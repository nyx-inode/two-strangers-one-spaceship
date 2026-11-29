import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import fc from 'fast-check';
import { REWARDS, GOLDEN_TICKET_ART } from '../../js/content/rewards.js';
import { TREASURES } from '../../js/content/treasures.js';
import {
  BASE, FONT_FLOORS, GOLDEN_CROP, SAFE_WIDTH, STATUS_TEXT, STATUSES, formatDims, layoutVoucher, placement, sanitizeText,
  statusText, validityText, wrapText, fitText, STORY, PILL_INSET,
} from '../../js/vouchers/voucher_layout.js';
import { NINE_IDS, PREVIEW_ARTIFACTS, buildVoucherData, artifactById, displayNamesFor } from '../../js/vouchers/preview_data.js';
import { isTreasurePreviewAllowed } from '../../js/vouchers/preview_gate.js';
import { safeAssetUrl } from '../../js/cinematic/manifest.js';
import { makeDocument } from './fake-dom.js';

// Fake measurer: width from character count, size, weight and tracking (deterministic, wider than most real fonts).
const measure = (text, spec) => Array.from(text).length * (spec.size * 0.58 * (spec.weight >= 600 ? 1.08 : 1) + (spec.tracking || 0));
const longestName = 'Extraordinarily Long Winded Artefact Of Questionable Taste';
const widest = (plan) => Math.max(...plan.items.map((i) => i.width));

test('wrapText never truncates and never exceeds the width, even for unbreakable words', () => {
  const spec = { size: 20, weight: 400 };
  fc.assert(fc.property(fc.string({ minLength: 1, maxLength: 200 }), (raw) => {
    const text = sanitizeText(raw, 200);
    const lines = wrapText(text, 300, measure, spec);
    assert.equal(lines.join('').replace(/ /g, ''), text.replace(/ /g, ''));
    for (const line of lines) assert.ok(measure(line, spec) <= 300 + 1e-9 || Array.from(line).length === 1);
  }), { numRuns: 200 });
});

test('headline fits in at most 3 lines by shrinking, respects the font floor, and never uses an ellipsis', () => {
  const fit = fitText(longestName, { base: 26, floor: FONT_FLOORS.head, maxLines: 3, maxWidth: SAFE_WIDTH, weight: 700 }, measure);
  assert.ok(fit.spec.size >= FONT_FLOORS.head && fit.spec.size <= 26);
  assert.ok(fit.lines.length <= 3);
  assert.equal(fit.lines.join(' '), longestName);
  assert.ok(!fit.lines.some((l) => /…|\.\.\./.test(l)));
});

test('all 50 rewards lay out inside the safe area, with every text item kept whole', () => {
  for (const reward of REWARDS) {
    for (const artifactId of ['dramatic_lightbulb', 'whispering_seed', 'autograph_pebble']) {
      const plan = layoutVoucher(buildVoucherData({ artifactId, rewardId: reward.id }), measure);
      assert.ok(widest(plan) <= SAFE_WIDTH + 1e-9, `reward ${reward.id}`);
      assert.ok(plan.zone.height >= 240, `reward ${reward.id} zone`);
      const body = plan.items.filter((i) => i.role === 'description').map((i) => i.text).join(' ');
      assert.equal(body, plan.d.description);
      for (const item of plan.items) assert.ok(item.spec.size >= 11);
    }
  }
});

test('longest name + longest description + names still lays out, keeps text readable and the illustration area', () => {
  const longest = REWARDS.reduce((a, b) => (b.description.length > a.description.length ? b : a));
  const data = {
    ...buildVoucherData({ artifactId: 'dramatic_lightbulb', rewardId: longest.id, displayNames: { to: 'A'.repeat(40), from: 'B'.repeat(40) } }),
    artifactName: longestName, description: 'word '.repeat(80), note: 'note '.repeat(30),
  };
  const plan = layoutVoucher(data, measure);
  assert.ok(widest(plan) <= SAFE_WIDTH);
  assert.ok(plan.zone.height >= 240);
  assert.equal(plan.items.filter((i) => i.role === 'headline').map((i) => i.text).join(' '), longestName);
  assert.ok(plan.items.filter((i) => i.role === 'description').every((i) => i.spec.size >= FONT_FLOORS.desc));
  assert.ok(plan.height >= BASE.h);
  assert.ok(plan.items.filter((i) => i.role === 'names').every((i) => i.text.length <= 24 + 24 + 12));
});

test('default Golden Ticket layout keeps the reference geometry (900 tall, no growth)', () => {
  const plan = layoutVoucher(buildVoucherData({ artifactId: 'whispering_seed' }), measure);
  assert.equal(plan.height, 900);
  assert.equal(plan.extra, 0);
  assert.equal(plan.tier, 0);
});

test('status labels are presentation only; internal ids unchanged', () => {
  assert.deepEqual(STATUSES, ['available', 'requested', 'accepted', 'redeemed', 'expired']);
  assert.equal(statusText('available'), 'READY TO REDEEM');
  assert.equal(statusText('requested'), 'REDEMPTION REQUESTED');
  assert.equal(statusText('accepted'), 'ACCEPTED · AWAITING FULFILMENT');
  assert.equal(statusText('redeemed'), 'REDEEMED');
  assert.equal(statusText('expired'), 'EXPIRED');
  assert.equal(statusText('bogus'), 'READY TO REDEEM');
  for (const s of STATUSES) {
    const plan = layoutVoucher(buildVoucherData({ artifactId: 'confident_rock', status: s }), measure);
    assert.equal(plan.items.find((i) => i.role === 'status').text, STATUS_TEXT[s]);
  }
});
test('validity derives only from the reward and timestamps; stale data cannot override it', () => {
  assert.equal(validityText(REWARDS.find((r) => r.id === '01')), 'Anytime');
  assert.equal(validityText(REWARDS.find((r) => r.id === '31')), 'Anytime');
  const timed = REWARDS.find((r) => r.id === '11');
  assert.equal(validityText(timed), 'Within 30 days of discovery');
  assert.equal(validityText(timed, { discoveredAt: '2026-03-01T10:00:00Z' }), 'Until 31 Mar 2026');
  const value = (data) => layoutVoucher(data, measure).items.find((i) => i.role === 'validity-value').text;
  // Regression: the long-text fixture used to keep reward 31's "Anytime" while showing Netflix Royalty Pass.
  const base = buildVoucherData({ artifactId: 'whispering_seed', rewardId: '11', discoveredAt: '2026-03-01T10:00:00Z' });
  assert.equal(value(base), 'Until 31 Mar 2026');
  assert.equal(value({ ...base, validityText: 'Anytime', deadline: null }), 'Until 31 Mar 2026');
  assert.equal(value({ ...base, discoveredAt: null }), 'Within 30 days of discovery');
});
test('an unused timed entitlement past its deadline renders EXPIRED, never READY TO REDEEM; accepted ones keep their state', () => {
  const d = (status, now) => layoutVoucher(buildVoucherData({ artifactId: 'magical_mushroom', status, discoveredAt: '2026-03-01T10:00:00Z', now }), measure);
  const st = (plan) => plan.items.find((i) => i.role === 'status').text;
  assert.equal(st(d('available', '2026-03-31T10:00:00Z')), 'READY TO REDEEM');
  assert.equal(st(d('available', '2026-03-31T10:00:01Z')), 'EXPIRED');
  assert.equal(st(d('accepted', '2026-05-01T00:00:00Z')), 'ACCEPTED · AWAITING FULFILMENT');
  assert.equal(st(d('requested', '2026-05-01T00:00:00Z')), 'REDEMPTION REQUESTED');
  assert.equal(st(d('redeemed', '2026-05-01T00:00:00Z')), 'REDEEMED');
});
test('divider and status bar are inset and aligned in every format', () => {
  for (const format of ['original', 'story', 'feed']) {
    const plan = layoutVoucher(buildVoucherData({ artifactId: 'dramatic_lightbulb' }), measure, { format });
    assert.equal(plan.divider.x1, PILL_INSET);
    assert.equal(plan.divider.x2, BASE.w - PILL_INSET);
    assert.ok(Math.abs(plan.pill.x - 0.5 - plan.divider.x1) < 1e-9 && Math.abs(plan.pill.x + plan.pill.w + 0.5 - plan.divider.x2) < 1e-9);
    assert.ok(plan.divider.x1 >= 36 && plan.divider.x1 <= 44);
  }
});
test('story recomposition: safe zones, large art, nothing clipped, even for the longest text', () => {
  const longest = REWARDS.reduce((a, b) => (b.description.length > a.description.length ? b : a));
  const cases = [
    buildVoucherData({ artifactId: 'dramatic_lightbulb' }),
    buildVoucherData({ artifactId: 'whispering_seed' }),
    buildVoucherData({ artifactId: 'autograph_pebble', rewardId: longest.id, displayNames: { to: 'A'.repeat(24), from: 'B'.repeat(24) } }),
    { ...buildVoucherData({ artifactId: 'magical_mushroom', rewardId: longest.id }), artifactName: longestName, note: 'note '.repeat(30), description: 'word '.repeat(80) },
  ];
  for (const data of cases) {
    const plan = layoutVoucher(data, measure, { format: 'story' });
    const k = STORY.scale;
    const x0 = placement('story').x;
    assert.equal(plan.height, STORY.h);
    assert.equal(plan.extra, 0);
    for (const i of plan.items) {
      const top = (i.y - i.spec.size / 2) * k; const bottom = (i.y + i.spec.size / 2) * k;
      assert.ok(top >= STORY.safeTop, `${i.role} top ${top}`);
      assert.ok(bottom <= 1920 - STORY.safeBottom, `${i.role} bottom ${bottom}`);
      assert.ok(x0 + (i.x - i.width / 2) * k >= STORY.safeSide && x0 + (i.x + i.width / 2) * k <= 1080 - STORY.safeSide);
    }
    assert.ok(plan.zone.hs <= (plan.d.reference ? 1 : STORY.maxHs));
    assert.ok(plan.zone.bottom <= plan.items.find((i) => i.role === 'kicker').y);
  }
  const plain = layoutVoucher(buildVoucherData({ artifactId: 'dramatic_lightbulb' }), measure, { format: 'story' });
  const orig = layoutVoucher(buildVoucherData({ artifactId: 'dramatic_lightbulb' }), measure);
  assert.ok(plain.zone.hs > orig.zone.hs, 'halo is larger in the story');
  assert.ok(placement('story').scale === 1.2 && placement('story').y === 0);
});
test('the long headline wraps to two lines at the default size; layout never overlaps blocks', () => {
  const data = { ...buildVoucherData({ artifactId: 'autograph_pebble' }), artifactName: 'Pebble That Will Not Be Taking Autographs Anywhere Near Me' };
  for (const format of ['original', 'story', 'feed']) {
    const plan = layoutVoucher(data, measure, { format });
    const head = plan.items.filter((i) => i.role === 'headline');
    assert.equal(head.length, 2, format);
    assert.equal(head[0].spec.size, 26);
    assert.equal(head.map((h) => h.text).join(' '), data.artifactName);
    const body = plan.items.filter((i) => ['kicker', 'headline', 'description'].includes(i.role)).sort((a, b) => a.y - b.y);
    for (let n = 1; n < body.length; n += 1) assert.ok(body[n].y - body[n - 1].y >= (body[n].spec.size + body[n - 1].spec.size) / 2, `overlap ${format} ${n}`);
    assert.ok(plan.items.every((i) => !/…|\.\.\./.test(i.text)));
  }
});
test('long text shrinks the art first (down to its minimum), only then the text', () => {
  let prev = Infinity; let firstShrink = null;
  for (let n = 0; n <= 400; n += 20) {
    const plan = layoutVoucher({ ...buildVoucherData({ artifactId: 'dramatic_lightbulb' }), description: 'word '.repeat(Math.ceil(n / 5)).trim() }, measure);
    if (plan.tier === 0) { assert.ok(plan.zone.height <= prev + 1e-9); prev = plan.zone.height; } else if (firstShrink === null) firstShrink = prev;
    assert.equal(plan.items.filter((i) => i.role === 'description').map((i) => i.text).join(' '), plan.d.description);
  }
  if (firstShrink !== null) assert.ok(firstShrink <= 240 + 60, `art was ${firstShrink} high before text shrank`);
});
test('exports never draw ids, tokens, emails or unlisted fields', () => {
  const poisoned = {
    ...buildVoucherData({ artifactId: 'dramatic_lightbulb', displayNames: displayNamesFor({ ownerRole: 'copilot', captainName: 'Alex', copilotName: 'Sam' }) }),
    roomId: 'ROOM-ZZ-1', inviteCode: 'INVITE-QQ-9', token: 'eyJhbGciOiJIUzI1NiJ9.secret', email: 'someone@example.com',
    answers: ['SECRET-ANSWER'], internalId: '123e4567-e89b-12d3-a456-426614174000', player_id: 'PLAYER-77',
  };
  for (const format of ['original', 'story', 'feed']) {
    const text = layoutVoucher(poisoned, measure, { format }).items.map((i) => i.text).join('|');
    for (const bad of ['ROOM-ZZ-1', 'INVITE-QQ-9', 'eyJ', '@example', 'SECRET-ANSWER', '123e4567', 'PLAYER-77', 'dramatic_lightbulb']) assert.ok(!text.includes(bad), bad);
    assert.ok(text.includes('For Sam · from Alex'));
  }
});
test('owner role decides who is "For" and who is "from"; names are sanitised', () => {
  assert.deepEqual(displayNamesFor({ ownerRole: 'captain', captainName: 'Alex', copilotName: 'Sam' }), { to: 'Alex', from: 'Sam' });
  assert.deepEqual(displayNamesFor({ ownerRole: 'copilot', captainName: 'Alex', copilotName: 'Sam' }), { to: 'Sam', from: 'Alex' });
  assert.equal(displayNamesFor({ captainName: 'A\u0007\u202eB'.repeat(30) }).to.length <= 24, true);
  assert.equal(buildVoucherData({ artifactId: 'dramatic_lightbulb' }).displayNames, null);
});
test('export module takes data and returns an image only: no state, server or storage access, input not mutated', () => {
  const src = readFileSync(new URL('../../js/vouchers/voucher_export.js', import.meta.url), 'utf8');
  assert.ok(!/api\.js|supabase|sync\.js|session\.js|localStorage|fetch\(|advance|redeem/i.test(src.replace(/^\/\/.*$/gm, '')));
  const deep = (o) => { Object.values(o).forEach((v) => v && typeof v === 'object' && typeof v !== 'function' && deep(v)); return Object.freeze(o); };
  const data = JSON.parse(JSON.stringify({ ...buildVoucherData({ artifactId: 'whispering_seed' }), artwork: null, originArtwork: null }));
  const before = JSON.stringify(data);
  layoutVoucher(deep(data), measure, { format: 'story' });
  assert.equal(JSON.stringify(data), before);
});
test('format dimensions: story 1080x1920, feed 1080x1350, original keeps 846:900 and exports at 2x', () => {
  assert.deepEqual(formatDims('story'), { width: 1080, height: 1920 });
  assert.deepEqual(formatDims('feed'), { width: 1080, height: 1350 });
  assert.deepEqual(formatDims('original'), { width: 1692, height: 1800 });
  for (const format of ['feed', 'original']) {
    const p = placement(format);
    assert.ok(p.x >= 0 && p.y >= 0);
    assert.ok(BASE.w * p.scale <= p.width + 1e-9 && BASE.h * p.scale <= p.height + 1e-9);
    assert.ok(Math.abs(p.x * 2 + BASE.w * p.scale - p.width) < 1e-6); // centred, uniform scale (never stretched)
    assert.ok(Math.abs(p.y * 2 + BASE.h * p.scale - p.height) < 1e-6);
  }
  assert.ok(Math.abs(1692 / 1800 - 846 / 900) < 1e-9);
});

test('Golden Ticket uses the exact asset path and an in-bounds crop', () => {
  const data = buildVoucherData({ artifactId: 'whispering_seed' });
  assert.equal(data.rewardArt, 'assets/Artwork relics/ElysiumTicket.png');
  assert.equal(data.rewardArt, GOLDEN_TICKET_ART);
  assert.equal(data.artwork.kind, 'image');
  assert.equal(data.artwork.src, GOLDEN_TICKET_ART);
  assert.equal(safeAssetUrl(data.artwork.src), 'assets/Artwork%20relics/ElysiumTicket.png');
  const c = data.artwork.crop;
  assert.deepEqual(c, GOLDEN_CROP);
  assert.ok(c.x >= 0 && c.y >= 0 && c.x + c.w <= 846 && c.y + c.h <= 900);
  assert.equal(data.originArtwork.kind, 'svg');
  const plan = layoutVoucher(data, measure);
  assert.equal(plan.items.find((i) => i.role === 'headline').text, 'The Golden Ticket');
  assert.match(plan.items.find((i) => i.role === 'kicker').text, /^DISCOVERED ARTIFACT · WHISPERING SEED$/);
});

test('every other voucher uses the artifact name as headline and the reward title in the small line', () => {
  const plan = layoutVoucher(buildVoucherData({ artifactId: 'dramatic_lightbulb' }), measure);
  assert.equal(plan.items.find((i) => i.role === 'headline').text, 'One Very Dramatic Lightbulb');
  assert.equal(plan.items.find((i) => i.role === 'kicker').text, 'UNLOCKED · THE CONFESSION PASS');
});

test('nine physical treasures resolve to valid data and existing art', () => {
  assert.deepEqual(NINE_IDS.map((id) => artifactById(id).name), [
    'One Very Dramatic Lightbulb', 'Magical Mushroom', 'Babel Pearl', 'Pebble That Will Not Be Taking Autographs', 'Starlight Compass',
    'Rock With Confidence Issues', 'Frozen Memory Shard', 'Heart of the Cosmos', 'Whispering Seed',
  ]);
  const fixed = { dramatic_lightbulb: '01', magical_mushroom: '11', confident_rock: '21', whispering_seed: '31', autograph_pebble: '02' };
  for (const [id, reward] of Object.entries(fixed)) assert.equal(artifactById(id).rewardId, reward, id);
  for (const t of TREASURES) assert.ok(artifactById(t.code), t.code);
  const doc = makeDocument();
  for (const a of PREVIEW_ARTIFACTS) {
    const data = buildVoucherData({ artifactId: a.id });
    assert.ok(REWARDS.some((r) => r.id === data.rewardId));
    const art = data.rewardArt ? data.originArtwork : data.artwork;
    assert.equal(art.kind, 'svg');
    assert.ok(art.build(doc).childNodes.length > 0, `${a.id} has art`);
  }
});
test('untrusted text is sanitised: control characters stripped, lengths capped, plain text only', () => {
  assert.equal(sanitizeText('a\u0000b\u202ec\n\td'), 'a b c d');
  assert.equal(sanitizeText('x'.repeat(500), 60).length, 60);
  const plan = layoutVoucher({
    ...buildVoucherData({ artifactId: 'dramatic_lightbulb', displayNames: { to: 'Al\u0007ex'.repeat(20), from: '<b>Sam</b>' } }),
    artifactName: `Bad\u0000Name${'z'.repeat(100)}`,
  }, measure);
  const all = plan.items.map((i) => i.text).join('|');
  assert.ok(!/[\u0000-\u001f]/.test(all));
  assert.ok(plan.d.artifactName.length <= 60);
  assert.ok(plan.d.names.to.length <= 24);
});

test('preview gate: local host AND the parameter', () => {
  assert.equal(isTreasurePreviewAllowed({ hostname: 'localhost', search: '?preview=treasure' }), true);
  assert.equal(isTreasurePreviewAllowed({ hostname: '127.0.0.1', search: '?a=1&preview=treasure' }), true);
  assert.equal(isTreasurePreviewAllowed({ hostname: 'localhost', search: '' }), false);
  assert.equal(isTreasurePreviewAllowed({ hostname: 'localhost', search: '?preview=airlock' }), false);
  assert.equal(isTreasurePreviewAllowed({ hostname: 'localhost', search: '?preview=treasurex' }), false);
  for (const hostname of ['example.github.io', 'saritao.github.io', 'localhost.evil.com', 'evil-localhost', '']) {
    assert.equal(isTreasurePreviewAllowed({ hostname, search: '?preview=treasure' }), false, hostname);
  }
  assert.equal(isTreasurePreviewAllowed(), false);
});

test('voucher modules do not import the server layer and use no unsafe DOM sinks', () => {
  const dir = new URL('../../js/vouchers/', import.meta.url);
  for (const file of readdirSync(dir)) {
    const src = readFileSync(new URL(file, dir), 'utf8');
    const imports = [...src.matchAll(/from\s+'([^']+)'/g)].map((m) => m[1]).join('\n');
    assert.ok(!/api\.js|supabase|sync\.js|session\.js/i.test(imports), `${file} imports`);
    assert.ok(!/innerHTML|insertAdjacentHTML|service_role|\.style\.|localStorage|fetch\(/.test(src), `${file} unsafe`);
  }
});

test('main.js mounts the treasure preview only behind the gate', () => {
  const src = readFileSync(new URL('../../js/main.js', import.meta.url), 'utf8');
  assert.match(src, /TREASURE_PREVIEW && window\.location\.hash === TREASURE_HASH/);
});
test('renderer and preview data show the shared expired wording; discovery 31 days before now gives "Expired on" the deadline date', () => {
  const value = (data) => layoutVoucher(data, measure).items.find((i) => i.role === 'validity-value').text;
  const now = '2026-11-28T23:28:00Z';
  const disc = new Date(Date.parse(now) - 31 * 86400000).toISOString();
  const expired = buildVoucherData({ artifactId: 'whispering_seed', rewardId: '11', discoveredAt: disc, now });
  assert.equal(value(expired), 'Expired on 27 Nov 2026');
  assert.equal(value(expired), validityText(REWARDS.find((r) => r.id === '11'), { discoveredAt: disc, now }));
  const active = buildVoucherData({ artifactId: 'whispering_seed', rewardId: '11', discoveredAt: new Date(Date.parse(now) - 29 * 86400000).toISOString(), now });
  assert.equal(value(active), 'Until 29 Nov 2026');
});
