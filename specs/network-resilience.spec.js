const { test, expect } = require('@playwright/test');

const profiles = {
  '4G': { latency: 150, down: 4, up: 1, budget: 30000 },
  '5G': { latency: 30, down: 20, up: 5, budget: 15000 },
};

async function openPage(page, path = '/') {
  const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
  expect(response.status()).toBe(200);
  await expect(page.locator('main h1')).toBeVisible();
}

async function throttle(context, page, profile) {
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false, latency: profile.latency,
    downloadThroughput: profile.down * 1000000 / 8,
    uploadThroughput: profile.up * 1000000 / 8,
  });
  return cdp;
}

test.describe('Network resilience @full', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'CDP network simulation requires Chromium.');
  test('NET-02 required first-party resources load without HTTP or runtime errors', async ({ page, baseURL }, info) => {
    const failures = [], runtime = [], thirdParty = [];
    const origin = new URL(baseURL).origin;
    const relevant = request => ['document', 'stylesheet', 'script', 'image', 'font'].includes(request.resourceType());
    page.on('response', response => {
      if (response.status() >= 400 && relevant(response.request())) {
        (new URL(response.url()).origin === origin ? failures : thirdParty).push(`${response.status()} ${response.url()}`);
      }
    });
    page.on('requestfailed', request => {
      if (relevant(request) && request.failure()?.errorText !== 'net::ERR_ABORTED') {
        (new URL(request.url()).origin === origin ? failures : thirdParty).push(`${request.failure()?.errorText} ${request.url()}`);
      }
    });
    page.on('pageerror', error => runtime.push(error.message));
    await openPage(page);
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise(r => requestAnimationFrame(r)); }
    });
    await page.waitForLoadState('load');
    const visibleImages = page.locator('main img:visible');
    expect(await visibleImages.count()).toBeGreaterThan(0);
    await expect.poll(async () => visibleImages.evaluateAll(es => es.filter(e => !e.complete || e.naturalWidth === 0).map(e => e.currentSrc)), { timeout: 20000 }).toEqual([]);
    await info.attach('network-errors.json', { body: JSON.stringify({ failures, runtime, thirdParty }, null, 2), contentType: 'application/json' });
    expect(failures).toEqual([]);
    expect(runtime).toEqual([]);
  });

  test('NET-03 repeated offline and online transitions recover navigation', async ({ page, context }) => {
    await openPage(page, '/art/');
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    try {
      for (let i = 0; i < 2; i++) {
        await context.setOffline(true);
        await page.getByRole('searchbox').fill('Koi');
        await expect(page.locator('.atlas-pin:visible')).toHaveCount(2);
        await expect(page.goto(`/writing/?network-check=${i}`, { waitUntil: 'domcontentloaded' })).rejects.toThrow();
        await context.setOffline(false);
        const response = await page.goto('/writing/', { waitUntil: 'domcontentloaded' });
        expect(response.status()).toBe(200);
        await expect(page.locator('main h1')).toHaveText('Writing');
        await openPage(page, '/art/');
      }
    } finally { await context.setOffline(false); }
  });

  test('NET-04 interrupted document load can be reloaded after reconnection', async ({ page, context }) => {
    const target = '**/writing/?interrupted-load=1';
    // Abort the paused request before changing connectivity to avoid a CDP routing deadlock.
    await page.route(target, route => route.abort('internetdisconnected'));
    try {
      await expect(page.goto('/writing/?interrupted-load=1', { waitUntil: 'domcontentloaded' })).rejects.toThrow();
      await context.setOffline(true);
    } finally {
      await context.setOffline(false);
      await page.unroute(target);
    }
    const response = await page.goto('/writing/?interrupted-load=1', { waitUntil: 'domcontentloaded' });
    expect(response.status()).toBe(200);
    await expect(page.locator('main h1')).toHaveText('Writing');
  });

  test('NET-05 blocked images preserve navigation and recover on reload', async ({ page }) => {
    let blocked = 0;
    const handler = route => route.request().resourceType() === 'image' ? (blocked++, route.abort()) : route.continue();
    await page.route('**/*', handler);
    await openPage(page);
    await expect(page.locator('.path-writing')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    expect(blocked).toBeGreaterThan(0);
    await page.unroute('**/*', handler);
    await page.reload({ waitUntil: 'load' });
    await expect.poll(() => page.locator('main img').evaluateAll(es => es.some(e => e.complete && e.naturalWidth > 0))).toBe(true);
  });
});
