const { test, expect } = require('@playwright/test');

test('Keyboard entry @smoke skip link moves focus into main content', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content', exact: true });
  await expect(skip).toBeFocused();
  await skip.press('Enter');
  await expect.poll(() => page.evaluate(() => {
    const main = document.querySelector('main');
    return document.activeElement === main || main.contains(document.activeElement);
  })).toBe(true);
});

test('Pause menu @smoke keyboard open, resume and navigation', async ({ page, baseURL }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const trigger = page.getByRole('button', { name: 'Open pause menu' });
  await trigger.focus();
  await trigger.press('Enter');
  await expect(page.getByRole('heading', { name: 'Game paused.' })).toBeVisible();
  await page.getByRole('button', { name: 'Resume exploring' }).click();
  await expect(page.getByRole('heading', { name: 'Game paused.' })).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.press('Enter');
  const menu = page.locator('.pause-overlay');
  const writing = menu.getByRole('link', { name: /Writing|Journal/i }).first();
  expect(new URL(await writing.getAttribute('href'), baseURL).pathname).toBe('/writing/');
  await writing.click();
  await expect(page).toHaveURL(new URL('/writing/', baseURL).href);
  await expect(page.getByRole('heading', { level: 1, name: 'Writing', exact: true })).toBeVisible();
});

test('Writing boundaries @full load every review without duplicates', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('/writing/', { waitUntil: 'domcontentloaded' });
  const region = page.getByRole('region', { name: 'The Corporal Kitty Archive' });
  const cards = region.locator('#ck-reviews > li:visible');
  const more = region.getByRole('button', { name: 'Load more reviews' });
  const status = region.getByRole('status');
  await expect(status).toHaveText(/Showing \d+ of \d+ reviews/);
  const total = Number((await status.innerText()).match(/of (\d+)/)[1]);
  expect(total).toBeGreaterThan(0);
  for (let n = 0; n < total && await more.isVisible(); n++) {
    const before = await cards.count();
    await more.click();
    await expect.poll(() => cards.count()).toBeGreaterThan(before);
  }
  await expect(cards).toHaveCount(total);
  await expect(more).toBeHidden();
  const links = await cards.locator('a').evaluateAll(es => es.map(e => e.href));
  expect(new Set(links).size).toBe(links.length);
  await expect(status).toHaveText(`Showing ${total} of ${total} reviews`);
});
