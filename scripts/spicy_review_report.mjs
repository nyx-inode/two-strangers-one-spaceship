// Dev-only: builds docs/AIRLOCK_SPICY_REFINEMENT_REVIEW.md (task 12.2, Spicy 18+ editorial refinement, pass 3).
// Reads the live bank, the fixed baseline (git archive into a temp dir, working tree untouched), the plan and the changes JSON,
// computes every count from the real diff against the baseline, and writes the review document. No network, no dependencies.
// Run: node scripts/spicy_review_report.mjs [path-to-test-results.md]   (the optional file is appended as section 12)
import { execSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT = join(ROOT, 'docs/AIRLOCK_SPICY_REFINEMENT_REVIEW.md');
// Fixed comparison baseline: the verified parent of 1e15d56 (the AIRLOCK finalize commit that added the refined bank).
// It is a constant, not HEAD, because HEAD now contains the refined bank and the changes JSON describes the diff from this
// pre-refinement state. Verify with `git rev-parse 1e15d56^`. The consistency guard below is unchanged.
const BASELINE_REF = '9addf1bfcdeb322aa36fb0ae2f11934cc4ce2db3';
const plan = JSON.parse(readFileSync(join(ROOT, 'scripts/spicy_refinement_plan.json'), 'utf8'));
const changes = JSON.parse(readFileSync(join(ROOT, 'scripts/spicy_refinement_changes.json'), 'utf8'));

// ---- baseline (fixed ref) and live bank -------------------------------------------------------
const baseDir = mkdtempSync(join(tmpdir(), 'spicy-base-'));
execSync(`git archive ${BASELINE_REF} js/after_hours | tar -x -C "${baseDir}"`, { cwd: ROOT, stdio: 'pipe', shell: '/bin/sh' });
const baseRev = execSync(`git rev-parse --short ${BASELINE_REF}`, { cwd: ROOT }).toString().trim();
const headBank = await import(pathToFileURL(join(baseDir, 'js/after_hours/bank/index.js')).href);
const liveBank = await import(pathToFileURL(join(ROOT, 'js/after_hours/bank/index.js')).href);
const live = await import(pathToFileURL(join(ROOT, 'js/after_hours/validate.js')).href);
const { SPICY_SCALE, mentionsSpaceship } = live;

const before = new Map(headBank.BANK.spicy_18.map((e) => [e.id, e]));
const after = new Map(liveBank.BANK.spicy_18.map((e) => [e.id, e]));
const planBy = new Map(plan.cards.map((c) => [c.id, c]));
const chBy = new Map(changes.cards.map((c) => [c.id, c]));
const ids = [...after.keys()];

const sameCard = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sameFields = (a, b) => ['title', 'description', 'question', 'options', 'starter'].every((k) => JSON.stringify(a[k] ?? null) === JSON.stringify(b[k] ?? null));
const modified = ids.filter((id) => !sameCard(before.get(id), after.get(id)));
const retained = ids.filter((id) => !modified.includes(id));
const topicChanged = modified.filter((id) => before.get(id).topic !== after.get(id).topic);
const rewrites = modified.filter((id) => before.get(id).topic === after.get(id).topic);
const replaces = topicChanged;
const loggedSet = new Set(changes.cards.map((c) => c.id));
const problems = [];
if (ids.length !== 250 || before.size !== 250) problems.push(`card count ${before.size} -> ${after.size}`);
if (modified.some((id) => !loggedSet.has(id)) || [...loggedSet].some((id) => !modified.includes(id))) problems.push('changes JSON does not match the real diff');
for (const id of modified) {
  const c = chBy.get(id);
  if (c && ((c.decision === 'REPLACE') !== topicChanged.includes(id))) problems.push(`${id}: decision ${c.decision} vs topic change`);
  if (c && !sameFields(c.after, pick(after.get(id)))) problems.push(`${id}: logged after-text differs from the bank`);
}
if (problems.length) { console.error(`Report refused:\n${problems.join('\n')}`); process.exit(1); }
const pilotIds = ids.filter((id) => Number(id.slice(4)) <= 30);
const pilotModified = modified.filter((id) => pilotIds.includes(id));

function pick(e) {
  const o = { question: e.question, options: [...e.options] };
  if (e.title) o.title = e.title;
  if (e.description) o.description = e.description;
  if (e.starter) o.starter = e.starter;
  return o;
}

// ---- tiers (editorial, outside the bank schema) -------------------------------------------------
const TIER_NAME = { W: 'warm-up', D: 'direct', B: 'bold', A: 'adventurous' };
const TIERS = ['W', 'D', 'B', 'A'];
const tierNow = (id) => (chBy.has(id) ? chBy.get(id).tierAfter : planBy.get(id).tierCurrent);
const tierWas = (id) => planBy.get(id).tierCurrent;
const count = (list, fn) => list.reduce((a, x) => { const k = fn(x); a[k] = (a[k] || 0) + 1; return a; }, {});
const tierBeforeCount = count(ids, tierWas);
const tierAfterCount = count(ids, tierNow);
const target = plan.guideline.tiers;
const FORMATS = ['scenario', 'choice', 'nhie', 'hold_breath', 'black_box'];
const fmtBefore = count([...before.values()], (e) => e.format);
const fmtAfter = count([...after.values()], (e) => e.format);
const shipBefore = [...before.values()].filter(mentionsSpaceship).map((e) => e.id);
const shipAfter = [...after.values()].filter(mentionsSpaceship).map((e) => e.id);
const pilotTier = count(pilotIds, tierNow);
const w = (n) => String(n ?? 0);
const pct = (n, d) => `${((100 * n) / d).toFixed(1)}%`;

// ---- text helpers -----------------------------------------------------------------------------
const esc = (s) => String(s).replace(/\|/g, '\\|');
const optionsText = (e, sep = ' / ') => (sameCard(e.options, SPICY_SCALE) ? '(interest scale)' : e.options.join(sep));
function cell(e) {
  const parts = [];
  if (e.title) parts.push(`**[${e.title}]**${e.description ? ` ${e.description}` : ''}`);
  parts.push(`**Q:** ${e.question}`);
  parts.push(`**Options:** ${optionsText(e)}`);
  if (e.starter) parts.push(`**Starter:** ${e.starter}`);
  return esc(parts.join('<br>'));
}
const fmtLabel = (f) => ({ scenario: 'scenario', choice: 'choice', nhie: 'NHIE', hold_breath: 'Hold Breath', black_box: 'Black Box' }[f] || f);
const rawCell = (c) => cell({ title: c.title, description: c.description, question: c.question, options: c.options, starter: c.starter });
function block(id) {
  const e = after.get(id);
  const d = chBy.has(id) ? (topicChanged.includes(id) ? 'REPLACE' : 'REWRITE') : 'RETAIN';
  const L = [`#### ${id} · ${TIER_NAME[tierNow(id)]} · ${fmtLabel(e.format)} · ${d}${shipAfter.includes(id) ? ' · spaceship' : ''}`];
  L.push(`Topic \`${e.topic}\` · family \`${e.family}\`${e.timerSeconds ? ` · timer ${e.timerSeconds}s` : ''}`, '');
  if (e.title) L.push(`**${e.title}**`, '');
  if (e.description) L.push(e.description, '');
  L.push(`**${e.question}**`, '');
  const opts = sameCard(e.options, SPICY_SCALE) ? [...e.options, '*(the standard interest scale)*'] : e.options;
  opts.forEach((o, i) => L.push(opts === e.options || i < e.options.length ? `- ${String.fromCharCode(65 + i)}) ${o}` : `- ${o}`));
  if (e.starter) L.push('', `*Starter:* ${e.starter}`);
  L.push('');
  return L;
}
const reasonOf = (id) => {
  const c = chBy.get(id); const p = planBy.get(id);
  return c.pass === '3' ? c.note : [p.reason, c.note].filter(Boolean).join(' ');
};

// ---- specific concerns: hand-written resolutions, final text read from the live bank -----------------------
const RESOLUTION = {
  'spi-128': ['Specific concern', 'The deletion rule and the privacy promise are gone. The card says both players agreed to the recording beforehand, and that nobody has said what happens to the file, so it makes no privacy or deletion guarantee. Scale options and topic kept. Final correction pass.'],
  'spi-147': ['Specific concern', 'The prior agreement is now a set of limits both players understood the same way ("you both agreed on the limits"). The explicit agreement the night before is kept as the premise. Question, scale and heat unchanged. Final correction pass.'],
  'spi-170': ['Specific concern, mild, family of assumptions', 'Replaced by an NHIE about a night with someone whose surname was never learned. The bedroom-visit assumption and the starter that presumed the partner had been in my room are gone.'],
  'spi-188': ['Specific concern, mild and logistical', 'Replaced by a Black Box that assumes no ownership ("a toy my partner chose for me, unseen"). The storage question and its starter are gone.'],
  'spi-034': ['Mild', 'Replaced: "what do I notice first" became an NHIE about a first date that ended in bed against the plan. Starter asks what changed my mind; no familiarity assumed.'],
  'spi-044': ['Mild', 'Replaced: character pick in a stranded-strangers scene became a hot-bunk choice aboard the ship (sheets still warm from my partner).'],
  'spi-100': ['Mild', 'Replaced: conference interest-scale card became a comms-only crew scene that asks what I would do first, with bespoke options.'],
  'spi-156': ['Mild', 'Replaced: safe-house character pick became a Hold Breath on which invitation from my partner I would accept before they finished asking. Self-assessed one tier below the plan (direct, not bold).'],
  'spi-179': ['Mild', 'Replaced: small-habit question became "what would I most like to walk in on my partner doing". The plan\'s confession idea was dropped because spi-068 already covers it.'],
  'spi-208': ['Mild', 'Replaced: interpreter role pick became a shore-leave scenario aboard the ship. The year of shared history and the identical waiting periods are gone: the premise is one night after docking, nothing scheduled. Final correction pass.'],
  'spi-220': ['Mild', 'Rewritten: the key-card scene became a cabin hatch panel aboard the ship, and the options (press close, say my name against my ear, hands over mine, make me ask) are hotter.'],
  'spi-245': ['Mild', 'Rewritten: the tasting now asks what I would most want trailed across my skin blindfolded, followed by a mouth.'],
  'spi-129': ['Logistical', 'Replaced: the "setup" question became a Hold Breath on which part of oral sex I would want to last longest.'],
  'spi-130': ['Logistical', 'Replaced: "why a position ends early" became "which position would I try in zero gravity", aboard the ship.'],
  'spi-158': ['Logistical', 'Replaced: the debrief question became an NHIE about pausing a film mid sex scene to say we should try that.'],
  'spi-198': ['Logistical', 'Replaced: body-hair preference became a choice on the guilty pleasure in bed I would least like to admit.'],
  'spi-232': ['Logistical', 'Rewritten: frequency became a bold hypothetical, a whole week with nothing else on. Topic id kept.'],
  'spi-249': ['Logistical', 'Replaced: clean-up logistics became an NHIE about rereading old messages from a lover to get in the mood.'],
};
const CONCERN_ORDER = ['spi-128', 'spi-147', 'spi-170', 'spi-188', 'spi-034', 'spi-044', 'spi-100', 'spi-156', 'spi-179', 'spi-208', 'spi-220', 'spi-245', 'spi-129', 'spi-130', 'spi-158', 'spi-198', 'spi-232', 'spi-249'];
const MILD = ['spi-034', 'spi-044', 'spi-100', 'spi-156', 'spi-170', 'spi-179', 'spi-188', 'spi-208', 'spi-220', 'spi-245'];
const LOGISTICAL = ['spi-129', 'spi-130', 'spi-158', 'spi-188', 'spi-198', 'spi-232', 'spi-249'];
const missing = [...MILD, ...LOGISTICAL, 'spi-128', 'spi-147'].filter((id) => !RESOLUTION[id] || !chBy.has(id));
if (missing.length) { console.error(`Concern ids without resolution or change: ${missing.join(', ')}`); process.exit(1); }

// ---- the 30-card sample ---------------------------------------------------------------------------
const SAMPLE = {
  W: ['spi-015', 'spi-056', 'spi-122', 'spi-194', 'spi-236'],
  D: ['spi-087', 'spi-178', 'spi-230', 'spi-055', 'spi-057', 'spi-226', 'spi-064', 'spi-248'],
  B: ['spi-044', 'spi-100', 'spi-220', 'spi-112', 'spi-140', 'spi-149', 'spi-129', 'spi-171', 'spi-181', 'spi-078'],
  A: ['spi-034', 'spi-128', 'spi-147', 'spi-170', 'spi-188', 'spi-199', 'spi-124'],
};
for (const [t, list] of Object.entries(SAMPLE)) for (const id of list) if (tierNow(id) !== t) { console.error(`Sample ${id} is tier ${tierNow(id)}, not ${t}`); process.exit(1); }
const sampleIds = Object.values(SAMPLE).flat();

// ---- document ---------------------------------------------------------------------------------------
const g = plan.guideline;
const L = [];
const row = (...c) => `| ${c.join(' | ')} |`;
L.push('# AIRLOCK Spicy 18+ editorial refinement: final review');
L.push(`**Status: accepted (final editorial acceptance of the Spicy 18+ bank, recorded in \`docs/PROJECT_RECORD.md\`).** Branch \`feature/ending-balance\`. **Baseline: \`${baseRev}\`** (full \`${BASELINE_REF}\`), the verified parent of \`1e15d56\` (the AIRLOCK finalize commit that added the refined bank; checked with \`git rev-parse 1e15d56^\`). In this document "HEAD" means this baseline, not the current git HEAD. Task 12.2 stays open until the orchestrator marks it completed, as do 13.4 and 12.5. Generated by \`node scripts/spicy_review_report.mjs\` from the live bank, the baseline and the two JSON files in \`scripts/\`; do not edit by hand. Real ids use a hyphen: \`spi-034\`.`);
L.push('Related: `docs/AIRLOCK_AUTHORING_GUIDE.md` (rules), `docs/AIRLOCK_TOPIC_PLAN.md` (coverage), `scripts/spicy_refinement_plan.json` (per-card plan and tiers), `scripts/spicy_refinement_changes.json` (before/after log), `docs/AIRLOCK_FULL_QUESTION_BANK.md` (full current text).', '');

L.push('## Summary', '');
L.push(`- **Decisions, computed from the real diff against the baseline:** ${retained.length} retained (byte-identical to HEAD), ${rewrites.length} rewritten (same id and topic), ${replaces.length} replaced (same id, new topic). ${modified.length} cards modified in total. Guideline was about ${g.retain} / ${g.rewrite} / ${g.replace}.`);
L.push(`- **Pilot:** ${pilotIds.length} pilot cards (spi-001..030), ${pilotModified.length} modified. All frozen.`);
L.push(`- **Intensity (W / D / B / A):** ${TIERS.map((t) => w(tierAfterCount[t])).join(' / ')}, from ${TIERS.map((t) => w(tierBeforeCount[t])).join(' / ')} at HEAD (brief ${TIERS.map((t) => target[t]).join(' / ')}). The bold-or-adventurous share rose from ${pct(tierBeforeCount.B + tierBeforeCount.A, 250)} to ${pct(tierAfterCount.B + tierAfterCount.A, 250)} (brief 60%).`);
L.push(`- **Formats (scenario / choice / NHIE / Hold Breath / Black Box):** ${FORMATS.map((f) => w(fmtAfter[f])).join(' / ')}, from ${FORMATS.map((f) => w(fmtBefore[f])).join(' / ')}.`);
L.push(`- **Spaceship cards:** ${shipAfter.length} of 250 (${pct(shipAfter.length, 250)}), from ${shipBefore.length}. Organic, limit about 10%.`);
L.push('- **Specific concerns:** spi-128, spi-147, spi-170 and spi-188 are resolved (section 7). Every id on the mild and logistical lists is rewritten or replaced.');
L.push('- **Earlier regression failures (resolved):** two treasure-collection regression tests failed at the baseline. Both were resolved in commit \`e896d43\` and are unrelated to the bank (section 10).');
L.push('- **Not Tested:** nothing here was run in a real browser, against a database or with real players.', '');

L.push('## 1. Method and what changed in pass 3', '');
L.push('- **Pass 1** classified all 250 cards (RETAIN / REWRITE / REPLACE) and assigned an intensity tier. **Passes 2a and 2b** wrote the text for spi-031..140 and spi-141..250 (86 cards). **Pass 3** (this document) applied a small approved strengthening to five retained warm-up cards, adjusted one option for adjacency, regenerated the exports and wrote this review.');
L.push('- **Strengthening (approved):** spi-087, spi-112, spi-140, spi-178 and spi-230 were warm-up cards retained in the plan. Each got a targeted rewrite (same id, topic and format) and is now classified REWRITE. That is why the retained count is below the plan\'s 164.');
L.push('- **Tier definitions:** W sensual warm-up; D direct intimate preference; B bold hypothetical or fantasy; A adventurous and revealing. Tiers are editorial classification **outside the bank schema**: no field was added to any card. They are stored per card in `scripts/spicy_refinement_plan.json` (`tierCurrent`, `tierPlanned`) and `scripts/spicy_refinement_changes.json` (`tierBefore`, `tierAfter`, a self-assessment of the finished text).');
L.push('- **Final correction pass (after pass 3):** text-only edits to six cards already REWRITE or REPLACE: spi-037, spi-128, spi-147, spi-149, spi-199 and spi-208. Ids, topics, formats, tiers and the 250 count are unchanged, so every count above still holds. The previous text of each card is kept as `finalPassBefore` in the changes JSON.');
L.push('- **Counts are computed, not copied:** `scripts/spicy_review_report.mjs` extracts the pinned baseline (9addf1b) with `git archive`, imports both banks, diffs card by card, and refuses to write this document if the changes JSON, the topic changes or the logged after-text disagree with the live bank.', '');

L.push('## 2. Classification counts', '');
L.push(row('Decision', 'All 250', 'Pilot spi-001..030', 'spi-031..250 (220)', 'Guideline'), row('---', '---', '---', '---', '---'));
const nonPilot = (list) => list.filter((id) => !pilotIds.includes(id)).length;
L.push(row('RETAIN', `**${retained.length}**`, pilotIds.length, nonPilot(retained), `about ${g.retain}`));
L.push(row('REWRITE', `**${rewrites.length}**`, 0, nonPilot(rewrites), `about ${g.rewrite}`));
L.push(row('REPLACE', `**${replaces.length}**`, 0, nonPilot(replaces), `about ${g.replace}`), '');
L.push(`Against the ${g.retain} / ${g.rewrite} / ${g.replace} guideline the result is ${retained.length - g.retain} retains, ${rewrites.length - g.rewrite >= 0 ? '+' : ''}${rewrites.length - g.rewrite} rewrites and ${replaces.length - g.replace >= 0 ? '+' : ''}${replaces.length - g.replace} replacements. The plan had 164 / 52 / 34; the five pass 3 strengthenings moved five cards from retain to rewrite. The extra edits are deliberate: the cards that moved were logistical, counselling-toned or mild enough that a light polish would not have reached the brief, and the 30 frozen pilot cards cannot move.`, '');

L.push('## 3. Reasons for the significant replacements', '');
L.push(`${replaces.length} cards got a new idea under the same id. The reasons fall into a few groups; the per-card reason is in the table in section 13.`, '');
const groups = [
  ['Mild attraction or flirting prompts', ['spi-034', 'spi-090', 'spi-146', 'spi-179', 'spi-219'], 'Admiration or "what do I notice" questions were replaced with confessions and hypotheticals that carry heat (NHIE on a night that ended in bed, whispering something filthy in a crowd, a walk-in, a voice note).'],
  ['Logistics and procedure', ['spi-039', 'spi-129', 'spi-130', 'spi-149', 'spi-158', 'spi-161', 'spi-182', 'spi-185', 'spi-198', 'spi-225', 'spi-249'], 'Planning, setup, debriefs, clean-up, grooming and turn-taking read as a how-to. Each became a confession, a hypothetical or a desire question in the same family where possible.'],
  ['Relationship-counselling register', ['spi-061', 'spi-068', 'spi-094', 'spi-125', 'spi-171', 'spi-176', 'spi-181', 'spi-201', 'spi-227', 'spi-229'], 'Questions about mismatched appetite, saying not tonight, what improved over the years or what to do with a maybe sounded like therapy. They became bold choices and confessions (a birthday promise, a week with nothing on, the first thing I would take off).'],
  ['Elaborate scenes with little intimacy', ['spi-044', 'spi-100', 'spi-156', 'spi-199', 'spi-208'], 'A long set-up (stranded strangers, a conference, a safe house, an interpreter) led to a character pick or a mild preference. The heat now arrives in the first line, and three of these (spi-044, spi-100, spi-208) became organic spaceship cards.'],
  ['Assumptions and non-intimate cards', ['spi-163', 'spi-170', 'spi-188'], 'The bedroom-visit, toy-ownership and funny-but-not-intimate cards were replaced by ideas answerable by anyone, with no assumed history.'],
];
const covered = new Set(groups.flatMap((x) => x[1]));
L.push(row('Group', 'Ids', 'What changed'), row('---', '---', '---'));
for (const [name, list, what] of groups) L.push(row(name, list.join(', '), what));
const leftover = replaces.filter((id) => !covered.has(id));
if (leftover.length) { console.error(`Replace ids missing from a reason group: ${leftover.join(', ')}`); process.exit(1); }
L.push('', 'Departures from the plan (for example spi-129, spi-179, spi-156) are recorded per card in the changes JSON.', '');

L.push('## 4. Intensity distribution', '');
L.push(row('Tier', 'HEAD', 'Final', 'Brief target', 'Final vs target'), row('---', '---', '---', '---', '---'));
for (const t of TIERS) L.push(row(`${t} (${TIER_NAME[t]})`, w(tierBeforeCount[t]), `**${w(tierAfterCount[t])}**`, target[t], `${tierAfterCount[t] - target[t] >= 0 ? '+' : ''}${tierAfterCount[t] - target[t]}`));
L.push('', `Why the mix is not 25 / 75 / 100 / 50: the 30 frozen pilot cards alone hold ${w(pilotTier.W)} W, ${w(pilotTier.D)} D, ${w(pilotTier.B)} B and ${w(pilotTier.A)} A and cannot be changed, which keeps D high (${tierAfterCount.D} against 75). Many retained D cards are sound direct-preference questions with no fix needed, and replacing them to reach 100 bold cards would have pushed retains well below the guideline. B is ${target.B - tierAfterCount.B} short and A is ${target.A - tierAfterCount.A} short; W is ${target.W - tierAfterCount.W} below target: the pass 3 strengthening moved five warm-ups up, and a few replacements finished a tier below plan. The bold-or-adventurous share is ${pct(tierAfterCount.B + tierAfterCount.A, 250)} against 60%. The plan's own target was 27 / 88 / 88 / 47; tiers of finished cards are the author's self-assessment, and a few came out one tier below plan (noted per card in the changes JSON).`);
L.push('', 'Tiers are editorial classification outside the bank schema. They live in `scripts/spicy_refinement_plan.json` and `scripts/spicy_refinement_changes.json`, never in `js/after_hours/bank/`.', '');

L.push('## 5. Format and spaceship distribution', '');
L.push(row('Format', 'HEAD', 'Final', 'Plan'), row('---', '---', '---', '---'));
for (const f of FORMATS) L.push(row(fmtLabel(f), w(fmtBefore[f]), `**${w(fmtAfter[f])}**`, w(plan.counts.formatPlanned[f])));
L.push('', `Format changes: ${modified.filter((id) => before.get(id).format !== after.get(id).format).length} cards changed format (listed in the changes JSON, \`formatChanges\`). Scenario cards stay at ${fmtAfter.scenario}, above the topic-plan floor of 100.`);
L.push(`Spaceship: ${shipAfter.length} cards (${pct(shipAfter.length, 250)}) by the checker's \`mentionsSpaceship\`: ${shipAfter.join(', ')}. HEAD had ${shipBefore.length}. Each is a genuine ship idea (hot-bunking, comms-only crew, hatch panel, zero gravity, shore leave) that also works without the setting, and the share is well under the 10% limit.`, '');

L.push('## 6. Duplicate and semantic-quality audit', '');
L.push('**Tooling (all run on the final bank; results in section 12):**');
L.push('- `bankDuplicateIssues` (`js/after_hours/dedupe.js`, Jaccard 0.6 on questions and on question-plus-options) reports **0 issues** within Spicy and **0 issues** across all 1,050 cards.');
L.push('- A looser pairwise scan (question overlap at or above 0.30, full-card overlap at or above 0.25) over every pair that includes a modified card found 105 candidate pairs. Almost all are noise: the 21 interest-scale cards share five option lines (spi-128 and spi-147 against the other scale cards), and short questions share only "first", "night" or "would I". No pair is a semantic duplicate.');
L.push('', '**By-eye adjacency notes:**');
L.push('- **spi-179 and pilot spi-009:** acceptable adjacency. spi-009 asks what I would enjoy about watching my partner masturbate; spi-179 asks what I would most like to walk in on, and "Starting without me" is one playful option among four, with a partner who is expecting me. Neither card changed.');
L.push('- **spi-149 and spi-078 / 134 / 190 / 191:** acceptable adjacency. spi-149 is a Yes/No on handing over a whole night; spi-078 picks a temporary rule, spi-134 an instruction, spi-190 asks how I lead in bed, spi-191 scales a role swap. Same family, different questions. spi-181 option 4 ("Total control, mine to direct") also touches the theme and is one option among four.');
L.push('- **spi-171 and spi-181:** one near-duplicate option. spi-171 offers "The thing I have never dared ask for" and spi-181 offered "Whatever I have been too shy to ask for". The newer card, spi-181, now offers "A day in bed with the phones off and nowhere to be". Logged in the changes JSON.');
L.push('- **spi-230 and spi-236:** mirror cards (where my eye goes when my partner dresses, and how I would want to be watched while dressing). Different questions, both reveal something; kept.');
L.push('- **spi-112 and spi-140 / spi-171:** the buttons in spi-112 ("Start on their buttons, slowly") and in spi-140 ("a well-cut suit that I am allowed to unbutton") are different questions; kept.', '');

L.push('## 7. Specific-concern resolutions', '');
L.push('User lists: **mild** = ' + MILD.map((x) => x.slice(4)).join(', ') + '; **logistical** = ' + LOGISTICAL.map((x) => x.slice(4)).join(', ') + '. Plus spi-128 and spi-147 (flagged in pass 1). Every id is REWRITE or REPLACE. Final text is read from the live bank.', '');
L.push(row('Id', 'List', 'Final text', 'How addressed'), row('---', '---', '---', '---'));
for (const id of CONCERN_ORDER) {
  const lists = [MILD.includes(id) ? 'mild' : null, LOGISTICAL.includes(id) ? 'logistical' : null, id === 'spi-128' || id === 'spi-147' ? 'specific' : null].filter(Boolean).join(' + ');
  L.push(row(id, lists, cell(after.get(id)), esc(RESOLUTION[id][1])));
}
L.push('');

L.push('## 8. Remaining editorial concerns', '');
L.push('- **Five frozen mild pilot cards:** spi-020 (preferences-change), spi-021 (who-initiates), spi-022 (familiar-or-different), spi-023 (imagination-or-real) and spi-025 (feeling-desired) are mild preference questions. They are pinned by `tests/unit/after_hours_pilot_bank.test.js` and `pilot.js` is unchanged. Changing them needs your approval and a test change.');
const stillW = ids.filter((id) => tierNow(id) === 'W');
L.push(`- **Retained cards still mild (${stillW.length} warm-ups, all retained):** ${stillW.join(', ')}. Of these, spi-015, 017, 024 and 025 are pilot cards. Warm-ups are intentional at about 25; the mild attraction cards spi-089, spi-091 and spi-200 were kept in the plan.`);
L.push('- **spi-208 premise (resolved in the final correction pass):** the shared-history line and the identical waiting periods were removed. The card is now one night of shore leave after docking, with nothing scheduled.');
L.push('- **spi-199 (sensitive topic, approved in pass 2b without a third person):** a Yes/No Black Box, now "Has something my partner said or done, without meaning to, stuck in my head since we started?" It assumes no established relationship or recent shared intimate experience. It stays between the two players. Confirm you are happy with it.');
L.push(`- **Tier mix:** ${TIERS.map((t) => `${t} ${tierAfterCount[t]}`).join(', ')} against 25 / 75 / 100 / 50 (section 4). Direct is over, bold and adventurous are under.`);
L.push('- **Regression tests:** the two earlier failures are resolved in commit `e896d43` (section 10).');
L.push('- **Not Tested:** the Spicy cards were not read in a browser, on a phone, or played by two people. The preview render was checked with fake-DOM and Node tests only.', '');

L.push('## 9. Thirty-card sample for manual approval', '');
L.push(`${sampleIds.length} cards spanning the intensity range (${TIERS.map((t) => `${SAMPLE[t].length} ${TIER_NAME[t]}`).join(', ')}), mixing every format, including ${sampleIds.filter((id) => shipAfter.includes(id)).length} spaceship cards and ${sampleIds.filter((id) => !chBy.has(id)).length} retained cards. Ids: ${sampleIds.join(', ')}.`, '');
const sampleFormats = count(sampleIds, (id) => after.get(id).format);
L.push(`Formats in the sample: ${FORMATS.map((f) => `${fmtLabel(f)} ${w(sampleFormats[f])}`).join(', ')}. Status: ${['RETAIN', 'REWRITE', 'REPLACE'].map((d) => `${d} ${sampleIds.filter((id) => (chBy.has(id) ? (topicChanged.includes(id) ? 'REPLACE' : 'REWRITE') : 'RETAIN') === d).length}`).join(', ')}.`, '');
for (const t of TIERS) { L.push(`### Sample: ${TIER_NAME[t]} (${SAMPLE[t].length})`, ''); for (const id of SAMPLE[t]) L.push(...block(id)); }

L.push('## 10. Regression failures (resolved)', '');
L.push('Two regression failures recorded at the baseline, both in `tests/unit/treasure_collection.test.js`, are resolved in commit `e896d43` (`test(endings): reconcile treasure regression fixtures with approved ending balance`). Their corrected names and root causes:', '');
L.push('- "computeEnding matches the approved ending-balance table (special moments counted on revealed mission rows), with or without treasure data around". Root cause: the fixture placed the special-moment codes only in the treasure inventory.', '');
L.push('- "endings.js and sql/04_compute_ending.sql pin the approved ending-balance bytes from commit 5caa47b". Root cause: the pins were the pre-balance bytes.', '');
L.push('The baseline review recorded both as failing on a clean checkout of `9addf1b`. This section reports the commit record; the tests were not re-run while generating this document.', '');

L.push('## 11. Files', '');
L.push('- Changed: `js/after_hours/bank/spicy/b01.js`, `b02.js`, `b03.js`, `b04.js` (card text only; ids, topics for REWRITE, schema and `pilot.js` untouched).');
L.push('- Created or rewritten: `docs/AIRLOCK_SPICY_REFINEMENT_REVIEW.md` (this file), `scripts/spicy_refinement_plan.json`, `scripts/spicy_refinement_changes.json`, `scripts/spicy_review_report.mjs`.');
L.push('- Regenerated exports (existing tooling): `docs/AIRLOCK_FULL_QUESTION_BANK.md`, `docs/AIRLOCK_BANK_AUDIT.md`, `docs/AIRLOCK_EXPANSION_REVIEW.md` (seed 20240601). Romantic, Deep and Funny sections are unchanged; only Spicy sections and summary counts differ.', '');

const resultsPath = process.argv[2];
L.push('## 12. Test results', '');
// Section 12 is evidence, not generated data. With a results file, that file replaces it. Without one, the Section 12 already
// in the document is kept verbatim, so regeneration never erases recorded results. Only with neither does a placeholder appear.
const priorDoc = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
const priorSection12 = priorDoc.match(/^## 12\. Test results\n([\s\S]*?)(?=^## 13\. )/m)?.[1]?.trim() || null;
if (resultsPath && existsSync(resultsPath)) L.push(readFileSync(resultsPath, 'utf8').trim(), '');
else if (priorSection12) L.push(priorSection12, '');
else L.push('(results file not supplied)', '');

L.push('## 13. Before and after: every modified card', '');
L.push(`${modified.length} rows (${rewrites.length} REWRITE, ${replaces.length} REPLACE), generated from the changes JSON and checked against the live bank and the baseline. "Before" is HEAD text. Tier is HEAD tier to final tier (editorial). Scale cards show "(interest scale)" instead of the five scale lines.`, '');
L.push(row('Id', 'Topic', 'Format', 'Decision', 'Tier', 'Before', 'After', 'Reason'), row('---', '---', '---', '---', '---', '---', '---', '---'));
for (const id of modified) {
  const c = chBy.get(id);
  const topic = c.topicBefore === c.topicAfter ? c.topicAfter.replace(/^spi\./, '') : `${c.topicBefore.replace(/^spi\./, '')} -> ${c.topicAfter.replace(/^spi\./, '')}`;
  const fmt = c.formatBefore === c.formatAfter ? fmtLabel(c.formatAfter) : `${fmtLabel(c.formatBefore)} -> ${fmtLabel(c.formatAfter)}`;
  L.push(row(id, esc(topic), fmt, c.decision, `${c.tierBefore} -> ${c.tierAfter}`, rawCell(c.before), rawCell(c.after), esc(reasonOf(id))));
}
L.push('');
L.push('### Retained cards', '');
L.push(`${retained.length} cards are byte-identical to HEAD (${retained.filter((id) => pilotIds.includes(id)).length} pilot and ${nonPilot(retained)} new): ${retained.join(', ')}.`, '');

writeFileSync(OUT, `${L.join('\n').trimEnd()}\n`);
console.log(`Wrote ${OUT}`);
console.log(JSON.stringify({ retained: retained.length, rewrites: rewrites.length, replaces: replaces.length, tiers: tierAfterCount, formats: fmtAfter, ship: shipAfter.length, sample: sampleIds.length }));
