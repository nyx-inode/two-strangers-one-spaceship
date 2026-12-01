# AIRLOCK browser acceptance tools

Dev-only Playwright scripts for a two-player AIRLOCK run in headless Chrome against the approved disposable Supabase project. They are not shipped to the browser and add no production dependency.

| File | What it does |
| --- | --- |
| `browser_env.mjs` | Shared paths, env vars, the approved-host guard (`approvedPublicConfig()` throws for any other host), `makeRecorder()` (PASS / FAIL / NOT TESTED rows). |
| `browser_acceptance.mjs` | Two-profile flow: room creation, join, private decisions, reveal, log, refresh through the Quarters gate, and cleanup steps. |
| `formats_acceptance.mjs` | Deterministic Read More and Black Box checks (see below). |

## Approved-target safeguards

- `approvedPublicConfig()` reads `config.js` (git-ignored) and refuses any host except the approved disposable project. Values are never printed.
- Only the public anon key is used. No service-role key, JWT or credential is read or written to the evidence files.
- Each browser context has its own storage. The two players are two real anonymous sessions created by the real RPCs.
- The app is served on a local static port. Nothing is deployed.

## Install (isolated, outside the repo)

```sh
export AIRLOCK_TOOLS_DIR="$HOME/airlock-tools"
mkdir -p "$AIRLOCK_TOOLS_DIR" && cd "$AIRLOCK_TOOLS_DIR"
npm init -y >/dev/null
npm install playwright-core@1.65.1 pg@^8.23.1
```

No browser download is needed. The scripts launch the existing Google Chrome through `channel: 'chrome'`. Recorded Chrome: 158.0.8127.88.

Repository `supabase-js` (devDependency) resolves to 2.119.2 for Node tooling. The browser loads 2.45.4 from the CDN import map in `index.html`.

## Serve the app

```sh
cd /path/to/two-strangers-one-spaceship
python3 -m http.server 8787 --bind 127.0.0.1
```

Set `AIRLOCK_APP_URL` if the port differs (default `http://127.0.0.1:8787/`).

## Run

```sh
export AIRLOCK_TOOLS_DIR="$HOME/airlock-tools"
export AIRLOCK_APP_URL="http://127.0.0.1:8787/"
export AIRLOCK_EVIDENCE_DIR="$(mktemp -d)/airlock-evidence"

node tests/browser/formats_acceptance.mjs
node tests/browser/browser_acceptance.mjs
```

Exit 0 means every recorded row passed. Rows marked NOT TESTED are reported separately and are not counted as passes. Screenshots and `formats-results.json` are written to `AIRLOCK_EVIDENCE_DIR`.

## Deterministic format fixture

`formats_acceptance.mjs` needs round 1 at Spicy 18+ to be Black Box or a long scenario card. The production generator is pure, and the seed comes from the server. The harness searches for a session seed where `generate()` predicts that format, and it does not open any round during the search. It does not force the bank, the seed, or the weights, and it does not use a preview route or insert answers directly.

Cost: the search needed about 24 and 13 start/end session pairs in the successful runs. A run that found no Black Box in 90 attempts led to a bound of 200 attempts. Each pair leaves a session that the harness ends through `end_after_hours`.

## Recorded results (AIRLOCK 12.5 closure)

- `formats_acceptance.mjs`: 19/19 pass, exit 0, 0 page errors. Read More RM1–RM7 pass. Black Box BB1–BB8 pass (found after 13 sessions).
- `browser_acceptance.mjs` (earlier run): 39 pass, 1 NOT TESTED (E2), exit 0.

## Not tested here

Safari, Firefox, real touch devices, real GPU rendering, and audible audio. Browser evidence is headless Chrome only.

## Fixtures and cleanup

Each run creates disposable rooms and anonymous users in the approved project. Sessions are ended through the normal `end_after_hours` RPC after evidence capture. There is no bulk deletion in these tools. One session from an early crashed run cannot be ended from its original context and will expire after 24 hours. Any broader cleanup needs owner approval.
