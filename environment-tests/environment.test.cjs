const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

// Each case gets a fresh process and an independent environment.
function loadConfig(baseURL, overrides = {}, details = false) {
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (['BASE_URL', 'QA_ALLOW_PRODUCTION', 'REPORTED_BUILD'].includes(key.toUpperCase())) delete env[key];
  }
  if (baseURL !== undefined) env.BASE_URL = baseURL;
  Object.assign(env, overrides);
  const result = spawnSync(process.execPath, [
    '-e', details ? "const c=require('./playwright.config.js'); console.log(JSON.stringify({workers:c.workers,retries:c.retries,forbidOnly:c.forbidOnly}))" : "console.log(JSON.stringify(require('./playwright.config.js').use.baseURL))"
  ], { cwd: path.resolve(__dirname, '..'), env, encoding: 'utf8', timeout: 15000 });
  assert.ifError(result.error);
  assert.equal(result.signal, null);
  return result;
}

const rejected = [
  ['ENV-01 missing BASE_URL', undefined, /BASE_URL is required/],
  ['ENV-02 whitespace BASE_URL', '   ', /BASE_URL is required/],
  ['ENV-03 invalid URL', 'invalid', /BASE_URL must be an absolute HTTP or HTTPS URL/],
  ['ENV-05 unsupported protocol', 'ftp://127.0.0.1:8080', /BASE_URL must be an HTTP\(S\) URL without embedded credentials/],
  ['ENV-06 embedded dummy credentials', 'http://testuser:testpassword@127.0.0.1:8080', /BASE_URL must be an HTTP\(S\) URL without embedded credentials/],
];

for (const [name, value, message] of rejected) {
  test(name, () => {
    const result = loadConfig(value);
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, message);
    assert.equal(result.stdout.trim(), '');
  });
}

test('ENV-04 valid local URL', () => {
  const result = loadConfig('http://127.0.0.1:8080');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout), 'http://127.0.0.1:8080/');
});

const live = 'https://bysightalone.blog';
const approved = { QA_ALLOW_PRODUCTION: '1', REPORTED_BUILD: 'fixture-build' };
for (const [name, url, env, expected] of [
  ['ENV-07 production without approval', live, {}, /Production requires/],
  ['ENV-08 production without build', live, { QA_ALLOW_PRODUCTION: '1' }, /Production requires/],
  ['ENV-09 blank build', live, { ...approved, REPORTED_BUILD: '   ' }, /Production requires/],
  ['ENV-10 HTTP production', 'http://bysightalone.blog', approved, /not approved/],
  ['ENV-11 lookalike origin', 'https://bysightalone.blog.example.invalid', approved, /not approved/],
  ['ENV-12 unapproved local port', 'http://localhost:9999', {}, /not approved/],
  ['ENV-13 query', live + '?x=1', approved, /identify an origin/],
  ['ENV-14 path', live + '/page', approved, /identify an origin/],
  ['ENV-15 fragment', live + '#x', approved, /identify an origin/],
  ['ENV-16 false approval', live, { ...approved, QA_ALLOW_PRODUCTION: '0' }, /Production requires/]
]) {
  test(name, () => {
    const result = loadConfig(url, env);
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, expected);
  });
}
test('ENV-17 approved production config defaults only (no network)', () => {
  const result = loadConfig(live, approved, true);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), { workers: 1, retries: 0, forbidOnly: true });
});
test('ENV-18 local fixture port', () => {
  const result = loadConfig('http://127.0.0.1:4173');
  assert.equal(result.status, 0, result.stderr);
});
