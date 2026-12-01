// Helpers for the isolated local PostgreSQL 17 cluster. Connects only to 127.0.0.1 (see env.mjs).
// Never used against a remote project.
import { REPO, PG_HOST, PG_PORT, toolRequire } from './env.mjs';
import { readFileSync } from 'node:fs';


const require = toolRequire();
const pg = require('pg');

export const DB = 'airlock_test';
const base = { host: PG_HOST, port: PG_PORT, user: 'postgres' };

export async function admin() {
  const c = new pg.Client({ ...base, database: 'postgres' });
  await c.connect();
  open.add(c);
  return c;
}

export async function connectDb(db = DB) {
  const c = new pg.Client({ ...base, database: db });
  await c.connect();
  open.add(c);
  return c;
}

/** Runs a file from the repository as the database owner (simple query protocol, multi-statement). */
export async function runRepoFile(client, relPath) {
  const text = readFileSync(`${REPO}/${relPath}`, 'utf8');
  await client.query(text);
}

/**
 * A client acting as an authenticated or anonymous PostgREST caller: the role and the JWT subject are set transaction-local,
 * the same way PostgREST sets them. Returns a function that runs one statement inside its own transaction.
 */
export async function asRole(role, userId = null, db = DB) {
  const c = new pg.Client({ ...base, database: db });
  await c.connect();
  open.add(c);
  return {
    client: c,
    async tx(sql, params = []) {
      await c.query('begin');
      try {
        await c.query('set local role ' + role);
        if (userId) await c.query("select set_config('request.jwt.claim.sub', $1, true), set_config('request.jwt.claims', $2, true)",
          [userId, JSON.stringify({ sub: userId, role: 'authenticated' })]);
        const result = await c.query(sql, params);
        await c.query('commit');
        return result;
      } catch (error) {
        await c.query('rollback');
        throw error;
      }
    },
    async close() { await c.end(); },
  };
}

const open = new Set();
export async function closeAll() { for (const c of [...open]) { try { await c.end(); } catch {} } open.clear(); }
export const sqlErr = (error) => (error && (error.message || String(error))) || '';
