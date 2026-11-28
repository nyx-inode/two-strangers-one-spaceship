// Dev-only: writes the authored AIRLOCK bank as a readable Markdown document. No network, no dependencies.
// Run: node scripts/export_pilot.mjs   (writes docs/AIRLOCK_PILOT_QUESTIONS.md)
import { writeFileSync } from 'node:fs';
import { BANK, BANK_ISSUES } from '../js/after_hours/bank/index.js';
import { pilotMarkdown } from '../js/after_hours/preview_review.js';
if (BANK_ISSUES.length) {
  console.error(`Bank has ${BANK_ISSUES.length} issue(s):\n${BANK_ISSUES.join('\n')}`);
  process.exitCode = 1;
}
const target = new URL('../docs/AIRLOCK_PILOT_QUESTIONS.md', import.meta.url);
writeFileSync(target, pilotMarkdown(BANK));
console.log(`Wrote ${target.pathname}`);
