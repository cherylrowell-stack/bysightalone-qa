const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

// Each case gets a fresh process and an independent environment.
function loadConfig(baseURL) {
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (key.toUpperCase() === 'BASE_URL') delete env[key];
  }
  if (baseURL !== undefined) env.BASE_URL = baseURL;
  const result = spawnSync(process.execPath, [
    '-e', "console.log(JSON.stringify(require('./playwright.config.js').use.baseURL))"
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
