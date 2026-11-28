// Dev-only artwork baseline (SD-14 Phase 1). No dependencies.
//   node scripts/artwork_baseline.mjs            write docs/ELYSIUM_ARTWORK_BASELINE.json
//   node scripts/artwork_baseline.mjs --verify   compare the working tree with the JSON and with git commit BASE_COMMIT
// Hashes: sha256 of every file under assets/ (except .DS_Store), and sha256 of the serialised SVG markup produced by every
// treasure art builder in js/art/treasure_art.js (rendered through a tiny fake document, so no browser is needed).
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'docs', 'ELYSIUM_ARTWORK_BASELINE.json');
export const BASE_COMMIT = '7521efd';
export const TICKET_PATH = 'assets/Artwork relics/ElysiumTicket.png';
export const TICKET_SHA256 = '2a73acb26e3d3cc775750b8b707784e4edf7d384db32fe4bc666ae69bb3fc5fc';
const sha = (buf) => createHash('sha256').update(buf).digest('hex');

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    if (name === '.DS_Store') continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}
const git = (args) => execFileSync('git', args, { cwd: ROOT, maxBuffer: 1 << 28 });
const trackedSet = () => new Set(git(['ls-files', '-z', 'assets']).toString('utf8').split('\0').filter(Boolean));

// ---- Fake document: just enough for js/svg.js ----------------------------------------------------------------------------
class N {
  constructor(tag) { this.tag = tag; this.attrs = []; this.kids = []; this.text = ''; }
  setAttribute(k, v) { this.attrs.push([k, String(v)]); }
  append(...c) { this.kids.push(...c); }
  set textContent(t) { this.text = String(t); }
}
const fakeDoc = { createElementNS: (_ns, tag) => new N(tag) };
const serialise = (n) => `<${n.tag}${n.attrs.map(([k, v]) => ` ${k}="${v}"`).join('')}>${n.text}${n.kids.map(serialise).join('')}</${n.tag}>`;

async function artMarkup() {
  const art = await import(pathToFileURL(join(ROOT, 'js/art/treasure_art.js')).href);
  const { TREASURES } = await import(pathToFileURL(join(ROOT, 'js/content/treasures.js')).href);
  const codes = [...TREASURES.map((t) => t.code), 'cap_mushroom', 'vine_bulb', 'glow_pebble'];
  const out = {};
  for (const code of codes) {
    out[`buildTreasureArt:${code}`] = sha(serialise(art.buildTreasureArt(code, 'baseline', fakeDoc)));
    out[`buildTreasureSprite:${code}`] = sha(serialise(art.buildTreasureSprite(code, 'baseline', fakeDoc)));
  }
  out.buildChestEmblem = sha(serialise(art.buildChestEmblem(fakeDoc)));
  return out;
}

async function compute() {
  const tracked = trackedSet();
  const files = {};
  for (const full of walk(join(ROOT, 'assets'))) {
    const rel = relative(ROOT, full).split('\\').join('/');
    files[rel] = { sha256: sha(readFileSync(full)), bytes: statSync(full).size, tracked: tracked.has(rel) };
  }
  return { baseCommit: BASE_COMMIT, ticket: { path: TICKET_PATH, sha256: TICKET_SHA256 }, files, svgBuilders: await artMarkup() };
}

const mode = process.argv.includes('--verify') ? 'verify' : 'write';
const now = await compute();
if (mode === 'write') {
  if (now.files[TICKET_PATH]?.sha256 !== TICKET_SHA256) { console.error('ElysiumTicket.png does not match the recorded sha256'); process.exit(1); }
  writeFileSync(OUT, `${JSON.stringify(now, null, 2)}\n`);
  console.log(`wrote ${relative(ROOT, OUT)}: ${Object.keys(now.files).length} files, ${Object.keys(now.svgBuilders).length} svg builders`);
} else {
  const saved = JSON.parse(readFileSync(OUT, 'utf8'));
  const problems = [];
  for (const [p, f] of Object.entries(saved.files)) {
    if (!existsSync(join(ROOT, p))) { problems.push(`missing: ${p}`); continue; }
    if (now.files[p].sha256 !== f.sha256) problems.push(`changed vs JSON: ${p}`);
  }
  for (const p of Object.keys(now.files)) if (!saved.files[p]) problems.push(`new file not in JSON: ${p}`);
  for (const [k, h] of Object.entries(saved.svgBuilders)) if (now.svgBuilders[k] !== h) problems.push(`svg markup changed: ${k}`);
  for (const [p, f] of Object.entries(now.files)) {
    if (!f.tracked) continue;
    let base = null;
    try { base = sha(git(['show', `${BASE_COMMIT}:${p}`])); } catch { problems.push(`not in ${BASE_COMMIT}: ${p}`); continue; }
    if (base !== f.sha256) problems.push(`differs from ${BASE_COMMIT}: ${p}`);
  }
  if (now.files[TICKET_PATH]?.sha256 !== TICKET_SHA256) problems.push('ElysiumTicket.png sha256 mismatch');
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  console.log(`verified: ${Object.keys(saved.files).length} files and ${Object.keys(saved.svgBuilders).length} svg builders match the JSON and ${BASE_COMMIT}`);
}
