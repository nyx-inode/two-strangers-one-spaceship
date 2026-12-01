// Environment for the isolated local PostgreSQL harnesses (dev-only; not shipped to the browser).
// Connects only to 127.0.0.1 on AIRLOCK_LOCAL_PG_PORT. Never point these tools at a remote project.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

export const REPO = fileURLToPath(new URL('../../', import.meta.url));
export const TOOLS_DIR = process.env.AIRLOCK_TOOLS_DIR || '';
export const PG_PORT = Number(process.env.AIRLOCK_LOCAL_PG_PORT || 54329);
export const PG_HOST = '127.0.0.1';

/** require() anchored in the isolated tools directory, where `pg` is installed. Set AIRLOCK_TOOLS_DIR. */
export function toolRequire() {
  if (!TOOLS_DIR) throw new Error('Set AIRLOCK_TOOLS_DIR to the isolated tools directory (see tests/local-db/README.md).');
  return createRequire(join(TOOLS_DIR, 'package.json'));
}

/** Where scratch evidence (logs, JSON results) is written. Never inside the repository. */
export const EVIDENCE_DIR = process.env.AIRLOCK_EVIDENCE_DIR || join(tmpdir(), 'airlock-evidence');
