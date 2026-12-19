const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { rgb } = require('./home-visual.cjs');
function readContract() {
  const dir = fs.realpathSync(path.join(__dirname, '..', 'jira-local'));
  const filename = fs.realpathSync(process.env.QA_VISUAL_CONTRACT_FILE || '');
  assert.ok(filename.startsWith(dir + path.sep), 'Contract must stay in ignored jira-local/');
  const c = JSON.parse(fs.readFileSync(filename, 'utf8'));
  const u = new URL(c.target);
  assert.ok(u.protocol === 'http:' && ['127.0.0.1','localhost'].includes(u.hostname) &&
    ['4173','8080'].includes(u.port) && u.pathname === '/' && !u.username && !u.password &&
    !u.search && !u.hash && c.approved === true, 'Reviewed local candidate only');
  assert.match(c.sha, /^[a-f0-9]{40}$/);
  for (const key of ['headingName','referenceHeadingName','hoverTargetSelector','hoverTextSelector'])
    assert.ok(typeof c[key] === 'string' && c[key].trim(), 'Missing reviewed ' + key);
  assert.notEqual(c.headingName, c.referenceHeadingName);
  c.headingColor = 'rgb(' + rgb(c.headingColor).split(',').join(', ') + ')';
  c.hoverColor = 'rgb(' + rgb(c.hoverColor).split(',').join(', ') + ')';
  return c;
}
module.exports = { readContract };
