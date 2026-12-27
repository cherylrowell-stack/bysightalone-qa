const { defineConfig, devices } = require('@playwright/test');
const { readDraftContract } = require('./qa-helpers/artwork-draft.cjs');
const contract = readDraftContract();
const chromiumLaunch = process.env.BROWSER_EXECUTABLE_PATH
  ? { executablePath: process.env.BROWSER_EXECUTABLE_PATH }
  : {};

module.exports = defineConfig({
  testDir: './fixes/artwork-browser',
  testMatch: '*.spec.js',
  globalSetup: './fixes/artwork-browser/verify-draft.cjs',
  timeout: 35000,
  expect: { timeout: 6000 },
  workers: 1,
  retries: 0,
  repeatEach: 3,
  forbidOnly: true,
  webServer: {
    command: 'node fixes/artwork-browser/serve-draft.cjs',
    url: contract.target,
    reuseExistingServer: false,
    timeout: 15000,
  },
  outputDir: 'test-results/artwork-draft/artifacts',
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report/artwork-draft', open: 'never' }],
    ['json', { outputFile: 'test-results/artwork-draft/results.json' }],
    ['junit', { outputFile: 'test-results/artwork-draft/results.xml' }],
  ],
  use: {
    baseURL: contract.target,
    serviceWorkers: 'block',
    actionTimeout: 6000,
    navigationTimeout: 12000,
    locale: 'en-GB',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'draft-desktop-chromium', use: { browserName: 'chromium', viewport: { width: 1440, height: 900 }, launchOptions: chromiumLaunch } },
    { name: 'draft-desktop-firefox', use: { browserName: 'firefox', viewport: { width: 1440, height: 900 } } },
    { name: 'draft-desktop-webkit', use: { browserName: 'webkit', viewport: { width: 1440, height: 900 } } },
    { name: 'draft-mobile-chromium', use: { browserName: 'chromium', viewport: { width: 393, height: 851 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.75, launchOptions: chromiumLaunch } },
    { name: 'draft-mobile-webkit', use: { ...devices['iPhone 13'], browserName: 'webkit' } },
  ],
});
