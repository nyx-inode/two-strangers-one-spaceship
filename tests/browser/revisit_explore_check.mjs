// Browser check for the revisit Look Around layout and the cockpit-news nudge (approved disposable project only; see README.md).
// Creates one completed room through the RPCs, then opens the revisit explore route in headless Chrome at 1440 and 390 px. It checks
// that the explore pane fills the viewport and that the revisit view does not show the cockpit "news" line. Screenshots are saved.
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { approvedPublicConfig, repoRequire, toolRequire, makeRecorder, APP_URL, EVIDENCE_DIR } from './browser_env.mjs';

const { createClient } = repoRequire()('@supabase/supabase-js');
const { chromium } = toolRequire()('playwright-core');
const cfg = approvedPublicConfig(); // throws unless the approved disposable project is configured
const storageKey = `sb-${new URL(cfg.url).hostname.split('.')[0]}-auth-token`;
const { rows, record } = makeRecorder();
const EVID = join(EVIDENCE_DIR, 'revisit-explore');
mkdirSync(EVID, { recursive: true });
const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
const must = (result, label) => { if (result.error) throw new Error(`${label}: ${result.error.message}`); return result.data; };

const captain = createClient(cfg.url, cfg.anon, options);
const copilot = createClient(cfg.url, cfg.anon, options);
const capAuth = await captain.auth.signInAnonymously();
const copAuth = await copilot.auth.signInAnonymously();
if (capAuth.error || copAuth.error) throw new Error('anonymous sign-in failed');
const created = must(await captain.rpc('create_room'), 'create_room');
must(await copilot.rpc('join_room', { p_token: created[0].invite_token }), 'join_room');
const roomId = created[0].room_id;
for (let m = 1; m <= 5; m += 1) {
  must(await captain.rpc('submit_decision', { p_room_id: roomId, p_mission_number: m, p_choice: 0 }), `captain m${m}`);
  must(await copilot.rpc('submit_decision', { p_room_id: roomId, p_mission_number: m, p_choice: 0 }), `copilot m${m}`);
  if (m < 5) must(await captain.rpc('advance_mission', { p_room_id: roomId, p_expected_mission: m }), `advance ${m}`);
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const width of [1440, 390]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    await ctx.addInitScript(([key, value]) => { try { if (!localStorage.getItem(key)) localStorage.setItem(key, value); } catch { /* about:blank */ } },
      [storageKey, JSON.stringify(capAuth.data.session)]);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('about:blank');
    await page.goto(`${APP_URL}#/room/${roomId}/explore/2`, { waitUntil: 'load', timeout: 60000 });
    await page.locator('#explore-scroll').waitFor({ state: 'visible', timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const box = await page.locator('.explore').first().boundingBox().catch(() => null);
    const vp = page.viewportSize();
    const fills = Boolean(box) && box.width >= vp.width - 2 && box.height >= vp.height * 0.9;
    record(`V${width}.1`, `${width}px: explore pane fills the viewport`, fills, box ? `${Math.round(box.width)}x${Math.round(box.height)} in ${vp.width}x${vp.height}` : 'no pane');
    const news = await page.getByText('The ship has news', { exact: false }).count();
    record(`V${width}.2`, `${width}px: no cockpit news line on the revisit route`, news === 0, `matches=${news}`);
    await page.screenshot({ path: join(EVID, `explore-${width}.png`) });
    record(`V${width}.3`, `${width}px: no page errors`, errors.length === 0, errors.slice(0, 2).join(' | ') || 'none');
    await ctx.close();
  }
} finally {
  await browser.close();
}
console.log(`room prefix ${String(roomId).slice(0, 8)}`);
const failed = rows.filter((r) => r.ok !== true);
console.log(`revisit explore check: ${rows.length - failed.length}/${rows.length} pass`);
process.exit(failed.length ? 1 : 0);
