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

test.describe('Performance @performance', () => {
  for (const [name, profile] of Object.entries(profiles)) {
    test(`NET-01 ${name} cold load reaches readable, interactive content`, async ({ page, context }, info) => {
      test.setTimeout(90000);
      await throttle(context, page, profile);
      const started = Date.now();
      await openPage(page, '/art/');
      await page.getByRole('searchbox').fill('Koi');
      await expect(page.locator('.atlas-pin:visible')).toHaveCount(2);
      const readyMs = Date.now() - started;
      await info.attach('loading-profile.json', { body: JSON.stringify({ profile, readyMs }), contentType: 'application/json' });
      expect(readyMs, `${name} content + search readiness budget`).toBeLessThan(profile.budget);
    });
  }

  test('LOAD-01 main pages meet provisional load budgets and record browser metrics', async ({ page }, info) => {
    test.setTimeout(120000);
    const results = [];
    for (const path of ['/', '/writing/', '/art/', '/about/']) {
      const start = Date.now();
      const response = await page.goto(path, { waitUntil: 'load' });
      expect(response.status()).toBe(200);
      await expect(page.locator('main h1')).toBeVisible();
      const readyMs = Date.now() - start;
      const metrics = await page.evaluate(() => {
        const n = performance.getEntriesByType('navigation')[0];
        const resources = performance.getEntriesByType('resource');
        const slowestResources = [...resources].sort((a, b) => b.duration - a.duration).slice(0, 5)
          .map(({ name, initiatorType, duration, transferSize }) => ({
            url: name, type: initiatorType, durationMs: Math.round(duration), transferBytes: transferSize,
          }));
        return {
          ttfbMs: n.responseStart - n.requestStart,
          domContentLoadedMs: n.domContentLoadedEventEnd,
          loadMs: n.loadEventEnd,
          resources: resources.length,
          slowestResources,
        };
      });
      results.push({ path, readyMs, ...metrics });
    }
    await info.attach('page-loading-metrics.json', { body: JSON.stringify(results, null, 2), contentType: 'application/json' });
    for (const result of results) expect.soft(result.readyMs, result.path).toBeLessThan(15000);
  });

});

