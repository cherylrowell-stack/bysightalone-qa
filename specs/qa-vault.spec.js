const { test, expect } = require('@playwright/test');

const vaultPath = '/qa-vault/';
const repo = 'https://github.com/cherylrowell-stack/bysightalone-qa';
const paths = ['/writing/', '/art/', '/about/', vaultPath];

async function openHome(page) {
  const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
  expect(response?.status(), 'Homepage response').toBe(200);
  const cards = page.locator('.kingdom-paths .path-grid .path-card');
  await expect(cards).toHaveCount(4);
  return cards;
}

async function expectDestination(link, destination, baseURL) {
  await expect(link).toBeVisible();
  const href = await link.getAttribute('href');
  expect(href, 'Link has a destination').toBeTruthy();
  expect(new URL(href, baseURL).href).toBe(new URL(destination, baseURL).href);
}

test.describe('QA Vault installed release @smoke @qa-vault', () => {
  test('four pathways retain their destinations and fit the responsive grid', async ({ page, baseURL, isMobile }, testInfo) => {
    const cards = await openHome(page);
    for (let i = 0; i < paths.length; i++) {
      await expectDestination(cards.nth(i), paths[i], baseURL);
      await expect(cards.nth(i).getByRole('heading', { level: 3 })).toBeVisible();
    }
    const vault = cards.getByRole('heading', { name: 'The QA Vault', exact: true });
    await expect(vault).toBeVisible();
    await expect(cards.nth(3)).toContainText('Case studies, Playwright automation and testing tools.');
    await expect(cards.nth(3).locator('.path-action')).toContainText('Enter the Vault');
    await expect(cards.nth(3).locator('.path-image')).not.toHaveCSS('background-image', 'none');

    const sizes = isMobile ? [393, 320] : [1440, 1051, 1050, 681, 680];
    const measurements = [];
    for (const width of sizes) {
      await page.setViewportSize({ width, height: isMobile ? 851 : 900 });
      const expectedColumns = width > 1050 ? 4 : width > 680 ? 2 : 1;
      const grid = page.locator('.kingdom-paths .path-grid');
      await expect.poll(() => grid.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length),
        `Grid columns at ${width}px`).toBe(expectedColumns);
      const geometry = await cards.evaluateAll(elements => {
        const box = el => el.getBoundingClientRect().toJSON();
        return {
          viewport: innerWidth, documentWidth: document.documentElement.scrollWidth,
          cards: elements.map(el => ({
            card: box(el), heading: box(el.querySelector('h3')),
            action: box(el.querySelector('.path-action')),
            actionContent: el.querySelector('.path-action').scrollWidth,
            actionWidth: el.querySelector('.path-action').clientWidth,
            copyContent: el.querySelector('.path-copy').scrollWidth,
            copyWidth: el.querySelector('.path-copy').clientWidth,
          })),
        };
      });
      measurements.push({ width, expectedColumns, ...geometry });
      expect(geometry.documentWidth, `Page overflow at ${width}px`).toBeLessThanOrEqual(geometry.viewport + 1);
      for (const [i, row] of geometry.cards.entries()) {
        const label = `Card ${i + 1} at ${width}px`;
        expect(row.card.width, label).toBeGreaterThan(0);
        expect(row.card.height, label).toBeGreaterThan(0);
        expect(row.card.left, label).toBeGreaterThanOrEqual(-1);
        expect(row.card.right, label).toBeLessThanOrEqual(geometry.viewport + 1);
        for (const child of [row.heading, row.action]) {
          expect(child.width, label).toBeGreaterThan(0);
          expect(child.height, label).toBeGreaterThan(0);
          expect(child.left, label).toBeGreaterThanOrEqual(row.card.left - 1);
          expect(child.right, label).toBeLessThanOrEqual(row.card.right + 1);
          expect(child.top, label).toBeGreaterThanOrEqual(row.card.top - 1);
          expect(child.bottom, label).toBeLessThanOrEqual(row.card.bottom + 1);
        }
        expect(row.actionContent, label + ' CTA clipping').toBeLessThanOrEqual(row.actionWidth + 1);
        expect(row.copyContent, label + ' copy clipping').toBeLessThanOrEqual(row.copyWidth + 1);
        for (const other of geometry.cards.slice(0, i)) {
          const overlap = row.card.left < other.card.right - 1 && row.card.right > other.card.left + 1 &&
            row.card.top < other.card.bottom - 1 && row.card.bottom > other.card.top + 1;
          expect(overlap, label + ' overlaps another card').toBe(false);
        }
      }
    }
    await testInfo.attach('pathway geometry', { body: JSON.stringify(measurements, null, 2), contentType: 'application/json' });
  });

  test('homepage Vault link supports keyboard or touch and returns home', async ({ page, baseURL, isMobile }) => {
    const cards = await openHome(page);
    const vault = page.getByRole('link', { name: /The QA Vault.*Enter the Vault/i });
    await expect(vault).toHaveCount(1);
    await expectDestination(vault, vaultPath, baseURL);
    if (isMobile) {
      await vault.tap();
    } else {
      await cards.nth(2).focus();
      await page.keyboard.press('Tab');
      await expect(vault).toBeFocused();
      await page.keyboard.press('Enter');
    }
    await expect(page).toHaveURL(new URL(vaultPath, baseURL).href);
    await expect(page.getByRole('heading', { level: 1, name: 'The QA Vault', exact: true })).toBeVisible();
    await page.getByRole('link', { name: 'Return to the homepage', exact: true }).click();
    await expect(page).toHaveURL(new URL('/', baseURL).href);
    await expect(page.locator('.kingdom-paths .path-grid .path-card')).toHaveCount(4);
    await expect(page.getByRole('link', { name: /The QA Vault.*Enter the Vault/i })).toBeVisible();
  });

  test('direct Vault page is public and contains the intended portfolio links', async ({ page, baseURL, isMobile }) => {
    const response = await page.goto(vaultPath, { waitUntil: 'domcontentloaded' });
    expect(response?.status(), 'Public Vault response').toBe(200);
    await expect(page).toHaveURL(new URL(vaultPath, baseURL).href);
    await expect(page.getByRole('heading', { level: 1, name: 'The QA Vault', exact: true })).toBeVisible();
    for (const name of ['Case studies', 'Playwright and automated testing', 'Testing tools']) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    }
    // Verify the published destinations without visiting external third-party services.
    for (const [name, destination] of [
      ['View the QA repository on GitHub', repo],
      ['View CI runs', repo + '/actions'],
      ['Homepage, Studio and mobile atlas', repo + '/blob/main/case-studies/moonlit-release.md'],
      ['Artwork accessibility', repo + '/blob/main/case-studies/artwork-accessibility.md'],
      ['Tonberry regression', repo + '/blob/main/case-studies/tonberry-regression.md'],
      ['Artwork performance', repo + '/blob/main/case-studies/artwork-performance.md'],
      ['Explore all case studies', repo + '#case-studies'],
      ['Browse Playwright tests', repo + '/tree/main/specs'],
      ['Smoke and regression workflow', repo + '/actions/workflows/qa.yml'],
      ['Recorded results', repo + '#recorded-results'],
      ['Open Asset Generator', 'https://assetgenerator.cheryl-rowell.workers.dev/'],
      ['Explore Snip Lab', '/apps-tools/snip-lab/'],
      ['Explore all apps and tools', '/apps-tools/'],
      ['Return to the homepage', '/'],
    ]) {
      await expectDestination(page.getByRole('link', { name, exact: true }), destination, baseURL);
    }
    for (const width of isMobile ? [393, 320] : [1440, 1024, 768]) {
      await page.setViewportSize({ width, height: 900 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        `Vault page overflow at ${width}px`).toBe(true);
    }
  });
});
