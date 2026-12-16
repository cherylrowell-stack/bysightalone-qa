const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

async function scanLinkNames(page, info) {
  const result = await new AxeBuilder({ page }).withRules(['label-content-name-mismatch']).analyze();
  await info.attach('artwork-label-results.json', {
    body: JSON.stringify(result.violations, null, 2), contentType: 'application/json',
  });
  expect(result.violations).toEqual([]);
}

test.describe('Artwork link regression @artwork', () => {
  test.beforeEach(async ({ page }) => {
    const response = await page.goto('/art/', { waitUntil: 'domcontentloaded' });
    expect(response.status()).toBe(200);
  });

  test('gallery caption is included in its link name', async ({ page }, info) => {
    const links = page.locator('.art-gallery-grid > figure > a');
    expect(await links.count()).toBeGreaterThan(0);
    for (const link of await links.all()) {
      const caption = (await link.locator('figcaption').textContent()).trim();
      expect(caption).not.toBe('');
      expect(await link.getAttribute('aria-label')).toContain(caption);
    }
    const xenomorph = links.filter({ hasText: /Xenomorph/i });
    await expect(xenomorph).toHaveCount(1);
    await expect(xenomorph).toHaveAttribute('href', /xenomorph-queen-egg/);
    await scanLinkNames(page, info);
  });

  test('deck names update with artwork selection', async ({ page }, info) => {
    const link = page.locator('.deck-poster-main');
    const thumbnails = page.locator('[data-collector-deck] .deck-thumb');
    expect(await thumbnails.count()).toBeGreaterThan(1);
    for (const index of [0, 1, 0]) {
      await thumbnails.nth(index).click();
      const title = await link.locator('img').getAttribute('alt');
      const name = await link.getAttribute('aria-label');
      const text = await link.evaluate(element => element.textContent.replace(/\s+/g, ' ').trim());
      expect(name).toContain(title);
      expect(name).toContain(text);
      await scanLinkNames(page, info);
    }
  });
});
