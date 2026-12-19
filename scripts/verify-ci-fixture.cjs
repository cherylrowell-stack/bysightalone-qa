const assert = require('node:assert/strict');
const fs = require('node:fs');
const { stats } = JSON.parse(fs.readFileSync('test-results/ci-fixture/results.json', 'utf8'));
assert.equal(stats.expected, 195, 'Expected 13 checks x 5 browser projects x 3 repetitions');
for (const key of ['unexpected', 'flaky', 'skipped']) assert.equal(stats[key], 0, key);
console.log('195 synthetic fixture executions passed; no skips, retries or flaky results. Not a product test.');
