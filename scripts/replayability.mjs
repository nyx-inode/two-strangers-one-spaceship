// Dev-only replayability report for the authored AIRLOCK bank. No network, no dependencies.
// Run: node scripts/replayability.mjs
// It reports what the bank actually contains and how selection behaves over simulated sessions. It makes no claim about
// "possible unique questions": the number of authored base questions is the number of questions.
import { BANK, CATEGORY_IDS, ENTRY_BY_ID } from '../js/after_hours/bank/index.js';
import { TOPIC_WINDOW, bankDuplicateIssues, idOfFingerprint, normalizeText, optionSetKey } from '../js/after_hours/dedupe.js';
import { generate } from '../js/after_hours/generator.js';
export const SIMULATED_SESSIONS = 100;
/** One simulated room: ask until exhausted. Returns the asked entries in order and the round at which exhaustion was reported. */
export function simulateSession(seed, category) {
  const history = [];
  const asked = [];
  let exhaustedAt = null;
  for (let round = 1; round <= BANK[category].length + 1; round += 1) {
    const item = generate(seed, round, category, 0, history);
    if (item.exhausted) { exhaustedAt = round; break; }
    history.push(item.fingerprint);
    asked.push(ENTRY_BY_ID.get(idOfFingerprint(item.fingerprint)));
  }
  return { asked, exhaustedAt };
}
export function replayabilityReport(sessions = SIMULATED_SESSIONS) {
  const report = {};
  for (const category of CATEGORY_IDS) {
    const entries = BANK[category];
    const formats = {};
    for (const entry of entries) formats[entry.format] = (formats[entry.format] || 0) + 1;
    const optionGroups = new Map();
    for (const entry of entries.filter((item) => item.format !== 'nhie')) {
      const key = optionSetKey(entry.options);
      optionGroups.set(key, (optionGroups.get(key) || 0) + 1);
    }
    const issues = bankDuplicateIssues(entries);
    let topicRepeats = 0; let picks = 0; let idRepeats = 0; let exhaustedAt = null;
    for (let seed = 1; seed <= sessions; seed += 1) {
      const run = simulateSession(`sim-${seed}`, category);
      exhaustedAt = run.exhaustedAt;
      idRepeats += run.asked.length - new Set(run.asked.map((entry) => entry.id)).size;
      run.asked.forEach((entry, index) => {
        picks += 1;
        if (run.asked.slice(Math.max(0, index - TOPIC_WINDOW), index).some((earlier) => earlier.topic === entry.topic)) topicRepeats += 1;
      });
    }
    report[category] = {
      authoredBaseQuestions: entries.length,
      distinctTopics: new Set(entries.map((entry) => entry.topic)).size,
      distinctFamilies: new Set(entries.map((entry) => entry.family)).size,
      scenarioCards: formats.scenario || 0,
      formats,
      simulatedSessions: sessions,
      topicRepeatsWithinWindow: { repeats: topicRepeats, picks, rate: picks ? Number((topicRepeats / picks).toFixed(3)) : 0, window: TOPIC_WINDOW },
      baseQuestionRepeatsInSession: idRepeats,
      identicalAnswerSetGroups: [...optionGroups.values()].filter((count) => count > 1).length,
      exactDuplicateQuestions: new Set(entries.map((entry) => normalizeText(entry.question))).size === entries.length ? 0 : entries.length - new Set(entries.map((entry) => normalizeText(entry.question))).size,
      semanticDuplicateIssues: issues.filter((issue) => issue.includes('semantically close') || issue.includes('same answer set')).length,
      exhaustionRound: exhaustedAt,
    };
  }
  return report;
}
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  console.log(JSON.stringify(replayabilityReport(), null, 2));
}
