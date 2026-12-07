const { test, expect } = require('@playwright/test');

const pages = [['/', 'bysightalone'], ['/writing/', 'Writing'], ['/art/', 'Artwork'], ['/about/', 'About']];

async function open(page, path = '/') {
  const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
  expect(response.status()).toBe(200);
  await expect(page.locator('main h1')).toBeVisible();
}

async function fetchInBrowser(page, url) {
  return page.evaluate(async url => {
    const response = await fetch(url);
    return { status: response.status, type: response.headers.get('content-type'), body: await response.text() };
  }, url);
}

test.describe('Non-functional @nonfunctional', () => {
  for (const [path, title] of pages) {
    test(`NF-01 ${path} title, metadata, favicon and refresh`, async ({ page }) => {
      await open(page, path);
      await expect(page).toHaveTitle(path === '/' ? /^bysightalone$/ : new RegExp(`^${title}.*bysightalone$`));
      const heading = await page.locator('main h1').textContent();
      await expect(page.locator('meta[name="description"]').first()).toHaveAttribute('content', /\S/);
      const icons = await page.locator('link[rel="icon"]').evaluateAll(es => es.map(e => e.href));
      expect(icons.length).toBeGreaterThan(0);
      const icon = await fetchInBrowser(page, icons[0]);
      expect(icon.status).toBe(200);
      expect(icon.type).toMatch(/image/);
      const response = await page.reload({ waitUntil: 'domcontentloaded' });
      expect(response.status()).toBe(200);
      await expect(page.locator('main h1')).toHaveText(heading);
    });
  }

  for (const path of ['/qa-nonexistent-bysightalone/', '/writing/qa-nonexistent-bysightalone/']) {
    test(`NF-02 ${path} has a real 404 and working recovery`, async ({ page }) => {
      const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
      expect(response.status()).toBe(404);
      await expect(page.locator('main')).toContainText('404');
      await page.getByRole('link', { name: /Return home/i }).click();
      await expect(page).toHaveURL(new URL('/', test.info().project.use.baseURL).href);
      await expect(page.locator('.path-art')).toBeVisible();
    });
  }

  test('NF-03 JavaScript disabled retains readable content and normal links', async ({ browser, baseURL }) => {
    const { viewport, isMobile, hasTouch } = test.info().project.use;
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport, isMobile, hasTouch });
    try {
      const page = await context.newPage();
      await open(page);
      await page.locator('.path-writing').click();
      await expect(page.locator('main h1')).toHaveText('Writing');
    } finally { await context.close(); }
  });

  test('NF-04 resize and orientation preserve layout and map interaction', async ({ page }) => {
    await open(page, '/art/');
    for (const [width, height] of [[320, 740], [851, 393], [768, 1024], [1920, 1080]]) {
      await page.setViewportSize({ width, height });
      await expect(page.locator('main h1')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${width}px overflow`).toBe(true);
      await page.getByRole('searchbox').fill('Koi');
      await expect(page.locator('.atlas-pin:visible')).toHaveCount(2);
    }
  });

  test('NF-05 copied URL and browser history remain usable', async ({ page, context }) => {
    await open(page, '/writing/');
    const copy = await context.newPage();
    try {
      await copy.goto(page.url(), { waitUntil: 'domcontentloaded' });
      await expect(copy.locator('main h1')).toHaveText('Writing');
    } finally { await copy.close(); }
    await open(page, '/art/');
    await page.goBack({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('main h1')).toHaveText('Writing');
    await page.goForward({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('main h1')).toHaveText('Artwork');
  });

  test('NF-06 robots and sitemap expose the main indexable pages', async ({ page, baseURL }) => {
    await open(page);
    const robots = await fetchInBrowser(page, '/robots.txt');
    expect(robots.status).toBe(200);
    const body = robots.body;
    expect(body).toMatch(/User-agent:/i);
    const references = [...body.matchAll(/^Sitemap:\s*(\S+)/gmi)].map(m => m[1]);
    expect(references).toContain(new URL('/sitemap.xml', baseURL).href);
    const seen = new Set();
    const entries = [];
    async function read(url, depth = 0) {
      expect(depth, 'Sitemap nesting limit').toBeLessThan(4);
      expect(new URL(url).origin).toBe(new URL(baseURL).origin);
      if (seen.has(url)) return;
      seen.add(url);
      expect(seen.size, 'Bound sitemap crawling').toBeLessThanOrEqual(15);
      const response = await fetchInBrowser(page, url);
      expect(response.status, url).toBe(200);
      expect(response.type).toMatch(/xml/);
      const xml = response.body;
      const parsed = await page.evaluate(xml => {
        const doc = new DOMParser().parseFromString(xml, 'application/xml');
        return { error: !!doc.querySelector('parsererror'), index: doc.documentElement.localName === 'sitemapindex', urls: [...doc.getElementsByTagName('loc')].map(e => e.textContent.trim()) };
      }, xml);
      expect(parsed.error, url).toBe(false);
      expect(parsed.urls.length).toBeGreaterThan(0);
      if (parsed.index) { for (const child of parsed.urls.filter(url => !/\/image-sitemap/.test(url))) await read(child, depth + 1); }
      else entries.push(...parsed.urls);
    }
    await read(new URL('/sitemap.xml', baseURL).href);
    expect(new Set(entries).size, 'No duplicate sitemap page URLs').toBe(entries.length);
    for (const url of entries) expect(new URL(url).origin).toBe(new URL(baseURL).origin);
    for (const [path] of pages) expect(entries).toContain(new URL(path, baseURL).href);
  });

  test('NF-07 repeated local map interactions remain functional', async ({ page }) => {
    await open(page, '/art/');
    const total = await page.locator('.atlas-pin:visible').count();
    expect(total).toBeGreaterThan(0);
    for (let i = 0; i < 10; i++) {
      await page.getByRole('searchbox').fill('Koi');
      await expect(page.locator('.atlas-pin:visible')).toHaveCount(2);
      await page.getByRole('button', { name: 'Reset the map' }).click();
      await expect(page.locator('.atlas-pin:visible')).toHaveCount(total);
    }
  });
});
