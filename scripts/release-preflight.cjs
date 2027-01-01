const { verifyRelease } = require('../qa-helpers/release-identity.cjs');
const { mkdir, writeFile } = require('node:fs/promises');
const MAX_BYTES = 2 * 1024 * 1024;
async function readAsset(url, request = fetch) {
  const target = new URL(url);
  if (target.origin !== 'https://bysightalone.blog') throw new Error('Unapproved asset origin');
  const response = await request(url, { method: 'GET', redirect: 'error', signal: AbortSignal.timeout(15000), cache: 'no-store' });
  if (!response.ok || response.redirected || response.url !== url) throw new Error('Invalid asset response');
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) throw new Error('Asset exceeds size limit');
      chunks.push(Buffer.from(value));
    }
  } finally { await reader.cancel(); }
  return Buffer.concat(chunks);
}
async function preflight(env, request = fetch) {
  if (env.QA_ALLOW_PRODUCTION !== '1' || env.BASE_URL !== 'https://bysightalone.blog') throw new Error('Production authorisation required');
  if (!env.RELEASE_MANIFEST || env.RELEASE_MANIFEST.length > 32768) throw new Error('Reviewed release manifest required');
  return verifyRelease({ manifest: JSON.parse(env.RELEASE_MANIFEST), reportedBuild: env.REPORTED_BUILD,
    baseURL: env.BASE_URL, fetchAsset: url => readAsset(url, request) });
}
if (require.main === module) {
  preflight(process.env).then(async result => {
    await mkdir('test-results', { recursive: true });
    await writeFile('test-results/release-identity.json', JSON.stringify(result, null, 2));
    console.log('Selected release assets verified');
  }).catch(error => { console.error(error.message); process.exitCode = 1; });
}
module.exports = { preflight, readAsset };
