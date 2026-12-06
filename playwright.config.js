const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './specs',
  timeout: 45000,
  expect: { timeout: 10000 },
  workers: 2,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { open: 'never' }], ...(process.env.CI ? [['junit', { outputFile: 'test-results/results.xml' }]] : [])],
  use: {
    baseURL: process.env.BASE_URL || 'https://bysightalone.blog',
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
