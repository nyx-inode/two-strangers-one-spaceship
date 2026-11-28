// FUNNY bank: the category's public module. Cards live in batch modules under ./funny/ and are composed here.
// pilot.js holds fun-001..fun-030 (approved text, never edited in place). New batches continue the ids (fun-031...) in
// b01.js, b02.js, ... Add each batch to the list below; collectBatches() sorts by id and ../index.js validates the result.
import { collectBatches } from './batches.js';
import { FUNNY_PILOT } from './funny/pilot.js';
import { FUNNY_B01 } from './funny/b01.js';
import { FUNNY_B02 } from './funny/b02.js';
import { FUNNY_B03 } from './funny/b03.js';
import { FUNNY_B04 } from './funny/b04.js';
import { FUNNY_B05 } from './funny/b05.js';
export const FUNNY_BATCHES = Object.freeze([FUNNY_PILOT, FUNNY_B01, FUNNY_B02, FUNNY_B03, FUNNY_B04, FUNNY_B05]);
export const FUNNY = collectBatches(FUNNY_BATCHES);
