const { test, expect } = require('@playwright/test');
// This seed establishes connectivity, not product acceptance.
test('seed', async ({ page, baseURL }) => {
  const allowedOrigin = new URL(baseURL).origin;
  await page.route('**/*', route => new URL(route.request().url()).origin === allowedOrigin ? route.continue() : route.abort());
  const response = await page.goto(baseURL, { waitUntil: 'domcontentloaded' });
  expect(response, 'Local target returned a document').not.toBeNull();
  expect(response.ok(), 'Local target returned a successful response').toBeTruthy();
  expect(new URL(page.url()).origin).toBe(allowedOrigin);
});
