// SPICY 18+ bank: the category's public module. Cards live in batch modules under ./spicy/ and are composed here.
// pilot.js holds spi-001..spi-030 (approved text, never edited in place). New batches continue the ids (spi-031...) in
// b01.js, b02.js, ... Add each batch to the list below; collectBatches() sorts by id and ../index.js validates the result.
import { collectBatches } from './batches.js';
import { SPICY_PILOT } from './spicy/pilot.js';
import { SPICY_B01 } from './spicy/b01.js';
import { SPICY_B02 } from './spicy/b02.js';
import { SPICY_B03 } from './spicy/b03.js';
import { SPICY_B04 } from './spicy/b04.js';
export const SPICY_BATCHES = Object.freeze([SPICY_PILOT, SPICY_B01, SPICY_B02, SPICY_B03, SPICY_B04]);
export const SPICY = collectBatches(SPICY_BATCHES);
