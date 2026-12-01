// Builds the isolated baseline: Supabase-compatible scaffold, then the repository's baseline SQL in documented order.
// Stage 1 stops before sql/05 so the fresh-migration test can capture the pre-AIRLOCK state if needed. Stage 2 adds sql/05.
import { admin, connectDb, runRepoFile, DB } from './lib.mjs';

const scaffold = `
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
grant usage on schema public to anon, authenticated, service_role;
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema if not exists auth;
create or replace function auth.uid() returns uuid language sql stable as $$
  select nullif(coalesce(
    nullif(current_setting('request.jwt.claim.sub', true), ''),
    nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'), '')::uuid
$$;
create publication supabase_realtime;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
`;

const stage = process.argv[2] || 'baseline';
const a = await admin();
const exists = await a.query('select 1 from pg_database where datname = $1', [DB]);
if (exists.rowCount === 0) await a.query(`create database ${DB}`);
await a.end();

const c = await connectDb();
const roles = await c.query("select 1 from pg_roles where rolname = 'anon'");
if (roles.rowCount === 0) await c.query(scaffold);
const files = ['sql/01_schema.sql', 'sql/02_rls.sql', 'sql/03_rpc.sql', 'sql/04_compute_ending.sql', 'sql/seed_outcomes.sql',
  'sql/06_elysium_treasures.sql', 'sql/07_elysium_public_snapshots.sql'];
for (const f of files) {
  try {
    await runRepoFile(c, f);
    console.log('applied', f);
  } catch (error) {
    console.log('FAILED', f, error.message);
    process.exitCode = 1;
    break;
  }
}
if (stage === 'with-airlock' && process.exitCode !== 1) {
  try {
    await runRepoFile(c, 'sql/05_after_hours.sql');
    console.log('applied sql/05_after_hours.sql');
  } catch (error) {
    console.log('FAILED sql/05', error.message);
    process.exitCode = 1;
  }
}
await c.end();
console.log('setup stage', stage, 'exit', process.exitCode || 0);
