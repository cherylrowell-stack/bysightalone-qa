const { test, expect } = require('@playwright/test');
const assert = require('node:assert/strict');
const { assertHeadingColour, assertHoverColour } = require('../qa-helpers/home-visual.cjs');
// Deliberately fictional colours and markup, not a site representation.
test('synthetic heading oracle rejects incorrect colour and matching-but-wrong siblings', async ({ page }) => {
  await page.setContent('<h2 style="color:rgb(200, 100, 30)">Alpha</h2><h2 style="color:rgb(200, 100, 30)">Beta</h2>');
  const a = page.getByRole('heading',{name:'Alpha'}); const b = page.getByRole('heading',{name:'Beta'});
  const color = locator=>locator.evaluate(e=>getComputedStyle(e).color);
  const approved = 'rgb(200, 100, 30)';
  assertHeadingColour(await color(a), await color(b), approved);
  await a.evaluate(e=>e.style.color='rgb(10, 30, 200)');
  let actual=await color(a), reference=await color(b);
  expect(()=>assertHeadingColour(actual,reference,approved)).toThrow();
  await b.evaluate(e=>e.style.color='rgb(10, 30, 200)');
  reference=await color(b);
  expect(()=>assertHeadingColour(actual,reference,approved)).toThrow();
});
test('synthetic hover colour oracle rejects dark mutation', async ({ page }) => {
  await page.setContent('<style>.muted{color:rgb(100,40,10)}.highlight{color:rgb(250,170,80)}</style><p class="highlight">Fixture caption</p>');
  const caption=page.getByText('Fixture caption');
  const color=()=>caption.evaluate(e=>getComputedStyle(e).color);
  const approved='rgb(250, 170, 80)';
  assertHoverColour(await color(),approved);
  // Simulate the computed hover colour, not mouse/touch behaviour.
  await caption.evaluate(e=>e.className='muted');
  const actual=await color();
  expect(()=>assertHoverColour(actual,approved)).toThrow();
});
