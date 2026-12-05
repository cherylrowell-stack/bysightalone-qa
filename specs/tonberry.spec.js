const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const atlas = page => page.getByRole('region', { name: 'The Moonlit Atlas' });
const pin = page => atlas(page).getByRole('button', { name: 'Tonberry with Lantern \u2014 Creatures', exact: true });

test.beforeEach(async ({ page }) => {
  const response = await page.goto('/art/', { waitUntil: 'domcontentloaded' });
  expect(response.status()).toBe(200);
});

test('Tonberry @tonberry search opens the real image and preview closes with mouse or touch', async ({ page, hasTouch }) => {
  await atlas(page).getByRole('searchbox').fill('Tonberry');
  await expect(atlas(page).locator('.atlas-pin:visible')).toHaveCount(1);
  if (hasTouch) await pin(page).tap(); else await pin(page).click();
  const preview = page.locator('#atlas-artwork-preview');
  await expect(preview.getByRole('heading')).toHaveText('Tonberry with Lantern');
  const image = preview.getByRole('img');
  await expect(image).toHaveAccessibleName('Tonberry with Lantern');
  await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  await expect(preview.getByRole('link')).toHaveAttribute('href', /\/uploads\/2026\/11\/tonberry-with-lantern\.webp$/);
  await preview.getByRole('button', { name: 'Close artwork preview' }).click();
  await expect(preview).toBeHidden();
});

test('Tonberry @tonberry participates in category filters, reset and the collector deck', async ({ page }) => {
  const count = await atlas(page).locator('.atlas-pin').count();
  const creatures = atlas(page).getByRole('button', { name: /^Creatures/ });
  await creatures.click();
  await expect(pin(page)).toHaveCount(0);
  await atlas(page).getByRole('button', { name: 'Reset the map' }).click();
  await expect(pin(page)).toBeVisible();
  await expect(atlas(page).locator('.atlas-pin:visible')).toHaveCount(count);
  const deck = page.locator('[data-collector-deck]');
  const thumb = deck.getByRole('button', { name: /Tonberry with Lantern/ });
  await expect(thumb).toHaveCount(1);
  await thumb.click();
  await expect(deck.locator('[data-deck-full]')).toHaveAccessibleName(/Tonberry with Lantern/);
  await expect(deck.locator('[data-deck-full] img')).toHaveAttribute('src', /tonberry-with-lantern/);
  const results = await new AxeBuilder({ page }).withRules(['label-content-name-mismatch']).analyze();
  expect(results.violations).toEqual([]);
});

test('Tonberry @tonberry returning through homepage navigation keeps one Tonberry inventory entry and marker', async ({ page }) => {
  for (let i = 0; i < 2; i++) {
    await page.getByRole('banner').getByRole('link', { name: 'bysightalone', exact: true }).click();
    await expect(page).toHaveURL(/\.blog\/$/);
    await page.locator('.path-art').click();
    await expect(page).toHaveURL(/\/art\/$/);
    await expect(pin(page)).toHaveCount(1);
    await expect(page.locator('.art-gallery-card').filter({ hasText: 'Tonberry with Lantern' })).toHaveCount(1);
  }
});
