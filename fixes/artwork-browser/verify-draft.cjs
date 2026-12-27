const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { readDraftContract } = require('../../qa-helpers/artwork-draft.cjs');

module.exports = async function () {
  const contract = readDraftContract();
  const response = await fetch(contract.target, { redirect: 'error', signal: AbortSignal.timeout(10000) });
  assert.equal(response.status, 200, 'The exact local artwork draft must be available');
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.equal(bytes.length, contract.size, 'Preview size differs from the saved draft');
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), contract.sha,
    'Preview bytes differ from the saved draft: stop before testing a mismatched candidate');
  console.log(`Artwork browser target: standalone HTML draft, SHA256 ${contract.sha}; ${bytes.length} bytes. Not a WordPress release.`);
};
