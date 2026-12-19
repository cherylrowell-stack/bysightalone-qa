const { test, expect } = require('@playwright/test');
const { readContract } = require('../qa-helpers/visual-contract.cjs');
const { assertHeadingColour } = require('../qa-helpers/home-visual.cjs');
const c = readContract();
test('Home section heading matches the approved palette and sibling heading', async ({ page }) => {
  const origin = new URL(c.target).origin;
  await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const response = await page.goto('/');
  expect(response.status()).toBe(200);
  expect(new URL(page.url()).origin).toBe(origin);
  const target = page.getByRole('heading', { name: c.headingName, exact: true });
  const reference = page.getByRole('heading', { name: c.referenceHeadingName, exact: true });
  await expect(target).toHaveCount(1); await expect(reference).toHaveCount(1);
  await expect(target).toBeVisible(); await expect(reference).toBeVisible();
  await expect(target).toHaveCSS('color', c.headingColor);
  await expect(reference).toHaveCSS('color', c.headingColor);
  assertHeadingColour(await target.evaluate(e=>getComputedStyle(e).color), await reference.evaluate(e=>getComputedStyle(e).color), c.headingColor);
});
