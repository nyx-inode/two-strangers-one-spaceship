// Builds the GitHub Pages artifact: runtime files only, plus a generated config.js for the production Supabase project.
// Dev-only (not shipped). Reads SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY from the environment. Never prints their values.
// Usage: SUPABASE_URL=... SUPABASE_PUBLISHABLE_KEY=... node scripts/build_pages_site.mjs <outDir outside the repository>
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DISPOSABLE_HOST = 'dqzzmdwimuwdtpfpwhcp.supabase.co';
const RUNTIME = ['index.html', 'css', 'js', 'assets'];        // the only entries published
const EXPECTED_TOP_LEVEL = ['assets', 'config.js', 'css', 'index.html', 'js'];
const FORBIDDEN = /service_role|sb_secret_|-----BEGIN [A-Z ]*PRIVATE KEY-----/;

function fail(message) {
  console.error(`::error::${message}`);   // messages name the rule only, never the value
  process.exit(1);
}

// ---- 1. Output location -------------------------------------------------------------------------------------------
const argOut = process.argv[2];
if (!argOut) fail('usage: node scripts/build_pages_site.mjs <outDir>');
const OUT = resolve(argOut);
if (OUT === REPO || OUT.startsWith(REPO + sep)) fail('output directory must be outside the repository');

// ---- 2. Configuration validation ----------------------------------------------------------------------------------
const url = process.env.SUPABASE_URL ?? '';
const key = process.env.SUPABASE_PUBLISHABLE_KEY ?? '';
if (url === '') fail('SUPABASE_URL is not set');
if (key === '') fail('SUPABASE_PUBLISHABLE_KEY is not set');

let parsed;
try { parsed = new URL(url); } catch { fail('SUPABASE_URL is not a valid URL'); }
if (parsed.protocol !== 'https:') fail('SUPABASE_URL must use https');
if (parsed.username || parsed.password) fail('SUPABASE_URL must not contain credentials');
if (parsed.port || parsed.search || parsed.hash || (parsed.pathname !== '/' && parsed.pathname !== '')) {
  fail('SUPABASE_URL must be the bare project origin');
}
if (!/^[a-z0-9]{20}\.supabase\.co$/.test(parsed.hostname)) fail('SUPABASE_URL must be a Supabase project host');
if (parsed.hostname === DISPOSABLE_HOST) fail('SUPABASE_URL is the disposable testing project; production is required');

if (/service_role|sb_secret_/i.test(key)) fail('SUPABASE_PUBLISHABLE_KEY is a secret or service-role credential; refusing');
if (!/^sb_publishable_[A-Za-z0-9_-]{16,}$/.test(key)) fail('SUPABASE_PUBLISHABLE_KEY must be a publishable key (sb_publishable_...)');

// ---- 3. Export names must match the consumer (js/api.js reads config.SUPABASE_URL and config.SUPABASE_ANON_KEY) ----
const apiSource = readFileSync(join(REPO, 'js', 'api.js'), 'utf8');
for (const name of ['SUPABASE_URL', 'SUPABASE_ANON_KEY']) {
  if (!apiSource.includes(`config.${name}`)) fail(`js/api.js no longer reads config.${name}; update the generator`);
}

// ---- 4. Build ---------------------------------------------------------------------------------------------------
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const entry of RUNTIME) {
  cpSync(join(REPO, entry), join(OUT, entry), {
    recursive: true,
    // skip dotfiles such as .DS_Store; names (including the trailing-space folder) are copied unchanged
    filter: (source) => !basename(source).startsWith('.'),
  });
}
// JSON.stringify yields a correctly escaped JavaScript string literal for each validated value.
const config = `export const SUPABASE_URL = ${JSON.stringify(url)};\n` +
  `export const SUPABASE_ANON_KEY = ${JSON.stringify(key)};\n`;
writeFileSync(join(OUT, 'config.js'), config);

// ---- 5. Post-build checks -----------------------------------------------------------------------------------------
function walk(root, base = root, into = []) {
  for (const name of readdirSync(root)) {
    const full = join(root, name);
    if (statSync(full).isDirectory()) walk(full, base, into);
    else into.push({ rel: full.slice(base.length + 1), full, size: statSync(full).size });
  }
  return into;
}
const built = walk(OUT);
const topLevel = [...new Set(built.map((f) => f.rel.split(sep)[0]))].sort();
if (JSON.stringify(topLevel) !== JSON.stringify(EXPECTED_TOP_LEVEL)) fail(`unexpected top-level entries: ${topLevel.join(', ')}`);
for (const file of built) {
  const text = readFileSync(file.full, 'utf8');
  if (FORBIDDEN.test(text)) fail(`forbidden key material found in ${file.rel}`);
  if (text.includes(DISPOSABLE_HOST)) fail(`the disposable testing host appears in ${file.rel}`);
}
// Every runtime file must match its source byte for byte (SHA-256), so asset names and contents are preserved exactly.
const digest = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');
for (const entry of RUNTIME) {
  const sourceRoot = join(REPO, entry);
  if (!statSync(sourceRoot).isDirectory()) {
    if (digest(sourceRoot) !== digest(join(OUT, entry))) fail(`${entry} differs from the source`);
    continue;
  }
  const source = walk(sourceRoot, sourceRoot).filter((f) => !basename(f.rel).startsWith('.'));
  const copy = new Map(walk(join(OUT, entry), join(OUT, entry)).map((f) => [f.rel, f.full]));
  for (const f of source) {
    if (!copy.has(f.rel)) fail(`${entry}/${f.rel} is missing from the artifact`);
    if (digest(f.full) !== digest(copy.get(f.rel))) fail(`${entry}/${f.rel} differs from the source`);
  }
  if (copy.size !== source.length) fail(`${entry} contains a different number of files than the source`);
}

const byTop = {};
for (const f of built) { const t = f.rel.split(sep)[0]; byTop[t] = (byTop[t] || 0) + 1; }
console.log('artifact: ' + Object.entries(byTop).map(([k, v]) => `${k} ${v} files`).join(', '));
console.log(`artifact total: ${built.length} files, ${built.reduce((n, f) => n + f.size, 0)} bytes`);
console.log('configuration: validated; values not printed');
