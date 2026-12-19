const { defineConfig, devices } = require('@playwright/test');
// Synthetic fixture only: never inherit a target or executable from the environment.
const baseURL = 'http://127.0.0.1:4173';
process.env.QA_AGENT_FIXTURE = '1';
module.exports = defineConfig({
  testDir: './agent-tests',
  testMatch: ['seed.spec.js', 'connectivity.spec.js', 'ci-fixture.spec.js', 'visual-oracles.spec.js', 'network-faults.spec.js'],
  timeout: 30000, workers: 1, retries: 0, repeatEach: 3, forbidOnly: true,
  outputDir: 'test-results/ci-fixture',
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report/ci-fixture', open: 'never' }],
    ['json', { outputFile: 'test-results/ci-fixture/results.json' }],
    ['junit', { outputFile: 'test-results/ci-fixture/results.xml' }],
  ],
  webServer: { command: 'node scripts/agent-fixture.cjs', url: baseURL, reuseExistingServer: false, timeout: 15000 },
  use: { baseURL, serviceWorkers: 'block', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'fixture-desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'fixture-desktop-firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'fixture-desktop-webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'fixture-mobile-chromium', use: { ...devices['Pixel 7'] } },
    { name: 'fixture-mobile-webkit', use: { ...devices['iPhone 13'] } },
  ],
});
