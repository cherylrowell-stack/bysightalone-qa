const { test, expect } = require('@playwright/test');
const atlas = page => page.getByRole('region', { name: 'The Moonlit Atlas' });

test.describe('Artwork flows @smoke', () => {
  test.beforeEach(async ({ page }) => {
    const response = await page.goto('/art/', { waitUntil: 'domcontentloaded' });
    expect(response.status()).toBe(200);
    await expect(atlas(page).getByRole('searchbox')).toBeVisible();
  });

  test('search, empty results and reset keep the map usable', async ({ page }) => {
    const pins = atlas(page).locator('.atlas-pin:visible');
    const initialCount = await pins.count();
    expect(initialCount).toBeGreaterThan(0);
    const search = atlas(page).getByRole('searchbox');
    await search.fill('Koi');
    await expect(pins).toHaveCount(2);
    await search.fill('qa-no-artwork-matches-this-query');
    await expect(pins).toHaveCount(0);
    await expect(atlas(page).locator('[data-atlas-empty]')).toBeVisible();
    await atlas(page).getByRole('button', { name: 'Reset the map' }).click();
    await expect(search).toHaveValue('');
    await expect(pins).toHaveCount(initialCount);
    await expect(atlas(page).locator('[data-atlas-empty]')).toBeHidden();
  });

  test('category toggle restores markers and the selected artwork preview works', async ({ page, hasTouch }) => {
    const creatures = atlas(page).locator('.atlas-pin[data-atlas-category="creatures"]:visible');
    const count = await creatures.count();
    expect(count).toBeGreaterThan(0);
    const filter = atlas(page).getByRole('button', { name: /^Creatures/ });
    await filter.click();
    await expect(filter).toHaveAttribute('aria-pressed', 'false');
    await expect(creatures).toHaveCount(0);
    await filter.click();
    await expect(filter).toHaveAttribute('aria-pressed', 'true');
    await expect(creatures).toHaveCount(count);
    const selected = atlas(page).getByRole('button', { name: 'Alien Piece \u2014 Creatures', exact: true });
    if (hasTouch) await selected.tap(); else await selected.click();
    const preview = page.locator('#atlas-artwork-preview');
    await expect(preview.getByRole('heading')).toHaveText('Alien Piece');
    await expect(preview.getByRole('img')).toHaveAccessibleName('Alien Piece');
    await expect.poll(() => preview.getByRole('img').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
    await expect(preview.getByRole('link')).toHaveAttribute('href', /\/assets\/images\/art-1\.webp$/);
    await preview.getByRole('button', { name: 'Close artwork preview' }).click();
    await expect(preview).toBeHidden();
  });
});
