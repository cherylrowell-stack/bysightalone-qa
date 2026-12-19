const assert = require('node:assert/strict');
const rgb = value => {
  const m = /^rgb\(\s*(\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})\s*\)$/.exec(value);
  assert.ok(m && m.slice(1).every(n => Number(n) <= 255), 'Use an approved opaque rgb(r, g, b) colour');
  return m.slice(1).map(Number).join(',');
};
function assertHeadingColour(actual, reference, approved) {
  assert.equal(rgb(actual), rgb(approved), 'Heading must use the approved colour');
  assert.equal(rgb(actual), rgb(reference), 'Heading must match the reference section');
}
function assertHoverColour(actual, approved) {
  assert.equal(rgb(actual), rgb(approved), 'Hovered text must use the approved colour');
}
module.exports = { rgb, assertHeadingColour, assertHoverColour };
