'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { assess } = require('../scripts/jira-intake.cjs');
const valid = () => ({
  key: 'BSAQA-999999', summary: 'Synthetic example', description: 'Local fixture example',
  configuration: 'Synthetic Chrome desktop', buildVersion: 'Example build', severity: 'C',
  reproductionSteps: ['Open local candidate'], acceptanceCriteria: ['Example heading is visible'],
  criteriaReviewed: true, ambiguities: [], testPlanReviewed: true,
  candidate: { sha: 'a'.repeat(40), url: 'http://127.0.0.1:8080', verified: true, kind: 'product-candidate' },
});
test('complete synthetic intake is ready for manual execution review only', () => {
  const r = assess(valid());
  assert.equal(r.state, 'READY_FOR_MANUAL_EXECUTION_REVIEW'); assert.deepEqual(r.blockers, []);
});
test('unsupported project and malformed keys are rejected', () => {
  for (const key of ['OTHER-1', 'BSAQA-0', 'BSAQA-1; DROP', ' BSAQA-12']) assert.throws(() => assess({...valid(), key}));
});
test('unreviewed or empty criteria blocks execution', () => {
  assert.match(assess({...valid(), criteriaReviewed: false}).blockers.join(' '), /Acceptance criteria/);
  assert.match(assess({...valid(), acceptanceCriteria: []}).blockers.join(' '), /Acceptance criteria/);
});
test('unresolved ambiguity and missing review block execution', () => {
  assert.match(assess({...valid(), ambiguities: ['Conflicting colour observations']}).blockers.join(' '), /ambiguity|ambiguities/);
  assert.match(assess({...valid(), ambiguities: undefined}).blockers.join(' '), /ambiguity/);
});
test('missing build, invalid SHA or missing verification blocks', () => {
  const x=valid(); delete x.buildVersion; x.candidate.sha='bad';
  const b=assess(x).blockers.join(' '); assert.match(b,/build version/); assert.match(b,/candidate commit/);
});
test('production, lookalike host, credentials, HTTPS and wrong ports are rejected', () => {
  for (const url of ['https://bysightalone.blog','http://localhost.evil.test:8080','http://user:pass@localhost:8080','https://localhost:8080','http://127.0.0.1:9999']) {
    const x=valid(); x.candidate.url=url; assert.match(assess(x).blockers.join(' '),/local candidate URL/);
  }
});
test('WordPress core fixture cannot be treated as product candidate', () => {
  const x=valid(); x.candidate.kind='fixture'; assert.match(assess(x).blockers.join(' '),/not product candidate/);
});
test('reported live build is not verified candidate', () => {
  const x=valid(); x.buildVersion='Live'; delete x.candidate;
  assert.equal(assess(x).state,'PLANNING_ONLY');
});
test('unreviewed test plan blocks', () => {
  assert.match(assess({...valid(),testPlanReviewed:false}).blockers.join(' '), /Test plan/);
});
test('private ticket text is not copied to the summary output', () => {
  const x=valid(); x.description='PRIVATE_SYNTHETIC_SENTINEL';
  assert.ok(!JSON.stringify(assess(x)).includes(x.description));
});
