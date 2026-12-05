const { test, expect } = require('@playwright/test');

test.describe('Public page smoke @smoke', () => {
  for (const [path, heading] of [
    ['/', /Look a little\s*closer\./],
    ['/writing/', 'Writing'], ['/art/', 'Artwork'], ['/about/', 'About'],
  ]) {
    test(`${path} serves readable content within the viewport`, async ({ page }) => {
      const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
      expect(response.status()).toBe(200);
      await expect(page).toHaveTitle(/bysightalone/i);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        'No horizontal page overflow').toBe(true);
    });
  }
});
