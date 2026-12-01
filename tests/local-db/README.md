# AIRLOCK local database harnesses

Dev-only tools that run AIRLOCK SQL on an isolated PostgreSQL 17 cluster on `127.0.0.1`. They never connect to a remote project. Nothing here is shipped to the browser, and nothing here is a production dependency.

| File | What it does |
| --- | --- |
| `env.mjs` | Reads the environment variables below. Sets the repo path from the file location. |
| `lib.mjs` | Connection helpers (admin, per-role transactions that set `request.jwt.claim.sub`, and repo SQL runner). |
| `setup.mjs` | Builds `airlock_test`: Supabase-compatible scaffold (roles, `extensions`, `auth.uid()`, `supabase_realtime`), then `sql/01`–`04`, `seed_outcomes`, `06`, `07`. Argument `with-airlock` also applies `sql/05`. |
| `make_base.mjs` | Applies `sql/05` to `airlock_test` and copies it to the database named in its argument (used as `airlock_base`). |
| `migration_check.mjs` | Migration runtime checks A–D: fresh migration, legacy cleanup, replay refusal, partial state. Creates `legacy_fresh`. |
| `concurrency_check.mjs` | Controlled concurrency: holds a session row lock, confirms the second request waits on `Lock` (`pg_blocking_pids`), then commits. Uses `legacy_fresh` as template. |
| `purge_check.mjs` | Expiry and purge checks (NT-1). Uses `legacy_fresh` as template. |

## Approved-target safeguards

- Every connection uses `PG_HOST = 127.0.0.1` and the port from `AIRLOCK_LOCAL_PG_PORT`. There is no remote host option.
- Harness databases are named `airlock_*`, `legacy_fresh`, `conc_test`, `purge_test`. Do not point these names at a real project.
- Evidence goes to `AIRLOCK_EVIDENCE_DIR` (default: the OS temp directory), never into the repo.

## Install (isolated, outside the repo)

```sh
export AIRLOCK_TOOLS_DIR="$HOME/airlock-tools"        # any directory outside the repo
mkdir -p "$AIRLOCK_TOOLS_DIR" && cd "$AIRLOCK_TOOLS_DIR"
npm init -y >/dev/null
npm install embedded-postgres@17.12.0-beta.19 pg@^8.23.1
node node_modules/@embedded-postgres/darwin-arm64/scripts/hydrate-symlinks.js   # macOS arm64; other platforms use their @embedded-postgres/<platform> package
```

Versions used for the recorded runs: `embedded-postgres` 17.12.0-beta.19 (PostgreSQL 17.12, arm64), `pg` 8.23.1. `playwright-core` 1.65.1 is needed only for the browser tools (see `tests/browser/README.md`).

## Start the cluster

```sh
export AIRLOCK_PG_BIN="$AIRLOCK_TOOLS_DIR/node_modules/@embedded-postgres/darwin-arm64/native/bin"  # path varies by platform package
export AIRLOCK_PG_DATA="${AIRLOCK_PG_DATA:-$(mktemp -d)/airlock-pg}"   # scratch data directory, never inside the repo
export AIRLOCK_LOCAL_PG_PORT=54329
export AIRLOCK_TOOLS_DIR AIRLOCK_EVIDENCE_DIR="$(mktemp -d)/evidence"

"$AIRLOCK_PG_BIN/initdb" -D "$AIRLOCK_PG_DATA" -U postgres --auth=trust
"$AIRLOCK_PG_BIN/pg_ctl" -D "$AIRLOCK_PG_DATA" -l "$AIRLOCK_PG_DATA/server.log" \
  -o "-p $AIRLOCK_LOCAL_PG_PORT -k $AIRLOCK_PG_DATA -c listen_addresses=127.0.0.1" start
```

The `-k` socket directory is set to the data directory so no path under `/tmp` is needed.

## Run order

Run from the repository root. Each step needs the one before it.

```sh
node tests/local-db/setup.mjs baseline              # airlock_test without sql/05
node tests/local-db/make_base.mjs airlock_base      # airlock_test + sql/05, copied to airlock_base
node tests/local-db/migration_check.mjs              # exit 0 = all checks pass; leaves legacy_fresh
node tests/local-db/concurrency_check.mjs                   # needs legacy_fresh
node tests/local-db/purge_check.mjs                  # needs legacy_fresh
```

`setup.mjs with-airlock` is an alternative to `baseline` plus `make_base` when a single database with `sql/05` is wanted.

Exit codes: 0 means all checks passed. 1 means at least one check failed. 2 from `concurrency_check` means a harness error.

## Cleanup

```sh
"$AIRLOCK_PG_BIN/pg_ctl" -D "$AIRLOCK_PG_DATA" stop
rm -rf "$AIRLOCK_PG_DATA" "$AIRLOCK_EVIDENCE_DIR"
```

The cluster is scratch. Deleting its data directory removes every harness database.

## Recorded results (AIRLOCK 12.5 closure, PostgreSQL 17.12)

- Migration runtime: 17/17, exit 0.
- Concurrency: 12/12, exit 0, with observed `Lock` waits.
- Purge (NT-1): 3/3, exit 0.

Known limit: the exact case where a pre-migration invocation loads its old function body before commit and resumes after commit is an owner-accepted residual limitation. It is not tested here and is not a pass.

## Not included

- The `pglast` grammar check ran from a separate scratch directory and is not preserved here.
- No Docker or Podman is used.

## Not part of `npm test`

These scripts need the isolated local cluster and run in the order above. Their file names end in `_check.mjs` so that Node's default `node --test` pattern (`*_test.mjs`) does not run them without a database. Run them explicitly as shown.
