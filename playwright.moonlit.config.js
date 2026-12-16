const { defineConfig } = require('@playwright/test');
const base = require('./playwright.config');
const proxyUrl = process.env.MOONLIT_RELAY === '1' && (process.env.HTTPS_PROXY || process.env.HTTP_PROXY);
const proxy = proxyUrl ? new URL(proxyUrl) : null;

module.exports = defineConfig({
  ...base,
  testMatch: 'moonlit-release.spec.js',
  timeout: 120000,
  retries: 0,
  forbidOnly: true,
  outputDir: './test-results/moonlit',
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report/moonlit', open: 'never' }],
    ['json', { outputFile: 'test-results/moonlit/results.json' }],
    ['junit', { outputFile: 'test-results/moonlit/results.xml' }],
  ],
  use: {
    ...base.use,
    navigationTimeout: 60000,
    actionTimeout: 15000,
    ...(proxy ? { proxy: {
      server: `${proxy.protocol}//${proxy.host}`,
      ...(proxy.username ? { username: decodeURIComponent(proxy.username), password: decodeURIComponent(proxy.password) } : {}),
    } } : {}),
  },
  projects: base.projects.filter(project => ['desktop-chrome', 'mobile-chrome', 'desktop-firefox'].includes(project.name)).map(project => ({
    ...project,
    use: {
      ...project.use,
      ...(project.use.browserName !== 'firefox' && process.env.BROWSER_EXECUTABLE_PATH ? {
        channel: undefined,
        launchOptions: { executablePath: process.env.BROWSER_EXECUTABLE_PATH },
      } : {}),
    },
  })),
});
