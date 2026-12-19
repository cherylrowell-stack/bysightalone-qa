const { test, expect } = require('@playwright/test');
const { AxeBuilder } = require('@axe-core/playwright');
test.beforeEach(async ({ page, baseURL }) => {
  expect(baseURL).toBe('http://127.0.0.1:4173');
  const origin = new URL(baseURL).origin;
  await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
});
test('fixture accessibility A/AA checks', async ({ page }) => {
  await page.goto('/');
  const result = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
  expect(result.violations).toEqual([]);
});
test('fixture keyboard interaction without page errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Run check' });
  await button.focus();
  await expect(button).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Fixture check complete');
  expect(errors).toEqual([]);
});
test('fixture missing route returns 404 and navigation recovers', async ({ page, request }) => {
  const result = await request.get('/missing-fixture-route', { maxRedirects: 0 });
  expect(result.status()).toBe(404);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Lightning local QA fixture' })).toBeVisible();
});
