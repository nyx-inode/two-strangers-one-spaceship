// DEEP bank: the category's public module. Cards live in batch modules under ./deep/ and are composed here.
// pilot.js holds dep-001..dep-030 (approved text, never edited in place). New batches continue the ids (dep-031...) in
// b01.js, b02.js, ... Add each batch to the list below; collectBatches() sorts by id and ../index.js validates the result.
import { collectBatches } from './batches.js';
import { DEEP_PILOT } from './deep/pilot.js';
import { DEEP_B01 } from './deep/b01.js';
import { DEEP_B02 } from './deep/b02.js';
import { DEEP_B03 } from './deep/b03.js';
import { DEEP_B04 } from './deep/b04.js';
export const DEEP_BATCHES = Object.freeze([DEEP_PILOT, DEEP_B01, DEEP_B02, DEEP_B03, DEEP_B04]);
export const DEEP = collectBatches(DEEP_BATCHES);
