'use strict';
const fs = require('node:fs');
const { URL } = require('node:url');
const hasText = value => typeof value === 'string' && value.trim().length > 0;
const hasStrings = value => Array.isArray(value) && value.every(hasText);
function assess(input) {
  if (!input || Array.isArray(input) || typeof input !== 'object')
    throw new Error('Expected a normalized Jira intake object');
  if (typeof input.key !== 'string' || !/^BSAQA-[1-9]\d*$/.test(input.key))
    throw new Error('Only canonical BSAQA issue keys are supported by this workflow');
  const missing = [];
  for (const [field, label] of [
    ['summary', 'summary'], ['description', 'description'], ['configuration', 'configuration'],
    ['buildVersion', 'reported build version'], ['severity', 'Class/severity'],
  ]) if (!hasText(input[field])) missing.push(label);
  if (!hasStrings(input.reproductionSteps) || input.reproductionSteps.length === 0) missing.push('reproduction steps');
  const blockers = [];
  if (missing.length) blockers.push('Incomplete ticket information: ' + missing.join(', '));
  if (!hasStrings(input.acceptanceCriteria) || !input.acceptanceCriteria.length || input.criteriaReviewed !== true)
    blockers.push('Acceptance criteria missing or not approved');
  if (!hasStrings(input.ambiguities) || input.ambiguities.length)
    blockers.push('Unresolved ambiguities, or ambiguity review not recorded');
  const candidate = input.candidate;
  if (!candidate || typeof candidate !== 'object' || !/^[0-9a-f]{40}$/i.test(candidate.sha ?? '') || candidate.verified !== true)
    blockers.push('Verified candidate commit missing');
  let local = false;
  try {
    const u = new URL(candidate?.url);
    local = u.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(u.hostname)
      && ['4173', '8080'].includes(u.port) && !u.username && !u.password && !u.search && !u.hash;
  } catch { /* invalid URLs cannot authorize execution */ }
  if (!local) blockers.push('Verified local candidate URL required; production/staging are not enabled');
  if (!candidate || candidate.kind !== 'product-candidate')
    blockers.push('Fixture or deployed release is not product candidate evidence');
  if (input.testPlanReviewed !== true) blockers.push('Test plan has not been reviewed');
  return { key: input.key, state: blockers.length ? 'PLANNING_ONLY' : 'READY_FOR_MANUAL_EXECUTION_REVIEW', blockers,
    note: 'Intake validation only. Does not verify Jira, a build, target, approval, or test results independently; never runs tests or writes Jira.' };
}
function main() {
  // Deliberately accept stdin; no network calls, token access, or file writes.
  const raw = fs.readFileSync(0, 'utf8');
  const data = JSON.parse(raw);
  const result = assess(data);
  process.stdout.write(JSON.stringify(result, null, 2) + '\n');
  process.exitCode = result.blockers.length ? 2 : 0;
}
if (require.main === module) {
  try { main(); } catch { console.error('Intake rejected: invalid JSON or unsupported ticket key.'); process.exitCode = 1; }
}
module.exports = { assess };
