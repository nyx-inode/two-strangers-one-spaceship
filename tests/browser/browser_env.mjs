// Shared environment and safeguards for the browser acceptance tools (dev-only; not shipped to the browser).
// Every path is derived from this repository or from environment variables. Nothing here prints a credential.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

export const REPO = fileURLToPath(new URL('../../', import.meta.url));
export const APPROVED_HOST = 'dqzzmdwimuwdtpfpwhcp.supabase.co';
export const APP_URL = process.env.AIRLOCK_APP_URL || 'http://127.0.0.1:8787/';
export const EVIDENCE_DIR = process.env.AIRLOCK_EVIDENCE_DIR || join(tmpdir(), 'airlock-evidence');

/** require() anchored in the isolated tools directory (playwright-core, pg). Set AIRLOCK_TOOLS_DIR. */
export function toolRequire() {
  const dir = process.env.AIRLOCK_TOOLS_DIR;
  if (!dir) throw new Error('Set AIRLOCK_TOOLS_DIR to the isolated tools directory (see tests/browser/README.md).');
  return createRequire(join(dir, 'package.json'));
}

/** The repository's own supabase-js (devDependency). */
export function repoRequire() {
  return createRequire(join(REPO, 'package.json'));
}

/**
 * Reads the public URL and anon key from the git-ignored config.js and refuses any host other than the approved disposable
 * project. Returns the values to the caller only; they are never logged.
 */
export function approvedPublicConfig() {
  const text = readFileSync(join(REPO, 'config.js'), 'utf8');
  const url = text.match(/SUPABASE_URL\s*=\s*["']([^"']+)["']/)?.[1];
  const anon = text.match(/SUPABASE_ANON_KEY\s*=\s*["']([^"']+)["']/)?.[1];
  if (!url || !anon) throw new Error('config.js is missing SUPABASE_URL or SUPABASE_ANON_KEY');
  if (new URL(url).hostname !== APPROVED_HOST) throw new Error('refusing: configured host is not the approved disposable project');
  return { url, anon };
}

/** Evidence rows: pass (true), fail (false), not tested (null). Not tested is never counted as a pass. */
export function makeRecorder() {
  const rows = [];
  const record = (id, label, ok, evidence = '') => {
    const value = ok === null ? null : Boolean(ok);
    rows.push({ id, label, ok: value, evidence: String(evidence) });
    const word = value === null ? 'NOT TESTED' : value ? 'PASS' : 'FAIL';
    console.error(id, word, label, '|', String(evidence).slice(0, 200));
  };
  return { rows, record };
}
