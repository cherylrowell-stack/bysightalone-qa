const { defineConfig } = require('@playwright/test');
// Fixed isolated fixture target; never reuse BASE_URL from production tests.
module.exports = defineConfig({
  globalSetup: './wordpress-local/wait-for-fixture.cjs',
  testDir: './wordpress-local', testMatch: '**/*.spec.js',
  timeout: 30000, workers: 1, retries: 0, forbidOnly: true,
  outputDir: 'test-results/wordpress-local',
  reporter: [['list'], ['html', { outputFolder: 'playwright-report/wordpress-local', open: 'never' }]],
  use: { baseURL: 'http://127.0.0.1:8080' },
});
