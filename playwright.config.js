const { defineConfig } = require('@playwright/test');

// An explicit target is mandatory; never silently test the public site.
const baseURL = process.env.BASE_URL?.trim();
if (!baseURL) {
  throw new Error('BASE_URL is required. Set an explicitly verified target before running Playwright tests.');
}
let parsedTarget;
try {
  parsedTarget = new URL(baseURL);
} catch {
  throw new Error('BASE_URL must be an absolute HTTP or HTTPS URL.');
}
if (!['http:', 'https:'].includes(parsedTarget.protocol) || parsedTarget.username || parsedTarget.password) {
  throw new Error('BASE_URL must be an HTTP(S) URL without embedded credentials.');
}


module.exports = defineConfig({
  testDir: './specs',
  timeout: 45000,
  expect: { timeout: 10000 },
  workers: 2,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { open: 'never' }], ...(process.env.CI ? [['junit', { outputFile: 'test-results/results.xml' }]] : [])],
  use: {
    baseURL: parsedTarget.href,
    navigationTimeout: 30000,
    actionTimeout: 10000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop-firefox', grepInvert: /@performance|@api/, use: { browserName: 'firefox', viewport: { width: 1440, height: 900 } } },
    { name: 'desktop-webkit', grepInvert: /@performance|@api/, use: { browserName: 'webkit', viewport: { width: 1440, height: 900 } } },
    // Use installed Chrome's native user agent; device presets advertise a different version.
    { name: 'desktop-chrome', use: { channel: 'chrome', viewport: { width: 1440, height: 900 } } },
    { name: 'mobile-chrome', use: { channel: 'chrome', viewport: { width: 393, height: 851 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.75 } },
  ],
});
