const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');

function readDraftContract() {
  assert(process.env.ARTWORK_DRAFT_URL, 'Set ARTWORK_DRAFT_URL explicitly; there is no production fallback');
  assert(process.env.ARTWORK_DRAFT_FILE, 'Set ARTWORK_DRAFT_FILE to the exact saved HTML draft');
  assert(/^[a-f0-9]{64}$/.test(process.env.ARTWORK_DRAFT_SHA256 || ''), 'An independently recorded ARTWORK_DRAFT_SHA256 is required');
  const target = new URL(process.env.ARTWORK_DRAFT_URL);
  assert.equal(target.protocol, 'http:', 'This suite accepts local HTTP drafts only');
  assert(['127.0.0.1', 'localhost', '[::1]'].includes(target.hostname), 'Only loopback targets are permitted');
  assert(['4173', '8080'].includes(target.port), 'Use the reviewed local preview port, 4173 or 8080');
  assert.equal(target.pathname, '/', 'Serve the draft at the preview root');
  assert(!target.username && !target.password && !target.search && !target.hash, 'A plain local preview URL is required');
  const file = process.env.ARTWORK_DRAFT_FILE;
  const bytes = fs.readFileSync(file);
  const sha = crypto.createHash('sha256').update(bytes).digest('hex');
  assert.equal(sha, process.env.ARTWORK_DRAFT_SHA256, 'The local draft differs from the recorded candidate checksum');
  return { target: target.href, file, sha, size: bytes.length };
}

module.exports = { readDraftContract };
