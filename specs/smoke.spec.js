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

test.describe('Core navigation @smoke', () => {
  for (const [selector, path, heading] of [
    ['.path-writing', '/writing/', 'Writing'],
    ['.path-art', '/art/', 'Artwork'],
    ['.path-about', '/about/', 'About'],
  ]) {
    test(`homepage path opens ${heading} and the brand returns home`, async ({ page, baseURL }) => {
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      const link = page.locator(selector);
      expect(new URL(await link.getAttribute('href'), baseURL).pathname).toBe(path);
      await link.click();
      await expect(page).toHaveURL(new URL(path, baseURL).href);
      await expect(page.getByRole('heading', { level: 1, name: heading, exact: true })).toBeVisible();
      await page.getByRole('banner').getByRole('link', { name: 'bysightalone', exact: true }).click();
      await expect(page).toHaveURL(new URL('/', baseURL).href);
      await expect(page.locator('.path-writing')).toBeVisible();
    });
  }

  test('a journal card opens the selected article and title', async ({ page, baseURL }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const article = page.locator('main article').first();
    const link = article.getByRole('link', { name: /Read article$/ });
    const href = await link.getAttribute('href');
    const title = await article.getByRole('heading').innerText();
    expect(new URL(href, baseURL).origin).toBe(new URL(baseURL).origin);
    await link.click();
    await expect(page).toHaveURL(new URL(href, baseURL).href);
    await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible();
  });

  for (const path of ['/qa-nonexistent-bysightalone/', '/writing/qa-nonexistent-bysightalone/']) {
    test(`${path} returns 404 and offers working home recovery`, async ({ page, baseURL }) => {
      const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
      expect(response.status()).toBe(404);
      await expect(page.locator('main')).toContainText('404');
      const home = page.getByRole('link', { name: /Return home/i });
      expect(new URL(await home.getAttribute('href'), baseURL).pathname).toBe('/');
      await home.click();
      await expect(page).toHaveURL(new URL('/', baseURL).href);
      await expect(page.locator('.path-art')).toBeVisible();
    });
  }
});
