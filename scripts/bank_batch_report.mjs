// Dev-only review helper: prints only the cards added after a given id, so a batch can be read quickly.
// Run: node scripts/bank_batch_report.mjs --since rom-030 [--since dep-030 ...]
//      node scripts/bank_batch_report.mjs --since 30        (every category, cards after number 30)
import { BANK, CATEGORY_IDS } from '../js/after_hours/bank/index.js';
import { idNumber } from '../js/after_hours/bank/batches.js';
import { ENTRY_PREFIX } from '../js/after_hours/validate.js';

/** `rom-030` -> { romantic: 30 }; a bare number applies to all four categories. Throws on anything else. */
export function sinceMap(values) {
  const since = {};
  for (const raw of values.flatMap((value) => String(value).split(','))) {
    const value = raw.trim();
    if (!value) continue;
    if (/^\d+$/.test(value)) { for (const category of CATEGORY_IDS) since[category] = Number(value); continue; }
    const match = /^([a-z]{3})-(\d{3,4})$/.exec(value);
    const category = match && CATEGORY_IDS.find((id) => ENTRY_PREFIX[id] === match[1]);
    if (!category) throw new Error(`Not a card id or number: ${value}`);
    since[category] = Number(match[2]);
  }
  return since;
}
/** Cards with a number above the given id, per category. Categories without a `since` value return []. */
export function batchCards(bank = BANK, since = {}) {
  return Object.fromEntries(CATEGORY_IDS.map((category) => [category, category in since ? (bank[category] || []).filter((entry) => idNumber(entry.id) > since[category]) : []]));
}
export function formatBatch(cards) {
  const lines = [];
  for (const category of CATEGORY_IDS) {
    if (cards[category].length === 0) continue;
    lines.push(`## ${category} (${cards[category].length} cards)`, '');
    for (const entry of cards[category]) {
      lines.push(`${entry.id} [${entry.format}] family ${entry.family}, topic ${entry.topic}`);
      if (entry.title) lines.push(`  Title: ${entry.title}`);
      if (entry.description) lines.push(`  ${entry.description}`);
      lines.push(`  Q: ${entry.question}`);
      entry.options.forEach((option, index) => lines.push(`   ${index + 1}. ${option}`));
      if (entry.starter) lines.push(`  Starter: ${entry.starter}`);
      lines.push('');
    }
  }
  return lines.length ? lines.join('\n') : 'No cards after the given id(s).';
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const args = process.argv.slice(2);
  const values = args.flatMap((arg, index) => (args[index - 1] === '--since' ? [arg] : []));
  if (values.length === 0) { console.error('Usage: node scripts/bank_batch_report.mjs --since <id|number> [--since <id> ...]'); process.exitCode = 2; }
  else console.log(formatBatch(batchCards(BANK, sinceMap(values))));
}
