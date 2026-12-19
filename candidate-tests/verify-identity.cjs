const assert = require('node:assert/strict');
const { readContract } = require('../qa-helpers/visual-contract.cjs');
module.exports = async function () {
  const c = readContract();
  const response = await fetch(new URL('/qa-candidate.json', c.target), {
    redirect: 'error', signal: AbortSignal.timeout(10000),
  });
  assert.equal(response.status, 200, 'Local candidate identity endpoint required');
  const marker = await response.json();
  assert.equal(marker.kind, 'product-candidate');
  assert.equal(marker.sha, c.sha, 'Candidate SHA mismatch');
};
