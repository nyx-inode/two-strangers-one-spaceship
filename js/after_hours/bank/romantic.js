// ROMANTIC bank: the category's public module. Cards live in batch modules under ./romantic/ and are composed here.
// pilot.js holds rom-001..rom-030 (approved text, never edited in place). New batches continue the ids (rom-031...) in
// b01.js, b02.js, ... Add each batch to the list below; collectBatches() sorts by id and ../index.js validates the result.
import { collectBatches } from './batches.js';
import { ROMANTIC_PILOT } from './romantic/pilot.js';
import { ROMANTIC_B01 } from './romantic/b01.js';
import { ROMANTIC_B02 } from './romantic/b02.js';
import { ROMANTIC_B03 } from './romantic/b03.js';
import { ROMANTIC_B04 } from './romantic/b04.js';
export const ROMANTIC_BATCHES = Object.freeze([ROMANTIC_PILOT, ROMANTIC_B01, ROMANTIC_B02, ROMANTIC_B03, ROMANTIC_B04]);
export const ROMANTIC = collectBatches(ROMANTIC_BATCHES);
