const { test, expect } = require('@playwright/test');

const archive = page => page.getByRole('region', { name: 'The Corporal Kitty Archive' });
const reviews = page => archive(page).locator('#ck-reviews > li:visible');
const search = page => archive(page).getByRole('searchbox', { name: 'Search reviews' });
const platform = page => archive(page).getByRole('combobox', { name: 'Platform' });

async function openWriting(page) {
  const response = await page.goto('/writing/', { waitUntil: 'domcontentloaded' });
  expect(response.status()).toBe(200);
  await expect(search(page)).toBeVisible();
}

test('Writing @smoke review archive combines title search and platform filtering and resets an empty result', async ({ page }) => {
  await openWriting(page);
  const initialCount = await reviews(page).count();
  await search(page).fill('Jetpack Joyride');
  await platform(page).selectOption('Android');
  await expect(reviews(page)).toHaveCount(1);
  await expect(reviews(page).first().getByRole('heading')).toHaveText('Jetpack Joyride');
  await platform(page).selectOption('Xbox 360');
  await expect(reviews(page)).toHaveCount(0);
  await expect(archive(page).getByText('No reviews match.')).toBeVisible();
  await archive(page).getByRole('button', { name: 'Clear search and filters' }).click();
  await expect(search(page)).toHaveValue('');
  await expect(platform(page)).toHaveValue('');
  await expect(reviews(page)).toHaveCount(initialCount);
});

test('Writing @smoke load more appends reviews and updates the count', async ({ page }) => {
  await openWriting(page);
  const status = archive(page).getByRole('status');
  const initialTitles = await reviews(page).getByRole('heading').allTextContents();
  expect(initialTitles.length).toBeGreaterThan(0);
  await archive(page).getByRole('button', { name: 'Load more reviews' }).click();
  await expect.poll(() => reviews(page).count()).toBeGreaterThan(initialTitles.length);
  const titles = await reviews(page).getByRole('heading').allTextContents();
  expect(titles.slice(0, initialTitles.length)).toEqual(initialTitles);
  await expect(status).toHaveText(new RegExp(`Showing ${titles.length} of \\d+ reviews`));
});

test('Writing @smoke archived reviews have titles, dates, platforms and links to the original posts', async ({ page }) => {
  await openWriting(page);
  const cards = await archive(page).locator('#ck-reviews > li').evaluateAll(items => items.map(item => ({
    title: item.querySelector('h3')?.textContent.trim(),
    date: item.querySelector('time')?.dateTime,
    platform: item.querySelector('.platform')?.textContent.trim(),
    link: item.querySelector('a')?.href,
    target: item.querySelector('a')?.target,
  })));
  expect(cards.length).toBeGreaterThan(0);
  for (const card of cards) {
    expect(card.title).toBeTruthy();
    expect(card.platform, card.title).toBeTruthy();
    expect(card.date, card.title).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(card.link, card.title).toMatch(/^https:\/\/corporalkitty\.wordpress\.com\/\d{4}\/\d{2}\/\d{2}\/[^/]+\/$/);
    expect(card.target, card.title).toBe('_blank');
  }
});

test('Writing @smoke review layout and controls survive navigation from the homepage', async ({ page }) => {
  await openWriting(page);
  const list = archive(page).locator('#ck-reviews');
  await expect(list).toHaveCSS('display', 'grid');
  const initialCount = await reviews(page).count();
  expect(initialCount).toBeGreaterThan(0);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('.path-writing').click();
  await expect(page).toHaveURL(/\/writing\/$/);
  await expect(archive(page).getByRole('heading', { name: 'The Corporal Kitty Archive' })).toBeVisible();
  await expect.poll(async () => ({
    layout: await list.evaluate(element => getComputedStyle(element).display),
    searchVisible: await search(page).isVisible(),
    platformVisible: await platform(page).isVisible(),
    visibleReviews: await reviews(page).count(),
  }), { message: 'In-site navigation should match a direct visit to Writing' }).toEqual({
    layout: 'grid',
    searchVisible: true,
    platformVisible: true,
    visibleReviews: initialCount,
  });
});
