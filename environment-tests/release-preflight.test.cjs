const { test } = require('node:test');
const assert = require('node:assert/strict');
const { preflight, readAsset } = require('../scripts/release-preflight.cjs');
const { sha256 } = require('../qa-helpers/release-identity.cjs');
const origin = 'https://bysightalone.blog', url = origin + '/fixture.css';
const bytes = Buffer.from('fixture');
const manifest = { schemaVersion: 1, releaseId: 'fixture', origin, sourceCommit: 'a'.repeat(40), packageSha256: 'b'.repeat(64), assets: [{ path: '/fixture.css', sha256: sha256(bytes) }] };
const env = { BASE_URL: origin, QA_ALLOW_PRODUCTION: '1', REPORTED_BUILD: 'fixture', RELEASE_MANIFEST: JSON.stringify(manifest) };
function response(body = bytes, patch = {}) { return { ok: true, redirected: false, url, body: new Response(body).body, ...patch }; }
test('PRE-01 matching reviewed asset', async () => {
  const result = await preflight(env, async (u, opts) => { assert.equal(u, url); assert.equal(opts.redirect, 'error'); assert.equal(opts.method, 'GET'); return response(); });
  assert.equal(result.verifiedAssets.length, 1);
});
for (const [name, patch] of [['PRE-02 no approval', { QA_ALLOW_PRODUCTION: '0' }], ['PRE-03 missing manifest', { RELEASE_MANIFEST: '' }], ['PRE-04 malformed manifest', { RELEASE_MANIFEST: '{' }], ['PRE-05 wrong build', { REPORTED_BUILD: 'wrong' }]]) {
  test(name, async () => { let calls = 0; await assert.rejects(preflight({ ...env, ...patch }, async () => { calls++; return response(); })); assert.equal(calls, 0); });
}
for (const [name, make] of [['PRE-06 HTTP failure', () => response(bytes, { ok: false })], ['PRE-07 redirect', () => response(bytes, { redirected: true })], ['PRE-08 wrong response URL', () => response(bytes, { url: origin + '/other.css' })], ['PRE-09 oversized body', () => response(Buffer.alloc(2 * 1024 * 1024 + 1))], ['PRE-10 wrong bytes', () => response(Buffer.from('wrong'))]]) {
  test(name, async () => { await assert.rejects(preflight(env, async () => make())); });
}
test('PRE-11 request timeout propagates', async () => { await assert.rejects(preflight(env, async () => { throw new DOMException('timeout', 'TimeoutError'); }), /timeout/); });
test('PRE-12 external URL rejected before request', async () => { let calls = 0; await assert.rejects(readAsset('https://example.invalid/a.css', async () => { calls++; }), /Unapproved/); assert.equal(calls, 0); });
