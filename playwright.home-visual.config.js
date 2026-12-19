const { defineConfig, devices } = require('@playwright/test');
const { readContract } = require('./qa-helpers/visual-contract.cjs');
const c = readContract();
module.exports = defineConfig({
  testDir: './candidate-tests',
  globalSetup: './candidate-tests/verify-identity.cjs',
  timeout: 30000, workers: 1, retries: 0, repeatEach: 3, forbidOnly: true,
  outputDir: 'jira-local/home-visual-results',
  reporter: [['list'], ['html', { outputFolder: 'jira-local/home-visual-report', open: 'never' }]],
  use: { baseURL: c.target, serviceWorkers: 'block', screenshot:'only-on-failure', trace:'retain-on-failure' },
  projects: [
    {name:'candidate-desktop-chromium',use:{...devices['Desktop Chrome']}},
    {name:'candidate-desktop-firefox',use:{...devices['Desktop Firefox']}},
    {name:'candidate-desktop-webkit',use:{...devices['Desktop Safari']}},
    {name:'candidate-mobile-chromium',testMatch:'home-heading.spec.js',use:{...devices['Pixel 7']}},
    {name:'candidate-mobile-webkit',testMatch:'home-heading.spec.js',use:{...devices['iPhone 13']}},
  ],
});
