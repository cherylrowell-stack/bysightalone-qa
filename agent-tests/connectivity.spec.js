const { test, expect } = require('@playwright/test');
test('local fixture supports an accessible interaction', async ({ page, baseURL }) => {
  test.skip(process.env.QA_AGENT_FIXTURE !== '1', 'Synthetic fixture only; not product coverage.');
  const origin = new URL(baseURL).origin;
  await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  await page.goto(baseURL);
  await expect(page.getByRole('heading', { name: 'Lightning local QA fixture' })).toBeVisible();
  await page.getByRole('button', { name: 'Run check' }).click();
  await expect(page.getByRole('status')).toHaveText('Fixture check complete');
});
