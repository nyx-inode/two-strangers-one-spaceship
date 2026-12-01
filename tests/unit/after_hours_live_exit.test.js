// Exit-code and fixture-order checks for the live AIRLOCK suites, run against a local mock on 127.0.0.1. No network call
// leaves this machine and no database is touched: the child test processes receive SUPABASE_URL pointing at the mock.
//
// The mock answers the two prerequisite probes (start_after_hours, set_after_hours_level) and records every request. It
// answers any other request with an error. The checks prove:
//   - the prerequisite probes come first, and nothing else is requested before they finish;
//   - a missing prerequisite is NOT RUN, with exit 0 by default and exit 1 under AIRLOCK_LIVE_ACCEPTANCE=1;
//   - with prerequisites present and no acceptance mode, no sign-in and no room is created (exit 0, NOT RUN);
//   - with prerequisites present and acceptance mode, the first fixture request comes only after the probes.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const PROBES = ['/rest/v1/rpc/start_after_hours', '/rest/v1/rpc/set_after_hours_level'];

function startMock(mode) {
  const requests = [];
  const server = http.createServer((req, res) => {
    requests.push(`${req.method} ${req.url.split('?')[0]}`);
    req.resume();
    req.on('end', () => {
      res.setHeader('content-type', 'application/json');
      const path = req.url.split('?')[0];
      if (path.startsWith('/rest/v1/rpc/')) {
        const name = path.slice('/rest/v1/rpc/'.length);
        if (mode === 'present' && (name === 'start_after_hours' || name === 'set_after_hours_level')) {
          // The function exists, but the anonymous role may not execute it: PostgreSQL answers 42501.
          res.statusCode = 403;
          res.end(JSON.stringify({ code: '42501', message: `permission denied for function ${name}`, details: null, hint: null }));
          return;
        }
        res.statusCode = 404;
        res.end(JSON.stringify({ code: 'PGRST202', message: `Could not find the function public.${name} in the schema cache`, details: null, hint: null }));
        return;
      }
      // Any auth or fixture request: the mock refuses it, so a suite that reaches fixture creation fails visibly.
      res.statusCode = 500;
      res.end(JSON.stringify({ message: 'mock: fixture endpoint refused' }));
    });
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ url: `http://127.0.0.1:${port}`, requests, close: () => new Promise((done) => server.close(done)) });
    });
  });
}

function runLiveSuites({ url, required }) {
  const env = { ...process.env, SUPABASE_URL: url, SUPABASE_ANON_KEY: 'mock-anon-key-000' };
  delete env.AIRLOCK_LIVE_ACCEPTANCE;
  // node:test sets NODE_TEST_CONTEXT inside a test file; a child run must not inherit it or it skips every file.
  delete env.NODE_TEST_CONTEXT;
  if (required) env.AIRLOCK_LIVE_ACCEPTANCE = '1';
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [
      '--test', 'tests/sql/after_hours.test.js', 'tests/sql/after_hours_acceptance.test.js',
    ], { cwd: ROOT, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    child.stdout.on('data', (chunk) => { output += chunk; });
    child.stderr.on('data', (chunk) => { output += chunk; });
    const timer = setTimeout(() => child.kill('SIGKILL'), 120000);
    child.on('error', reject);
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ code, output });
    });
  });
}

const isProbe = (entry) => PROBES.some((path) => entry === `POST ${path}`);

async function scenario(mode, required) {
  const mock = await startMock(mode);
  try {
    const result = await runLiveSuites({ url: mock.url, required });
    return { ...result, requests: [...mock.requests] };
  } finally {
    await mock.close();
  }
}

test('missing prerequisites: NOT RUN with exit 0 by default, and only probes are sent', { timeout: 150000 }, async () => {
  const { code, output, requests } = await scenario('missing', false);
  assert.equal(code, 0, `exit code (default mode) ${code}\n${output.slice(-800)}`);
  assert.match(output, /NOT RUN/);
  assert.ok(requests.length > 0, 'the probes ran');
  assert.ok(requests.every(isProbe), `only probes were sent: ${requests.join(', ')}`);
});

test('missing prerequisites under AIRLOCK_LIVE_ACCEPTANCE=1: NOT RUN (required) with exit 1, and only probes are sent', { timeout: 150000 }, async () => {
  const { code, output, requests } = await scenario('missing', true);
  assert.equal(code, 1, `exit code (required mode) ${code}\n${output.slice(-800)}`);
  assert.match(output, /NOT RUN \(required\)/);
  assert.ok(requests.every(isProbe), `only probes were sent: ${requests.join(', ')}`);
});

test('prerequisites present, no acceptance mode: NOT RUN with exit 0, and no sign-in or room is created', { timeout: 150000 }, async () => {
  const { code, output, requests } = await scenario('present', false);
  assert.equal(code, 0, `exit code (default mode) ${code}\n${output.slice(-800)}`);
  assert.match(output, /prerequisites are present; fixtures are created only when AIRLOCK_LIVE_ACCEPTANCE=1/);
  assert.ok(requests.every(isProbe), `no fixture request was sent: ${requests.join(', ')}`);
});

test('prerequisites present under AIRLOCK_LIVE_ACCEPTANCE=1: the first fixture request comes only after the probes', { timeout: 150000 }, async () => {
  const { code, requests } = await scenario('present', true);
  assert.notEqual(code, 0, 'the mock refuses the first fixture request, so the required run cannot pass here');
  const firstFixture = requests.findIndex((entry) => !isProbe(entry));
  assert.ok(firstFixture > 0, `probes came first: ${requests.slice(0, 3).join(', ')}`);
  assert.ok(requests.slice(0, firstFixture).every(isProbe), 'nothing but probes before the first fixture request');
  assert.match(requests[firstFixture], /^POST \/auth\/v1\//, 'the first fixture request is an anonymous sign-in');
  assert.ok(!requests.some((entry) => entry.includes('/rpc/create_room')), 'no room is created while sign-in is refused');
});
