const { test, expect } = require('@playwright/test');

async function scan(page, info) {
  const AxeBuilder = require('@axe-core/playwright').default;
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  await info.attach('accessibility-results.json', {
    body: JSON.stringify({ url: page.url(), violations: results.violations, incomplete: results.incomplete }, null, 2),
    contentType: 'application/json',
  });
  expect(results.violations.map(({ id, impact, description, nodes }) => ({
    id, impact, description, targets: nodes.map(node => node.target),
  }))).toEqual([]);
}

test.describe('Accessibility @a11y', () => {
  for (const path of ['/', '/writing/', '/art/', '/about/']) {
    test(`${path} meets automated WCAG A/AA checks`, async ({ page }, info) => {
      test.setTimeout(90000);
      const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
      expect(response.status()).toBe(200);
      await expect(page.locator('main h1')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await scan(page, info);
    });
  }

  test('review search works from the keyboard and announces its results', async ({ page }) => {
    await page.goto('/writing/', { waitUntil: 'domcontentloaded' });
    const search = page.getByRole('searchbox', { name: 'Search reviews' });
    await search.focus();
    await expect(search).toBeFocused();
    await search.pressSequentially('Jetpack Joyride');
    await expect(page.locator('#ck-reviews > li:visible')).toHaveCount(1);
    await expect(page.locator('#ck-status')).toHaveAttribute('role', 'status');
    await expect(page.locator('#ck-status')).toContainText('1');
    await search.press('Tab');
    await expect(page.getByRole('combobox', { name: 'Platform' })).toBeFocused();
  });
});
