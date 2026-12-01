// Adds sql/05 to the baseline, then copies the database as a template so every scenario starts from identical state.
import { admin, connectDb, runRepoFile } from './lib.mjs';

const name = process.argv[2];
if (!name) throw new Error('usage: node make_base.mjs <target-db-name>');
const c = await connectDb();
await runRepoFile(c, 'sql/05_after_hours.sql');
console.log('sql/05 applied to airlock_test');
await c.end();
const a = await admin();
await a.query(`drop database if exists ${name}`);
await a.query(`create database ${name} template airlock_test`);
console.log('template copy created:', name);
await a.end();
