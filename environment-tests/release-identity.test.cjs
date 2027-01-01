const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sha256, verifyRelease } = require('../qa-helpers/release-identity.cjs');
const bytes = Buffer.from('body { color: red; }');
const baseURL = 'http://127.0.0.1:8080';
const manifest = { schemaVersion: 1, releaseId: 'fixture-1', origin: baseURL,
  sourceCommit: 'a'.repeat(40), packageSha256: 'b'.repeat(64),
  assets: [{ path: '/fixture.css', sha256: sha256(bytes) }] };
const options = { manifest, reportedBuild: 'fixture-1', baseURL, fetchAsset: async () => bytes };
test('REL-01 matching asset bytes', async () => {
  const result = await verifyRelease(options);
  assert.equal(result.verifiedAssets.length, 1);
  assert.equal(result.verifiedAssets[0].url, baseURL + '/fixture.css');
});
test('REL-02 mismatched bytes', async () => {
  await assert.rejects(verifyRelease({ ...options, fetchAsset: async () => Buffer.from('wrong') }), /checksum mismatch/);
});
test('REL-03 missing asset', async () => {
  await assert.rejects(verifyRelease({ ...options, fetchAsset: async () => { throw new Error('404'); } }), /404/);
});
for (const [name, patch, expected] of [
  ['REL-04 wrong build', { reportedBuild: 'wrong' }, /reported build mismatch/],
  ['REL-05 missing manifest', { manifest: null }, /Invalid release manifest/],
  ['REL-06 wrong origin', { baseURL: 'https://example.invalid' }, /origin mismatch/],
  ['REL-07 empty assets', { manifest: { ...manifest, assets: [] } }, /1–20 assets/],
  ['REL-08 external asset', { manifest: { ...manifest, assets: [{ ...manifest.assets[0], path: '//example.invalid/a.css' }] } }, /Invalid or duplicate asset/],
  ['REL-09 duplicate assets', { manifest: { ...manifest, assets: [...manifest.assets, ...manifest.assets] } }, /Invalid or duplicate asset/],
  ['REL-10 invalid package hash', { manifest: { ...manifest, packageSha256: 'bad' } }, /Invalid release manifest/],
  ['REL-11 traversal', { manifest: { ...manifest, assets: [{ ...manifest.assets[0], path: '/a/../fixture.css' }] } }, /Invalid or duplicate asset/]
]) {
  test(name, async () => {
    let reads = 0;
    await assert.rejects(verifyRelease({ ...options, ...patch, fetchAsset: async () => { reads++; return bytes; } }), expected);
    assert.equal(reads, 0);
  });
}
