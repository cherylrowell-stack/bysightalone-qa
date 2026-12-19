const { test, expect } = require('@playwright/test');
// This seed establishes connectivity, not product acceptance.
test('seed', async ({ page, baseURL, request }) => {
  const allowedOrigin = new URL(baseURL).origin;
  if (new URL(baseURL).port === '8080') {
    const marker = await request.get('/?rest_route=/lightning-qa/v1/fixture', { maxRedirects: 0 });
    expect(marker.status(), 'Only the explicit local WordPress fixture is allowed on port 8080').toBe(200);
    expect(await marker.json()).toEqual({
      fixture: 'lightning-local-wp-v1', environment: 'local', mail_suppressed: true, external_http_blocked: true,
    });
  }
  await page.route('**/*', route => new URL(route.request().url()).origin === allowedOrigin ? route.continue() : route.abort());
  const response = await page.goto(baseURL, { waitUntil: 'domcontentloaded' });
  expect(response, 'Local target returned a document').not.toBeNull();
  expect(response.ok(), 'Local target returned a successful response').toBeTruthy();
  expect(new URL(page.url()).origin).toBe(allowedOrigin);
});
